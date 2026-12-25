<?php

declare(strict_types=1);

/**
 * GO CAB UK — Idempotent Existing 45-Page CMS Importer (CLI Only)
 *
 * SAFETY INVARIANTS:
 *   - DRY-RUN IS THE DEFAULT. Zero database writes occur without explicit `--apply`.
 *   - Every newly imported existing route is registered with:
 *       status = 'published'
 *       render_mode = 'prerender_static'
 *       content_coverage = 'meta_only' (or 'none' when extraction is incomplete)
 *       content_verified_at = NULL
 *       is_locked_system_route = 1
 *       blocks_json = '[]'
 *       exact canonical path (preserving mixed trailing-slash conventions)
 *   - NEVER overwrites existing CMS edits, draft blocks, revisions, verified pages,
 *     or any page switched away from `prerender_static`.
 *   - `--refresh-unmodified` refreshes ONLY checksum/import metadata/SEO baseline
 *     on strictly untouched imports (`updated_by IS NULL`, no revisions, no drafts,
 *     `content_verified_at IS NULL`, `render_mode = 'prerender_static'`).
 *   - Uses a single PDO transaction when `--apply` is passed.
 *
 * Usage over SSH (never place inside public httpdocs/):
 *   php backend/scripts/import_existing_pages.php                        # Dry-run vs DB
 *   php backend/scripts/import_existing_pages.php --no-db                # Offline manifest report
 *   php backend/scripts/import_existing_pages.php --apply                # Insert missing rows
 *   php backend/scripts/import_existing_pages.php --apply --refresh-unmodified
 *   php backend/scripts/import_existing_pages.php --json                 # JSON output
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Forbidden: CLI execution only.\n");
}

$args = array_slice($argv, 1);
$apply = in_array('--apply', $args, true);
$refreshUnmodified = in_array('--refresh-unmodified', $args, true);
$noDb = in_array('--no-db', $args, true);
$jsonOutput = in_array('--json', $args, true);

if ($noDb && $apply) {
    fwrite(STDERR, "Error: --apply cannot be combined with --no-db.\n");
    exit(1);
}

$manifestPath = dirname(__DIR__) . '/database/seeds/existing_45_pages_manifest.json';
$configPath = dirname(__DIR__) . '/private/config.php';
$expectDb = null;
$explicitBaseUrl = null;
foreach ($args as $arg) {
    if (str_starts_with($arg, '--manifest=')) {
        $manifestPath = substr($arg, 11);
    } elseif (str_starts_with($arg, '--config=')) {
        $configPath = substr($arg, 9);
    } elseif (str_starts_with($arg, '--expect-db=')) {
        $expectDb = trim(substr($arg, 12));
    } elseif (str_starts_with($arg, '--base-url=')) {
        $explicitBaseUrl = rtrim(trim(substr($arg, 11)), '/');
    }
}

if (!is_file($manifestPath) || !is_readable($manifestPath)) {
    fwrite(STDERR, "Error: Manifest file not found or unreadable: {$manifestPath}\n");
    fwrite(STDERR, "Generate it first via: node backend/scripts/export_existing_pages.mjs\n");
    exit(1);
}

$manifestRaw = file_get_contents($manifestPath);
$manifest = is_string($manifestRaw) ? json_decode($manifestRaw, true) : null;
if (!is_array($manifest) || !isset($manifest['pages']) || !is_array($manifest['pages'])) {
    fwrite(STDERR, "Error: Invalid manifest JSON structure.\n");
    exit(1);
}

$pages = $manifest['pages'];
$manifestErrors = [];
$seenPaths = [];

foreach ($pages as $idx => $entry) {
    if (!is_array($entry)) {
        $manifestErrors[] = "Entry #{$idx} is not an object.";
        continue;
    }
    $path = (string) ($entry['path'] ?? '');
    if ($path === '' || !str_starts_with($path, '/')) {
        $manifestErrors[] = "Entry #{$idx} has invalid canonical path '{$path}'.";
        continue;
    }
    if (isset($seenPaths[$path])) {
        $manifestErrors[] = "Duplicate canonical path in manifest: '{$path}'.";
        continue;
    }
    $seenPaths[$path] = true;
}

if ($manifestErrors !== []) {
    fwrite(STDERR, "Manifest validation failed:\n");
    foreach ($manifestErrors as $err) {
        fwrite(STDERR, "  - {$err}\n");
    }
    exit(1);
}

$pdo = null;
if (!$noDb) {
    if (!is_file($configPath) || !is_readable($configPath)) {
        fwrite(STDERR, "Error: Could not find readable private config at {$configPath}.\n");
        fwrite(STDERR, "Use --no-db for an offline manifest dry-run report, or pass --config=<path>.\n");
        exit(1);
    }
    $config = require $configPath;
    if (!is_array($config) || !isset($config['database']) || !is_array($config['database'])) {
        fwrite(STDERR, "Error: Configuration did not return a valid database array.\n");
        exit(1);
    }
    $db = $config['database'];
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=%s',
        $db['host'],
        (int) ($db['port'] ?? 3306),
        $db['name'],
        $db['charset'] ?? 'utf8mb4'
    );
    $pdo = new PDO($dsn, $db['user'], $db['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+00:00'",
    ]);

    $activeDb = (string) $pdo->query('SELECT DATABASE()')->fetchColumn();
    if ($expectDb !== null && $expectDb !== '' && $activeDb !== $expectDb) {
        fwrite(STDERR, "Error: Connected database '{$activeDb}' does not match --expect-db='{$expectDb}'. Aborting.\n");
        exit(1);
    }

    // Verify Phase 5B columns exist before querying or writing
    $colCheck = $pdo->prepare(
        'SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = \'cms_pages\'
           AND COLUMN_NAME IN (\'render_mode\', \'content_coverage\', \'content_verified_at\', \'source_checksum\', \'draft_blocks_json\')'
    );
    $colCheck->execute(['schema' => $activeDb !== '' ? $activeDb : $db['name']]);
    if ((int) $colCheck->fetchColumn() < 5) {
        fwrite(STDERR, "Error: Migration 002 columns missing on `cms_pages`. Run `php backend/scripts/migrate.php --apply` first.\n");
        exit(1);
    }

    if ($explicitBaseUrl === null && strtolower((string) ($config['app']['env'] ?? '')) === 'staging') {
        $appUrl = rtrim(trim((string) ($config['app']['url'] ?? '')), '/');
        if ($appUrl !== '' && filter_var($appUrl, FILTER_VALIDATE_URL)) {
            $explicitBaseUrl = $appUrl;
        }
    }
}

$manifestDomain = rtrim((string) ($manifest['domain'] ?? 'https://gocabuk.co.uk'), '/');
$rewriteBaseUrl = ($explicitBaseUrl !== null && $explicitBaseUrl !== '' && $explicitBaseUrl !== $manifestDomain)
    ? $explicitBaseUrl
    : null;
$rewriteUrl = static function (string $val) use ($manifestDomain, $rewriteBaseUrl): string {
    if ($rewriteBaseUrl === null || $val === '') {
        return $val;
    }
    return str_replace($manifestDomain, $rewriteBaseUrl, $val);
};

$nowUtc = gmdate('Y-m-d H:i:s');
$summary = [
    'mode' => $noDb ? 'offline-dry-run' : ($apply ? 'apply' : 'dry-run'),
    'refresh_unmodified' => $refreshUnmodified,
    'manifest_count' => count($pages),
    'would_create_or_created' => 0,
    'would_refresh_or_refreshed' => 0,
    'skipped_existing' => 0,
    'skipped_cms_managed' => 0,
    'errors' => 0,
];

/** @var list<array<string, mixed>> $reportRows */
$reportRows = [];

$isProtectedFromOverwrite = static function (array $row, int $revisionCount): bool {
    if ($row['updated_by'] !== null) {
        return true;
    }
    if ($row['content_verified_at'] !== null) {
        return true;
    }
    if ((string) $row['render_mode'] !== 'prerender_static') {
        return true;
    }
    if (in_array((string) $row['content_coverage'], ['partial_blocks', 'full_blocks'], true)) {
        return true;
    }
    if ($row['draft_blocks_json'] !== null) {
        return true;
    }
    if ($revisionCount > 0) {
        return true;
    }
    return false;
};

if ($apply && $pdo !== null) {
    $pdo->beginTransaction();
}

try {
    // Load existing rows & revision counts up front
    $existingByPath = [];
    $revisionCounts = [];
    if ($pdo !== null) {
        $rows = $pdo->query(
            'SELECT id, path, render_mode, content_coverage, content_verified_at,
                    updated_by, draft_blocks_json, source_checksum
             FROM cms_pages'
        )->fetchAll();
        foreach ($rows as $row) {
            $existingByPath[(string) $row['path']] = $row;
        }
        $revRows = $pdo->query('SELECT page_id, COUNT(*) AS cnt FROM cms_page_revisions GROUP BY page_id')->fetchAll();
        foreach ($revRows as $rv) {
            $revisionCounts[(int) $rv['page_id']] = (int) $rv['cnt'];
        }
    }

    $parentIdsByPath = [];
    foreach ($existingByPath as $ep => $erow) {
        $parentIdsByPath[$ep] = (int) $erow['id'];
    }

    // Sort so parent paths (e.g. '/') are inserted before children
    usort($pages, static function (array $a, array $b): int {
        $da = substr_count(trim((string) $a['path'], '/'), '/');
        $db = substr_count(trim((string) $b['path'], '/'), '/');
        if ((string) $a['path'] === '/') {
            return -1;
        }
        if ((string) $b['path'] === '/') {
            return 1;
        }
        return $da === $db ? strcmp((string) $a['path'], (string) $b['path']) : ($da <=> $db);
    });

    foreach ($pages as $entry) {
        $path = (string) $entry['path'];
        $slug = mb_substr((string) ($entry['slug'] ?? 'page'), 0, 191, 'UTF-8');
        $template = mb_substr((string) ($entry['template'] ?? 'default'), 0, 60, 'UTF-8');
        $sourceComponent = mb_substr((string) ($entry['source_component'] ?? ''), 0, 120, 'UTF-8');
        $checksum = (string) ($entry['source_checksum'] ?? '');
        $title = mb_substr((string) ($entry['title'] ?? ''), 0, 191, 'UTF-8');
        $h1 = mb_substr((string) ($entry['h1'] ?? $title), 0, 191, 'UTF-8');
        $isHomepage = (int) ($entry['is_homepage'] ?? 0) === 1 ? 1 : 0;
        $parentPath = isset($entry['parent_path']) && is_string($entry['parent_path']) ? $entry['parent_path'] : null;
        $parentId = ($parentPath !== null && isset($parentIdsByPath[$parentPath])) ? $parentIdsByPath[$parentPath] : null;

        $seo = is_array($entry['seo'] ?? null) ? $entry['seo'] : [];
        $seoTitle = mb_substr((string) ($seo['seo_title'] ?? $title), 0, 191, 'UTF-8');
        $metaDesc = mb_substr((string) ($seo['meta_description'] ?? ''), 0, 320, 'UTF-8');
        $focusKeyphrase = mb_substr(trim((string) ($seo['focus_keyphrase'] ?? '')), 0, 120, 'UTF-8');
        $canonicalUrl = mb_substr($rewriteUrl((string) ($seo['canonical_url'] ?? '')), 0, 255, 'UTF-8');
        $robotsIndex = (($seo['robots_index'] ?? 'index') === 'noindex') ? 'noindex' : 'index';
        $robotsFollow = (($seo['robots_follow'] ?? 'follow') === 'nofollow') ? 'nofollow' : 'follow';
        $ogTitle = mb_substr((string) ($seo['og_title'] ?? $seoTitle), 0, 191, 'UTF-8');
        $ogDesc = mb_substr((string) ($seo['og_description'] ?? $metaDesc), 0, 320, 'UTF-8');
        $ogImageUrl = mb_substr($rewriteUrl((string) ($seo['og_image_url'] ?? '')), 0, 255, 'UTF-8');
        $ogImageAlt = mb_substr(trim((string) ($seo['og_image_alt'] ?? '')), 0, 255, 'UTF-8');
        $breadcrumbLabel = isset($seo['breadcrumb_label']) && is_string($seo['breadcrumb_label'])
            ? mb_substr($seo['breadcrumb_label'], 0, 120, 'UTF-8')
            : null;
        $sitemapInclude = (int) ($seo['sitemap_include'] ?? 1) === 1 ? 1 : 0;

        $hasMeta = ($seoTitle !== '' && $metaDesc !== '' && $canonicalUrl !== '' && $h1 !== '');
        $coverage = $hasMeta ? 'meta_only' : 'none';

        $schemaJson = null;
        if (isset($seo['schema_json']) && $seo['schema_json'] !== null) {
            $encodedSchema = json_encode($seo['schema_json'], JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            if ($encodedSchema !== false) {
                $schemaJson = $rewriteUrl($encodedSchema);
            }
        }
        $internalLinksJson = json_encode(
            is_array($seo['internal_links'] ?? null) ? array_values($seo['internal_links']) : [],
            JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
        ) ?: '[]';

        $existing = $existingByPath[$path] ?? null;

        if ($existing !== null) {
            $pageId = (int) $existing['id'];
            $revCount = $revisionCounts[$pageId] ?? 0;

            if ($isProtectedFromOverwrite($existing, $revCount)) {
                $summary['skipped_cms_managed']++;
                $reportRows[] = [
                    'path' => $path,
                    'action' => 'SKIPPED_CMS_MANAGED',
                    'render_mode' => (string) $existing['render_mode'],
                    'coverage' => (string) $existing['content_coverage'],
                    'component' => $sourceComponent,
                    'checksum' => substr($checksum, 0, 12),
                ];
                continue;
            }

            if (!$refreshUnmodified) {
                $summary['skipped_existing']++;
                $reportRows[] = [
                    'path' => $path,
                    'action' => 'SKIPPED_EXISTING',
                    'render_mode' => (string) $existing['render_mode'],
                    'coverage' => (string) $existing['content_coverage'],
                    'component' => $sourceComponent,
                    'checksum' => substr($checksum, 0, 12),
                ];
                continue;
            }

            if ($apply && $pdo !== null) {
                $upd = $pdo->prepare(
                    'UPDATE cms_pages
                     SET title = :title, h1 = :h1, template = :template,
                         source_component = :src_comp, source_checksum = :checksum,
                         content_coverage = :coverage, last_imported_at = :now
                     WHERE id = :id
                       AND updated_by IS NULL
                       AND content_verified_at IS NULL
                       AND render_mode = \'prerender_static\'
                       AND content_coverage IN (\'none\', \'meta_only\')
                       AND draft_blocks_json IS NULL'
                );
                $upd->execute([
                    'title' => $title,
                    'h1' => $h1,
                    'template' => $template,
                    'src_comp' => $sourceComponent !== '' ? $sourceComponent : null,
                    'checksum' => $checksum !== '' ? $checksum : null,
                    'coverage' => $coverage,
                    'now' => $nowUtc,
                    'id' => $pageId,
                ]);

                $seoUpsert = $pdo->prepare(
                    'INSERT INTO cms_seo_meta
                        (page_id, seo_title, meta_description, focus_keyphrase, canonical_url, robots_index, robots_follow,
                         og_title, og_description, og_image_url, og_image_alt, schema_json, breadcrumb_label, internal_links_json, sitemap_include)
                     VALUES
                        (:page_id, :seo_title, :meta_desc, :focus_kp, :canonical, :r_idx, :r_fol,
                         :og_title, :og_desc, :og_img, :og_img_alt, :schema_json, :bc_label, :links_json, :sm_inc)
                     ON DUPLICATE KEY UPDATE
                        seo_title = VALUES(seo_title),
                        meta_description = VALUES(meta_description),
                        focus_keyphrase = COALESCE(NULLIF(VALUES(focus_keyphrase), \'\'), focus_keyphrase),
                        canonical_url = VALUES(canonical_url),
                        robots_index = VALUES(robots_index),
                        robots_follow = VALUES(robots_follow),
                        og_title = VALUES(og_title),
                        og_description = VALUES(og_description),
                        og_image_url = VALUES(og_image_url),
                        og_image_alt = COALESCE(NULLIF(VALUES(og_image_alt), \'\'), og_image_alt),
                        schema_json = VALUES(schema_json),
                        breadcrumb_label = VALUES(breadcrumb_label),
                        internal_links_json = VALUES(internal_links_json),
                        sitemap_include = VALUES(sitemap_include)'
                );
                $seoUpsert->execute([
                    'page_id' => $pageId,
                    'seo_title' => $seoTitle,
                    'meta_desc' => $metaDesc,
                    'focus_kp' => $focusKeyphrase !== '' ? $focusKeyphrase : null,
                    'canonical' => $canonicalUrl,
                    'r_idx' => $robotsIndex,
                    'r_fol' => $robotsFollow,
                    'og_title' => $ogTitle !== '' ? $ogTitle : null,
                    'og_desc' => $ogDesc !== '' ? $ogDesc : null,
                    'og_img' => $ogImageUrl !== '' ? $ogImageUrl : null,
                    'og_img_alt' => $ogImageAlt !== '' ? $ogImageAlt : null,
                    'schema_json' => $schemaJson,
                    'bc_label' => $breadcrumbLabel,
                    'links_json' => $internalLinksJson,
                    'sm_inc' => $sitemapInclude,
                ]);
            }

            $summary['would_refresh_or_refreshed']++;
            $reportRows[] = [
                'path' => $path,
                'action' => $apply ? 'REFRESHED' : 'WOULD_REFRESH',
                'render_mode' => 'prerender_static',
                'coverage' => $coverage,
                'component' => $sourceComponent,
                'checksum' => substr($checksum, 0, 12),
            ];
            continue;
        }

        // New registration (always safe prerender_static + meta_only/none + content_verified_at = NULL)
        if ($apply && $pdo !== null) {
            $ins = $pdo->prepare(
                'INSERT INTO cms_pages
                    (parent_id, slug, path, page_type, title, h1, blocks_json, template,
                     render_mode, content_coverage, content_verified_at,
                     source_component, source_checksum, last_imported_at,
                     status, is_locked_system_route, is_homepage, published_at)
                 VALUES
                    (:parent_id, :slug, :path, \'static_override\', :title, :h1, \'[]\', :template,
                     \'prerender_static\', :coverage, NULL,
                     :src_comp, :checksum, :now,
                     \'published\', 1, :is_home, :pub_at)'
            );
            $ins->execute([
                'parent_id' => $parentId,
                'slug' => $slug,
                'path' => $path,
                'title' => $title,
                'h1' => $h1,
                'template' => $template,
                'coverage' => $coverage,
                'src_comp' => $sourceComponent !== '' ? $sourceComponent : null,
                'checksum' => $checksum !== '' ? $checksum : null,
                'now' => $nowUtc,
                'is_home' => $isHomepage,
                'pub_at' => $nowUtc,
            ]);
            $newPageId = (int) $pdo->lastInsertId();
            $parentIdsByPath[$path] = $newPageId;

            $seoIns = $pdo->prepare(
                'INSERT INTO cms_seo_meta
                    (page_id, seo_title, meta_description, focus_keyphrase, canonical_url, robots_index, robots_follow,
                     og_title, og_description, og_image_url, og_image_alt, schema_json, breadcrumb_label, internal_links_json, sitemap_include)
                 VALUES
                    (:page_id, :seo_title, :meta_desc, :focus_kp, :canonical, :r_idx, :r_fol,
                     :og_title, :og_desc, :og_img, :og_img_alt, :schema_json, :bc_label, :links_json, :sm_inc)'
            );
            $seoIns->execute([
                'page_id' => $newPageId,
                'seo_title' => $seoTitle,
                'meta_desc' => $metaDesc,
                'focus_kp' => $focusKeyphrase !== '' ? $focusKeyphrase : null,
                'canonical' => $canonicalUrl,
                'r_idx' => $robotsIndex,
                'r_fol' => $robotsFollow,
                'og_title' => $ogTitle !== '' ? $ogTitle : null,
                'og_desc' => $ogDesc !== '' ? $ogDesc : null,
                'og_img' => $ogImageUrl !== '' ? $ogImageUrl : null,
                'og_img_alt' => $ogImageAlt !== '' ? $ogImageAlt : null,
                'schema_json' => $schemaJson,
                'bc_label' => $breadcrumbLabel,
                'links_json' => $internalLinksJson,
                'sm_inc' => $sitemapInclude,
            ]);
        }

        $summary['would_create_or_created']++;
        $reportRows[] = [
            'path' => $path,
            'action' => $apply ? 'CREATED' : 'WOULD_CREATE',
            'render_mode' => 'prerender_static',
            'coverage' => $coverage,
            'component' => $sourceComponent,
            'checksum' => substr($checksum, 0, 12),
        ];
    }

    if ($apply && $pdo !== null) {
        $audit = $pdo->prepare(
            'INSERT INTO audit_logs (user_id, action, entity_type, entity_id, after_json)
             VALUES (NULL, :action, :etype, :eid, :after)'
        );
        $audit->execute([
            'action' => 'cms.pages_imported',
            'etype' => 'cms_pages',
            'eid' => 'batch:' . $nowUtc,
            'after' => json_encode($summary, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
        ]);
        $pdo->commit();
    }
} catch (Throwable $e) {
    if ($apply && $pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $summary['errors']++;
    fwrite(STDERR, 'Error (transaction rolled back): ' . $e->getMessage() . "\n");
    exit(1);
}

if ($jsonOutput) {
    fwrite(STDOUT, json_encode(['summary' => $summary, 'routes' => $reportRows], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n");
    exit(0);
}

fwrite(STDOUT, sprintf(
    "=== GO CAB UK 45-Page Importer (%s) ===\n",
    strtoupper($summary['mode'])
));
fwrite(STDOUT, sprintf(
    "Manifest routes: %d | Create: %d | Refresh: %d | Skipped existing: %d | Skipped CMS-managed: %d | Errors: %d\n\n",
    $summary['manifest_count'],
    $summary['would_create_or_created'],
    $summary['would_refresh_or_refreshed'],
    $summary['skipped_existing'],
    $summary['skipped_cms_managed'],
    $summary['errors']
));

foreach ($reportRows as $i => $row) {
    fwrite(STDOUT, sprintf(
        "%2d. %-36s | %-19s | %-16s | %-9s | %s (%s)\n",
        $i + 1,
        $row['path'],
        $row['action'],
        $row['render_mode'],
        $row['coverage'],
        $row['component'],
        $row['checksum']
    ));
}

if (!$apply) {
    fwrite(STDOUT, "\nDry-run complete. Zero database writes occurred.\n");
}

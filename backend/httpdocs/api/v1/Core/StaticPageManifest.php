<?php

declare(strict_types=1);

namespace GoCab\Core;

/**
 * Read-only loader for the 45 canonical existing GO CAB UK public pages manifest.
 *
 * Security & safety invariants:
 *   - Read-only; never modifies files on disk or performs automatic DB seeding.
 *   - Resolves strictly from bundled api/v1/Data/ (protected by .htaccess) or repo seeds fallback.
 *   - Preserves exact mixed trailing-slash canonical routes (e.g. /heathrow-airport-transfers/).
 *   - Used solely to make unimported existing public pages discoverable and safely importable
 *     into draft_blocks_json one page at a time upon explicit user action.
 */
final class StaticPageManifest
{
    /** @var list<array<string, mixed>>|null */
    private static ?array $cachedPages = null;
    private static string $cachedDomain = 'https://gocabuk.co.uk';

    /** @return list<array<string, mixed>> */
    public static function loadPages(): array
    {
        if (self::$cachedPages !== null) {
            return self::$cachedPages;
        }

        $candidates = [
            dirname(__DIR__) . '/Data/existing_45_pages_manifest.json',
            dirname(__DIR__, 4) . '/database/seeds/existing_45_pages_manifest.json',
        ];

        $loaded = [];
        foreach ($candidates as $path) {
            if (@is_file($path) && @is_readable($path)) {
                $raw = @file_get_contents($path);
                if (!is_string($raw) || $raw === '') {
                    continue;
                }
                $decoded = json_decode($raw, true);
                if (is_array($decoded) && isset($decoded['pages']) && is_array($decoded['pages'])) {
                    self::$cachedDomain = rtrim((string) ($decoded['domain'] ?? 'https://gocabuk.co.uk'), '/');
                    $seen = [];
                    foreach ($decoded['pages'] as $entry) {
                        if (!is_array($entry)) {
                            continue;
                        }
                        $entryPath = (string) ($entry['path'] ?? '');
                        if ($entryPath === '' || !str_starts_with($entryPath, '/') || isset($seen[$entryPath])) {
                            continue;
                        }
                        $seen[$entryPath] = true;
                        $loaded[] = $entry;
                    }
                    break;
                }
            }
        }

        self::$cachedPages = $loaded;
        return self::$cachedPages;
    }

    public static function manifestDomain(): string
    {
        self::loadPages();
        return self::$cachedDomain;
    }

    /** @return array<string, mixed>|null */
    public static function findByPath(string $path): ?array
    {
        $clean = trim($path);
        if ($clean === '' || !str_starts_with($clean, '/') || str_contains($clean, '..') || str_contains($clean, "\0")) {
            return null;
        }
        $normalizedClean = $clean === '/' ? '/' : rtrim($clean, '/');

        foreach (self::loadPages() as $entry) {
            $entryPath = (string) ($entry['path'] ?? '');
            if ($entryPath === $clean) {
                return $entry;
            }
        }
        foreach (self::loadPages() as $entry) {
            $entryPath = (string) ($entry['path'] ?? '');
            $normalizedEntry = $entryPath === '/' ? '/' : rtrim($entryPath, '/');
            if ($normalizedEntry === $normalizedClean) {
                return $entry;
            }
        }
        return null;
    }

    public static function hasPathConflict(string $path): bool
    {
        return self::findByPath($path) !== null;
    }

    /**
     * Rewrites production manifest domain URLs to the active staging/app domain.
     */
    public static function rewriteDomain(string $value, string $activeDomain): string
    {
        $manifestDomain = self::manifestDomain();
        $target = rtrim($activeDomain, '/');
        if ($value === '' || $target === '' || $target === $manifestDomain) {
            return $value;
        }
        return str_replace($manifestDomain, $target, $value);
    }

    /**
     * Returns a real UTC timestamp from the prerendered HTML file's mtime, or '' if unavailable.
     */
    public static function htmlFileUpdatedAt(string $httpdocsDir, string $canonicalPath): string
    {
        $baseReal = realpath($httpdocsDir);
        if ($baseReal === false) {
            return '';
        }
        $trimmed = trim($canonicalPath, '/');
        if (str_contains($trimmed, '..') || str_contains($trimmed, "\0")) {
            return '';
        }
        $candidate = $trimmed === ''
            ? $baseReal . DIRECTORY_SEPARATOR . 'index.html'
            : $baseReal . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $trimmed) . DIRECTORY_SEPARATOR . 'index.html';
        $resolved = realpath($candidate);
        if (
            $resolved === false
            || !str_starts_with($resolved, $baseReal . DIRECTORY_SEPARATOR)
            || !is_file($resolved)
        ) {
            return '';
        }
        $mtime = @filemtime($resolved);
        return is_int($mtime) && $mtime > 0 ? gmdate('Y-m-d H:i:s', $mtime) : '';
    }

    /**
     * Builds a read-only CMS summary row representing an unimported existing static page.
     *
     * @param array<string, mixed> $entry
     * @return array<string, mixed>
     */
    public static function toSummaryRow(array $entry, string $httpdocsDir): array
    {
        $path = (string) ($entry['path'] ?? '/');
        $seo = is_array($entry['seo'] ?? null) ? $entry['seo'] : [];
        $updatedAt = self::htmlFileUpdatedAt($httpdocsDir, $path);

        return [
            'id' => 0,
            'parent_id' => null,
            'slug' => (string) ($entry['slug'] ?? trim($path, '/')),
            'path' => $path,
            'page_type' => (string) ($entry['page_type'] ?? 'static_override'),
            'title' => (string) ($entry['title'] ?? ''),
            'h1' => (string) ($entry['h1'] ?? $entry['title'] ?? ''),
            'excerpt' => '',
            'template' => (string) ($entry['template'] ?? 'default'),
            'render_mode' => 'prerender_static',
            'content_coverage' => (string) ($entry['content_coverage'] ?? 'meta_only'),
            'content_verified_at' => null,
            'status' => 'published',
            'publish_at' => null,
            'deleted_at' => null,
            'is_locked_system_route' => (bool) ($entry['is_locked_system_route'] ?? true),
            'is_homepage' => (bool) ($entry['is_homepage'] ?? false),
            'is_manifest_only' => true,
            'lock_version' => 0,
            'has_draft' => false,
            'has_unpublished_draft' => false,
            'created_at' => $updatedAt,
            'updated_at' => $updatedAt,
            'published_at' => null,
            'updated_by_name' => null,
            'seo_title' => isset($seo['seo_title']) ? (string) $seo['seo_title'] : null,
            'meta_description' => isset($seo['meta_description']) ? (string) $seo['meta_description'] : null,
            'robots_index' => (string) ($seo['robots_index'] ?? 'index'),
            'sitemap_include' => (bool) ($seo['sitemap_include'] ?? true),
            'focus_keyphrase' => (string) ($seo['focus_keyphrase'] ?? ''),
            'source_component' => $entry['source_component'] ?? null,
        ];
    }

    /**
     * Builds a read-only CMS detail payload representing an unimported existing static page.
     *
     * @param array<string, mixed> $entry
     * @return array<string, mixed>
     */
    public static function toDetailPayload(array $entry, string $httpdocsDir, string $activeDomain): array
    {
        $summary = self::toSummaryRow($entry, $httpdocsDir);
        $path = (string) $summary['path'];
        $seo = is_array($entry['seo'] ?? null) ? $entry['seo'] : [];
        $canonicalRaw = (string) ($seo['canonical_url'] ?? ($activeDomain . $path));
        $canonical = self::rewriteDomain($canonicalRaw, $activeDomain);
        $ogImgRaw = (string) ($seo['og_image_url'] ?? '');
        $ogImg = $ogImgRaw !== '' ? self::rewriteDomain($ogImgRaw, $activeDomain) : '';

        return array_merge($summary, [
            'featured_media_id' => null,
            'featured_media_url' => null,
            'last_edited_note' => null,
            'blocks' => is_array($entry['blocks'] ?? null) ? $entry['blocks'] : [],
            'blocks_json' => is_array($entry['blocks'] ?? null) ? $entry['blocks'] : [],
            'draft_blocks' => null,
            'draft_blocks_json' => null,
            'draft_updated_at' => null,
            'revision_count' => 0,
            'seo' => [
                'seo_title' => (string) ($seo['seo_title'] ?? ''),
                'meta_description' => (string) ($seo['meta_description'] ?? ''),
                'focus_keyphrase' => (string) ($seo['focus_keyphrase'] ?? ''),
                'secondary_keyphrases' => [],
                'canonical_url' => $canonical,
                'robots_index' => (string) ($seo['robots_index'] ?? 'index'),
                'robots_follow' => (string) ($seo['robots_follow'] ?? 'follow'),
                'og_title' => (string) ($seo['og_title'] ?? ''),
                'og_description' => (string) ($seo['og_description'] ?? ''),
                'og_image_id' => null,
                'og_image_media_id' => null,
                'og_image_url' => $ogImg,
                'og_image_alt' => (string) ($seo['og_image_alt'] ?? ''),
                'breadcrumb_label' => (string) ($seo['breadcrumb_label'] ?? ''),
                'schema_json' => is_array($seo['schema_json'] ?? null) ? $seo['schema_json'] : null,
                'sitemap_include' => (bool) ($seo['sitemap_include'] ?? true),
                'sitemap_changefreq' => 'weekly',
                'sitemap_priority' => (bool) ($entry['is_homepage'] ?? false) ? 1.0 : 0.7,
            ],
        ]);
    }
}

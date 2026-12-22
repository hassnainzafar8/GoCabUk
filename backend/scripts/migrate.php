<?php

declare(strict_types=1);

/**
 * GO CAB UK — Safe Repeatable Database Migration & Seed Runner (CLI Only)
 *
 * Compatible with BOTH MySQL 8.0+ and MariaDB 10.6+:
 *   - Uses INFORMATION_SCHEMA existence checks before every ALTER TABLE
 *     (never relies on MariaDB-only `ADD COLUMN IF NOT EXISTS` syntax).
 *   - Tracks applied migrations and SHA-256 checksums in `schema_migrations`.
 *   - Strictly DRY-RUN by default (no DB writes without explicit `--apply`).
 *
 * Usage over SSH (never place inside public httpdocs/):
 *   php backend/scripts/migrate.php                  # Dry-run check only
 *   php backend/scripts/migrate.php --apply          # Apply pending migration(s)
 *   php backend/scripts/migrate.php --apply --seed   # Apply migrations + seed 002
 *   php backend/scripts/migrate.php --status         # Show applied migration status
 *
 * Note: Requires a migration/admin DB user with DDL privileges when applying;
 * switch runtime private/config.php back to the least-privilege user afterwards.
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Forbidden: CLI execution only.\n");
}

$args = array_slice($argv, 1);
$apply = in_array('--apply', $args, true);
$runSeed = in_array('--seed', $args, true);
$statusOnly = in_array('--status', $args, true);

$configPath = dirname(__DIR__) . '/private/config.php';
$expectDb = null;
foreach ($args as $arg) {
    if (str_starts_with($arg, '--config=')) {
        $configPath = substr($arg, 9);
    } elseif (str_starts_with($arg, '--expect-db=')) {
        $expectDb = trim(substr($arg, 12));
    }
}

if (!is_file($configPath) || !is_readable($configPath)) {
    fwrite(STDERR, "Error: Could not find readable private config at {$configPath}.\n");
    fwrite(STDERR, "Pass --config=/path/to/private/config.php or copy config.example.php.\n");
    exit(1);
}

$config = require $configPath;
if (!is_array($config) || !isset($config['database']) || !is_array($config['database'])) {
    fwrite(STDERR, "Error: Configuration did not return a valid database array.\n");
    exit(1);
}

$db = $config['database'];
foreach (['host', 'name', 'user', 'pass'] as $reqKey) {
    if (!isset($db[$reqKey]) || !is_string($db[$reqKey]) || $db[$reqKey] === '') {
        fwrite(STDERR, "Error: Missing required database.{$reqKey} in config.\n");
        exit(1);
    }
}
$dbName = $db['name'];

$dsn = sprintf(
    'mysql:host=%s;port=%d;dbname=%s;charset=%s',
    $db['host'],
    (int) ($db['port'] ?? 3306),
    $dbName,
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
$dbName = $activeDb !== '' ? $activeDb : $dbName;

$serverVersion = (string) $pdo->query('SELECT VERSION()')->fetchColumn();
$isMariaDb = stripos($serverVersion, 'mariadb') !== false;
fwrite(STDOUT, sprintf(
    "=== GO CAB UK Migration Runner (%s | DB: %s | Engine: %s) ===\n",
    $apply ? 'APPLY MODE' : 'DRY-RUN MODE',
    $dbName,
    $isMariaDb ? "MariaDB {$serverVersion}" : "MySQL {$serverVersion}"
));

$tableExists = static function (PDO $pdo, string $schema, string $table): bool {
    $stmt = $pdo->prepare(
        'SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :table LIMIT 1'
    );
    $stmt->execute(['schema' => $schema, 'table' => $table]);
    return (bool) $stmt->fetchColumn();
};

$columnExists = static function (PDO $pdo, string $schema, string $table, string $column): bool {
    $stmt = $pdo->prepare(
        'SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :table AND COLUMN_NAME = :col LIMIT 1'
    );
    $stmt->execute(['schema' => $schema, 'table' => $table, 'col' => $column]);
    return (bool) $stmt->fetchColumn();
};

$columnType = static function (PDO $pdo, string $schema, string $table, string $column): ?string {
    $stmt = $pdo->prepare(
        'SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :table AND COLUMN_NAME = :col LIMIT 1'
    );
    $stmt->execute(['schema' => $schema, 'table' => $table, 'col' => $column]);
    $val = $stmt->fetchColumn();
    return $val !== false ? (string) $val : null;
};

$indexExists = static function (PDO $pdo, string $schema, string $table, string $index): bool {
    $stmt = $pdo->prepare(
        'SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :table AND INDEX_NAME = :idx LIMIT 1'
    );
    $stmt->execute(['schema' => $schema, 'table' => $table, 'idx' => $index]);
    return (bool) $stmt->fetchColumn();
};

$fkExists = static function (PDO $pdo, string $schema, string $table, string $constraint): bool {
    $stmt = $pdo->prepare(
        'SELECT 1 FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :table AND CONSTRAINT_NAME = :fk AND CONSTRAINT_TYPE = \'FOREIGN KEY\' LIMIT 1'
    );
    $stmt->execute(['schema' => $schema, 'table' => $table, 'fk' => $constraint]);
    return (bool) $stmt->fetchColumn();
};

// Verify prerequisite baseline tables from 001_initial_schema.sql exist
foreach (['roles', 'permissions', 'role_permissions', 'users', 'cms_pages', 'cms_seo_meta', 'media_items', 'navigation_menus', 'site_settings'] as $reqTable) {
    if (!$tableExists($pdo, $dbName, $reqTable)) {
        fwrite(STDERR, "Error: Baseline table `{$reqTable}` missing. Run 001_initial_schema.sql and 001_initial_seed.sql first.\n");
        exit(1);
    }
}

$hasTracking = $tableExists($pdo, $dbName, 'schema_migrations');
$appliedMap = [];
if ($hasTracking) {
    foreach ($pdo->query('SELECT version, checksum_sha256, applied_at FROM schema_migrations ORDER BY version') as $row) {
        $appliedMap[(string) $row['version']] = $row;
    }
}

if ($statusOnly) {
    fwrite(STDOUT, "Tracking table `schema_migrations`: " . ($hasTracking ? 'present' : 'not yet created') . "\n");
    foreach ($appliedMap as $ver => $row) {
        fwrite(STDOUT, sprintf("  [APPLIED] %s @ %s (sha256:%s...)\n", $ver, $row['applied_at'], substr((string) $row['checksum_sha256'], 0, 12)));
    }
    exit(0);
}

$migrationFile = dirname(__DIR__) . '/database/migrations/002_cms_enhancement.sql';
$seedFile = dirname(__DIR__) . '/database/seeds/002_cms_roles_permissions.sql';

if (!is_file($migrationFile)) {
    fwrite(STDERR, "Error: Missing migration file {$migrationFile}.\n");
    exit(1);
}
$migrationChecksum = (string) hash_file('sha256', $migrationFile);
$migrationVersion = '002_cms_enhancement';

if (isset($appliedMap[$migrationVersion]) && $appliedMap[$migrationVersion]['checksum_sha256'] !== $migrationChecksum) {
    fwrite(STDERR, "Warning: Checksum mismatch for already-applied migration {$migrationVersion}.\n");
    fwrite(STDERR, "Refusing to overwrite tracking record automatically. Inspect schema manually.\n");
    exit(1);
}

/** @var list<array{label: string, needed: bool, sql: string}> $steps */
$steps = [];

$steps[] = [
    'label' => 'CREATE TABLE schema_migrations',
    'needed' => !$hasTracking,
    'sql' => "CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(64) NOT NULL,
        checksum_sha256 CHAR(64) NOT NULL,
        applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        notes VARCHAR(255) DEFAULT NULL,
        PRIMARY KEY (version)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
];

$currentStatusType = $columnType($pdo, $dbName, 'cms_pages', 'status') ?? '';
$statusNeedsUpdate = !str_contains($currentStatusType, "'archived'") || !str_contains($currentStatusType, "'trashed'");
$steps[] = [
    'label' => 'ALTER cms_pages.status (append archived, trashed)',
    'needed' => $statusNeedsUpdate,
    'sql' => "ALTER TABLE cms_pages MODIFY COLUMN status ENUM('draft', 'scheduled', 'published', 'unpublished', 'archived', 'trashed') NOT NULL DEFAULT 'draft'",
];

$addColumns = [
    ['cms_pages', 'render_mode', "ENUM('prerender_static', 'seo_overlay_static', 'cms_blocks') NOT NULL DEFAULT 'cms_blocks' AFTER template"],
    ['cms_pages', 'content_coverage', "ENUM('none', 'meta_only', 'partial_blocks', 'full_blocks') NOT NULL DEFAULT 'none' AFTER render_mode"],
    ['cms_pages', 'content_verified_at', 'DATETIME DEFAULT NULL AFTER content_coverage'],
    ['cms_pages', 'content_verified_by', 'BIGINT UNSIGNED DEFAULT NULL AFTER content_verified_at'],
    ['cms_pages', 'source_component', 'VARCHAR(120) DEFAULT NULL AFTER content_verified_by'],
    ['cms_pages', 'source_checksum', 'CHAR(64) DEFAULT NULL AFTER source_component'],
    ['cms_pages', 'last_imported_at', 'DATETIME DEFAULT NULL AFTER source_checksum'],
    ['cms_pages', 'deleted_at', 'DATETIME DEFAULT NULL AFTER published_at'],
    ['cms_pages', 'featured_media_id', 'BIGINT UNSIGNED DEFAULT NULL AFTER excerpt'],
    ['cms_pages', 'is_homepage', 'TINYINT(1) NOT NULL DEFAULT 0 AFTER is_locked_system_route'],
    ['cms_pages', 'lock_version', 'INT UNSIGNED NOT NULL DEFAULT 1 AFTER is_homepage'],
    ['cms_pages', 'last_edited_note', 'VARCHAR(255) DEFAULT NULL AFTER lock_version'],
    ['cms_pages', 'draft_blocks_json', 'JSON DEFAULT NULL AFTER blocks_json'],
    ['cms_pages', 'draft_updated_at', 'DATETIME DEFAULT NULL AFTER draft_blocks_json'],
    ['cms_pages', 'draft_updated_by', 'BIGINT UNSIGNED DEFAULT NULL AFTER draft_updated_at'],
    ['cms_seo_meta', 'secondary_keyphrases_json', 'JSON DEFAULT NULL AFTER focus_keyphrase'],
    ['cms_seo_meta', 'og_image_alt', 'VARCHAR(255) DEFAULT NULL AFTER og_image_url'],
    ['cms_seo_meta', 'sitemap_include', 'TINYINT(1) NOT NULL DEFAULT 1 AFTER internal_links_json'],
    ['cms_seo_meta', 'sitemap_changefreq', "ENUM('always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never') DEFAULT NULL AFTER sitemap_include"],
    ['cms_seo_meta', 'sitemap_priority', 'DECIMAL(2,1) DEFAULT NULL AFTER sitemap_changefreq'],
    ['media_items', 'caption', 'VARCHAR(255) DEFAULT NULL AFTER title'],
    ['media_items', 'checksum_sha256', 'CHAR(64) DEFAULT NULL AFTER file_size'],
    ['media_items', 'responsive_variants_json', 'JSON DEFAULT NULL AFTER webp_path'],
    ['media_items', 'is_bundled_static', 'TINYINT(1) NOT NULL DEFAULT 0 AFTER folder'],
    ['media_items', 'updated_at', 'DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP AFTER created_at'],
    ['media_items', 'description', 'TEXT DEFAULT NULL AFTER caption'],
    ['media_items', 'credit', 'VARCHAR(255) DEFAULT NULL AFTER description'],
    ['navigation_menus', 'parent_id', 'BIGINT UNSIGNED DEFAULT NULL AFTER page_id'],
];

foreach ($addColumns as [$tbl, $col, $def]) {
    $steps[] = [
        'label' => "ADD COLUMN {$tbl}.{$col}",
        'needed' => !$columnExists($pdo, $dbName, $tbl, $col),
        'sql' => "ALTER TABLE `{$tbl}` ADD COLUMN `{$col}` {$def}",
    ];
}

$addIndexes = [
    ['cms_pages', 'idx_cms_pages_status_mode', '(`status`, `render_mode`, `deleted_at`, `publish_at`)'],
    ['cms_pages', 'idx_cms_pages_parent_slug', '(`parent_id`, `slug`)'],
    ['cms_pages', 'idx_cms_pages_featured_media', '(`featured_media_id`)'],
    ['media_items', 'idx_media_checksum', '(`checksum_sha256`)'],
    ['navigation_menus', 'idx_nav_parent', '(`parent_id`)'],
];

foreach ($addIndexes as [$tbl, $idx, $cols]) {
    $steps[] = [
        'label' => "ADD INDEX {$tbl}.{$idx}",
        'needed' => !$indexExists($pdo, $dbName, $tbl, $idx),
        'sql' => "ALTER TABLE `{$tbl}` ADD KEY `{$idx}` {$cols}",
    ];
}

$addFks = [
    ['cms_pages', 'fk_pages_verified_by', '(`content_verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL'],
    ['cms_pages', 'fk_pages_featured_media', '(`featured_media_id`) REFERENCES `media_items` (`id`) ON DELETE SET NULL'],
    ['cms_pages', 'fk_pages_draft_updated_by', '(`draft_updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL'],
    ['navigation_menus', 'fk_nav_parent', '(`parent_id`) REFERENCES `navigation_menus` (`id`) ON DELETE SET NULL'],
];

foreach ($addFks as [$tbl, $fk, $def]) {
    $steps[] = [
        'label' => "ADD FK {$tbl}.{$fk}",
        'needed' => !$fkExists($pdo, $dbName, $tbl, $fk),
        'sql' => "ALTER TABLE `{$tbl}` ADD CONSTRAINT `{$fk}` FOREIGN KEY {$def}",
    ];
}

$steps[] = [
    'label' => 'CREATE TABLE cms_page_preview_tokens',
    'needed' => !$tableExists($pdo, $dbName, 'cms_page_preview_tokens'),
    'sql' => "CREATE TABLE IF NOT EXISTS cms_page_preview_tokens (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        page_id BIGINT UNSIGNED NOT NULL,
        token_hash CHAR(64) NOT NULL,
        render_target ENUM('default', 'cms_blocks', 'seo_overlay_static') NOT NULL DEFAULT 'default',
        label VARCHAR(120) DEFAULT NULL,
        expires_at DATETIME NOT NULL,
        revoked_at DATETIME DEFAULT NULL,
        last_used_at DATETIME DEFAULT NULL,
        created_by BIGINT UNSIGNED DEFAULT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_preview_token_hash (token_hash),
        KEY idx_preview_page_active (page_id, revoked_at, expires_at),
        CONSTRAINT fk_preview_page FOREIGN KEY (page_id) REFERENCES cms_pages (id) ON DELETE CASCADE,
        CONSTRAINT fk_preview_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
];

$steps[] = [
    'label' => 'CREATE TABLE cms_patterns',
    'needed' => !$tableExists($pdo, $dbName, 'cms_patterns'),
    'sql' => "CREATE TABLE IF NOT EXISTS cms_patterns (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        name VARCHAR(150) NOT NULL,
        slug VARCHAR(120) NOT NULL,
        category VARCHAR(60) NOT NULL DEFAULT 'general',
        description VARCHAR(255) DEFAULT NULL,
        blocks_json JSON NOT NULL,
        is_synced TINYINT(1) NOT NULL DEFAULT 1,
        status ENUM('active', 'archived') NOT NULL DEFAULT 'active',
        created_by BIGINT UNSIGNED DEFAULT NULL,
        updated_by BIGINT UNSIGNED DEFAULT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_patterns_slug (slug),
        KEY idx_cms_patterns_cat_status (category, status),
        CONSTRAINT fk_pattern_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL,
        CONSTRAINT fk_pattern_updated_by FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
];

$steps[] = [
    'label' => 'CREATE TABLE cms_media_usage',
    'needed' => !$tableExists($pdo, $dbName, 'cms_media_usage'),
    'sql' => "CREATE TABLE IF NOT EXISTS cms_media_usage (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        media_id BIGINT UNSIGNED NOT NULL,
        entity_type ENUM('cms_page', 'cms_seo_og', 'cms_pattern', 'site_setting', 'vehicle_category') NOT NULL,
        entity_id BIGINT UNSIGNED NOT NULL,
        field_context VARCHAR(80) NOT NULL,
        is_published_ref TINYINT(1) NOT NULL DEFAULT 0,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_media_usage_ref (media_id, entity_type, entity_id, field_context),
        KEY idx_media_usage_entity (entity_type, entity_id),
        KEY idx_media_usage_pub (media_id, is_published_ref),
        CONSTRAINT fk_mu_media FOREIGN KEY (media_id) REFERENCES media_items (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
];

$pending = 0;
$skipped = 0;
foreach ($steps as $step) {
    if (!$step['needed']) {
        $skipped++;
        fwrite(STDOUT, "  [SKIP]  {$step['label']} (already present)\n");
        continue;
    }
    $pending++;
    if (!$apply) {
        fwrite(STDOUT, "  [PLAN]  {$step['label']}\n");
        continue;
    }
    fwrite(STDOUT, "  [APPLY] {$step['label']}\n");
    $pdo->exec($step['sql']);
}

if ($apply) {
    $track = $pdo->prepare(
        'INSERT INTO schema_migrations (version, checksum_sha256, applied_at, notes)
         VALUES (:ver, :sum, :now, :notes)
         ON DUPLICATE KEY UPDATE notes = notes'
    );
    $track->execute([
        'ver' => $migrationVersion,
        'sum' => $migrationChecksum,
        'now' => gmdate('Y-m-d H:i:s'),
        'notes' => 'Phase 5B CMS foundation enhancement',
    ]);

    // Track 003_media_metadata separately since description/credit are applied idempotently above.
    $migration003File = dirname(__DIR__) . '/database/migrations/003_media_metadata.sql';
    if (
        is_file($migration003File)
        && $columnExists($pdo, $dbName, 'media_items', 'description')
        && $columnExists($pdo, $dbName, 'media_items', 'credit')
    ) {
        $track->execute([
            'ver' => '003_media_metadata',
            'sum' => (string) hash_file('sha256', $migration003File),
            'now' => gmdate('Y-m-d H:i:s'),
            'notes' => 'Phase 5D extended media metadata (description, credit)',
        ]);
    }
}

fwrite(STDOUT, "Migration summary: {$pending} " . ($apply ? 'applied' : 'pending') . ", {$skipped} already present.\n");

if ($runSeed) {
    if (!is_file($seedFile)) {
        fwrite(STDERR, "Error: Missing seed file {$seedFile}.\n");
        exit(1);
    }
    if (!$apply) {
        fwrite(STDOUT, "  [PLAN]  Seed 002_cms_roles_permissions.sql (editor, seo_manager, cms.delete, media.view, default settings)\n");
    } else {
        $sql = (string) file_get_contents($seedFile);
        // Strip SQL line comments safely before splitting on semicolons
        $lines = preg_split('/\r\n|\r|\n/', $sql) ?: [];
        $cleanLines = [];
        foreach ($lines as $line) {
            if (preg_match('/^\s*--/', $line) === 1) {
                continue;
            }
            $cleanLines[] = $line;
        }
        $statements = array_filter(array_map('trim', explode(';', implode("\n", $cleanLines))));

        $pdo->beginTransaction();
        try {
            foreach ($statements as $stmtSql) {
                if ($stmtSql !== '') {
                    $pdo->exec($stmtSql);
                }
            }
            $pdo->commit();
            fwrite(STDOUT, "  [APPLY] Seed 002_cms_roles_permissions.sql completed inside transaction.\n");
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            fwrite(STDERR, 'Error applying seed 002: ' . $e->getMessage() . "\n");
            exit(1);
        }

        // Verify critical invariant: admin must NOT gain backups.manage
        $checkAdminBackup = $pdo->query(
            "SELECT COUNT(*) FROM role_permissions rp
             INNER JOIN roles r ON r.id = rp.role_id
             INNER JOIN permissions p ON p.id = rp.permission_id
             WHERE r.slug = 'admin' AND p.slug = 'backups.manage'"
        )->fetchColumn();
        if ((int) $checkAdminBackup > 0) {
            fwrite(STDERR, "WARNING: Role `admin` currently has `backups.manage`! Verify manually.\n");
        } else {
            fwrite(STDOUT, "  [CHECK] Verified: `admin` remains excluded from `backups.manage`.\n");
        }
    }
}

if (!$apply) {
    fwrite(STDOUT, "\nDry-run complete. Zero database changes were made. Re-run with --apply to execute.\n");
}

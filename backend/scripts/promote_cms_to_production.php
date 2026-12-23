<?php

declare(strict_types=1);

/**
 * GO CAB UK — Production Schema Compatibility & Allow-Listed CMS Data Promotion Helper (CLI Only)
 *
 * Strictly CLI-only. Never place inside public httpdocs/.
 *
 * Safety invariants:
 *   - NEVER reads or copies staging secrets or DB credentials into production.
 *   - NEVER touches operational/customer tables (bookings, quotes, contacts, customers,
 *     drivers, journeys, payouts, receipts) or runtime/auth tables (sessions, resets,
 *     rate limits, preview tokens, audit logs, backup logs, users).
 *   - Rewrites staging.gocabuk.co.uk URLs to gocabuk.co.uk safely inside JSON & text fields.
 *   - Maps unknown staging *_by user IDs to NULL so production staff accounts stay isolated.
 *   - Runs in dry-run `check-only` mode by default; writes require `--mode=promote --apply`.
 *   - Keeps MySQL FOREIGN_KEY_CHECKS=1 throughout using ordered deletes/inserts and a
 *     second-pass parent_id update.
 *
 * Optional credential environment variables (never passed via CLI arguments):
 *   - PROD_MIGRATION_DB_USER / PROD_MIGRATION_DB_PASS
 *   - STAGING_DUMP_DB_USER   / STAGING_DUMP_DB_PASS
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Forbidden: CLI execution only.\n");
}

$args = array_slice($argv, 1);
$stagingConfigPath = '/var/www/vhosts/gocabuk.co.uk/staging-private/config.php';
$prodConfigPath = '/var/www/vhosts/gocabuk.co.uk/private/config.php';
$expectStagingDb = '';
$expectProdDb = '';
$mode = 'check-only';
$apply = false;
$allowOverwriteProdCms = false;
$rebuildSitemap = false;
$prodHttpdocs = '/var/www/vhosts/gocabuk.co.uk/httpdocs';

foreach ($args as $arg) {
    if (str_starts_with($arg, '--staging-config=')) {
        $stagingConfigPath = substr($arg, 17);
    } elseif (str_starts_with($arg, '--prod-config=')) {
        $prodConfigPath = substr($arg, 14);
    } elseif (str_starts_with($arg, '--expect-staging-db=')) {
        $expectStagingDb = trim(substr($arg, 20));
    } elseif (str_starts_with($arg, '--expect-prod-db=')) {
        $expectProdDb = trim(substr($arg, 17));
    } elseif (str_starts_with($arg, '--mode=')) {
        $mode = trim(substr($arg, 7));
    } elseif (str_starts_with($arg, '--prod-httpdocs=')) {
        $prodHttpdocs = rtrim(trim(substr($arg, 16)), '/');
    } elseif ($arg === '--apply') {
        $apply = true;
    } elseif ($arg === '--allow-overwrite-prod-cms') {
        $allowOverwriteProdCms = true;
    } elseif ($arg === '--rebuild-sitemap') {
        $rebuildSitemap = true;
    } elseif ($arg === '--help') {
        fwrite(STDOUT, "Usage: php promote_cms_to_production.php [--mode=check-only|promote] [--apply] [--allow-overwrite-prod-cms] [--rebuild-sitemap] --expect-staging-db=DB --expect-prod-db=DB\n");
        exit(0);
    } else {
        fwrite(STDERR, "Error: Unknown argument: {$arg}\n");
        exit(1);
    }
}

if (!in_array($mode, ['check-only', 'promote'], true)) {
    fwrite(STDERR, "Error: Invalid --mode '{$mode}'. Allowed: check-only, promote.\n");
    exit(1);
}
if ($mode === 'promote' && !$apply) {
    fwrite(STDERR, "Error: --mode=promote requires explicit --apply flag. Aborting.\n");
    exit(1);
}

const STAGING_HOST = 'staging.gocabuk.co.uk';
const PROD_URL = 'https://gocabuk.co.uk';

/**
 * Strictly allow-listed CMS & site-structure tables eligible for staging -> production promotion.
 * Ordered in forward FK insert order.
 *
 * @var list<string>
 */
const ALLOWED_CMS_TABLES = [
    'media_items',
    'cms_pages',
    'cms_page_revisions',
    'cms_seo_meta',
    'cms_patterns',
    'cms_redirects',
    'cms_media_usage',
    'navigation_menus',
    'site_settings',
    'vehicle_categories',
];

/** @var array<string, list<string>> */
const USER_FK_COLUMNS = [
    'media_items' => ['uploaded_by'],
    'cms_pages' => ['created_by', 'updated_by', 'content_verified_by', 'draft_updated_by'],
    'cms_page_revisions' => ['created_by'],
    'cms_patterns' => ['created_by', 'updated_by'],
    'cms_redirects' => ['created_by'],
    'site_settings' => ['updated_by'],
];

/** @var array<string, string> */
const SELF_PARENT_COLUMNS = [
    'cms_pages' => 'parent_id',
    'navigation_menus' => 'parent_id',
];

/** @var array<string, list<string>> */
const JSON_URL_COLUMNS = [
    'cms_pages' => ['blocks_json', 'draft_blocks_json'],
    'cms_page_revisions' => ['blocks_json', 'seo_snapshot_json'],
    'cms_seo_meta' => ['schema_json', 'internal_links_json'],
    'cms_patterns' => ['blocks_json'],
    'site_settings' => ['setting_value_json'],
];

/** @var array<string, list<string>> */
const TEXT_URL_COLUMNS = [
    'cms_seo_meta' => ['canonical_url', 'og_image_url'],
    'cms_redirects' => ['target_url'],
    'navigation_menus' => ['url'],
];

/**
 * Loads a private PHP config file strictly outside public webroots without printing secrets.
 *
 * @return array<string, mixed>
 */
function loadConfig(string $path, string $label): array
{
    if (!is_file($path) || !is_readable($path)) {
        fwrite(STDERR, "Error: {$label} config not found or unreadable at {$path}.\n");
        exit(1);
    }
    $cfg = require $path;
    if (!is_array($cfg) || !isset($cfg['database']) || !is_array($cfg['database'])) {
        fwrite(STDERR, "Error: {$label} config did not return a valid database array.\n");
        exit(1);
    }
    return $cfg;
}

/**
 * Validates production config invariants (never logs secret values).
 *
 * @param array<string, mixed> $prodCfg
 * @param array<string, mixed> $stagingCfg
 */
function validateEnvironmentIsolation(array $prodCfg, array $stagingCfg): void
{
    $prodEnv = strtolower(trim((string) ($prodCfg['app']['env'] ?? '')));
    $prodUrl = rtrim(trim((string) ($prodCfg['app']['url'] ?? '')), '/');
    $prodDebug = (bool) ($prodCfg['app']['debug'] ?? false);
    $prodOrigins = $prodCfg['app']['allowed_origins'] ?? [];
    $prodOriginsList = is_array($prodOrigins)
        ? array_map(static fn (mixed $v): string => rtrim(strtolower(trim((string) $v)), '/'), $prodOrigins)
        : [];
    $stagingEnv = strtolower(trim((string) ($stagingCfg['app']['env'] ?? '')));

    $errors = [];
    if ($prodEnv !== 'production') {
        $errors[] = "production app.env must be 'production' (got '{$prodEnv}')";
    }
    if ($prodDebug !== false) {
        $errors[] = 'production app.debug must be false';
    }
    if ($prodUrl !== PROD_URL) {
        $errors[] = "production app.url must be '" . PROD_URL . "' (got '{$prodUrl}')";
    }
    if (!in_array(strtolower(PROD_URL), $prodOriginsList, true)) {
        $errors[] = "production app.allowed_origins must include '" . PROD_URL . "'";
    }
    $prodSecret = (string) ($prodCfg['app']['app_secret'] ?? '');
    if ($prodSecret === '' || str_starts_with($prodSecret, 'REPLACE_WITH_')) {
        $errors[] = 'production app.app_secret is missing or still a placeholder';
    }
    $stagingSecret = (string) ($stagingCfg['app']['app_secret'] ?? '');
    if ($stagingSecret !== '' && hash_equals($stagingSecret, $prodSecret)) {
        $errors[] = 'production app.app_secret MUST differ from staging app.app_secret';
    }
    if ($stagingEnv === 'production') {
        $errors[] = 'staging config app.env must NOT be production';
    }

    if ($errors !== []) {
        fwrite(STDERR, "Environment isolation check FAILED:\n");
        foreach ($errors as $err) {
            fwrite(STDERR, "  - {$err}\n");
        }
        exit(1);
    }
    fwrite(STDOUT, "[OK] Environment isolation checks passed (env, debug, URL, allowed_origins, distinct secrets).\n");
}

/**
 * Connects via PDO using either explicit env-var overrides or the config's own DB credentials.
 *
 * @param array<string, mixed> $cfg
 */
function connectDb(array $cfg, string $userEnv, string $passEnv, string $label): PDO
{
    $db = $cfg['database'];
    $host = (string) ($db['host'] ?? '127.0.0.1');
    $port = (int) ($db['port'] ?? 3306);
    $name = (string) ($db['name'] ?? '');
    $charset = (string) ($db['charset'] ?? 'utf8mb4');
    $envUser = trim((string) getenv($userEnv));
    $envPass = (string) getenv($passEnv);
    $user = $envUser !== '' ? $envUser : (string) ($db['user'] ?? '');
    $pass = $envUser !== '' ? $envPass : (string) ($db['pass'] ?? '');

    if ($name === '' || $user === '' || $pass === '') {
        fwrite(STDERR, "Error: Missing {$label} database connection settings.\n");
        exit(1);
    }

    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s', $host, $port, $name, $charset);
    return new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+00:00'",
    ]);
}

/** @return array<string, array{data_type: string, column_type: string, is_nullable: string}> */
function fetchTableColumns(PDO $pdo, string $schema, string $table): array
{
    $stmt = $pdo->prepare(
        'SELECT COLUMN_NAME, DATA_TYPE, COLUMN_TYPE, IS_NULLABLE
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :table
         ORDER BY ORDINAL_POSITION ASC'
    );
    $stmt->execute(['schema' => $schema, 'table' => $table]);
    $cols = [];
    foreach ($stmt->fetchAll() as $row) {
        $cols[(string) $row['COLUMN_NAME']] = [
            'data_type' => strtolower((string) $row['DATA_TYPE']),
            'column_type' => strtolower((string) $row['COLUMN_TYPE']),
            'is_nullable' => strtoupper((string) $row['IS_NULLABLE']),
        ];
    }
    return $cols;
}

/** @return array<string, string> */
function fetchMigrationsMap(PDO $pdo, string $schema): array
{
    $stmt = $pdo->prepare(
        'SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :tbl LIMIT 1'
    );
    $stmt->execute(['schema' => $schema, 'tbl' => 'schema_migrations']);
    if (!$stmt->fetchColumn()) {
        return [];
    }
    $map = [];
    foreach ($pdo->query('SELECT version, checksum_sha256 FROM schema_migrations ORDER BY version ASC') as $row) {
        $map[(string) $row['version']] = (string) $row['checksum_sha256'];
    }
    return $map;
}

function rewriteStagingUrlsInString(string $value): string
{
    if ($value === '' || !str_contains($value, STAGING_HOST)) {
        return $value;
    }
    return str_replace(
        ['https://' . STAGING_HOST, 'http://' . STAGING_HOST, '//' . STAGING_HOST],
        [PROD_URL, PROD_URL, '//gocabuk.co.uk'],
        $value
    );
}

/**
 * Recursively rewrites staging domain references inside decoded JSON values cleanly.
 */
function rewriteStagingUrlsRecursive(mixed $node): mixed
{
    if (is_string($node)) {
        return rewriteStagingUrlsInString($node);
    }
    if (is_array($node)) {
        $out = [];
        foreach ($node as $k => $v) {
            $newKey = is_string($k) ? rewriteStagingUrlsInString($k) : $k;
            $out[$newKey] = rewriteStagingUrlsRecursive($v);
        }
        return $out;
    }
    return $node;
}

function rewriteJsonColumn(?string $raw): ?string
{
    if ($raw === null || $raw === '' || !str_contains($raw, STAGING_HOST)) {
        return $raw;
    }
    $decoded = json_decode($raw, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        return rewriteStagingUrlsInString($raw);
    }
    $rewritten = rewriteStagingUrlsRecursive($decoded);
    return json_encode($rewritten, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
}

function quoteIdent(string $ident): string
{
    if (preg_match('/^[a-zA-Z0-9_]+$/', $ident) !== 1) {
        throw new RuntimeException("Unsafe SQL identifier: {$ident}");
    }
    return '`' . $ident . '`';
}

function countRows(PDO $pdo, string $table): int
{
    return (int) $pdo->query('SELECT COUNT(*) FROM ' . quoteIdent($table))->fetchColumn();
}

$stagingCfg = loadConfig($stagingConfigPath, 'staging');
$prodCfg = loadConfig($prodConfigPath, 'production');
validateEnvironmentIsolation($prodCfg, $stagingCfg);

$stagingPdo = connectDb($stagingCfg, 'STAGING_DUMP_DB_USER', 'STAGING_DUMP_DB_PASS', 'staging');
$prodPdo = connectDb($prodCfg, 'PROD_MIGRATION_DB_USER', 'PROD_MIGRATION_DB_PASS', 'production');

$activeStagingDb = (string) $stagingPdo->query('SELECT DATABASE()')->fetchColumn();
$activeProdDb = (string) $prodPdo->query('SELECT DATABASE()')->fetchColumn();

if ($activeStagingDb === '' || $activeProdDb === '') {
    fwrite(STDERR, "Error: Unable to determine active database name on staging or production.\n");
    exit(1);
}
if ($activeStagingDb === $activeProdDb) {
    fwrite(STDERR, "Error: Staging DB and Production DB resolve to the SAME database ('{$activeProdDb}'). Aborting!\n");
    exit(1);
}
if ($expectStagingDb !== '' && $activeStagingDb !== $expectStagingDb) {
    fwrite(STDERR, "Error: Connected staging DB '{$activeStagingDb}' does not match --expect-staging-db='{$expectStagingDb}'. Aborting!\n");
    exit(1);
}
if ($expectProdDb !== '' && $activeProdDb !== $expectProdDb) {
    fwrite(STDERR, "Error: Connected production DB '{$activeProdDb}' does not match --expect-prod-db='{$expectProdDb}'. Aborting!\n");
    exit(1);
}

fwrite(STDOUT, "[OK] Verified distinct databases: staging='{$activeStagingDb}' -> production='{$activeProdDb}'.\n");

// 1. Compare schema_migrations tracking records
$stagingMigrations = fetchMigrationsMap($stagingPdo, $activeStagingDb);
$prodMigrations = fetchMigrationsMap($prodPdo, $activeProdDb);
$schemaWarnings = [];
$schemaErrors = [];

foreach ($stagingMigrations as $ver => $sum) {
    if (!isset($prodMigrations[$ver])) {
        $schemaWarnings[] = "Production is missing migration '{$ver}' present on staging (apply migrations before promoting data).";
    } elseif ($prodMigrations[$ver] !== $sum) {
        $schemaErrors[] = "Migration checksum mismatch for '{$ver}' between staging and production.";
    }
}

// 2. Compare every allow-listed table's columns & types strictly
$tableColumns = [];
$existingProdCmsCounts = [];
foreach (ALLOWED_CMS_TABLES as $table) {
    $stCols = fetchTableColumns($stagingPdo, $activeStagingDb, $table);
    $prCols = fetchTableColumns($prodPdo, $activeProdDb, $table);

    if ($stCols === []) {
        $schemaErrors[] = "Allow-listed table `{$table}` is missing on staging DB.";
        continue;
    }
    if ($prCols === []) {
        $schemaErrors[] = "Allow-listed table `{$table}` is missing on production DB (run schema migrations first).";
        continue;
    }

    foreach ($stCols as $colName => $stDef) {
        if (!isset($prCols[$colName])) {
            $schemaErrors[] = "Column `{$table}`.`{$colName}` exists on staging but is missing on production.";
            continue;
        }
        $prDef = $prCols[$colName];
        if ($stDef['column_type'] !== $prDef['column_type']) {
            $schemaErrors[] = "Column type mismatch on `{$table}`.`{$colName}`: staging={$stDef['column_type']} vs prod={$prDef['column_type']}.";
        }
    }

    $tableColumns[$table] = array_keys($stCols);
    $stCount = countRows($stagingPdo, $table);
    $prCount = countRows($prodPdo, $table);
    $existingProdCmsCounts[$table] = $prCount;
    fwrite(STDOUT, sprintf("  [TABLE] %-22s staging=%-5d prod=%-5d cols=%d\n", $table, $stCount, $prCount, count($stCols)));
}

// Report operational table counts read-only (never modified by this script)
foreach (['bookings', 'contact_enquiries', 'customers', 'users', 'user_roles'] as $opTable) {
    $prCols = fetchTableColumns($prodPdo, $activeProdDb, $opTable);
    if ($prCols !== []) {
        fwrite(STDOUT, sprintf("  [PROTECTED - READ ONLY] %-20s prod_rows=%d\n", $opTable, countRows($prodPdo, $opTable)));
    }
}

foreach ($schemaWarnings as $warn) {
    fwrite(STDOUT, "[WARN] {$warn}\n");
}
if ($schemaErrors !== []) {
    fwrite(STDERR, "Schema compatibility check FAILED:\n");
    foreach ($schemaErrors as $err) {
        fwrite(STDERR, "  - {$err}\n");
    }
    exit(1);
}
fwrite(STDOUT, "[OK] Schema compatibility verified across all " . count(ALLOWED_CMS_TABLES) . " allow-listed CMS tables.\n");

$nonEmptyProdTables = array_filter(
    $existingProdCmsCounts ?? [],
    static fn (int $cnt): bool => $cnt > 0
);
$totalExistingProdCmsRows = array_sum($existingProdCmsCounts ?? []);
if ($nonEmptyProdTables !== []) {
    fwrite(STDOUT, "[NOTICE] CMS promotion REPLACES all rows in the 10 allow-listed CMS tables (not a merge).\n");
    fwrite(STDOUT, "[NOTICE] Existing production CMS rows detected ({$totalExistingProdCmsRows} total across " . count($nonEmptyProdTables) . " table(s)):\n");
    foreach ($nonEmptyProdTables as $tbl => $cnt) {
        fwrite(STDOUT, sprintf("  - %s: %d row(s)\n", $tbl, $cnt));
    }
}

if ($mode === 'check-only') {
    if ($nonEmptyProdTables !== []) {
        fwrite(STDOUT, "[NOTICE] Running --mode=promote --apply requires explicit --allow-overwrite-prod-cms confirmation.\n");
    }
    fwrite(STDOUT, "Check-only complete. Zero changes written to production.\n");
    exit(0);
}

if ($nonEmptyProdTables !== [] && !$allowOverwriteProdCms) {
    fwrite(STDERR, "Refusing to promote CMS data: production already contains {$totalExistingProdCmsRows} row(s) across " . count($nonEmptyProdTables) . " allow-listed CMS table(s).\n");
    fwrite(STDERR, "Re-run with explicit --allow-overwrite-prod-cms (or enable allow_overwrite_prod_cms_data in GitHub Actions) only if you intend to REPLACE those rows.\n");
    exit(1);
}

// 3. Read valid production user IDs so missing staging *_by references map cleanly to NULL
$validProdUserIds = [];
foreach ($prodPdo->query('SELECT id FROM users') as $uRow) {
    $validProdUserIds[(int) $uRow['id']] = true;
}

// 4. Snapshot staging rows in memory (bounded to CMS content tables) & sanitize URLs + user FKs
$stagedData = [];
$deferredParents = [];
foreach (ALLOWED_CMS_TABLES as $table) {
    $cols = $tableColumns[$table];
    $quotedCols = implode(', ', array_map('quoteIdent', $cols));
    $rows = $stagingPdo->query("SELECT {$quotedCols} FROM " . quoteIdent($table))->fetchAll();

    $userCols = USER_FK_COLUMNS[$table] ?? [];
    $jsonCols = JSON_URL_COLUMNS[$table] ?? [];
    $textCols = TEXT_URL_COLUMNS[$table] ?? [];
    $parentCol = SELF_PARENT_COLUMNS[$table] ?? null;

    $processed = [];
    foreach ($rows as $row) {
        foreach ($userCols as $uCol) {
            if (array_key_exists($uCol, $row) && $row[$uCol] !== null) {
                $uid = (int) $row[$uCol];
                if (!isset($validProdUserIds[$uid])) {
                    $row[$uCol] = null;
                }
            }
        }
        foreach ($jsonCols as $jCol) {
            if (array_key_exists($jCol, $row) && is_string($row[$jCol])) {
                $row[$jCol] = rewriteJsonColumn($row[$jCol]);
            }
        }
        foreach ($textCols as $tCol) {
            if (array_key_exists($tCol, $row) && is_string($row[$tCol])) {
                $row[$tCol] = rewriteStagingUrlsInString($row[$tCol]);
            }
        }
        if ($parentCol !== null && array_key_exists($parentCol, $row) && $row[$parentCol] !== null) {
            $deferredParents[$table][] = ['id' => (int) $row['id'], 'parent_id' => (int) $row[$parentCol]];
            $row[$parentCol] = null;
        }
        $processed[] = $row;
    }
    $stagedData[$table] = $processed;
}

// 5. Promote atomically inside a single transaction (FOREIGN_KEY_CHECKS stays 1)
$prodPdo->beginTransaction();
try {
    // Delete in strict reverse dependency order
    foreach (array_reverse(ALLOWED_CMS_TABLES) as $table) {
        $prodPdo->exec('DELETE FROM ' . quoteIdent($table));
    }

    // Insert in strict forward dependency order
    foreach (ALLOWED_CMS_TABLES as $table) {
        $rows = $stagedData[$table];
        if ($rows === []) {
            continue;
        }
        $cols = $tableColumns[$table];
        $quotedCols = implode(', ', array_map('quoteIdent', $cols));
        $placeholders = [];
        foreach ($cols as $idx => $col) {
            $placeholders[] = ':c' . $idx;
        }
        $sql = 'INSERT INTO ' . quoteIdent($table) . " ({$quotedCols}) VALUES (" . implode(', ', $placeholders) . ')';
        $stmt = $prodPdo->prepare($sql);

        foreach ($rows as $row) {
            $bind = [];
            foreach ($cols as $idx => $col) {
                $bind['c' . $idx] = $row[$col] ?? null;
            }
            $stmt->execute($bind);
        }
    }

    // Restore self-referential parent_id links cleanly
    foreach ($deferredParents as $table => $links) {
        $parentCol = SELF_PARENT_COLUMNS[$table];
        $upd = $prodPdo->prepare(
            'UPDATE ' . quoteIdent($table) . ' SET ' . quoteIdent($parentCol) . ' = :pid WHERE id = :id'
        );
        foreach ($links as $link) {
            $upd->execute(['pid' => $link['parent_id'], 'id' => $link['id']]);
        }
    }

    // Verify exact row counts match staging
    foreach (ALLOWED_CMS_TABLES as $table) {
        $expected = count($stagedData[$table]);
        $actual = countRows($prodPdo, $table);
        if ($actual !== $expected) {
            throw new RuntimeException("Row count mismatch on `{$table}`: expected {$expected}, got {$actual}.");
        }
    }

    // Verify zero stray staging URLs remain in published canonical/OG/redirect/nav fields
    $leakChecks = [
        ['cms_seo_meta', 'canonical_url'],
        ['cms_seo_meta', 'og_image_url'],
        ['cms_redirects', 'target_url'],
        ['navigation_menus', 'url'],
    ];
    foreach ($leakChecks as [$tbl, $col]) {
        $stmt = $prodPdo->prepare(
            'SELECT COUNT(*) FROM ' . quoteIdent($tbl) . ' WHERE ' . quoteIdent($col) . ' LIKE :pat'
        );
        $stmt->execute(['pat' => '%' . STAGING_HOST . '%']);
        $leaks = (int) $stmt->fetchColumn();
        if ($leaks > 0) {
            throw new RuntimeException("Detected {$leaks} remaining staging URL(s) in `{$tbl}`.`{$col}` after rewrite.");
        }
    }

    $prodPdo->commit();
    fwrite(STDOUT, "[OK] Promoted all " . count(ALLOWED_CMS_TABLES) . " allow-listed CMS tables atomically with URL rewriting.\n");
} catch (Throwable $e) {
    if ($prodPdo->inTransaction()) {
        $prodPdo->rollBack();
    }
    fwrite(STDERR, "ERROR: CMS promotion rolled back cleanly: " . $e->getMessage() . "\n");
    exit(1);
}

// 6. Optional atomic sitemap.xml rebuild on production
if ($rebuildSitemap) {
    $blockSanitizerFile = $prodHttpdocs . '/api/v1/Core/BlockSanitizer.php';
    $sitemapGenFile = $prodHttpdocs . '/api/v1/Core/SitemapGenerator.php';
    if (is_file($blockSanitizerFile) && is_file($sitemapGenFile)) {
        require_once $blockSanitizerFile;
        require_once $sitemapGenFile;
        $generator = new \GoCab\Core\SitemapGenerator($prodPdo, PROD_URL);
        $res = $generator->writeAtomic($prodHttpdocs);
        fwrite(STDOUT, "[OK] Rebuilt production sitemap.xml atomically ({$res['url_count']} URLs) for " . PROD_URL . ".\n");
    } else {
        fwrite(STDOUT, "[WARN] SitemapGenerator files not found in {$prodHttpdocs}; skipped sitemap rebuild.\n");
    }
}

<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\CacheManager;
use GoCab\Core\Config;
use GoCab\Core\Response;
use PDO;

/**
 * GO CAB UK — Honest Backup & Cache Control Controller (Phase 5F)
 *
 * Strictly restricted:
 *   - Backup endpoints require `backups.manage` (`admin` role intentionally excluded!).
 *   - Never executes shell commands from user input and NEVER fakes backup success.
 *   - On shared/Plesk hosts where `mysqldump` or writable backup directory is not
 *     configured, reports clear environment capabilities and recommends Plesk Scheduled Backups.
 */
final class BackupController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly Config $config,
        private readonly Auth $auth,
        private readonly AuditLogger $audit,
        private readonly CacheManager $cache
    ) {
    }

    public function index(): never
    {
        $this->auth->requirePermission('backups.manage');

        $backupDir = $this->backupDir();
        $dirExists = is_dir($backupDir);
        $dirWritable = $dirExists && is_writable($backupDir);
        $sqlDumpSupported = extension_loaded('pdo_mysql');

        $logs = $this->pdo->query(
            'SELECT b.id, b.backup_type, b.file_name, b.file_size, b.checksum_sha256,
                    b.status, b.error_message, b.created_at, u.name AS created_by_name
             FROM backup_logs b
             LEFT JOIN users u ON u.id = b.created_by
             ORDER BY b.created_at DESC
             LIMIT 50'
        )->fetchAll();

        $formatted = array_map(static fn (array $r): array => [
            'id' => (int) $r['id'],
            'backup_type' => (string) $r['backup_type'],
            'file_name' => (string) $r['file_name'],
            'file_size' => $r['file_size'] !== null ? (int) $r['file_size'] : null,
            'checksum_sha256' => $r['checksum_sha256'] !== null ? (string) $r['checksum_sha256'] : null,
            'status' => (string) $r['status'],
            'error_message' => $r['error_message'] !== null ? (string) $r['error_message'] : null,
            'created_by_name' => $r['created_by_name'] !== null ? (string) $r['created_by_name'] : 'System',
            'created_at' => (string) $r['created_at'],
        ], $logs);

        Response::ok([
            'capabilities' => [
                'backup_dir_exists' => $dirExists,
                'backup_dir_writable' => $dirWritable,
                'php_pdo_export_available' => $sqlDumpSupported,
                'cache_enabled' => $this->cache->isEnabled(),
            ],
            'note' => 'Manual exports write a checksummed JSON snapshot of CMS tables (never secrets/sessions) into private storage outside httpdocs/. For full database + uploaded file backups, also enable scheduled backups inside Plesk.',
            'logs' => $formatted,
        ]);
    }

    /**
     * Creates a pure-PHP checksummed JSON snapshot of CMS tables ONLY if private/backups/
     * exists and is writable. Strictly excludes credentials, sessions, and password resets.
     */
    public function runSnapshot(): never
    {
        $user = $this->auth->requirePermission('backups.manage');
        $backupDir = $this->backupDir();

        if (!is_dir($backupDir) || !is_writable($backupDir)) {
            $errMsg = 'Private backup directory does not exist or is not writable on this host.';
            $logStmt = $this->pdo->prepare(
                'INSERT INTO backup_logs (backup_type, file_name, status, error_message, created_by)
                 VALUES (\'manual\', \'unavailable\', \'failed\', :err, :uid)'
            );
            $logStmt->execute(['err' => $errMsg, 'uid' => (int) $user['id']]);
            Response::error('backup_unavailable', $errMsg . ' Configure private/backups/ on Plesk or use Plesk Backup Manager.', 503);
        }

        // Strict allowlist of CMS & content tables (never exports users, sessions, password_resets, audit secrets)
        $tables = [
            'cms_pages',
            'cms_seo_meta',
            'cms_page_revisions',
            'cms_patterns',
            'cms_redirects',
            'cms_media_usage',
            'media_items',
            'navigation_menus',
            'site_settings',
            'vehicle_categories',
        ];

        $snapshot = [
            'app' => 'GO CAB UK',
            'format' => 'cms_content_snapshot_v1',
            'created_at_utc' => gmdate('c'),
            'tables' => [],
        ];

        try {
            foreach ($tables as $tbl) {
                $stmt = $this->pdo->query("SELECT * FROM `{$tbl}`");
                $snapshot['tables'][$tbl] = $stmt->fetchAll();
            }

            $json = json_encode($snapshot, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            if ($json === false) {
                throw new \RuntimeException('Failed to encode CMS snapshot JSON.');
            }

            $fileName = 'gocabuk-cms-snapshot-' . gmdate('Ymd-His') . '.json';
            $dest = rtrim($backupDir, '/\\') . DIRECTORY_SEPARATOR . $fileName;
            $tmp = $dest . '.tmp.' . bin2hex(random_bytes(4));

            if (file_put_contents($tmp, $json, LOCK_EX) === false) {
                @unlink($tmp);
                throw new \RuntimeException('Failed writing snapshot temporary file.');
            }
            @chmod($tmp, 0640);
            if (!@rename($tmp, $dest)) {
                @unlink($tmp);
                throw new \RuntimeException('Failed finalizing snapshot file.');
            }

            $size = (int) filesize($dest);
            $sha = (string) hash_file('sha256', $dest);

            $ins = $this->pdo->prepare(
                'INSERT INTO backup_logs (backup_type, file_name, file_size, checksum_sha256, status, created_by)
                 VALUES (\'manual\', :file, :size, :sha, \'completed\', :uid)'
            );
            $ins->execute([
                'file' => $fileName,
                'size' => $size,
                'sha' => $sha,
                'uid' => (int) $user['id'],
            ]);

            $this->audit->log((int) $user['id'], 'backup.snapshot_created', 'backup_log', (string) $this->pdo->lastInsertId(), null, [
                'file_name' => $fileName,
                'file_size' => $size,
                'checksum_sha256' => $sha,
            ]);

            Response::ok([
                'file_name' => $fileName,
                'file_size' => $size,
                'checksum_sha256' => $sha,
                'message' => 'CMS content snapshot saved to private storage.',
            ], 201);
        } catch (\Throwable $e) {
            $msg = mb_substr($e->getMessage(), 0, 480, 'UTF-8');
            $this->pdo->prepare(
                'INSERT INTO backup_logs (backup_type, file_name, status, error_message, created_by)
                 VALUES (\'manual\', \'failed\', \'failed\', :err, :uid)'
            )->execute(['err' => $msg, 'uid' => (int) $user['id']]);
            $this->config->logError('CMS backup snapshot failed', $e);
            Response::error('backup_failed', 'CMS snapshot could not be completed. Check server error logs.', 500);
        }
    }

    public function clearCache(): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $removed = $this->cache->clearAll();

        $this->audit->log((int) $user['id'], 'cache.cleared', 'cache', 'all', null, [
            'files_removed' => $removed,
            'cache_enabled' => $this->cache->isEnabled(),
        ]);

        Response::ok([
            'files_removed' => $removed,
            'cache_enabled' => $this->cache->isEnabled(),
            'message' => $this->cache->isEnabled()
                ? "Cleared {$removed} cached file(s)."
                : 'Page cache is currently disabled in config; stale cache files cleared.',
        ]);
    }

    private function backupDir(): string
    {
        $configured = (string) $this->config->get('app.backup_dir', '');
        if ($configured !== '') {
            return $configured;
        }
        return $this->config->privateDir() . '/backups';
    }
}

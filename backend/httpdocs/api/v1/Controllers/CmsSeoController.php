<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\BlockSanitizer;
use GoCab\Core\Config;
use GoCab\Core\Response;
use GoCab\Core\SitemapGenerator;
use PDO;

/**
 * Manages 301/302 redirects (with open-redirect & loop prevention),
 * atomic sitemap preview/rebuild, and safe robots.txt controls.
 */
final class CmsSeoController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly Config $config,
        private readonly Auth $auth,
        private readonly AuditLogger $audit,
        private readonly SitemapGenerator $sitemap
    ) {
    }

    public function listRedirects(): never
    {
        $this->auth->requirePermission('seo.view');
        $q = trim((string) ($_GET['q'] ?? ''));
        if ($q !== '') {
            $stmt = $this->pdo->prepare(
                'SELECT id, source_path, target_url, status_code, is_active, hit_count, note, updated_at
                 FROM cms_redirects WHERE source_path LIKE :q OR target_url LIKE :q ORDER BY source_path ASC'
            );
            $stmt->execute(['q' => '%' . $q . '%']);
        } else {
            $stmt = $this->pdo->query(
                'SELECT id, source_path, target_url, status_code, is_active, hit_count, note, updated_at
                 FROM cms_redirects ORDER BY source_path ASC'
            );
        }
        $rows = array_map(static function (array $r): array {
            $r['id'] = (int) $r['id'];
            $r['status_code'] = (int) $r['status_code'];
            $r['is_active'] = (bool) $r['is_active'];
            $r['hit_count'] = (int) $r['hit_count'];
            return $r;
        }, $stmt->fetchAll());
        Response::ok(['redirects' => $rows]);
    }

    public function storeRedirect(): never
    {
        $user = $this->auth->requirePermission('seo.manage');
        $body = Response::readJsonBody();
        $source = $this->normalizeSourcePath((string) ($body['source_path'] ?? ''));
        $target = $this->validateRedirectTarget((string) ($body['target_url'] ?? ''));
        $statusCode = ((int) ($body['status_code'] ?? 301) === 302) ? 302 : 301;
        $isActive = array_key_exists('is_active', $body) ? ((bool) $body['is_active'] ? 1 : 0) : 1;
        $note = BlockSanitizer::sanitizePlainText($body['note'] ?? '', 255);

        $this->assertNoRedirectLoop($source, $target);

        $dup = $this->pdo->prepare('SELECT 1 FROM cms_redirects WHERE source_path = :s LIMIT 1');
        $dup->execute(['s' => $source]);
        if ($dup->fetchColumn()) {
            Response::error('duplicate_redirect', 'A redirect rule for this source URL already exists.', 409);
        }

        $ins = $this->pdo->prepare(
            'INSERT INTO cms_redirects (source_path, target_url, status_code, is_active, note, created_by)
             VALUES (:src, :tgt, :code, :active, :note, :uid)'
        );
        $ins->execute([
            'src' => $source,
            'tgt' => $target,
            'code' => $statusCode,
            'active' => $isActive,
            'note' => $note !== '' ? $note : null,
            'uid' => (int) $user['id'],
        ]);
        $id = (int) $this->pdo->lastInsertId();
        $this->audit->log((int) $user['id'], 'seo.redirect_created', 'cms_redirect', (string) $id, null, ['source_path' => $source, 'target_url' => $target]);
        Response::ok(['id' => $id], 201);
    }

    /** @param array<string, string> $params */
    public function updateRedirect(array $params): never
    {
        $user = $this->auth->requirePermission('seo.manage');
        $id = (int) ($params['id'] ?? 0);
        $body = Response::readJsonBody();

        $curStmt = $this->pdo->prepare('SELECT * FROM cms_redirects WHERE id = :id LIMIT 1');
        $curStmt->execute(['id' => $id]);
        $cur = $curStmt->fetch();
        if (!$cur) {
            Response::error('not_found', 'Redirect not found.', 404);
        }

        $source = array_key_exists('source_path', $body) ? $this->normalizeSourcePath((string) $body['source_path']) : (string) $cur['source_path'];
        $target = array_key_exists('target_url', $body) ? $this->validateRedirectTarget((string) $body['target_url']) : (string) $cur['target_url'];
        $statusCode = array_key_exists('status_code', $body) ? (((int) $body['status_code'] === 302) ? 302 : 301) : (int) $cur['status_code'];
        $isActive = array_key_exists('is_active', $body) ? ((bool) $body['is_active'] ? 1 : 0) : (int) $cur['is_active'];
        $note = array_key_exists('note', $body) ? BlockSanitizer::sanitizePlainText($body['note'], 255) : (string) ($cur['note'] ?? '');

        $this->assertNoRedirectLoop($source, $target, $id);

        $dup = $this->pdo->prepare('SELECT 1 FROM cms_redirects WHERE source_path = :s AND id <> :id LIMIT 1');
        $dup->execute(['s' => $source, 'id' => $id]);
        if ($dup->fetchColumn()) {
            Response::error('duplicate_redirect', 'Another redirect already uses that source path.', 409);
        }

        $upd = $this->pdo->prepare(
            'UPDATE cms_redirects SET source_path = :src, target_url = :tgt, status_code = :code, is_active = :active, note = :note WHERE id = :id'
        );
        $upd->execute(['src' => $source, 'tgt' => $target, 'code' => $statusCode, 'active' => $isActive, 'note' => $note !== '' ? $note : null, 'id' => $id]);
        $this->audit->log((int) $user['id'], 'seo.redirect_updated', 'cms_redirect', (string) $id, null, ['source_path' => $source, 'target_url' => $target, 'is_active' => (bool) $isActive]);
        Response::ok(['updated' => true]);
    }

    /** @param array<string, string> $params */
    public function deleteRedirect(array $params): never
    {
        $user = $this->auth->requirePermission('seo.manage');
        $id = (int) ($params['id'] ?? 0);
        $del = $this->pdo->prepare('DELETE FROM cms_redirects WHERE id = :id');
        $del->execute(['id' => $id]);
        $this->audit->log((int) $user['id'], 'seo.redirect_deleted', 'cms_redirect', (string) $id);
        Response::ok(['deleted' => $del->rowCount() > 0]);
    }

    public function previewSitemap(): never
    {
        $this->auth->requirePermission('seo.view');
        $entries = $this->sitemap->collectEntries();
        Response::ok([
            'url_count' => count($entries),
            'xml' => $this->sitemap->buildXml($entries),
        ]);
    }

    public function rebuildSitemap(): never
    {
        $user = $this->auth->requirePermission('seo.manage');
        $httpdocsDir = (string) $this->config->get('app.httpdocs_dir', '');
        if ($httpdocsDir === '' || !is_dir($httpdocsDir)) {
            Response::error('config_error', 'httpdocs_dir is not configured or accessible.', 500);
        }
        $result = $this->sitemap->writeAtomic($httpdocsDir);
        $this->audit->log((int) $user['id'], 'seo.sitemap_rebuilt', 'sitemap', 'sitemap.xml', null, ['url_count' => $result['url_count']]);
        Response::ok($result);
    }

    public function getRobots(): never
    {
        $this->auth->requirePermission('seo.view');
        $httpdocsDir = (string) $this->config->get('app.httpdocs_dir', '');
        $robotsPath = $httpdocsDir !== '' ? rtrim($httpdocsDir, '/\\') . '/robots.txt' : '';
        $content = ($robotsPath !== '' && is_file($robotsPath)) ? (string) file_get_contents($robotsPath) : '';
        Response::ok(['content' => $content]);
    }

    public function updateRobots(): never
    {
        $user = $this->auth->requirePermission('seo.manage');
        $body = Response::readJsonBody();
        $content = trim((string) ($body['content'] ?? ''));

        // Hard safety guard: always protect /api/ and /admin/
        if (!str_contains($content, 'Disallow: /api/')) {
            $content .= "\nDisallow: /api/";
        }
        if (!str_contains($content, 'Disallow: /admin/')) {
            $content .= "\nDisallow: /admin/";
        }
        if (preg_match('/^Disallow:\s*\/\s*$/mi', $content) === 1 && empty($body['confirm_block_all'])) {
            Response::error('confirmation_required', 'Blocking all search engines (Disallow: /) requires explicit double confirmation.', 409);
        }

        $httpdocsDir = realpath((string) $this->config->get('app.httpdocs_dir', ''));
        if ($httpdocsDir === false) {
            Response::error('config_error', 'httpdocs_dir is not accessible.', 500);
        }
        $target = $httpdocsDir . DIRECTORY_SEPARATOR . 'robots.txt';
        $tmp = $httpdocsDir . DIRECTORY_SEPARATOR . '.robots.txt.tmp.' . bin2hex(random_bytes(6));
        if (@file_put_contents($tmp, $content . "\n", LOCK_EX) === false || !@rename($tmp, $target)) {
            @unlink($tmp);
            Response::error('write_failed', 'Could not write robots.txt.', 500);
        }
        @chmod($target, 0644);
        $this->audit->log((int) $user['id'], 'seo.robots_updated', 'robots', 'robots.txt', null, ['length' => strlen($content)]);
        Response::ok(['saved' => true, 'content' => $content]);
    }

    private function normalizeSourcePath(string $raw): string
    {
        $trimmed = trim($raw);
        if ($trimmed === '' || !str_starts_with($trimmed, '/') || str_starts_with($trimmed, '//') || str_contains($trimmed, '\\') || preg_match('/[\x00-\x1F\x7F]/', $trimmed) === 1) {
            Response::error('validation_error', 'Source path must be a safe internal path starting with /.', 422, ['source_path' => 'Invalid path.']);
        }
        return $trimmed;
    }

    private function validateRedirectTarget(string $raw): string
    {
        $trimmed = trim($raw);
        if ($trimmed === '' || str_contains($trimmed, '\\') || str_starts_with($trimmed, '//') || preg_match('/[\x00-\x1F\x7F]/', $trimmed) === 1) {
            Response::error('validation_error', 'Destination URL is invalid or unsafe.', 422, ['target_url' => 'Invalid URL.']);
        }
        if (str_starts_with($trimmed, '/')) {
            return $trimmed;
        }
        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
        $host = strtolower((string) parse_url($trimmed, PHP_URL_HOST));
        $allowedHosts = array_map('strtolower', (array) $this->config->get('app.allowed_redirect_hosts', ['gocabuk.co.uk']));
        if (!in_array($scheme, ['https', 'http'], true) || $host === '' || !in_array($host, $allowedHosts, true) || !filter_var($trimmed, FILTER_VALIDATE_URL)) {
            Response::error('open_redirect_blocked', 'External redirect hosts are blocked. Use an internal path or an approved host.', 422, ['target_url' => 'Host not allowed.']);
        }
        return $trimmed;
    }

    private function assertNoRedirectLoop(string $source, string $target, ?int $excludeId = null): void
    {
        if ($source === $target) {
            Response::error('redirect_loop', 'Source and destination cannot be identical.', 422);
        }
        if (!str_starts_with($target, '/')) {
            return;
        }
        $visited = [$source => true];
        $current = $target;
        for ($i = 0; $i < 10; $i++) {
            if (isset($visited[$current])) {
                Response::error('redirect_loop', 'This rule creates a redirect loop.', 422);
            }
            $visited[$current] = true;
            $stmt = $excludeId !== null
                ? $this->pdo->prepare('SELECT target_url FROM cms_redirects WHERE source_path = :s AND is_active = 1 AND id <> :id LIMIT 1')
                : $this->pdo->prepare('SELECT target_url FROM cms_redirects WHERE source_path = :s AND is_active = 1 LIMIT 1');
            $params = ['s' => $current];
            if ($excludeId !== null) {
                $params['id'] = $excludeId;
            }
            $stmt->execute($params);
            $next = $stmt->fetchColumn();
            if (!is_string($next) || !str_starts_with($next, '/')) {
                break;
            }
            $current = $next;
        }
    }
}

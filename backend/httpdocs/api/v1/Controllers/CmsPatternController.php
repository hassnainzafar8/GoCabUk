<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\BlockSanitizer;
use GoCab\Core\CacheManager;
use GoCab\Core\MediaUsageTracker;
use GoCab\Core\Response;
use PDO;

/**
 * Reusable CMS content patterns (`cms_patterns`).
 *
 * By default inserting a pattern copies its blocks into a page so editing a
 * pattern never unexpectedly modifies existing published pages.
 */
final class CmsPatternController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly Auth $auth,
        private readonly AuditLogger $audit,
        private readonly MediaUsageTracker $mediaUsage,
        private readonly CacheManager $cache
    ) {
    }

    public function index(): never
    {
        $this->auth->requirePermission('cms.view');
        $rows = $this->pdo->query(
            'SELECT id, name, slug, category, description, blocks_json, is_synced, status, updated_at
             FROM cms_patterns ORDER BY category ASC, name ASC'
        )->fetchAll();

        $out = array_map(static function (array $row): array {
            return [
                'id' => (int) $row['id'],
                'name' => (string) $row['name'],
                'slug' => (string) $row['slug'],
                'category' => (string) $row['category'],
                'description' => (string) ($row['description'] ?? ''),
                'blocks' => json_decode((string) $row['blocks_json'], true) ?: [],
                'is_synced' => (bool) $row['is_synced'],
                'status' => (string) $row['status'],
                'updated_at' => $row['updated_at'],
            ];
        }, $rows);

        Response::ok(['patterns' => $out]);
    }

    public function store(): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $body = Response::readJsonBody(262144);
        $name = BlockSanitizer::sanitizePlainText($body['name'] ?? '', 150);
        if ($name === '') {
            Response::error('validation_error', 'Pattern name is required.', 422, ['name' => 'Required.']);
        }
        $slug = $this->uniqueSlug((string) ($body['slug'] ?? $name));
        $category = BlockSanitizer::sanitizePlainText($body['category'] ?? 'general', 60) ?: 'general';
        $desc = BlockSanitizer::sanitizePlainText($body['description'] ?? '', 255);
        $sanitized = BlockSanitizer::sanitizeBlocks(is_array($body['blocks'] ?? null) ? $body['blocks'] : []);
        $isSynced = !empty($body['is_synced']) ? 1 : 0;

        $ins = $this->pdo->prepare(
            "INSERT INTO cms_patterns (name, slug, category, description, blocks_json, is_synced, status, created_by, updated_by)
             VALUES (:name, :slug, :cat, :desc, :blocks, :synced, 'active', :uid, :uid2)"
        );
        $ins->execute([
            'name' => $name,
            'slug' => $slug,
            'cat' => $category,
            'desc' => $desc !== '' ? $desc : null,
            'blocks' => json_encode($sanitized['blocks'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?: '[]',
            'synced' => $isSynced,
            'uid' => (int) $user['id'],
            'uid2' => (int) $user['id'],
        ]);
        $id = (int) $this->pdo->lastInsertId();
        $this->mediaUsage->syncPattern($id, true, $sanitized['blocks']);
        $this->audit->log((int) $user['id'], 'cms.pattern_created', 'cms_pattern', (string) $id, null, ['name' => $name, 'slug' => $slug]);

        Response::ok(['id' => $id, 'slug' => $slug, 'warnings' => $sanitized['warnings']], 201);
    }

    /** @param array<string, string> $params */
    public function update(array $params): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $id = (int) ($params['id'] ?? 0);
        if ($id <= 0) {
            Response::error('invalid_id', 'Invalid pattern ID.', 400);
        }
        $body = Response::readJsonBody(262144);
        $stmt = $this->pdo->prepare('SELECT * FROM cms_patterns WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $existing = $stmt->fetch();
        if (!$existing) {
            Response::error('not_found', 'Pattern not found.', 404);
        }

        $name = array_key_exists('name', $body) ? BlockSanitizer::sanitizePlainText($body['name'], 150) : (string) $existing['name'];
        $category = array_key_exists('category', $body) ? BlockSanitizer::sanitizePlainText($body['category'], 60) : (string) $existing['category'];
        $desc = array_key_exists('description', $body) ? BlockSanitizer::sanitizePlainText($body['description'], 255) : (string) ($existing['description'] ?? '');
        $status = in_array(($body['status'] ?? $existing['status']), ['active', 'archived'], true) ? (string) ($body['status'] ?? $existing['status']) : 'active';
        $sanitized = array_key_exists('blocks', $body) && is_array($body['blocks'])
            ? BlockSanitizer::sanitizeBlocks($body['blocks'])
            : ['blocks' => json_decode((string) $existing['blocks_json'], true) ?: [], 'warnings' => []];

        $upd = $this->pdo->prepare(
            'UPDATE cms_patterns SET name = :name, category = :cat, description = :desc, blocks_json = :blocks, status = :status, updated_by = :uid WHERE id = :id'
        );
        $upd->execute([
            'name' => $name,
            'cat' => $category,
            'desc' => $desc !== '' ? $desc : null,
            'blocks' => json_encode($sanitized['blocks'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?: '[]',
            'status' => $status,
            'uid' => (int) $user['id'],
            'id' => $id,
        ]);

        $this->mediaUsage->syncPattern($id, $status === 'active', $sanitized['blocks']);
        if ((bool) $existing['is_synced']) {
            $this->cache->invalidateAllPages();
        }
        $this->audit->log((int) $user['id'], 'cms.pattern_updated', 'cms_pattern', (string) $id, null, ['name' => $name, 'status' => $status]);
        Response::ok(['id' => $id, 'warnings' => $sanitized['warnings']]);
    }

    /** @param array<string, string> $params */
    public function duplicate(array $params): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $id = (int) ($params['id'] ?? 0);
        $stmt = $this->pdo->prepare('SELECT * FROM cms_patterns WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $existing = $stmt->fetch();
        if (!$existing) {
            Response::error('not_found', 'Pattern not found.', 404);
        }
        $newSlug = $this->uniqueSlug((string) $existing['slug'] . '-copy');
        $ins = $this->pdo->prepare(
            "INSERT INTO cms_patterns (name, slug, category, description, blocks_json, is_synced, status, created_by, updated_by)
             VALUES (:name, :slug, :cat, :desc, :blocks, 0, 'active', :uid, :uid2)"
        );
        $ins->execute([
            'name' => mb_substr((string) $existing['name'] . ' (Copy)', 0, 150, 'UTF-8'),
            'slug' => $newSlug,
            'cat' => (string) $existing['category'],
            'desc' => $existing['description'],
            'blocks' => (string) $existing['blocks_json'],
            'uid' => (int) $user['id'],
            'uid2' => (int) $user['id'],
        ]);
        Response::ok(['id' => (int) $this->pdo->lastInsertId(), 'slug' => $newSlug], 201);
    }

    /** @param array<string, string> $params */
    public function destroy(array $params): never
    {
        $user = $this->auth->requirePermission('cms.delete');
        $id = (int) ($params['id'] ?? 0);
        if ($id <= 0) {
            Response::error('invalid_id', 'Invalid pattern ID.', 400);
        }
        $this->mediaUsage->clearEntity('cms_pattern', $id);
        $del = $this->pdo->prepare('DELETE FROM cms_patterns WHERE id = :id');
        $del->execute(['id' => $id]);
        $this->audit->log((int) $user['id'], 'cms.pattern_deleted', 'cms_pattern', (string) $id);
        Response::ok(['deleted' => $del->rowCount() > 0]);
    }

    private function uniqueSlug(string $raw): string
    {
        $base = trim(preg_replace('/[^a-z0-9\-]+/', '-', strtolower(trim($raw))) ?? '', '-');
        if ($base === '') {
            $base = 'pattern';
        }
        $candidate = $base;
        $i = 1;
        $check = $this->pdo->prepare('SELECT 1 FROM cms_patterns WHERE slug = :s LIMIT 1');
        while (true) {
            $check->execute(['s' => $candidate]);
            if (!$check->fetchColumn()) {
                return $candidate;
            }
            $i++;
            $candidate = $base . '-' . $i;
        }
    }
}

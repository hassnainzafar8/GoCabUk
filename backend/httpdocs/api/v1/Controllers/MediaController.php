<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\CacheManager;
use GoCab\Core\Config;
use GoCab\Core\ImageProcessor;
use GoCab\Core\MediaUsageTracker;
use GoCab\Core\Response;
use PDO;
use RuntimeException;

/**
 * GO CAB UK — Complete Media Library Controller (Phase 5D)
 *
 * Features:
 *   - Browse, search, filter by folder/type/usage, paginated results
 *   - Secure upload with ImageProcessor magic-byte validation & WebP/AVIF/responsive variants
 *   - Edit alt text, title, caption, description, credit, folder
 *   - Replace existing image file while preserving ID and referencing pages
 *   - Safe deletion blocked (HTTP 409) when referenced by published content via MediaUsageTracker
 *   - Honest runtime capabilities reporting (GD/Imagick/WebP/AVIF/writable uploads)
 */
final class MediaController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly Config $config,
        private readonly Auth $auth,
        private readonly AuditLogger $audit,
        private readonly MediaUsageTracker $mediaUsage,
        private readonly CacheManager $cache
    ) {
    }

    public function index(): never
    {
        $this->auth->requireAnyPermission(['media.view', 'media.manage', 'cms.manage']);

        $search = trim((string) ($_GET['search'] ?? ''));
        $folder = trim((string) ($_GET['folder'] ?? ''));
        $mimeFilter = trim((string) ($_GET['mime'] ?? ''));
        $usageFilter = trim((string) ($_GET['usage'] ?? '')); // 'used' | 'unused' | ''
        $page = max(1, (int) ($_GET['page'] ?? 1));
        $perPage = min(100, max(10, (int) ($_GET['per_page'] ?? 30)));
        $offset = ($page - 1) * $perPage;

        $where = ['1 = 1'];
        $bind = [];

        if ($search !== '') {
            $where[] = '(m.filename LIKE :q OR m.title LIKE :q OR m.alt_text LIKE :q OR m.caption LIKE :q)';
            $bind['q'] = '%' . $search . '%';
        }
        if ($folder !== '' && $folder !== 'all') {
            $where[] = 'm.folder = :folder';
            $bind['folder'] = $folder;
        }
        if ($mimeFilter !== '' && $mimeFilter !== 'all') {
            $where[] = 'm.mime_type = :mime';
            $bind['mime'] = $mimeFilter;
        }
        if ($usageFilter === 'used') {
            $where[] = 'EXISTS (SELECT 1 FROM cms_media_usage u WHERE u.media_id = m.id)';
        } elseif ($usageFilter === 'unused') {
            $where[] = 'NOT EXISTS (SELECT 1 FROM cms_media_usage u WHERE u.media_id = m.id)';
        }

        $whereSql = implode(' AND ', $where);

        $countStmt = $this->pdo->prepare("SELECT COUNT(*) FROM media_items m WHERE {$whereSql}");
        $countStmt->execute($bind);
        $total = (int) $countStmt->fetchColumn();

        $sql = "SELECT m.*,
                       (SELECT COUNT(*) FROM cms_media_usage u WHERE u.media_id = m.id) AS usage_count,
                       (SELECT COUNT(*) FROM cms_media_usage u WHERE u.media_id = m.id AND u.is_published_ref = 1) AS published_usage_count,
                       usr.name AS uploaded_by_name
                FROM media_items m
                LEFT JOIN users usr ON usr.id = m.uploaded_by
                WHERE {$whereSql}
                ORDER BY m.created_at DESC, m.id DESC
                LIMIT {$perPage} OFFSET {$offset}";

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($bind);
        $items = array_map(fn (array $r): array => $this->formatRow($r), $stmt->fetchAll());

        $foldersStmt = $this->pdo->query('SELECT DISTINCT folder FROM media_items ORDER BY folder ASC');
        $folders = array_values(array_map('strval', $foldersStmt->fetchAll(PDO::FETCH_COLUMN)));

        $uploadsDir = $this->uploadsDir();
        Response::ok([
            'items' => $items,
            'folders' => $folders,
            'pagination' => [
                'page' => $page,
                'per_page' => $perPage,
                'total' => $total,
                'total_pages' => max(1, (int) ceil($total / $perPage)),
            ],
            'capabilities' => ImageProcessor::capabilities($uploadsDir),
        ]);
    }

    /**
     * @param array<string, string> $params
     */
    public function show(array $params): never
    {
        $this->auth->requireAnyPermission(['media.view', 'media.manage', 'cms.manage']);
        $id = $this->parseId($params);

        $stmt = $this->pdo->prepare(
            'SELECT m.*, usr.name AS uploaded_by_name,
                    (SELECT COUNT(*) FROM cms_media_usage u WHERE u.media_id = m.id) AS usage_count,
                    (SELECT COUNT(*) FROM cms_media_usage u WHERE u.media_id = m.id AND u.is_published_ref = 1) AS published_usage_count
             FROM media_items m
             LEFT JOIN users usr ON usr.id = m.uploaded_by
             WHERE m.id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        if (!$row) {
            Response::error('not_found', 'Media item not found.', 404);
        }

        Response::ok([
            'item' => $this->formatRow($row),
            'usage' => $this->mediaUsage->getUsage($id),
        ]);
    }

    public function upload(): never
    {
        $user = $this->auth->requirePermission('media.manage');

        if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
            Response::error('validation_error', 'Please attach an image file using the "file" field.', 422);
        }

        $folder = preg_replace('/[^a-z0-9_\-]/', '-', strtolower(trim((string) ($_POST['folder'] ?? 'general')))) ?: 'general';
        $folder = mb_substr($folder, 0, 60, 'UTF-8');
        $altText = mb_substr(trim((string) ($_POST['alt_text'] ?? '')), 0, 255, 'UTF-8');
        $title = mb_substr(trim((string) ($_POST['title'] ?? '')), 0, 191, 'UTF-8');
        $caption = mb_substr(trim((string) ($_POST['caption'] ?? '')), 0, 255, 'UTF-8');
        $description = mb_substr(trim((string) ($_POST['description'] ?? '')), 0, 2000, 'UTF-8');
        $credit = mb_substr(trim((string) ($_POST['credit'] ?? '')), 0, 255, 'UTF-8');

        $uploadsDir = $this->uploadsDir();
        $maxBytes = (int) $this->config->get('uploads.max_bytes', 5 * 1024 * 1024);
        $webpQuality = (int) $this->config->get('cms.webp_quality', 82);
        $widths = $this->config->get('cms.responsive_widths', [480, 720, 1200]);
        if (!is_array($widths)) {
            $widths = [480, 720, 1200];
        }

        try {
            $processed = ImageProcessor::processUpload($_FILES['file'], $uploadsDir, $maxBytes, $webpQuality, $widths);
        } catch (RuntimeException $e) {
            Response::error('upload_rejected', $e->getMessage(), 422);
        }

        $variantsJson = json_encode($processed['responsive_variants'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        // Insert supporting optional migration 003 columns cleanly
        $hasExtendedMeta = $this->hasColumn('media_items', 'description') && $this->hasColumn('media_items', 'credit');
        if ($hasExtendedMeta) {
            $stmt = $this->pdo->prepare(
                'INSERT INTO media_items
                    (filename, storage_path, webp_path, responsive_variants_json, mime_type, file_size,
                     checksum_sha256, width, height, alt_text, title, caption, description, credit,
                     folder, is_bundled_static, uploaded_by)
                 VALUES
                    (:filename, :storage_path, :webp_path, :variants, :mime_type, :file_size,
                     :checksum, :width, :height, :alt_text, :title, :caption, :description, :credit,
                     :folder, 0, :uid)'
            );
            $stmt->execute([
                'filename' => $processed['filename'],
                'storage_path' => $processed['storage_path'],
                'webp_path' => $processed['webp_path'],
                'variants' => $variantsJson,
                'mime_type' => $processed['mime_type'],
                'file_size' => $processed['file_size'],
                'checksum' => $processed['checksum_sha256'],
                'width' => $processed['width'],
                'height' => $processed['height'],
                'alt_text' => $altText,
                'title' => $title !== '' ? $title : null,
                'caption' => $caption !== '' ? $caption : null,
                'description' => $description !== '' ? $description : null,
                'credit' => $credit !== '' ? $credit : null,
                'folder' => $folder,
                'uid' => (int) $user['id'],
            ]);
        } else {
            $stmt = $this->pdo->prepare(
                'INSERT INTO media_items
                    (filename, storage_path, webp_path, responsive_variants_json, mime_type, file_size,
                     checksum_sha256, width, height, alt_text, title, caption, folder, is_bundled_static, uploaded_by)
                 VALUES
                    (:filename, :storage_path, :webp_path, :variants, :mime_type, :file_size,
                     :checksum, :width, :height, :alt_text, :title, :caption, :folder, 0, :uid)'
            );
            $stmt->execute([
                'filename' => $processed['filename'],
                'storage_path' => $processed['storage_path'],
                'webp_path' => $processed['webp_path'],
                'variants' => $variantsJson,
                'mime_type' => $processed['mime_type'],
                'file_size' => $processed['file_size'],
                'checksum' => $processed['checksum_sha256'],
                'width' => $processed['width'],
                'height' => $processed['height'],
                'alt_text' => $altText,
                'title' => $title !== '' ? $title : null,
                'caption' => $caption !== '' ? $caption : null,
                'folder' => $folder,
                'uid' => (int) $user['id'],
            ]);
        }

        $newId = (int) $this->pdo->lastInsertId();
        $this->audit->log((int) $user['id'], 'media.uploaded', 'media_item', (string) $newId, null, [
            'storage_path' => $processed['storage_path'],
            'mime_type' => $processed['mime_type'],
            'file_size' => $processed['file_size'],
            'webp_generated' => $processed['webp_path'] !== null,
        ]);

        $fetch = $this->pdo->prepare('SELECT *, 0 AS usage_count, 0 AS published_usage_count FROM media_items WHERE id = :id LIMIT 1');
        $fetch->execute(['id' => $newId]);
        $row = $fetch->fetch();

        Response::ok([
            'item' => $row ? $this->formatRow($row) : ['id' => $newId],
            'capabilities' => ImageProcessor::capabilities($uploadsDir),
            'message' => 'Image uploaded successfully.',
        ], 201);
    }

    /**
     * @param array<string, string> $params
     */
    public function update(array $params): never
    {
        $user = $this->auth->requirePermission('media.manage');
        $id = $this->parseId($params);

        $existingStmt = $this->pdo->prepare('SELECT * FROM media_items WHERE id = :id LIMIT 1');
        $existingStmt->execute(['id' => $id]);
        $existing = $existingStmt->fetch();
        if (!$existing) {
            Response::error('not_found', 'Media item not found.', 404);
        }

        $body = Response::readJsonBody();
        $altText = array_key_exists('alt_text', $body)
            ? mb_substr(trim((string) $body['alt_text']), 0, 255, 'UTF-8')
            : (string) $existing['alt_text'];
        $title = array_key_exists('title', $body)
            ? mb_substr(trim((string) $body['title']), 0, 191, 'UTF-8')
            : (string) ($existing['title'] ?? '');
        $caption = array_key_exists('caption', $body)
            ? mb_substr(trim((string) $body['caption']), 0, 255, 'UTF-8')
            : (string) ($existing['caption'] ?? '');
        $folder = array_key_exists('folder', $body)
            ? (preg_replace('/[^a-z0-9_\-]/', '-', strtolower(trim((string) $body['folder']))) ?: 'general')
            : (string) $existing['folder'];
        $folder = mb_substr($folder, 0, 60, 'UTF-8');

        $hasExtendedMeta = $this->hasColumn('media_items', 'description') && $this->hasColumn('media_items', 'credit');
        if ($hasExtendedMeta) {
            $description = array_key_exists('description', $body)
                ? mb_substr(trim((string) $body['description']), 0, 2000, 'UTF-8')
                : (string) ($existing['description'] ?? '');
            $credit = array_key_exists('credit', $body)
                ? mb_substr(trim((string) $body['credit']), 0, 255, 'UTF-8')
                : (string) ($existing['credit'] ?? '');

            $upd = $this->pdo->prepare(
                'UPDATE media_items
                 SET alt_text = :alt, title = :title, caption = :caption,
                     description = :descr, credit = :credit, folder = :folder
                 WHERE id = :id'
            );
            $upd->execute([
                'alt' => $altText,
                'title' => $title !== '' ? $title : null,
                'caption' => $caption !== '' ? $caption : null,
                'descr' => $description !== '' ? $description : null,
                'credit' => $credit !== '' ? $credit : null,
                'folder' => $folder,
                'id' => $id,
            ]);
        } else {
            $upd = $this->pdo->prepare(
                'UPDATE media_items SET alt_text = :alt, title = :title, caption = :caption, folder = :folder WHERE id = :id'
            );
            $upd->execute([
                'alt' => $altText,
                'title' => $title !== '' ? $title : null,
                'caption' => $caption !== '' ? $caption : null,
                'folder' => $folder,
                'id' => $id,
            ]);
        }

        $this->cache->invalidateAllPages();
        $this->audit->log((int) $user['id'], 'media.updated', 'media_item', (string) $id, null, [
            'alt_text' => $altText,
            'folder' => $folder,
        ]);

        Response::ok(['id' => $id, 'message' => 'Media details updated.']);
    }

    /**
     * Replaces an uploaded image file in-place (preserving ID and references).
     * Bundled static Vite assets cannot be overwritten.
     *
     * @param array<string, string> $params
     */
    public function replace(array $params): never
    {
        $user = $this->auth->requirePermission('media.manage');
        $id = $this->parseId($params);

        $existingStmt = $this->pdo->prepare('SELECT * FROM media_items WHERE id = :id LIMIT 1');
        $existingStmt->execute(['id' => $id]);
        $existing = $existingStmt->fetch();
        if (!$existing) {
            Response::error('not_found', 'Media item not found.', 404);
        }
        if ((int) ($existing['is_bundled_static'] ?? 0) === 1) {
            Response::error('bundled_asset_protected', 'Bundled theme assets are read-only and cannot be replaced.', 409);
        }
        if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
            Response::error('validation_error', 'Please attach the replacement image file.', 422);
        }

        $uploadsDir = $this->uploadsDir();
        $maxBytes = (int) $this->config->get('uploads.max_bytes', 5 * 1024 * 1024);
        $webpQuality = (int) $this->config->get('cms.webp_quality', 82);
        $widths = $this->config->get('cms.responsive_widths', [480, 720, 1200]);
        if (!is_array($widths)) {
            $widths = [480, 720, 1200];
        }

        try {
            $processed = ImageProcessor::processUpload($_FILES['file'], $uploadsDir, $maxBytes, $webpQuality, $widths);
        } catch (RuntimeException $e) {
            Response::error('upload_rejected', $e->getMessage(), 422);
        }

        $oldVariants = is_string($existing['responsive_variants_json'] ?? null)
            ? json_decode((string) $existing['responsive_variants_json'], true)
            : null;

        $upd = $this->pdo->prepare(
            'UPDATE media_items
             SET filename = :filename,
                 storage_path = :storage_path,
                 webp_path = :webp_path,
                 responsive_variants_json = :variants,
                 mime_type = :mime_type,
                 file_size = :file_size,
                 checksum_sha256 = :checksum,
                 width = :width,
                 height = :height
             WHERE id = :id'
        );
        $upd->execute([
            'filename' => $processed['filename'],
            'storage_path' => $processed['storage_path'],
            'webp_path' => $processed['webp_path'],
            'variants' => json_encode($processed['responsive_variants'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            'mime_type' => $processed['mime_type'],
            'file_size' => $processed['file_size'],
            'checksum' => $processed['checksum_sha256'],
            'width' => $processed['width'],
            'height' => $processed['height'],
            'id' => $id,
        ]);

        // Clean up old uploaded files after DB swap succeeds
        ImageProcessor::deleteFiles(
            $uploadsDir,
            (string) $existing['storage_path'],
            $existing['webp_path'] !== null ? (string) $existing['webp_path'] : null,
            is_array($oldVariants) ? $oldVariants : null
        );

        $this->cache->invalidateAllPages();
        $this->audit->log((int) $user['id'], 'media.replaced', 'media_item', (string) $id, [
            'old_path' => $existing['storage_path'],
        ], [
            'new_path' => $processed['storage_path'],
        ]);

        Response::ok([
            'id' => $id,
            'storage_path' => $processed['storage_path'],
            'message' => 'Image file replaced successfully.',
        ]);
    }

    /**
     * Safely deletes a media item ONLY when not referenced by published content.
     *
     * @param array<string, string> $params
     */
    public function destroy(array $params): never
    {
        $user = $this->auth->requirePermission('media.manage');
        $id = $this->parseId($params);

        $existingStmt = $this->pdo->prepare('SELECT * FROM media_items WHERE id = :id LIMIT 1');
        $existingStmt->execute(['id' => $id]);
        $existing = $existingStmt->fetch();
        if (!$existing) {
            Response::error('not_found', 'Media item not found.', 404);
        }
        if ((int) ($existing['is_bundled_static'] ?? 0) === 1) {
            Response::error('bundled_asset_protected', 'Bundled static assets used by existing pages cannot be deleted.', 409);
        }

        try {
            $this->mediaUsage->assertSafeToDelete($id, false);
        } catch (RuntimeException $e) {
            Response::error('media_in_use', $e->getMessage(), 409, [
                'usage' => json_encode($this->mediaUsage->getUsage($id), JSON_UNESCAPED_SLASHES),
            ]);
        }

        $variants = is_string($existing['responsive_variants_json'] ?? null)
            ? json_decode((string) $existing['responsive_variants_json'], true)
            : null;

        $del = $this->pdo->prepare('DELETE FROM media_items WHERE id = :id');
        $del->execute(['id' => $id]);

        ImageProcessor::deleteFiles(
            $this->uploadsDir(),
            (string) $existing['storage_path'],
            $existing['webp_path'] !== null ? (string) $existing['webp_path'] : null,
            is_array($variants) ? $variants : null
        );

        $this->audit->log((int) $user['id'], 'media.deleted', 'media_item', (string) $id, [
            'storage_path' => $existing['storage_path'],
        ], null);

        Response::ok(['id' => $id, 'message' => 'Media item deleted.']);
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private function formatRow(array $row): array
    {
        $variants = is_string($row['responsive_variants_json'] ?? null)
            ? json_decode((string) $row['responsive_variants_json'], true)
            : null;
        return [
            'id' => (int) $row['id'],
            'filename' => (string) $row['filename'],
            'storage_path' => (string) $row['storage_path'],
            'webp_path' => $row['webp_path'] !== null ? (string) $row['webp_path'] : null,
            'thumbnail_path' => is_array($variants) && is_string($variants['thumbnail'] ?? null)
                ? $variants['thumbnail']
                : (string) $row['storage_path'],
            'responsive_variants' => is_array($variants) ? $variants : null,
            'mime_type' => (string) $row['mime_type'],
            'file_size' => (int) $row['file_size'],
            'width' => $row['width'] !== null ? (int) $row['width'] : null,
            'height' => $row['height'] !== null ? (int) $row['height'] : null,
            'alt_text' => (string) ($row['alt_text'] ?? ''),
            'title' => $row['title'] !== null ? (string) $row['title'] : '',
            'caption' => $row['caption'] !== null ? (string) $row['caption'] : '',
            'description' => isset($row['description']) && $row['description'] !== null ? (string) $row['description'] : '',
            'credit' => isset($row['credit']) && $row['credit'] !== null ? (string) $row['credit'] : '',
            'folder' => (string) ($row['folder'] ?? 'general'),
            'is_bundled_static' => (int) ($row['is_bundled_static'] ?? 0) === 1,
            'usage_count' => (int) ($row['usage_count'] ?? 0),
            'published_usage_count' => (int) ($row['published_usage_count'] ?? 0),
            'uploaded_by_name' => $row['uploaded_by_name'] ?? null,
            'created_at' => (string) $row['created_at'],
            'updated_at' => $row['updated_at'] ?? null,
        ];
    }

    /**
     * @param array<string, string> $params
     */
    private function parseId(array $params): int
    {
        $id = isset($params['id']) && ctype_digit($params['id']) ? (int) $params['id'] : 0;
        if ($id <= 0) {
            Response::error('invalid_id', 'Invalid media ID.', 422);
        }
        return $id;
    }

    private function uploadsDir(): string
    {
        $configured = (string) $this->config->get('app.uploads_dir', '');
        if ($configured !== '') {
            return $configured;
        }
        return dirname(__DIR__, 3) . '/uploads';
    }

    private function hasColumn(string $table, string $column): bool
    {
        try {
            $stmt = $this->pdo->prepare(
                'SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :t AND COLUMN_NAME = :c LIMIT 1'
            );
            $stmt->execute(['t' => $table, 'c' => $column]);
            return (bool) $stmt->fetchColumn();
        } catch (\Throwable) {
            return false;
        }
    }
}

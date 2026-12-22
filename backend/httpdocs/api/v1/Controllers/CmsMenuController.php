<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\BlockSanitizer;
use GoCab\Core\CacheManager;
use GoCab\Core\Response;
use PDO;

/**
 * GO CAB UK — Navigation Menu Management Controller (Phase 5C/5F)
 *
 * Manages `header`, `footer_nav`, `footer_airports`, and `footer_legal` menus
 * with optional parent/child hierarchy (`parent_id`), safe URL sanitization,
 * and automatic CacheManager invalidation.
 */
final class CmsMenuController
{
    /** @var list<string> */
    private const ALLOWED_LOCATIONS = ['header', 'footer_nav', 'footer_airports', 'footer_legal'];

    public function __construct(
        private readonly PDO $pdo,
        private readonly Auth $auth,
        private readonly AuditLogger $audit,
        private readonly CacheManager $cache
    ) {
    }

    public function index(): never
    {
        $this->auth->requirePermission('cms.view');

        $stmt = $this->pdo->query(
            'SELECT m.id, m.location, m.label, m.url, m.page_id, m.parent_id,
                    m.sort_order, m.is_active, m.open_new_tab,
                    p.title AS page_title, p.path AS page_path, p.status AS page_status
             FROM navigation_menus m
             LEFT JOIN cms_pages p ON p.id = m.page_id
             ORDER BY m.location ASC, m.sort_order ASC, m.id ASC'
        );

        $grouped = [];
        foreach (self::ALLOWED_LOCATIONS as $loc) {
            $grouped[$loc] = [];
        }

        foreach ($stmt->fetchAll() as $row) {
            $loc = (string) $row['location'];
            if (!isset($grouped[$loc])) {
                continue;
            }
            $grouped[$loc][] = [
                'id' => (int) $row['id'],
                'location' => $loc,
                'label' => (string) $row['label'],
                'url' => (string) $row['url'],
                'page_id' => $row['page_id'] !== null ? (int) $row['page_id'] : null,
                'parent_id' => $row['parent_id'] !== null ? (int) $row['parent_id'] : null,
                'sort_order' => (int) $row['sort_order'],
                'is_active' => (int) $row['is_active'] === 1,
                'open_new_tab' => (int) $row['open_new_tab'] === 1,
                'page_title' => $row['page_title'] !== null ? (string) $row['page_title'] : null,
                'page_path' => $row['page_path'] !== null ? (string) $row['page_path'] : null,
                'page_status' => $row['page_status'] !== null ? (string) $row['page_status'] : null,
            ];
        }

        Response::ok([
            'locations' => self::ALLOWED_LOCATIONS,
            'menus' => $grouped,
        ]);
    }

    /**
     * Replaces all menu items for a specific location inside a single transaction.
     * Supports parent/child relationships via temporary `client_key` / `parent_key`
     * OR existing numeric `parent_id` references.
     *
     * @param array<string, string> $params
     */
    public function replaceLocation(array $params): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $location = trim((string) ($params['location'] ?? ''));

        if (!in_array($location, self::ALLOWED_LOCATIONS, true)) {
            Response::error('invalid_location', 'Unsupported menu location.', 422);
        }

        $body = Response::readJsonBody();
        $items = $body['items'] ?? null;
        if (!is_array($items)) {
            Response::error('validation_error', 'items must be an array.', 422);
        }
        if (count($items) > 100) {
            Response::error('validation_error', 'A single menu location supports up to 100 items.', 422);
        }

        $normalized = [];
        $errors = [];

        foreach ($items as $idx => $item) {
            if (!is_array($item)) {
                continue;
            }
            $label = trim((string) ($item['label'] ?? ''));
            if ($label === '' || mb_strlen($label, 'UTF-8') > 120) {
                $errors["items.{$idx}.label"] = 'Menu label is required (1–120 characters).';
                continue;
            }

            $rawUrl = trim((string) ($item['url'] ?? ''));
            $pageId = isset($item['page_id']) && is_numeric($item['page_id']) && (int) $item['page_id'] > 0
                ? (int) $item['page_id']
                : null;

            if ($pageId !== null) {
                $pStmt = $this->pdo->prepare('SELECT id, path FROM cms_pages WHERE id = :id LIMIT 1');
                $pStmt->execute(['id' => $pageId]);
                $pageRow = $pStmt->fetch();
                if (!$pageRow) {
                    $errors["items.{$idx}.page_id"] = 'Referenced CMS page does not exist.';
                    continue;
                }
                if ($rawUrl === '') {
                    $rawUrl = (string) $pageRow['path'];
                }
            }

            $safeUrl = BlockSanitizer::sanitizeUrl($rawUrl, true, true);
            if ($safeUrl === '') {
                $errors["items.{$idx}.url"] = 'Please enter a valid internal path (e.g. /airport-transfers) or https:// URL.';
                continue;
            }

            $clientKey = isset($item['client_key']) && is_string($item['client_key']) && trim($item['client_key']) !== ''
                ? trim($item['client_key'])
                : 'item_' . $idx;
            $parentKey = isset($item['parent_key']) && is_string($item['parent_key']) && trim($item['parent_key']) !== ''
                ? trim($item['parent_key'])
                : null;

            $normalized[] = [
                'client_key' => $clientKey,
                'parent_key' => $parentKey,
                'label' => $label,
                'url' => $safeUrl,
                'page_id' => $pageId,
                'sort_order' => isset($item['sort_order']) ? (int) $item['sort_order'] : ($idx + 1) * 10,
                'is_active' => array_key_exists('is_active', $item) ? (!empty($item['is_active']) ? 1 : 0) : 1,
                'open_new_tab' => !empty($item['open_new_tab']) ? 1 : 0,
            ];
        }

        if ($errors !== []) {
            Response::error('validation_error', 'Please correct the highlighted menu items.', 422, $errors);
        }

        $this->pdo->beginTransaction();
        try {
            $del = $this->pdo->prepare('DELETE FROM navigation_menus WHERE location = :loc');
            $del->execute(['loc' => $location]);

            $ins = $this->pdo->prepare(
                'INSERT INTO navigation_menus
                    (location, label, url, page_id, parent_id, sort_order, is_active, open_new_tab)
                 VALUES
                    (:loc, :label, :url, :page_id, NULL, :sort_order, :is_active, :open_new_tab)'
            );

            $keyToId = [];
            foreach ($normalized as $entry) {
                $ins->execute([
                    'loc' => $location,
                    'label' => $entry['label'],
                    'url' => $entry['url'],
                    'page_id' => $entry['page_id'],
                    'sort_order' => $entry['sort_order'],
                    'is_active' => $entry['is_active'],
                    'open_new_tab' => $entry['open_new_tab'],
                ]);
                $keyToId[$entry['client_key']] = (int) $this->pdo->lastInsertId();
            }

            // Link parent_id only for valid non-self keys (single-level or clean hierarchy, no cycles)
            $updParent = $this->pdo->prepare('UPDATE navigation_menus SET parent_id = :pid WHERE id = :id AND location = :loc');
            $parentMap = [];
            foreach ($normalized as $entry) {
                if ($entry['parent_key'] !== null && isset($keyToId[$entry['parent_key']]) && $entry['parent_key'] !== $entry['client_key']) {
                    $childId = $keyToId[$entry['client_key']];
                    $parentId = $keyToId[$entry['parent_key']];
                    // Prevent 2-node cycles
                    if (($parentMap[$parentId] ?? null) === $childId) {
                        continue;
                    }
                    $parentMap[$childId] = $parentId;
                    $updParent->execute([
                        'pid' => $parentId,
                        'id' => $childId,
                        'loc' => $location,
                    ]);
                }
            }

            $this->pdo->commit();
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $e;
        }

        $this->cache->invalidateFragment('site_chrome');
        $this->cache->invalidateAllPages();

        $this->audit->log((int) $user['id'], 'cms.menu_updated', 'navigation_menu', $location, null, [
            'item_count' => count($normalized),
        ]);

        // Return saved rows for the updated location
        $fetch = $this->pdo->prepare(
            'SELECT id, location, label, url, page_id, parent_id, sort_order, is_active, open_new_tab
             FROM navigation_menus WHERE location = :loc ORDER BY sort_order ASC, id ASC'
        );
        $fetch->execute(['loc' => $location]);
        $saved = array_map(static fn (array $r): array => [
            'id' => (int) $r['id'],
            'location' => (string) $r['location'],
            'label' => (string) $r['label'],
            'url' => (string) $r['url'],
            'page_id' => $r['page_id'] !== null ? (int) $r['page_id'] : null,
            'parent_id' => $r['parent_id'] !== null ? (int) $r['parent_id'] : null,
            'sort_order' => (int) $r['sort_order'],
            'is_active' => (int) $r['is_active'] === 1,
            'open_new_tab' => (int) $r['open_new_tab'] === 1,
        ], $fetch->fetchAll());

        Response::ok([
            'location' => $location,
            'items' => $saved,
            'message' => 'Navigation menu saved.',
        ]);
    }
}

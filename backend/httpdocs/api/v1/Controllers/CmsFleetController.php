<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\CacheManager;
use GoCab\Core\MediaUsageTracker;
use GoCab\Core\Response;
use PDO;

/**
 * GO CAB UK — Fleet Category Content Controller (Phase 5F)
 *
 * Edits existing vehicle category display content (Saloon, Estate, MPV 6/7/8)
 * without fabricating vehicle counts or fleet records.
 */
final class CmsFleetController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly Auth $auth,
        private readonly AuditLogger $audit,
        private readonly MediaUsageTracker $mediaTracker,
        private readonly CacheManager $cache
    ) {
    }

    public function index(): never
    {
        $this->auth->requirePermission('fleet.view');

        $stmt = $this->pdo->query(
            'SELECT vc.id, vc.slug, vc.name, vc.max_passengers, vc.max_suitcases, vc.max_hand_luggage,
                    vc.ideal_for, vc.description, vc.example_models, vc.image_media_id,
                    vc.sort_order, vc.is_active,
                    m.storage_path AS image_path, m.alt_text AS image_alt, m.webp_path AS image_webp_path
             FROM vehicle_categories vc
             LEFT JOIN media_items m ON m.id = vc.image_media_id
             ORDER BY vc.sort_order ASC, vc.id ASC'
        );

        $rows = array_map(static fn (array $r): array => [
            'id' => (int) $r['id'],
            'slug' => (string) $r['slug'],
            'name' => (string) $r['name'],
            'max_passengers' => (int) $r['max_passengers'],
            'max_suitcases' => (int) $r['max_suitcases'],
            'max_hand_luggage' => (int) $r['max_hand_luggage'],
            'ideal_for' => $r['ideal_for'] !== null ? (string) $r['ideal_for'] : '',
            'description' => $r['description'] !== null ? (string) $r['description'] : '',
            'example_models' => $r['example_models'] !== null ? (string) $r['example_models'] : '',
            'image_media_id' => $r['image_media_id'] !== null ? (int) $r['image_media_id'] : null,
            'image_path' => $r['image_path'] !== null ? (string) $r['image_path'] : null,
            'image_alt' => $r['image_alt'] !== null ? (string) $r['image_alt'] : null,
            'image_webp_path' => $r['image_webp_path'] !== null ? (string) $r['image_webp_path'] : null,
            'sort_order' => (int) $r['sort_order'],
            'is_active' => (int) $r['is_active'] === 1,
        ], $stmt->fetchAll());

        Response::ok(['categories' => $rows]);
    }

    /**
     * @param array<string, string> $params
     */
    public function update(array $params): never
    {
        $user = $this->auth->requirePermission('fleet.manage');
        $id = isset($params['id']) && ctype_digit($params['id']) ? (int) $params['id'] : 0;
        if ($id <= 0) {
            Response::error('invalid_id', 'Invalid vehicle category ID.', 422);
        }

        $existingStmt = $this->pdo->prepare('SELECT * FROM vehicle_categories WHERE id = :id LIMIT 1');
        $existingStmt->execute(['id' => $id]);
        $existing = $existingStmt->fetch();
        if (!$existing) {
            Response::error('not_found', 'Vehicle category not found.', 404);
        }

        $body = Response::readJsonBody();
        $errors = [];

        $name = array_key_exists('name', $body) ? trim((string) $body['name']) : (string) $existing['name'];
        if ($name === '' || mb_strlen($name, 'UTF-8') > 80) {
            $errors['name'] = 'Category name is required (1–80 characters).';
        }

        $maxPax = array_key_exists('max_passengers', $body) ? (int) $body['max_passengers'] : (int) $existing['max_passengers'];
        if ($maxPax < 1 || $maxPax > 16) {
            $errors['max_passengers'] = 'Passenger capacity must be between 1 and 16.';
        }

        $maxSuitcases = array_key_exists('max_suitcases', $body) ? (int) $body['max_suitcases'] : (int) $existing['max_suitcases'];
        if ($maxSuitcases < 0 || $maxSuitcases > 24) {
            $errors['max_suitcases'] = 'Suitcase capacity must be between 0 and 24.';
        }

        $maxHand = array_key_exists('max_hand_luggage', $body) ? (int) $body['max_hand_luggage'] : (int) $existing['max_hand_luggage'];
        if ($maxHand < 0 || $maxHand > 24) {
            $errors['max_hand_luggage'] = 'Hand luggage capacity must be between 0 and 24.';
        }

        $mediaId = array_key_exists('image_media_id', $body)
            ? ($body['image_media_id'] === null || $body['image_media_id'] === '' ? null : (int) $body['image_media_id'])
            : ($existing['image_media_id'] !== null ? (int) $existing['image_media_id'] : null);

        if ($mediaId !== null) {
            $mCheck = $this->pdo->prepare('SELECT 1 FROM media_items WHERE id = :id LIMIT 1');
            $mCheck->execute(['id' => $mediaId]);
            if (!$mCheck->fetchColumn()) {
                $errors['image_media_id'] = 'Selected media item does not exist.';
            }
        }

        if ($errors !== []) {
            Response::error('validation_error', 'Please review the highlighted fields.', 422, $errors);
        }

        $idealFor = array_key_exists('ideal_for', $body) ? mb_substr(trim((string) $body['ideal_for']), 0, 255, 'UTF-8') : (string) ($existing['ideal_for'] ?? '');
        $description = array_key_exists('description', $body) ? mb_substr(trim((string) $body['description']), 0, 4000, 'UTF-8') : (string) ($existing['description'] ?? '');
        $exampleModels = array_key_exists('example_models', $body) ? mb_substr(trim((string) $body['example_models']), 0, 255, 'UTF-8') : (string) ($existing['example_models'] ?? '');
        $sortOrder = array_key_exists('sort_order', $body) ? (int) $body['sort_order'] : (int) $existing['sort_order'];
        $isActive = array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : (int) $existing['is_active'];

        $upd = $this->pdo->prepare(
            'UPDATE vehicle_categories
             SET name = :name,
                 max_passengers = :pax,
                 max_suitcases = :suit,
                 max_hand_luggage = :hand,
                 ideal_for = :ideal,
                 description = :descr,
                 example_models = :models,
                 image_media_id = :mid,
                 sort_order = :sort,
                 is_active = :active
             WHERE id = :id'
        );
        $upd->execute([
            'name' => $name,
            'pax' => $maxPax,
            'suit' => $maxSuitcases,
            'hand' => $maxHand,
            'ideal' => $idealFor !== '' ? $idealFor : null,
            'descr' => $description !== '' ? $description : null,
            'models' => $exampleModels !== '' ? $exampleModels : null,
            'mid' => $mediaId,
            'sort' => $sortOrder,
            'active' => $isActive,
            'id' => $id,
        ]);

        $this->mediaTracker->syncVehicleCategory($id, $mediaId);
        $this->cache->invalidateAllPages();

        $this->audit->log((int) $user['id'], 'fleet.category_updated', 'vehicle_category', (string) $id, [
            'name' => $existing['name'],
            'is_active' => (int) $existing['is_active'],
        ], [
            'name' => $name,
            'max_passengers' => $maxPax,
            'max_suitcases' => $maxSuitcases,
            'is_active' => $isActive,
        ]);

        Response::ok([
            'id' => $id,
            'message' => 'Fleet category updated.',
        ]);
    }
}

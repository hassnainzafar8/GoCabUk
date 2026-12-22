<?php

declare(strict_types=1);

namespace GoCab\Core;

use PDO;
use RuntimeException;

/**
 * Maintains the `cms_media_usage` reference index so media deletions can warn
 * reliably before removing any asset used by a published page, pattern, or setting.
 */
final class MediaUsageTracker
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /**
     * Re-indexes all media references for a single CMS page (featured, live blocks, draft blocks).
     *
     * @param list<mixed> $liveBlocks
     * @param list<mixed>|null $draftBlocks
     */
    public function syncPage(
        int $pageId,
        bool $isPublished,
        ?int $featuredMediaId,
        array $liveBlocks,
        ?array $draftBlocks = null
    ): void {
        $this->clearEntity('cms_page', $pageId);

        $rows = [];
        if ($featuredMediaId !== null && $featuredMediaId > 0) {
            $rows[] = ['media_id' => $featuredMediaId, 'context' => 'featured_media', 'pub' => $isPublished ? 1 : 0];
        }

        foreach (BlockSanitizer::extractMediaReferences($liveBlocks) as $ref) {
            $rows[] = ['media_id' => $ref['media_id'], 'context' => $ref['context'], 'pub' => $isPublished ? 1 : 0];
        }

        if ($draftBlocks !== null) {
            foreach (BlockSanitizer::extractMediaReferences($draftBlocks) as $ref) {
                $rows[] = ['media_id' => $ref['media_id'], 'context' => 'draft:' . $ref['context'], 'pub' => 0];
            }
        }

        $this->insertRefs('cms_page', $pageId, $rows);
    }

    public function syncSeoOgImage(int $pageId, bool $isPublished, ?int $ogImageId): void
    {
        $this->clearEntity('cms_seo_og', $pageId);
        if ($ogImageId !== null && $ogImageId > 0) {
            $this->insertRefs('cms_seo_og', $pageId, [
                ['media_id' => $ogImageId, 'context' => 'og_image', 'pub' => $isPublished ? 1 : 0],
            ]);
        }
    }

    /**
     * @param list<mixed> $blocks
     */
    public function syncPattern(int $patternId, bool $isActive, array $blocks): void
    {
        $this->clearEntity('cms_pattern', $patternId);
        $rows = [];
        foreach (BlockSanitizer::extractMediaReferences($blocks) as $ref) {
            $rows[] = ['media_id' => $ref['media_id'], 'context' => $ref['context'], 'pub' => $isActive ? 1 : 0];
        }
        $this->insertRefs('cms_pattern', $patternId, $rows);
    }

    public function syncVehicleCategory(int $categoryId, ?int $mediaId): void
    {
        $this->clearEntity('vehicle_category', $categoryId);
        if ($mediaId !== null && $mediaId > 0) {
            $this->insertRefs('vehicle_category', $categoryId, [
                ['media_id' => $mediaId, 'context' => 'category_image', 'pub' => 1],
            ]);
        }
    }

    /**
     * Returns all references to a given media item.
     *
     * @return list<array<string, mixed>>
     */
    public function getUsage(int $mediaId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT u.entity_type, u.entity_id, u.field_context, u.is_published_ref,
                    p.title AS page_title, p.path AS page_path, p.status AS page_status
             FROM cms_media_usage u
             LEFT JOIN cms_pages p ON u.entity_type IN (\'cms_page\', \'cms_seo_og\') AND p.id = u.entity_id
             WHERE u.media_id = :mid
             ORDER BY u.is_published_ref DESC, u.entity_type ASC, u.entity_id ASC'
        );
        $stmt->execute(['mid' => $mediaId]);
        return $stmt->fetchAll();
    }

    public function isUsedByPublished(int $mediaId): bool
    {
        $stmt = $this->pdo->prepare(
            'SELECT 1 FROM cms_media_usage WHERE media_id = :mid AND is_published_ref = 1 LIMIT 1'
        );
        $stmt->execute(['mid' => $mediaId]);
        return (bool) $stmt->fetchColumn();
    }

    /**
     * Guards deletion of media items still referenced by published content.
     */
    public function assertSafeToDelete(int $mediaId, bool $force = false): void
    {
        if ($force) {
            return;
        }
        if ($this->isUsedByPublished($mediaId)) {
            $refs = $this->getUsage($mediaId);
            $labels = [];
            foreach ($refs as $ref) {
                if ((int) $ref['is_published_ref'] === 1) {
                    $labels[] = $ref['page_path'] ?? ($ref['entity_type'] . '#' . $ref['entity_id']);
                }
            }
            throw new RuntimeException(
                'Media item is still used by published content: ' . implode(', ', array_unique($labels))
            );
        }
    }

    public function clearEntity(string $entityType, int $entityId): void
    {
        $stmt = $this->pdo->prepare(
            'DELETE FROM cms_media_usage WHERE entity_type = :etype AND entity_id = :eid'
        );
        $stmt->execute(['etype' => $entityType, 'eid' => $entityId]);
    }

    /**
     * @param list<array{media_id: int, context: string, pub: int}> $rows
     */
    private function insertRefs(string $entityType, int $entityId, array $rows): void
    {
        if ($rows === []) {
            return;
        }
        $checkMedia = $this->pdo->prepare('SELECT 1 FROM media_items WHERE id = :id LIMIT 1');
        $insert = $this->pdo->prepare(
            'INSERT INTO cms_media_usage (media_id, entity_type, entity_id, field_context, is_published_ref)
             VALUES (:mid, :etype, :eid, :ctx, :pub)
             ON DUPLICATE KEY UPDATE is_published_ref = GREATEST(is_published_ref, VALUES(is_published_ref))'
        );

        foreach ($rows as $row) {
            $checkMedia->execute(['id' => $row['media_id']]);
            if (!$checkMedia->fetchColumn()) {
                continue;
            }
            $insert->execute([
                'mid' => $row['media_id'],
                'etype' => $entityType,
                'eid' => $entityId,
                'ctx' => mb_substr($row['context'], 0, 80, 'UTF-8'),
                'pub' => $row['pub'],
            ]);
        }
    }
}

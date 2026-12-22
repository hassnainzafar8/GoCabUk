<?php

declare(strict_types=1);

namespace GoCab\Core;

use PDO;

/**
 * Cryptographically secure, expiring, revocable CMS draft preview tokens.
 *
 * Security invariants:
 *   - Raw tokens are generated via `random_bytes(32)` and returned ONLY ONCE on creation.
 *   - Only SHA-256 hashes are stored in `cms_page_preview_tokens`.
 *   - Never log raw preview tokens or include them in cache keys.
 *   - All expiry comparisons use UTC (`gmdate('Y-m-d H:i:s')`).
 */
final class PreviewTokenManager
{
    public const MIN_TTL_SECONDS = 900;     // 15 minutes
    public const MAX_TTL_SECONDS = 259200;  // 72 hours
    public const DEFAULT_TTL_SECONDS = 3600; // 1 hour

    /** @var list<string> */
    private const ALLOWED_RENDER_TARGETS = ['default', 'cms_blocks', 'seo_overlay_static'];

    public function __construct(private readonly PDO $pdo)
    {
    }

    /**
     * Generates a new expiring preview token and returns the raw value once.
     *
     * @return array{id: int, token: string, expires_at: string, render_target: string}
     */
    public function create(
        int $pageId,
        ?int $createdByUserId,
        int $ttlSeconds = self::DEFAULT_TTL_SECONDS,
        string $renderTarget = 'default',
        ?string $label = null
    ): array {
        $boundedTtl = max(self::MIN_TTL_SECONDS, min(self::MAX_TTL_SECONDS, $ttlSeconds));
        $target = in_array($renderTarget, self::ALLOWED_RENDER_TARGETS, true) ? $renderTarget : 'default';

        $rawToken = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $rawToken);
        $expiresAt = gmdate('Y-m-d H:i:s', time() + $boundedTtl);

        $stmt = $this->pdo->prepare(
            'INSERT INTO cms_page_preview_tokens (page_id, token_hash, render_target, label, expires_at, created_by)
             VALUES (:page_id, :token_hash, :render_target, :label, :expires_at, :created_by)'
        );
        $stmt->execute([
            'page_id' => $pageId,
            'token_hash' => $tokenHash,
            'render_target' => $target,
            'label' => $label !== null ? mb_substr(trim($label), 0, 120, 'UTF-8') : null,
            'expires_at' => $expiresAt,
            'created_by' => $createdByUserId,
        ]);

        return [
            'id' => (int) $this->pdo->lastInsertId(),
            'token' => $rawToken,
            'expires_at' => $expiresAt,
            'render_target' => $target,
        ];
    }

    /**
     * Verifies a raw preview token against a specific page ID.
     * Returns metadata on success (never returns hash or raw token) or null if invalid/expired/revoked.
     *
     * @return array{id: int, page_id: int, render_target: string, expires_at: string}|null
     */
    public function verify(string $rawToken, int $expectedPageId): ?array
    {
        $trimmed = trim($rawToken);
        if (preg_match('/^[a-f0-9]{64}$/', $trimmed) !== 1) {
            return null;
        }

        $candidateHash = hash('sha256', $trimmed);
        $now = gmdate('Y-m-d H:i:s');

        $stmt = $this->pdo->prepare(
            'SELECT id, page_id, token_hash, render_target, expires_at
             FROM cms_page_preview_tokens
             WHERE token_hash = :hash
               AND page_id = :page_id
               AND revoked_at IS NULL
               AND expires_at > :now
             LIMIT 1'
        );
        $stmt->execute([
            'hash' => $candidateHash,
            'page_id' => $expectedPageId,
            'now' => $now,
        ]);
        $row = $stmt->fetch();
        if (!$row || !hash_equals((string) $row['token_hash'], $candidateHash)) {
            return null;
        }

        $touch = $this->pdo->prepare('UPDATE cms_page_preview_tokens SET last_used_at = :now WHERE id = :id');
        $touch->execute(['now' => $now, 'id' => (int) $row['id']]);

        return [
            'id' => (int) $row['id'],
            'page_id' => (int) $row['page_id'],
            'render_target' => (string) $row['render_target'],
            'expires_at' => (string) $row['expires_at'],
        ];
    }

    public function revoke(int $tokenId, int $pageId): bool
    {
        $stmt = $this->pdo->prepare(
            'UPDATE cms_page_preview_tokens
             SET revoked_at = :now
             WHERE id = :id AND page_id = :page_id AND revoked_at IS NULL'
        );
        $stmt->execute([
            'now' => gmdate('Y-m-d H:i:s'),
            'id' => $tokenId,
            'page_id' => $pageId,
        ]);
        return $stmt->rowCount() > 0;
    }

    public function revokeAllForPage(int $pageId): int
    {
        $stmt = $this->pdo->prepare(
            'UPDATE cms_page_preview_tokens
             SET revoked_at = :now
             WHERE page_id = :page_id AND revoked_at IS NULL'
        );
        $stmt->execute([
            'now' => gmdate('Y-m-d H:i:s'),
            'page_id' => $pageId,
        ]);
        return $stmt->rowCount();
    }

    public function purgeExpired(): int
    {
        $stmt = $this->pdo->prepare(
            'DELETE FROM cms_page_preview_tokens WHERE expires_at <= :now OR revoked_at IS NOT NULL'
        );
        $stmt->execute(['now' => gmdate('Y-m-d H:i:s')]);
        return $stmt->rowCount();
    }
}

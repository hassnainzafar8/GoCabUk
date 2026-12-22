<?php

declare(strict_types=1);

namespace GoCab\Core;

use PDO;

/**
 * MySQL-backed fixed-window rate limiter keyed by hashed bucket identifiers.
 */
final class RateLimiter
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly string $salt
    ) {
    }

    public function enforce(string $bucket, int $maxHits, int $windowSeconds): void
    {
        $key = hash_hmac('sha256', $bucket, $this->salt);
        $now = gmdate('Y-m-d H:i:s');
        $expires = gmdate('Y-m-d H:i:s', time() + $windowSeconds);

        // Opportunistically clean a small batch of expired entries
        if (random_int(1, 20) === 1) {
            $cleanup = $this->pdo->prepare('DELETE FROM rate_limits WHERE expires_at < :now LIMIT 200');
            $cleanup->execute(['now' => $now]);
        }

        $stmt = $this->pdo->prepare(
            'INSERT INTO rate_limits (bucket_key, hits, window_starts_at, expires_at)
             VALUES (:key, 1, :now1, :exp1)
             ON DUPLICATE KEY UPDATE
                hits = IF(expires_at < :now2, 1, hits + 1),
                window_starts_at = IF(expires_at < :now3, :now4, window_starts_at),
                expires_at = IF(expires_at < :now5, :exp2, expires_at)'
        );
        $stmt->execute([
            'key' => $key,
            'now1' => $now,
            'exp1' => $expires,
            'now2' => $now,
            'now3' => $now,
            'now4' => $now,
            'now5' => $now,
            'exp2' => $expires,
        ]);

        $check = $this->pdo->prepare('SELECT hits, expires_at FROM rate_limits WHERE bucket_key = :key LIMIT 1');
        $check->execute(['key' => $key]);
        $row = $check->fetch();

        if ($row && (int) $row['hits'] > $maxHits) {
            $retryAfter = max(1, strtotime((string) $row['expires_at'] . ' UTC') - time());
            header('Retry-After: ' . $retryAfter);
            Response::error('rate_limited', 'Too many requests. Please wait before trying again.', 429);
        }
    }

    public static function clientIp(): string
    {
        return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
    }
}

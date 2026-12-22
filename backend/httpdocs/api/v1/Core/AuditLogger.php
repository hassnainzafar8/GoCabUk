<?php

declare(strict_types=1);

namespace GoCab\Core;

use PDO;

/**
 * Records important administrative and security events with secret scrubbing.
 */
final class AuditLogger
{
    private const REDACTED_KEYS = [
        'password',
        'password_hash',
        'current_password',
        'new_password',
        'token',
        'token_hash',
        'csrf_token',
        'secret',
        'app_secret',
        'authorization',
    ];

    public function __construct(private readonly PDO $pdo)
    {
    }

    /**
     * @param array<string, mixed>|null $before
     * @param array<string, mixed>|null $after
     */
    public function log(
        ?int $userId,
        string $action,
        ?string $entityType = null,
        ?string $entityId = null,
        ?array $before = null,
        ?array $after = null
    ): void {
        try {
            $stmt = $this->pdo->prepare(
                'INSERT INTO audit_logs
                    (user_id, action, entity_type, entity_id, before_json, after_json, ip_address, user_agent)
                 VALUES
                    (:user_id, :action, :entity_type, :entity_id, :before_json, :after_json, :ip, :ua)'
            );
            $stmt->execute([
                'user_id' => $userId,
                'action' => mb_substr($action, 0, 100),
                'entity_type' => $entityType !== null ? mb_substr($entityType, 0, 80) : null,
                'entity_id' => $entityId !== null ? mb_substr($entityId, 0, 80) : null,
                'before_json' => $before !== null ? json_encode(self::scrub($before), JSON_UNESCAPED_SLASHES) : null,
                'after_json' => $after !== null ? json_encode(self::scrub($after), JSON_UNESCAPED_SLASHES) : null,
                'ip' => isset($_SERVER['REMOTE_ADDR']) ? mb_substr((string) $_SERVER['REMOTE_ADDR'], 0, 45) : null,
                'ua' => isset($_SERVER['HTTP_USER_AGENT']) ? mb_substr((string) $_SERVER['HTTP_USER_AGENT'], 0, 255) : null,
            ]);
        } catch (\Throwable) {
            // Do not crash caller on non-critical audit write failures
        }
    }

    /**
     * @param array<string, mixed> $data
     * @return array<string, mixed>
     */
    private static function scrub(array $data): array
    {
        $clean = [];
        foreach ($data as $key => $value) {
            $lower = strtolower((string) $key);
            if (in_array($lower, self::REDACTED_KEYS, true)) {
                $clean[$key] = '[REDACTED]';
            } elseif (is_array($value)) {
                $clean[$key] = self::scrub($value);
            } else {
                $clean[$key] = $value;
            }
        }
        return $clean;
    }
}

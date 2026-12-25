<?php

declare(strict_types=1);

namespace GoCab\Core;

use PDO;

/**
 * Dual-mode authentication (revokable DB-backed cookie sessions for /admin and
 * Bearer API tokens for the /app companion PWA), CSRF verification, and RBAC.
 */
final class Auth
{
    /** @var array<string, mixed>|null */
    private ?array $currentUser = null;
    private ?string $currentAuthType = null;
    private ?int $currentSessionId = null;
    private ?string $currentCsrfToken = null;
    private bool $resolved = false;

    public function __construct(
        private readonly PDO $pdo,
        private readonly Config $config
    ) {
    }

    /**
     * @return array<string, mixed>|null
     */
    public function user(): ?array
    {
        if (!$this->resolved) {
            $this->resolve();
        }
        return $this->currentUser;
    }

    public function authType(): ?string
    {
        if (!$this->resolved) {
            $this->resolve();
        }
        return $this->currentAuthType;
    }

    public function csrfToken(): ?string
    {
        if (!$this->resolved) {
            $this->resolve();
        }
        return $this->currentCsrfToken;
    }

    /** @return array<string, mixed> */
    public function requireAuth(bool $requireCsrfOnWrite = true): array
    {
        $user = $this->user();
        if ($user === null) {
            Response::error('unauthenticated', 'Authentication is required.', 401);
        }

        if ($requireCsrfOnWrite && $this->currentAuthType === 'cookie' && $this->isWriteMethod()) {
            $this->verifyOriginAndCsrf();
        }

        return $user;
    }

    /** @return array<string, mixed> */
    public function requirePermission(string $permissionSlug): array
    {
        $user = $this->requireAuth();
        if (!in_array($permissionSlug, $user['permissions'], true)) {
            Response::error('forbidden', 'You do not have permission to perform this action.', 403);
        }
        return $user;
    }

    /**
     * @param list<string> $permissionSlugs
     * @return array<string, mixed>
     */
    public function requireAnyPermission(array $permissionSlugs): array
    {
        $user = $this->requireAuth();
        foreach ($permissionSlugs as $slug) {
            if (in_array($slug, $user['permissions'], true)) {
                return $user;
            }
        }
        Response::error('forbidden', 'You do not have permission to perform this action.', 403);
    }

    public function hasPermission(string $permissionSlug): bool
    {
        $user = $this->user();
        return $user !== null && in_array($permissionSlug, $user['permissions'], true);
    }

    public function hasRole(string $roleSlug): bool
    {
        $user = $this->user();
        return $user !== null && in_array($roleSlug, $user['roles'], true);
    }

    /**
     * Creates a new DB-backed session row (returns raw token + csrf token once).
     *
     * @return array{token: string, csrf_token: ?string, expires_at: string}
     */
    public function createSession(int $userId, string $authType = 'cookie', ?string $deviceLabel = null): array
    {
        $rawToken = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $rawToken);
        $csrfToken = $authType === 'cookie' ? bin2hex(random_bytes(32)) : null;
        $ttl = (int) $this->config->get(
            $authType === 'bearer' ? 'auth.api_token_ttl_seconds' : 'auth.session_ttl_seconds',
            $authType === 'bearer' ? 604800 : 43200
        );
        $expiresAt = gmdate('Y-m-d H:i:s', time() + $ttl);
        $ipHash = hash_hmac('sha256', RateLimiter::clientIp(), $this->config->appSecret());

        $stmt = $this->pdo->prepare(
            'INSERT INTO user_sessions (user_id, auth_type, token_hash, csrf_token, device_label, ip_hash, expires_at)
             VALUES (:user_id, :auth_type, :token_hash, :csrf_token, :device_label, :ip_hash, :expires_at)'
        );
        $stmt->execute([
            'user_id' => $userId,
            'auth_type' => $authType,
            'token_hash' => $tokenHash,
            'csrf_token' => $csrfToken,
            'device_label' => $deviceLabel !== null ? mb_substr($deviceLabel, 0, 120) : null,
            'ip_hash' => $ipHash,
            'expires_at' => $expiresAt,
        ]);

        if ($authType === 'cookie') {
            $cookieName = (string) $this->config->get('auth.session_cookie_name', 'gocabuk_session');
            setcookie($cookieName, $rawToken, [
                'expires' => time() + $ttl,
                'path' => '/',
                'secure' => (bool) $this->config->get('auth.cookie_secure', true),
                'httponly' => true,
                'samesite' => (string) $this->config->get('auth.cookie_samesite', 'Lax'),
            ]);
        }

        return [
            'token' => $rawToken,
            'csrf_token' => $csrfToken,
            'expires_at' => $expiresAt,
        ];
    }

    public function revokeCurrentSession(): void
    {
        if (!$this->resolved) {
            $this->resolve();
        }
        if ($this->currentSessionId !== null) {
            $stmt = $this->pdo->prepare('UPDATE user_sessions SET revoked_at = :now WHERE id = :id');
            $stmt->execute(['now' => gmdate('Y-m-d H:i:s'), 'id' => $this->currentSessionId]);
        }
        if ($this->currentAuthType === 'cookie') {
            $cookieName = (string) $this->config->get('auth.session_cookie_name', 'gocabuk_session');
            setcookie($cookieName, '', [
                'expires' => time() - 3600,
                'path' => '/',
                'secure' => (bool) $this->config->get('auth.cookie_secure', true),
                'httponly' => true,
                'samesite' => (string) $this->config->get('auth.cookie_samesite', 'Lax'),
            ]);
        }
    }

    public function revokeAllUserSessions(int $userId): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE user_sessions SET revoked_at = :now WHERE user_id = :uid AND revoked_at IS NULL'
        );
        $stmt->execute(['now' => gmdate('Y-m-d H:i:s'), 'uid' => $userId]);
    }

    /**
     * Generates a single-use password reset token (stored hashed in DB) with a 30-minute max TTL.
     * Invalidates any prior unused reset tokens for the same user so only the latest link works.
     */
    public function createPasswordResetToken(int $userId): string
    {
        $rawToken = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $rawToken);
        $configuredTtl = (int) $this->config->get('auth.password_reset_ttl_seconds', 1800);
        $ttl = max(300, min(1800, $configuredTtl));
        $nowUtc = gmdate('Y-m-d H:i:s');
        $expiresAt = gmdate('Y-m-d H:i:s', time() + $ttl);

        $startedTx = !$this->pdo->inTransaction();
        if ($startedTx) {
            $this->pdo->beginTransaction();
        }
        try {
            $invalidate = $this->pdo->prepare(
                'UPDATE password_resets SET used_at = :now WHERE user_id = :uid AND used_at IS NULL'
            );
            $invalidate->execute([
                'now' => $nowUtc,
                'uid' => $userId,
            ]);

            $stmt = $this->pdo->prepare(
                'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (:uid, :hash, :exp)'
            );
            $stmt->execute([
                'uid' => $userId,
                'hash' => $tokenHash,
                'exp' => $expiresAt,
            ]);

            if ($startedTx) {
                $this->pdo->commit();
            }
        } catch (\Throwable $e) {
            if ($startedTx && $this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $e;
        }

        return $rawToken;
    }

    private function resolve(): void
    {
        $this->resolved = true;

        $rawToken = null;
        $authType = null;

        $authHeader = (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
        if (str_starts_with($authHeader, 'Bearer ')) {
            $candidate = trim(substr($authHeader, 7));
            if ($candidate !== '') {
                $rawToken = $candidate;
                $authType = 'bearer';
            }
        }

        if ($rawToken === null) {
            $cookieName = (string) $this->config->get('auth.session_cookie_name', 'gocabuk_session');
            $cookieVal = $_COOKIE[$cookieName] ?? '';
            if (is_string($cookieVal) && $cookieVal !== '') {
                $rawToken = $cookieVal;
                $authType = 'cookie';
            }
        }

        if ($rawToken === null || $authType === null || !preg_match('/^[a-f0-9]{64}$/', $rawToken)) {
            return;
        }

        $tokenHash = hash('sha256', $rawToken);
        $stmt = $this->pdo->prepare(
            'SELECT s.id AS session_id, s.csrf_token, s.auth_type, u.id, u.name, u.email, u.phone, u.is_active
             FROM user_sessions s
             INNER JOIN users u ON u.id = s.user_id
             WHERE s.token_hash = :hash
               AND s.auth_type = :auth_type
               AND s.revoked_at IS NULL
               AND s.expires_at > :now
             LIMIT 1'
        );
        $stmt->execute([
            'hash' => $tokenHash,
            'auth_type' => $authType,
            'now' => gmdate('Y-m-d H:i:s'),
        ]);
        $row = $stmt->fetch();

        if (!$row || (int) $row['is_active'] !== 1) {
            return;
        }

        $userId = (int) $row['id'];
        $rolesStmt = $this->pdo->prepare(
            'SELECT r.slug FROM roles r
             INNER JOIN user_roles ur ON ur.role_id = r.id
             WHERE ur.user_id = :uid'
        );
        $rolesStmt->execute(['uid' => $userId]);
        $roles = array_values(array_map('strval', $rolesStmt->fetchAll(PDO::FETCH_COLUMN)));

        $permStmt = $this->pdo->prepare(
            'SELECT DISTINCT p.slug FROM permissions p
             INNER JOIN role_permissions rp ON rp.permission_id = p.id
             INNER JOIN user_roles ur ON ur.role_id = rp.role_id
             WHERE ur.user_id = :uid'
        );
        $permStmt->execute(['uid' => $userId]);
        $permissions = array_values(array_map('strval', $permStmt->fetchAll(PDO::FETCH_COLUMN)));

        $driverStmt = $this->pdo->prepare('SELECT id FROM drivers WHERE user_id = :uid LIMIT 1');
        $driverStmt->execute(['uid' => $userId]);
        $driverId = $driverStmt->fetchColumn();

        $touch = $this->pdo->prepare('UPDATE user_sessions SET last_used_at = :now WHERE id = :id');
        $touch->execute(['now' => gmdate('Y-m-d H:i:s'), 'id' => (int) $row['session_id']]);

        $this->currentSessionId = (int) $row['session_id'];
        $this->currentAuthType = $authType;
        $this->currentCsrfToken = $row['csrf_token'] !== null ? (string) $row['csrf_token'] : null;
        $this->currentUser = [
            'id' => $userId,
            'name' => (string) $row['name'],
            'email' => (string) $row['email'],
            'phone' => $row['phone'] !== null ? (string) $row['phone'] : null,
            'roles' => $roles,
            'permissions' => $permissions,
            'driver_id' => $driverId !== false ? (int) $driverId : null,
        ];
    }

    private function isWriteMethod(): bool
    {
        $method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
        return in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true);
    }

    /**
     * Validates Origin (and Referer host when Origin is absent) against configured allowed_origins.
     * Prevents cross-origin browser login CSRF and unauthorized cookie-based mutations.
     */
    public function verifyAllowedOrigin(bool $requireHeader = false): void
    {
        $allowed = $this->config->allowedOrigins();
        $origin = trim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
        if ($origin !== '') {
            if (!in_array($origin, $allowed, true)) {
                Response::error('invalid_origin', 'Request origin is not permitted.', 403);
            }
            return;
        }

        $referer = trim((string) ($_SERVER['HTTP_REFERER'] ?? ''));
        if ($referer !== '') {
            $refScheme = strtolower((string) parse_url($referer, PHP_URL_SCHEME));
            $refHost = strtolower((string) parse_url($referer, PHP_URL_HOST));
            $refPort = parse_url($referer, PHP_URL_PORT);
            $refOrigin = $refScheme . '://' . $refHost . ($refPort !== null ? ':' . $refPort : '');
            if ($refScheme === '' || $refHost === '' || !in_array($refOrigin, $allowed, true)) {
                Response::error('invalid_origin', 'Request origin is not permitted.', 403);
            }
            return;
        }

        if ($requireHeader) {
            Response::error('invalid_origin', 'Request origin header is required.', 403);
        }
    }

    private function verifyOriginAndCsrf(): void
    {
        $this->verifyAllowedOrigin(false);

        $headerName = 'HTTP_' . strtoupper(str_replace('-', '_', (string) $this->config->get('auth.csrf_header_name', 'X-CSRF-Token')));
        $provided = (string) ($_SERVER[$headerName] ?? '');
        if ($this->currentCsrfToken === null || $provided === '' || !hash_equals($this->currentCsrfToken, $provided)) {
            Response::error('invalid_csrf', 'Security token missing or expired. Please refresh and try again.', 403);
        }
    }
}

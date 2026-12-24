<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\Config;
use GoCab\Core\Mailer;
use GoCab\Core\RateLimiter;
use GoCab\Core\Response;
use GoCab\Core\Validator;
use PDO;

final class AuthController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly Config $config,
        private readonly Auth $auth,
        private readonly RateLimiter $rateLimiter,
        private readonly AuditLogger $audit,
        private readonly ?Mailer $mailer = null
    ) {
    }

    public function login(): never
    {
        $body = Response::readJsonBody();
        $validator = new Validator();
        $email = $validator->email($body['email'] ?? '', 'email');
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        $mode = $validator->enum($body['auth_mode'] ?? 'cookie', 'auth_mode', 'Auth mode', ['cookie', 'bearer'], false);
        if ($mode === '') {
            $mode = 'cookie';
        }
        $deviceLabel = $validator->string($body['device_label'] ?? null, 'device_label', 'Device label', 1, 120, false);

        if ($password === '') {
            $validator->addError('password', 'Password is required.');
        }
        if ($validator->fails()) {
            Response::error('validation_error', 'Please check your login details.', 422, $validator->errors());
        }

        // Precomputed valid bcrypt hash (cost 10) for unknown-user timing equalization
        $dummyHash = '$2y$10$usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG';

        if ($mode === 'cookie') {
            $this->auth->verifyAllowedOrigin(false);
        }

        $ip = RateLimiter::clientIp();
        $this->rateLimiter->enforce(
            "login:ip:{$ip}",
            (int) $this->config->get('rate_limit.login_ip_max', 10),
            (int) $this->config->get('rate_limit.login_ip_window_seconds', 900)
        );
        // Scope account throttling by IP + email so a remote attacker cannot lock out an admin from their own IP
        $this->rateLimiter->enforce(
            "login:ip_email:{$ip}:{$email}",
            (int) $this->config->get('rate_limit.login_email_max', 6),
            (int) $this->config->get('rate_limit.login_email_window_seconds', 900)
        );

        $stmt = $this->pdo->prepare(
            'SELECT id, name, email, phone, password_hash, is_active FROM users WHERE email = :email LIMIT 1'
        );
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        // Fallback for case-sensitive/binary DB collations or manually inserted mixed-case/padded emails.
        // Reject ambiguous matches if more than one row folds to the same lowercase email.
        if (!$user) {
            $fallbackStmt = $this->pdo->prepare(
                'SELECT id, name, email, phone, password_hash, is_active FROM users WHERE LOWER(TRIM(email)) = :email LIMIT 2'
            );
            $fallbackStmt->execute(['email' => $email]);
            $matches = $fallbackStmt->fetchAll();
            if (count($matches) === 1) {
                $user = $matches[0];
            }
        }

        $hashToVerify = $user ? (string) $user['password_hash'] : $dummyHash;
        $passwordOk = password_verify($password, $hashToVerify);

        if (!$user || (int) $user['is_active'] !== 1 || !$passwordOk) {
            $this->audit->log(null, 'auth.login_failed', 'user', null, null, ['email' => $email]);
            Response::error('invalid_credentials', 'Invalid email address or password.', 401);
        }

        $userId = (int) $user['id'];

        // Transparently rehash if PHP upgrades default algorithm/cost
        if (password_needs_rehash((string) $user['password_hash'], PASSWORD_DEFAULT)) {
            $rehash = $this->pdo->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
            $rehash->execute(['hash' => password_hash($password, PASSWORD_DEFAULT), 'id' => $userId]);
        }

        $lastLogin = $this->pdo->prepare('UPDATE users SET last_login_at = :now WHERE id = :id');
        $lastLogin->execute(['now' => gmdate('Y-m-d H:i:s'), 'id' => $userId]);

        $session = $this->auth->createSession($userId, $mode, $deviceLabel !== '' ? $deviceLabel : null);
        $this->audit->log($userId, 'auth.login_succeeded', 'user', (string) $userId, null, ['auth_mode' => $mode]);

        $rolesStmt = $this->pdo->prepare(
            'SELECT r.slug FROM roles r INNER JOIN user_roles ur ON ur.role_id = r.id WHERE ur.user_id = :uid'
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

        $response = [
            'user' => [
                'id' => $userId,
                'name' => (string) $user['name'],
                'email' => (string) $user['email'],
                'roles' => $roles,
                'permissions' => $permissions,
            ],
            'auth_mode' => $mode,
            'expires_at' => $session['expires_at'],
        ];

        if ($mode === 'cookie') {
            $response['csrf_token'] = $session['csrf_token'];
        } else {
            $response['access_token'] = $session['token'];
        }

        Response::ok($response);
    }

    public function logout(): never
    {
        $user = $this->auth->requireAuth(true);
        $this->auth->revokeCurrentSession();
        $this->audit->log((int) $user['id'], 'auth.logout', 'user', (string) $user['id']);
        Response::ok(['logged_out' => true]);
    }

    public function me(): never
    {
        $user = $this->auth->requireAuth(false);
        Response::ok([
            'user' => $user,
            'auth_mode' => $this->auth->authType(),
            'csrf_token' => $this->auth->csrfToken(),
        ]);
    }

    public function forgotPassword(): never
    {
        $this->auth->verifyAllowedOrigin(false);

        $body = Response::readJsonBody();
        $validator = new Validator();
        $email = $validator->email($body['email'] ?? '', 'email');
        if ($validator->fails()) {
            Response::error('validation_error', 'Please enter a valid email address.', 422, $validator->errors());
        }

        $ip = RateLimiter::clientIp();
        $windowSeconds = (int) $this->config->get('rate_limit.password_reset_window_seconds', 900);
        $this->rateLimiter->enforce(
            "pwreset:ip:{$ip}",
            (int) $this->config->get('rate_limit.password_reset_max', 4),
            $windowSeconds
        );
        $this->rateLimiter->enforce(
            "pwreset:ip_email:{$ip}:{$email}",
            (int) $this->config->get('rate_limit.password_reset_email_max', 3),
            $windowSeconds
        );

        // Always return the exact same message to prevent email/account enumeration.
        $genericResponse = [
            'message' => 'If an active account matches that email address, a password reset link will be sent shortly.',
        ];

        $user = $this->findUserByEmail($email, false);

        if ($user && (int) $user['is_active'] === 1) {
            $userId = (int) $user['id'];
            $mailEnabled = $this->mailer !== null && $this->mailer->isEnabled();
            $emailSent = false;

            if ($mailEnabled) {
                $configuredTtl = (int) $this->config->get('auth.password_reset_ttl_seconds', 1800);
                $ttlSeconds = max(300, min(1800, $configuredTtl));
                $expiresMinutes = (int) max(5, round($ttlSeconds / 60));

                // Build link strictly from trusted server config app.url (never HTTP_HOST or Origin).
                // Pass the raw token in the URL fragment (#token=...) so it never hits server logs or Referer headers.
                $baseUrl = rtrim((string) $this->config->get('app.url', 'https://gocabuk.co.uk'), '/');
                $rawToken = $this->auth->createPasswordResetToken($userId);
                $resetUrl = $baseUrl . '/admin/reset-password#token=' . rawurlencode($rawToken);

                try {
                    $this->mailer->sendPasswordResetEmail(
                        (string) $user['email'],
                        (string) ($user['name'] ?? ''),
                        $resetUrl,
                        $expiresMinutes
                    );
                    $emailSent = true;
                } catch (\Throwable $e) {
                    // Invalidate the newly issued token if SMTP delivery failed so no orphaned token stays valid.
                    $invalidate = $this->pdo->prepare(
                        'UPDATE password_resets SET used_at = :now WHERE token_hash = :hash AND used_at IS NULL'
                    );
                    $invalidate->execute([
                        'now' => gmdate('Y-m-d H:i:s'),
                        'hash' => hash('sha256', $rawToken),
                    ]);
                    $this->config->logError('Password reset SMTP delivery failed', $e);
                }
            }

            $this->audit->log($userId, 'auth.password_reset_requested', 'user', (string) $userId, null, [
                'mail_enabled' => $mailEnabled,
                'email_sent' => $emailSent,
            ]);
        }

        Response::ok($genericResponse);
    }

    public function resetPassword(): never
    {
        $this->auth->verifyAllowedOrigin(false);

        $body = Response::readJsonBody();
        $token = is_string($body['token'] ?? null) ? trim($body['token']) : '';
        $newPassword = is_string($body['new_password'] ?? null) ? $body['new_password'] : '';
        $hasConfirm = array_key_exists('confirm_password', $body);
        $confirmPassword = is_string($body['confirm_password'] ?? null) ? $body['confirm_password'] : '';
        $minLen = (int) $this->config->get('auth.min_password_length', 10);

        $ip = RateLimiter::clientIp();
        $this->rateLimiter->enforce(
            "pwreset_confirm:ip:{$ip}",
            (int) $this->config->get('rate_limit.password_reset_confirm_max', 10),
            (int) $this->config->get('rate_limit.password_reset_window_seconds', 900)
        );

        if (!preg_match('/^[a-f0-9]{64}$/', $token)) {
            Response::error('invalid_token', 'Password reset token is invalid or expired.', 400);
        }
        $passwordError = $this->validatePasswordPolicy($newPassword, $minLen);
        if ($passwordError !== null) {
            Response::error('validation_error', $passwordError, 422, [
                'new_password' => $passwordError,
            ]);
        }
        if ($hasConfirm && !hash_equals($newPassword, $confirmPassword)) {
            Response::error('validation_error', 'Passwords do not match.', 422, [
                'confirm_password' => 'Passwords do not match.',
            ]);
        }

        $tokenHash = hash('sha256', $token);
        $nowUtc = gmdate('Y-m-d H:i:s');
        $this->pdo->beginTransaction();
        try {
            $stmt = $this->pdo->prepare(
                'SELECT pr.id, pr.user_id, u.is_active
                 FROM password_resets pr
                 INNER JOIN users u ON u.id = pr.user_id
                 WHERE pr.token_hash = :hash
                   AND pr.used_at IS NULL
                   AND pr.expires_at > :now
                 LIMIT 1 FOR UPDATE'
            );
            $stmt->execute(['hash' => $tokenHash, 'now' => $nowUtc]);
            $row = $stmt->fetch();

            if (!$row || (int) $row['is_active'] !== 1) {
                $this->pdo->rollBack();
                Response::error('invalid_token', 'Password reset token is invalid or expired.', 400);
            }

            $userId = (int) $row['user_id'];
            $updatePass = $this->pdo->prepare('UPDATE users SET password_hash = :hash WHERE id = :id LIMIT 1');
            $updatePass->execute([
                'hash' => password_hash($newPassword, PASSWORD_DEFAULT),
                'id' => $userId,
            ]);

            // Consume this token and invalidate any other outstanding reset tokens for the account.
            $markUsed = $this->pdo->prepare(
                'UPDATE password_resets SET used_at = :now WHERE user_id = :uid AND used_at IS NULL'
            );
            $markUsed->execute(['now' => $nowUtc, 'uid' => $userId]);

            $this->auth->revokeAllUserSessions($userId);
            $this->pdo->commit();

            $this->audit->log($userId, 'auth.password_reset_completed', 'user', (string) $userId);
            Response::ok(['reset' => true]);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('Password reset failed', $e);
            Response::error('server_error', 'Could not reset password. Please try again.', 500);
        }
    }

    /**
     * Exact email lookup with case-insensitive trimmed fallback for binary collations.
     * Rejects ambiguous matches if multiple rows fold to the same lowercase email.
     *
     * @return array<string, mixed>|null
     */
    private function findUserByEmail(string $email, bool $includeHash): ?array
    {
        $cols = $includeHash
            ? 'id, name, email, phone, password_hash, is_active'
            : 'id, name, email, is_active';

        $stmt = $this->pdo->prepare("SELECT {$cols} FROM users WHERE email = :email LIMIT 1");
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();
        if (is_array($user)) {
            return $user;
        }

        $fallbackStmt = $this->pdo->prepare(
            "SELECT {$cols} FROM users WHERE LOWER(TRIM(email)) = :email LIMIT 2"
        );
        $fallbackStmt->execute(['email' => $email]);
        $matches = $fallbackStmt->fetchAll();
        if (count($matches) === 1 && is_array($matches[0])) {
            return $matches[0];
        }

        return null;
    }

    public function changePassword(): never
    {
        $user = $this->auth->requireAuth(true);
        $body = Response::readJsonBody();
        $currentPassword = is_string($body['current_password'] ?? null) ? $body['current_password'] : '';
        $newPassword = is_string($body['new_password'] ?? null) ? $body['new_password'] : '';
        $minLen = (int) $this->config->get('auth.min_password_length', 10);

        if ($currentPassword === '') {
            Response::error('validation_error', 'Current password is required.', 422, [
                'current_password' => 'Current password is required.',
            ]);
        }
        $passwordError = $this->validatePasswordPolicy($newPassword, $minLen);
        if ($passwordError !== null) {
            Response::error('validation_error', $passwordError, 422, [
                'new_password' => $passwordError,
            ]);
        }

        $userId = (int) $user['id'];
        $stmt = $this->pdo->prepare('SELECT password_hash FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $userId]);
        $row = $stmt->fetch();

        if (!$row || !password_verify($currentPassword, (string) $row['password_hash'])) {
            Response::error('invalid_credentials', 'Current password is incorrect.', 403);
        }

        $update = $this->pdo->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
        $update->execute([
            'hash' => password_hash($newPassword, PASSWORD_DEFAULT),
            'id' => $userId,
        ]);

        // Revoke all other sessions on password change
        $this->auth->revokeAllUserSessions($userId);
        $this->audit->log($userId, 'auth.password_changed', 'user', (string) $userId);
        Response::ok(['changed' => true, 'reauthentication_required' => true]);
    }

    /**
     * UTF-8-aware password policy check accounting for bcrypt's 72-byte input limit.
     * Prevents silent truncation when PASSWORD_DEFAULT resolves to bcrypt.
     */
    private function validatePasswordPolicy(string $password, int $minLen): ?string
    {
        $charLen = mb_strlen($password, 'UTF-8');
        if ($charLen < $minLen) {
            return "Password must be at least {$minLen} characters.";
        }
        if ($charLen > 128) {
            return 'Password must be 128 characters or fewer.';
        }
        if (PASSWORD_DEFAULT === PASSWORD_BCRYPT && strlen($password) > 72) {
            return 'Password must be 72 bytes or fewer (some symbols/emoji count as multiple bytes).';
        }
        return null;
    }
}

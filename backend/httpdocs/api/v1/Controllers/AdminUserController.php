<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\Response;
use PDO;

/**
 * GO CAB UK — Staff User & Role Management Controller (Phase 5F)
 *
 * Security invariants:
 *   - Requires `users.manage` permission on every endpoint.
 *   - Non-`super_admin` staff cannot create, modify, deactivate, or reset `super_admin` users,
 *     and cannot assign or revoke the `super_admin` role.
 *   - Deactivating a user or issuing a password reset revokes all active sessions immediately.
 *   - Password hashes and raw reset tokens are never written to audit logs.
 */
final class AdminUserController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly Auth $auth,
        private readonly AuditLogger $audit
    ) {
    }

    public function index(): never
    {
        $this->auth->requirePermission('users.manage');

        $users = $this->pdo->query(
            'SELECT id, name, email, phone, is_active, last_login_at, created_at, updated_at
             FROM users
             ORDER BY id ASC'
        )->fetchAll();

        $roleLinks = $this->pdo->query(
            'SELECT ur.user_id, r.slug, r.name
             FROM user_roles ur
             INNER JOIN roles r ON r.id = ur.role_id
             ORDER BY r.slug ASC'
        )->fetchAll();

        $rolesByUser = [];
        foreach ($roleLinks as $link) {
            $uid = (int) $link['user_id'];
            $rolesByUser[$uid][] = (string) $link['slug'];
        }

        $rolesCatalog = $this->pdo->query(
            'SELECT r.id, r.slug, r.name, r.description,
                    (SELECT GROUP_CONCAT(p.slug ORDER BY p.slug SEPARATOR \',\')
                     FROM role_permissions rp
                     INNER JOIN permissions p ON p.id = rp.permission_id
                     WHERE rp.role_id = r.id) AS permissions_csv
             FROM roles r
             ORDER BY r.id ASC'
        )->fetchAll();

        $formattedUsers = array_map(static function (array $u) use ($rolesByUser): array {
            $id = (int) $u['id'];
            return [
                'id' => $id,
                'name' => (string) $u['name'],
                'email' => (string) $u['email'],
                'phone' => $u['phone'] !== null ? (string) $u['phone'] : null,
                'is_active' => (int) $u['is_active'] === 1,
                'roles' => $rolesByUser[$id] ?? [],
                'last_login_at' => $u['last_login_at'] !== null ? (string) $u['last_login_at'] : null,
                'created_at' => (string) $u['created_at'],
            ];
        }, $users);

        $formattedRoles = array_map(static fn (array $r): array => [
            'id' => (int) $r['id'],
            'slug' => (string) $r['slug'],
            'name' => (string) $r['name'],
            'description' => $r['description'] !== null ? (string) $r['description'] : '',
            'permissions' => $r['permissions_csv'] ? explode(',', (string) $r['permissions_csv']) : [],
        ], $rolesCatalog);

        Response::ok([
            'users' => $formattedUsers,
            'roles' => $formattedRoles,
        ]);
    }

    public function store(): never
    {
        $actor = $this->auth->requirePermission('users.manage');
        $actorIsSuper = in_array('super_admin', $actor['roles'], true);
        $body = Response::readJsonBody();

        $name = trim((string) ($body['name'] ?? ''));
        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $phone = trim((string) ($body['phone'] ?? ''));
        $password = (string) ($body['password'] ?? '');
        $roleSlugs = is_array($body['roles'] ?? null) ? array_values(array_unique(array_map('strval', $body['roles']))) : [];

        $errors = [];
        if ($name === '' || mb_strlen($name, 'UTF-8') > 120) {
            $errors['name'] = 'Full name is required (1–120 characters).';
        }
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 191) {
            $errors['email'] = 'A valid email address is required.';
        }
        if (strlen($password) < 12 || strlen($password) > 128) {
            $errors['password'] = 'Initial password must be at least 12 characters long.';
        }
        if ($roleSlugs === []) {
            $errors['roles'] = 'Assign at least one role.';
        }
        if (!$actorIsSuper && in_array('super_admin', $roleSlugs, true)) {
            Response::error('forbidden', 'Only a Super Admin can assign the super_admin role.', 403);
        }

        if ($errors !== []) {
            Response::error('validation_error', 'Please review the highlighted fields.', 422, $errors);
        }

        $dup = $this->pdo->prepare('SELECT 1 FROM users WHERE email = :email LIMIT 1');
        $dup->execute(['email' => $email]);
        if ($dup->fetchColumn()) {
            Response::error('duplicate_email', 'A user account with this email already exists.', 409, [
                'email' => 'Email address is already in use.',
            ]);
        }

        $roleIds = $this->resolveRoleIds($roleSlugs);
        if ($roleIds === []) {
            Response::error('validation_error', 'No valid roles were provided.', 422);
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);

        $this->pdo->beginTransaction();
        try {
            $ins = $this->pdo->prepare(
                'INSERT INTO users (name, email, phone, password_hash, is_active)
                 VALUES (:name, :email, :phone, :hash, 1)'
            );
            $ins->execute([
                'name' => $name,
                'email' => $email,
                'phone' => $phone !== '' ? mb_substr($phone, 0, 40, 'UTF-8') : null,
                'hash' => $hash,
            ]);
            $newId = (int) $this->pdo->lastInsertId();

            $insRole = $this->pdo->prepare('INSERT INTO user_roles (user_id, role_id) VALUES (:uid, :rid)');
            foreach ($roleIds as $rid) {
                $insRole->execute(['uid' => $newId, 'rid' => $rid]);
            }

            $this->pdo->commit();
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $e;
        }

        $this->audit->log((int) $actor['id'], 'user.created', 'user', (string) $newId, null, [
            'email' => $email,
            'roles' => $roleSlugs,
        ]);

        Response::ok([
            'id' => $newId,
            'message' => 'Staff account created.',
        ], 201);
    }

    /**
     * @param array<string, string> $params
     */
    public function update(array $params): never
    {
        $actor = $this->auth->requirePermission('users.manage');
        $actorIsSuper = in_array('super_admin', $actor['roles'], true);
        $targetId = isset($params['id']) && ctype_digit($params['id']) ? (int) $params['id'] : 0;
        if ($targetId <= 0) {
            Response::error('invalid_id', 'Invalid user ID.', 422);
        }

        $target = $this->fetchUserWithRoles($targetId);
        if ($target === null) {
            Response::error('not_found', 'User account not found.', 404);
        }

        if (!$actorIsSuper && in_array('super_admin', $target['roles'], true)) {
            Response::error('forbidden', 'Only a Super Admin can modify a Super Admin account.', 403);
        }

        $body = Response::readJsonBody();
        $name = array_key_exists('name', $body) ? trim((string) $body['name']) : $target['name'];
        $phone = array_key_exists('phone', $body) ? trim((string) $body['phone']) : ($target['phone'] ?? '');
        $isActive = array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : ($target['is_active'] ? 1 : 0);

        if ($name === '' || mb_strlen($name, 'UTF-8') > 120) {
            Response::error('validation_error', 'Full name is required (1–120 characters).', 422, ['name' => 'Invalid name.']);
        }
        if ($targetId === (int) $actor['id'] && $isActive === 0) {
            Response::error('self_deactivate', 'You cannot deactivate your own account.', 422);
        }

        $upd = $this->pdo->prepare('UPDATE users SET name = :name, phone = :phone, is_active = :active WHERE id = :id');
        $upd->execute([
            'name' => $name,
            'phone' => $phone !== '' ? mb_substr($phone, 0, 40, 'UTF-8') : null,
            'active' => $isActive,
            'id' => $targetId,
        ]);

        if ($isActive === 0) {
            $this->auth->revokeAllUserSessions($targetId);
        }

        $this->audit->log((int) $actor['id'], 'user.updated', 'user', (string) $targetId, [
            'is_active' => $target['is_active'],
        ], [
            'name' => $name,
            'is_active' => $isActive === 1,
        ]);

        Response::ok(['id' => $targetId, 'message' => 'User account updated.']);
    }

    /**
     * @param array<string, string> $params
     */
    public function updateRoles(array $params): never
    {
        $actor = $this->auth->requirePermission('users.manage');
        $actorIsSuper = in_array('super_admin', $actor['roles'], true);
        $targetId = isset($params['id']) && ctype_digit($params['id']) ? (int) $params['id'] : 0;
        if ($targetId <= 0) {
            Response::error('invalid_id', 'Invalid user ID.', 422);
        }

        $target = $this->fetchUserWithRoles($targetId);
        if ($target === null) {
            Response::error('not_found', 'User account not found.', 404);
        }

        $body = Response::readJsonBody();
        $roleSlugs = is_array($body['roles'] ?? null) ? array_values(array_unique(array_map('strval', $body['roles']))) : [];
        if ($roleSlugs === []) {
            Response::error('validation_error', 'At least one role is required.', 422);
        }

        $targetIsSuper = in_array('super_admin', $target['roles'], true);
        $grantsSuper = in_array('super_admin', $roleSlugs, true);

        if (!$actorIsSuper && ($targetIsSuper || $grantsSuper)) {
            Response::error('forbidden', 'Only a Super Admin can manage the super_admin role.', 403);
        }

        if ($targetId === (int) $actor['id'] && $targetIsSuper && !$grantsSuper) {
            Response::error('self_demote', 'You cannot remove your own super_admin role.', 422);
        }

        $roleIds = $this->resolveRoleIds($roleSlugs);
        if ($roleIds === []) {
            Response::error('validation_error', 'No valid roles were provided.', 422);
        }

        $this->pdo->beginTransaction();
        try {
            $del = $this->pdo->prepare('DELETE FROM user_roles WHERE user_id = :uid');
            $del->execute(['uid' => $targetId]);

            $ins = $this->pdo->prepare('INSERT INTO user_roles (user_id, role_id) VALUES (:uid, :rid)');
            foreach ($roleIds as $rid) {
                $ins->execute(['uid' => $targetId, 'rid' => $rid]);
            }
            $this->pdo->commit();
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $e;
        }

        $this->audit->log((int) $actor['id'], 'user.roles_updated', 'user', (string) $targetId, [
            'roles' => $target['roles'],
        ], [
            'roles' => $roleSlugs,
        ]);

        Response::ok([
            'id' => $targetId,
            'roles' => $roleSlugs,
            'message' => 'Roles updated.',
        ]);
    }

    /**
     * Generates a single-use expiring password reset token (returned ONCE — SMTP is disabled).
     *
     * @param array<string, string> $params
     */
    public function createResetToken(array $params): never
    {
        $actor = $this->auth->requirePermission('users.manage');
        $actorIsSuper = in_array('super_admin', $actor['roles'], true);
        $targetId = isset($params['id']) && ctype_digit($params['id']) ? (int) $params['id'] : 0;
        if ($targetId <= 0) {
            Response::error('invalid_id', 'Invalid user ID.', 422);
        }

        $target = $this->fetchUserWithRoles($targetId);
        if ($target === null) {
            Response::error('not_found', 'User account not found.', 404);
        }

        if (!$actorIsSuper && in_array('super_admin', $target['roles'], true)) {
            Response::error('forbidden', 'Only a Super Admin can reset a Super Admin password.', 403);
        }

        $this->auth->revokeAllUserSessions($targetId);
        $rawToken = $this->auth->createPasswordResetToken($targetId);

        // Never log the raw reset token
        $this->audit->log((int) $actor['id'], 'user.password_reset_issued', 'user', (string) $targetId, null, [
            'sessions_revoked' => true,
        ]);

        Response::ok([
            'id' => $targetId,
            'reset_token' => $rawToken,
            'note' => 'Share this single-use reset token securely with the user (SMTP email sending is disabled). Active sessions have been revoked.',
        ]);
    }

    /**
     * @return array{id: int, name: string, email: string, phone: ?string, is_active: bool, roles: list<string>}|null
     */
    private function fetchUserWithRoles(int $userId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT id, name, email, phone, is_active FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $userId]);
        $u = $stmt->fetch();
        if (!$u) {
            return null;
        }
        $rStmt = $this->pdo->prepare(
            'SELECT r.slug FROM roles r INNER JOIN user_roles ur ON ur.role_id = r.id WHERE ur.user_id = :uid'
        );
        $rStmt->execute(['uid' => $userId]);
        return [
            'id' => (int) $u['id'],
            'name' => (string) $u['name'],
            'email' => (string) $u['email'],
            'phone' => $u['phone'] !== null ? (string) $u['phone'] : null,
            'is_active' => (int) $u['is_active'] === 1,
            'roles' => array_values(array_map('strval', $rStmt->fetchAll(PDO::FETCH_COLUMN))),
        ];
    }

    /**
     * @param list<string> $slugs
     * @return list<int>
     */
    private function resolveRoleIds(array $slugs): array
    {
        if ($slugs === []) {
            return [];
        }
        $placeholders = implode(',', array_fill(0, count($slugs), '?'));
        $stmt = $this->pdo->prepare("SELECT id FROM roles WHERE slug IN ({$placeholders})");
        $stmt->execute($slugs);
        return array_values(array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN)));
    }
}

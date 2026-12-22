<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\Auth;
use GoCab\Core\Response;
use PDO;

/**
 * RBAC-protected foundation endpoints for verifying roles, modules, and audit logs.
 */
final class SystemController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly Auth $auth
    ) {
    }

    public function roles(): never
    {
        $this->auth->requirePermission('users.manage');
        $stmt = $this->pdo->query(
            'SELECT r.id, r.slug, r.name, r.description,
                    (SELECT COUNT(*) FROM user_roles ur WHERE ur.role_id = r.id) AS user_count
             FROM roles r
             ORDER BY r.id ASC'
        );
        Response::ok(['roles' => $stmt->fetchAll()]);
    }

    public function modules(): never
    {
        $this->auth->requirePermission('modules.view');
        $stmt = $this->pdo->query(
            'SELECT slug, name, category, description, is_enabled, requires_external_config, requires_paid_service, updated_at
             FROM modules
             ORDER BY category ASC, name ASC'
        );
        $rows = array_map(static function (array $row): array {
            $row['is_enabled'] = (bool) $row['is_enabled'];
            $row['requires_external_config'] = (bool) $row['requires_external_config'];
            $row['requires_paid_service'] = (bool) $row['requires_paid_service'];
            return $row;
        }, $stmt->fetchAll());

        Response::ok(['modules' => $rows]);
    }

    public function auditLogs(): never
    {
        $this->auth->requirePermission('audit.view');
        $limit = max(1, min(100, (int) ($_GET['limit'] ?? 50)));
        $offset = max(0, (int) ($_GET['offset'] ?? 0));

        $stmt = $this->pdo->prepare(
            'SELECT a.id, a.user_id, u.email AS user_email, a.action, a.entity_type, a.entity_id,
                    a.before_json, a.after_json, a.ip_address, a.created_at
             FROM audit_logs a
             LEFT JOIN users u ON u.id = a.user_id
             ORDER BY a.id DESC
             LIMIT :limit OFFSET :offset'
        );
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        Response::ok([
            'logs' => $stmt->fetchAll(),
            'limit' => $limit,
            'offset' => $offset,
        ]);
    }
}

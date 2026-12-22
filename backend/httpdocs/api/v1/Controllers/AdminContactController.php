<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\Config;
use GoCab\Core\Response;
use GoCab\Core\Validator;
use PDO;

/**
 * RBAC-protected admin contact enquiry listing and status management controller.
 */
final class AdminContactController
{
    private const ALLOWED_STATUSES = ['new', 'in_progress', 'resolved', 'spam'];
    private const ALLOWED_TYPES = ['general', 'corporate', 'feedback'];

    public function __construct(
        private readonly PDO $pdo,
        private readonly Config $config,
        private readonly Auth $auth,
        private readonly AuditLogger $audit
    ) {
    }

    public function index(): never
    {
        $this->auth->requirePermission('bookings.view');

        $q = trim((string) ($_GET['q'] ?? ''));
        $status = trim((string) ($_GET['status'] ?? ''));
        $type = trim((string) ($_GET['enquiry_type'] ?? ''));
        $limit = max(1, min(100, (int) ($_GET['limit'] ?? 50)));
        $offset = max(0, (int) ($_GET['offset'] ?? 0));

        $where = [];
        $params = [];

        if ($status !== '' && in_array($status, self::ALLOWED_STATUSES, true)) {
            $where[] = 'status = :status';
            $params['status'] = $status;
        }
        if ($type !== '' && in_array($type, self::ALLOWED_TYPES, true)) {
            $where[] = 'enquiry_type = :type';
            $params['type'] = $type;
        }
        if ($q !== '') {
            $like = '%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $q) . '%';
            $where[] = "(reference LIKE :q1 ESCAPE '!' OR name LIKE :q2 ESCAPE '!' OR email LIKE :q3 ESCAPE '!' OR organisation LIKE :q4 ESCAPE '!' OR message LIKE :q5 ESCAPE '!')";
            $params['q1'] = $like;
            $params['q2'] = $like;
            $params['q3'] = $like;
            $params['q4'] = $like;
            $params['q5'] = $like;
        }

        $whereSql = $where !== [] ? ('WHERE ' . implode(' AND ', $where)) : '';

        $countStmt = $this->pdo->prepare("SELECT COUNT(*) FROM contact_enquiries {$whereSql}");
        foreach ($params as $k => $v) {
            $countStmt->bindValue(':' . $k, $v);
        }
        $countStmt->execute();
        $total = (int) $countStmt->fetchColumn();

        $stmt = $this->pdo->prepare(
            "SELECT id, reference, enquiry_type, name, email, phone, organisation, message, status, created_at, updated_at
             FROM contact_enquiries
             {$whereSql}
             ORDER BY id DESC
             LIMIT :limit OFFSET :offset"
        );
        foreach ($params as $k => $v) {
            $stmt->bindValue(':' . $k, $v);
        }
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        $rows = array_map(static function (array $row): array {
            $row['id'] = (int) $row['id'];
            return $row;
        }, $stmt->fetchAll());

        Response::ok([
            'contacts' => $rows,
            'total' => $total,
            'limit' => $limit,
            'offset' => $offset,
        ]);
    }

    /** @param array<string, string> $params */
    public function update(array $params): never
    {
        $user = $this->auth->requirePermission('bookings.manage');
        $rawId = $params['id'] ?? '';
        if (!preg_match('/^[1-9]\d{0,17}$/', $rawId)) {
            Response::error('invalid_id', 'Invalid contact enquiry identifier.', 400);
        }
        $contactId = (int) $rawId;
        $body = Response::readJsonBody();

        $v = new Validator();
        $newStatus = $v->enum($body['status'] ?? '', 'status', 'status', self::ALLOWED_STATUSES, true);
        if ($v->fails()) {
            Response::error('validation_error', 'Please select a valid contact enquiry status.', 422, $v->errors());
        }

        try {
            $find = $this->pdo->prepare('SELECT id, status FROM contact_enquiries WHERE id = :id LIMIT 1');
            $find->execute(['id' => $contactId]);
            $current = $find->fetch();
            if (!$current) {
                Response::error('not_found', 'Contact enquiry not found.', 404);
            }

            $oldStatus = (string) $current['status'];
            $upd = $this->pdo->prepare('UPDATE contact_enquiries SET status = :st WHERE id = :id');
            $upd->execute(['st' => $newStatus, 'id' => $contactId]);

            $this->audit->log((int) $user['id'], 'contact.updated', 'contact_enquiry', (string) $contactId, ['status' => $oldStatus], ['status' => $newStatus]);

            Response::ok(['id' => $contactId, 'status' => $newStatus]);
        } catch (\Throwable $e) {
            $this->config->logError('Admin contact update failed', $e);
            Response::error('server_error', 'Could not update contact enquiry.', 500);
        }
    }
}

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
 * RBAC-protected admin booking enquiry, status, quote, and internal notes controller.
 * All queries use native PDO prepared statements against the existing Phase 2 MySQL schema.
 */
final class AdminBookingController
{
    private const ALLOWED_STATUSES = [
        'enquiry_received',
        'quote_prepared',
        'quote_sent',
        'customer_accepted',
        'quote_rejected',
        'booking_confirmed',
        'journey_allocated',
        'journey_completed',
        'cancelled',
    ];

    public function __construct(
        private readonly PDO $pdo,
        private readonly Config $config,
        private readonly Auth $auth,
        private readonly AuditLogger $audit
    ) {
    }

    public function overview(): never
    {
        $this->auth->requirePermission('bookings.view');

        $statusRows = $this->pdo->query(
            'SELECT status, COUNT(*) AS cnt FROM bookings GROUP BY status'
        )->fetchAll();

        $byStatus = [];
        $totalBookings = 0;
        foreach (self::ALLOWED_STATUSES as $st) {
            $byStatus[$st] = 0;
        }
        foreach ($statusRows as $row) {
            $st = (string) $row['status'];
            $cnt = (int) $row['cnt'];
            if (array_key_exists($st, $byStatus)) {
                $byStatus[$st] = $cnt;
            }
            $totalBookings += $cnt;
        }

        $todayUtc = gmdate('Y-m-d') . ' 00:00:00';
        $todayStmt = $this->pdo->prepare(
            'SELECT COUNT(*) FROM bookings WHERE created_at >= :today'
        );
        $todayStmt->execute(['today' => $todayUtc]);
        $todayEnquiries = (int) $todayStmt->fetchColumn();

        $contactRows = $this->pdo->query(
            'SELECT status, COUNT(*) AS cnt FROM contact_enquiries GROUP BY status'
        )->fetchAll();
        $contactNew = 0;
        $contactTotal = 0;
        foreach ($contactRows as $row) {
            $cnt = (int) $row['cnt'];
            $contactTotal += $cnt;
            if ((string) $row['status'] === 'new') {
                $contactNew = $cnt;
            }
        }

        Response::ok([
            'total_bookings' => $totalBookings,
            'today_enquiries_utc' => $todayEnquiries,
            'by_status' => $byStatus,
            'contact_new' => $contactNew,
            'contact_total' => $contactTotal,
        ]);
    }

    public function index(): never
    {
        $this->auth->requirePermission('bookings.view');

        $q = trim((string) ($_GET['q'] ?? ''));
        $status = trim((string) ($_GET['status'] ?? ''));
        $dateFrom = trim((string) ($_GET['date_from'] ?? ''));
        $dateTo = trim((string) ($_GET['date_to'] ?? ''));
        $limit = max(1, min(100, (int) ($_GET['limit'] ?? 50)));
        $offset = max(0, (int) ($_GET['offset'] ?? 0));

        $where = [];
        $params = [];

        if ($status !== '' && in_array($status, self::ALLOWED_STATUSES, true)) {
            $where[] = 'b.status = :status';
            $params['status'] = $status;
        }

        if ($dateFrom !== '' && $this->isValidDate($dateFrom)) {
            $where[] = 'b.pickup_date >= :date_from';
            $params['date_from'] = $dateFrom;
        }

        if ($dateTo !== '' && $this->isValidDate($dateTo)) {
            $where[] = 'b.pickup_date <= :date_to';
            $params['date_to'] = $dateTo;
        }

        if ($q !== '') {
            $like = '%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $q) . '%';
            $where[] = "(
                b.reference LIKE :q1 ESCAPE '!'
                OR COALESCE(b.customer_name_snapshot, c.full_name) LIKE :q2 ESCAPE '!'
                OR COALESCE(b.customer_email_snapshot, c.email) LIKE :q3 ESCAPE '!'
                OR COALESCE(b.customer_phone_snapshot, c.phone) LIKE :q4 ESCAPE '!'
                OR b.pickup_location LIKE :q5 ESCAPE '!'
                OR b.destination LIKE :q6 ESCAPE '!'
            )";
            $params['q1'] = $like;
            $params['q2'] = $like;
            $params['q3'] = $like;
            $params['q4'] = $like;
            $params['q5'] = $like;
            $params['q6'] = $like;
        }

        $whereSql = $where !== [] ? ('WHERE ' . implode(' AND ', $where)) : '';

        $countSql = "SELECT COUNT(*) FROM bookings b INNER JOIN customers c ON c.id = b.customer_id {$whereSql}";
        $countStmt = $this->pdo->prepare($countSql);
        foreach ($params as $k => $v) {
            $countStmt->bindValue(':' . $k, $v);
        }
        $countStmt->execute();
        $total = (int) $countStmt->fetchColumn();

        $sql = "SELECT
                    b.id,
                    b.reference,
                    b.status,
                    b.journey_type,
                    b.pickup_location,
                    b.destination,
                    b.pickup_date,
                    b.pickup_time,
                    b.return_date,
                    b.return_time,
                    b.passengers,
                    b.suitcases,
                    b.hand_luggage,
                    b.vehicle_preference,
                    vc.name AS vehicle_category_name,
                    b.flight_number,
                    b.source_path,
                    b.created_at,
                    b.updated_at,
                    COALESCE(b.customer_name_snapshot, c.full_name) AS customer_name,
                    COALESCE(b.customer_email_snapshot, c.email) AS customer_email,
                    COALESCE(b.customer_phone_snapshot, c.phone) AS customer_phone,
                    (SELECT q.total_amount FROM quotes q WHERE q.booking_id = b.id ORDER BY q.version_number DESC LIMIT 1) AS latest_quote_total,
                    (SELECT q.status FROM quotes q WHERE q.booking_id = b.id ORDER BY q.version_number DESC LIMIT 1) AS latest_quote_status
                FROM bookings b
                INNER JOIN customers c ON c.id = b.customer_id
                LEFT JOIN vehicle_categories vc ON vc.id = b.vehicle_category_id
                {$whereSql}
                ORDER BY b.id DESC
                LIMIT :limit OFFSET :offset";

        $stmt = $this->pdo->prepare($sql);
        foreach ($params as $k => $v) {
            $stmt->bindValue(':' . $k, $v);
        }
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        $rows = array_map(static function (array $row): array {
            $row['id'] = (int) $row['id'];
            $row['passengers'] = (int) $row['passengers'];
            $row['suitcases'] = (int) $row['suitcases'];
            $row['hand_luggage'] = (int) $row['hand_luggage'];
            $row['pickup_time'] = substr((string) $row['pickup_time'], 0, 5);
            $row['return_time'] = $row['return_time'] !== null ? substr((string) $row['return_time'], 0, 5) : null;
            $row['latest_quote_total'] = $row['latest_quote_total'] !== null ? (float) $row['latest_quote_total'] : null;
            return $row;
        }, $stmt->fetchAll());

        Response::ok([
            'bookings' => $rows,
            'total' => $total,
            'limit' => $limit,
            'offset' => $offset,
        ]);
    }

    /** @param array<string, string> $params */
    public function show(array $params): never
    {
        $this->auth->requirePermission('bookings.view');
        $bookingId = $this->parsePositiveId($params['id'] ?? '');

        $stmt = $this->pdo->prepare(
            'SELECT
                b.*,
                vc.name AS vehicle_category_name,
                c.full_name AS master_customer_name,
                c.email AS master_customer_email,
                c.phone AS master_customer_phone,
                COALESCE(b.customer_name_snapshot, c.full_name) AS customer_name,
                COALESCE(b.customer_email_snapshot, c.email) AS customer_email,
                COALESCE(b.customer_phone_snapshot, c.phone) AS customer_phone
             FROM bookings b
             INNER JOIN customers c ON c.id = b.customer_id
             LEFT JOIN vehicle_categories vc ON vc.id = b.vehicle_category_id
             WHERE b.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $bookingId]);
        $booking = $stmt->fetch();
        if (!$booking) {
            Response::error('not_found', 'Booking enquiry not found.', 404);
        }

        $booking['id'] = (int) $booking['id'];
        $booking['customer_id'] = (int) $booking['customer_id'];
        $booking['passengers'] = (int) $booking['passengers'];
        $booking['suitcases'] = (int) $booking['suitcases'];
        $booking['hand_luggage'] = (int) $booking['hand_luggage'];
        $booking['pickup_time'] = substr((string) $booking['pickup_time'], 0, 5);
        $booking['return_time'] = $booking['return_time'] !== null ? substr((string) $booking['return_time'], 0, 5) : null;

        $qStmt = $this->pdo->prepare(
            'SELECT q.id, q.version_number, q.fare_amount, q.parking_fees, q.dropoff_fees,
                    q.congestion_or_tolls, q.discount_amount, q.total_amount, q.currency,
                    q.terms_note, q.status, q.created_at, u.name AS created_by_name
             FROM quotes q
             LEFT JOIN users u ON u.id = q.created_by
             WHERE q.booking_id = :bid
             ORDER BY q.version_number DESC'
        );
        $qStmt->execute(['bid' => $bookingId]);
        $quotes = array_map(static function (array $q): array {
            $q['id'] = (int) $q['id'];
            $q['version_number'] = (int) $q['version_number'];
            $q['fare_amount'] = (float) $q['fare_amount'];
            $q['parking_fees'] = (float) $q['parking_fees'];
            $q['dropoff_fees'] = (float) $q['dropoff_fees'];
            $q['congestion_or_tolls'] = (float) $q['congestion_or_tolls'];
            $q['discount_amount'] = (float) $q['discount_amount'];
            $q['total_amount'] = (float) $q['total_amount'];
            return $q;
        }, $qStmt->fetchAll());

        $hStmt = $this->pdo->prepare(
            'SELECT h.id, h.from_status, h.to_status, h.note, h.created_at, u.name AS changed_by_name
             FROM booking_status_history h
             LEFT JOIN users u ON u.id = h.changed_by
             WHERE h.booking_id = :bid
             ORDER BY h.id DESC'
        );
        $hStmt->execute(['bid' => $bookingId]);

        $statusHistory = array_map(static function (array $h): array {
            $h['id'] = (int) $h['id'];
            return $h;
        }, $hStmt->fetchAll());

        $jStmt = $this->pdo->prepare(
            'SELECT id, leg_type, scheduled_at, status, driver_id, vehicle_id
             FROM journeys
             WHERE booking_id = :bid
             ORDER BY id ASC'
        );
        $jStmt->execute(['bid' => $bookingId]);
        $journeys = array_map(static function (array $j): array {
            $j['id'] = (int) $j['id'];
            $j['driver_id'] = $j['driver_id'] !== null ? (int) $j['driver_id'] : null;
            $j['vehicle_id'] = $j['vehicle_id'] !== null ? (int) $j['vehicle_id'] : null;
            return $j;
        }, $jStmt->fetchAll());

        Response::ok([
            'booking' => $booking,
            'quotes' => $quotes,
            'status_history' => $statusHistory,
            'journeys' => $journeys,
        ]);
    }

    /** @param array<string, string> $params */
    public function update(array $params): never
    {
        $user = $this->auth->requirePermission('bookings.manage');
        $bookingId = $this->parsePositiveId($params['id'] ?? '');
        $body = Response::readJsonBody();

        $v = new Validator();
        $hasStatus = array_key_exists('status', $body);
        $hasNotes = array_key_exists('internal_notes', $body);

        if (!$hasStatus && !$hasNotes) {
            Response::error('validation_error', 'Provide status or internal_notes to update.', 422);
        }

        $newStatus = $hasStatus
            ? $v->enum($body['status'], 'status', 'status', self::ALLOWED_STATUSES, true)
            : '';
        $internalNotes = $hasNotes
            ? $v->string($body['internal_notes'], 'internal_notes', 'Internal notes', 0, 5000, false)
            : null;
        $statusNote = $v->string($body['status_note'] ?? '', 'status_note', 'Status note', 1, 500, false);

        if ($v->fails()) {
            Response::error('validation_error', 'Please review the highlighted fields.', 422, $v->errors());
        }

        $this->pdo->beginTransaction();
        try {
            $find = $this->pdo->prepare(
                'SELECT id, reference, status, internal_notes FROM bookings WHERE id = :id LIMIT 1 FOR UPDATE'
            );
            $find->execute(['id' => $bookingId]);
            $current = $find->fetch();
            if (!$current) {
                $this->pdo->rollBack();
                Response::error('not_found', 'Booking enquiry not found.', 404);
            }

            $sets = [];
            $exec = ['id' => $bookingId];
            $before = [];
            $after = [];

            $oldStatus = (string) $current['status'];
            if ($hasStatus && $newStatus !== $oldStatus) {
                $sets[] = 'status = :status';
                $exec['status'] = $newStatus;
                $before['status'] = $oldStatus;
                $after['status'] = $newStatus;
            }
            if ($hasNotes) {
                $cleanNotes = $internalNotes === '' ? null : $internalNotes;
                $sets[] = 'internal_notes = :notes';
                $exec['notes'] = $cleanNotes;
                $before['internal_notes'] = $current['internal_notes'];
                $after['internal_notes'] = $cleanNotes;
            }

            if ($sets !== []) {
                $upd = $this->pdo->prepare('UPDATE bookings SET ' . implode(', ', $sets) . ' WHERE id = :id');
                $upd->execute($exec);
            }

            if ($hasStatus && $newStatus !== $oldStatus) {
                $hist = $this->pdo->prepare(
                    'INSERT INTO booking_status_history (booking_id, from_status, to_status, note, changed_by)
                     VALUES (:bid, :from_st, :to_st, :note, :uid)'
                );
                $hist->execute([
                    'bid' => $bookingId,
                    'from_st' => $oldStatus,
                    'to_st' => $newStatus,
                    'note' => $statusNote !== '' ? $statusNote : null,
                    'uid' => (int) $user['id'],
                ]);
            }

            $this->pdo->commit();

            if ($after !== []) {
                $this->audit->log((int) $user['id'], 'booking.updated', 'booking', (string) $bookingId, $before, $after);
            }

            Response::ok([
                'id' => $bookingId,
                'status' => $hasStatus ? $newStatus : $oldStatus,
                'internal_notes' => $hasNotes ? ($internalNotes === '' ? null : $internalNotes) : $current['internal_notes'],
            ]);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('Admin booking update failed', $e);
            Response::error('server_error', 'Could not update booking enquiry.', 500);
        }
    }

    /** @param array<string, string> $params */
    public function createQuote(array $params): never
    {
        $user = $this->auth->requirePermission('quotes.manage');
        $bookingId = $this->parsePositiveId($params['id'] ?? '');
        $body = Response::readJsonBody();

        $v = new Validator();
        $fare = $v->decimalRange($body['fare_amount'] ?? null, 'fare_amount', 'Fare amount', 0.01, 25000.00, true);
        $parking = $v->decimalRange($body['parking_fees'] ?? 0, 'parking_fees', 'Parking fees', 0.0, 5000.00, false);
        $dropoff = $v->decimalRange($body['dropoff_fees'] ?? 0, 'dropoff_fees', 'Drop-off fees', 0.0, 5000.00, false);
        $tolls = $v->decimalRange($body['congestion_or_tolls'] ?? 0, 'congestion_or_tolls', 'Congestion/tolls', 0.0, 5000.00, false);
        $discount = $v->decimalRange($body['discount_amount'] ?? 0, 'discount_amount', 'Discount', 0.0, 25000.00, false);
        $terms = $v->string($body['terms_note'] ?? '', 'terms_note', 'Quote note', 1, 2000, false);
        $quoteStatus = $v->enum($body['quote_status'] ?? 'draft', 'quote_status', 'Quote status', ['draft', 'sent'], false);
        if ($quoteStatus === '') {
            $quoteStatus = 'draft';
        }
        $total = round($fare + $parking + $dropoff + $tolls - $discount, 2);
        if ($total < 0) {
            $v->addError('discount_amount', 'Discount cannot exceed the total quote amount.');
        }

        if ($v->fails()) {
            Response::error('validation_error', 'Please review the quotation amounts.', 422, $v->errors());
        }

        $this->pdo->beginTransaction();
        try {
            $find = $this->pdo->prepare('SELECT id, status FROM bookings WHERE id = :id LIMIT 1 FOR UPDATE');
            $find->execute(['id' => $bookingId]);
            $booking = $find->fetch();
            if (!$booking) {
                $this->pdo->rollBack();
                Response::error('not_found', 'Booking enquiry not found.', 404);
            }

            $verStmt = $this->pdo->prepare(
                'SELECT COALESCE(MAX(version_number), 0) + 1 FROM quotes WHERE booking_id = :bid'
            );
            $verStmt->execute(['bid' => $bookingId]);
            $version = (int) $verStmt->fetchColumn();

            $ins = $this->pdo->prepare(
                'INSERT INTO quotes (
                    booking_id, version_number, fare_amount, parking_fees, dropoff_fees,
                    congestion_or_tolls, discount_amount, total_amount, currency, terms_note,
                    status, sent_at, created_by
                ) VALUES (
                    :bid, :ver, :fare, :parking, :dropoff,
                    :tolls, :discount, :total, :currency, :terms,
                    :status, :sent_at, :uid
                )'
            );
            $ins->execute([
                'bid' => $bookingId,
                'ver' => $version,
                'fare' => number_format($fare, 2, '.', ''),
                'parking' => number_format($parking, 2, '.', ''),
                'dropoff' => number_format($dropoff, 2, '.', ''),
                'tolls' => number_format($tolls, 2, '.', ''),
                'discount' => number_format($discount, 2, '.', ''),
                'total' => number_format($total, 2, '.', ''),
                'currency' => 'GBP',
                'terms' => $terms !== '' ? $terms : null,
                'status' => $quoteStatus,
                'sent_at' => $quoteStatus === 'sent' ? gmdate('Y-m-d H:i:s') : null,
                'uid' => (int) $user['id'],
            ]);
            $quoteId = (int) $this->pdo->lastInsertId();

            // Advance booking status when saving a quote from an early enquiry state
            $oldStatus = (string) $booking['status'];
            $nextBookingStatus = $oldStatus;
            if ($quoteStatus === 'sent' && in_array($oldStatus, ['enquiry_received', 'quote_prepared'], true)) {
                $nextBookingStatus = 'quote_sent';
            } elseif ($quoteStatus === 'draft' && $oldStatus === 'enquiry_received') {
                $nextBookingStatus = 'quote_prepared';
            }

            if ($nextBookingStatus !== $oldStatus) {
                $upd = $this->pdo->prepare('UPDATE bookings SET status = :st WHERE id = :id');
                $upd->execute(['st' => $nextBookingStatus, 'id' => $bookingId]);

                $hist = $this->pdo->prepare(
                    'INSERT INTO booking_status_history (booking_id, from_status, to_status, note, changed_by)
                     VALUES (:bid, :from_st, :to_st, :note, :uid)'
                );
                $hist->execute([
                    'bid' => $bookingId,
                    'from_st' => $oldStatus,
                    'to_st' => $nextBookingStatus,
                    'note' => sprintf('Quote v%d saved (£%s).', $version, number_format($total, 2, '.', '')),
                    'uid' => (int) $user['id'],
                ]);
            }

            $this->pdo->commit();

            $this->audit->log((int) $user['id'], 'quote.created', 'quote', (string) $quoteId, null, [
                'booking_id' => $bookingId,
                'version_number' => $version,
                'total_amount' => $total,
                'status' => $quoteStatus,
            ]);

            Response::ok([
                'quote_id' => $quoteId,
                'version_number' => $version,
                'total_amount' => $total,
                'currency' => 'GBP',
                'status' => $quoteStatus,
                'booking_status' => $nextBookingStatus,
            ], 201);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('Admin quote creation failed', $e);
            Response::error('server_error', 'Could not save quotation.', 500);
        }
    }

    private function parsePositiveId(string $raw): int
    {
        if (!preg_match('/^[1-9]\d{0,17}$/', $raw)) {
            Response::error('invalid_id', 'Invalid record identifier.', 400);
        }
        return (int) $raw;
    }

    private function isValidDate(string $value): bool
    {
        $dt = \DateTimeImmutable::createFromFormat('!Y-m-d', $value, new \DateTimeZone('Europe/London'));
        return $dt !== false && $dt->format('Y-m-d') === $value;
    }
}

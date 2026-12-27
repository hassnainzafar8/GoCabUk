<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Config;
use GoCab\Core\RateLimiter;
use GoCab\Core\Response;
use GoCab\Core\Validator;
use PDO;

/**
 * Public, rate-limited enquiry intake and public settings endpoints.
 * Success is returned ONLY after MySQL commits the record.
 */
final class PublicController
{
    private const ALLOWED_VEHICLE_PREFS = [
        'saloon',
        'executive',
        'estate',
        'mpv-6',
        'mpv-7',
        'mpv-8',
        'recommend',
    ];

    public function __construct(
        private readonly PDO $pdo,
        private readonly Config $config,
        private readonly RateLimiter $rateLimiter,
        private readonly AuditLogger $audit
    ) {
    }

    public function settings(): never
    {
        $stmt = $this->pdo->query(
            'SELECT setting_key, setting_value_json FROM site_settings WHERE is_public = 1'
        );
        $settings = [];
        foreach ($stmt->fetchAll() as $row) {
            $settings[(string) $row['setting_key']] = json_decode((string) $row['setting_value_json'], true);
        }

        $menus = [
            'header' => [],
            'footer_nav' => [],
            'footer_airports' => [],
            'footer_legal' => [],
        ];
        try {
            $mStmt = $this->pdo->query(
                'SELECT id, location, label, url, parent_id, open_new_tab, sort_order
                 FROM navigation_menus
                 WHERE is_active = 1
                 ORDER BY location ASC, sort_order ASC, id ASC'
            );
            foreach ($mStmt->fetchAll() as $m) {
                $loc = (string) $m['location'];
                if (isset($menus[$loc])) {
                    $menus[$loc][] = [
                        'id' => (int) $m['id'],
                        'label' => (string) $m['label'],
                        'url' => (string) $m['url'],
                        'parent_id' => $m['parent_id'] !== null ? (int) $m['parent_id'] : null,
                        'open_new_tab' => (int) $m['open_new_tab'] === 1,
                    ];
                }
            }
        } catch (\Throwable) {
            // Gracefully return empty menu lists if navigation_menus isn't seeded yet
        }

        $fleet = [];
        try {
            $fStmt = $this->pdo->query(
                'SELECT vc.id, vc.slug, vc.name, vc.max_passengers, vc.max_suitcases, vc.max_hand_luggage,
                        vc.ideal_for, vc.description, vc.example_models,
                        m.storage_path AS image_path, m.webp_path AS image_webp_path, m.alt_text AS image_alt
                 FROM vehicle_categories vc
                 LEFT JOIN media_items m ON m.id = vc.image_media_id
                 WHERE vc.is_active = 1
                 ORDER BY vc.sort_order ASC, vc.id ASC'
            );
            foreach ($fStmt->fetchAll() as $vc) {
                $fleet[] = [
                    'id' => (int) $vc['id'],
                    'slug' => (string) $vc['slug'],
                    'name' => (string) $vc['name'],
                    'max_passengers' => (int) $vc['max_passengers'],
                    'max_suitcases' => (int) $vc['max_suitcases'],
                    'max_hand_luggage' => (int) $vc['max_hand_luggage'],
                    'ideal_for' => $vc['ideal_for'] !== null ? (string) $vc['ideal_for'] : null,
                    'description' => $vc['description'] !== null ? (string) $vc['description'] : null,
                    'example_models' => $vc['example_models'] !== null ? (string) $vc['example_models'] : null,
                    'image_path' => $vc['image_path'] !== null ? (string) $vc['image_path'] : null,
                    'image_webp_path' => $vc['image_webp_path'] !== null ? (string) $vc['image_webp_path'] : null,
                    'image_alt' => $vc['image_alt'] !== null ? (string) $vc['image_alt'] : null,
                ];
            }
        } catch (\Throwable) {
            // Gracefully return empty fleet list if unavailable
        }

        Response::ok([
            'settings' => $settings,
            'menus' => $menus,
            'fleet_categories' => $fleet,
        ]);
    }

    public function submitBooking(): never
    {
        $body = Response::readJsonBody();

        // Honeypot spam protection — reject silently with generic message
        if (isset($body['website']) && is_string($body['website']) && trim($body['website']) !== '') {
            Response::error('submission_rejected', 'Submission could not be verified.', 400);
        }

        $ip = RateLimiter::clientIp();
        $this->rateLimiter->enforce(
            "public_booking:{$ip}",
            (int) $this->config->get('rate_limit.public_booking_max', 8),
            (int) $this->config->get('rate_limit.public_booking_window_seconds', 600)
        );

        $v = new Validator();
        $pickupLocation = $v->string($body['pickupLocation'] ?? '', 'pickupLocation', 'Pickup location', 3, 255);
        $destination = $v->string($body['destination'] ?? '', 'destination', 'Destination', 3, 255);
        $journeyType = $v->enum($body['journeyType'] ?? 'one-way', 'journeyType', 'journey type', ['one-way', 'return']);
        $pickupDate = $v->date($body['pickupDate'] ?? '', 'pickupDate', 'Pickup date', true, true, 'Europe/London');
        $pickupTime = $v->time($body['pickupTime'] ?? '', 'pickupTime', 'Pickup time', true);
        $v->dateTimeNotPast($pickupDate, $pickupTime, 'pickupDate', 'pickupTime', 'Pickup', 'Europe/London');

        $returnDate = $v->date($body['returnDate'] ?? '', 'returnDate', 'Return date', $journeyType === 'return', true, 'Europe/London');
        $returnTime = $v->time($body['returnTime'] ?? '', 'returnTime', 'Return time', $journeyType === 'return');
        if ($journeyType === 'return') {
            $v->dateTimeNotPast($returnDate, $returnTime, 'returnDate', 'returnTime', 'Return', 'Europe/London');
        }

        $passengers = $v->intRange($body['passengers'] ?? 1, 'passengers', 'Passengers', 1, 8);
        $suitcases = $v->intRange($body['suitcases'] ?? 0, 'suitcases', 'Suitcases', 0, 16);
        $handLuggage = $v->intRange($body['handLuggage'] ?? 0, 'handLuggage', 'Hand luggage', 0, 16);
        $vehiclePref = $v->enum($body['vehiclePreference'] ?? 'recommend', 'vehiclePreference', 'vehicle preference', self::ALLOWED_VEHICLE_PREFS);
        $flightNumber = $v->string($body['flightNumber'] ?? '', 'flightNumber', 'Flight number', 1, 40, false);
        $customerName = $v->string($body['customerName'] ?? '', 'customerName', 'Full name', 2, 120);
        $email = $v->email($body['email'] ?? '', 'email');
        $phone = $v->phone($body['phone'] ?? '', 'phone');
        $notes = $v->string($body['additionalRequirements'] ?? '', 'additionalRequirements', 'Additional notes', 1, 2000, false);
        $sourcePath = $v->string($body['sourcePath'] ?? '', 'sourcePath', 'Source path', 1, 255, false);
        if ($sourcePath !== '' && (!str_starts_with($sourcePath, '/') || str_starts_with($sourcePath, '//') || str_contains($sourcePath, '\\') || preg_match('/[\x00-\x1F\x7F]/', $sourcePath) === 1)) {
            $sourcePath = '';
        }

        if ($journeyType === 'return' && $pickupDate !== '' && $returnDate !== '') {
            if ($returnDate < $pickupDate) {
                $v->addError('returnDate', 'Return date cannot be before pickup date.');
            } elseif ($returnDate === $pickupDate && $pickupTime !== '' && $returnTime !== '' && $returnTime <= $pickupTime) {
                $v->addError('returnTime', 'Return time must be later than pickup time on the same day.');
            }
        }

        // Verify selected vehicle category capacity against MySQL vehicle_categories table
        // with static fallback limits in case category seed rows are missing
        $vcatId = null;
        if ($vehiclePref !== 'recommend' && $passengers > 0) {
            $fallbackMaxPax = [
                'saloon' => 4,
                'executive' => 4,
                'estate' => 4,
                'mpv-6' => 6,
                'mpv-7' => 7,
                'mpv-8' => 8,
            ];
            $fallbackNames = [
                'saloon' => 'Saloon',
                'executive' => 'Executive',
                'estate' => 'Estate',
                'mpv-6' => 'MPV 6',
                'mpv-7' => 'MPV 7 Seater',
                'mpv-8' => '8 Seater Minibus',
            ];
            $vcStmt = $this->pdo->prepare(
                'SELECT id, name, max_passengers FROM vehicle_categories WHERE slug = :slug AND is_active = 1 LIMIT 1'
            );
            $vcStmt->execute(['slug' => $vehiclePref]);
            $vcRow = $vcStmt->fetch();
            if ($vcRow) {
                $vcatId = (int) $vcRow['id'];
                $maxPax = (int) $vcRow['max_passengers'];
                $catName = (string) $vcRow['name'];
            } else {
                $maxPax = $fallbackMaxPax[$vehiclePref] ?? 8;
                $catName = $fallbackNames[$vehiclePref] ?? $vehiclePref;
            }
            if ($passengers > $maxPax) {
                $v->addError(
                    'vehiclePreference',
                    sprintf('%s accommodates up to %d passengers. Select a larger vehicle or "Recommend for my group".', $catName, $maxPax)
                );
            }
        }

        if ($v->fails()) {
            Response::error('validation_error', 'Please review the highlighted booking fields.', 422, $v->errors());
        }

        $this->pdo->beginTransaction();
        try {
            // Link existing customer by email WITHOUT overwriting master full_name or phone.
            // Submitted contact details are preserved as snapshots on the bookings row so staff can review safely.
            $findCust = $this->pdo->prepare('SELECT id FROM customers WHERE email = :email LIMIT 1');
            $findCust->execute(['email' => $email]);
            $custRow = $findCust->fetch();

            if ($custRow) {
                $customerId = (int) $custRow['id'];
            } else {
                $insCust = $this->pdo->prepare(
                    'INSERT INTO customers (full_name, email, phone) VALUES (:name, :email, :phone)'
                );
                $insCust->execute(['name' => $customerName, 'email' => $email, 'phone' => $phone]);
                $customerId = (int) $this->pdo->lastInsertId();
            }

            $reference = $this->generateUniqueReference('bookings', 'GCU');

            // Note: pickup_date/pickup_time/return_date/return_time and journeys.scheduled_at store UK local time (GMT/BST)
            // as entered by the customer. System columns (created_at/updated_at) are stored in UTC.
            $insBooking = $this->pdo->prepare(
                'INSERT INTO bookings (
                    reference, customer_id,
                    customer_name_snapshot, customer_email_snapshot, customer_phone_snapshot,
                    pickup_location, destination, journey_type,
                    pickup_date, pickup_time, return_date, return_time,
                    passengers, suitcases, hand_luggage, vehicle_preference, vehicle_category_id,
                    flight_number, customer_notes, source_path, status
                ) VALUES (
                    :reference, :customer_id,
                    :snap_name, :snap_email, :snap_phone,
                    :pickup_location, :destination, :journey_type,
                    :pickup_date, :pickup_time, :return_date, :return_time,
                    :passengers, :suitcases, :hand_luggage, :vehicle_preference, :vehicle_category_id,
                    :flight_number, :customer_notes, :source_path, :status
                )'
            );
            $insBooking->execute([
                'reference' => $reference,
                'customer_id' => $customerId,
                'snap_name' => $customerName,
                'snap_email' => $email,
                'snap_phone' => $phone,
                'pickup_location' => $pickupLocation,
                'destination' => $destination,
                'journey_type' => $journeyType,
                'pickup_date' => $pickupDate,
                'pickup_time' => $pickupTime . ':00',
                'return_date' => $journeyType === 'return' ? $returnDate : null,
                'return_time' => $journeyType === 'return' ? $returnTime . ':00' : null,
                'passengers' => $passengers,
                'suitcases' => $suitcases,
                'hand_luggage' => $handLuggage,
                'vehicle_preference' => $vehiclePref,
                'vehicle_category_id' => $vcatId,
                'flight_number' => $flightNumber !== '' ? $flightNumber : null,
                'customer_notes' => $notes !== '' ? $notes : null,
                'source_path' => $sourcePath !== '' ? $sourcePath : null,
                'status' => 'enquiry_received',
            ]);
            $bookingId = (int) $this->pdo->lastInsertId();

            // Create initial unallocated journey leg(s)
            $insJourney = $this->pdo->prepare(
                'INSERT INTO journeys (booking_id, leg_type, scheduled_at, status)
                 VALUES (:bid, :leg, :sched, :status)'
            );
            $insJourney->execute([
                'bid' => $bookingId,
                'leg' => 'outbound',
                'sched' => "{$pickupDate} {$pickupTime}:00",
                'status' => 'unallocated',
            ]);
            if ($journeyType === 'return') {
                $insJourney->execute([
                    'bid' => $bookingId,
                    'leg' => 'return',
                    'sched' => "{$returnDate} {$returnTime}:00",
                    'status' => 'unallocated',
                ]);
            }

            $hist = $this->pdo->prepare(
                'INSERT INTO booking_status_history (booking_id, from_status, to_status, note)
                 VALUES (:bid, NULL, :to_status, :note)'
            );
            $hist->execute([
                'bid' => $bookingId,
                'to_status' => 'enquiry_received',
                'note' => 'Website enquiry submitted. Awaiting manual written quotation.',
            ]);

            $this->pdo->commit();

            $this->audit->log(null, 'booking.enquiry_received', 'booking', (string) $bookingId, null, [
                'reference' => $reference,
                'journey_type' => $journeyType,
                'vehicle_preference' => $vehiclePref,
            ]);

            Response::ok([
                'reference' => $reference,
                'status' => 'enquiry_received',
                'message' => 'Your enquiry has been received and saved. This is not a confirmed booking — our team will review fleet availability and follow up with a written quotation.',
            ], 201);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('Public booking submission failed', $e);
            Response::error('server_error', 'We could not save your enquiry right now. Please try again shortly.', 500);
        }
    }

    public function submitContact(): never
    {
        $body = Response::readJsonBody();
        if (isset($body['website']) && is_string($body['website']) && trim($body['website']) !== '') {
            Response::error('submission_rejected', 'Submission could not be verified.', 400);
        }

        $ip = RateLimiter::clientIp();
        $this->rateLimiter->enforce(
            "public_contact:{$ip}",
            (int) $this->config->get('rate_limit.public_contact_max', 6),
            (int) $this->config->get('rate_limit.public_contact_window_seconds', 600)
        );

        $v = new Validator();
        $enquiryType = $v->enum($body['enquiryType'] ?? 'general', 'enquiryType', 'enquiry type', ['general', 'corporate', 'feedback']);
        $name = $v->string($body['name'] ?? '', 'name', 'Full name', 2, 120);
        $email = $v->email($body['email'] ?? '', 'email');
        $phone = $v->phone($body['phone'] ?? '', 'phone', 'Phone number', false);
        $organisation = $v->string($body['organisation'] ?? '', 'organisation', 'Organisation', 1, 150, false);
        $message = $v->string($body['message'] ?? '', 'message', 'Message', 10, 3000);

        if ($v->fails()) {
            Response::error('validation_error', 'Please review the highlighted fields.', 422, $v->errors());
        }

        try {
            $reference = $this->generateUniqueReference('contact_enquiries', 'MSG');
            $stmt = $this->pdo->prepare(
                'INSERT INTO contact_enquiries (reference, enquiry_type, name, email, phone, organisation, message, status)
                 VALUES (:ref, :type, :name, :email, :phone, :org, :msg, :status)'
            );
            $stmt->execute([
                'ref' => $reference,
                'type' => $enquiryType,
                'name' => $name,
                'email' => $email,
                'phone' => $phone !== '' ? $phone : null,
                'org' => $organisation !== '' ? $organisation : null,
                'msg' => $message,
                'status' => 'new',
            ]);

            $this->audit->log(null, 'contact.enquiry_received', 'contact_enquiry', (string) $this->pdo->lastInsertId(), null, [
                'reference' => $reference,
                'enquiry_type' => $enquiryType,
            ]);

            Response::ok([
                'reference' => $reference,
                'message' => 'Your message has been saved and our team will respond directly.',
            ], 201);
        } catch (\Throwable $e) {
            $this->config->logError('Public contact submission failed', $e);
            Response::error('server_error', 'We could not save your message right now. Please try again shortly.', 500);
        }
    }

    private function generateUniqueReference(string $table, string $prefix): string
    {
        $datePart = gmdate('ymd');
        $allowedTables = ['bookings', 'contact_enquiries'];
        if (!in_array($table, $allowedTables, true)) {
            throw new \InvalidArgumentException('Unsupported table for reference generation.');
        }
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        for ($attempt = 0; $attempt < 6; $attempt++) {
            $suffix = '';
            for ($i = 0; $i < 4; $i++) {
                $suffix .= $alphabet[random_int(0, strlen($alphabet) - 1)];
            }
            $candidate = "{$prefix}-{$datePart}-{$suffix}";
            $check = $this->pdo->prepare("SELECT 1 FROM {$table} WHERE reference = :ref LIMIT 1");
            $check->execute(['ref' => $candidate]);
            if (!$check->fetchColumn()) {
                return $candidate;
            }
        }
        return sprintf('%s-%s-%s', $prefix, $datePart, strtoupper(bin2hex(random_bytes(3))));
    }
}

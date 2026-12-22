<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\BlockSanitizer;
use GoCab\Core\CacheManager;
use GoCab\Core\Response;
use PDO;

/**
 * GO CAB UK — Global Site Settings Controller (Phase 5C/5F)
 *
 * Strictly allowlists editable website settings keys so database credentials,
 * SMTP passwords, or internal secrets can never be exposed or overwritten.
 */
final class CmsSettingsController
{
    /** @var list<string> */
    private const ALLOWED_KEYS = [
        'brand',
        'contact',
        'announcement',
        'seo_defaults',
        'global_ctas',
        'sitemap_config',
        'footer_copy',
    ];

    public function __construct(
        private readonly PDO $pdo,
        private readonly Auth $auth,
        private readonly AuditLogger $audit,
        private readonly CacheManager $cache
    ) {
    }

    public function index(): never
    {
        $this->auth->requirePermission('settings.manage');

        $placeholders = implode(',', array_fill(0, count(self::ALLOWED_KEYS), '?'));
        $stmt = $this->pdo->prepare(
            "SELECT setting_key, setting_value_json, is_public, updated_at
             FROM site_settings
             WHERE setting_key IN ({$placeholders})
             ORDER BY setting_key ASC"
        );
        $stmt->execute(self::ALLOWED_KEYS);

        $settings = [];
        foreach ($stmt->fetchAll() as $row) {
            $key = (string) $row['setting_key'];
            $decoded = json_decode((string) $row['setting_value_json'], true);
            $settings[$key] = [
                'key' => $key,
                'value' => is_array($decoded) ? $decoded : [],
                'is_public' => (int) $row['is_public'] === 1,
                'updated_at' => (string) $row['updated_at'],
            ];
        }

        // Ensure every allowlisted key appears in response with safe empty defaults
        foreach (self::ALLOWED_KEYS as $key) {
            if (!isset($settings[$key])) {
                $settings[$key] = [
                    'key' => $key,
                    'value' => [],
                    'is_public' => $key !== 'sitemap_config',
                    'updated_at' => null,
                ];
            }
        }

        Response::ok(['settings' => $settings]);
    }

    /**
     * @param array<string, string> $params
     */
    public function update(array $params): never
    {
        $user = $this->auth->requirePermission('settings.manage');
        $key = trim((string) ($params['key'] ?? ''));

        if (!in_array($key, self::ALLOWED_KEYS, true)) {
            Response::error('invalid_setting', 'This setting key cannot be modified via the CMS.', 404);
        }

        $body = Response::readJsonBody();
        $rawValue = $body['value'] ?? null;
        if (!is_array($rawValue)) {
            Response::error('validation_error', 'value must be a JSON object.', 422);
        }

        $sanitized = $this->sanitizeSetting($key, $rawValue);
        $isPublic = $key === 'sitemap_config' ? 0 : 1;

        $json = json_encode($sanitized, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        if ($json === false) {
            Response::error('validation_error', 'Could not encode setting value.', 422);
        }

        $prevStmt = $this->pdo->prepare('SELECT setting_value_json FROM site_settings WHERE setting_key = :k LIMIT 1');
        $prevStmt->execute(['k' => $key]);
        $prevVal = $prevStmt->fetchColumn();

        $stmt = $this->pdo->prepare(
            'INSERT INTO site_settings (setting_key, setting_value_json, is_public, updated_by)
             VALUES (:k, :v, :pub, :uid)
             ON DUPLICATE KEY UPDATE
                setting_value_json = VALUES(setting_value_json),
                is_public = VALUES(is_public),
                updated_by = VALUES(updated_by)'
        );
        $stmt->execute([
            'k' => $key,
            'v' => $json,
            'pub' => $isPublic,
            'uid' => (int) $user['id'],
        ]);

        $this->cache->invalidateFragment('site_chrome');
        $this->cache->invalidateAllPages();

        $this->audit->log(
            (int) $user['id'],
            'settings.updated',
            'site_setting',
            $key,
            is_string($prevVal) ? json_decode($prevVal, true) : null,
            $sanitized
        );

        Response::ok([
            'key' => $key,
            'value' => $sanitized,
            'is_public' => $isPublic === 1,
            'message' => 'Setting saved.',
        ]);
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    private function sanitizeSetting(string $key, array $input): array
    {
        $str = static fn (mixed $v, int $max = 300): string => mb_substr(trim((string) $v), 0, $max, 'UTF-8');
        $url = static function (mixed $v, bool $allowContact = false): string {
            $s = BlockSanitizer::sanitizeUrl(trim((string) $v), $allowContact, true);
            return $s;
        };

        return match ($key) {
            'brand' => [
                'name' => $str($input['name'] ?? 'GO CAB UK', 100),
                'tagline' => $str($input['tagline'] ?? 'Affordable Rides. Across the UK.', 160),
                'logo_url' => $url($input['logo_url'] ?? ''),
                'favicon_url' => $url($input['favicon_url'] ?? ''),
                'primary_color' => preg_match('/^#[0-9a-fA-F]{6}$/', (string) ($input['primary_color'] ?? '')) ? strtoupper((string) $input['primary_color']) : '#10243A',
                'accent_color' => preg_match('/^#[0-9a-fA-F]{6}$/', (string) ($input['accent_color'] ?? '')) ? strtoupper((string) $input['accent_color']) : '#16A58A',
            ],
            'contact' => [
                'booking_email' => filter_var(trim((string) ($input['booking_email'] ?? '')), FILTER_VALIDATE_EMAIL)
                    ? trim((string) $input['booking_email'])
                    : '',
                'support_email' => filter_var(trim((string) ($input['support_email'] ?? '')), FILTER_VALIDATE_EMAIL)
                    ? trim((string) $input['support_email'])
                    : '',
                'phone' => $str($input['phone'] ?? '', 40),
                'whatsapp' => $str($input['whatsapp'] ?? '', 40),
                'service_hours' => $str($input['service_hours'] ?? '', 120),
                'social_facebook' => $url($input['social_facebook'] ?? ''),
                'social_instagram' => $url($input['social_instagram'] ?? ''),
                'social_x' => $url($input['social_x'] ?? ''),
                'social_linkedin' => $url($input['social_linkedin'] ?? ''),
            ],
            'announcement' => [
                'enabled' => !empty($input['enabled']),
                'message' => $str($input['message'] ?? '', 260),
                'link_url' => $url($input['link_url'] ?? '', false),
                'link_label' => $str($input['link_label'] ?? '', 60),
            ],
            'seo_defaults' => [
                'title_suffix' => $str($input['title_suffix'] ?? ' | GO CAB UK', 60),
                'default_meta_description' => $str($input['default_meta_description'] ?? '', 300),
                'default_og_image_url' => $url($input['default_og_image_url'] ?? ''),
                'default_og_image_alt' => $str($input['default_og_image_alt'] ?? '', 200),
                'default_robots_index' => (($input['default_robots_index'] ?? 'index') === 'noindex') ? 'noindex' : 'index',
                'default_robots_follow' => (($input['default_robots_follow'] ?? 'follow') === 'nofollow') ? 'nofollow' : 'follow',
            ],
            'global_ctas' => [
                'primary_label' => $str($input['primary_label'] ?? 'Book Now', 60),
                'primary_url' => $url($input['primary_url'] ?? '/book', true) ?: '/book',
                'secondary_label' => $str($input['secondary_label'] ?? 'Contact Us', 60),
                'secondary_url' => $url($input['secondary_url'] ?? '/contact-us', true) ?: '/contact-us',
                'quote_notice' => $str($input['quote_notice'] ?? '', 280),
            ],
            'sitemap_config' => [
                'include_new_cms_pages' => array_key_exists('include_new_cms_pages', $input) ? !empty($input['include_new_cms_pages']) : true,
                'default_changefreq' => in_array((string) ($input['default_changefreq'] ?? 'weekly'), ['daily', 'weekly', 'monthly', 'yearly'], true)
                    ? (string) $input['default_changefreq']
                    : 'weekly',
                'default_priority' => max(0.1, min(1.0, (float) ($input['default_priority'] ?? 0.7))),
            ],
            'footer_copy' => [
                'summary' => $str($input['summary'] ?? '', 400),
                'copyright_name' => $str($input['copyright_name'] ?? 'GO CAB UK', 100),
                'service_area_note' => $str($input['service_area_note'] ?? '', 250),
            ],
            default => [],
        };
    }
}

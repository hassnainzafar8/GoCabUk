<?php

declare(strict_types=1);

/**
 * GO CAB UK — Private Production Configuration Template
 *
 * DEPLOYMENT LOCATION (OUTSIDE public httpdocs/):
 *   /var/www/vhosts/gocabuk.co.uk/private/config.php
 *
 * PERMISSIONS: chmod 640 config.php (readable by the gocabuk.co.uk PHP-FPM user only)
 * VERIFY: Ensure Plesk PHP open_basedir allows reading {WEBSPACEROOT}/private/
 *
 * SECURITY:
 *   - Never commit a filled-in config.php to version control.
 *   - Never copy this file inside httpdocs/.
 *   - Never reuse UK Gatwick Taxi (UGT) database credentials or secrets.
 */

return [
    'app' => [
        'name' => 'GO CAB UK',
        'env' => 'production', // 'production' | 'staging'
        'url' => 'https://gocabuk.co.uk',
        'debug' => false, // MUST stay false in production
        // System timestamps are stored in UTC; journey pickup/scheduled times represent UK local time (Europe/London, GMT/BST).
        'timezone' => 'Europe/London',
        // Allowed exact origins for API requests (canonical non-www origin only; never use '*' with credentials)
        'allowed_origins' => [
            'https://gocabuk.co.uk',
        ],
        // Explicit host allow-list for absolute HTTP redirect targets in cms_redirects
        'allowed_redirect_hosts' => [
            'gocabuk.co.uk',
        ],
        // Generate a strong random 64-char hex secret: php -r "echo bin2hex(random_bytes(32));"
        'app_secret' => 'REPLACE_WITH_64_HEX_RANDOM_SECRET',
        // Absolute paths outside httpdocs/
        'log_dir' => dirname(__DIR__) . '/private/logs',
        'cache_dir' => dirname(__DIR__) . '/private/cache',
        'backup_dir' => dirname(__DIR__) . '/private/backups',
        'uploads_dir' => dirname(__DIR__) . '/httpdocs/uploads',
        'httpdocs_dir' => dirname(__DIR__) . '/httpdocs',
    ],

    'database' => [
        // Dedicated GO CAB UK database ONLY — do NOT share with UK Gatwick Taxi
        'host' => '127.0.0.1',
        'port' => 3306,
        'name' => 'gocabuk_platform',
        // Runtime least-privilege user (SELECT, INSERT, UPDATE, DELETE only)
        'user' => 'REPLACE_WITH_GOCABUK_DB_USER',
        'pass' => 'REPLACE_WITH_STRONG_DB_PASSWORD',
        'charset' => 'utf8mb4',
    ],

    'auth' => [
        'session_cookie_name' => 'gocabuk_session',
        'csrf_header_name' => 'X-CSRF-Token',
        // Cookie session lifetime (seconds) — 12 hours idle/rolling cap
        'session_ttl_seconds' => 43200,
        // Companion PWA Bearer token lifetime (seconds) — 7 days
        'api_token_ttl_seconds' => 604800,
        'cookie_secure' => true, // Requires HTTPS (already enabled on gocabuk.co.uk)
        'cookie_samesite' => 'Lax',
        'password_reset_ttl_seconds' => 1800, // 30 minutes (hard-capped at 30 minutes)
        'min_password_length' => 10,
    ],

    'rate_limit' => [
        'public_booking_max' => 8,
        'public_booking_window_seconds' => 600,
        'public_contact_max' => 6,
        'public_contact_window_seconds' => 600,
        'login_ip_max' => 10,
        'login_ip_window_seconds' => 900,
        'login_email_max' => 6,
        'login_email_window_seconds' => 900,
        'password_reset_max' => 4,
        'password_reset_email_max' => 3,
        'password_reset_confirm_max' => 10,
        'password_reset_window_seconds' => 900,
    ],

    'mail' => [
        // Outbound SMTP (e.g. Plesk mailbox, Google Workspace, Brevo, Mailgun) for password reset emails
        'enabled' => false,
        'host' => 'mail.gocabuk.co.uk',
        'port' => 587,
        'encryption' => 'tls', // 'tls' (587 STARTTLS) | 'ssl' (465 implicit TLS)
        'username' => '',
        'password' => '',
        'from_email' => 'bookings@gocabuk.co.uk',
        'from_name' => 'GO CAB UK',
        'notify_admin_email' => 'bookings@gocabuk.co.uk',
    ],

    'uploads' => [
        'max_bytes' => 5 * 1024 * 1024, // 5 MB
        'allowed_mime_types' => [
            'image/jpeg',
            'image/png',
            'image/webp',
            'application/pdf',
        ],
    ],

    'cms' => [
        // Kept false during Phase 5B; enabled deliberately in Phase 5C after renderer verification
        'page_cache_enabled' => false,
        'page_cache_max_age_seconds' => 300,
        'fragment_cache_max_age_seconds' => 600,
        'sitemap_auto_rebuild' => false,
        // Expiring, revocable preview token bounds (UTC)
        'preview_token_default_ttl_seconds' => 3600, // 1 hour
        'preview_token_max_ttl_seconds' => 259200,   // 72 hours
        // Revision retention policy per page
        'revision_retention_per_page' => 30,
        // Bundled read-only static image directory preserved from Vite build
        'bundled_static_image_prefix' => '/src/assets/images/',
        // Default image optimisation settings for Phase 5D (requires GD or Imagick WebP support on Plesk)
        'webp_quality' => 82,
        'responsive_widths' => [480, 720, 1200],
    ],
];

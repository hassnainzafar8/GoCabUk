-- =============================================================================
-- GO CAB UK — Complete Business Platform
-- Migration 001: Initial MySQL Schema
-- =============================================================================
-- Engine: InnoDB | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- Compatible with: MySQL 8.0+ and MariaDB 10.6+
--
-- IMPORTANT:
--   - Run ONLY against the dedicated GO CAB UK database (e.g. gocabuk_platform).
--   - Never run against UK Gatwick Taxi (UGT) or any other site database.
--   - Non-destructive: uses CREATE TABLE IF NOT EXISTS; does not DROP tables.
--   - Run with a migration/admin DB user; switch runtime config.php to a
--     least-privilege user (SELECT, INSERT, UPDATE, DELETE only).
--
-- TIMEZONE SEMANTICS (DO NOT MIX):
--   - System timestamps (`created_at`, `updated_at`, `expires_at`, `revoked_at`,
--     `last_used_at`, `publish_at`, `sent_at`, `paid_at`, `issued_at`) are UTC.
--   - Journey scheduling fields (`bookings.pickup_date`, `bookings.pickup_time`,
--     `bookings.return_date`, `bookings.return_time`, `journeys.scheduled_at`)
--     represent UK local time (`Europe/London`, GMT in winter / BST in summer).
--   - Future booking, driver, and finance modules must convert explicitly when
--     comparing UK local pickup times against UTC system timestamps.
-- =============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- -----------------------------------------------------------------------------
-- 1. AUTHENTICATION, ROLES, PERMISSIONS & SECURITY
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS roles (
    id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
    slug VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255) DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_roles_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS permissions (
    id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
    slug VARCHAR(100) NOT NULL,
    module_group VARCHAR(50) NOT NULL,
    description VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_permissions_slug (slug),
    KEY idx_permissions_group (module_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id SMALLINT UNSIGNED NOT NULL,
    permission_id SMALLINT UNSIGNED NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE,
    CONSTRAINT fk_rp_perm FOREIGN KEY (permission_id) REFERENCES permissions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(191) NOT NULL,
    phone VARCHAR(40) DEFAULT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    last_login_at DATETIME DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    KEY idx_users_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT UNSIGNED NOT NULL,
    role_id SMALLINT UNSIGNED NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_sessions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    auth_type ENUM('cookie', 'bearer') NOT NULL DEFAULT 'cookie',
    token_hash CHAR(64) NOT NULL,
    csrf_token CHAR(64) DEFAULT NULL,
    device_label VARCHAR(120) DEFAULT NULL,
    ip_hash CHAR(64) DEFAULT NULL,
    expires_at DATETIME NOT NULL,
    last_used_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at DATETIME DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_sessions_token_hash (token_hash),
    KEY idx_sessions_user (user_id),
    KEY idx_sessions_expires (expires_at),
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS password_resets (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_pwreset_token (token_hash),
    KEY idx_pwreset_user (user_id),
    CONSTRAINT fk_pwreset_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED DEFAULT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(80) DEFAULT NULL,
    entity_id VARCHAR(80) DEFAULT NULL,
    before_json JSON DEFAULT NULL,
    after_json JSON DEFAULT NULL,
    ip_address VARCHAR(45) DEFAULT NULL,
    user_agent VARCHAR(255) DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_audit_user (user_id),
    KEY idx_audit_action (action),
    KEY idx_audit_entity (entity_type, entity_id),
    KEY idx_audit_created (created_at),
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rate_limits (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    bucket_key CHAR(64) NOT NULL,
    hits INT UNSIGNED NOT NULL DEFAULT 1,
    window_starts_at DATETIME NOT NULL,
    expires_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_ratelimit_bucket (bucket_key),
    KEY idx_ratelimit_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. MEDIA, CMS PAGES, SEO, REDIRECTS, NAVIGATION & GLOBAL SETTINGS
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS media_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    filename VARCHAR(191) NOT NULL,
    storage_path VARCHAR(255) NOT NULL,
    webp_path VARCHAR(255) DEFAULT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size INT UNSIGNED NOT NULL,
    width INT UNSIGNED DEFAULT NULL,
    height INT UNSIGNED DEFAULT NULL,
    alt_text VARCHAR(255) NOT NULL DEFAULT '',
    title VARCHAR(191) DEFAULT NULL,
    folder VARCHAR(100) NOT NULL DEFAULT 'general',
    uploaded_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_media_storage_path (storage_path),
    KEY idx_media_folder (folder),
    CONSTRAINT fk_media_user FOREIGN KEY (uploaded_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_pages (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    parent_id BIGINT UNSIGNED DEFAULT NULL,
    slug VARCHAR(191) NOT NULL,
    path VARCHAR(255) NOT NULL,
    page_type ENUM('static_override', 'cms_page', 'policy', 'landing') NOT NULL DEFAULT 'cms_page',
    title VARCHAR(191) NOT NULL,
    h1 VARCHAR(191) NOT NULL,
    excerpt TEXT DEFAULT NULL,
    blocks_json JSON NOT NULL,
    template VARCHAR(60) NOT NULL DEFAULT 'default',
    status ENUM('draft', 'scheduled', 'published', 'unpublished') NOT NULL DEFAULT 'draft',
    publish_at DATETIME DEFAULT NULL,
    is_locked_system_route TINYINT(1) NOT NULL DEFAULT 0,
    preview_token_hash CHAR(64) DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    updated_by BIGINT UNSIGNED DEFAULT NULL,
    published_at DATETIME DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_cms_pages_path (path),
    KEY idx_cms_pages_status_pub (status, publish_at),
    KEY idx_cms_pages_parent (parent_id),
    CONSTRAINT fk_pages_parent FOREIGN KEY (parent_id) REFERENCES cms_pages (id) ON DELETE SET NULL,
    CONSTRAINT fk_pages_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT fk_pages_updated_by FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_page_revisions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    page_id BIGINT UNSIGNED NOT NULL,
    version_number INT UNSIGNED NOT NULL,
    title VARCHAR(191) NOT NULL,
    h1 VARCHAR(191) NOT NULL,
    blocks_json JSON NOT NULL,
    seo_snapshot_json JSON DEFAULT NULL,
    change_note VARCHAR(255) DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_page_version (page_id, version_number),
    CONSTRAINT fk_rev_page FOREIGN KEY (page_id) REFERENCES cms_pages (id) ON DELETE CASCADE,
    CONSTRAINT fk_rev_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_seo_meta (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    page_id BIGINT UNSIGNED NOT NULL,
    seo_title VARCHAR(191) NOT NULL,
    meta_description VARCHAR(320) NOT NULL,
    focus_keyphrase VARCHAR(120) DEFAULT NULL,
    canonical_url VARCHAR(255) NOT NULL,
    robots_index ENUM('index', 'noindex') NOT NULL DEFAULT 'index',
    robots_follow ENUM('follow', 'nofollow') NOT NULL DEFAULT 'follow',
    og_title VARCHAR(191) DEFAULT NULL,
    og_description VARCHAR(320) DEFAULT NULL,
    og_image_id BIGINT UNSIGNED DEFAULT NULL,
    og_image_url VARCHAR(255) DEFAULT NULL,
    schema_json JSON DEFAULT NULL,
    breadcrumb_label VARCHAR(120) DEFAULT NULL,
    internal_links_json JSON DEFAULT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_seo_page (page_id),
    CONSTRAINT fk_seo_page FOREIGN KEY (page_id) REFERENCES cms_pages (id) ON DELETE CASCADE,
    CONSTRAINT fk_seo_og_img FOREIGN KEY (og_image_id) REFERENCES media_items (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_redirects (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    source_path VARCHAR(255) NOT NULL,
    target_url VARCHAR(500) NOT NULL,
    status_code SMALLINT UNSIGNED NOT NULL DEFAULT 301,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    hit_count BIGINT UNSIGNED NOT NULL DEFAULT 0,
    note VARCHAR(255) DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_redirects_source (source_path),
    KEY idx_redirects_active (is_active),
    CONSTRAINT fk_redir_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS navigation_menus (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    location ENUM('header', 'footer_nav', 'footer_airports', 'footer_legal') NOT NULL,
    label VARCHAR(120) NOT NULL,
    url VARCHAR(255) NOT NULL,
    page_id BIGINT UNSIGNED DEFAULT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    open_new_tab TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_nav_loc_order (location, is_active, sort_order),
    CONSTRAINT fk_nav_page FOREIGN KEY (page_id) REFERENCES cms_pages (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_settings (
    setting_key VARCHAR(100) NOT NULL,
    setting_value_json JSON NOT NULL,
    is_public TINYINT(1) NOT NULL DEFAULT 0,
    updated_by BIGINT UNSIGNED DEFAULT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (setting_key),
    KEY idx_settings_public (is_public),
    CONSTRAINT fk_settings_user FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. FLEET CATEGORIES, VEHICLES & DRIVERS (OWN FLEET — NO THIRD-PARTY BROKERAGE)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS vehicle_categories (
    id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
    slug VARCHAR(40) NOT NULL,
    name VARCHAR(80) NOT NULL,
    max_passengers TINYINT UNSIGNED NOT NULL,
    max_suitcases TINYINT UNSIGNED NOT NULL,
    max_hand_luggage TINYINT UNSIGNED NOT NULL,
    ideal_for VARCHAR(255) DEFAULT NULL,
    description TEXT DEFAULT NULL,
    example_models VARCHAR(255) DEFAULT NULL,
    image_media_id BIGINT UNSIGNED DEFAULT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    UNIQUE KEY uq_vcat_slug (slug),
    CONSTRAINT fk_vcat_img FOREIGN KEY (image_media_id) REFERENCES media_items (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS vehicles (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    category_id SMALLINT UNSIGNED NOT NULL,
    label VARCHAR(120) NOT NULL,
    registration VARCHAR(32) DEFAULT NULL,
    make VARCHAR(80) DEFAULT NULL,
    model VARCHAR(80) DEFAULT NULL,
    colour VARCHAR(40) DEFAULT NULL,
    year SMALLINT UNSIGNED DEFAULT NULL,
    seat_capacity TINYINT UNSIGNED DEFAULT NULL,
    luggage_capacity TINYINT UNSIGNED DEFAULT NULL,
    status ENUM('active', 'maintenance', 'inactive') NOT NULL DEFAULT 'active',
    image_media_id BIGINT UNSIGNED DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_vehicles_reg (registration),
    KEY idx_vehicles_status (status),
    KEY idx_vehicles_cat (category_id),
    CONSTRAINT fk_veh_cat FOREIGN KEY (category_id) REFERENCES vehicle_categories (id),
    CONSTRAINT fk_veh_img FOREIGN KEY (image_media_id) REFERENCES media_items (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS vehicle_maintenance (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    vehicle_id BIGINT UNSIGNED NOT NULL,
    entry_type ENUM('service', 'mot', 'repair', 'inspection', 'other') NOT NULL,
    entry_date DATE NOT NULL,
    next_due_date DATE DEFAULT NULL,
    cost_amount DECIMAL(10,2) DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    recorded_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_vmaint_veh_date (vehicle_id, entry_date),
    CONSTRAINT fk_vmaint_veh FOREIGN KEY (vehicle_id) REFERENCES vehicles (id) ON DELETE CASCADE,
    CONSTRAINT fk_vmaint_user FOREIGN KEY (recorded_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS drivers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED DEFAULT NULL,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    email VARCHAR(191) DEFAULT NULL,
    licence_number VARCHAR(80) DEFAULT NULL,
    licence_expiry DATE DEFAULT NULL,
    badge_expiry DATE DEFAULT NULL,
    default_vehicle_id BIGINT UNSIGNED DEFAULT NULL,
    status ENUM('active', 'off_duty', 'inactive') NOT NULL DEFAULT 'active',
    notes TEXT DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_drivers_user (user_id),
    KEY idx_drivers_status (status),
    CONSTRAINT fk_drv_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT fk_drv_vehicle FOREIGN KEY (default_vehicle_id) REFERENCES vehicles (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. CUSTOMERS, BOOKINGS, QUOTES, COMMUNICATIONS & CONTACT ENQUIRIES
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS customers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(191) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    company_name VARCHAR(150) DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_customers_email (email),
    KEY idx_customers_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    reference VARCHAR(32) NOT NULL,
    customer_id BIGINT UNSIGNED NOT NULL,
    customer_name_snapshot VARCHAR(120) DEFAULT NULL,
    customer_email_snapshot VARCHAR(191) DEFAULT NULL,
    customer_phone_snapshot VARCHAR(40) DEFAULT NULL,
    pickup_location VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    journey_type ENUM('one-way', 'return') NOT NULL DEFAULT 'one-way',
    pickup_date DATE NOT NULL,
    pickup_time TIME NOT NULL,
    return_date DATE DEFAULT NULL,
    return_time TIME DEFAULT NULL,
    passengers TINYINT UNSIGNED NOT NULL,
    suitcases TINYINT UNSIGNED NOT NULL DEFAULT 0,
    hand_luggage TINYINT UNSIGNED NOT NULL DEFAULT 0,
    vehicle_preference VARCHAR(40) NOT NULL DEFAULT 'recommend',
    vehicle_category_id SMALLINT UNSIGNED DEFAULT NULL,
    flight_number VARCHAR(40) DEFAULT NULL,
    customer_notes TEXT DEFAULT NULL,
    internal_notes TEXT DEFAULT NULL,
    source_path VARCHAR(255) DEFAULT NULL,
    status ENUM(
        'enquiry_received',
        'quote_prepared',
        'quote_sent',
        'customer_accepted',
        'quote_rejected',
        'booking_confirmed',
        'journey_allocated',
        'journey_completed',
        'cancelled'
    ) NOT NULL DEFAULT 'enquiry_received',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_bookings_reference (reference),
    KEY idx_bookings_status_date (status, pickup_date),
    KEY idx_bookings_customer (customer_id),
    KEY idx_bookings_pickup_date (pickup_date),
    CONSTRAINT fk_book_customer FOREIGN KEY (customer_id) REFERENCES customers (id),
    CONSTRAINT fk_book_vcat FOREIGN KEY (vehicle_category_id) REFERENCES vehicle_categories (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quotes (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_id BIGINT UNSIGNED NOT NULL,
    version_number INT UNSIGNED NOT NULL DEFAULT 1,
    fare_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    parking_fees DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    dropoff_fees DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    congestion_or_tolls DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    public_token_hash CHAR(64) DEFAULT NULL,
    terms_note TEXT DEFAULT NULL,
    valid_until DATETIME DEFAULT NULL,
    status ENUM('draft', 'sent', 'accepted', 'rejected', 'expired') NOT NULL DEFAULT 'draft',
    sent_at DATETIME DEFAULT NULL,
    responded_at DATETIME DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_quote_booking_ver (booking_id, version_number),
    UNIQUE KEY uq_quote_token (public_token_hash),
    KEY idx_quotes_status (status),
    CONSTRAINT fk_quote_booking FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE,
    CONSTRAINT fk_quote_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS booking_status_history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_id BIGINT UNSIGNED NOT NULL,
    from_status VARCHAR(40) DEFAULT NULL,
    to_status VARCHAR(40) NOT NULL,
    note VARCHAR(500) DEFAULT NULL,
    changed_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_bsh_booking (booking_id, created_at),
    CONSTRAINT fk_bsh_booking FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE,
    CONSTRAINT fk_bsh_user FOREIGN KEY (changed_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS customer_communications (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    customer_id BIGINT UNSIGNED NOT NULL,
    booking_id BIGINT UNSIGNED DEFAULT NULL,
    channel ENUM('call', 'email', 'whatsapp', 'note', 'system') NOT NULL,
    direction ENUM('inbound', 'outbound', 'internal') NOT NULL DEFAULT 'outbound',
    summary TEXT NOT NULL,
    sent_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_comms_customer (customer_id, created_at),
    KEY idx_comms_booking (booking_id, created_at),
    CONSTRAINT fk_comms_customer FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE,
    CONSTRAINT fk_comms_booking FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE SET NULL,
    CONSTRAINT fk_comms_user FOREIGN KEY (sent_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_enquiries (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    reference VARCHAR(32) NOT NULL,
    enquiry_type ENUM('general', 'corporate', 'feedback') NOT NULL DEFAULT 'general',
    name VARCHAR(120) NOT NULL,
    email VARCHAR(191) NOT NULL,
    phone VARCHAR(40) DEFAULT NULL,
    organisation VARCHAR(150) DEFAULT NULL,
    message TEXT NOT NULL,
    status ENUM('new', 'in_progress', 'resolved', 'spam') NOT NULL DEFAULT 'new',
    assigned_to BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_contact_ref (reference),
    KEY idx_contact_status (status, created_at),
    CONSTRAINT fk_contact_user FOREIGN KEY (assigned_to) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. JOURNEYS (OUTBOUND / RETURN LEGS), DRIVER ACKNOWLEDGEMENTS & EVENTS
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS journeys (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_id BIGINT UNSIGNED NOT NULL,
    leg_type ENUM('outbound', 'return') NOT NULL DEFAULT 'outbound',
    driver_id BIGINT UNSIGNED DEFAULT NULL,
    vehicle_id BIGINT UNSIGNED DEFAULT NULL,
    scheduled_at DATETIME NOT NULL,
    status ENUM(
        'unallocated',
        'allocated',
        'acknowledged',
        'en_route',
        'arrived',
        'passenger_onboard',
        'completed',
        'cancelled',
        'no_show'
    ) NOT NULL DEFAULT 'unallocated',
    acknowledged_at DATETIME DEFAULT NULL,
    started_at DATETIME DEFAULT NULL,
    completed_at DATETIME DEFAULT NULL,
    driver_notes TEXT DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_journey_booking_leg (booking_id, leg_type),
    KEY idx_journeys_driver_sched (driver_id, scheduled_at),
    KEY idx_journeys_status_sched (status, scheduled_at),
    CONSTRAINT fk_jrn_booking FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE,
    CONSTRAINT fk_jrn_driver FOREIGN KEY (driver_id) REFERENCES drivers (id) ON DELETE SET NULL,
    CONSTRAINT fk_jrn_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS journey_events (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    journey_id BIGINT UNSIGNED NOT NULL,
    event_type VARCHAR(60) NOT NULL,
    note VARCHAR(500) DEFAULT NULL,
    actor_user_id BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_je_journey (journey_id, created_at),
    CONSTRAINT fk_je_journey FOREIGN KEY (journey_id) REFERENCES journeys (id) ON DELETE CASCADE,
    CONSTRAINT fk_je_user FOREIGN KEY (actor_user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. FINANCE LEDGER (SEPARATED REVENUE, PAYOUTS, EXPENSES & RECEIPTS)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS customer_payments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_id BIGINT UNSIGNED NOT NULL,
    quote_id BIGINT UNSIGNED DEFAULT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    method ENUM('cash', 'card', 'bank_transfer', 'payment_link', 'other') NOT NULL,
    payment_type ENUM('deposit', 'balance', 'full', 'refund') NOT NULL DEFAULT 'full',
    status ENUM('pending', 'received', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
    external_reference VARCHAR(120) DEFAULT NULL,
    paid_at DATETIME DEFAULT NULL,
    recorded_by BIGINT UNSIGNED DEFAULT NULL,
    notes VARCHAR(500) DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_cpay_booking (booking_id),
    KEY idx_cpay_status_paid (status, paid_at),
    CONSTRAINT fk_cpay_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
    CONSTRAINT fk_cpay_quote FOREIGN KEY (quote_id) REFERENCES quotes (id) ON DELETE SET NULL,
    CONSTRAINT fk_cpay_user FOREIGN KEY (recorded_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS driver_payouts (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    driver_id BIGINT UNSIGNED NOT NULL,
    journey_id BIGINT UNSIGNED NOT NULL,
    gross_fare DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    commission_deducted DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    other_deductions DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    reimbursed_fees DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    net_payout DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    status ENUM('pending', 'approved', 'paid', 'cancelled') NOT NULL DEFAULT 'pending',
    payment_method VARCHAR(60) DEFAULT NULL,
    paid_at DATETIME DEFAULT NULL,
    reference VARCHAR(120) DEFAULT NULL,
    notes VARCHAR(500) DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_driver_payouts_journey_driver (journey_id, driver_id),
    KEY idx_dp_driver_status (driver_id, status),
    KEY idx_dp_journey (journey_id),
    CONSTRAINT fk_dp_driver FOREIGN KEY (driver_id) REFERENCES drivers (id),
    CONSTRAINT fk_dp_journey FOREIGN KEY (journey_id) REFERENCES journeys (id),
    CONSTRAINT fk_dp_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS expenses (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    category ENUM('fuel', 'parking', 'tolls', 'maintenance', 'insurance', 'software', 'marketing', 'office', 'other') NOT NULL,
    vehicle_id BIGINT UNSIGNED DEFAULT NULL,
    journey_id BIGINT UNSIGNED DEFAULT NULL,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    incurred_date DATE NOT NULL,
    receipt_media_id BIGINT UNSIGNED DEFAULT NULL,
    recorded_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_exp_date_cat (incurred_date, category),
    KEY idx_exp_journey (journey_id),
    CONSTRAINT fk_exp_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles (id) ON DELETE SET NULL,
    CONSTRAINT fk_exp_journey FOREIGN KEY (journey_id) REFERENCES journeys (id) ON DELETE SET NULL,
    CONSTRAINT fk_exp_media FOREIGN KEY (receipt_media_id) REFERENCES media_items (id) ON DELETE SET NULL,
    CONSTRAINT fk_exp_user FOREIGN KEY (recorded_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS receipts (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    receipt_number VARCHAR(40) NOT NULL,
    booking_id BIGINT UNSIGNED NOT NULL,
    payment_id BIGINT UNSIGNED DEFAULT NULL,
    issued_to_name VARCHAR(120) NOT NULL,
    issued_to_email VARCHAR(191) DEFAULT NULL,
    snapshot_json JSON NOT NULL,
    issued_by BIGINT UNSIGNED DEFAULT NULL,
    issued_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_receipts_number (receipt_number),
    KEY idx_receipts_booking (booking_id),
    CONSTRAINT fk_rcpt_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
    CONSTRAINT fk_rcpt_payment FOREIGN KEY (payment_id) REFERENCES customer_payments (id) ON DELETE SET NULL,
    CONSTRAINT fk_rcpt_user FOREIGN KEY (issued_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. MODULAR INTEGRATIONS & BACKUP LOGS
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS modules (
    slug VARCHAR(60) NOT NULL,
    name VARCHAR(120) NOT NULL,
    category ENUM('core', 'operations', 'seo', 'communication', 'finance', 'security', 'analytics') NOT NULL,
    description VARCHAR(255) NOT NULL,
    is_enabled TINYINT(1) NOT NULL DEFAULT 1,
    requires_external_config TINYINT(1) NOT NULL DEFAULT 0,
    requires_paid_service TINYINT(1) NOT NULL DEFAULT 0,
    config_json JSON DEFAULT NULL,
    updated_by BIGINT UNSIGNED DEFAULT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (slug),
    CONSTRAINT fk_mod_user FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS backup_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    backup_type ENUM('manual', 'scheduled') NOT NULL,
    file_name VARCHAR(191) NOT NULL,
    file_size BIGINT UNSIGNED DEFAULT NULL,
    checksum_sha256 CHAR(64) DEFAULT NULL,
    status ENUM('completed', 'failed') NOT NULL,
    error_message VARCHAR(500) DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_backup_created (created_at),
    CONSTRAINT fk_backup_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

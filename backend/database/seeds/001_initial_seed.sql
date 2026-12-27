-- =============================================================================
-- GO CAB UK — Seed 001: Roles, Permissions, Vehicle Categories, Modules & Legacy Redirects
-- =============================================================================
-- ZERO fabricated customers, bookings, drivers, vehicles, or financial records.
-- Idempotent (safe to re-run): uses INSERT IGNORE / ON DUPLICATE KEY UPDATE.
-- Run ONLY against the dedicated GO CAB UK database.
-- =============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- -----------------------------------------------------------------------------
-- 1. ROLES
-- -----------------------------------------------------------------------------
INSERT INTO roles (slug, name, description) VALUES
    ('super_admin', 'Super Administrator', 'Full access to all platform settings, users, backups, CMS, operations, and finance.'),
    ('admin', 'Administrator', 'Manages CMS, SEO, bookings, fleet, drivers, customers, quotes, and reports.'),
    ('dispatcher', 'Dispatcher', 'Manages bookings, quotes, customers, drivers, vehicles, and journey allocations.'),
    ('accountant', 'Accountant', 'Manages customer payments, driver payouts, expenses, receipts, and financial reports.'),
    ('driver', 'Driver', 'Views and updates only their own allocated journeys and acknowledgements.')
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description);

-- -----------------------------------------------------------------------------
-- 2. PERMISSIONS
-- -----------------------------------------------------------------------------
INSERT INTO permissions (slug, module_group, description) VALUES
    ('cms.view', 'cms', 'View CMS pages and drafts'),
    ('cms.manage', 'cms', 'Create, edit, duplicate, restore CMS pages and menus'),
    ('cms.publish', 'cms', 'Publish, schedule, unpublish, and delete CMS pages'),
    ('media.manage', 'media', 'Upload, edit alt text, and delete media library items'),
    ('seo.view', 'seo', 'View SEO manager and audit warnings'),
    ('seo.manage', 'seo', 'Edit metadata, schema, redirects, sitemap, and robots.txt'),
    ('bookings.view', 'bookings', 'View bookings, quotes, and contact enquiries'),
    ('bookings.manage', 'bookings', 'Edit bookings, status updates, and internal notes'),
    ('bookings.delete', 'bookings', 'Delete booking records'),
    ('customers.view', 'customers', 'View customer records and communication logs'),
    ('customers.manage', 'customers', 'Create/update customers and communication entries'),
    ('quotes.manage', 'quotes', 'Create, edit, send, and update quotes'),
    ('fleet.view', 'fleet', 'View vehicle categories, vehicles, and maintenance'),
    ('fleet.manage', 'fleet', 'Create/update vehicles, categories, and maintenance records'),
    ('drivers.view', 'drivers', 'View driver records'),
    ('drivers.manage', 'drivers', 'Create/update drivers and link user accounts'),
    ('journeys.view_all', 'journeys', 'View all outbound and return journeys'),
    ('journeys.allocate', 'journeys', 'Allocate drivers and vehicles to journeys'),
    ('journeys.view_own', 'journeys', 'View only journeys allocated to own driver profile'),
    ('journeys.update_own', 'journeys', 'Acknowledge and update status of own allocated journeys'),
    ('finance.view', 'finance', 'View payments, payouts, expenses, and receipts'),
    ('finance.manage', 'finance', 'Record customer payments, driver payouts, expenses, and receipts'),
    ('reports.view', 'reports', 'View business and financial reports'),
    ('reports.export', 'reports', 'Export CSV and printable reports'),
    ('modules.view', 'system', 'View integration modules'),
    ('modules.manage', 'system', 'Enable/disable and configure integration modules'),
    ('settings.manage', 'system', 'Update global website and business settings'),
    ('users.manage', 'system', 'Create/update user accounts and assign roles'),
    ('audit.view', 'system', 'View administrative and security audit logs'),
    ('backups.manage', 'system', 'Create and download database backups')
ON DUPLICATE KEY UPDATE module_group = VALUES(module_group), description = VALUES(description);

-- -----------------------------------------------------------------------------
-- 3. ROLE -> PERMISSION MAPPINGS
-- -----------------------------------------------------------------------------
-- super_admin: all permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.slug = 'super_admin';

-- admin: everything except destructive system backup downloads if desired (keep all operational + CMS + SEO + users)
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.slug = 'admin'
  AND p.slug NOT IN ('backups.manage');

-- dispatcher
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.slug = 'dispatcher'
  AND p.slug IN (
    'bookings.view', 'bookings.manage',
    'customers.view', 'customers.manage',
    'quotes.manage',
    'fleet.view',
    'drivers.view',
    'journeys.view_all', 'journeys.allocate'
  );

-- accountant
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.slug = 'accountant'
  AND p.slug IN (
    'bookings.view', 'customers.view',
    'finance.view', 'finance.manage',
    'reports.view', 'reports.export'
  );

-- driver (strictly scoped to own allocated journeys)
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.slug = 'driver'
  AND p.slug IN ('journeys.view_own', 'journeys.update_own');

-- -----------------------------------------------------------------------------
-- 4. VEHICLE CATEGORIES (MATCHES src/data/fleet.ts EXACTLY)
-- -----------------------------------------------------------------------------
INSERT INTO vehicle_categories
    (slug, name, max_passengers, max_suitcases, max_hand_luggage, ideal_for, description, example_models, sort_order, is_active)
VALUES
    ('saloon', 'Saloon', 4, 3, 4,
     'Solo travellers, couples, and business trips',
     'Up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage. A practical, economical four-door car from the GO CAB UK fleet.',
     'Typical UK category: Toyota Corolla, Skoda Octavia, or similar', 1, 1),
    ('executive', 'Executive', 4, 3, 4,
     'Business travel, corporate visits, and comfortable airport transfers',
     'Up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage. A refined executive saloon from the GO CAB UK fleet for business and airport journeys.',
     'Typical UK category: Mercedes E-Class, BMW 5 Series, or similar', 2, 1),
    ('estate', 'Estate', 4, 4, 2,
     'Passengers with extra suitcases, prams, or bulky bags',
     'Up to 4 passengers plus 4 standard suitcases (23kg max). Offers an extended rear boot for additional checked luggage, folding pushchairs, or long-stay holiday packing.',
     'Typical UK category: Skoda Octavia Estate, Ford Focus Estate, or similar', 3, 1),
    ('mpv-6', 'MPV 6', 6, 5, 6,
     'Small families and airport groups travelling together',
     'Up to 5 passengers plus 5 standard suitcases (23kg max), or 6 passengers plus hand luggage. A flexible multi-purpose vehicle with extra headroom for group airport transfers.',
     'Typical UK category: Volkswagen Sharan, SEAT Alhambra, or similar', 4, 1),
    ('mpv-7', 'MPV 7 Seater', 7, 5, 4,
     'Larger families and multi-bag airport journeys',
     'Designed to keep a family or small party in one vehicle rather than splitting across two cars. Luggage space varies when all seven seats are occupied.',
     'Typical UK category: Ford Galaxy, Mercedes V-Class (standard class), or similar', 5, 1),
    ('mpv-8', '8 Seater Minibus', 8, 8, 8,
     'Group holidays, sports bags, and event travel',
     '8 passengers plus up to 8 standard suitcases (23kg max). Our largest standard vehicle category, confirmed manually across our own fleet for your pickup region and date.',
     'Typical UK category: Volkswagen Transporter Shuttle, Ford Tourneo Custom, or similar', 6, 1)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    max_passengers = VALUES(max_passengers),
    max_suitcases = VALUES(max_suitcases),
    max_hand_luggage = VALUES(max_hand_luggage),
    ideal_for = VALUES(ideal_for),
    description = VALUES(description),
    example_models = VALUES(example_models),
    sort_order = VALUES(sort_order);

-- -----------------------------------------------------------------------------
-- 5. CONTROLLED MODULES / INTEGRATIONS REGISTRY
-- -----------------------------------------------------------------------------
INSERT INTO modules (slug, name, category, description, is_enabled, requires_external_config, requires_paid_service, config_json) VALUES
    ('seo-manager', 'SEO Manager', 'seo', 'Metadata, canonical URLs, schema, 301/302 redirects, sitemap, and robots.txt controls.', 1, 0, 0, JSON_OBJECT()),
    ('booking-manager', 'Booking Manager', 'operations', 'Public enquiry intake, quote workflow, status history, and customer records.', 1, 0, 0, JSON_OBJECT()),
    ('fleet-manager', 'Fleet & Driver Manager', 'operations', 'Vehicle records, maintenance logs, driver profiles, and journey allocations.', 1, 0, 0, JSON_OBJECT()),
    ('finance-manager', 'Finance & Reporting', 'finance', 'Revenue, customer payments, driver payouts, expenses, profit summaries, and receipts.', 1, 0, 0, JSON_OBJECT()),
    ('security-manager', 'Security & Audit Manager', 'security', 'Rate limiting, login throttling, honeypot verification, and audit logging.', 1, 0, 0, JSON_OBJECT()),
    ('backup-manager', 'Backup Manager', 'security', 'Manual and scheduled MySQL backups with SHA-256 verification.', 1, 0, 0, JSON_OBJECT()),
    ('whatsapp-links', 'WhatsApp Click-to-Chat', 'communication', 'Free pre-filled wa.me sharing links for quotes, confirmations, and receipts.', 1, 0, 0, JSON_OBJECT()),
    ('email-smtp', 'Email Notifications (SMTP)', 'communication', 'Transactional emails via Plesk mailbox SMTP (enquiry alerts, quotes, password resets).', 0, 1, 0, JSON_OBJECT('configured', false)),
    ('analytics-gsc', 'Analytics & Search Console', 'analytics', 'Stores GA4 measurement ID and Google Search Console verification tag.', 0, 1, 0, JSON_OBJECT('configured', false)),
    ('media-optimisation', 'Media Optimisation', 'core', 'Image resizing and WebP conversion for uploaded media library assets.', 1, 0, 0, JSON_OBJECT('webp_quality', 82)),
    ('whatsapp-api', 'WhatsApp Business API', 'communication', 'Automated outbound template messages via Meta or Twilio Business API.', 0, 1, 1, JSON_OBJECT('configured', false)),
    ('payment-gateway', 'Online Payment Gateway', 'finance', 'Card payment links (e.g. Stripe) with per-transaction provider fees.', 0, 1, 1, JSON_OBJECT('configured', false))
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description);

-- -----------------------------------------------------------------------------
-- 6. BASELINE PUBLIC SITE SETTINGS (NO FAKE PHONE / ADDRESS / HOURS)
-- -----------------------------------------------------------------------------
INSERT INTO site_settings (setting_key, setting_value_json, is_public) VALUES
    ('brand', JSON_OBJECT(
        'name', 'GO CAB UK',
        'tagline', 'Affordable Rides. Across the UK.',
        'domain', 'https://gocabuk.co.uk',
        'positioning', 'Our Own Fleet. Our Own Drivers. Direct Airport Transfers.',
        'primary_focus', 'Heathrow Airport transfers across the UK',
        'colours', JSON_OBJECT('navy', '#10243A', 'green', '#16A58A', 'white', '#FFFFFF', 'light_grey', '#F3F6F8')
    ), 1),
    ('contact', JSON_OBJECT(
        'booking_email', 'booking@gocab.co.uk',
        'corporate_email', 'booking@gocab.co.uk',
        'phone', '',
        'address', '',
        'opening_hours', ''
    ), 1),
    ('announcement', JSON_OBJECT(
        'enabled', false,
        'message', '',
        'link_url', ''
    ), 1),
    ('seo_defaults', JSON_OBJECT(
        'default_og_image', 'https://gocabuk.co.uk/src/assets/images/hero_uk_transfer_1797707585356.jpg',
        'robots_txt_extra_disallow', JSON_ARRAY('/admin/', '/api/', '/app/')
    ), 0)
ON DUPLICATE KEY UPDATE setting_value_json = setting_value_json;

-- -----------------------------------------------------------------------------
-- 7. LEGACY AIRPORT 301 REDIRECTS (MATCHES public/_redirects)
-- -----------------------------------------------------------------------------
INSERT IGNORE INTO cms_redirects (source_path, target_url, status_code, is_active, note) VALUES
    ('/airport-transfers/heathrow-airport', '/heathrow-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/heathrow-airport/', '/heathrow-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/gatwick-airport', '/gatwick-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/gatwick-airport/', '/gatwick-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/luton-airport', '/luton-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/luton-airport/', '/luton-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/stansted-airport', '/stansted-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/stansted-airport/', '/stansted-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/london-city-airport', '/london-city-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/london-city-airport/', '/london-city-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/manchester-airport', '/manchester-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/manchester-airport/', '/manchester-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/birmingham-airport', '/birmingham-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/birmingham-airport/', '/birmingham-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/bristol-airport', '/bristol-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/bristol-airport/', '/bristol-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/edinburgh-airport', '/edinburgh-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/edinburgh-airport/', '/edinburgh-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/glasgow-airport', '/glasgow-airport-transfers/', 301, 1, 'Legacy airport URL redirect'),
    ('/airport-transfers/glasgow-airport/', '/glasgow-airport-transfers/', 301, 1, 'Legacy airport URL redirect');

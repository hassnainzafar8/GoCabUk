-- =============================================================================
-- GO CAB UK — Seed 002: CMS Roles, Granular Permissions & Baseline CMS Settings
-- =============================================================================
-- SAFE & IDEMPOTENT:
--   - Adds ONLY new roles (`editor`, `seo_manager`) and new permissions
--     (`cms.delete`, `media.view`).
--   - NEVER deletes or resets existing `role_permissions` mappings.
--   - Preserves `admin` exclusion of `backups.manage`.
--   - Grants `cms.delete` ONLY to `super_admin` and `admin`.
--   - Default mappings for `editor` and `seo_manager` are applied ONLY when the
--     role currently has zero permission rows, so later manual customisations are
--     never overwritten if this seed is re-run.
--   - Preserves existing `site_settings` keys (including `default_og_image`).
--   - Run ONLY against the dedicated GO CAB UK database.
-- =============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- -----------------------------------------------------------------------------
-- 1. ADD NEW CMS ROLES (PRESERVES ALL 5 EXISTING ROLES)
-- -----------------------------------------------------------------------------
INSERT INTO roles (slug, name, description) VALUES
    ('editor', 'Editor', 'Creates, edits, duplicates, and publishes CMS pages, menus, patterns, and media library assets without delete/SEO-config/user access.'),
    ('seo_manager', 'SEO Manager', 'Views CMS pages and media library; manages SEO metadata, schema, redirects, sitemap, and robots settings.')
ON DUPLICATE KEY UPDATE slug = slug;

-- -----------------------------------------------------------------------------
-- 2. ADD GRANULAR CMS PERMISSIONS (PRESERVES ALL 30 EXISTING PERMISSIONS)
-- -----------------------------------------------------------------------------
INSERT INTO permissions (slug, module_group, description) VALUES
    ('cms.delete', 'cms', 'Move non-locked CMS pages to trash, restore from trash, and permanently purge trashed pages'),
    ('media.view', 'media', 'View and browse media library items for image pickers and SEO inspection')
ON DUPLICATE KEY UPDATE slug = slug;

-- Clarify cms.publish scope description without changing slug or any mappings
UPDATE permissions
SET description = 'Publish, schedule, and unpublish CMS pages'
WHERE slug = 'cms.publish'
  AND description = 'Publish, schedule, unpublish, and delete CMS pages';

-- -----------------------------------------------------------------------------
-- 3. GRANT ONLY THE NEW PERMISSIONS TO EXISTING ROLES (NO OVERWRITES)
-- -----------------------------------------------------------------------------
-- cms.delete -> ONLY super_admin and admin (never editor, seo_manager, etc.)
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
INNER JOIN permissions p ON p.slug = 'cms.delete'
WHERE r.slug IN ('super_admin', 'admin');

-- media.view -> super_admin and admin (existing admin exclusion of backups.manage untouched)
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
INNER JOIN permissions p ON p.slug = 'media.view'
WHERE r.slug IN ('super_admin', 'admin');

-- -----------------------------------------------------------------------------
-- 4. DEFAULT MAPPINGS FOR NEW ROLES ONLY IF CURRENTLY UNCONFIGURED
-- -----------------------------------------------------------------------------
-- editor: CMS authoring, publishing, media management, read-only SEO & fleet
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.slug = 'editor'
  AND NOT EXISTS (SELECT 1 FROM role_permissions existing WHERE existing.role_id = r.id)
  AND p.slug IN (
    'cms.view', 'cms.manage', 'cms.publish',
    'media.view', 'media.manage',
    'seo.view',
    'fleet.view'
  );

-- seo_manager: read-only CMS & media, full SEO/redirects/sitemap/robots control
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.slug = 'seo_manager'
  AND NOT EXISTS (SELECT 1 FROM role_permissions existing WHERE existing.role_id = r.id)
  AND p.slug IN (
    'cms.view',
    'media.view',
    'seo.view', 'seo.manage'
  );

-- -----------------------------------------------------------------------------
-- 5. NEW BASELINE CMS SITE SETTINGS (INSERT IGNORE PRESERVES EXISTING KEYS)
-- -----------------------------------------------------------------------------
INSERT IGNORE INTO site_settings (setting_key, setting_value_json, is_public) VALUES
    ('global_ctas', JSON_OBJECT(
        'primary_label', 'Book Now',
        'primary_url', '/book',
        'secondary_label', 'Contact Us',
        'secondary_url', '/contact-us'
    ), 1),
    ('sitemap_config', JSON_OBJECT(
        'auto_rebuild_enabled', false,
        'include_lastmod', true,
        'default_changefreq', 'monthly',
        'default_priority', 0.7
    ), 0),
    ('footer_copy', JSON_OBJECT(
        'summary', 'Affordable Rides. Across the UK. Our Own Fleet. Our Own Drivers. Direct Airport Transfers.',
        'copyright_name', 'GO CAB UK'
    ), 1);

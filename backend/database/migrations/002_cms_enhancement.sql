-- =============================================================================
-- GO CAB UK — Complete Business Platform
-- Migration 002: CMS Foundation Enhancement (Phase 5B)
-- =============================================================================
-- Engine: InnoDB | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- Compatible with: MySQL 8.0+ and MariaDB 10.6+
--
-- IMPORTANT:
--   - Run via `php backend/scripts/migrate.php` (dry-run by default; pass --apply).
--     The runner checks INFORMATION_SCHEMA before every ALTER TABLE / INDEX / FK
--     statement so this migration is 100% safe and repeatable on BOTH MySQL 8.0+
--     and MariaDB 10.6+ (which differ on `IF NOT EXISTS` ALTER syntax).
--   - Run ONLY against the dedicated GO CAB UK database (never UK Gatwick Taxi).
--   - Strictly NON-DESTRUCTIVE: zero DROP TABLE, zero DROP COLUMN, zero TRUNCATE.
--   - Existing ENUM ordinals are preserved by appending new values at the END.
--   - Preview tokens are stored as SHA-256 hashes ONLY (never raw tokens).
--   - All system timestamps are UTC (`+00:00`).
-- =============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- -----------------------------------------------------------------------------
-- 1. SCHEMA MIGRATION TRACKING
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(64) NOT NULL,
    checksum_sha256 CHAR(64) NOT NULL,
    applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY (version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. CMS_PAGES ENHANCEMENTS (SAFE PRESERVATION & DRAFT ISOLATION)
-- -----------------------------------------------------------------------------
-- Append 'archived' and 'trashed' at the END to preserve existing ENUM ordinals.
ALTER TABLE cms_pages
    MODIFY COLUMN status ENUM('draft', 'scheduled', 'published', 'unpublished', 'archived', 'trashed') NOT NULL DEFAULT 'draft';

-- Explicit serving mode:
--   - New CMS pages default to 'cms_blocks'.
--   - All 45 imported existing public pages MUST be inserted with 'prerender_static'.
ALTER TABLE cms_pages
    ADD COLUMN render_mode ENUM('prerender_static', 'seo_overlay_static', 'cms_blocks') NOT NULL DEFAULT 'cms_blocks' AFTER template;

ALTER TABLE cms_pages
    ADD COLUMN content_coverage ENUM('none', 'meta_only', 'partial_blocks', 'full_blocks') NOT NULL DEFAULT 'none' AFTER render_mode;

ALTER TABLE cms_pages
    ADD COLUMN content_verified_at DATETIME DEFAULT NULL AFTER content_coverage;

ALTER TABLE cms_pages
    ADD COLUMN content_verified_by BIGINT UNSIGNED DEFAULT NULL AFTER content_verified_at;

ALTER TABLE cms_pages
    ADD COLUMN source_component VARCHAR(120) DEFAULT NULL AFTER content_verified_by;

ALTER TABLE cms_pages
    ADD COLUMN source_checksum CHAR(64) DEFAULT NULL AFTER source_component;

ALTER TABLE cms_pages
    ADD COLUMN last_imported_at DATETIME DEFAULT NULL AFTER source_checksum;

ALTER TABLE cms_pages
    ADD COLUMN deleted_at DATETIME DEFAULT NULL AFTER published_at;

ALTER TABLE cms_pages
    ADD COLUMN featured_media_id BIGINT UNSIGNED DEFAULT NULL AFTER excerpt;

ALTER TABLE cms_pages
    ADD COLUMN is_homepage TINYINT(1) NOT NULL DEFAULT 0 AFTER is_locked_system_route;

ALTER TABLE cms_pages
    ADD COLUMN lock_version INT UNSIGNED NOT NULL DEFAULT 1 AFTER is_homepage;

ALTER TABLE cms_pages
    ADD COLUMN last_edited_note VARCHAR(255) DEFAULT NULL AFTER lock_version;

-- Draft isolation: editing a published page stores work-in-progress here so live
-- `blocks_json` remains untouched until an explicit publish action.
ALTER TABLE cms_pages
    ADD COLUMN draft_blocks_json JSON DEFAULT NULL AFTER blocks_json;

ALTER TABLE cms_pages
    ADD COLUMN draft_updated_at DATETIME DEFAULT NULL AFTER draft_blocks_json;

ALTER TABLE cms_pages
    ADD COLUMN draft_updated_by BIGINT UNSIGNED DEFAULT NULL AFTER draft_updated_at;

ALTER TABLE cms_pages
    ADD KEY idx_cms_pages_status_mode (status, render_mode, deleted_at, publish_at);

ALTER TABLE cms_pages
    ADD KEY idx_cms_pages_parent_slug (parent_id, slug);

ALTER TABLE cms_pages
    ADD KEY idx_cms_pages_featured_media (featured_media_id);

ALTER TABLE cms_pages
    ADD CONSTRAINT fk_pages_verified_by FOREIGN KEY (content_verified_by) REFERENCES users (id) ON DELETE SET NULL;

ALTER TABLE cms_pages
    ADD CONSTRAINT fk_pages_featured_media FOREIGN KEY (featured_media_id) REFERENCES media_items (id) ON DELETE SET NULL;

ALTER TABLE cms_pages
    ADD CONSTRAINT fk_pages_draft_updated_by FOREIGN KEY (draft_updated_by) REFERENCES users (id) ON DELETE SET NULL;

-- -----------------------------------------------------------------------------
-- 3. EXPIRING, REVOCABLE PREVIEW TOKENS (SUPERSEDES STATIC preview_token_hash)
-- -----------------------------------------------------------------------------
-- Note: Legacy `cms_pages.preview_token_hash` is retained untouched (non-destructive).
CREATE TABLE IF NOT EXISTS cms_page_preview_tokens (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    page_id BIGINT UNSIGNED NOT NULL,
    token_hash CHAR(64) NOT NULL,
    render_target ENUM('default', 'cms_blocks', 'seo_overlay_static') NOT NULL DEFAULT 'default',
    label VARCHAR(120) DEFAULT NULL,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME DEFAULT NULL,
    last_used_at DATETIME DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_preview_token_hash (token_hash),
    KEY idx_preview_page_active (page_id, revoked_at, expires_at),
    CONSTRAINT fk_preview_page FOREIGN KEY (page_id) REFERENCES cms_pages (id) ON DELETE CASCADE,
    CONSTRAINT fk_preview_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. CMS_SEO_META ENHANCEMENTS
-- -----------------------------------------------------------------------------
ALTER TABLE cms_seo_meta
    ADD COLUMN secondary_keyphrases_json JSON DEFAULT NULL AFTER focus_keyphrase;

ALTER TABLE cms_seo_meta
    ADD COLUMN og_image_alt VARCHAR(255) DEFAULT NULL AFTER og_image_url;

ALTER TABLE cms_seo_meta
    ADD COLUMN sitemap_include TINYINT(1) NOT NULL DEFAULT 1 AFTER internal_links_json;

ALTER TABLE cms_seo_meta
    ADD COLUMN sitemap_changefreq ENUM('always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never') DEFAULT NULL AFTER sitemap_include;

ALTER TABLE cms_seo_meta
    ADD COLUMN sitemap_priority DECIMAL(2,1) DEFAULT NULL AFTER sitemap_changefreq;

-- -----------------------------------------------------------------------------
-- 5. MEDIA_ITEMS ENHANCEMENTS
-- -----------------------------------------------------------------------------
ALTER TABLE media_items
    ADD COLUMN caption VARCHAR(255) DEFAULT NULL AFTER title;

ALTER TABLE media_items
    ADD COLUMN checksum_sha256 CHAR(64) DEFAULT NULL AFTER file_size;

ALTER TABLE media_items
    ADD COLUMN responsive_variants_json JSON DEFAULT NULL AFTER webp_path;

ALTER TABLE media_items
    ADD COLUMN is_bundled_static TINYINT(1) NOT NULL DEFAULT 0 AFTER folder;

ALTER TABLE media_items
    ADD COLUMN updated_at DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

ALTER TABLE media_items
    ADD KEY idx_media_checksum (checksum_sha256);

-- -----------------------------------------------------------------------------
-- 6. NAVIGATION_MENUS OPTIONAL HIERARCHY SUPPORT
-- -----------------------------------------------------------------------------
ALTER TABLE navigation_menus
    ADD COLUMN parent_id BIGINT UNSIGNED DEFAULT NULL AFTER page_id;

ALTER TABLE navigation_menus
    ADD KEY idx_nav_parent (parent_id);

ALTER TABLE navigation_menus
    ADD CONSTRAINT fk_nav_parent FOREIGN KEY (parent_id) REFERENCES navigation_menus (id) ON DELETE SET NULL;

-- -----------------------------------------------------------------------------
-- 7. REUSABLE PATTERNS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cms_patterns (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT 'general',
    description VARCHAR(255) DEFAULT NULL,
    blocks_json JSON NOT NULL,
    is_synced TINYINT(1) NOT NULL DEFAULT 1,
    status ENUM('active', 'archived') NOT NULL DEFAULT 'active',
    created_by BIGINT UNSIGNED DEFAULT NULL,
    updated_by BIGINT UNSIGNED DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_cms_patterns_slug (slug),
    KEY idx_cms_patterns_cat_status (category, status),
    CONSTRAINT fk_pattern_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT fk_pattern_updated_by FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 8. MEDIA USAGE REFERENCE TRACKING (PROTECTS PUBLISHED ASSETS ON DELETE)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cms_media_usage (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    media_id BIGINT UNSIGNED NOT NULL,
    entity_type ENUM('cms_page', 'cms_seo_og', 'cms_pattern', 'site_setting', 'vehicle_category') NOT NULL,
    entity_id BIGINT UNSIGNED NOT NULL,
    field_context VARCHAR(80) NOT NULL,
    is_published_ref TINYINT(1) NOT NULL DEFAULT 0,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_media_usage_ref (media_id, entity_type, entity_id, field_context),
    KEY idx_media_usage_entity (entity_type, entity_id),
    KEY idx_media_usage_pub (media_id, is_published_ref),
    CONSTRAINT fk_mu_media FOREIGN KEY (media_id) REFERENCES media_items (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

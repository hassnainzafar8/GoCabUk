-- =============================================================================
-- GO CAB UK — Complete Business Platform
-- Migration 003: Extended Media Metadata (Phase 5D)
-- =============================================================================
-- Compatible with: MySQL 8.0+ and MariaDB 10.6+
-- Strictly NON-DESTRUCTIVE: adds optional `description` and `credit` columns
-- to `media_items`. Run via `php backend/scripts/migrate.php --apply`.
-- =============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

ALTER TABLE media_items
    ADD COLUMN description TEXT DEFAULT NULL AFTER caption;

ALTER TABLE media_items
    ADD COLUMN credit VARCHAR(255) DEFAULT NULL AFTER description;

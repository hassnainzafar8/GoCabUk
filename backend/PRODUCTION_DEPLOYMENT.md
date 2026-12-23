# GO CAB UK — Production Deployment & Rollback Runbook

This guide covers the **separate, approval-gated** production deployment workflow (`.github/workflows/deploy-production.yml`). The existing staging workflow (`.github/workflows/deploy-staging.yml`) remains completely untouched.

> **PHP Runtime Requirement:** Both GitHub Actions CI and the remote Plesk production server must run **PHP 8.4** (`/opt/plesk/php/8.4/bin/php`). Every remote workflow step strictly verifies the PHP binary path and `8.4` major.minor version and aborts safely (no fallback to another PHP version) if PHP 8.4 is missing or mismatched.

---

## 1. One-Time GitHub Setup

1. Open your GitHub repository → **Settings → Environments → New environment**.
2. Name it **`production`**.
3. Enable **Required reviewers** and add your GitHub account (manual approval gate).
4. Under **Deployment branches and tags**, select **Selected branches and tags** → add **`main`**.
5. Add these secrets **inside the `production` Environment** (never paste passwords into chat or code):

| Secret Name | Required | Description |
| :--- | :---: | :--- |
| `PROD_SSH_HOST` | Yes | `81.0.218.137` |
| `PROD_SSH_PORT` | Optional | SSH port (defaults to `22`) |
| `PROD_SSH_USER` | Yes | `gocabuk.co.uk_25gck3ew18wj` |
| `PROD_SSH_PRIVATE_KEY` | Yes | Dedicated deploy SSH private key |
| `PROD_SSH_KNOWN_HOSTS` | Yes | Verified SSH host key entry for strict host-key verification |
| `PROD_EXPECTED_DB_NAME` | Yes | Exact production MySQL database name (safety guard) |
| `STAGING_EXPECTED_DB_NAME` | For CMS data promotion | Exact staging MySQL database name (must differ from production) |
| `PROD_MIGRATION_DB_USER` | Optional* | MySQL user with DDL/dump privileges (for migrations/backups) |
| `PROD_MIGRATION_DB_PASS` | Optional* | Password for `PROD_MIGRATION_DB_USER` |
| `STAGING_DUMP_DB_USER` | Optional* | Read-only MySQL user for exporting staging CMS tables |
| `STAGING_DUMP_DB_PASS` | Optional* | Password for `STAGING_DUMP_DB_USER` |

*\*If omitted, remote backup and inspection steps read credentials locally from `/var/www/vhosts/gocabuk.co.uk/private/config.php` and `/var/www/vhosts/gocabuk.co.uk/staging-private/config.php` without printing, copying, or exposing them.*

---

## 2. Production `private/config.php` Checklist

Confirm `/var/www/vhosts/gocabuk.co.uk/private/config.php` (`chmod 640`, outside `httpdocs/`) contains:

- `app.env` => `'production'`
- `app.debug` => `false`
- `app.url` => `'https://gocabuk.co.uk'`
- `app.allowed_origins` => `['https://gocabuk.co.uk']`
- `app.allowed_redirect_hosts` => `['gocabuk.co.uk']`
- `app.app_secret` => unique random 64-hex secret (different from staging)
- `database.*` => production MySQL host, database name, least-privilege runtime user (`SELECT, INSERT, UPDATE, DELETE`)

The deployment workflow **never overwrites or deletes** `/var/www/vhosts/gocabuk.co.uk/private/config.php` and verifies its SHA-256 checksum before and after sync.

---

## 3. Exactly What Dry-Run vs. Live Deployment Modifies

### Dry-Run (`dry_run: true`, default `create_backup_during_dry_run: false`)
- **Zero writes on production.** Does NOT create directories, upload scripts, write backups, modify files, clear caches, or write to any database.
- Performs read-only checks only: verifies paths and config isolation, verifies active DB names, records the read-only SHA-256 checksum of `private/config.php`, checks column/type compatibility across the 10 allow-listed CMS tables, reports row counts (including protected operational tables), and flags if existing production CMS content would be replaced.
- Setting `create_backup_during_dry_run: true` explicitly opts in to creating a verified backup directory under `/var/www/vhosts/gocabuk.co.uk/private/backups/deploy-<UTC-TIMESTAMP>/` while still making zero live file or DB changes.

### Live Deployment (`dry_run: false`)
All live runs **first create and verify** a timestamped backup (`tar -tzf`, `gzip -t`, SQL `CREATE TABLE` + `Dump completed` markers, and `sha256sum -c checksums.sha256`) before any write occurs:

- **`code_only`**:
  - Deploys CLI scripts/migrations to `/var/www/vhosts/gocabuk.co.uk/prod-scripts/` (outside `httpdocs/` and `private/`).
  - Syncs compiled frontend, `index.php`, `.htaccess`, crawlable `robots.txt`, and `api/` to `/var/www/vhosts/gocabuk.co.uk/httpdocs/` (preserving `/uploads/`, `/.well-known/`, and `/sitemap.xml`).
  - Clears `/var/www/vhosts/gocabuk.co.uk/private/cache/`.
  - Makes **zero database changes**.
- **`code_plus_schema`**:
  - Everything in `code_only`, plus runs `migrate.php --apply` (schema DDL only — **does NOT seed roles/permissions** unless `apply_roles_seed: true` is explicitly checked).
  - Existing production staff accounts (`users`, `user_roles`) and permissions remain untouched by default.
- **`code_plus_schema_and_cms_data`**:
  - Everything in `code_plus_schema`, plus **REPLACES ALL ROWS** (delete and re-insert, **not** a merge) in these **10 allow-listed CMS tables**:
    `media_items`, `cms_pages`, `cms_page_revisions`, `cms_seo_meta`, `cms_patterns`, `cms_redirects`, `cms_media_usage`, `navigation_menus`, `site_settings`, `vehicle_categories`.
  - Automatically rewrites `staging.gocabuk.co.uk` URLs → `gocabuk.co.uk` and maps unknown staging `*_by` user IDs to `NULL`.
  - **Refuses to run** if production already has any rows in those 10 tables unless `allow_overwrite_prod_cms_data: true` is explicitly enabled.
  - Additively copies missing files from staging `uploads/` (`--ignore-existing`, never deletes production media).
  - **Always excluded & protected on production:** `bookings`, `booking_quotes`, `contact_enquiries`, `customers`, `drivers`, `journeys`, `driver_payouts`, `receipts`, `users`, `user_roles`, `user_sessions`, `password_resets`, `rate_limits`, `cms_page_preview_tokens`, `audit_logs`, `backup_logs`.

### Optional Explicit Flags (all default `false`)
- `create_backup_during_dry_run` — opt-in backup creation during dry-run.
- `apply_roles_seed` — opt-in execution of `002_cms_roles_permissions.sql` (adds CMS roles/permissions only; review before enabling if production roles are customized).
- `allow_overwrite_prod_cms_data` — opt-in confirmation required to replace existing rows in the 10 allow-listed CMS tables.
- `rebuild_sitemap` — atomically rebuilds `/var/www/vhosts/gocabuk.co.uk/httpdocs/sitemap.xml` for `https://gocabuk.co.uk`.

---

## 4. Rollback Procedure

Every live run outputs its verified backup directory:
`/var/www/vhosts/gocabuk.co.uk/private/backups/deploy-<UTC-TIMESTAMP>/`

To roll back over SSH:

```bash
BACKUP_DIR="/var/www/vhosts/gocabuk.co.uk/private/backups/deploy-<UTC-TIMESTAMP>"
cd "${BACKUP_DIR}"
sha256sum -c checksums.sha256
tar -tzf httpdocs-files.tar.gz >/dev/null
gzip -t prod-db.sql.gz

# 1. Record current private/config.php checksum (must remain unchanged)
BEFORE_CFG_SHA=$(sha256sum /var/www/vhosts/gocabuk.co.uk/private/config.php | awk '{print $1}')

# 2. Extract and verify webroot archive, then restore (preserving uploads/ and .well-known/)
TMP_RESTORE=$(mktemp -d)
tar -xzf httpdocs-files.tar.gz -C "${TMP_RESTORE}"
test -f "${TMP_RESTORE}/index.php" && test -d "${TMP_RESTORE}/api/v1"
rsync -a --delete \
  --exclude='/uploads/' \
  --exclude='/.well-known/' \
  --filter='P /uploads/' \
  --filter='P /.well-known/' \
  "${TMP_RESTORE}/" /var/www/vhosts/gocabuk.co.uk/httpdocs/
rm -rf "${TMP_RESTORE}"

# 3. Restore production database (ONLY if migrations or CMS data replacement ran)
# Create a chmod 600 temporary MySQL options file with your production DB credentials, then:
# gunzip -c prod-db.sql.gz | mysql --defaults-extra-file=/path/to/tmp.cnf <PROD_EXPECTED_DB_NAME>
# rm -f /path/to/tmp.cnf

# 4. Verify private/config.php was untouched & clear CMS cache
AFTER_CFG_SHA=$(sha256sum /var/www/vhosts/gocabuk.co.uk/private/config.php | awk '{print $1}')
test "${BEFORE_CFG_SHA}" = "${AFTER_CFG_SHA}"
find /var/www/vhosts/gocabuk.co.uk/private/cache -type f -delete 2>/dev/null || true

# 5. Re-verify live production endpoints
curl -i https://gocabuk.co.uk/api/v1/health
curl -i https://gocabuk.co.uk/robots.txt
curl -s -o /dev/null -w "%{http_code}\n" https://gocabuk.co.uk/api/v1/auth/me
```

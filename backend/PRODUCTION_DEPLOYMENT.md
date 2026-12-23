# GO CAB UK — Production Deployment & Rollback Runbook

This guide covers the **separate, approval-gated** production deployment workflow (`.github/workflows/deploy-production.yml`). The existing staging workflow (`.github/workflows/deploy-staging.yml`) remains completely untouched.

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

*\*If omitted, the remote backup and promotion scripts read credentials locally from `/var/www/vhosts/gocabuk.co.uk/private/config.php` and `/var/www/vhosts/gocabuk.co.uk/staging-private/config.php` without printing, copying, or exposing them.*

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

## 3. Running a Production Deployment

Go to **GitHub → Actions → Deploy to Production (Manual Approval Required) → Run workflow**:

1. **Always run a dry run first**:
   - Branch: `main`
   - `confirm_text`: `DEPLOY PRODUCTION`
   - `promotion_mode`: `code_only`, `code_plus_schema`, or `code_plus_schema_and_cms_data`
   - `dry_run`: **`true`**
   - Review the backup path and schema compatibility output in the workflow log.
2. **Approve the real release** once dry-run checks pass:
   - Re-run with the same mode and `dry_run`: **`false`**.
   - Click **Review deployments** → approve **`production`**.

### What `code_plus_schema_and_cms_data` promotes vs. protects
- **Promoted (with automatic `staging.gocabuk.co.uk` → `gocabuk.co.uk` URL rewriting):**
  `media_items`, `cms_pages`, `cms_page_revisions`, `cms_seo_meta`, `cms_patterns`, `cms_redirects`, `cms_media_usage`, `navigation_menus`, `site_settings`, `vehicle_categories`.
- **Always excluded & protected on production:**
  `bookings`, `booking_quotes`, `contact_enquiries`, `customers`, `drivers`, `journeys`, `driver_payouts`, `receipts`, `users`, `user_roles`, `user_sessions`, `password_resets`, `rate_limits`, `cms_page_preview_tokens`, `audit_logs`, `backup_logs`.

---

## 4. Rollback Procedure

Every run creates a timestamped backup directory printed in the workflow summary:
`/var/www/vhosts/gocabuk.co.uk/private/backups/deploy-<UTC-TIMESTAMP>/`

To roll back over SSH:

```bash
BACKUP_DIR="/var/www/vhosts/gocabuk.co.uk/private/backups/deploy-<UTC-TIMESTAMP>"
cd "${BACKUP_DIR}"
sha256sum -c checksums.sha256

# 1. Restore webroot files (preserves uploads/, .well-known/, and private/config.php)
TMP_RESTORE=$(mktemp -d)
tar -xzf httpdocs-files.tar.gz -C "${TMP_RESTORE}"
rsync -a --delete --exclude='/uploads/' --exclude='/.well-known/' \
  "${TMP_RESTORE}/" /var/www/vhosts/gocabuk.co.uk/httpdocs/
rm -rf "${TMP_RESTORE}"

# 2. Restore production database (only if migrations or CMS data promotion ran)
# Create a chmod 600 temporary MySQL options file with your production DB credentials, then:
# gunzip -c prod-db.sql.gz | mysql --defaults-extra-file=/path/to/tmp.cnf <PROD_DB_NAME>
# rm -f /path/to/tmp.cnf

# 3. Clear CMS cache
find /var/www/vhosts/gocabuk.co.uk/private/cache -type f -delete 2>/dev/null || true

# 4. Verify live health
curl -i https://gocabuk.co.uk/api/v1/health
curl -i https://gocabuk.co.uk/robots.txt
```

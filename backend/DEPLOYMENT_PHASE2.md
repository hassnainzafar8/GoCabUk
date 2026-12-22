# GO CAB UK — Plesk Staging & Production Deployment Guide (PHP 8.3)

> **Status: LOCAL ONLY — NOT DEPLOYED.**
> All application, API, and database files remain local in this workspace. Nothing has been uploaded to Plesk, and no DNS, SSL, PHP, database, or live website settings have been modified.

Keep **GO CAB UK** completely isolated from **UK Gatwick Taxi (UGT)** and every other hosted website: separate Plesk subscription/domain, separate Linux system user, separate `httpdocs/`, separate MySQL/MariaDB database, separate DB users, and separate `private/config.php`.

> **Important:** The live Plesk `/admin` route, PHP runtime, MySQL/MariaDB queries, `.htaccess`/Nginx interactions, and Let's Encrypt renewal have **not** been tested on Plesk yet. Run every check in Section 9 after deploying to staging.

---

## 1. Current Architecture Summary (Phase 3 + Phase 4A.1)

* **Public Website:** React 19 + Vite + TypeScript static prerendered build (`dist/`, 45 canonical public routes + `404.html`, `sitemap.xml`, `robots.txt`).
* **Staff Admin Dashboard (`/admin` & `/admin/`):** Implemented (`src/pages/AdminPreviewPage.tsx`, compiled as a lazy chunk inside `dist/assets/`). There is **no** separate `dist/admin/index.html` build. Instead, `backend/httpdocs/index.php` handles exact `/admin` and `/admin/` requests by extracting Vite's `/assets/*` module script and stylesheet tags from root `index.html` and returning a clean empty `<div id="root"></div>` HTML shell with:
  * `X-Robots-Tag: noindex, nofollow, noarchive`
  * `<meta name="robots" content="noindex, nofollow, noarchive" />`
  * `Cache-Control: no-store, no-cache, must-revalidate, max-age=0`
  * `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`
  * **No** homepage `<link rel="canonical">`, OG tags, Twitter tags, JSON-LD, or prerendered homepage DOM.
  * Unknown subpaths like `/admin/foo` return genuine HTTP `404`.
  * `robots.txt` includes `Disallow: /admin/` and `Disallow: /api/`. **Note:** `robots.txt` and `X-Robots-Tag` are **not** access control. All staff data is strictly gated behind `/api/v1/` DB-backed session authentication, Origin/CSRF verification, and RBAC.
* **REST API (`/api/v1/*`):** Custom PHP 8.3+ API (`backend/httpdocs/api/v1/index.php`, 20 routes covering health, auth, public booking/contact intake, RBAC system endpoints, and Phase 3 admin bookings/quotes/contacts).
* **Database:** Dedicated MySQL/MariaDB database (34 tables, `InnoDB`, `utf8mb4`, 10 `JSON` columns).
* **Frontend API Base URL:** Same-origin relative `'/api/v1'` (`src/services/bookingService.ts`). No `VITE_*` env vars or `.env` file are needed on Plesk.
* **Outbound Email (SMTP):** Intentionally disabled (`mail.enabled => false`) until Phase 6. Do not claim confirmation or password-reset emails are sent yet.
* **Companion Driver/Business App (`/app`):** Not yet built (Phase 5). Its `.htaccess` rewrite block stays commented out.

---

## 2. Required Plesk Directory Layout & Ownership

Replace `<subscription_user>` and `<domain>` with the Plesk system user and domain/staging subdomain assigned exclusively to GO CAB UK.

```text
/var/www/vhosts/<domain>/
├── private/                      # OUTSIDE httpdocs/ — never publicly accessible (0750)
│   ├── config.php                # Copied from backend/private/config.example.php (0640)
│   ├── logs/                     # Create manually (0750, writable by PHP-FPM user)
│   ├── cache/                    # Create manually (0750, reserved for future CMS cache)
│   └── backups/                  # Create manually (0750, pre-deploy archives & SQL dumps)
├── scripts/                      # Outside httpdocs/ (remove or restrict after bootstrap)
│   └── create_admin.php          # CLI-only first super_admin creator
└── httpdocs/                     # Public document root (MUST be domain/subdomain root)
    ├── .htaccess                 # From backend/httpdocs/.htaccess
    ├── index.php                 # From backend/httpdocs/index.php (handles /admin, CMS, canonicals, 404)
    ├── (contents of dist/        # Clean build: 45 prerendered pages, 404.html, assets/,
    │    EXCEPT _redirects)       #   src/assets/images/, icons, robots.txt, sitemap.xml
    ├── uploads/                  # Create manually
    │   └── .htaccess             # From backend/httpdocs/uploads/.htaccess (disables scripts)
    └── api/
        └── v1/                   # From backend/httpdocs/api/v1/ (incl. Core/ & Controllers/ .htaccess)
```

> **Do NOT upload:** `dist/_redirects` (Netlify/Cloudflare only), `backend/database/` SQL files, `backend/DEPLOYMENT_PHASE2.md`, `backend/private/config.example.php`, `src/`, `public/`, `node_modules/`, `.env.example`, or any backups.

Ownership and permissions (run over SSH inside `/var/www/vhosts/<domain>/`):

```bash
mkdir -p private/logs private/cache private/backups scripts httpdocs/uploads
chown -R <subscription_user>:psacln private scripts httpdocs/uploads
chmod 750 private private/logs private/cache private/backups scripts
chmod 640 private/config.php
```

Standard Plesk `httpdocs/` permissions: directories `0755`, files `0644`, owned by `<subscription_user>:psacln`. PHP-FPM runs as `<subscription_user>`, so it can read `private/config.php` (`0640`) and write to `private/logs/`, `private/cache/`, and `private/backups/` (`0750`). **Never set `0777`.**

---

## 3. Plesk PHP 8.3, Apache/Nginx, `open_basedir` & SSL Requirements

In **Plesk → Websites & Domains → `<domain>`**:

1. **PHP Settings — PHP 8.3 (FPM served by Apache):**
   * **Recommended version:** PHP **8.3** (static code inspection confirms all 18 PHP files use PHP 8.1+ syntax with no PHP 8.4-only features; verify with `php -l` on Plesk).
   * `open_basedir`: `/var/www/vhosts/<domain>/:/tmp/` (allows reading `private/config.php` and writing `private/logs/`).
   * `display_errors = Off`, `log_errors = On`, `expose_php = Off`.
   * **Extensions verified against actual source code:**
     * **Required:** `pdo`, `pdo_mysql`, `mbstring` (`Validator.php`, `AuditLogger.php`, `Auth.php`, `AuthController.php`, `create_admin.php`), plus standard PHP 8.3 core extensions (`json`, `date`, `filter`, `hash`, `pcre`, `random`, `spl`).
     * **Recommended (performance):** `opcache`.
     * **Not currently called in code (future phases):** `openssl` (Phase 6 SMTP TLS), `curl` (optional future integrations), `gd`/`imagick`/`fileinfo` (future media upload/WebP processing).
2. **Apache & Nginx Proxy Requirements:**
   * Select **FPM application served by Apache** (do not run PHP solely through Nginx, which ignores `.htaccess`).
   * Confirm Apache modules: `mod_rewrite`, `mod_headers`, `mod_deflate`, and `AllowOverride` covering `FileInfo`, `Options`, `AuthConfig` (required for `DirectorySlash Off`, `Require all denied`, rewrites, headers, and gzip).
   * **Nginx static-file bypass check:** If Plesk enables Nginx reverse proxy with **"Serve static files directly by nginx"**, verify Nginx does **not** bypass `.htaccess` protections for `/api/v1/Core/*`, `/api/v1/Controllers/*`, `/uploads/*.php`, dotfiles, `.sql`/`.log` files, or trailing-slash routing. If it does, disable direct Nginx static serving for this domain or add equivalent Nginx deny rules.
3. **Document Root:**
   * Must be the root of the domain or staging subdomain (`httpdocs/`), **not** a subfolder such as `gocabuk.co.uk/staging/`, because `API_BASE = '/api/v1'`, `RewriteBase /`, and asset paths are root-relative.
4. **SSL / Let's Encrypt & `.well-known/`:**
   * Keep HTTPS enabled via Let's Encrypt and enable Plesk's HTTP → HTTPS redirect (do **not** duplicate the HTTPS redirect inside `.htaccess`).
   * `httpdocs/.htaccess` explicitly exempts `/.well-known/` **before** the PHP front controller (`RewriteRule ^\.well-known/ - [L]`). Do not remove this rule.
   * `<FilesMatch>` only denies filenames starting with `.`; ACME HTTP-01 token filenames do not start with `.`.
5. **Preferred Domain & `www` Redirect:**
   * On **production (`gocabuk.co.uk`)**, `backend/httpdocs/.htaccess` actively redirects `www.gocabuk.co.uk` → `https://gocabuk.co.uk` with a single `301`. Set Plesk **Hosting Settings → Preferred domain** to **None** to avoid double redirects (or comment out the `www` rule in `.htaccess` if you prefer Plesk to handle it).
   * On a **staging subdomain**, the `www.gocabuk.co.uk` rule will not match your staging host.

---

## 4. Staging vs Production Configuration (`private/config.php`)

Copy `backend/private/config.example.php` → `/var/www/vhosts/<domain>/private/config.php`, generate a unique 64-hex secret over SSH:

```bash
php -r "echo bin2hex(random_bytes(32)) . PHP_EOL;"
```

| Setting | Staging Example (e.g. `staging.gocabuk.co.uk`) | Production (`gocabuk.co.uk`) |
| --- | --- | --- |
| `app.env` | `'staging'` | `'production'` |
| `app.url` | `'https://staging.gocabuk.co.uk'` | `'https://gocabuk.co.uk'` |
| `app.debug` | `false` | `false` (mandatory) |
| `app.allowed_origins` | `['https://staging.gocabuk.co.uk']` | `['https://gocabuk.co.uk']` |
| `app.allowed_redirect_hosts` | `['gocabuk.co.uk', 'staging.gocabuk.co.uk']` | `['gocabuk.co.uk']` |
| `app.app_secret` | Unique 64-hex secret for staging | Different unique 64-hex secret for live |
| `database.*` | Dedicated staging DB + runtime user | Dedicated live DB + runtime user |
| `auth.cookie_secure` | `true` (requires HTTPS) | `true` (requires HTTPS) |
| `mail.enabled` | `false` (Phase 6) | `false` (Phase 6) |
| Access protection | Protect staging with Plesk **Password-Protected Directories** so search engines and public visitors cannot index/access staging | Public website open; `/admin` protected by mandatory staff login + RBAC + CSRF |

> **Critical origin warning:** If `app.allowed_origins` does not match the exact scheme + hostname you browse (for example, forgetting to add `https://staging.gocabuk.co.uk` on staging), cookie login and staff mutations return **HTTP `403 invalid_origin`**. Never use `'*'` with credentials.
>
> **Staging SEO note:** Canonical tags, `sitemap.xml`, and `robots.txt` built inside `dist/` still reference `https://gocabuk.co.uk`. Always keep staging behind Plesk password protection (or restricted IP) and never submit staging to Google Search Console.

---

## 5. Database Creation, Migration & Seed Order

In **Plesk → Databases → Add Database**:

1. **Database version requirement:** The schema uses `JSON` columns (10 columns across CMS, settings, audit logs, modules, and receipts). Confirm the server is **MySQL 8.0+** (min 5.7.8) or **MariaDB 10.6+** (min 10.2.7). Zero `DEFINER`, `TRIGGER`, `PROCEDURE`, or `VIEW` statements exist.
2. Create a **dedicated database** exclusively for GO CAB UK (e.g. `gocabuk_platform`). Never share with UK Gatwick Taxi.
3. Use a **migration/admin DB user** to import the SQL files, and a **runtime least-privilege DB user** (`SELECT`, `INSERT`, `UPDATE`, `DELETE` only — no `DROP`, `ALTER`, `CREATE`, `GRANT`) for `private/config.php`.
4. Import via **phpMyAdmin** (with **`gocabuk_platform` selected ONLY**) or SSH `mysql` in **exact order**:
   1. `backend/database/migrations/001_initial_schema.sql` — creates **34 tables** (`CREATE TABLE IF NOT EXISTS`, `InnoDB`, `utf8mb4`).
   2. `backend/database/seeds/001_initial_seed.sql` — idempotent seed (**5 roles**, **30 permissions**, **5 vehicle categories**, **12 modules**, **4 `site_settings`**, **20 legacy airport 301 redirects**; **zero** fabricated customers, bookings, drivers, or revenue).
   *(Do not execute `002_create_first_admin_example.sql`; it contains comments only.)*
   > **Note:** On MySQL 8.0.20+, `VALUES(col)` in `ON DUPLICATE KEY UPDATE` (14 occurrences) may show a non-fatal deprecation warning while still executing cleanly.
5. Verify table & row counts: 34 tables; `roles` = 5, `permissions` = 30, `vehicle_categories` = 5, `modules` = 12, `cms_redirects` = 20, `bookings` = 0, `customers` = 0.

### Timezone Semantics
* **System timestamps** (`created_at`, `updated_at`, `expires_at`, `revoked_at`, `last_used_at`, `publish_at`, `sent_at`, `paid_at`, `issued_at`) are stored and compared in **UTC** (`SET time_zone = '+00:00'`).
* **Journey scheduling fields** (`bookings.pickup_date`, `bookings.pickup_time`, `bookings.return_date`, `bookings.return_time`, `journeys.scheduled_at`) store **UK local time** (`Europe/London`, GMT/BST).

---

## 6. Clean Build & Upload Sequence

1. Build locally from a clean output folder:
   ```bash
   npm run clean && npm run build
   ```
   *(Never upload a build that reused a stale `dist/` directory.)*
2. Upload the contents of `dist/` **except `_redirects`** to `/var/www/vhosts/<domain>/httpdocs/`.
3. Upload `backend/httpdocs/.htaccess`, `backend/httpdocs/index.php`, `backend/httpdocs/uploads/.htaccess`, and `backend/httpdocs/api/v1/` into `httpdocs/`.
4. Create `private/logs/`, `private/cache/`, `private/backups/`, and `scripts/` **outside `httpdocs/`**.
5. Upload `backend/private/config.example.php` → `private/config.php`, generate `app_secret`, and fill in Section 4 values.
6. Upload `backend/scripts/create_admin.php` → `scripts/create_admin.php`.
7. Apply ownership and permissions from Section 2.
8. Run PHP syntax check over SSH:
   ```bash
   find httpdocs private scripts -name '*.php' -exec php -l {} \;
   ```

---

## 7. Create the First Super Admin Account (CLI Only)

After `001_initial_seed.sql` is imported and `private/config.php` is configured, run over SSH:

```bash
php /var/www/vhosts/<domain>/scripts/create_admin.php
```

* Requires CLI (`PHP_SAPI === 'cli'`), readable `../private/config.php`, `pdo_mysql`, and `mbstring`.
* Prompts for name, email, and password (10–128 UTF-8 chars, max 72 bytes for bcrypt). `shell_exec('stty -echo')` is used only to hide typing if enabled; otherwise it still runs cleanly.
* Assigns the `super_admin` role and writes an `audit_logs` entry.
* **Delete or lock down `scripts/` afterwards.** Never place `create_admin.php` inside `httpdocs/`.

---

## 8. `/admin` Routing Notes (No Separate Admin Build Required)

* `backend/httpdocs/index.php` intercepts exact `GET`/`HEAD` requests to `/admin` and `/admin/` **before** DB redirects, canonical trailing-slash redirects, CMS lookup, static fallback, and `404.html`.
* It emits a clean HTML shell with the compiled Vite `/assets/*` tags from `httpdocs/index.html`, an empty `<div id="root"></div>`, and HTTP `X-Robots-Tag: noindex, nofollow, noarchive`.
* `backend/httpdocs/.htaccess` leaves the optional separate `httpdocs/admin/index.html` rewrite block **commented out** — do **not** uncomment it unless a separate standalone admin build is created there (doing so would cause HTTP `500` errors).
* `src/main.tsx` and `src/App.tsx` normalize both `/admin` and `/admin/` to `'/admin'` and lazy-load `AdminPreviewPage`.
* `public/robots.txt` includes `Disallow: /admin/` and `Disallow: /api/`.
* **Reminder:** `robots.txt` and `X-Robots-Tag` never secure data. Access control relies exclusively on server-side session auth, Origin/CSRF checks, and RBAC.

---

## 9. Live Runtime Tests Required on Plesk (Staging & Pre-Launch)

Do **not** treat local builds or static code reviews as proof that these passed — run every check directly against the deployed Plesk host:

### Infrastructure & Security
1. **PHP version & syntax:** `php -v` shows `8.3.x` and `find httpdocs private scripts -name '*.php' -exec php -l {} \;` shows zero errors.
2. **API & DB health:** `GET /api/v1/health` → HTTP `200`, `"status": "ok"`, `"database": "connected"`.
3. **Private & internal file blocking:** `/private/config.php`, `/api/v1/Core/Config.php`, `/api/v1/Controllers/AuthController.php`, `/.htaccess`, and a temporary dummy `/uploads/TEST.PHP` must all return `403` or `404` with no PHP source or stack traces (confirms Apache + Nginx both block direct access). Remove `TEST.PHP` afterwards.
4. **Let's Encrypt path:** `GET /.well-known/acme-challenge/test` returns Apache file or Apache 404 (not the `index.php` HTML shell).
5. **Logs writable:** Verify PHP-FPM can write under `private/logs/` without `open_basedir` warnings.
6. **Isolation:** Confirm UK Gatwick Taxi and all other hosted domains remain untouched.

### Routing, `/admin` & SEO
7. **Non-www redirect (live):** `GET https://www.gocabuk.co.uk/` → single HTTP `301` to `https://gocabuk.co.uk/`.
8. **Canonical trailing-slash redirects:** `/book/` → single `301` to `/book` (preserving `?ref=test`); `/heathrow-airport-transfers` → single `301` to `/heathrow-airport-transfers/`.
9. **Legacy airport redirects:** `/airport-transfers/heathrow-airport` → single `301` to `/heathrow-airport-transfers/`.
10. **Public routes:** Spot-check `/`, `/book`, `/heathrow-airport-transfers/`, `/destinations/london`, `/routes/heathrow-to-central-london`, `/contact-us` → HTTP `200`, page-specific `<h1>`, canonical, images loading, zero console errors.
11. **`/admin` & `/admin/` routing & headers:**
    * `GET /admin` and `GET /admin/` → HTTP `200`, header `X-Robots-Tag: noindex, nofollow, noarchive`, `Cache-Control: no-store...`, `X-Frame-Options: DENY`, HTML contains `<meta name="robots" content="noindex, nofollow, noarchive" />` and **no** `<link rel="canonical" href="https://gocabuk.co.uk/" />` or homepage JSON-LD/DOM.
    * `POST /admin` → HTTP `405` with `Allow: GET, HEAD` and `X-Robots-Tag: noindex, nofollow, noarchive`.
    * `GET /admin/does-not-exist` → genuine HTTP `404` (`404.html`, `X-Robots-Tag: noindex, nofollow`).
    * In browser: `/admin` and `/admin/` both load the GO CAB UK Staff Sign In form with zero console/hydration errors and zero dashboard data before login.
12. **`robots.txt` & `sitemap.xml`:** HTTP `200`; `robots.txt` includes `Disallow: /api/` and `Disallow: /admin/`; `sitemap.xml` lists all 45 public URLs and zero `/admin` URLs.
13. **True 404:** `GET /does-not-exist-test` → HTTP `404`, `404.html`, `X-Robots-Tag: noindex, nofollow`.

### Booking, Contact, Auth, CSRF & Admin Workflows
14. **Public booking submission:** One-way and return enquiries on `/book` return `201` (`GCU-...`) and persist in `customers`, `bookings` (with `customer_*_snapshot`), `journeys`, `booking_status_history`, and `audit_logs`. Repeat email does not overwrite master `customers` name/phone.
15. **Booking validation & abuse protection:** Past UK time (`Europe/London`), oversized passengers for Saloon (>4), invalid 6-digit phone, and filled honeypot `website` are rejected (`422` / `400`). Exceeding 8 submissions/10 min from one IP returns `429` with `Retry-After`.
16. **Contact submission:** `/contact-us` returns `201` (`MSG-...`) and persists in `contact_enquiries` + `audit_logs`.
17. **Auth & CSRF:** `GET /api/v1/roles` and `GET /api/v1/admin/bookings` without login → `401`. `POST /api/v1/auth/login` sets `HttpOnly; Secure; SameSite=Lax` cookie + `csrf_token`. `POST /api/v1/auth/logout` and `PATCH /api/v1/admin/bookings/{id}` without `X-CSRF-Token` → `403`; wrong `Origin` → `403`; valid request → `200`.
18. **SQL `ESCAPE '!'` search check:** Search bookings and contacts in `/admin` with `%`, `_`, and `!` characters to confirm literal matching on your exact MySQL/MariaDB SQL mode.
19. **Quotes & status updates:** Create a draft/sent quote and update booking/contact status; confirm `quotes`, `booking_status_history`, and `audit_logs` rows.
20. **Pre-public-launch content check:** Replace `src/data/siteConfig.ts` launch placeholders (phone, registered business address, opening hours) before opening publicly, and keep outbound email claims accurate until Phase 6 SMTP is configured.

---

## 10. Backup & Rollback Procedure

Before every deployment:

```bash
tar -czf /var/www/vhosts/<domain>/private/backups/httpdocs-$(date +%Y%m%d-%H%M).tar.gz -C /var/www/vhosts/<domain> httpdocs
mysqldump --single-transaction gocabuk_platform > /var/www/vhosts/<domain>/private/backups/db-$(date +%Y%m%d-%H%M).sql
```

To roll back:
1. Extract the previous `httpdocs-*.tar.gz` archive over `httpdocs/` (preserve `uploads/` if real media was added).
2. Re-import the matching `db-*.sql` dump if schema or data changed.
3. No other Plesk domains are affected.

---

## 11. Phase 5C–5F: Custom WordPress-Style CMS Deployment & Checks

> **Status: LOCAL ONLY — NOT DEPLOYED, PHP/MYSQL RUNTIME NOT TESTED LOCALLY.**

### 11.1 Database Migration Order (Add to Section 5)
Run over SSH using the migration/admin DB user **after** `001_initial_schema.sql` and `001_initial_seed.sql`:

```bash
# 1. Dry-run check first (zero DB writes)
php scripts/migrate.php --config=/var/www/vhosts/<domain>/private/config.php

# 2. Apply migrations 002 + 003 (adds CMS fields, preview tokens, patterns, media usage, description/credit) + CMS roles/permissions seed
php scripts/migrate.php --apply --seed --config=/var/www/vhosts/<domain>/private/config.php

# 3. Verify applied status
php scripts/migrate.php --status --config=/var/www/vhosts/<domain>/private/config.php
```

* `admin` role remains intentionally excluded from `backups.manage`.
* `cms.delete` is granted to `super_admin` and `admin` only.
* `editor` and `seo_manager` roles are added without overwriting customised existing role mappings.

### 11.2 Safe 45-Page Existing Route Importer (Dry-Run Default)
Upload `backend/scripts/import_existing_pages.php` and `backend/database/seeds/existing_45_pages_manifest.json` into `scripts/` (outside `httpdocs/`):

```bash
# Dry-run classification report (default — zero writes)
php scripts/import_existing_pages.php --config=/var/www/vhosts/<domain>/private/config.php

# Apply inside transactions (registers all 45 routes as prerender_static + is_locked_system_route = 1)
php scripts/import_existing_pages.php --apply --config=/var/www/vhosts/<domain>/private/config.php
```

* Never replaces any of the 45 existing public pages with incomplete CMS blocks.
* Existing CMS edits are never overwritten (`--refresh-unmodified` only refreshes untouched `meta_only`/`none` rows).

### 11.3 Additional PHP Extensions & Folder Permissions for Phase 5D–5F
* **Required for secure uploads:** `fileinfo` (magic-byte MIME verification), `dom` / `libxml` (`CmsRenderer::sanitizeCustomHtml`).
* **Optional for automatic resizing / WebP / AVIF:** `gd` or `imagick`. If unavailable on Plesk, uploads still validate magic bytes safely and report exact capability status inside **Media Library**.
* **Writable folders (outside `httpdocs/`):**
  * `private/cache/` (`0750`, used only when `cms.page_cache_enabled => true`)
  * `private/backups/` (`0750`, used by Super Admin manual CMS JSON snapshots)
* **Public uploads folder:** `httpdocs/uploads/` (`0755`) with `uploads/.htaccess` blocking script execution.

### 11.4 Additional Live CMS Checks to Run on Staging
1. Confirm all 45 existing routes render byte-for-byte intact in `prerender_static` mode.
2. Switch one test page (e.g. a non-critical page) to `seo_overlay_static`, edit SEO title/description, verify live `<head>` shows single canonical, updated `<title>`/`<meta name="description">`, and untouched `<body>` React hydration. Roll back to `prerender_static` afterwards.
3. Create a new CMS block page, preview it using an expiring `?preview=` link (confirm `X-Robots-Tag: noindex, nofollow` & `Cache-Control: no-store`), publish it, confirm live HTML includes GO CAB UK styling and appears in rebuilt `sitemap.xml`, then trash it and confirm genuine HTTP `404` (no stale static fallthrough).
4. Upload a test JPEG/PNG/WebP in Media Library, verify WebP/thumbnail capabilities banner, confirm uploading a `.svg` or renamed `.php` file is rejected (`422`), confirm deleting an image used on a published page returns HTTP `409`.
5. Confirm `admin` role cannot access `/api/v1/admin/backups` (`403`) while `super_admin` can.
6. Verify page cache stays disabled (`cms.page_cache_enabled => false`) until staging verification passes, and SMTP remains disabled (`mail.enabled => false`).


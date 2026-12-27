<?php

declare(strict_types=1);

namespace GoCab\Controllers;

use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\BlockSanitizer;
use GoCab\Core\CacheManager;
use GoCab\Core\Config;
use GoCab\Core\MediaUsageTracker;
use GoCab\Core\PreviewTokenManager;
use GoCab\Core\Response;
use GoCab\Core\SitemapGenerator;
use GoCab\Core\StaticContentExtractor;
use GoCab\Core\StaticPageManifest;
use PDO;

/**
 * GO CAB UK — Complete CMS Page Lifecycle, SEO Override, Preview & Revision Controller.
 *
 * Strict invariants:
 *   - All 45 imported system routes stay `prerender_static` until explicitly switched
 *     via verified `switchMode()` (`content_coverage === 'full_blocks'` required for `cms_blocks`).
 *   - Editing blocks on a published page stores work-in-progress inside `draft_blocks_json`
 *     so live `blocks_json` never changes until an explicit `publish()`.
 *   - Concurrent edits are prevented via optimistic locking (`lock_version` -> HTTP 409).
 *   - Preview tokens are CSPRNG, expiring, revocable, hashed only, never logged.
 */
final class CmsPageController
{
    private const ALLOWED_STATUSES = ['draft', 'scheduled', 'published', 'unpublished', 'archived', 'trashed'];
    private const ALLOWED_RENDER_MODES = ['prerender_static', 'seo_overlay_static', 'cms_blocks'];
    private const ALLOWED_PAGE_TYPES = ['static_override', 'cms_page', 'policy', 'landing'];
    private const ALLOWED_TEMPLATES = [
        'default', 'homepage', 'about', 'hub_airports', 'hub_destinations', 'hub_services',
        'airport_flagship', 'airport_detail', 'destination_detail', 'route_detail',
        'service_detail', 'fleet', 'booking', 'corporate', 'contact', 'policy', 'article', 'landing',
    ];

    public function __construct(
        private readonly PDO $pdo,
        private readonly Config $config,
        private readonly Auth $auth,
        private readonly AuditLogger $audit,
        private readonly MediaUsageTracker $mediaUsage,
        private readonly PreviewTokenManager $previewTokens,
        private readonly CacheManager $cache,
        private readonly SitemapGenerator $sitemap
    ) {
    }

    /**
     * Real database-backed CMS dashboard home summary (zero fabricated stats).
     */
    public function dashboard(): never
    {
        $user = $this->auth->requireAuth();
        $canViewCms = in_array('cms.view', $user['permissions'], true);
        $canViewSeo = in_array('seo.view', $user['permissions'], true);
        $canViewBookings = in_array('bookings.view', $user['permissions'], true);
        $canViewMedia = in_array('media.view', $user['permissions'], true)
            || in_array('media.manage', $user['permissions'], true)
            || in_array('cms.manage', $user['permissions'], true);

        $data = [
            'pages' => [
                'total' => 0,
                'published' => 0,
                'drafts' => 0,
                'scheduled' => 0,
                'unpublished' => 0,
                'trashed' => 0,
                'prerender_static' => 0,
                'seo_overlay_static' => 0,
                'cms_blocks' => 0,
            ],
            'media_count' => 0,
            'media_total' => 0,
            'patterns_total' => 0,
            'redirects_active' => 0,
            'bookings' => [
                'total' => 0,
                'new_enquiries' => 0,
            ],
            'bookings_new' => 0,
            'contacts_new' => 0,
            'recent_pages' => [],
            'recent_edits' => [],
            'recent_bookings' => [],
            'recent_contacts' => [],
            'health' => [
                'cache_enabled' => $this->cache->isEnabled(),
                'page_cache_enabled' => $this->cache->isEnabled(),
                'sitemap_auto_rebuild' => (bool) $this->config->get('cms.sitemap_auto_rebuild', false),
                'mail_enabled' => (bool) $this->config->get('mail.enabled', false),
                'smtp_enabled' => (bool) $this->config->get('mail.enabled', false),
                'gd_available' => extension_loaded('gd'),
                'imagick_available' => extension_loaded('imagick'),
                'webp_supported' => $this->detectWebpSupport(),
            ],
        ];

        if ($canViewCms) {
            $counts = $this->pdo->query(
                "SELECT
                    SUM(CASE WHEN deleted_at IS NULL AND status <> 'trashed' THEN 1 ELSE 0 END) AS total,
                    SUM(CASE WHEN status = 'published' AND deleted_at IS NULL THEN 1 ELSE 0 END) AS published,
                    SUM(CASE WHEN status = 'draft' AND deleted_at IS NULL THEN 1 ELSE 0 END) AS drafts,
                    SUM(CASE WHEN status = 'scheduled' AND deleted_at IS NULL THEN 1 ELSE 0 END) AS scheduled,
                    SUM(CASE WHEN status = 'unpublished' AND deleted_at IS NULL THEN 1 ELSE 0 END) AS unpublished,
                    SUM(CASE WHEN status = 'trashed' OR deleted_at IS NOT NULL THEN 1 ELSE 0 END) AS trashed,
                    SUM(CASE WHEN render_mode = 'prerender_static' THEN 1 ELSE 0 END) AS prerender_static,
                    SUM(CASE WHEN render_mode = 'seo_overlay_static' THEN 1 ELSE 0 END) AS seo_overlay_static,
                    SUM(CASE WHEN render_mode = 'cms_blocks' THEN 1 ELSE 0 END) AS cms_blocks
                 FROM cms_pages"
            )->fetch() ?: [];

            $data['pages'] = [
                'total' => (int) ($counts['total'] ?? 0),
                'published' => (int) ($counts['published'] ?? 0),
                'drafts' => (int) ($counts['drafts'] ?? 0),
                'scheduled' => (int) ($counts['scheduled'] ?? 0),
                'unpublished' => (int) ($counts['unpublished'] ?? 0),
                'trashed' => (int) ($counts['trashed'] ?? 0),
                'prerender_static' => (int) ($counts['prerender_static'] ?? 0),
                'seo_overlay_static' => (int) ($counts['seo_overlay_static'] ?? 0),
                'cms_blocks' => (int) ($counts['cms_blocks'] ?? 0),
            ];

            $recent = $this->pdo->query(
                'SELECT p.id, p.title, p.path, p.status, p.render_mode, p.updated_at, u.name AS updated_by_name
                 FROM cms_pages p
                 LEFT JOIN users u ON u.id = p.updated_by
                 ORDER BY p.updated_at DESC
                 LIMIT 8'
            )->fetchAll();
            $recentList = is_array($recent) ? $recent : [];
            $data['recent_pages'] = $recentList;
            $data['recent_edits'] = $recentList;

            $data['patterns_total'] = (int) $this->pdo->query(
                "SELECT COUNT(*) FROM cms_patterns WHERE status = 'active'"
            )->fetchColumn();
        }

        if ($canViewSeo) {
            $data['redirects_active'] = (int) $this->pdo->query(
                'SELECT COUNT(*) FROM cms_redirects WHERE is_active = 1'
            )->fetchColumn();
        }

        if ($canViewMedia) {
            $mediaCount = (int) $this->pdo->query('SELECT COUNT(*) FROM media_items')->fetchColumn();
            $data['media_count'] = $mediaCount;
            $data['media_total'] = $mediaCount;
        }

        if ($canViewBookings) {
            $bCounts = $this->pdo->query(
                "SELECT
                    COUNT(*) AS total,
                    SUM(CASE WHEN status = 'enquiry_received' THEN 1 ELSE 0 END) AS new_enquiries
                 FROM bookings"
            )->fetch() ?: [];
            $newEnquiries = (int) ($bCounts['new_enquiries'] ?? 0);
            $data['bookings'] = [
                'total' => (int) ($bCounts['total'] ?? 0),
                'new_enquiries' => $newEnquiries,
            ];
            $data['bookings_new'] = $newEnquiries;
            $data['contacts_new'] = (int) $this->pdo->query(
                "SELECT COUNT(*) FROM contact_enquiries WHERE status = 'new'"
            )->fetchColumn();

            $recentBookings = $this->pdo->query(
                'SELECT id, reference, customer_name_snapshot, customer_name_snapshot AS customer_name,
                        pickup_location, destination, pickup_date, status, created_at
                 FROM bookings ORDER BY id DESC LIMIT 5'
            )->fetchAll();
            $data['recent_bookings'] = is_array($recentBookings) ? $recentBookings : [];

            $recentContacts = $this->pdo->query(
                'SELECT id, reference, name, enquiry_type, status, created_at
                 FROM contact_enquiries ORDER BY id DESC LIMIT 5'
            )->fetchAll();
            $data['recent_contacts'] = is_array($recentContacts) ? $recentContacts : [];
        }

        Response::ok($data);
    }

    public function index(): never
    {
        $this->auth->requirePermission('cms.view');

        $q = trim((string) ($_GET['search'] ?? $_GET['q'] ?? ''));
        $status = trim((string) ($_GET['status'] ?? ''));
        $renderMode = trim((string) ($_GET['render_mode'] ?? ''));
        $pageType = trim((string) ($_GET['page_type'] ?? ''));
        $perPage = (int) ($_GET['per_page'] ?? $_GET['limit'] ?? 50);
        $limit = max(1, min(200, $perPage));
        $pageParam = isset($_GET['page']) && is_numeric($_GET['page']) ? max(1, (int) $_GET['page']) : null;
        $offset = $pageParam !== null ? ($pageParam - 1) * $limit : max(0, (int) ($_GET['offset'] ?? 0));
        $pageNum = $pageParam ?? ((int) floor($offset / $limit) + 1);

        $where = [];
        $params = [];

        if ($q !== '') {
            // Use unique placeholders for native PDO prepared statements (EMULATE_PREPARES = false)
            $like = '%' . $q . '%';
            $where[] = '(p.title LIKE :q1 OR p.slug LIKE :q2 OR p.path LIKE :q3 OR p.h1 LIKE :q4 OR s.seo_title LIKE :q5)';
            $params['q1'] = $like;
            $params['q2'] = $like;
            $params['q3'] = $like;
            $params['q4'] = $like;
            $params['q5'] = $like;
        }
        if ($status !== '' && in_array($status, self::ALLOWED_STATUSES, true)) {
            $where[] = 'p.status = :status';
            $params['status'] = $status;
        }
        if ($renderMode !== '' && in_array($renderMode, self::ALLOWED_RENDER_MODES, true)) {
            $where[] = 'p.render_mode = :render_mode';
            $params['render_mode'] = $renderMode;
        }
        if ($pageType !== '' && in_array($pageType, self::ALLOWED_PAGE_TYPES, true)) {
            $where[] = 'p.page_type = :page_type';
            $params['page_type'] = $pageType;
        }

        $whereSql = $where !== [] ? 'WHERE ' . implode(' AND ', $where) : '';

        // Load all existing DB canonical paths so manifest-backed rows never duplicate DB records
        $existingPathsRaw = $this->pdo->query('SELECT path FROM cms_pages')->fetchAll(PDO::FETCH_COLUMN);
        $existingPathsExact = [];
        $existingPathsNorm = [];
        $dbTotalCount = 0;
        foreach ($existingPathsRaw ?: [] as $ep) {
            $epStr = (string) $ep;
            $existingPathsExact[$epStr] = true;
            $existingPathsNorm[$epStr === '/' ? '/' : rtrim($epStr, '/')] = true;
            $dbTotalCount++;
        }

        $httpdocsDir = (string) $this->config->get('app.httpdocs_dir', dirname(__DIR__, 3));
        $manifestUnimported = [];
        $manifestUnimportedTotal = 0;
        $qLower = $q !== '' ? mb_strtolower($q, 'UTF-8') : '';

        foreach (StaticPageManifest::loadPages() as $entry) {
            $entryPath = (string) ($entry['path'] ?? '');
            $entryNorm = $entryPath === '/' ? '/' : rtrim($entryPath, '/');
            if ($entryPath === '' || isset($existingPathsExact[$entryPath]) || isset($existingPathsNorm[$entryNorm])) {
                continue;
            }
            $manifestUnimportedTotal++;

            $row = StaticPageManifest::toSummaryRow($entry, $httpdocsDir);
            if ($status !== '' && in_array($status, self::ALLOWED_STATUSES, true) && $row['status'] !== $status) {
                continue;
            }
            if ($renderMode !== '' && in_array($renderMode, self::ALLOWED_RENDER_MODES, true) && $row['render_mode'] !== $renderMode) {
                continue;
            }
            if ($pageType !== '' && in_array($pageType, self::ALLOWED_PAGE_TYPES, true) && $row['page_type'] !== $pageType) {
                continue;
            }
            if ($qLower !== '') {
                $haystack = mb_strtolower(
                    implode(' ', [
                        (string) $row['title'],
                        (string) $row['slug'],
                        (string) $row['path'],
                        (string) $row['h1'],
                        (string) ($row['seo_title'] ?? ''),
                    ]),
                    'UTF-8'
                );
                if (!str_contains($haystack, $qLower)) {
                    continue;
                }
            }
            $manifestUnimported[] = $row;
        }

        $formatDbRow = static function (array $row): array {
            $hasDraft = (bool) ($row['has_unpublished_draft'] ?? false);
            $row['id'] = (int) $row['id'];
            $row['parent_id'] = $row['parent_id'] !== null ? (int) $row['parent_id'] : null;
            $row['excerpt'] = $row['excerpt'] !== null ? (string) $row['excerpt'] : '';
            $row['is_locked_system_route'] = (bool) $row['is_locked_system_route'];
            $row['is_homepage'] = (bool) $row['is_homepage'];
            $row['is_manifest_only'] = false;
            $row['has_draft'] = $hasDraft;
            $row['has_unpublished_draft'] = $hasDraft;
            $row['lock_version'] = (int) $row['lock_version'];
            $row['sitemap_include'] = $row['sitemap_include'] !== null ? (bool) $row['sitemap_include'] : true;
            return $row;
        };

        $selectCols = "p.id, p.parent_id, p.slug, p.path, p.page_type, p.title, p.h1, p.excerpt, p.template,
                       p.render_mode, p.content_coverage, p.content_verified_at,
                       p.status, p.publish_at, p.deleted_at, p.is_locked_system_route, p.is_homepage,
                       p.lock_version, (p.draft_blocks_json IS NOT NULL) AS has_unpublished_draft,
                       p.created_at, p.updated_at, p.published_at, u.name AS updated_by_name,
                       s.seo_title, s.meta_description, s.robots_index, s.sitemap_include, s.focus_keyphrase";

        if ($manifestUnimported === []) {
            // Fast pure-SQL pagination once all matching manifest pages are already in DB or filtered out
            $countStmt = $this->pdo->prepare(
                "SELECT COUNT(*) FROM cms_pages p LEFT JOIN cms_seo_meta s ON s.page_id = p.id {$whereSql}"
            );
            $countStmt->execute($params);
            $total = (int) $countStmt->fetchColumn();

            $sql = "SELECT {$selectCols}
                    FROM cms_pages p
                    LEFT JOIN cms_seo_meta s ON s.page_id = p.id
                    LEFT JOIN users u ON u.id = p.updated_by
                    {$whereSql}
                    ORDER BY p.is_homepage DESC, p.path ASC
                    LIMIT :limit OFFSET :offset";
            $stmt = $this->pdo->prepare($sql);
            foreach ($params as $k => $v) {
                $stmt->bindValue(':' . $k, $v);
            }
            $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
            $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
            $stmt->execute();
            $rows = array_map($formatDbRow, $stmt->fetchAll());
        } else {
            // Merge matching DB rows with unimported manifest entries, sort, and paginate accurately
            $sql = "SELECT {$selectCols}
                    FROM cms_pages p
                    LEFT JOIN cms_seo_meta s ON s.page_id = p.id
                    LEFT JOIN users u ON u.id = p.updated_by
                    {$whereSql}
                    ORDER BY p.is_homepage DESC, p.path ASC";
            $stmt = $this->pdo->prepare($sql);
            foreach ($params as $k => $v) {
                $stmt->bindValue(':' . $k, $v);
            }
            $stmt->execute();
            $dbRows = array_map($formatDbRow, $stmt->fetchAll());

            $merged = array_merge($dbRows, $manifestUnimported);
            usort($merged, static function (array $a, array $b): int {
                $homeCmp = ((int) $b['is_homepage']) <=> ((int) $a['is_homepage']);
                if ($homeCmp !== 0) {
                    return $homeCmp;
                }
                return strcmp((string) $a['path'], (string) $b['path']);
            });
            $total = count($merged);
            $rows = array_slice($merged, $offset, $limit);
        }

        Response::ok([
            'pages' => $rows,
            'total' => $total,
            'page' => $pageNum,
            'per_page' => $limit,
            'limit' => $limit,
            'offset' => $offset,
            'db_count' => $dbTotalCount,
            'manifest_unimported_count' => $manifestUnimportedTotal,
        ]);
    }

    /**
     * Read-only lookup for one of the 45 existing public pages by canonical path.
     * Returns the persisted DB row if it exists, or a synthetic read-only manifest payload (no DB write).
     */
    public function showStaticPage(): never
    {
        $this->auth->requirePermission('cms.view');
        $rawPath = trim((string) ($_GET['path'] ?? ''));
        $entry = StaticPageManifest::findByPath($rawPath);
        if ($entry === null) {
            Response::error('not_found', 'Existing static page not found in manifest.', 404);
        }

        $canonicalPath = (string) $entry['path'];
        $existingId = $this->findPageIdByPath($canonicalPath);
        if ($existingId !== null) {
            Response::ok(['page' => $this->fetchFullPage($existingId)]);
        }

        $httpdocsDir = (string) $this->config->get('app.httpdocs_dir', dirname(__DIR__, 3));
        $domain = rtrim((string) $this->config->get('app.url', 'https://gocabuk.co.uk'), '/');
        Response::ok(['page' => StaticPageManifest::toDetailPayload($entry, $httpdocsDir, $domain)]);
    }

    /**
     * Safely imports one existing static public page's prerendered HTML into `draft_blocks_json`.
     * Creates ONLY that single page's `prerender_static` DB row if missing — live HTML stays untouched.
     */
    public function importStaticPageDraft(): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $body = Response::readJsonBody();
        $rawPath = trim((string) ($body['path'] ?? ''));
        $overwriteDraft = !empty($body['overwrite_draft']);

        $entry = StaticPageManifest::findByPath($rawPath);
        if ($entry === null) {
            Response::error('not_found', 'Existing static page not found in manifest.', 404);
        }

        $canonicalPath = (string) $entry['path'];
        $httpdocsDir = (string) $this->config->get('app.httpdocs_dir', dirname(__DIR__, 3));
        $extracted = StaticContentExtractor::extractFromRoute($httpdocsDir, $canonicalPath);
        if ($extracted['blocks'] === []) {
            Response::error(
                'extraction_empty',
                'Could not find editable content inside the prerendered HTML file for this route.',
                404
            );
        }

        $domain = rtrim((string) $this->config->get('app.url', 'https://gocabuk.co.uk'), '/');
        $blocksJson = json_encode($extracted['blocks'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        $nowUtc = gmdate('Y-m-d H:i:s');
        $createdRecord = false;

        $this->pdo->beginTransaction();
        try {
            $existing = $this->findRawPageByPathForUpdate($canonicalPath);
            if ($existing !== null) {
                $pageId = (int) $existing['id'];
                if (!$overwriteDraft && $existing['draft_blocks_json'] !== null && (string) $existing['draft_blocks_json'] !== '[]') {
                    $this->pdo->rollBack();
                    Response::error(
                        'draft_exists',
                        'This page already has draft content loaded. Confirm reload to replace the draft only.',
                        409
                    );
                }
                $h1 = $extracted['h1'] !== '' ? $extracted['h1'] : (string) $existing['h1'];
                $upd = $this->pdo->prepare(
                    "UPDATE cms_pages
                     SET draft_blocks_json = :draft_blocks,
                         draft_updated_at = :now,
                         draft_updated_by = :uid,
                         h1 = :h1,
                         content_coverage = 'full_blocks',
                         lock_version = lock_version + 1,
                         last_edited_note = 'Imported existing page content into draft',
                         updated_by = :uid2
                     WHERE id = :id"
                );
                $upd->execute([
                    'draft_blocks' => $blocksJson,
                    'now' => $nowUtc,
                    'uid' => (int) $user['id'],
                    'h1' => $h1,
                    'uid2' => (int) $user['id'],
                    'id' => $pageId,
                ]);
                $title = (string) $existing['title'];
                $featuredMediaId = $existing['featured_media_id'] !== null ? (int) $existing['featured_media_id'] : null;
                $liveBlocks = json_decode((string) ($existing['blocks_json'] ?? '[]'), true) ?: [];
                $this->syncInternalLinksOnly($pageId, BlockSanitizer::extractInternalLinks($extracted['blocks']));
            } else {
                $title = BlockSanitizer::sanitizePlainText($entry['title'] ?? $canonicalPath, 191);
                $h1 = $extracted['h1'] !== ''
                    ? $extracted['h1']
                    : BlockSanitizer::sanitizePlainText($entry['h1'] ?? $title, 191);
                $pageId = $this->insertManifestStaticRecord(
                    $entry,
                    $domain,
                    $title,
                    $h1,
                    $blocksJson,
                    $nowUtc,
                    (int) $user['id'],
                    BlockSanitizer::extractInternalLinks($extracted['blocks'])
                );
                $createdRecord = true;
                $featuredMediaId = null;
                $liveBlocks = [];
            }

            $this->mediaUsage->syncPage($pageId, false, $featuredMediaId, $liveBlocks, $extracted['blocks']);
            $this->recordRevision(
                $pageId,
                $title,
                $h1,
                $extracted['blocks'],
                $this->fetchSeoRow($pageId),
                'Imported existing page content into draft',
                (int) $user['id']
            );

            $this->pdo->commit();
            $this->audit->log((int) $user['id'], 'cms.static_content_imported', 'cms_page', (string) $pageId, null, [
                'path' => $canonicalPath,
                'created_record' => $createdRecord,
                'block_count' => count($extracted['blocks']),
                'image_count' => $extracted['image_count'],
                'faq_count' => $extracted['faq_count'],
            ]);

            Response::ok([
                'page' => $this->fetchFullPage($pageId),
                'created_record' => $createdRecord,
                'extracted' => [
                    'h1' => $h1,
                    'block_count' => count($extracted['blocks']),
                    'image_count' => $extracted['image_count'],
                    'faq_count' => $extracted['faq_count'],
                ],
            ]);
        } catch (\PDOException $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            if ((string) $e->getCode() === '23000') {
                Response::error('conflict', 'This page was just imported by another session. Reload to edit it.', 409);
            }
            $this->config->logError('Static draft import failed', $e);
            Response::error('server_error', 'Could not import existing page content.', 500);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('Static draft import failed', $e);
            Response::error('server_error', 'Could not import existing page content.', 500);
        }
    }

    /**
     * Saves draft metadata/SEO edits for a manifest-only existing page (creates ONLY that single
     * `prerender_static` DB record if absent; live public HTML stays untouched until explicit Publish).
     */
    public function saveStaticPageDraft(): never
    {
        $user = $this->auth->requireAuth();
        $canManage = in_array('cms.manage', $user['permissions'], true);
        $canEditSeo = in_array('seo.manage', $user['permissions'], true) || $canManage;
        if (!$canManage && !$canEditSeo) {
            Response::error('forbidden', 'You do not have permission to edit pages or SEO metadata.', 403);
        }

        $body = Response::readJsonBody(524288);
        $rawPath = trim((string) ($body['path'] ?? ''));
        $entry = StaticPageManifest::findByPath($rawPath);
        if ($entry === null) {
            Response::error('not_found', 'Existing static page not found in manifest.', 404);
        }

        $canonicalPath = (string) $entry['path'];
        $domain = rtrim((string) $this->config->get('app.url', 'https://gocabuk.co.uk'), '/');
        $nowUtc = gmdate('Y-m-d H:i:s');

        $title = array_key_exists('title', $body) && $canManage
            ? BlockSanitizer::sanitizePlainText($body['title'], 191)
            : BlockSanitizer::sanitizePlainText($entry['title'] ?? $canonicalPath, 191);
        if ($title === '') {
            Response::error('validation_error', 'Page title cannot be empty.', 422, ['title' => 'Required.']);
        }
        $h1 = array_key_exists('h1', $body) && $canManage
            ? BlockSanitizer::sanitizePlainText($body['h1'], 191)
            : BlockSanitizer::sanitizePlainText($entry['h1'] ?? $title, 191);
        $excerpt = array_key_exists('excerpt', $body) && $canManage
            ? BlockSanitizer::sanitizePlainText($body['excerpt'], 1000)
            : '';
        $featuredMediaId = (array_key_exists('featured_media_id', $body) && $canManage && is_numeric($body['featured_media_id']) && (int) $body['featured_media_id'] > 0)
            ? (int) $body['featured_media_id']
            : null;
        $changeNote = BlockSanitizer::sanitizePlainText($body['change_note'] ?? 'Draft saved', 255);

        $draftBlocks = null;
        $draftBlocksJson = null;
        $internalLinks = [];
        if ($canManage && array_key_exists('blocks_json', $body) && is_array($body['blocks_json']) && $body['blocks_json'] !== []) {
            $sanitized = BlockSanitizer::sanitizeBlocks($body['blocks_json']);
            $draftBlocks = $sanitized['blocks'];
            $draftBlocksJson = json_encode($draftBlocks, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
            $internalLinks = BlockSanitizer::extractInternalLinks($draftBlocks);
        }

        $this->pdo->beginTransaction();
        try {
            $existing = $this->findRawPageByPathForUpdate($canonicalPath);
            if ($existing !== null) {
                $pageId = (int) $existing['id'];
                if ($canManage) {
                    $sets = [
                        'title = :title',
                        'h1 = :h1',
                        'excerpt = :excerpt',
                        'featured_media_id = :featured_media_id',
                        'lock_version = lock_version + 1',
                        'last_edited_note = :note',
                        'updated_by = :uid',
                    ];
                    $execParams = [
                        'title' => $title,
                        'h1' => $h1 !== '' ? $h1 : $title,
                        'excerpt' => $excerpt !== '' ? $excerpt : null,
                        'featured_media_id' => $featuredMediaId,
                        'note' => $changeNote,
                        'uid' => (int) $user['id'],
                        'id' => $pageId,
                    ];
                    if ($draftBlocksJson !== null) {
                        $sets[] = 'draft_blocks_json = :draft_blocks';
                        $sets[] = 'draft_updated_at = :draft_at';
                        $sets[] = 'draft_updated_by = :draft_uid';
                        $execParams['draft_blocks'] = $draftBlocksJson;
                        $execParams['draft_at'] = $nowUtc;
                        $execParams['draft_uid'] = (int) $user['id'];
                    }
                    $upd = $this->pdo->prepare('UPDATE cms_pages SET ' . implode(', ', $sets) . ' WHERE id = :id');
                    $upd->execute($execParams);
                }
            } else {
                $pageId = $this->insertManifestStaticRecord(
                    $entry,
                    $domain,
                    $title,
                    $h1 !== '' ? $h1 : $title,
                    $draftBlocksJson,
                    $nowUtc,
                    (int) $user['id'],
                    $internalLinks,
                    $excerpt,
                    $featuredMediaId
                );
            }

            if ($canEditSeo && isset($body['seo']) && is_array($body['seo'])) {
                $seoPayload = $body['seo'];
                if ($internalLinks !== []) {
                    $seoPayload['internal_links'] = $internalLinks;
                }
                $this->upsertSeoMeta($pageId, $title, $canonicalPath, $domain, $seoPayload, false);
            }

            $this->recordRevision(
                $pageId,
                $title,
                $h1 !== '' ? $h1 : $title,
                $draftBlocks ?? [],
                $this->fetchSeoRow($pageId),
                $changeNote !== '' ? $changeNote : 'Draft saved',
                (int) $user['id']
            );

            $this->pdo->commit();
            $this->audit->log((int) $user['id'], 'cms.static_draft_saved', 'cms_page', (string) $pageId, null, [
                'path' => $canonicalPath,
                'has_blocks' => $draftBlocks !== null,
            ]);

            $savedPage = $this->fetchFullPage($pageId);
            Response::ok([
                'id' => $pageId,
                'lock_version' => (int) ($savedPage['lock_version'] ?? 1),
                'draft_saved' => true,
                'page' => $savedPage,
            ]);
        } catch (\PDOException $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            if ((string) $e->getCode() === '23000') {
                Response::error('conflict', 'This page was saved by another session. Reload to edit it.', 409);
            }
            $this->config->logError('Static draft save failed', $e);
            Response::error('server_error', 'Could not save draft.', 500);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('Static draft save failed', $e);
            Response::error('server_error', 'Could not save draft.', 500);
        }
    }

    /** @param array<string, string> $params */
    public function show(array $params): never
    {
        $this->auth->requirePermission('cms.view');
        $id = $this->requireId($params['id'] ?? '');

        $page = $this->fetchFullPage($id);
        if ($page === null) {
            Response::error('not_found', 'CMS page not found.', 404);
        }

        Response::ok(['page' => $page]);
    }

    public function store(): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $body = Response::readJsonBody(524288);

        $title = BlockSanitizer::sanitizePlainText($body['title'] ?? '', 191);
        $h1 = BlockSanitizer::sanitizePlainText($body['h1'] ?? $title, 191);
        if ($title === '') {
            Response::error('validation_error', 'Page title is required.', 422, ['title' => 'Enter a page title.']);
        }

        $rawSlug = (string) ($body['slug'] ?? $title);
        $slug = $this->slugify($rawSlug);
        if ($slug === '' || in_array($slug, ['admin', 'api', 'app', 'assets', 'uploads', 'private'], true)) {
            Response::error('validation_error', 'Choose a valid URL slug (reserved paths like admin/api are blocked).', 422, ['slug' => 'Invalid or reserved slug.']);
        }

        $parentId = isset($body['parent_id']) && is_numeric($body['parent_id']) && (int) $body['parent_id'] > 0
            ? (int) $body['parent_id']
            : null;
        $path = $this->buildCanonicalPath($slug, $parentId, false);
        if ($this->pathExists($path) || StaticPageManifest::hasPathConflict($path)) {
            Response::error('slug_conflict', 'A page with this URL path already exists.', 409, ['slug' => 'URL path already in use.']);
        }

        $pageType = in_array(($body['page_type'] ?? 'cms_page'), ['cms_page', 'policy', 'landing'], true)
            ? (string) $body['page_type']
            : 'cms_page';
        $template = in_array(($body['template'] ?? 'default'), self::ALLOWED_TEMPLATES, true)
            ? (string) $body['template']
            : 'default';
        $excerpt = BlockSanitizer::sanitizePlainText($body['excerpt'] ?? '', 1000);
        $featuredMediaId = isset($body['featured_media_id']) && is_numeric($body['featured_media_id']) && (int) $body['featured_media_id'] > 0
            ? (int) $body['featured_media_id']
            : null;

        $rawBlocks = $body['blocks'] ?? $body['blocks_json'] ?? [];
        $sanitized = BlockSanitizer::sanitizeBlocks(is_array($rawBlocks) ? $rawBlocks : []);
        $blocksJson = json_encode($sanitized['blocks'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        $internalLinks = BlockSanitizer::extractInternalLinks($sanitized['blocks']);
        $domain = rtrim((string) $this->config->get('app.url', 'https://gocabuk.co.uk'), '/');

        $this->pdo->beginTransaction();
        try {
            $ins = $this->pdo->prepare(
                "INSERT INTO cms_pages
                    (parent_id, slug, path, page_type, title, h1, excerpt, featured_media_id,
                     blocks_json, template, render_mode, content_coverage, content_verified_at,
                     status, is_locked_system_route, is_homepage, lock_version, created_by, updated_by)
                 VALUES
                    (:parent_id, :slug, :path, :page_type, :title, :h1, :excerpt, :featured_media_id,
                     :blocks_json, :template, 'cms_blocks', 'full_blocks', NULL,
                     'draft', 0, 0, 1, :uid, :uid2)"
            );
            $ins->execute([
                'parent_id' => $parentId,
                'slug' => $slug,
                'path' => $path,
                'page_type' => $pageType,
                'title' => $title,
                'h1' => $h1 !== '' ? $h1 : $title,
                'excerpt' => $excerpt !== '' ? $excerpt : null,
                'featured_media_id' => $featuredMediaId,
                'blocks_json' => $blocksJson,
                'template' => $template,
                'uid' => (int) $user['id'],
                'uid2' => (int) $user['id'],
            ]);
            $pageId = (int) $this->pdo->lastInsertId();

            $seoInput = is_array($body['seo'] ?? null) ? $body['seo'] : [];
            $seoInput['internal_links'] = $internalLinks;
            $this->upsertSeoMeta($pageId, $title, $path, $domain, $seoInput, false);
            $this->recordRevision($pageId, $title, $h1, $sanitized['blocks'], $this->fetchSeoRow($pageId), 'Initial draft created', (int) $user['id']);
            $this->mediaUsage->syncPage($pageId, false, $featuredMediaId, $sanitized['blocks'], null);

            $this->pdo->commit();
            $this->audit->log((int) $user['id'], 'cms.page_created', 'cms_page', (string) $pageId, null, ['path' => $path, 'title' => $title]);

            $created = $this->fetchFullPage($pageId);
            Response::ok([
                'id' => $pageId,
                'path' => $path,
                'status' => 'draft',
                'page' => $created,
                'warnings' => $sanitized['warnings'],
            ], 201);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('CMS page create failed', $e);
            Response::error('server_error', 'Could not create page.', 500);
        }
    }

    /** @param array<string, string> $params */
    public function update(array $params): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $id = $this->requireId($params['id'] ?? '');
        $body = Response::readJsonBody(524288);

        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }

        // Optimistic concurrency check (no silent overwrites!)
        $expectedVersion = isset($body['lock_version']) ? (int) $body['lock_version'] : 0;
        if ($expectedVersion <= 0 || $expectedVersion !== (int) $existing['lock_version']) {
            Response::error(
                'version_conflict',
                'This page was updated by another session. Reload to avoid overwriting newer changes.',
                409
            );
        }

        $isPublished = (string) $existing['status'] === 'published';
        $isLocked = (bool) $existing['is_locked_system_route'];
        $title = array_key_exists('title', $body) ? BlockSanitizer::sanitizePlainText($body['title'], 191) : (string) $existing['title'];
        $h1 = array_key_exists('h1', $body) ? BlockSanitizer::sanitizePlainText($body['h1'], 191) : (string) $existing['h1'];
        if ($title === '') {
            Response::error('validation_error', 'Page title cannot be empty.', 422, ['title' => 'Required.']);
        }

        $excerpt = array_key_exists('excerpt', $body) ? BlockSanitizer::sanitizePlainText($body['excerpt'], 1000) : (string) ($existing['excerpt'] ?? '');
        $template = (isset($body['template']) && in_array((string) $body['template'], self::ALLOWED_TEMPLATES, true))
            ? (string) $body['template']
            : (string) $existing['template'];
        $featuredMediaId = array_key_exists('featured_media_id', $body)
            ? ((is_numeric($body['featured_media_id']) && (int) $body['featured_media_id'] > 0) ? (int) $body['featured_media_id'] : null)
            : ($existing['featured_media_id'] !== null ? (int) $existing['featured_media_id'] : null);
        $changeNote = BlockSanitizer::sanitizePlainText($body['change_note'] ?? 'Draft saved', 255);

        // Slug / path change (blocked on locked system routes unless explicitly allowed via redirects)
        $newSlug = (string) $existing['slug'];
        $newPath = (string) $existing['path'];
        $newParentId = $existing['parent_id'] !== null ? (int) $existing['parent_id'] : null;
        if (!$isLocked && (array_key_exists('slug', $body) || array_key_exists('parent_id', $body))) {
            if (array_key_exists('parent_id', $body)) {
                $newParentId = (is_numeric($body['parent_id']) && (int) $body['parent_id'] > 0 && (int) $body['parent_id'] !== $id)
                    ? (int) $body['parent_id']
                    : null;
            }
            if (array_key_exists('slug', $body)) {
                $candidateSlug = $this->slugify((string) $body['slug']);
                if ($candidateSlug === '' || in_array($candidateSlug, ['admin', 'api', 'app', 'assets', 'uploads', 'private'], true)) {
                    Response::error('validation_error', 'Invalid or reserved slug.', 422, ['slug' => 'Choose a valid slug.']);
                }
                $newSlug = $candidateSlug;
            }
            $newPath = $this->buildCanonicalPath($newSlug, $newParentId, false);
            if ($newPath !== (string) $existing['path'] && ($this->pathExists($newPath, $id) || StaticPageManifest::hasPathConflict($newPath))) {
                Response::error('slug_conflict', 'Another page already uses that URL path.', 409, ['slug' => 'Path already exists.']);
            }
        }

        $warnings = [];
        $saveAsDraftBlocks = false;
        $updatedBlocks = null;
        $hasBlocksPayload = (array_key_exists('blocks', $body) && is_array($body['blocks']))
            || (array_key_exists('blocks_json', $body) && is_array($body['blocks_json']));
        if ($hasBlocksPayload) {
            $rawBlocks = array_key_exists('blocks', $body) && is_array($body['blocks']) ? $body['blocks'] : $body['blocks_json'];
            $sanitized = BlockSanitizer::sanitizeBlocks($rawBlocks);
            $warnings = $sanitized['warnings'];
            $updatedBlocks = $sanitized['blocks'];
            $explicitSaveAsDraft = array_key_exists('save_as_draft', $body) ? (bool) $body['save_as_draft'] : null;
            // CRITICAL: editing blocks on a published/static page writes to draft_blocks_json so live site stays untouched until explicit Publish
            $saveAsDraftBlocks = $explicitSaveAsDraft === true
                || $isPublished
                || (string) $existing['render_mode'] !== 'cms_blocks';
        }

        $nowUtc = gmdate('Y-m-d H:i:s');
        $this->pdo->beginTransaction();
        try {
            $sets = [
                'title = :title',
                'h1 = :h1',
                'excerpt = :excerpt',
                'featured_media_id = :featured_media_id',
                'template = :template',
                'slug = :slug',
                'path = :path',
                'parent_id = :parent_id',
                'lock_version = lock_version + 1',
                'last_edited_note = :note',
                'updated_by = :uid',
            ];
            $execParams = [
                'title' => $title,
                'h1' => $h1 !== '' ? $h1 : $title,
                'excerpt' => $excerpt !== '' ? $excerpt : null,
                'featured_media_id' => $featuredMediaId,
                'template' => $template,
                'slug' => $newSlug,
                'path' => $newPath,
                'parent_id' => $newParentId,
                'note' => $changeNote,
                'uid' => (int) $user['id'],
                'id' => $id,
                'ver' => $expectedVersion,
            ];

            if ($updatedBlocks !== null) {
                $encoded = json_encode($updatedBlocks, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
                if ($saveAsDraftBlocks) {
                    $sets[] = 'draft_blocks_json = :draft_blocks';
                    $sets[] = 'draft_updated_at = :draft_at';
                    $sets[] = 'draft_updated_by = :draft_uid';
                    $execParams['draft_blocks'] = $encoded;
                    $execParams['draft_at'] = $nowUtc;
                    $execParams['draft_uid'] = (int) $user['id'];
                } else {
                    $sets[] = 'blocks_json = :live_blocks';
                    $sets[] = 'content_coverage = :coverage';
                    $execParams['live_blocks'] = $encoded;
                    $execParams['coverage'] = count($updatedBlocks) > 0 ? 'full_blocks' : 'none';
                }
            }

            $sql = 'UPDATE cms_pages SET ' . implode(', ', $sets) . ' WHERE id = :id AND lock_version = :ver';
            $upd = $this->pdo->prepare($sql);
            $upd->execute($execParams);

            if ($upd->rowCount() === 0) {
                $this->pdo->rollBack();
                Response::error('version_conflict', 'Concurrent update detected. Please reload.', 409);
            }

            // Record auto-redirect if a published non-locked page changed URL
            $oldPath = (string) $existing['path'];
            if ($isPublished && $newPath !== $oldPath) {
                $this->createSlugRedirect($oldPath, $newPath, (int) $user['id']);
                $this->cache->invalidatePage($oldPath);
            }

            if (isset($body['seo']) && is_array($body['seo']) && in_array('seo.manage', $user['permissions'], true)) {
                $domain = rtrim((string) $this->config->get('app.url', 'https://gocabuk.co.uk'), '/');
                $seoPayload = $body['seo'];
                if ($updatedBlocks !== null) {
                    $seoPayload['internal_links'] = BlockSanitizer::extractInternalLinks($updatedBlocks);
                }
                $this->upsertSeoMeta($id, $title, $newPath, $domain, $seoPayload, $isPublished);
            } elseif ($updatedBlocks !== null) {
                $this->syncInternalLinksOnly($id, BlockSanitizer::extractInternalLinks($updatedBlocks));
            }

            $liveBlocksArr = json_decode((string) ($saveAsDraftBlocks ? $existing['blocks_json'] : ($encoded ?? $existing['blocks_json'])), true) ?: [];
            $draftBlocksArr = $saveAsDraftBlocks ? $updatedBlocks : (json_decode((string) ($existing['draft_blocks_json'] ?? 'null'), true) ?: null);

            $this->mediaUsage->syncPage($id, $isPublished, $featuredMediaId, $liveBlocksArr, is_array($draftBlocksArr) ? $draftBlocksArr : null);
            $this->recordRevision(
                $id,
                $title,
                $h1,
                $updatedBlocks ?? $liveBlocksArr,
                $this->fetchSeoRow($id),
                $changeNote !== '' ? $changeNote : 'Saved update',
                (int) $user['id']
            );

            $this->pdo->commit();
            $this->cache->invalidatePage($newPath);
            $this->audit->log((int) $user['id'], 'cms.page_updated', 'cms_page', (string) $id, ['path' => $oldPath], ['path' => $newPath, 'draft_isolated' => $saveAsDraftBlocks]);

            $updatedPage = $this->fetchFullPage($id);
            Response::ok([
                'id' => $id,
                'lock_version' => (int) ($updatedPage['lock_version'] ?? ($expectedVersion + 1)),
                'draft_saved' => $saveAsDraftBlocks,
                'page' => $updatedPage,
                'warnings' => $warnings,
            ]);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('CMS page update failed', $e);
            Response::error('server_error', 'Could not save page changes.', 500);
        }
    }

    /** @param array<string, string> $params */
    public function updateSeo(array $params): never
    {
        $user = $this->auth->requirePermission('seo.manage');
        $id = $this->requireId($params['id'] ?? '');
        $body = Response::readJsonBody();

        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }

        $domain = rtrim((string) $this->config->get('app.url', 'https://gocabuk.co.uk'), '/');
        $this->pdo->beginTransaction();
        try {
            $this->upsertSeoMeta($id, (string) $existing['title'], (string) $existing['path'], $domain, $body, (string) $existing['status'] === 'published');

            // Optionally opt a prerender_static page into safe seo_overlay_static (never touches body!)
            $enableOverlay = !empty($body['enable_seo_overlay']);
            if ($enableOverlay && (string) $existing['render_mode'] === 'prerender_static') {
                $upd = $this->pdo->prepare(
                    "UPDATE cms_pages SET render_mode = 'seo_overlay_static', lock_version = lock_version + 1, updated_by = :uid WHERE id = :id"
                );
                $upd->execute(['uid' => (int) $user['id'], 'id' => $id]);
            }

            $this->pdo->commit();
            $this->cache->invalidatePage((string) $existing['path']);
            $this->maybeRebuildSitemap();
            $this->audit->log((int) $user['id'], 'cms.seo_updated', 'cms_page', (string) $id, null, [
                'path' => $existing['path'],
                'overlay_enabled' => $enableOverlay,
            ]);

            Response::ok(['page' => $this->fetchFullPage($id)]);
        } catch (\InvalidArgumentException $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            Response::error('validation_error', $e->getMessage(), 422);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('CMS SEO update failed', $e);
            Response::error('server_error', 'Could not update SEO metadata.', 500);
        }
    }

    /** @param array<string, string> $params */
    public function publish(array $params): never
    {
        $user = $this->auth->requirePermission('cms.publish');
        $id = $this->requireId($params['id'] ?? '');
        $body = Response::readJsonBody();

        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }

        $renderMode = (string) $existing['render_mode'];
        $confirmContentLive = !empty($body['confirm_content_live']);
        $publishMode = (string) ($body['publish_mode'] ?? 'keep');
        $hasDraft = $existing['draft_blocks_json'] !== null;
        $targetBlocksJson = $hasDraft ? (string) $existing['draft_blocks_json'] : (string) $existing['blocks_json'];
        $targetBlocks = json_decode($targetBlocksJson, true);
        if (!is_array($targetBlocks)) {
            $targetBlocks = [];
        }

        // Allow explicitly publishing edited content blocks for an imported static page ONLY when
        // substantive blocks exist and the editor explicitly confirmed publishing content live.
        $promoteToCmsBlocks = false;
        if (($confirmContentLive || $publishMode === 'cms_blocks') && $renderMode !== 'cms_blocks') {
            if (!BlockSanitizer::hasSubstantiveBlocks($targetBlocks)) {
                Response::error(
                    'empty_content',
                    'Load or add page content blocks before publishing block content over a protected static page.',
                    422
                );
            }
            $promoteToCmsBlocks = true;
            $renderMode = 'cms_blocks';
        } elseif ($publishMode === 'seo_overlay' && $renderMode === 'prerender_static') {
            $renderMode = 'seo_overlay_static';
        }

        // Hard safety gate: never downgrade an existing prerendered static page to blank/incomplete CMS blocks
        if ($renderMode === 'cms_blocks' && (bool) $existing['is_locked_system_route'] && $existing['content_verified_at'] === null && !$promoteToCmsBlocks) {
            Response::error(
                'verification_required',
                'System pages must be fully converted and verified before publishing in cms_blocks mode.',
                409
            );
        }

        $scheduleAt = isset($body['publish_at']) && is_string($body['publish_at']) && trim($body['publish_at']) !== ''
            ? trim($body['publish_at'])
            : null;
        $nowUtc = gmdate('Y-m-d H:i:s');
        $newStatus = 'published';
        $publishAtDb = null;

        if ($scheduleAt !== null) {
            $ts = strtotime($scheduleAt);
            if ($ts === false) {
                Response::error('validation_error', 'Invalid schedule date/time.', 422);
            }
            $publishAtDb = gmdate('Y-m-d H:i:s', $ts);
            if ($publishAtDb > $nowUtc) {
                $newStatus = 'scheduled';
            }
        }

        $this->pdo->beginTransaction();
        try {
            if ($renderMode === 'cms_blocks') {
                $verifiedAt = $promoteToCmsBlocks ? $nowUtc : $existing['content_verified_at'];
                $verifiedBy = $promoteToCmsBlocks ? (int) $user['id'] : $existing['content_verified_by'];
                $upd = $this->pdo->prepare(
                    "UPDATE cms_pages
                     SET blocks_json = :blocks, draft_blocks_json = NULL, draft_updated_at = NULL, draft_updated_by = NULL,
                         render_mode = 'cms_blocks', content_coverage = :coverage,
                         content_verified_at = :vat, content_verified_by = :vby,
                         status = :status, publish_at = :pub_at, published_at = COALESCE(published_at, :now),
                         deleted_at = NULL, lock_version = lock_version + 1, updated_by = :uid
                     WHERE id = :id"
                );
                $upd->execute([
                    'blocks' => $targetBlocksJson,
                    'coverage' => count($targetBlocks) > 0 ? 'full_blocks' : (string) $existing['content_coverage'],
                    'vat' => $verifiedAt,
                    'vby' => $verifiedBy,
                    'status' => $newStatus,
                    'pub_at' => $publishAtDb,
                    'now' => $nowUtc,
                    'uid' => (int) $user['id'],
                    'id' => $id,
                ]);
            } else {
                // Static / SEO-overlay pages publish status & SEO only — never replace HTML body with empty blocks
                $upd = $this->pdo->prepare(
                    "UPDATE cms_pages
                     SET render_mode = :rmode, status = :status, publish_at = :pub_at, published_at = COALESCE(published_at, :now),
                         deleted_at = NULL, lock_version = lock_version + 1, updated_by = :uid
                     WHERE id = :id"
                );
                $upd->execute([
                    'rmode' => $renderMode,
                    'status' => $newStatus,
                    'pub_at' => $publishAtDb,
                    'now' => $nowUtc,
                    'uid' => (int) $user['id'],
                    'id' => $id,
                ]);
            }

            $this->mediaUsage->syncPage(
                $id,
                $newStatus === 'published',
                $existing['featured_media_id'] !== null ? (int) $existing['featured_media_id'] : null,
                $renderMode === 'cms_blocks' ? $targetBlocks : [],
                null
            );
            $changeNote = BlockSanitizer::sanitizePlainText(
                $body['change_note'] ?? ($newStatus === 'scheduled' ? "Scheduled for {$publishAtDb} UTC" : 'Published live'),
                255
            );
            $this->recordRevision(
                $id,
                (string) $existing['title'],
                (string) $existing['h1'],
                $targetBlocks,
                $this->fetchSeoRow($id),
                $changeNote !== '' ? $changeNote : 'Published live',
                (int) $user['id']
            );

            $this->pdo->commit();
            $this->cache->invalidatePage((string) $existing['path']);
            $this->maybeRebuildSitemap();
            $this->audit->log((int) $user['id'], 'cms.page_published', 'cms_page', (string) $id, ['status' => $existing['status'], 'render_mode' => $existing['render_mode']], ['status' => $newStatus, 'render_mode' => $renderMode]);

            $publishedPage = $this->fetchFullPage($id);
            Response::ok(['id' => $id, 'status' => $newStatus, 'page' => $publishedPage]);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('CMS publish failed', $e);
            Response::error('server_error', 'Could not publish page.', 500);
        }
    }

    /** @param array<string, string> $params */
    public function unpublish(array $params): never
    {
        $user = $this->auth->requirePermission('cms.publish');
        $id = $this->requireId($params['id'] ?? '');
        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }
        if ((bool) $existing['is_locked_system_route'] && !in_array('super_admin', $user['roles'], true) && !in_array('admin', $user['roles'], true)) {
            Response::error('forbidden', 'Only Administrators can unpublish core system routes.', 403);
        }

        $this->changeStatus($id, $existing, 'unpublished', (int) $user['id'], 'cms.page_unpublished', false);
    }

    /** @param array<string, string> $params */
    public function archive(array $params): never
    {
        $user = $this->auth->requirePermission('cms.publish');
        $id = $this->requireId($params['id'] ?? '');
        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }
        $this->changeStatus($id, $existing, 'archived', (int) $user['id'], 'cms.page_archived', false);
    }

    /** @param array<string, string> $params */
    public function trash(array $params): never
    {
        $user = $this->auth->requirePermission('cms.delete');
        $id = $this->requireId($params['id'] ?? '');
        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }
        if ((bool) $existing['is_locked_system_route']) {
            Response::error('locked_route', 'Core system routes cannot be moved to trash. Unpublish only if intentionally retiring a page.', 409);
        }
        $this->changeStatus($id, $existing, 'trashed', (int) $user['id'], 'cms.page_trashed', true);
    }

    /** @param array<string, string> $params */
    public function restore(array $params): never
    {
        $user = $this->auth->requirePermission('cms.delete');
        $id = $this->requireId($params['id'] ?? '');
        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }

        $upd = $this->pdo->prepare(
            "UPDATE cms_pages SET status = 'draft', deleted_at = NULL, lock_version = lock_version + 1, updated_by = :uid WHERE id = :id"
        );
        $upd->execute(['uid' => (int) $user['id'], 'id' => $id]);
        $this->cache->invalidatePage((string) $existing['path']);
        $this->audit->log((int) $user['id'], 'cms.page_restored', 'cms_page', (string) $id, ['status' => $existing['status']], ['status' => 'draft']);

        Response::ok(['page' => $this->fetchFullPage($id)]);
    }

    /** @param array<string, string> $params */
    public function duplicate(array $params): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $id = $this->requireId($params['id'] ?? '');
        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }

        $newSlug = $this->uniqueSlug((string) $existing['slug'] . '-copy');
        $newPath = $this->buildCanonicalPath($newSlug, null, false);
        $newTitle = mb_substr((string) $existing['title'] . ' (Copy)', 0, 191, 'UTF-8');

        $this->pdo->beginTransaction();
        try {
            $ins = $this->pdo->prepare(
                "INSERT INTO cms_pages
                    (parent_id, slug, path, page_type, title, h1, excerpt, featured_media_id,
                     blocks_json, template, render_mode, content_coverage, status,
                     is_locked_system_route, is_homepage, lock_version, created_by, updated_by)
                 VALUES
                    (NULL, :slug, :path, 'cms_page', :title, :h1, :excerpt, :featured_media_id,
                     :blocks, :template, 'cms_blocks', :coverage, 'draft',
                     0, 0, 1, :uid, :uid2)"
            );
            $sourceBlocks = (string) ($existing['draft_blocks_json'] ?? $existing['blocks_json']);
            $ins->execute([
                'slug' => $newSlug,
                'path' => $newPath,
                'title' => $newTitle,
                'h1' => (string) $existing['h1'],
                'excerpt' => $existing['excerpt'],
                'featured_media_id' => $existing['featured_media_id'],
                'blocks' => $sourceBlocks,
                'template' => (string) $existing['template'],
                'coverage' => ($sourceBlocks !== '' && $sourceBlocks !== '[]') ? 'full_blocks' : 'none',
                'uid' => (int) $user['id'],
                'uid2' => (int) $user['id'],
            ]);
            $newId = (int) $this->pdo->lastInsertId();
            $domain = rtrim((string) $this->config->get('app.url', 'https://gocabuk.co.uk'), '/');
            $this->upsertSeoMeta($newId, $newTitle, $newPath, $domain, [], false);
            $this->pdo->commit();
            $this->audit->log((int) $user['id'], 'cms.page_duplicated', 'cms_page', (string) $newId, ['source_id' => $id], ['path' => $newPath]);

            $duplicated = $this->fetchFullPage($newId);
            Response::ok([
                'id' => $newId,
                'path' => $newPath,
                'title' => $newTitle,
                'page' => $duplicated,
            ], 201);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('CMS duplicate failed', $e);
            Response::error('server_error', 'Could not duplicate page.', 500);
        }
    }

    /** @param array<string, string> $params */
    public function switchMode(array $params): never
    {
        $user = $this->auth->requirePermission('cms.publish');
        $id = $this->requireId($params['id'] ?? '');
        $body = Response::readJsonBody();
        $mode = (string) ($body['render_mode'] ?? '');

        if (!in_array($mode, self::ALLOWED_RENDER_MODES, true)) {
            Response::error('validation_error', 'Invalid render mode.', 422);
        }
        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }

        $confirmed = !empty($body['confirm_verified']) || !empty($body['confirm_override']);
        if ($mode === 'cms_blocks' && (bool) $existing['is_locked_system_route']) {
            if ((string) $existing['content_coverage'] !== 'full_blocks' || !$confirmed) {
                Response::error(
                    'verification_required',
                    'Existing system pages stay protected on prerender_static / seo_overlay_static until content is loaded and verified.',
                    409
                );
            }
        }

        $verifiedAt = ($mode === 'cms_blocks' && $confirmed) ? gmdate('Y-m-d H:i:s') : $existing['content_verified_at'];
        $verifiedBy = ($mode === 'cms_blocks' && $confirmed) ? (int) $user['id'] : $existing['content_verified_by'];

        $upd = $this->pdo->prepare(
            'UPDATE cms_pages
             SET render_mode = :mode, content_verified_at = :vat, content_verified_by = :vby,
                 lock_version = lock_version + 1, updated_by = :uid
             WHERE id = :id'
        );
        $upd->execute([
            'mode' => $mode,
            'vat' => $verifiedAt,
            'vby' => $verifiedBy,
            'uid' => (int) $user['id'],
            'id' => $id,
        ]);

        $this->cache->invalidatePage((string) $existing['path']);
        $this->audit->log((int) $user['id'], 'cms.render_mode_changed', 'cms_page', (string) $id, ['render_mode' => $existing['render_mode']], ['render_mode' => $mode]);

        $updated = $this->fetchFullPage($id);
        Response::ok(['id' => $id, 'render_mode' => $mode, 'page' => $updated]);
    }

    /**
     * Safely extracts existing prerendered static HTML into editable `draft_blocks_json`
     * without altering the live page HTML or switching render_mode until explicit Publish.
     *
     * @param array<string, string> $params
     */
    public function importStaticContent(array $params): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $id = $this->requireId($params['id'] ?? '');
        $body = Response::readJsonBody();

        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }

        $overwriteDraft = !empty($body['overwrite_draft']);
        if (!$overwriteDraft && $existing['draft_blocks_json'] !== null && (string) $existing['draft_blocks_json'] !== '[]') {
            Response::error(
                'draft_exists',
                'This page already has draft content loaded. Pass overwrite_draft to replace the draft only.',
                409
            );
        }

        $httpdocsDir = (string) $this->config->get('app.httpdocs_dir', dirname(__DIR__, 3));
        $extracted = StaticContentExtractor::extractFromRoute($httpdocsDir, (string) $existing['path']);
        if ($extracted['blocks'] === []) {
            Response::error(
                'extraction_empty',
                'Could not find editable content inside the prerendered HTML file for this route.',
                404
            );
        }

        $h1 = $extracted['h1'] !== '' ? $extracted['h1'] : (string) $existing['h1'];
        $blocksJson = json_encode($extracted['blocks'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        $nowUtc = gmdate('Y-m-d H:i:s');

        $this->pdo->beginTransaction();
        try {
            $upd = $this->pdo->prepare(
                "UPDATE cms_pages
                 SET draft_blocks_json = :draft_blocks,
                     draft_updated_at = :now,
                     draft_updated_by = :uid,
                     h1 = :h1,
                     content_coverage = 'full_blocks',
                     lock_version = lock_version + 1,
                     last_edited_note = 'Imported existing page content into draft',
                     updated_by = :uid2
                 WHERE id = :id"
            );
            $upd->execute([
                'draft_blocks' => $blocksJson,
                'now' => $nowUtc,
                'uid' => (int) $user['id'],
                'h1' => $h1,
                'uid2' => (int) $user['id'],
                'id' => $id,
            ]);

            $this->syncInternalLinksOnly($id, BlockSanitizer::extractInternalLinks($extracted['blocks']));
            $this->recordRevision(
                $id,
                (string) $existing['title'],
                $h1,
                $extracted['blocks'],
                $this->fetchSeoRow($id),
                'Imported existing page content into draft',
                (int) $user['id']
            );
            $this->pdo->commit();
            $this->audit->log((int) $user['id'], 'cms.static_content_imported', 'cms_page', (string) $id, null, [
                'path' => $existing['path'],
                'block_count' => count($extracted['blocks']),
                'image_count' => $extracted['image_count'],
                'faq_count' => $extracted['faq_count'],
            ]);

            Response::ok([
                'page' => $this->fetchFullPage($id),
                'extracted' => [
                    'h1' => $h1,
                    'block_count' => count($extracted['blocks']),
                    'image_count' => $extracted['image_count'],
                    'faq_count' => $extracted['faq_count'],
                ],
            ]);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('Static content import failed', $e);
            Response::error('server_error', 'Could not import existing page content.', 500);
        }
    }

    /** @param array<string, string> $params */
    public function createPreviewToken(array $params): never
    {
        $user = $this->auth->requirePermission('cms.view');
        $id = $this->requireId($params['id'] ?? '');
        $body = Response::readJsonBody();

        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }

        $ttl = (int) ($body['ttl_seconds'] ?? $this->config->get('cms.preview_token_default_ttl_seconds', 3600));
        $target = (string) ($body['render_target'] ?? 'default');
        $token = $this->previewTokens->create($id, (int) $user['id'], $ttl, $target, 'Admin preview');

        $domain = rtrim((string) $this->config->get('app.url', 'https://gocabuk.co.uk'), '/');
        $previewUrl = $domain . (string) $existing['path'] . '?preview=' . $token['token'];

        // Audit metadata ONLY — never log the raw token!
        $this->audit->log((int) $user['id'], 'cms.preview_token_created', 'cms_page', (string) $id, null, [
            'token_id' => $token['id'],
            'expires_at' => $token['expires_at'],
            'render_target' => $token['render_target'],
        ]);

        Response::ok([
            'id' => $token['id'],
            'token_id' => $token['id'],
            'preview_url' => $previewUrl,
            'expires_at' => $token['expires_at'],
            'render_target' => $token['render_target'],
        ], 201);
    }

    /** @param array<string, string> $params */
    public function revokePreviewToken(array $params): never
    {
        $user = $this->auth->requirePermission('cms.view');
        $id = $this->requireId($params['id'] ?? '');
        $tokenId = $this->requireId($params['tokenId'] ?? '');
        $revoked = $this->previewTokens->revoke($tokenId, $id);
        $this->audit->log((int) $user['id'], 'cms.preview_token_revoked', 'cms_page', (string) $id, null, ['token_id' => $tokenId, 'revoked' => $revoked]);
        Response::ok(['revoked' => $revoked]);
    }

    /** @param array<string, string> $params */
    public function revisions(array $params): never
    {
        $this->auth->requirePermission('cms.view');
        $id = $this->requireId($params['id'] ?? '');

        $stmt = $this->pdo->prepare(
            'SELECT r.id, r.page_id, r.version_number, r.title, r.h1, r.change_note, r.created_at,
                    u.name AS author_name, u.name AS created_by_name, u.email AS author_email,
                    JSON_LENGTH(r.blocks_json) AS block_count
             FROM cms_page_revisions r
             LEFT JOIN users u ON u.id = r.created_by
             WHERE r.page_id = :pid
             ORDER BY r.version_number DESC
             LIMIT 50'
        );
        $stmt->execute(['pid' => $id]);
        Response::ok(['revisions' => $stmt->fetchAll()]);
    }

    /** @param array<string, string> $params */
    public function restoreRevision(array $params): never
    {
        $user = $this->auth->requirePermission('cms.manage');
        $id = $this->requireId($params['id'] ?? '');
        $revId = $this->requireId($params['revId'] ?? '');

        $existing = $this->fetchRawPage($id);
        if (!$existing) {
            Response::error('not_found', 'CMS page not found.', 404);
        }

        $rStmt = $this->pdo->prepare('SELECT * FROM cms_page_revisions WHERE id = :rid AND page_id = :pid LIMIT 1');
        $rStmt->execute(['rid' => $revId, 'pid' => $id]);
        $rev = $rStmt->fetch();
        if (!$rev) {
            Response::error('not_found', 'Revision not found.', 404);
        }

        $this->pdo->beginTransaction();
        try {
            // Preserve current state first before restoring
            $currentBlocks = json_decode((string) ($existing['draft_blocks_json'] ?? $existing['blocks_json']), true) ?: [];
            $this->recordRevision($id, (string) $existing['title'], (string) $existing['h1'], $currentBlocks, $this->fetchSeoRow($id), 'Auto-backup before restoring v' . $rev['version_number'], (int) $user['id']);

            $upd = $this->pdo->prepare(
                'UPDATE cms_pages
                 SET draft_blocks_json = :blocks, draft_updated_at = :now, draft_updated_by = :uid,
                     last_edited_note = :note, lock_version = lock_version + 1, updated_by = :uid2
                 WHERE id = :id'
            );
            $upd->execute([
                'blocks' => (string) $rev['blocks_json'],
                'now' => gmdate('Y-m-d H:i:s'),
                'uid' => (int) $user['id'],
                'note' => 'Restored revision v' . $rev['version_number'] . ' into draft',
                'uid2' => (int) $user['id'],
                'id' => $id,
            ]);

            $this->pdo->commit();
            $this->audit->log((int) $user['id'], 'cms.revision_restored', 'cms_page', (string) $id, null, ['revision_id' => $revId, 'version_number' => (int) $rev['version_number']]);
            Response::ok(['page' => $this->fetchFullPage($id)]);
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $this->config->logError('Revision restore failed', $e);
            Response::error('server_error', 'Could not restore revision.', 500);
        }
    }

    public function checkSlug(): never
    {
        $this->auth->requirePermission('cms.view');
        $rawSlug = isset($_GET['slug']) ? (string) $_GET['slug'] : '';
        $parentId = isset($_GET['parent_id']) && is_numeric($_GET['parent_id']) && (int) $_GET['parent_id'] > 0 ? (int) $_GET['parent_id'] : null;
        $excludeId = isset($_GET['exclude_id']) && is_numeric($_GET['exclude_id']) && (int) $_GET['exclude_id'] > 0 ? (int) $_GET['exclude_id'] : null;
        if ($rawSlug === '' && strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET')) !== 'GET') {
            $body = Response::readJsonBody();
            $rawSlug = (string) ($body['slug'] ?? '');
            $parentId = isset($body['parent_id']) && is_numeric($body['parent_id']) && (int) $body['parent_id'] > 0 ? (int) $body['parent_id'] : $parentId;
            $excludeId = isset($body['exclude_id']) && is_numeric($body['exclude_id']) && (int) $body['exclude_id'] > 0 ? (int) $body['exclude_id'] : $excludeId;
        }
        $slug = $this->slugify($rawSlug);

        if ($slug === '' || in_array($slug, ['admin', 'api', 'app', 'assets', 'uploads', 'private'], true)) {
            Response::ok(['available' => false, 'normalized' => $slug, 'path' => '', 'reason' => 'Reserved or invalid slug.']);
        }
        $path = $this->buildCanonicalPath($slug, $parentId, false);
        $exists = $this->pathExists($path, $excludeId) || StaticPageManifest::hasPathConflict($path);
        $rStmt = $this->pdo->prepare('SELECT target_url FROM cms_redirects WHERE source_path = :p AND is_active = 1 LIMIT 1');
        $rStmt->execute(['p' => $path]);
        $redir = $rStmt->fetchColumn();

        Response::ok([
            'available' => !$exists && $redir === false,
            'normalized' => $slug,
            'path' => $path,
            'slug' => $slug,
            'redirect_conflict' => $redir !== false ? (string) $redir : null,
        ]);
    }

    public function seoAudit(): never
    {
        $this->auth->requirePermission('seo.view');
        $rows = $this->pdo->query(
            'SELECT p.id, p.path, p.title, p.h1, p.status, p.render_mode,
                    s.seo_title, s.meta_description, s.focus_keyphrase, s.canonical_url,
                    s.robots_index, s.robots_follow, s.sitemap_include, s.og_image_url
             FROM cms_pages p
             LEFT JOIN cms_seo_meta s ON s.page_id = p.id
             WHERE p.deleted_at IS NULL
             ORDER BY p.path ASC'
        )->fetchAll();

        $titles = [];
        $descs = [];
        $issues = [];
        $pageIssuesById = [];

        foreach ($rows as $row) {
            $id = (int) $row['id'];
            $t = trim((string) ($row['seo_title'] ?? ''));
            $d = trim((string) ($row['meta_description'] ?? ''));
            $h1 = trim((string) ($row['h1'] ?? ''));
            $pageIssues = [];

            if ($t !== '') {
                $titles[strtolower($t)][] = $id;
            }
            if ($d !== '') {
                $descs[strtolower($d)][] = $id;
            }
            if ($t === '') {
                $msg = 'Missing SEO title';
                $pageIssues[] = $msg;
                $issues[] = ['path' => $row['path'], 'severity' => 'high', 'issue' => $msg];
            }
            if ($d === '') {
                $msg = 'Missing meta description';
                $pageIssues[] = $msg;
                $issues[] = ['path' => $row['path'], 'severity' => 'high', 'issue' => $msg];
            }
            if ($h1 === '') {
                $msg = 'Missing H1 heading';
                $pageIssues[] = $msg;
                $issues[] = ['path' => $row['path'], 'severity' => 'high', 'issue' => $msg];
            }
            if (mb_strlen($t) > 65) {
                $msg = 'SEO title over 65 characters (' . mb_strlen($t) . ')';
                $pageIssues[] = $msg;
                $issues[] = ['path' => $row['path'], 'severity' => 'info', 'issue' => $msg];
            }
            if (mb_strlen($d) > 165) {
                $msg = 'Meta description over 165 characters (' . mb_strlen($d) . ')';
                $pageIssues[] = $msg;
                $issues[] = ['path' => $row['path'], 'severity' => 'info', 'issue' => $msg];
            }
            $pageIssuesById[$id] = $pageIssues;
        }

        $pathById = [];
        foreach ($rows as $row) {
            $pathById[(int) $row['id']] = (string) $row['path'];
        }

        foreach ($titles as $ids) {
            if (count($ids) > 1) {
                $paths = array_map(static fn (int $pid): string => $pathById[$pid] ?? '', $ids);
                $issues[] = ['path' => implode(', ', $paths), 'severity' => 'medium', 'issue' => 'Duplicate SEO title'];
                foreach ($ids as $pid) {
                    $pageIssuesById[$pid][] = 'Duplicate SEO title';
                }
            }
        }
        foreach ($descs as $ids) {
            if (count($ids) > 1) {
                $paths = array_map(static fn (int $pid): string => $pathById[$pid] ?? '', $ids);
                $issues[] = ['path' => implode(', ', $paths), 'severity' => 'medium', 'issue' => 'Duplicate meta description'];
                foreach ($ids as $pid) {
                    $pageIssuesById[$pid][] = 'Duplicate meta description';
                }
            }
        }

        $pages = [];
        foreach ($rows as $row) {
            $id = (int) $row['id'];
            $pages[] = [
                'id' => $id,
                'title' => (string) ($row['title'] ?? ''),
                'path' => (string) ($row['path'] ?? ''),
                'status' => (string) ($row['status'] ?? 'draft'),
                'render_mode' => (string) ($row['render_mode'] ?? 'static_protected'),
                'seo_title' => (string) ($row['seo_title'] ?? ''),
                'meta_description' => (string) ($row['meta_description'] ?? ''),
                'focus_keyphrase' => (string) ($row['focus_keyphrase'] ?? ''),
                'canonical_url' => (string) ($row['canonical_url'] ?? ''),
                'robots_index' => (string) ($row['robots_index'] ?? 'index'),
                'has_og_image' => trim((string) ($row['og_image_url'] ?? '')) !== '',
                'issues' => $pageIssuesById[$id] ?? [],
            ];
        }

        Response::ok([
            'pages' => $pages,
            'total_pages' => count($rows),
            'noindex_count' => count(array_filter($rows, static fn (array $r): bool => ($r['robots_index'] ?? 'index') === 'noindex')),
            'issue_count' => count($issues),
            'issues' => $issues,
        ]);
    }

    /** @param array<string, mixed> $existing */
    private function changeStatus(int $id, array $existing, string $status, int $userId, string $auditAction, bool $markDeleted): never
    {
        $nowUtc = gmdate('Y-m-d H:i:s');
        $deletedAt = $markDeleted ? $nowUtc : $existing['deleted_at'];
        $upd = $this->pdo->prepare(
            'UPDATE cms_pages SET status = :status, deleted_at = :del, lock_version = lock_version + 1, updated_by = :uid WHERE id = :id'
        );
        $upd->execute(['status' => $status, 'del' => $deletedAt, 'uid' => $userId, 'id' => $id]);
        $this->previewTokens->revokeAllForPage($id);
        $this->cache->invalidatePage((string) $existing['path']);
        $this->maybeRebuildSitemap();
        $this->audit->log($userId, $auditAction, 'cms_page', (string) $id, ['status' => $existing['status']], ['status' => $status]);
        Response::ok(['page' => $this->fetchFullPage($id)]);
    }

    /** @param array<string, mixed> $seoInput */
    private function upsertSeoMeta(int $pageId, string $fallbackTitle, string $path, string $domain, array $seoInput, bool $isPublished): void
    {
        $current = $this->fetchSeoRow($pageId) ?: [];
        $seoTitle = array_key_exists('seo_title', $seoInput) ? BlockSanitizer::sanitizePlainText($seoInput['seo_title'], 191) : (string) ($current['seo_title'] ?? $fallbackTitle);
        $metaDesc = array_key_exists('meta_description', $seoInput) ? BlockSanitizer::sanitizePlainText($seoInput['meta_description'], 320) : (string) ($current['meta_description'] ?? '');
        $focus = array_key_exists('focus_keyphrase', $seoInput) ? BlockSanitizer::sanitizePlainText($seoInput['focus_keyphrase'], 120) : (string) ($current['focus_keyphrase'] ?? '');

        $secondaryRaw = $seoInput['secondary_keyphrases'] ?? null;
        if (is_array($secondaryRaw)) {
            $secondaryArr = array_values(array_filter(array_map(static fn ($v): string => BlockSanitizer::sanitizePlainText($v, 80), $secondaryRaw)));
            $secondaryJson = json_encode($secondaryArr, JSON_UNESCAPED_UNICODE) ?: '[]';
        } elseif (is_string($secondaryRaw)) {
            $parts = array_values(array_filter(array_map(static fn ($v): string => BlockSanitizer::sanitizePlainText($v, 80), explode(',', $secondaryRaw))));
            $secondaryJson = json_encode($parts, JSON_UNESCAPED_UNICODE) ?: '[]';
        } else {
            $secondaryJson = $current['secondary_keyphrases_json'] ?? null;
        }

        $canonicalRaw = array_key_exists('canonical_url', $seoInput) ? trim((string) $seoInput['canonical_url']) : (string) ($current['canonical_url'] ?? ($domain . $path));
        $canonical = BlockSanitizer::sanitizeUrl($canonicalRaw, false, false);
        if ($canonical === '') {
            $canonical = $domain . $path;
        } elseif (str_starts_with($canonical, '/')) {
            $canonical = $domain . $canonical;
        }

        $robotsIndex = in_array(($seoInput['robots_index'] ?? ($current['robots_index'] ?? 'index')), ['index', 'noindex'], true)
            ? (string) ($seoInput['robots_index'] ?? ($current['robots_index'] ?? 'index'))
            : 'index';
        $robotsFollow = in_array(($seoInput['robots_follow'] ?? ($current['robots_follow'] ?? 'follow')), ['follow', 'nofollow'], true)
            ? (string) ($seoInput['robots_follow'] ?? ($current['robots_follow'] ?? 'follow'))
            : 'follow';

        $ogTitle = array_key_exists('og_title', $seoInput) ? BlockSanitizer::sanitizePlainText($seoInput['og_title'], 191) : ($current['og_title'] ?? null);
        $ogDesc = array_key_exists('og_description', $seoInput) ? BlockSanitizer::sanitizePlainText($seoInput['og_description'], 320) : ($current['og_description'] ?? null);
        $ogImageIdKey = array_key_exists('og_image_id', $seoInput) ? 'og_image_id' : (array_key_exists('og_image_media_id', $seoInput) ? 'og_image_media_id' : null);
        $ogImageId = $ogImageIdKey !== null
            ? ((is_numeric($seoInput[$ogImageIdKey]) && (int) $seoInput[$ogImageIdKey] > 0) ? (int) $seoInput[$ogImageIdKey] : null)
            : ($current['og_image_id'] ?? null);
        $ogImageUrl = array_key_exists('og_image_url', $seoInput)
            ? (BlockSanitizer::sanitizeUrl((string) $seoInput['og_image_url'], false, false) ?: null)
            : ($current['og_image_url'] ?? null);
        $ogImageAlt = array_key_exists('og_image_alt', $seoInput) ? BlockSanitizer::sanitizePlainText($seoInput['og_image_alt'], 255) : ($current['og_image_alt'] ?? null);
        $breadcrumbLabel = array_key_exists('breadcrumb_label', $seoInput) ? BlockSanitizer::sanitizePlainText($seoInput['breadcrumb_label'], 120) : ($current['breadcrumb_label'] ?? null);
        $internalLinksJson = array_key_exists('internal_links', $seoInput) && is_array($seoInput['internal_links'])
            ? (json_encode(array_values($seoInput['internal_links']), JSON_UNESCAPED_SLASHES) ?: '[]')
            : ($current['internal_links_json'] ?? null);

        $schemaJson = array_key_exists('schema_json', $seoInput)
            ? BlockSanitizer::sanitizeSchemaJson($seoInput['schema_json'])
            : ($current['schema_json'] ?? null);
        $sitemapInclude = array_key_exists('sitemap_include', $seoInput) ? ((bool) $seoInput['sitemap_include'] ? 1 : 0) : (int) ($current['sitemap_include'] ?? 1);
        $freq = array_key_exists('sitemap_changefreq', $seoInput)
            ? (in_array((string) $seoInput['sitemap_changefreq'], ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'], true) ? (string) $seoInput['sitemap_changefreq'] : null)
            : ($current['sitemap_changefreq'] ?? null);
        $priority = array_key_exists('sitemap_priority', $seoInput) && is_numeric($seoInput['sitemap_priority'])
            ? max(0.0, min(1.0, (float) $seoInput['sitemap_priority']))
            : ($current['sitemap_priority'] ?? null);

        $stmt = $this->pdo->prepare(
            'INSERT INTO cms_seo_meta
                (page_id, seo_title, meta_description, focus_keyphrase, secondary_keyphrases_json,
                 canonical_url, robots_index, robots_follow, og_title, og_description,
                 og_image_id, og_image_url, og_image_alt, schema_json, breadcrumb_label,
                 internal_links_json, sitemap_include, sitemap_changefreq, sitemap_priority)
             VALUES
                (:pid, :title, :desc, :focus, :sec, :canon, :ridx, :rfol, :ogt, :ogd,
                 :ogi, :ogu, :oga, :schema, :bc, :ilinks, :smi, :smf, :smp)
             ON DUPLICATE KEY UPDATE
                seo_title = VALUES(seo_title),
                meta_description = VALUES(meta_description),
                focus_keyphrase = VALUES(focus_keyphrase),
                secondary_keyphrases_json = VALUES(secondary_keyphrases_json),
                canonical_url = VALUES(canonical_url),
                robots_index = VALUES(robots_index),
                robots_follow = VALUES(robots_follow),
                og_title = VALUES(og_title),
                og_description = VALUES(og_description),
                og_image_id = VALUES(og_image_id),
                og_image_url = VALUES(og_image_url),
                og_image_alt = VALUES(og_image_alt),
                schema_json = VALUES(schema_json),
                breadcrumb_label = VALUES(breadcrumb_label),
                internal_links_json = VALUES(internal_links_json),
                sitemap_include = VALUES(sitemap_include),
                sitemap_changefreq = VALUES(sitemap_changefreq),
                sitemap_priority = VALUES(sitemap_priority)'
        );
        $stmt->execute([
            'pid' => $pageId,
            'title' => $seoTitle !== '' ? $seoTitle : $fallbackTitle,
            'desc' => $metaDesc,
            'focus' => $focus !== '' ? $focus : null,
            'sec' => $secondaryJson,
            'canon' => $canonical,
            'ridx' => $robotsIndex,
            'rfol' => $robotsFollow,
            'ogt' => $ogTitle ?: null,
            'ogd' => $ogDesc ?: null,
            'ogi' => $ogImageId !== null ? (int) $ogImageId : null,
            'ogu' => $ogImageUrl,
            'oga' => $ogImageAlt ?: null,
            'schema' => $schemaJson,
            'bc' => ($breadcrumbLabel !== null && $breadcrumbLabel !== '') ? $breadcrumbLabel : null,
            'ilinks' => $internalLinksJson,
            'smi' => $sitemapInclude,
            'smf' => $freq,
            'smp' => $priority,
        ]);

        $this->mediaUsage->syncSeoOgImage($pageId, $isPublished, $ogImageId !== null ? (int) $ogImageId : null);
    }

    /** @param list<string> $links */
    private function syncInternalLinksOnly(int $pageId, array $links): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE cms_seo_meta SET internal_links_json = :links WHERE page_id = :pid'
        );
        $stmt->execute([
            'links' => json_encode(array_values($links), JSON_UNESCAPED_SLASHES) ?: '[]',
            'pid' => $pageId,
        ]);
    }

    /**
     * @param list<mixed> $blocks
     * @param array<string, mixed>|null $seoSnapshot
     */
    private function recordRevision(int $pageId, string $title, string $h1, array $blocks, ?array $seoSnapshot, string $note, int $userId): void
    {
        $maxStmt = $this->pdo->prepare('SELECT COALESCE(MAX(version_number), 0) FROM cms_page_revisions WHERE page_id = :pid');
        $maxStmt->execute(['pid' => $pageId]);
        $nextVer = ((int) $maxStmt->fetchColumn()) + 1;

        $ins = $this->pdo->prepare(
            'INSERT INTO cms_page_revisions (page_id, version_number, title, h1, blocks_json, seo_snapshot_json, change_note, created_by)
             VALUES (:pid, :ver, :title, :h1, :blocks, :seo, :note, :uid)'
        );
        $ins->execute([
            'pid' => $pageId,
            'ver' => $nextVer,
            'title' => mb_substr($title, 0, 191, 'UTF-8'),
            'h1' => mb_substr($h1, 0, 191, 'UTF-8'),
            'blocks' => json_encode($blocks, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?: '[]',
            'seo' => $seoSnapshot !== null ? json_encode($seoSnapshot, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) : null,
            'note' => mb_substr($note, 0, 255, 'UTF-8'),
            'uid' => $userId,
        ]);

        // Enforce retention policy cleanly
        $keep = max(5, (int) $this->config->get('cms.revision_retention_per_page', 30));
        $prune = $this->pdo->prepare(
            'DELETE FROM cms_page_revisions
             WHERE page_id = :pid AND id NOT IN (
                 SELECT id FROM (SELECT id FROM cms_page_revisions WHERE page_id = :pid2 ORDER BY version_number DESC LIMIT :keep) t
             )'
        );
        $prune->bindValue(':pid', $pageId, PDO::PARAM_INT);
        $prune->bindValue(':pid2', $pageId, PDO::PARAM_INT);
        $prune->bindValue(':keep', $keep, PDO::PARAM_INT);
        $prune->execute();
    }

    private function createSlugRedirect(string $oldPath, string $newPath, int $userId): void
    {
        if ($oldPath === $newPath || $oldPath === '/') {
            return;
        }
        $ins = $this->pdo->prepare(
            'INSERT INTO cms_redirects (source_path, target_url, status_code, is_active, note, created_by)
             VALUES (:src, :tgt, 301, 1, :note, :uid)
             ON DUPLICATE KEY UPDATE target_url = VALUES(target_url), status_code = 301, is_active = 1'
        );
        $ins->execute(['src' => $oldPath, 'tgt' => $newPath, 'note' => 'Auto-created on slug change', 'uid' => $userId]);
        // Flatten any existing chains pointing to oldPath
        $flat = $this->pdo->prepare('UPDATE cms_redirects SET target_url = :new WHERE target_url = :old AND source_path <> :new2');
        $flat->execute(['new' => $newPath, 'old' => $oldPath, 'new2' => $newPath]);
    }

    private function maybeRebuildSitemap(): void
    {
        if (!(bool) $this->config->get('cms.sitemap_auto_rebuild', false)) {
            return;
        }
        $httpdocsDir = (string) $this->config->get('app.httpdocs_dir', '');
        if ($httpdocsDir !== '' && is_dir($httpdocsDir)) {
            try {
                $this->sitemap->writeAtomic($httpdocsDir);
            } catch (\Throwable $e) {
                $this->config->logError('Sitemap auto-rebuild failed', $e);
            }
        }
    }

    /** @return array<string, mixed>|null */
    private function fetchRawPage(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM cms_pages WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /** @return array<string, mixed>|null */
    private function fetchSeoRow(int $pageId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM cms_seo_meta WHERE page_id = :pid LIMIT 1');
        $stmt->execute(['pid' => $pageId]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /** @return array<string, mixed>|null */
    private function fetchFullPage(int $id): ?array
    {
        $row = $this->fetchRawPage($id);
        if (!$row) {
            return null;
        }
        $seo = $this->fetchSeoRow($id);
        $revCountStmt = $this->pdo->prepare('SELECT COUNT(*) FROM cms_page_revisions WHERE page_id = :pid');
        $revCountStmt->execute(['pid' => $id]);

        $featuredUrl = null;
        if ($row['featured_media_id'] !== null) {
            $mStmt = $this->pdo->prepare('SELECT storage_path, webp_path, alt_text FROM media_items WHERE id = :mid LIMIT 1');
            $mStmt->execute(['mid' => (int) $row['featured_media_id']]);
            $mRow = $mStmt->fetch();
            if ($mRow) {
                $featuredUrl = $mRow['webp_path'] ?: $mRow['storage_path'];
            }
        }

        $blocksArr = json_decode((string) $row['blocks_json'], true) ?: [];
        $draftBlocksArr = $row['draft_blocks_json'] !== null ? (json_decode((string) $row['draft_blocks_json'], true) ?: []) : null;
        $hasDraft = $row['draft_blocks_json'] !== null;
        $domain = rtrim((string) $this->config->get('app.url', 'https://gocabuk.co.uk'), '/');

        $effSeoTitle = $seo ? (string) ($seo['seo_title'] ?? '') : '';
        $effMetaDesc = $seo ? (string) ($seo['meta_description'] ?? '') : '';
        $effFocusKp = $seo ? (string) ($seo['focus_keyphrase'] ?? '') : '';
        $effOgTitle = $seo ? (string) ($seo['og_title'] ?? '') : '';
        $effOgDesc = $seo ? (string) ($seo['og_description'] ?? '') : '';
        $effOgImgUrl = $seo ? (string) ($seo['og_image_url'] ?? '') : '';
        $effOgImgAlt = $seo ? (string) ($seo['og_image_alt'] ?? '') : '';
        $effContentCoverage = (string) $row['content_coverage'];

        // Keep Admin SEO Checker in sync for rewritten prerender_static pages while their DB rows
        // still hold empty or exact pre-rewrite baseline values (read-only; no DB write).
        $prerenderBackfillMap = [
            '/airport-transfers' => [
                'stale_title' => 'UK Airport Transfers Directory – 10 Major Airports | GO CAB UK',
                'stale_desc' => 'Pickup, drop-off, and road guides for Heathrow, Gatwick, Luton, Stansted, London City, Manchester, Birmingham, Bristol, Edinburgh, and Glasgow.',
            ],
            '/birmingham-airport-transfers/' => [
                'stale_title' => 'Birmingham Airport Transfers (BHX) – Quotes | GO CAB UK',
                'stale_desc' => 'Request affordable Birmingham Airport (BHX) private hire quotes across the West Midlands, NEC, Coventry, Nottingham, Oxford, and Leicester.',
            ],
            '/bristol-airport-transfers/' => [
                'stale_title' => 'Bristol Airport Transfers (BRS) – Quotes | GO CAB UK',
                'stale_desc' => 'Request direct Bristol Airport (BRS) transfer quotes for Bristol, Bath, Cardiff, Newport, and Somerset. GO CAB UK operates its own fleet and drivers.',
            ],
            '/corporate-travel' => [
                'stale_title' => 'Corporate Travel & Business Airport Transfers | GO CAB UK',
                'stale_desc' => 'Practical, budget-conscious corporate private hire and airport transfer enquiries across the UK. Request quotes for staff travel, conferences, and client pickups.',
            ],
            '/destinations' => [
                'stale_title' => 'UK Cities & Transfer Destinations | GO CAB UK',
                'stale_desc' => 'Direct private hire taxi and airport transfer guides for London, Manchester, Birmingham, Liverpool, Leeds, Bristol, Oxford, Cambridge, Edinburgh, and Glasgow.',
                'stale_og_image_url' => 'https://gocabuk.co.uk/src/assets/images/hero_uk_transfer_1797707585356.jpg',
            ],
        ];
        $rowPath = (string) $row['path'];
        if (isset($prerenderBackfillMap[$rowPath]) && (string) $row['render_mode'] === 'prerender_static') {
            $manifestEntry = StaticPageManifest::findByPath($rowPath);
            if ($manifestEntry !== null) {
                $mSeo = is_array($manifestEntry['seo'] ?? null) ? $manifestEntry['seo'] : [];
                $staleTitle = $prerenderBackfillMap[$rowPath]['stale_title'];
                $staleDesc = $prerenderBackfillMap[$rowPath]['stale_desc'];
                $staleOgImg = $prerenderBackfillMap[$rowPath]['stale_og_image_url'] ?? '';

                if ($blocksArr === [] && ($draftBlocksArr === null || $draftBlocksArr === [])) {
                    $mBlocks = is_array($manifestEntry['blocks'] ?? null) ? $manifestEntry['blocks'] : [];
                    if ($mBlocks === []) {
                        $httpdocsDir = (string) $this->config->get('app.httpdocs_dir', dirname(__DIR__, 3));
                        $extracted = StaticContentExtractor::extractFromRoute($httpdocsDir, $rowPath);
                        $mBlocks = $extracted['blocks'];
                    }
                    if ($mBlocks !== []) {
                        $blocksArr = $mBlocks;
                        $effContentCoverage = 'full_blocks';
                    }
                }
                if (trim($effFocusKp) === '' && !empty($mSeo['focus_keyphrase'])) {
                    $effFocusKp = (string) $mSeo['focus_keyphrase'];
                }
                if ((trim($effSeoTitle) === '' || trim($effSeoTitle) === $staleTitle) && !empty($mSeo['seo_title'])) {
                    $effSeoTitle = (string) $mSeo['seo_title'];
                }
                if ((trim($effMetaDesc) === '' || trim($effMetaDesc) === $staleDesc) && !empty($mSeo['meta_description'])) {
                    $effMetaDesc = (string) $mSeo['meta_description'];
                }
                if ((trim($effOgTitle) === '' || trim($effOgTitle) === $staleTitle) && !empty($mSeo['og_title'])) {
                    $effOgTitle = (string) $mSeo['og_title'];
                }
                if ((trim($effOgDesc) === '' || trim($effOgDesc) === $staleDesc) && !empty($mSeo['og_description'])) {
                    $effOgDesc = (string) $mSeo['og_description'];
                }
                if ($staleOgImg !== '' && (trim($effOgImgUrl) === '' || trim($effOgImgUrl) === $staleOgImg) && !empty($mSeo['og_image_url'])) {
                    $effOgImgUrl = (string) $mSeo['og_image_url'];
                }
                if (trim($effOgImgAlt) === '' && !empty($mSeo['og_image_alt'])) {
                    $effOgImgAlt = (string) $mSeo['og_image_alt'];
                }
            }
        }

        return [
            'id' => (int) $row['id'],
            'parent_id' => $row['parent_id'] !== null ? (int) $row['parent_id'] : null,
            'slug' => (string) $row['slug'],
            'path' => (string) $row['path'],
            'page_type' => (string) $row['page_type'],
            'title' => (string) $row['title'],
            'h1' => (string) $row['h1'],
            'excerpt' => $row['excerpt'] !== null ? (string) $row['excerpt'] : '',
            'featured_media_id' => $row['featured_media_id'] !== null ? (int) $row['featured_media_id'] : null,
            'featured_media_url' => $featuredUrl,
            'template' => (string) $row['template'],
            'render_mode' => (string) $row['render_mode'],
            'content_coverage' => $effContentCoverage,
            'content_verified_at' => $row['content_verified_at'],
            'source_component' => $row['source_component'],
            'status' => (string) $row['status'],
            'publish_at' => $row['publish_at'],
            'deleted_at' => $row['deleted_at'],
            'is_locked_system_route' => (bool) $row['is_locked_system_route'],
            'is_homepage' => (bool) $row['is_homepage'],
            'lock_version' => (int) $row['lock_version'],
            'last_edited_note' => $row['last_edited_note'],
            'has_draft' => $hasDraft,
            'has_unpublished_draft' => $hasDraft,
            'blocks' => $blocksArr,
            'blocks_json' => $blocksArr,
            'draft_blocks' => $draftBlocksArr,
            'draft_blocks_json' => $draftBlocksArr,
            'draft_updated_at' => $row['draft_updated_at'],
            'revision_count' => (int) $revCountStmt->fetchColumn(),
            'created_at' => $row['created_at'],
            'updated_at' => $row['updated_at'],
            'published_at' => $row['published_at'],
            'seo_title' => $seo || $effSeoTitle !== '' ? $effSeoTitle : null,
            'meta_description' => $seo || $effMetaDesc !== '' ? $effMetaDesc : null,
            'focus_keyphrase' => $seo || $effFocusKp !== '' ? $effFocusKp : null,
            'robots_index' => $seo ? (string) ($seo['robots_index'] ?? 'index') : 'index',
            'seo' => [
                'seo_title' => $effSeoTitle,
                'meta_description' => $effMetaDesc,
                'focus_keyphrase' => $effFocusKp,
                'secondary_keyphrases' => ($seo && $seo['secondary_keyphrases_json']) ? (json_decode((string) $seo['secondary_keyphrases_json'], true) ?: []) : [],
                'canonical_url' => $seo ? (string) ($seo['canonical_url'] ?? '') : ($domain . (string) $row['path']),
                'robots_index' => $seo ? (string) ($seo['robots_index'] ?? 'index') : 'index',
                'robots_follow' => $seo ? (string) ($seo['robots_follow'] ?? 'follow') : 'follow',
                'og_title' => $effOgTitle,
                'og_description' => $effOgDesc,
                'og_image_id' => ($seo && $seo['og_image_id'] !== null) ? (int) $seo['og_image_id'] : null,
                'og_image_media_id' => ($seo && $seo['og_image_id'] !== null) ? (int) $seo['og_image_id'] : null,
                'og_image_url' => $effOgImgUrl,
                'og_image_alt' => $effOgImgAlt,
                'breadcrumb_label' => $seo ? (string) ($seo['breadcrumb_label'] ?? '') : '',
                'schema_json' => ($seo && $seo['schema_json']) ? json_decode((string) $seo['schema_json'], true) : null,
                'sitemap_include' => $seo ? (bool) ($seo['sitemap_include'] ?? true) : true,
                'sitemap_changefreq' => $seo ? ($seo['sitemap_changefreq'] ?? '') : 'weekly',
                'sitemap_priority' => ($seo && $seo['sitemap_priority'] !== null) ? (float) $seo['sitemap_priority'] : 0.7,
            ],
        ];
    }

    private function slugify(string $raw): string
    {
        $clean = strtolower(trim($raw));
        $clean = preg_replace('/[^a-z0-9\-]+/', '-', $clean) ?? '';
        $clean = preg_replace('/-+/', '-', $clean) ?? '';
        return trim($clean, '-');
    }

    private function uniqueSlug(string $base): string
    {
        $candidate = $this->slugify($base);
        $i = 1;
        while ($this->pathExists('/' . $candidate)) {
            $i++;
            $candidate = $this->slugify($base) . '-' . $i;
        }
        return $candidate;
    }

    private function buildCanonicalPath(string $slug, ?int $parentId, bool $trailingSlash): string
    {
        $prefix = '';
        if ($parentId !== null) {
            $stmt = $this->pdo->prepare('SELECT path FROM cms_pages WHERE id = :id LIMIT 1');
            $stmt->execute(['id' => $parentId]);
            $pPath = $stmt->fetchColumn();
            if (is_string($pPath) && $pPath !== '/') {
                $prefix = rtrim($pPath, '/');
            }
        }
        $path = $prefix . '/' . $slug;
        return $trailingSlash ? $path . '/' : $path;
    }

    private function pathExists(string $path, ?int $excludeId = null): bool
    {
        $alt = $path === '/' ? '/' : (str_ends_with($path, '/') ? rtrim($path, '/') : $path . '/');
        if ($excludeId !== null) {
            $stmt = $this->pdo->prepare('SELECT 1 FROM cms_pages WHERE (path = :p1 OR path = :p2) AND id <> :id LIMIT 1');
            $stmt->execute(['p1' => $path, 'p2' => $alt, 'id' => $excludeId]);
        } else {
            $stmt = $this->pdo->prepare('SELECT 1 FROM cms_pages WHERE path = :p1 OR path = :p2 LIMIT 1');
            $stmt->execute(['p1' => $path, 'p2' => $alt]);
        }
        return (bool) $stmt->fetchColumn();
    }

    private function findPageIdByPath(string $canonicalPath): ?int
    {
        $alt = $canonicalPath === '/' ? '/' : (str_ends_with($canonicalPath, '/') ? rtrim($canonicalPath, '/') : $canonicalPath . '/');
        $stmt = $this->pdo->prepare('SELECT id FROM cms_pages WHERE path = :p1 OR path = :p2 ORDER BY (path = :p3) DESC LIMIT 1');
        $stmt->execute(['p1' => $canonicalPath, 'p2' => $alt, 'p3' => $canonicalPath]);
        $val = $stmt->fetchColumn();
        return $val !== false ? (int) $val : null;
    }

    /** @return array<string, mixed>|null */
    private function findRawPageByPathForUpdate(string $canonicalPath): ?array
    {
        $alt = $canonicalPath === '/' ? '/' : (str_ends_with($canonicalPath, '/') ? rtrim($canonicalPath, '/') : $canonicalPath . '/');
        $stmt = $this->pdo->prepare('SELECT * FROM cms_pages WHERE path = :p1 OR path = :p2 ORDER BY (path = :p3) DESC LIMIT 1 FOR UPDATE');
        $stmt->execute(['p1' => $canonicalPath, 'p2' => $alt, 'p3' => $canonicalPath]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /**
     * Inserts a single protected `prerender_static` DB record from the manifest (never bulk-seeds).
     *
     * @param array<string, mixed> $entry
     * @param list<string> $internalLinks
     */
    private function insertManifestStaticRecord(
        array $entry,
        string $domain,
        string $title,
        string $h1,
        ?string $draftBlocksJson,
        string $nowUtc,
        int $userId,
        array $internalLinks = [],
        string $excerpt = '',
        ?int $featuredMediaId = null
    ): int {
        $path = (string) $entry['path'];
        $slug = (string) ($entry['slug'] ?? trim($path, '/'));
        if ($slug === '') {
            $slug = 'home';
        }
        $template = in_array((string) ($entry['template'] ?? 'default'), self::ALLOWED_TEMPLATES, true)
            ? (string) $entry['template']
            : 'default';
        $pageType = in_array((string) ($entry['page_type'] ?? 'static_override'), self::ALLOWED_PAGE_TYPES, true)
            ? (string) $entry['page_type']
            : 'static_override';
        $sourceComponent = isset($entry['source_component']) ? mb_substr((string) $entry['source_component'], 0, 120, 'UTF-8') : null;
        $sourceChecksum = isset($entry['source_checksum']) && is_string($entry['source_checksum'])
            ? substr($entry['source_checksum'], 0, 64)
            : null;
        $hasDraft = $draftBlocksJson !== null && $draftBlocksJson !== '' && $draftBlocksJson !== '[]';

        $ins = $this->pdo->prepare(
            "INSERT INTO cms_pages
                (parent_id, slug, path, page_type, title, h1, excerpt, featured_media_id,
                 blocks_json, draft_blocks_json, draft_updated_at, draft_updated_by,
                 template, source_component, source_checksum,
                 render_mode, content_coverage, content_verified_at,
                 status, is_locked_system_route, is_homepage, lock_version,
                 last_edited_note, created_by, updated_by, published_at)
             VALUES
                (NULL, :slug, :path, :page_type, :title, :h1, :excerpt, :featured_media_id,
                 '[]', :draft_blocks, :draft_at, :draft_uid,
                 :template, :source_component, :source_checksum,
                 'prerender_static', :coverage, NULL,
                 'published', 1, :is_homepage, 1,
                 :note, :uid, :uid2, :pub_at)"
        );
        $ins->execute([
            'slug' => $slug,
            'path' => $path,
            'page_type' => $pageType,
            'title' => $title,
            'h1' => $h1,
            'excerpt' => $excerpt !== '' ? $excerpt : null,
            'featured_media_id' => $featuredMediaId,
            'draft_blocks' => $hasDraft ? $draftBlocksJson : null,
            'draft_at' => $hasDraft ? $nowUtc : null,
            'draft_uid' => $hasDraft ? $userId : null,
            'template' => $template,
            'source_component' => $sourceComponent,
            'source_checksum' => $sourceChecksum,
            'coverage' => $hasDraft ? 'full_blocks' : 'meta_only',
            'is_homepage' => !empty($entry['is_homepage']) ? 1 : 0,
            'note' => $hasDraft ? 'Imported existing page content into draft' : 'Saved draft metadata for existing static page',
            'uid' => $userId,
            'uid2' => $userId,
            'pub_at' => $nowUtc,
        ]);
        $pageId = (int) $this->pdo->lastInsertId();

        $seo = is_array($entry['seo'] ?? null) ? $entry['seo'] : [];
        $canonicalRaw = (string) ($seo['canonical_url'] ?? ($domain . $path));
        $ogImgRaw = (string) ($seo['og_image_url'] ?? '');
        $seoInput = [
            'seo_title' => (string) ($seo['seo_title'] ?? $title),
            'meta_description' => (string) ($seo['meta_description'] ?? ''),
            'focus_keyphrase' => (string) ($seo['focus_keyphrase'] ?? ''),
            'canonical_url' => StaticPageManifest::rewriteDomain($canonicalRaw, $domain),
            'robots_index' => (string) ($seo['robots_index'] ?? 'index'),
            'robots_follow' => (string) ($seo['robots_follow'] ?? 'follow'),
            'og_title' => (string) ($seo['og_title'] ?? ''),
            'og_description' => (string) ($seo['og_description'] ?? ''),
            'og_image_url' => $ogImgRaw !== '' ? StaticPageManifest::rewriteDomain($ogImgRaw, $domain) : '',
            'og_image_alt' => (string) ($seo['og_image_alt'] ?? ''),
            'breadcrumb_label' => (string) ($seo['breadcrumb_label'] ?? ''),
            'schema_json' => is_array($seo['schema_json'] ?? null) ? $seo['schema_json'] : null,
            'internal_links' => $internalLinks !== [] ? $internalLinks : (is_array($seo['internal_links'] ?? null) ? $seo['internal_links'] : []),
            'sitemap_include' => (bool) ($seo['sitemap_include'] ?? true),
            'sitemap_changefreq' => 'weekly',
            'sitemap_priority' => !empty($entry['is_homepage']) ? 1.0 : 0.7,
        ];
        $this->upsertSeoMeta($pageId, $title, $path, $domain, $seoInput, false);

        return $pageId;
    }

    private function requireId(string $raw): int
    {
        if (preg_match('/^\d+$/', $raw) !== 1 || (int) $raw <= 0) {
            Response::error('invalid_id', 'Invalid record ID.', 400);
        }
        return (int) $raw;
    }

    private function detectWebpSupport(): bool
    {
        if (extension_loaded('gd') && function_exists('imagewebp')) {
            return true;
        }
        if (extension_loaded('imagick')) {
            try {
                return in_array('WEBP', \Imagick::queryFormats('WEBP'), true);
            } catch (\Throwable) {
                return false;
            }
        }
        return false;
    }
}

<?php

declare(strict_types=1);

/**
 * GO CAB UK — SEO-Safe Front Controller & CMS HTML Renderer (Phase 5C)
 *
 * Guarantees that search engines and visitors ALWAYS receive real server-rendered HTML:
 *   1. Rejects malformed/control-character paths safely.
 *   2. Exact `/admin` and `/admin/` requests serve a clean SPA shell built from the root
 *      Vite asset tags (zero homepage canonical/DOM/JSON-LD) with `X-Robots-Tag: noindex, nofollow, noarchive`.
 *   3. Active 301/302 redirects from `cms_redirects` execute next with strict redirect-target
 *      validation (no protocol-relative URLs, backslash bypasses, or unapproved external hosts).
 *   4. Canonical trailing-slash enforcement runs BEFORE CMS lookup and static fallback.
 *   5. CMS serving honours explicit `render_mode`:
 *        - `prerender_static`: serves exact prerendered static HTML untouched (default for all 45 existing routes).
 *        - `seo_overlay_static`: overlays ONLY `<head>` SEO tags + `#cms-seo-override-json` onto exact static HTML.
 *        - `cms_blocks`: renders full GO CAB UK document via `CmsRenderer` (with fail-safe fallback to static HTML
 *          if a locked system route ever has empty/corrupt blocks).
 *   6. Unpublished, archived, or trashed CMS rows strictly return HTTP 404 (never fall through to stale static HTML)
 *      unless accessed with a valid expiring/revocable `?preview=` token (`noindex, nofollow`, `no-store`).
 *   7. Anonymous cacheable requests read/write `CacheManager` when `cms.page_cache_enabled` is true.
 *   8. If MySQL is unreachable, falls back gracefully to serving the 45 prerendered static HTML files unchanged.
 */

ini_set('display_errors', '0');
error_reporting(E_ALL);

$httpdocsDir = __DIR__;
$rawUri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
$requestMethod = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

// Reject CR/LF/NUL control characters in the raw request URI
if (preg_match('/[\x00-\x1F\x7F]/', $rawUri) === 1) {
    http_response_code(400);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Bad Request';
    exit;
}

$requestPath = (string) (parse_url($rawUri, PHP_URL_PATH) ?? '/');
$queryString = (string) (parse_url($rawUri, PHP_URL_QUERY) ?? '');
if ($requestPath === '') {
    $requestPath = '/';
}
$requestPath = preg_replace('#/{2,}#', '/', $requestPath) ?? '/';

// Exact `/admin` and `/admin/reset-password` clean SPA shell handler (never depends on DB or homepage DOM)
$isAdminShellRoute = in_array($requestPath, ['/admin', '/admin/', '/admin/reset-password', '/admin/reset-password/'], true);
if ($isAdminShellRoute) {
    header('X-Robots-Tag: noindex, nofollow, noarchive');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: no-referrer');

    if ($requestMethod !== 'GET' && $requestMethod !== 'HEAD') {
        header('Allow: GET, HEAD');
        header('Content-Type: text/plain; charset=utf-8');
        http_response_code(405);
        echo 'Method Not Allowed';
        exit;
    }

    $baseReal = realpath($httpdocsDir);
    $indexResolved = $baseReal !== false ? realpath($baseReal . DIRECTORY_SEPARATOR . 'index.html') : false;
    $rootHtml = (
        $baseReal !== false
        && $indexResolved !== false
        && str_starts_with($indexResolved, $baseReal . DIRECTORY_SEPARATOR)
        && is_file($indexResolved)
        && is_readable($indexResolved)
    ) ? file_get_contents($indexResolved) : false;

    $appHeadTags = [];
    $hasModuleScript = false;
    if (is_string($rootHtml) && preg_match('#<head\b[^>]*>([\s\S]*?)</head>#i', $rootHtml, $headMatch) === 1) {
        $headHtml = $headMatch[1];
        if (preg_match_all('#<link\b[^>]*>#i', $headHtml, $linkMatches)) {
            foreach ($linkMatches[0] as $tag) {
                if (
                    preg_match('#\brel=["\'](?:stylesheet|modulepreload)["\']#i', $tag) === 1
                    && preg_match('#\bhref=["\'](/assets/[^"\'\\\\<>]+)["\']#i', $tag, $hrefMatch) === 1
                    && !str_contains($hrefMatch[1], '//')
                ) {
                    $appHeadTags[] = $tag;
                }
            }
        }
        if (preg_match_all('#<script\b[^>]*></script>#i', $headHtml, $scriptMatches)) {
            foreach ($scriptMatches[0] as $tag) {
                if (
                    preg_match('#\btype=["\']module["\']#i', $tag) === 1
                    && preg_match('#\bsrc=["\'](/assets/[^"\'\\\\<>]+)["\']#i', $tag, $srcMatch) === 1
                    && !str_contains($srcMatch[1], '//')
                ) {
                    $appHeadTags[] = $tag;
                    $hasModuleScript = true;
                }
            }
        }
    }

    if (!$hasModuleScript) {
        error_log('[GO CAB UK] Admin shell unavailable: root index.html missing or lacks Vite module script.');
        header('Content-Type: text/html; charset=utf-8');
        http_response_code(503);
        if ($requestMethod !== 'HEAD') {
            echo '<!doctype html><html lang="en-GB"><head><meta charset="UTF-8"><meta name="robots" content="noindex, nofollow, noarchive"><title>Staff Admin Unavailable | GO CAB UK</title></head><body><h1>Staff Admin Temporarily Unavailable</h1><p>Please try again shortly.</p></body></html>';
        }
        exit;
    }

    $viteHeadMarkup = implode("\n    ", $appHeadTags);
    header('Content-Type: text/html; charset=utf-8');
    http_response_code(200);
    if ($requestMethod !== 'HEAD') {
        echo <<<HTML
<!doctype html>
<html lang="en-GB">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Staff Admin | GO CAB UK</title>
    <meta name="description" content="Restricted GO CAB UK staff administration portal." />
    <meta name="robots" content="noindex, nofollow, noarchive" />
    <meta name="theme-color" content="#10243A" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    {$viteHeadMarkup}
  </head>
  <body class="bg-[#F3F6F8] text-[#202B38] antialiased">
    <div id="root"></div>
  </body>
</html>
HTML;
    }
    exit;
}

// Autoload GoCab Core classes (BlockSanitizer, CmsRenderer, CacheManager, PreviewTokenManager)
spl_autoload_register(static function (string $class) use ($httpdocsDir): void {
    $prefix = 'GoCab\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $relative = str_replace('\\', '/', substr($class, strlen($prefix)));
    $file = $httpdocsDir . '/api/v1/' . $relative . '.php';
    if (is_file($file)) {
        require_once $file;
    }
});

use GoCab\Core\BlockSanitizer;
use GoCab\Core\CacheManager;
use GoCab\Core\CmsRenderer;
use GoCab\Core\PreviewTokenManager;

/**
 * Exact canonical path registry for the 45 existing public routes.
 * True value = route requires trailing slash; false = route forbids trailing slash.
 *
 * @var array<string, bool>
 */
$knownCanonicalRoutes = [
    '/' => true,
    '/book' => false,
    '/airport-transfers' => false,
    '/destinations' => false,
    '/our-fleet' => false,
    '/our-services' => false,
    '/corporate-travel' => false,
    '/about-us' => false,
    '/contact-us' => false,
    '/privacy-policy' => false,
    '/terms-and-conditions' => false,
    '/cancellation-policy' => false,
    // 10 direct airport routes (require trailing slash)
    '/heathrow-airport-transfers/' => true,
    '/gatwick-airport-transfers/' => true,
    '/luton-airport-transfers/' => true,
    '/stansted-airport-transfers/' => true,
    '/london-city-airport-transfers/' => true,
    '/manchester-airport-transfers/' => true,
    '/birmingham-airport-transfers/' => true,
    '/bristol-airport-transfers/' => true,
    '/edinburgh-airport-transfers/' => true,
    '/glasgow-airport-transfers/' => true,
    // 13 destination routes (no trailing slash)
    '/destinations/london' => false,
    '/destinations/manchester' => false,
    '/destinations/birmingham' => false,
    '/destinations/liverpool' => false,
    '/destinations/leeds' => false,
    '/destinations/bristol' => false,
    '/destinations/oxford' => false,
    '/destinations/cambridge' => false,
    '/destinations/nottingham' => false,
    '/destinations/sheffield' => false,
    '/destinations/cardiff' => false,
    '/destinations/edinburgh' => false,
    '/destinations/glasgow' => false,
    // 5 key route pages (no trailing slash)
    '/routes/heathrow-to-central-london' => false,
    '/routes/heathrow-to-gatwick' => false,
    '/routes/gatwick-to-heathrow' => false,
    '/routes/heathrow-to-manchester' => false,
    '/routes/gatwick-to-brighton' => false,
    // 5 service detail pages (no trailing slash)
    '/services/airport-transfers' => false,
    '/services/private-taxi-transfers' => false,
    '/services/long-distance-transfers' => false,
    '/services/city-to-city-transfers' => false,
    '/services/family-airport-transfers' => false,
];

$config = null;
$pdo = null;

$hostHeader = strtolower(trim((string) ($_SERVER['HTTP_HOST'] ?? $_SERVER['SERVER_NAME'] ?? '')));
$requestHost = explode(':', $hostHeader)[0];
$isStagingRequest = strtolower(trim((string) getenv('GOCAB_ENV'))) === 'staging' || $requestHost === 'staging.gocabuk.co.uk';
$envConfigPath = trim((string) getenv('GOCAB_CONFIG_PATH'));

if ($envConfigPath !== '') {
    $configCandidates = [$envConfigPath];
} elseif ($isStagingRequest) {
    // Staging MUST ONLY load staging-private/config.php (never fall back to production private/config.php).
    $configCandidates = [
        dirname($httpdocsDir) . '/staging-private/config.php',
        dirname($httpdocsDir, 2) . '/staging-private/config.php',
    ];
} else {
    $configCandidates = [
        dirname($httpdocsDir) . '/private/config.php',
        dirname($httpdocsDir, 2) . '/private/config.php',
    ];
}

$loadedConfigDir = '';
foreach ($configCandidates as $candidate) {
    if (@is_file($candidate) && @is_readable($candidate)) {
        $loaded = @require $candidate;
        if (is_array($loaded)) {
            $candidateDb = (string) ($loaded['database']['name'] ?? '');
            $candidateEnv = strtolower((string) ($loaded['app']['env'] ?? ''));
            if ($isStagingRequest && ($candidateDb === 'gocabuk_cms' || $candidateEnv === 'production')) {
                error_log('[GO CAB UK] Safety block: refusing to load production config or database on staging.');
                $config = null;
                break;
            }
            $config = $loaded;
            $loadedConfigDir = dirname($candidate);
        }
        break;
    }
}

$isStagingEnv = $isStagingRequest || strtolower((string) ($config['app']['env'] ?? '')) === 'staging';
if ($isStagingEnv) {
    header('X-Robots-Tag: noindex, nofollow, noarchive');
}

$domain = rtrim((string) ($config['app']['url'] ?? ($isStagingEnv ? 'https://staging.gocabuk.co.uk' : 'https://gocabuk.co.uk')), '/');
$defaultHost = strtolower((string) (parse_url($domain, PHP_URL_HOST) ?? ($isStagingEnv ? 'staging.gocabuk.co.uk' : 'gocabuk.co.uk')));
$configuredRedirectHosts = $config['app']['allowed_redirect_hosts'] ?? [$defaultHost];
$allowedRedirectHosts = is_array($configuredRedirectHosts)
    ? array_values(array_map(static fn (mixed $h): string => strtolower(trim((string) $h)), $configuredRedirectHosts))
    : [$defaultHost];
if (!in_array($defaultHost, $allowedRedirectHosts, true)) {
    $allowedRedirectHosts[] = $defaultHost;
}

$defaultPrivateDir = $loadedConfigDir !== ''
    ? $loadedConfigDir
    : (dirname($httpdocsDir) . ($isStagingEnv ? '/staging-private' : '/private'));
$cacheDir = (string) ($config['app']['cache_dir'] ?? ($defaultPrivateDir . '/cache'));
$cacheEnabled = (bool) ($config['cms']['page_cache_enabled'] ?? false);
$cacheMaxAge = max(30, (int) ($config['cms']['page_cache_max_age_seconds'] ?? 300));
$cache = new CacheManager($cacheDir, $cacheEnabled);

$sessionCookieName = (string) ($config['auth']['session_cookie_name'] ?? 'gocabuk_session');
$hasPreviewParam = isset($_GET['preview']) && is_string($_GET['preview']) && trim($_GET['preview']) !== '';
$hasAuthSession = isset($_COOKIE[$sessionCookieName]) && is_string($_COOKIE[$sessionCookieName]) && $_COOKIE[$sessionCookieName] !== '';
$isCacheable = CacheManager::isCacheableRequest($requestMethod, $_GET, $hasPreviewParam, $hasAuthSession);

$safeRedirectUrl = static function (string $url) use ($allowedRedirectHosts): string {
    $trimmed = trim($url);
    if ($trimmed === '' || preg_match('/[\x00-\x1F\x7F]/', $trimmed) === 1) {
        return '';
    }
    if (str_contains($trimmed, '\\') || str_starts_with($trimmed, '//')) {
        return '';
    }
    if (str_starts_with($trimmed, '/')) {
        return $trimmed;
    }
    $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
    $host = strtolower((string) parse_url($trimmed, PHP_URL_HOST));
    if (
        !in_array($scheme, ['https', 'http'], true)
        || $host === ''
        || !in_array($host, $allowedRedirectHosts, true)
        || !filter_var($trimmed, FILTER_VALIDATE_URL)
    ) {
        return '';
    }
    return $trimmed;
};

$appendQuery = static function (string $target, string $query): string {
    if ($query === '' || str_contains($target, '?') || str_contains($target, '#')) {
        return $target;
    }
    return $target . '?' . $query;
};

$issueRedirect = static function (string $target, int $status) use ($safeRedirectUrl): never {
    $safe = $safeRedirectUrl($target);
    if ($safe === '') {
        http_response_code(404);
        exit;
    }
    header('Cache-Control: no-store');
    header('Location: ' . $safe, true, $status === 302 ? 302 : 301);
    exit;
};

$readStaticHtml = static function (string $canonicalPath) use ($httpdocsDir, $knownCanonicalRoutes): ?string {
    if (!array_key_exists($canonicalPath, $knownCanonicalRoutes)) {
        return null;
    }
    $baseReal = realpath($httpdocsDir);
    if ($baseReal === false) {
        return null;
    }
    $relative = trim($canonicalPath, '/');
    $candidate = $relative === ''
        ? $baseReal . DIRECTORY_SEPARATOR . 'index.html'
        : $baseReal . DIRECTORY_SEPARATOR . $relative . DIRECTORY_SEPARATOR . 'index.html';
    $resolved = realpath($candidate);
    if (
        $resolved === false
        || !str_starts_with($resolved, $baseReal . DIRECTORY_SEPARATOR)
        || !is_file($resolved)
        || !is_readable($resolved)
    ) {
        return null;
    }
    $contents = @file_get_contents($resolved);
    return is_string($contents) ? $contents : null;
};

$serve404 = static function () use ($httpdocsDir, $requestMethod): never {
    http_response_code(404);
    header('X-Robots-Tag: noindex, nofollow');
    header('Cache-Control: no-store');
    header('Content-Type: text/html; charset=utf-8');
    if ($requestMethod !== 'HEAD') {
        $notFoundFile = $httpdocsDir . '/404.html';
        if (is_file($notFoundFile)) {
            readfile($notFoundFile);
        } else {
            echo '<!doctype html><html lang="en-GB"><head><meta charset="UTF-8"><meta name="robots" content="noindex, nofollow"><title>Page Not Found | GO CAB UK</title></head><body><h1>Page Not Found</h1><p><a href="/">Return to GO CAB UK</a></p></body></html>';
        }
    }
    exit;
};

if (is_array($config) && isset($config['database']['name']) && $config['database']['name'] !== '') {
    try {
        $db = $config['database'];
        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=%s',
            $db['host'] ?? '127.0.0.1',
            (int) ($db['port'] ?? 3306),
            $db['name'],
            $db['charset'] ?? 'utf8mb4'
        );
        $pdo = new PDO($dsn, (string) ($db['user'] ?? ''), (string) ($db['pass'] ?? ''), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+00:00'",
        ]);
    } catch (Throwable $e) {
        error_log('[GO CAB UK] Front controller DB unavailable (falling back to static HTML): ' . $e->getMessage());
        $pdo = null;
    }
}

// 1. Active DB 301/302 redirects (runs before canonical slash check and cache)
if ($pdo !== null) {
    try {
        $rStmt = $pdo->prepare(
            'SELECT id, target_url, status_code FROM cms_redirects
             WHERE source_path = :path AND is_active = 1 LIMIT 1'
        );
        $rStmt->execute(['path' => $requestPath]);
        $redir = $rStmt->fetch();
        if ($redir) {
            $target = $safeRedirectUrl((string) $redir['target_url']);
            if ($target !== '' && $target !== $requestPath) {
                $status = ((int) $redir['status_code'] === 302) ? 302 : 301;
                try {
                    $hit = $pdo->prepare('UPDATE cms_redirects SET hit_count = hit_count + 1 WHERE id = :id');
                    $hit->execute(['id' => (int) $redir['id']]);
                } catch (Throwable) {
                    // Non-critical counter update
                }
                $issueRedirect($appendQuery($target, $queryString), $status);
            }
        }
    } catch (Throwable $e) {
        error_log('[GO CAB UK] Redirect lookup failed: ' . $e->getMessage());
    }
}

// 2. Canonical trailing-slash enforcement for all 45 known public routes
$altPath = null;
if ($requestPath !== '/') {
    $altPath = str_ends_with($requestPath, '/')
        ? rtrim($requestPath, '/')
        : $requestPath . '/';
    if ($altPath === '') {
        $altPath = '/';
    }
}

if (!array_key_exists($requestPath, $knownCanonicalRoutes) && $altPath !== null && array_key_exists($altPath, $knownCanonicalRoutes)) {
    $issueRedirect($appendQuery($altPath, $queryString), 301);
}

// 3. Fast anonymous cache hit (only when page_cache_enabled = true and no preview/query/auth)
if ($isCacheable && $cacheEnabled) {
    try {
        $cachedHtml = $cache->getPage($requestPath, $cacheMaxAge);
        if ($cachedHtml !== null) {
            header('Content-Type: text/html; charset=utf-8');
            header('Cache-Control: public, max-age=60, must-revalidate');
            http_response_code(200);
            if ($requestMethod !== 'HEAD') {
                echo $cachedHtml;
            }
            exit;
        }
    } catch (Throwable) {
        // Proceed without cache on error
    }
}

// 4. CMS lookup honouring render_mode, expiring preview tokens, and strict unpublished 404
if ($pdo !== null) {
    try {
        $previewToken = $hasPreviewParam ? trim((string) $_GET['preview']) : '';

        $pStmt = $pdo->prepare(
            'SELECT p.id, p.path, p.title, p.h1, p.render_mode, p.content_coverage,
                    p.is_locked_system_route, p.blocks_json, p.draft_blocks_json,
                    p.status, p.publish_at, p.deleted_at, p.preview_token_hash,
                    s.seo_title, s.meta_description, s.canonical_url, s.robots_index, s.robots_follow,
                    s.og_title, s.og_description, s.og_image_url, s.og_image_alt, s.schema_json,
                    s.breadcrumb_label
             FROM cms_pages p
             LEFT JOIN cms_seo_meta s ON s.page_id = p.id
             WHERE p.path = :path
             LIMIT 1'
        );
        $pStmt->execute(['path' => $requestPath]);
        $page = $pStmt->fetch();

        // Check toggled-slash path for new CMS pages
        if (!$page && $altPath !== null) {
            $altStmt = $pdo->prepare(
                'SELECT path, status, publish_at, deleted_at FROM cms_pages WHERE path = :path LIMIT 1'
            );
            $altStmt->execute(['path' => $altPath]);
            $altPage = $altStmt->fetch();
            if ($altPage && $altPage['deleted_at'] === null) {
                $altStatus = (string) $altPage['status'];
                $altPublishAt = $altPage['publish_at'] !== null ? (string) $altPage['publish_at'] : null;
                $altPublished = $altStatus === 'published'
                    || ($altStatus === 'scheduled' && $altPublishAt !== null && $altPublishAt <= gmdate('Y-m-d H:i:s'));
                if ($altPublished) {
                    $issueRedirect($appendQuery((string) $altPage['path'], $queryString), 301);
                }
            }
        }

        if ($page) {
            $pageId = (int) $page['id'];
            $status = (string) $page['status'];
            $deletedAt = $page['deleted_at'];
            $publishAt = $page['publish_at'] !== null ? (string) $page['publish_at'] : null;
            $isPublished = $deletedAt === null && (
                $status === 'published'
                || ($status === 'scheduled' && $publishAt !== null && $publishAt <= gmdate('Y-m-d H:i:s'))
            );

            $isValidPreview = false;
            $previewTarget = 'default';
            if ($previewToken !== '') {
                try {
                    $ptManager = new PreviewTokenManager($pdo);
                    $verified = $ptManager->verify($previewToken, $pageId);
                    if ($verified !== null) {
                        $isValidPreview = true;
                        $previewTarget = (string) $verified['render_target'];
                    }
                } catch (Throwable) {
                    // Fallback silently if preview token table isn't migrated yet
                }
                if (!$isValidPreview && !empty($page['preview_token_hash']) && preg_match('/^[a-f0-9]{64}$/', $previewToken) === 1) {
                    $isValidPreview = hash_equals((string) $page['preview_token_hash'], hash('sha256', $previewToken));
                }
            }

            // CRITICAL FIX: An unpublished / archived / trashed CMS row MUST return HTTP 404
            // and NEVER fall through to stale prerendered static HTML.
            if (!$isPublished && !$isValidPreview) {
                $serve404();
            }

            $renderMode = (string) ($page['render_mode'] ?? 'prerender_static');
            if ($isValidPreview && in_array($previewTarget, ['cms_blocks', 'seo_overlay_static'], true)) {
                $renderMode = $previewTarget;
            }

            $isLocked = (int) ($page['is_locked_system_route'] ?? 0) === 1;
            $staticHtml = $readStaticHtml($requestPath);

            // Emit strict preview anti-indexing headers whenever preview token is active
            if ($isValidPreview) {
                header('X-Robots-Tag: noindex, nofollow');
                header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
            }

            // MODE A: prerender_static — serve exact original HTML untouched
            if ($renderMode === 'prerender_static' && $staticHtml !== null) {
                if (!$isValidPreview) {
                    header('Cache-Control: public, max-age=300');
                }
                header('Content-Type: text/html; charset=utf-8');
                http_response_code(200);
                if ($requestMethod !== 'HEAD') {
                    echo $staticHtml;
                }
                exit;
            }

            // MODE B: seo_overlay_static — keep 100% original body/JS/images/forms; replace ONLY <head> SEO
            if ($renderMode === 'seo_overlay_static' && $staticHtml !== null) {
                $seoPayload = [
                    'seo_title' => $page['seo_title'] ?? ($page['title'] . ' | GO CAB UK'),
                    'meta_description' => $page['meta_description'] ?? '',
                    'canonical_url' => $page['canonical_url'] ?? ($domain . $requestPath),
                    'robots_index' => ($isValidPreview || $isStagingEnv) ? 'noindex' : ($page['robots_index'] ?? 'index'),
                    'robots_follow' => ($isValidPreview || $isStagingEnv) ? 'nofollow' : ($page['robots_follow'] ?? 'follow'),
                    'og_title' => $page['og_title'] ?? '',
                    'og_description' => $page['og_description'] ?? '',
                    'og_image_url' => $page['og_image_url'] ?? '',
                    'og_image_alt' => $page['og_image_alt'] ?? '',
                    'schema_json' => $page['schema_json'] ?? null,
                ];
                $overlaid = CmsRenderer::applySeoOverlay($staticHtml, $seoPayload, $domain, $requestPath);
                if ($isCacheable && $cacheEnabled && !$isValidPreview) {
                    $cache->putPage($requestPath, $overlaid);
                }
                if (!$isValidPreview) {
                    header('Cache-Control: public, max-age=60, must-revalidate');
                }
                header('Content-Type: text/html; charset=utf-8');
                http_response_code(200);
                if ($requestMethod !== 'HEAD') {
                    echo $overlaid;
                }
                exit;
            }

            // MODE C: cms_blocks — render full GO CAB UK styled document from sanitized blocks
            $rawBlocksJson = ($isValidPreview && !empty($page['draft_blocks_json']))
                ? (string) $page['draft_blocks_json']
                : (string) ($page['blocks_json'] ?? '[]');
            $decodedBlocks = json_decode($rawBlocksJson, true);
            $blocks = is_array($decodedBlocks) ? $decodedBlocks : [];

            // Fail-safe guard: never replace a locked system route with an empty/corrupt block payload
            if ($isLocked && $blocks === [] && $staticHtml !== null) {
                error_log("[GO CAB UK] Fail-safe fallback to static HTML for locked route {$requestPath} (empty cms_blocks).");
                if (!$isValidPreview) {
                    header('Cache-Control: public, max-age=300');
                }
                header('Content-Type: text/html; charset=utf-8');
                http_response_code(200);
                if ($requestMethod !== 'HEAD') {
                    echo $staticHtml;
                }
                exit;
            }

            $seoTitle = (string) ($page['seo_title'] ?: $page['title'] . ' | GO CAB UK');
            $metaDesc = (string) ($page['meta_description'] ?? '');
            $canonicalRaw = (string) ($page['canonical_url'] ?: ($domain . $requestPath));
            $canonical = BlockSanitizer::sanitizeUrl($canonicalRaw, false, false);
            if ($canonical === '' || str_starts_with($canonical, '/')) {
                $canonical = $domain . ($canonical !== '' ? $canonical : $requestPath);
            }
            $robots = ($isValidPreview || $isStagingEnv)
                ? 'noindex, nofollow'
                : sprintf('%s, %s', $page['robots_index'] ?? 'index', $page['robots_follow'] ?? 'follow');
            $ogTitle = (string) ($page['og_title'] ?: $seoTitle);
            $ogDesc = (string) ($page['og_description'] ?: $metaDesc);
            $defaultOgImage = "{$domain}/src/assets/images/hero_uk_transfer_1797707585356.jpg";
            $rawOgImage = (string) ($page['og_image_url'] ?: $defaultOgImage);
            $ogImage = BlockSanitizer::sanitizeUrl($rawOgImage, false, false);
            if ($ogImage === '') {
                $ogImage = $defaultOgImage;
            } elseif (str_starts_with($ogImage, '/')) {
                $ogImage = $domain . $ogImage;
            }
            $ogImageAlt = (string) ($page['og_image_alt'] ?? '');

            $schemaTag = '';
            if (!empty($page['schema_json'])) {
                $decodedSchema = json_decode((string) $page['schema_json'], true);
                if (is_array($decodedSchema)) {
                    $encoded = json_encode($decodedSchema, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
                    if ($encoded !== false) {
                        $schemaTag = '<script type="application/ld+json" id="page-jsonld">' . $encoded . '</script>';
                    }
                }
            }

            $bodyHtml = CmsRenderer::renderBlocks($blocks, $pdo);
            $viteCss = CmsRenderer::extractViteCssTags($httpdocsDir);
            $chrome = CmsRenderer::loadSiteChrome($pdo);

            $html = CmsRenderer::renderDocument(
                $seoTitle,
                $metaDesc,
                $canonical,
                $robots,
                $ogTitle,
                $ogDesc,
                $ogImage,
                $ogImageAlt,
                $schemaTag,
                (string) $page['h1'],
                $bodyHtml,
                $viteCss,
                $chrome
            );

            if ($isCacheable && $cacheEnabled && !$isValidPreview) {
                $cache->putPage($requestPath, $html);
            }
            if (!$isValidPreview) {
                header('Cache-Control: public, max-age=60, must-revalidate');
            }
            header('Content-Type: text/html; charset=utf-8');
            http_response_code(200);
            if ($requestMethod !== 'HEAD') {
                echo $html;
            }
            exit;
        }
    } catch (Throwable $e) {
        error_log('[GO CAB UK] CMS render failed: ' . $e->getMessage());
    }
}

// 5. Fallback: serve existing prerendered static HTML ONLY on its exact canonical path
$staticFallback = $readStaticHtml($requestPath);
if ($staticFallback !== null) {
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: public, max-age=300');
    http_response_code(200);
    if ($requestMethod !== 'HEAD') {
        echo $staticFallback;
    }
    exit;
}

// 6. Genuine HTTP 404 for unknown routes
$serve404();

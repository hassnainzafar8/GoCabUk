<?php

declare(strict_types=1);

/**
 * GO CAB UK — REST API v1 Front Controller (PHP 8.3+)
 *
 * Mount point on Plesk: /httpdocs/api/v1/index.php
 * Handles: /api/v1/*
 */

ini_set('display_errors', '0');
error_reporting(E_ALL);

spl_autoload_register(static function (string $class): void {
    $prefix = 'GoCab\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $relative = str_replace('\\', '/', substr($class, strlen($prefix)));
    $file = __DIR__ . '/' . $relative . '.php';
    if (is_file($file)) {
        require_once $file;
    }
});

use GoCab\Controllers\AdminBookingController;
use GoCab\Controllers\AdminContactController;
use GoCab\Controllers\AdminUserController;
use GoCab\Controllers\AuthController;
use GoCab\Controllers\BackupController;
use GoCab\Controllers\CmsFleetController;
use GoCab\Controllers\CmsMenuController;
use GoCab\Controllers\CmsPageController;
use GoCab\Controllers\CmsPatternController;
use GoCab\Controllers\CmsSeoController;
use GoCab\Controllers\CmsSettingsController;
use GoCab\Controllers\HealthController;
use GoCab\Controllers\MediaController;
use GoCab\Controllers\PublicController;
use GoCab\Controllers\SystemController;
use GoCab\Core\AuditLogger;
use GoCab\Core\Auth;
use GoCab\Core\CacheManager;
use GoCab\Core\Config;
use GoCab\Core\Database;
use GoCab\Core\Mailer;
use GoCab\Core\MediaUsageTracker;
use GoCab\Core\PreviewTokenManager;
use GoCab\Core\RateLimiter;
use GoCab\Core\Response;
use GoCab\Core\Router;
use GoCab\Core\SitemapGenerator;

try {
    $config = Config::load();
} catch (Throwable $e) {
    error_log('[GO CAB UK] Config boot failure: ' . $e->getMessage());
    Response::error('configuration_error', 'API is temporarily unavailable.', 503);
}

date_default_timezone_set('UTC');
Response::applySecurityHeaders($config);

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

set_exception_handler(static function (Throwable $e) use ($config): never {
    $config->logError('Unhandled API exception', $e);
    Response::error('server_error', 'An unexpected server error occurred.', 500);
});

$requestUri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
$rawPath = (string) (parse_url($requestUri, PHP_URL_PATH) ?? '/');
$basePrefix = '/api/v1';
$routePath = str_starts_with($rawPath, $basePrefix) ? substr($rawPath, strlen($basePrefix)) : $rawPath;
if ($routePath === '' || $routePath === false) {
    $routePath = '/';
}

$router = new Router();

// Public health endpoint (works gracefully even if DB is temporarily unreachable)
$healthController = new HealthController($config);
$router->get('/health', static fn () => $healthController->show());

// Database-backed routes
try {
    $pdo = Database::connect($config);
} catch (Throwable $e) {
    $config->logError('Database connection failed', $e);
    Response::error('database_unavailable', 'Service is temporarily unavailable.', 503);
}

$audit = new AuditLogger($pdo);
$rateLimiter = new RateLimiter($pdo, $config->appSecret());
$auth = new Auth($pdo, $config);

$cacheDir = (string) $config->get('app.cache_dir', $config->privateDir() . '/cache');
$cacheEnabled = (bool) $config->get('cms.page_cache_enabled', false);
$cache = new CacheManager($cacheDir, $cacheEnabled);
$mediaUsage = new MediaUsageTracker($pdo);
$previewTokens = new PreviewTokenManager($pdo);
$sitemap = new SitemapGenerator($pdo, (string) $config->get('app.url', 'https://gocabuk.co.uk'));

$mailer = new Mailer($config);
$authController = new AuthController($pdo, $config, $auth, $rateLimiter, $audit, $mailer);
$publicController = new PublicController($pdo, $config, $rateLimiter, $audit);
$systemController = new SystemController($pdo, $auth);
$adminBookingController = new AdminBookingController($pdo, $config, $auth, $audit);
$adminContactController = new AdminContactController($pdo, $config, $auth, $audit);

// Phase 5C / 5D / 5F CMS Controllers
$cmsPageController = new CmsPageController($pdo, $config, $auth, $audit, $mediaUsage, $previewTokens, $cache, $sitemap);
$cmsPatternController = new CmsPatternController($pdo, $auth, $audit, $mediaUsage, $cache);
$cmsSeoController = new CmsSeoController($pdo, $config, $auth, $audit, $sitemap);
$cmsMenuController = new CmsMenuController($pdo, $auth, $audit, $cache);
$cmsSettingsController = new CmsSettingsController($pdo, $auth, $audit, $cache);
$cmsFleetController = new CmsFleetController($pdo, $auth, $audit, $mediaUsage, $cache);
$adminUserController = new AdminUserController($pdo, $auth, $audit);
$backupController = new BackupController($pdo, $config, $auth, $audit, $cache);
$mediaController = new MediaController($pdo, $config, $auth, $audit, $mediaUsage, $cache);

// Auth endpoints
$router->post('/auth/login', static fn () => $authController->login());
$router->post('/auth/logout', static fn () => $authController->logout());
$router->get('/auth/me', static fn () => $authController->me());
$router->post('/auth/forgot-password', static fn () => $authController->forgotPassword());
$router->post('/auth/reset-password', static fn () => $authController->resetPassword());
$router->post('/auth/change-password', static fn () => $authController->changePassword());

// Public website endpoints
$router->get('/public/settings', static fn () => $publicController->settings());
$router->post('/public/bookings', static fn () => $publicController->submitBooking());
$router->post('/public/contact', static fn () => $publicController->submitContact());

// Protected foundation endpoints (RBAC verification)
$router->get('/roles', static fn () => $systemController->roles());
$router->get('/modules', static fn () => $systemController->modules());
$router->get('/audit-logs', static fn () => $systemController->auditLogs());

// Protected Phase 3 admin booking & contact endpoints (RBAC + CSRF on writes)
$router->get('/admin/overview', static fn () => $adminBookingController->overview());
$router->get('/admin/bookings', static fn () => $adminBookingController->index());
$router->get('/admin/bookings/{id}', static fn (array $params) => $adminBookingController->show($params));
$router->patch('/admin/bookings/{id}', static fn (array $params) => $adminBookingController->update($params));
$router->post('/admin/bookings/{id}/quotes', static fn (array $params) => $adminBookingController->createQuote($params));
$router->get('/admin/contacts', static fn () => $adminContactController->index());
$router->patch('/admin/contacts/{id}', static fn (array $params) => $adminContactController->update($params));

// Phase 5C CMS Dashboard & Pages
$router->get('/admin/cms/dashboard', static fn () => $cmsPageController->dashboard());
$router->get('/admin/cms/check-slug', static fn () => $cmsPageController->checkSlug());
$router->get('/admin/cms/seo-audit', static fn () => $cmsPageController->seoAudit());
$router->get('/admin/cms/static-page', static fn () => $cmsPageController->showStaticPage());
$router->post('/admin/cms/static-page/import-draft', static fn () => $cmsPageController->importStaticPageDraft());
$router->post('/admin/cms/static-page/save-draft', static fn () => $cmsPageController->saveStaticPageDraft());
$router->get('/admin/cms/pages', static fn () => $cmsPageController->index());
$router->post('/admin/cms/pages', static fn () => $cmsPageController->store());
$router->get('/admin/cms/pages/{id}', static fn (array $params) => $cmsPageController->show($params));
$router->patch('/admin/cms/pages/{id}', static fn (array $params) => $cmsPageController->update($params));
$router->put('/admin/cms/pages/{id}/seo', static fn (array $params) => $cmsPageController->updateSeo($params));
$router->post('/admin/cms/pages/{id}/publish', static fn (array $params) => $cmsPageController->publish($params));
$router->post('/admin/cms/pages/{id}/unpublish', static fn (array $params) => $cmsPageController->unpublish($params));
$router->post('/admin/cms/pages/{id}/archive', static fn (array $params) => $cmsPageController->archive($params));
$router->post('/admin/cms/pages/{id}/trash', static fn (array $params) => $cmsPageController->trash($params));
$router->post('/admin/cms/pages/{id}/restore', static fn (array $params) => $cmsPageController->restore($params));
$router->post('/admin/cms/pages/{id}/duplicate', static fn (array $params) => $cmsPageController->duplicate($params));
$router->post('/admin/cms/pages/{id}/switch-mode', static fn (array $params) => $cmsPageController->switchMode($params));
$router->post('/admin/cms/pages/{id}/import-static-content', static fn (array $params) => $cmsPageController->importStaticContent($params));
$router->post('/admin/cms/pages/{id}/preview-token', static fn (array $params) => $cmsPageController->createPreviewToken($params));
$router->delete('/admin/cms/pages/{id}/preview-token/{tokenId}', static fn (array $params) => $cmsPageController->revokePreviewToken($params));
$router->get('/admin/cms/pages/{id}/revisions', static fn (array $params) => $cmsPageController->revisions($params));
$router->post('/admin/cms/pages/{id}/revisions/{revId}/restore', static fn (array $params) => $cmsPageController->restoreRevision($params));

// Phase 5C Reusable Patterns
$router->get('/admin/cms/patterns', static fn () => $cmsPatternController->index());
$router->post('/admin/cms/patterns', static fn () => $cmsPatternController->store());
$router->patch('/admin/cms/patterns/{id}', static fn (array $params) => $cmsPatternController->update($params));
$router->post('/admin/cms/patterns/{id}/duplicate', static fn (array $params) => $cmsPatternController->duplicate($params));
$router->delete('/admin/cms/patterns/{id}', static fn (array $params) => $cmsPatternController->destroy($params));

// Phase 5C/5F SEO, Redirects, Sitemap & robots.txt
$router->get('/admin/redirects', static fn () => $cmsSeoController->listRedirects());
$router->post('/admin/redirects', static fn () => $cmsSeoController->storeRedirect());
$router->patch('/admin/redirects/{id}', static fn (array $params) => $cmsSeoController->updateRedirect($params));
$router->delete('/admin/redirects/{id}', static fn (array $params) => $cmsSeoController->deleteRedirect($params));
$router->get('/admin/seo/sitemap-preview', static fn () => $cmsSeoController->previewSitemap());
$router->post('/admin/seo/sitemap-rebuild', static fn () => $cmsSeoController->rebuildSitemap());
$router->get('/admin/seo/robots', static fn () => $cmsSeoController->getRobots());
$router->put('/admin/seo/robots', static fn () => $cmsSeoController->updateRobots());

// Phase 5D Media Library
$router->get('/admin/media', static fn () => $mediaController->index());
$router->post('/admin/media', static fn () => $mediaController->upload());
$router->get('/admin/media/{id}', static fn (array $params) => $mediaController->show($params));
$router->patch('/admin/media/{id}', static fn (array $params) => $mediaController->update($params));
$router->post('/admin/media/{id}/replace', static fn (array $params) => $mediaController->replace($params));
$router->delete('/admin/media/{id}', static fn (array $params) => $mediaController->destroy($params));

// Phase 5F Navigation Menus, Site Settings, Fleet Content, Users & Roles, Backups & Cache
$router->get('/admin/menus', static fn () => $cmsMenuController->index());
$router->put('/admin/menus/{location}', static fn (array $params) => $cmsMenuController->replaceLocation($params));
$router->get('/admin/settings', static fn () => $cmsSettingsController->index());
$router->patch('/admin/settings/{key}', static fn (array $params) => $cmsSettingsController->update($params));
$router->get('/admin/fleet-categories', static fn () => $cmsFleetController->index());
$router->patch('/admin/fleet-categories/{id}', static fn (array $params) => $cmsFleetController->update($params));
$router->get('/admin/users', static fn () => $adminUserController->index());
$router->post('/admin/users', static fn () => $adminUserController->store());
$router->patch('/admin/users/{id}', static fn (array $params) => $adminUserController->update($params));
$router->post('/admin/users/{id}/roles', static fn (array $params) => $adminUserController->updateRoles($params));
$router->post('/admin/users/{id}/reset-password', static fn (array $params) => $adminUserController->createResetToken($params));
$router->get('/admin/backups', static fn () => $backupController->index());
$router->post('/admin/backups/run', static fn () => $backupController->runSnapshot());
$router->post('/admin/cache/clear', static fn () => $backupController->clearCache());

$router->dispatch($method, $routePath);

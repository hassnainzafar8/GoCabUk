<?php

declare(strict_types=1);

namespace GoCab\Core;

use PDO;
use RuntimeException;

/**
 * Generates and atomically writes `sitemap.xml` from all published, indexable CMS pages
 * across ALL THREE render modes (`prerender_static`, `seo_overlay_static`, `cms_blocks`).
 *
 * Excludes:
 *   - `/admin`, `/api/*`, and any non-public system path
 *   - `draft`, `unpublished`, `trashed`, `archived`, and future `scheduled` pages
 *   - `robots_index = 'noindex'` or `sitemap_include = 0` pages
 *
 * Phase 5B foundation only: not yet triggered automatically on live requests (Phase 5C).
 */
final class SitemapGenerator
{
    private readonly string $baseUrl;

    public function __construct(
        private readonly PDO $pdo,
        string $baseUrl
    ) {
        $normalized = rtrim(trim($baseUrl), '/');
        if (!filter_var($normalized, FILTER_VALIDATE_URL)) {
            throw new RuntimeException('SitemapGenerator requires a valid canonical base URL.');
        }
        $this->baseUrl = $normalized;
    }

    /**
     * Collects eligible URLs across all 3 render modes.
     *
     * @return list<array{loc: string, lastmod: ?string, changefreq: ?string, priority: ?string}>
     */
    public function collectEntries(): array
    {
        $nowUtc = gmdate('Y-m-d H:i:s');
        $stmt = $this->pdo->prepare(
            "SELECT p.path, p.updated_at, p.published_at,
                    s.canonical_url, s.robots_index, s.sitemap_include,
                    s.sitemap_changefreq, s.sitemap_priority
             FROM cms_pages p
             LEFT JOIN cms_seo_meta s ON s.page_id = p.id
             WHERE p.deleted_at IS NULL
               AND (
                   p.status = 'published'
                   OR (p.status = 'scheduled' AND p.publish_at IS NOT NULL AND p.publish_at <= :now)
               )
               AND COALESCE(s.robots_index, 'index') = 'index'
               AND COALESCE(s.sitemap_include, 1) = 1
             ORDER BY p.is_homepage DESC, p.path ASC"
        );
        $stmt->execute(['now' => $nowUtc]);

        $baseHost = strtolower((string) parse_url($this->baseUrl, PHP_URL_HOST));
        $seen = [];
        $entries = [];

        foreach ($stmt->fetchAll() as $row) {
            $path = (string) ($row['path'] ?? '');
            if ($path === '' || !str_starts_with($path, '/')) {
                continue;
            }
            if (
                $path === '/admin'
                || str_starts_with($path, '/admin/')
                || str_starts_with($path, '/api/')
            ) {
                continue;
            }

            $candidate = (string) ($row['canonical_url'] ?: ($this->baseUrl . $path));
            $loc = BlockSanitizer::sanitizeUrl($candidate, false, false);
            if ($loc === '' || str_starts_with($loc, '/')) {
                $loc = $this->baseUrl . $path;
            }
            $locHost = strtolower((string) parse_url($loc, PHP_URL_HOST));
            if ($locHost !== $baseHost) {
                // Never emit cross-domain canonical URLs in the site sitemap
                $loc = $this->baseUrl . $path;
            }
            if (isset($seen[$loc])) {
                continue;
            }
            $seen[$loc] = true;

            $lastmodRaw = (string) ($row['updated_at'] ?: $row['published_at'] ?: '');
            $lastmod = null;
            if ($lastmodRaw !== '') {
                $ts = strtotime($lastmodRaw . ' UTC');
                if ($ts !== false) {
                    $lastmod = gmdate('Y-m-d', $ts);
                }
            }

            $freq = isset($row['sitemap_changefreq']) && is_string($row['sitemap_changefreq'])
                ? $row['sitemap_changefreq']
                : null;
            $priority = isset($row['sitemap_priority']) && is_numeric($row['sitemap_priority'])
                ? number_format(max(0.0, min(1.0, (float) $row['sitemap_priority'])), 1, '.', '')
                : null;

            $entries[] = [
                'loc' => $loc,
                'lastmod' => $lastmod,
                'changefreq' => $freq,
                'priority' => $priority,
            ];
        }

        return $entries;
    }

    /**
     * @param list<array{loc: string, lastmod: ?string, changefreq: ?string, priority: ?string}>|null $entries
     */
    public function buildXml(?array $entries = null): string
    {
        $entries = $entries ?? $this->collectEntries();
        $lines = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ];

        $esc = static fn (string $v): string => htmlspecialchars($v, ENT_XML1 | ENT_QUOTES, 'UTF-8');
        foreach ($entries as $entry) {
            $lines[] = '  <url>';
            $lines[] = '    <loc>' . $esc($entry['loc']) . '</loc>';
            if ($entry['lastmod'] !== null) {
                $lines[] = '    <lastmod>' . $esc($entry['lastmod']) . '</lastmod>';
            }
            if ($entry['changefreq'] !== null) {
                $lines[] = '    <changefreq>' . $esc($entry['changefreq']) . '</changefreq>';
            }
            if ($entry['priority'] !== null) {
                $lines[] = '    <priority>' . $esc($entry['priority']) . '</priority>';
            }
            $lines[] = '  </url>';
        }
        $lines[] = '</urlset>';
        $lines[] = '';

        return implode("\n", $lines);
    }

    /**
     * Atomically writes `sitemap.xml` inside the configured `httpdocsDir`.
     *
     * @return array{path: string, url_count: int}
     */
    public function writeAtomic(string $httpdocsDir): array
    {
        $dirReal = realpath($httpdocsDir);
        if ($dirReal === false || !is_dir($dirReal)) {
            throw new RuntimeException('SitemapGenerator target directory does not exist.');
        }

        $entries = $this->collectEntries();
        $xml = $this->buildXml($entries);
        $target = $dirReal . DIRECTORY_SEPARATOR . 'sitemap.xml';
        $tmp = $dirReal . DIRECTORY_SEPARATOR . '.sitemap.xml.tmp.' . bin2hex(random_bytes(6));

        $written = @file_put_contents($tmp, $xml, LOCK_EX);
        if ($written === false) {
            @unlink($tmp);
            throw new RuntimeException('Failed to write temporary sitemap file.');
        }
        @chmod($tmp, 0644);
        if (!@rename($tmp, $target)) {
            @unlink($tmp);
            throw new RuntimeException('Failed to atomically replace sitemap.xml.');
        }

        return [
            'path' => $target,
            'url_count' => count($entries),
        ];
    }
}

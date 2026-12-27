<?php

declare(strict_types=1);

namespace GoCab\Core;

use PDO;

/**
 * GO CAB UK — CMS HTML Renderer & Safe SEO `<head>` Overlay Engine (Phase 5C)
 *
 * Guarantees strict preservation of the 45 existing prerendered pages:
 *   - `prerender_static`: never invokes `renderCmsBlocks()`.
 *   - `seo_overlay_static`: replaces ONLY `<head>` SEO tags (single-instance deduplicated)
 *     and embeds `#cms-seo-override-json` so React `SeoHead.tsx` preserves overrides.
 *   - `cms_blocks`: renders full GO CAB UK styled HTML using compiled Vite CSS,
 *     live `navigation_menus`, and `site_settings` (`brand`, `contact`, `announcement`,
 *     `global_ctas`, `footer_copy`).
 */
final class CmsRenderer
{
    /**
     * Safely overlays ONLY `<head>` SEO tags on a prerendered static HTML document.
     * Leaves `<body>`, React hydration markup, forms, images, tables, and scripts untouched.
     *
     * @param array<string, mixed> $seo
     */
    public static function applySeoOverlay(
        string $staticHtml,
        array $seo,
        string $domain,
        string $requestPath
    ): string {
        $escape = static fn (string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

        $seoTitle = trim((string) ($seo['seo_title'] ?? ''));
        $metaDesc = trim((string) ($seo['meta_description'] ?? ''));
        $canonicalRaw = trim((string) ($seo['canonical_url'] ?? ''));
        $canonical = BlockSanitizer::sanitizeUrl($canonicalRaw, false, false);
        if ($canonical === '' || str_starts_with($canonical, '/')) {
            $canonical = rtrim($domain, '/') . ($canonical !== '' ? $canonical : $requestPath);
        }

        $robotsIndex = (($seo['robots_index'] ?? 'index') === 'noindex') ? 'noindex' : 'index';
        $robotsFollow = (($seo['robots_follow'] ?? 'follow') === 'nofollow') ? 'nofollow' : 'follow';
        $robots = "{$robotsIndex}, {$robotsFollow}";

        $ogTitle = trim((string) ($seo['og_title'] ?? '')) ?: $seoTitle;
        $ogDesc = trim((string) ($seo['og_description'] ?? '')) ?: $metaDesc;
        $ogImgRaw = trim((string) ($seo['og_image_url'] ?? ''));
        $ogImg = BlockSanitizer::sanitizeUrl($ogImgRaw, false, false);
        if ($ogImg !== '' && str_starts_with($ogImg, '/')) {
            $ogImg = rtrim($domain, '/') . $ogImg;
        }
        $ogImgAlt = trim((string) ($seo['og_image_alt'] ?? ''));

        $schemaJson = null;
        if (!empty($seo['schema_json'])) {
            $decoded = is_string($seo['schema_json'])
                ? json_decode($seo['schema_json'], true)
                : $seo['schema_json'];
            if (is_array($decoded)) {
                $schemaJson = json_encode($decoded, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            }
        }

        // Operate ONLY inside <head>...</head>
        if (preg_match('#<head\b[^>]*>([\s\S]*?)</head>#i', $staticHtml, $headMatch, PREG_OFFSET_CAPTURE) !== 1) {
            return $staticHtml;
        }

        $headOpenEnd = strpos($staticHtml, '>', $headMatch[0][1]);
        if ($headOpenEnd === false) {
            return $staticHtml;
        }
        $headInner = $headMatch[1][0];
        $headInnerStart = $headMatch[1][1];
        $headInnerLen = strlen($headInner);

        // Strip existing managed tags so ZERO duplicates are ever emitted
        $stripPatterns = [
            '#\s*<title\b[^>]*>[\s\S]*?</title>#i',
            '#\s*<meta\b[^>]*\bname=["\'](?:description|robots|twitter:card|twitter:title|twitter:description|twitter:image|twitter:image:alt)["\'][^>]*>#i',
            '#\s*<meta\b[^>]*\bproperty=["\'](?:og:title|og:description|og:url|og:image|og:image:alt)["\'][^>]*>#i',
            '#\s*<link\b[^>]*\brel=["\']canonical["\'][^>]*>#i',
            '#\s*<script\b[^>]*\bid=["\']cms-seo-override-json["\'][^>]*>[\s\S]*?</script>#i',
        ];
        if ($schemaJson !== null) {
            $stripPatterns[] = '#\s*<script\b[^>]*\bid=["\']page-jsonld["\'][^>]*>[\s\S]*?</script>#i';
        }
        $cleanedHead = preg_replace($stripPatterns, '', $headInner) ?? $headInner;

        $injected = [];
        if ($seoTitle !== '') {
            $injected[] = '<title>' . $escape($seoTitle) . '</title>';
        }
        if ($metaDesc !== '') {
            $injected[] = '<meta name="description" content="' . $escape($metaDesc) . '" />';
        }
        $injected[] = '<link rel="canonical" href="' . $escape($canonical) . '" />';
        $injected[] = '<meta name="robots" content="' . $escape($robots) . '" />';

        if ($ogTitle !== '') {
            $injected[] = '<meta property="og:title" content="' . $escape($ogTitle) . '" />';
            $injected[] = '<meta name="twitter:title" content="' . $escape($ogTitle) . '" />';
        }
        if ($ogDesc !== '') {
            $injected[] = '<meta property="og:description" content="' . $escape($ogDesc) . '" />';
            $injected[] = '<meta name="twitter:description" content="' . $escape($ogDesc) . '" />';
        }
        $injected[] = '<meta property="og:url" content="' . $escape($canonical) . '" />';
        if ($ogImg !== '') {
            $injected[] = '<meta property="og:image" content="' . $escape($ogImg) . '" />';
            $injected[] = '<meta name="twitter:image" content="' . $escape($ogImg) . '" />';
        }
        if ($ogImgAlt !== '') {
            $injected[] = '<meta property="og:image:alt" content="' . $escape($ogImgAlt) . '" />';
            if (
                $requestPath === '/airport-transfers'
                || $requestPath === '/birmingham-airport-transfers/'
                || $requestPath === '/bristol-airport-transfers/'
                || $requestPath === '/corporate-travel'
                || $requestPath === '/destinations'
            ) {
                $injected[] = '<meta name="twitter:image:alt" content="' . $escape($ogImgAlt) . '" />';
            }
        }
        $injected[] = '<meta name="twitter:card" content="summary_large_image" />';

        if ($schemaJson !== null && $schemaJson !== false) {
            $injected[] = '<script type="application/ld+json" id="page-jsonld">' . $schemaJson . '</script>';
        }

        // Embed override JSON so React SeoHead.tsx respects CMS overrides on client hydration
        $overridePayload = [
            'title' => $seoTitle,
            'description' => $metaDesc,
            'canonicalUrl' => $canonical,
            'robots' => $robots,
            'ogTitle' => $ogTitle,
            'ogDescription' => $ogDesc,
            'ogImage' => $ogImg,
            'ogImageAlt' => $ogImgAlt,
            'hasSchemaOverride' => $schemaJson !== null && $schemaJson !== false,
        ];
        $overrideJson = json_encode($overridePayload, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        if ($overrideJson !== false) {
            $injected[] = '<script type="application/json" id="cms-seo-override-json">' . $overrideJson . '</script>';
        }

        $newHeadInner = "\n    " . implode("\n    ", $injected) . $cleanedHead;
        return substr($staticHtml, 0, $headInnerStart)
            . $newHeadInner
            . substr($staticHtml, $headInnerStart + $headInnerLen);
    }

    /**
     * Loads public site settings + active navigation menus from MySQL with safe brand defaults.
     *
     * @return array{
     *   brand: array<string, mixed>,
     *   contact: array<string, mixed>,
     *   announcement: array<string, mixed>,
     *   global_ctas: array<string, mixed>,
     *   footer_copy: array<string, mixed>,
     *   menus: array<string, list<array<string, mixed>>>
     * }
     */
    public static function loadSiteChrome(?PDO $pdo): array
    {
        $chrome = [
            'brand' => [
                'name' => 'GO CAB UK',
                'tagline' => 'Affordable Rides. Across the UK.',
                'domain' => 'https://gocabuk.co.uk',
                'positioning' => 'Our Own Fleet. Our Own Drivers. Direct Airport Transfers.',
            ],
            'contact' => [
                'booking_email' => 'booking@gocab.co.uk',
                'corporate_email' => 'booking@gocab.co.uk',
                'phone' => '',
                'whatsapp' => '',
                'address' => '',
                'opening_hours' => '',
            ],
            'announcement' => [
                'enabled' => false,
                'message' => '',
                'link_url' => '',
            ],
            'global_ctas' => [
                'primary_label' => 'Book Now',
                'primary_url' => '/book',
                'secondary_label' => 'Contact Us',
                'secondary_url' => '/contact-us',
            ],
            'footer_copy' => [
                'summary' => 'Our own fleet. Our own drivers. Direct airport transfers across the UK, with Heathrow Airport transfers as our primary focus.',
                'copyright_name' => 'GO CAB UK',
            ],
            'menus' => [
                'header' => [
                    ['label' => 'Home', 'url' => '/', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Airport Transfers', 'url' => '/airport-transfers', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Destinations', 'url' => '/destinations', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Our Fleet', 'url' => '/our-fleet', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Our Services', 'url' => '/our-services', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Corporate Travel', 'url' => '/corporate-travel', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'About Us', 'url' => '/about-us', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Contact Us', 'url' => '/contact-us', 'open_new_tab' => false, 'children' => []],
                ],
                'footer_nav' => [
                    ['label' => 'Home', 'url' => '/', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Airport Transfers', 'url' => '/airport-transfers', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Destinations', 'url' => '/destinations', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Our Fleet', 'url' => '/our-fleet', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Our Services', 'url' => '/our-services', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Corporate Travel', 'url' => '/corporate-travel', 'open_new_tab' => false, 'children' => []],
                ],
                'footer_airports' => [
                    ['label' => 'Heathrow Airport (LHR)', 'url' => '/heathrow-airport-transfers/', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Gatwick Airport (LGW)', 'url' => '/gatwick-airport-transfers/', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Luton Airport (LTN)', 'url' => '/luton-airport-transfers/', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Stansted Airport (STN)', 'url' => '/stansted-airport-transfers/', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Manchester Airport (MAN)', 'url' => '/manchester-airport-transfers/', 'open_new_tab' => false, 'children' => []],
                ],
                'footer_legal' => [
                    ['label' => 'About Us', 'url' => '/about-us', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Contact Us', 'url' => '/contact-us', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Privacy Policy', 'url' => '/privacy-policy', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Terms & Conditions', 'url' => '/terms-and-conditions', 'open_new_tab' => false, 'children' => []],
                    ['label' => 'Cancellation Policy', 'url' => '/cancellation-policy', 'open_new_tab' => false, 'children' => []],
                ],
            ],
        ];

        if ($pdo === null) {
            return $chrome;
        }

        try {
            $sStmt = $pdo->query('SELECT setting_key, setting_value_json FROM site_settings WHERE is_public = 1');
            foreach ($sStmt->fetchAll() as $row) {
                $key = (string) $row['setting_key'];
                $val = json_decode((string) $row['setting_value_json'], true);
                if (is_array($val) && array_key_exists($key, $chrome)) {
                    $chrome[$key] = array_merge($chrome[$key], $val);
                }
            }
        } catch (\Throwable) {
            // Keep safe defaults
        }

        try {
            $mStmt = $pdo->query(
                'SELECT id, location, label, url, parent_id, sort_order, open_new_tab
                 FROM navigation_menus
                 WHERE is_active = 1
                 ORDER BY location ASC, sort_order ASC, id ASC'
            );
            $byLoc = [];
            foreach ($mStmt->fetchAll() as $item) {
                $loc = (string) $item['location'];
                $byLoc[$loc][] = $item;
            }
            foreach ($byLoc as $loc => $rows) {
                $chrome['menus'][$loc] = self::buildMenuTree($rows);
            }
        } catch (\Throwable) {
            // Fallback without parent_id if Migration 002 not yet applied
            try {
                $mStmt = $pdo->query(
                    'SELECT id, location, label, url, NULL AS parent_id, sort_order, open_new_tab
                     FROM navigation_menus
                     WHERE is_active = 1
                     ORDER BY location ASC, sort_order ASC, id ASC'
                );
                $byLoc = [];
                foreach ($mStmt->fetchAll() as $item) {
                    $byLoc[(string) $item['location']][] = $item;
                }
                foreach ($byLoc as $loc => $rows) {
                    $chrome['menus'][$loc] = self::buildMenuTree($rows);
                }
            } catch (\Throwable) {
                // Keep safe defaults
            }
        }

        return $chrome;
    }

    /**
     * Extracts compiled Vite CSS link tags from root `index.html`.
     */
    public static function extractViteCssTags(string $httpdocsDir): string
    {
        $baseReal = realpath($httpdocsDir);
        $indexResolved = $baseReal !== false ? realpath($baseReal . DIRECTORY_SEPARATOR . 'index.html') : false;
        if (
            $baseReal === false
            || $indexResolved === false
            || !str_starts_with($indexResolved, $baseReal . DIRECTORY_SEPARATOR)
            || !is_file($indexResolved)
        ) {
            return '';
        }
        $html = @file_get_contents($indexResolved);
        if (!is_string($html)) {
            return '';
        }
        $tags = [];
        if (preg_match('#<head\b[^>]*>([\s\S]*?)</head>#i', $html, $headMatch) === 1) {
            if (preg_match_all('#<link\b[^>]*>#i', $headMatch[1], $links)) {
                foreach ($links[0] as $tag) {
                    if (
                        preg_match('#\brel=["\']stylesheet["\']#i', $tag) === 1
                        && preg_match('#\bhref=["\'](/assets/[^"\'\\\\<>]+)["\']#i', $tag, $hrefMatch) === 1
                        && !str_contains($hrefMatch[1], '//')
                    ) {
                        $tags[] = $tag;
                    }
                }
            }
        }
        return implode("\n    ", $tags);
    }

    /**
     * Renders structured CMS blocks safely into semantic GO CAB UK HTML.
     *
     * @param list<mixed> $blocks
     */
    public static function renderBlocks(array $blocks, ?PDO $pdo = null, int $depth = 0): string
    {
        if ($depth > BlockSanitizer::MAX_DEPTH) {
            return '';
        }

        $escape = static fn (string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $out = [];

        foreach ($blocks as $block) {
            if (!is_array($block)) {
                continue;
            }
            $type = (string) ($block['type'] ?? 'paragraph');
            $align = match ((string) ($block['align'] ?? 'left')) {
                'center' => ' text-center',
                'right' => ' text-right',
                default => '',
            };

            switch ($type) {
                case 'heading':
                    $level = max(1, min(6, (int) ($block['level'] ?? 2)));
                    $anchor = !empty($block['anchor']) && is_string($block['anchor'])
                        ? ' id="' . $escape($block['anchor']) . '"'
                        : '';
                    $cls = match ($level) {
                        1 => 'text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A] mt-2 mb-4',
                        2 => 'text-2xl sm:text-3xl font-bold text-[#10243A] mt-10 mb-4',
                        3 => 'text-xl font-semibold text-[#10243A] mt-8 mb-3',
                        default => 'text-lg font-semibold text-[#10243A] mt-6 mb-2',
                    };
                    $out[] = "<h{$level}{$anchor} class=\"{$cls}{$align}\">" . $escape((string) ($block['text'] ?? '')) . "</h{$level}>";
                    break;

                case 'paragraph':
                    if (isset($block['runs']) && is_array($block['runs'])) {
                        $out[] = "<p class=\"my-4 text-[15px] leading-relaxed text-[#506072]{$align}\">" . self::renderInlineRuns($block['runs'], $escape) . '</p>';
                    } else {
                        $text = nl2br($escape((string) ($block['text'] ?? '')), false);
                        $out[] = "<p class=\"my-4 text-[15px] leading-relaxed text-[#506072]{$align}\">{$text}</p>";
                    }
                    break;

                case 'list':
                    $style = (string) ($block['style'] ?? (($block['ordered'] ?? false) === true ? 'ordered' : 'unordered'));
                    $tag = $style === 'ordered' ? 'ol' : 'ul';
                    $listCls = match ($style) {
                        'ordered' => 'my-4 ml-6 list-decimal space-y-2 text-[15px] text-[#506072]',
                        'check' => 'my-4 space-y-2 text-[15px] text-[#506072]',
                        default => 'my-4 ml-6 list-disc space-y-2 text-[15px] text-[#506072]',
                    };
                    $lis = [];
                    foreach (is_array($block['items'] ?? null) ? $block['items'] : [] as $item) {
                        $t = $escape((string) $item);
                        $lis[] = $style === 'check'
                            ? "<li class=\"flex items-start gap-2\"><span class=\"text-[#0F7E69] font-bold\">&#10003;</span><span>{$t}</span></li>"
                            : "<li>{$t}</li>";
                    }
                    if ($lis !== []) {
                        $out[] = "<{$tag} class=\"{$listCls}\">" . implode('', $lis) . "</{$tag}>";
                    }
                    break;

                case 'image':
                    $src = BlockSanitizer::sanitizeUrl((string) ($block['src'] ?? ''), false, false);
                    if ($src === '') {
                        break;
                    }
                    $alt = $escape((string) ($block['alt'] ?? ''));
                    $loading = (($block['lazy'] ?? true) === false) ? 'eager' : 'lazy';
                    $imgTag = '<img src="' . $escape($src) . '" alt="' . $alt . '" loading="' . $loading . '" decoding="async" class="w-full h-auto rounded-lg border border-[#DCE3EA]" />';
                    $href = !empty($block['href']) ? BlockSanitizer::sanitizeUrl((string) $block['href'], true, true) : '';
                    if ($href !== '') {
                        $imgTag = '<a href="' . $escape($href) . '">' . $imgTag . '</a>';
                    }
                    $caption = !empty($block['caption'])
                        ? '<figcaption class="mt-2 text-xs text-[#506072]">' . $escape((string) $block['caption']) . '</figcaption>'
                        : '';
                    $out[] = "<figure class=\"my-6\">{$imgTag}{$caption}</figure>";
                    break;

                case 'gallery':
                    $items = is_array($block['items'] ?? null) ? $block['items'] : [];
                    $layout = (string) ($block['layout'] ?? 'grid');
                    $cols = max(2, min(4, (int) ($block['columns'] ?? 3)));
                    $gridCls = match ($cols) {
                        2 => 'grid-cols-1 sm:grid-cols-2',
                        4 => 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
                        default => 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
                    };
                    $figs = [];
                    foreach ($items as $idx => $item) {
                        if (!is_array($item)) {
                            continue;
                        }
                        $src = BlockSanitizer::sanitizeUrl((string) ($item['src'] ?? ''), false, false);
                        if ($src === '') {
                            continue;
                        }
                        $span = ($layout === 'bento' && $idx === 0) ? ' sm:col-span-2' : '';
                        $cap = !empty($item['caption'])
                            ? '<figcaption class="mt-1.5 text-xs text-[#506072]">' . $escape((string) $item['caption']) . '</figcaption>'
                            : '';
                        $figs[] = "<figure class=\"{$span}\"><img src=\"" . $escape($src) . '" alt="' . $escape((string) ($item['alt'] ?? '')) . "\" loading=\"lazy\" decoding=\"async\" class=\"w-full h-56 object-cover rounded-lg border border-[#DCE3EA]\" />{$cap}</figure>";
                    }
                    if ($figs !== []) {
                        $out[] = "<div class=\"my-8 grid {$gridCls} gap-4\">" . implode('', $figs) . '</div>';
                    }
                    break;

                case 'button':
                    $href = BlockSanitizer::sanitizeUrl((string) ($block['href'] ?? '/book'), true, true) ?: '/book';
                    $label = $escape((string) ($block['label'] ?? 'Request a Quote'));
                    $variant = (string) ($block['variant'] ?? 'primary');
                    $cls = match ($variant) {
                        'navy' => 'inline-flex items-center rounded-md bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#193554] transition-colors',
                        'secondary', 'outline' => 'inline-flex items-center rounded-md border border-[#10243A] px-5 py-2.5 text-sm font-semibold text-[#10243A] hover:bg-[#F3F6F8] transition-colors',
                        default => 'inline-flex items-center rounded-md bg-[#0F7E69] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0C6957] transition-colors',
                    };
                    $targetAttr = !empty($block['new_tab']) ? ' target="_blank" rel="noopener noreferrer"' : '';
                    $out[] = "<p class=\"my-5{$align}\"><a href=\"" . $escape($href) . '" class="' . $cls . '"' . $targetAttr . '>' . $label . '</a></p>';
                    break;

                case 'cta':
                    $toneKey = (string) ($block['tone'] ?? 'navy');
                    $tone = self::toneClasses($toneKey);
                    $isDark = $toneKey === 'navy';
                    $hCls = $isDark ? 'text-white' : 'text-[#10243A]';
                    $pCls = $isDark ? 'text-[#C7D3DF]' : 'text-[#506072]';
                    $btns = [];
                    $primaryHref = BlockSanitizer::sanitizeUrl((string) ($block['button_href'] ?? '/book'), true, true) ?: '/book';
                    $primaryLabel = trim((string) ($block['button_label'] ?? ''));
                    if ($primaryLabel !== '') {
                        $btns[] = '<a href="' . $escape($primaryHref) . '" class="inline-flex items-center rounded-md bg-[#0F7E69] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0C6957] transition-colors">' . $escape($primaryLabel) . '</a>';
                    }
                    $secLabel = trim((string) ($block['secondary_label'] ?? ''));
                    $secHref = BlockSanitizer::sanitizeUrl((string) ($block['secondary_href'] ?? ''), true, true);
                    if ($secLabel !== '' && $secHref !== '') {
                        $sc = $isDark ? 'border border-white/60 text-white hover:bg-white/10' : 'border border-[#10243A] text-[#10243A] hover:bg-white';
                        $btns[] = '<a href="' . $escape($secHref) . '" class="inline-flex items-center rounded-md px-5 py-2.5 text-sm font-semibold transition-colors ' . $sc . '">' . $escape($secLabel) . '</a>';
                    }
                    $headingHtml = !empty($block['heading']) ? '<h2 class="text-2xl font-bold ' . $hCls . '">' . $escape((string) $block['heading']) . '</h2>' : '';
                    $bodyCopy = (string) ($block['body'] ?? $block['text'] ?? '');
                    $textHtml = $bodyCopy !== '' ? '<p class="mt-2 max-w-2xl text-sm leading-relaxed ' . $pCls . '">' . nl2br($escape($bodyCopy), false) . '</p>' : '';
                    $btnsHtml = $btns !== [] ? '<div class="mt-5 flex flex-wrap gap-3">' . implode('', $btns) . '</div>' : '';
                    $out[] = "<section class=\"my-8 rounded-xl p-6 sm:p-8 {$tone}\">{$headingHtml}{$textHtml}{$btnsHtml}</section>";
                    break;

                case 'cta_group':
                    $tone = self::toneClasses((string) ($block['tone'] ?? 'navy'));
                    $isDark = ($block['tone'] ?? 'navy') === 'navy';
                    $hCls = $isDark ? 'text-white' : 'text-[#10243A]';
                    $pCls = $isDark ? 'text-[#C7D3DF]' : 'text-[#506072]';
                    $btns = [];
                    foreach (is_array($block['buttons'] ?? null) ? $block['buttons'] : [] as $btn) {
                        if (!is_array($btn)) {
                            continue;
                        }
                        $bh = BlockSanitizer::sanitizeUrl((string) ($btn['href'] ?? '/book'), true, true) ?: '/book';
                        $bl = $escape((string) ($btn['label'] ?? 'Request a Quote'));
                        $bv = (string) ($btn['variant'] ?? 'primary');
                        $bc = $bv === 'outline'
                            ? ($isDark ? 'border border-white/60 text-white hover:bg-white/10' : 'border border-[#10243A] text-[#10243A] hover:bg-white')
                            : 'bg-[#0F7E69] text-white hover:bg-[#0C6957]';
                        $btns[] = '<a href="' . $escape($bh) . '" class="inline-flex items-center rounded-md px-5 py-2.5 text-sm font-semibold transition-colors ' . $bc . '">' . $bl . '</a>';
                    }
                    $headingHtml = !empty($block['heading']) ? '<h2 class="text-2xl font-bold ' . $hCls . '">' . $escape((string) $block['heading']) . '</h2>' : '';
                    $textHtml = !empty($block['text']) ? '<p class="mt-2 max-w-2xl text-sm leading-relaxed ' . $pCls . '">' . $escape((string) $block['text']) . '</p>' : '';
                    $btnsHtml = $btns !== [] ? '<div class="mt-5 flex flex-wrap gap-3">' . implode('', $btns) . '</div>' : '';
                    $out[] = "<section class=\"my-8 rounded-xl p-6 sm:p-8 {$tone}\">{$headingHtml}{$textHtml}{$btnsHtml}</section>";
                    break;

                case 'columns':
                    $cols = is_array($block['columns'] ?? null) ? $block['columns'] : [];
                    $count = max(1, min(3, count($cols)));
                    $gridCls = match ((string) ($block['layout'] ?? $block['ratio'] ?? '50-50')) {
                        '60-40', '66-33' => 'md:grid-cols-[2fr_1fr]',
                        '40-60', '33-66' => 'md:grid-cols-[1fr_2fr]',
                        '33-33-33' => 'md:grid-cols-3',
                        default => $count === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2',
                    };
                    $colHtml = [];
                    foreach ($cols as $colItem) {
                        if (is_array($colItem) && isset($colItem['blocks']) && is_array($colItem['blocks'])) {
                            $colHtml[] = '<div class="min-w-0">' . self::renderBlocks($colItem['blocks'], $pdo, $depth + 1) . '</div>';
                        } elseif (is_array($colItem)) {
                            $colHtml[] = '<div class="min-w-0">' . self::renderBlocks($colItem, $pdo, $depth + 1) . '</div>';
                        }
                    }
                    $out[] = "<div class=\"my-6 grid grid-cols-1 {$gridCls} gap-6\">" . implode('', $colHtml) . '</div>';
                    break;

                case 'container':
                    $tone = self::toneClasses((string) ($block['tone'] ?? 'white'));
                    $pad = match ((string) ($block['spacing'] ?? 'default')) {
                        'compact' => 'p-4 sm:p-6',
                        'spacious' => 'p-8 sm:p-12',
                        default => 'p-6 sm:p-8',
                    };
                    $children = is_array($block['children'] ?? null) ? $block['children'] : [];
                    $out[] = "<section class=\"my-6 rounded-xl {$tone} {$pad}\">" . self::renderBlocks($children, $pdo, $depth + 1) . '</section>';
                    break;

                case 'table':
                    $headers = is_array($block['headers'] ?? null) ? $block['headers'] : [];
                    $rows = is_array($block['rows'] ?? null) ? $block['rows'] : [];
                    $caption = !empty($block['caption']) ? '<caption class="sr-only">' . $escape((string) $block['caption']) . '</caption>' : '';
                    $thead = $headers !== []
                        ? '<thead class="bg-[#F3F6F8]"><tr>' . implode('', array_map(static fn ($h) => '<th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#10243A] border-b border-[#DCE3EA]">' . $escape((string) $h) . '</th>', $headers)) . '</tr></thead>'
                        : '';
                    $tbodyRows = [];
                    foreach ($rows as $row) {
                        if (!is_array($row)) {
                            continue;
                        }
                        $tbodyRows[] = '<tr>' . implode('', array_map(static fn ($c) => '<td class="px-4 py-3 text-sm text-[#506072] border-b border-[#DCE3EA]">' . $escape((string) $c) . '</td>', $row)) . '</tr>';
                    }
                    $out[] = '<div class="my-6 overflow-x-auto rounded-lg border border-[#DCE3EA]"><table class="w-full border-collapse">' . $caption . $thead . '<tbody>' . implode('', $tbodyRows) . '</tbody></table></div>';
                    break;

                case 'faq':
                    $items = is_array($block['items'] ?? null) ? $block['items'] : [];
                    $faqHeading = !empty($block['heading'])
                        ? '<h2 class="text-2xl font-bold text-[#10243A] mb-3">' . $escape((string) $block['heading']) . '</h2>'
                        : '';
                    $faqHtml = [];
                    foreach ($items as $item) {
                        if (!is_array($item)) {
                            continue;
                        }
                        $q = $escape((string) ($item['question'] ?? ''));
                        $a = nl2br($escape((string) ($item['answer'] ?? '')), false);
                        if ($q !== '') {
                            $faqHtml[] = "<details class=\"rounded-lg border border-[#DCE3EA] bg-white px-4 py-3\"><summary class=\"cursor-pointer font-semibold text-[#10243A]\">{$q}</summary><p class=\"mt-2 text-sm leading-relaxed text-[#506072]\">{$a}</p></details>";
                        }
                    }
                    if ($faqHtml !== []) {
                        $out[] = '<section class="my-8 space-y-2.5">' . $faqHeading . implode('', $faqHtml) . '</section>';
                    }
                    break;

                case 'quote':
                    $text = $escape((string) ($block['text'] ?? ''));
                    $attr = $escape((string) ($block['citation'] ?? $block['attribution'] ?? ''));
                    $role = $escape((string) ($block['role'] ?? ''));
                    $footer = ($attr !== '' || $role !== '')
                        ? '<footer class="mt-3 text-xs font-medium text-[#506072]">— ' . $attr . ($role !== '' ? ", {$role}" : '') . '</footer>'
                        : '';
                    $out[] = "<blockquote class=\"my-6 border-l-4 border-[#16A58A] bg-[#F3F6F8] px-5 py-4 rounded-r-lg\"><p class=\"text-[15px] italic text-[#10243A]\">{$text}</p>{$footer}</blockquote>";
                    break;

                case 'notice':
                    $variant = (string) ($block['variant'] ?? 'info');
                    $nCls = match ($variant) {
                        'warning' => 'border-[#E6B800] bg-[#FFFBEB] text-[#664D03]',
                        'success' => 'border-[#16A58A] bg-[#EBF7F4] text-[#0F5E4F]',
                        default => 'border-[#10243A] bg-[#F3F6F8] text-[#10243A]',
                    };
                    $nt = !empty($block['title']) ? '<p class="font-semibold mb-1">' . $escape((string) $block['title']) . '</p>' : '';
                    $out[] = "<aside class=\"my-6 rounded-lg border-l-4 px-5 py-4 text-sm {$nCls}\">{$nt}<p>" . nl2br($escape((string) ($block['text'] ?? '')), false) . '</p></aside>';
                    break;

                case 'internal_link':
                    $href = BlockSanitizer::sanitizeUrl((string) ($block['href'] ?? '/'), false, true) ?: '/';
                    $label = $escape((string) ($block['label'] ?? $href));
                    $desc = !empty($block['description']) ? '<span class="block mt-1 text-xs text-[#506072]">' . $escape((string) $block['description']) . '</span>' : '';
                    $out[] = '<a href="' . $escape($href) . '" class="my-4 block rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] px-4 py-3 hover:border-[#16A58A] transition-colors"><span class="font-semibold text-[#0F7E69]">' . $label . ' &rarr;</span>' . $desc . '</a>';
                    break;

                case 'custom_html':
                    $safeHtml = self::sanitizeCustomHtml((string) ($block['html'] ?? ''));
                    if ($safeHtml !== '') {
                        $out[] = '<div class="my-6 cms-custom-html">' . $safeHtml . '</div>';
                    }
                    break;

                case 'divider':
                case 'separator':
                    $style = ($block['style'] ?? 'solid') === 'dashed' ? 'border-dashed' : 'border-solid';
                    $out[] = "<hr class=\"my-8 border-t {$style} border-[#DCE3EA]\" />";
                    break;

                case 'spacer':
                    $h = match ((string) ($block['height'] ?? $block['size'] ?? 'md')) {
                        'sm' => 'h-4',
                        'lg' => 'h-12',
                        'xl' => 'h-20',
                        default => 'h-8',
                    };
                    $out[] = "<div class=\"{$h}\" aria-hidden=\"true\"></div>";
                    break;

                case 'pattern_ref':
                    if ($pdo !== null && !empty($block['pattern_id'])) {
                        try {
                            $pStmt = $pdo->prepare('SELECT blocks_json FROM cms_patterns WHERE id = :id AND status = \'active\' LIMIT 1');
                            $pStmt->execute(['id' => (int) $block['pattern_id']]);
                            $pJson = $pStmt->fetchColumn();
                            if (is_string($pJson)) {
                                $pBlocks = json_decode($pJson, true);
                                if (is_array($pBlocks)) {
                                    $out[] = self::renderBlocks($pBlocks, $pdo, $depth + 1);
                                }
                            }
                        } catch (\Throwable) {
                            // Fail safely
                        }
                    }
                    break;

                case 'system_embed':
                    $embed = (string) ($block['embed_key'] ?? $block['embed'] ?? '');
                    $heading = !empty($block['heading']) ? '<h2 class="text-xl font-bold text-[#10243A] mb-3">' . $escape((string) $block['heading']) . '</h2>' : '';
                    if ($embed === 'booking_form') {
                        $out[] = '<section class="my-8 rounded-xl border border-[#DCE3EA] bg-[#F3F6F8] p-6">' . $heading . '<p class="text-sm text-[#506072]">Ready to request a direct quote across our own fleet? Continue to our secure enquiry form.</p><p class="mt-4"><a href="/book" class="inline-flex items-center rounded-md bg-[#0F7E69] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0C6957]">Open Booking Enquiry Form</a></p></section>';
                    } elseif ($embed === 'contact_form') {
                        $out[] = '<section class="my-8 rounded-xl border border-[#DCE3EA] bg-[#F3F6F8] p-6">' . $heading . '<p class="text-sm text-[#506072]">Questions about an airport transfer or corporate travel? Contact our team directly.</p><p class="mt-4"><a href="/contact-us" class="inline-flex items-center rounded-md bg-[#0F7E69] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0C6957]">Go to Contact Page</a></p></section>';
                    } elseif ($embed === 'fleet_grid') {
                        $out[] = self::renderFleetGrid($pdo, $escape, $heading);
                    }
                    break;

                default:
                    break;
            }
        }

        return implode("\n", $out);
    }

    /**
     * Strict server-side allowlist sanitizer for `custom_html` blocks.
     * Strips scripts, event handlers, styles, iframes, objects, forms, and unsafe URLs.
     */
    public static function sanitizeCustomHtml(string $html): string
    {
        $trimmed = trim($html);
        if ($trimmed === '') {
            return '';
        }
        if (!class_exists(\DOMDocument::class)) {
            return htmlspecialchars(strip_tags($trimmed), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        }

        $allowedTags = [
            'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'small', 'code', 'pre',
            'ul', 'ol', 'li', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote',
            'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'div', 'span', 'hr',
        ];
        $allowedAttrs = [
            'a' => ['href', 'title', 'target', 'rel'],
            'th' => ['colspan', 'rowspan', 'scope'],
            'td' => ['colspan', 'rowspan'],
            'div' => ['class'],
            'span' => ['class'],
            'p' => ['class'],
        ];

        $prev = libxml_use_internal_errors(true);
        $doc = new \DOMDocument('1.0', 'UTF-8');
        $doc->loadHTML('<?xml encoding="utf-8" ?><div id="__cms_root">' . $trimmed . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();
        libxml_use_internal_errors($prev);

        $root = $doc->getElementById('__cms_root');
        if (!$root) {
            return '';
        }

        $cleanNode = static function (\DOMNode $node) use (&$cleanNode, $doc, $allowedTags, $allowedAttrs): void {
            if ($node->hasChildNodes()) {
                $children = [];
                foreach ($node->childNodes as $child) {
                    $children[] = $child;
                }
                foreach ($children as $child) {
                    if ($child->nodeType === XML_COMMENT_NODE) {
                        $node->removeChild($child);
                        continue;
                    }
                    if ($child->nodeType === XML_ELEMENT_NODE) {
                        /** @var \DOMElement $child */
                        $tag = strtolower($child->nodeName);
                        if (in_array($tag, ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'form', 'input', 'button', 'textarea', 'select'], true)) {
                            $node->removeChild($child);
                            continue;
                        }
                        if (!in_array($tag, $allowedTags, true)) {
                            // Unwrap disallowed container tags while preserving safe text children
                            $cleanNode($child);
                            while ($child->firstChild) {
                                $node->insertBefore($child->firstChild, $child);
                            }
                            $node->removeChild($child);
                            continue;
                        }
                        $allowedForTag = $allowedAttrs[$tag] ?? [];
                        $attrNames = [];
                        foreach ($child->attributes as $attr) {
                            $attrNames[] = $attr->name;
                        }
                        foreach ($attrNames as $name) {
                            $lower = strtolower($name);
                            if (str_starts_with($lower, 'on') || !in_array($lower, $allowedForTag, true)) {
                                $child->removeAttribute($name);
                                continue;
                            }
                            $val = $child->getAttribute($name);
                            if ($lower === 'href') {
                                $safe = BlockSanitizer::sanitizeUrl($val, true, true);
                                if ($safe === '') {
                                    $child->removeAttribute($name);
                                } else {
                                    $child->setAttribute('href', $safe);
                                }
                            } elseif ($lower === 'class') {
                                // Allow only benign typography/layout tokens
                                $safeCls = preg_replace('/[^a-zA-Z0-9\s\-_:/[\]#]/', '', $val) ?? '';
                                $child->setAttribute('class', trim($safeCls));
                            } elseif ($lower === 'target' && $val === '_blank') {
                                $child->setAttribute('rel', 'noopener noreferrer');
                            }
                        }
                        $cleanNode($child);
                    }
                }
            }
        };

        $cleanNode($root);
        $result = '';
        foreach ($root->childNodes as $child) {
            $result .= $doc->saveHTML($child);
        }
        return trim($result);
    }

    /**
     * Renders the complete GO CAB UK public HTML document for a `cms_blocks` page.
     *
     * @param array<string, mixed> $chrome
     */
    public static function renderDocument(
        string $seoTitle,
        string $metaDesc,
        string $canonical,
        string $robots,
        string $ogTitle,
        string $ogDesc,
        string $ogImage,
        string $ogImageAlt,
        string $schemaTag,
        string $h1,
        string $bodyHtml,
        string $viteCssTags,
        array $chrome
    ): string {
        $esc = static fn (string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $year = gmdate('Y');

        $headerLinks = [];
        foreach ($chrome['menus']['header'] ?? [] as $item) {
            $href = BlockSanitizer::sanitizeUrl((string) ($item['url'] ?? '/'), true, true) ?: '/';
            $label = $esc((string) ($item['label'] ?? ''));
            $target = !empty($item['open_new_tab']) ? ' target="_blank" rel="noopener noreferrer"' : '';
            $headerLinks[] = '<a href="' . $esc($href) . '"' . $target . ' class="whitespace-nowrap shrink-0 py-1 text-[13px] font-medium text-[#506072] hover:text-[#10243A] transition-colors">' . $label . '</a>';
        }
        $headerNavHtml = implode("\n            ", $headerLinks);

        $ctaLabel = $esc((string) ($chrome['global_ctas']['primary_label'] ?? 'Book Now'));
        $ctaUrl = $esc(BlockSanitizer::sanitizeUrl((string) ($chrome['global_ctas']['primary_url'] ?? '/book'), true, true) ?: '/book');

        $annHtml = '';
        if (!empty($chrome['announcement']['enabled']) && !empty($chrome['announcement']['message'])) {
            $annMsg = $esc((string) $chrome['announcement']['message']);
            $annUrl = BlockSanitizer::sanitizeUrl((string) ($chrome['announcement']['link_url'] ?? ''), false, true);
            $annInner = $annUrl !== '' ? '<a href="' . $esc($annUrl) . '" class="underline underline-offset-2">' . $annMsg . '</a>' : $annMsg;
            $annHtml = '<div class="bg-[#10243A] text-white text-xs text-center px-4 py-2">' . $annInner . '</div>';
        }

        $renderFooterList = static function (array $items) use ($esc): string {
            $lis = [];
            foreach ($items as $item) {
                $href = BlockSanitizer::sanitizeUrl((string) ($item['url'] ?? '/'), true, true) ?: '/';
                $label = $esc((string) ($item['label'] ?? ''));
                $lis[] = '<li><a href="' . $esc($href) . '" class="hover:text-white">' . $label . '</a></li>';
            }
            return implode("\n                ", $lis);
        };

        $footerNavHtml = $renderFooterList($chrome['menus']['footer_nav'] ?? []);
        $footerAirportsHtml = $renderFooterList($chrome['menus']['footer_airports'] ?? []);
        $footerLegalHtml = $renderFooterList($chrome['menus']['footer_legal'] ?? []);
        $bookingEmail = $esc((string) ($chrome['contact']['booking_email'] ?? 'booking@gocab.co.uk'));
        $phone = trim((string) ($chrome['contact']['phone'] ?? ''));
        $phoneHtml = $phone !== '' ? '<li><a href="tel:' . $esc(preg_replace('/[^0-9+]/', '', $phone) ?? '') . '" class="hover:text-white">' . $esc($phone) . '</a></li>' : '';
        $tagline = $esc((string) ($chrome['brand']['tagline'] ?? 'Affordable Rides. Across the UK.'));
        $footerSummary = $esc((string) ($chrome['footer_copy']['summary'] ?? ''));
        $copyrightName = $esc((string) ($chrome['footer_copy']['copyright_name'] ?? 'GO CAB UK'));

        $t = $esc($seoTitle);
        $d = $esc($metaDesc);
        $c = $esc($canonical);
        $r = $esc($robots);
        $ot = $esc($ogTitle);
        $od = $esc($ogDesc);
        $oi = $esc($ogImage);
        $oa = $esc($ogImageAlt);
        $h = $esc($h1);

        $fallbackCss = $viteCssTags === ''
            ? '<style>body{margin:0;font-family:system-ui,-apple-system,sans-serif;color:#202B38;background:#fff;line-height:1.65}header{border-bottom:1px solid #DCE3EA;padding:1rem}main{max-width:72rem;margin:0 auto;padding:2.5rem 1.25rem}footer{background:#10243A;color:#fff;padding:2.5rem 1.25rem}a{color:#0F7E69}</style>'
            : $viteCssTags;

        $ogAltTag = $oa !== '' ? "\n    <meta property=\"og:image:alt\" content=\"{$oa}\" />" : '';

        return <<<HTML
<!doctype html>
<html lang="en-GB">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{$t}</title>
    <meta name="description" content="{$d}" />
    <link rel="canonical" href="{$c}" />
    <meta name="robots" content="{$r}" />
    <meta name="theme-color" content="#10243A" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="GO CAB UK" />
    <meta property="og:locale" content="en_GB" />
    <meta property="og:title" content="{$ot}" />
    <meta property="og:description" content="{$od}" />
    <meta property="og:url" content="{$c}" />
    <meta property="og:image" content="{$oi}" />{$ogAltTag}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{$ot}" />
    <meta name="twitter:description" content="{$od}" />
    <meta name="twitter:image" content="{$oi}" />
    {$schemaTag}
    {$fallbackCss}
  </head>
  <body class="bg-white text-[#202B38] antialiased">
    <div class="flex min-h-screen flex-col">
      <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#10243A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">Skip to main content</a>
      {$annHtml}
      <header class="sticky top-0 z-40 border-b border-[#DCE3EA] bg-white/95 backdrop-blur-sm">
        <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="/" class="text-lg font-bold tracking-tight text-[#10243A] whitespace-nowrap shrink-0" aria-label="GO CAB UK Home">GO CAB <span class="text-[#0F7E69]">UK</span></a>
          <nav aria-label="Primary navigation" class="hidden xl:flex items-center gap-5">
            {$headerNavHtml}
          </nav>
          <a href="{$ctaUrl}" class="rounded-md bg-[#0F7E69] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#0C6957] transition-colors whitespace-nowrap shrink-0">{$ctaLabel}</a>
        </div>
      </header>
      <main id="main-content" class="flex-1 mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A] mb-6">{$h}</h1>
        {$bodyHtml}
      </main>
      <footer class="border-t border-[#DCE3EA] bg-[#10243A] text-white">
        <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p class="text-lg font-bold tracking-tight text-white">GO CAB <span class="text-[#4FE0C3]">UK</span></p>
              <p class="mt-2 text-sm text-[#C7D3DF]">{$tagline}</p>
              <p class="mt-3 text-xs leading-relaxed text-[#9DB1C6]">{$footerSummary}</p>
            </div>
            <div>
              <h2 class="text-sm font-semibold text-white">Navigation</h2>
              <ul class="mt-3 space-y-2 text-sm text-[#C7D3DF]">
                {$footerNavHtml}
              </ul>
            </div>
            <div>
              <h2 class="text-sm font-semibold text-white">Popular Airports</h2>
              <ul class="mt-3 space-y-2 text-sm text-[#C7D3DF]">
                {$footerAirportsHtml}
              </ul>
            </div>
            <div>
              <h2 class="text-sm font-semibold text-white">Contact &amp; Legal</h2>
              <ul class="mt-3 space-y-2 text-sm text-[#C7D3DF]">
                <li><a href="mailto:{$bookingEmail}" class="hover:text-white">{$bookingEmail}</a></li>
                {$phoneHtml}
                {$footerLegalHtml}
              </ul>
            </div>
          </div>
          <div class="mt-10 border-t border-white/15 pt-6 text-xs text-[#9DB1C6]">
            <p>&copy; {$year} {$copyrightName} (gocabuk.co.uk). All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  </body>
</html>
HTML;
    }

    /**
     * @param list<array<string, mixed>> $runs
     * @param callable(string): string $escape
     */
    private static function renderInlineRuns(array $runs, callable $escape): string
    {
        $parts = [];
        foreach ($runs as $run) {
            if (!is_array($run)) {
                continue;
            }
            $type = (string) ($run['type'] ?? 'text');
            if ($type === 'line_break') {
                $parts[] = '<br />';
                continue;
            }
            $text = $escape((string) ($run['text'] ?? ''));
            if ($type === 'link') {
                $href = BlockSanitizer::sanitizeUrl((string) ($run['href'] ?? ''), true, true);
                if ($href !== '') {
                    $target = !empty($run['new_tab']) ? ' target="_blank" rel="noopener noreferrer"' : '';
                    $parts[] = '<a href="' . $escape($href) . '"' . $target . ' class="font-medium text-[#0F7E69] underline underline-offset-2 hover:text-[#10243A]">' . $text . '</a>';
                    continue;
                }
            }
            $marks = is_array($run['marks'] ?? null) ? $run['marks'] : [];
            if (in_array('code', $marks, true)) {
                $text = '<code class="rounded bg-[#F3F6F8] px-1.5 py-0.5 text-[13px]">' . $text . '</code>';
            }
            if (in_array('bold', $marks, true)) {
                $text = '<strong class="font-semibold text-[#10243A]">' . $text . '</strong>';
            }
            if (in_array('italic', $marks, true)) {
                $text = '<em>' . $text . '</em>';
            }
            $parts[] = $text;
        }
        return implode('', $parts);
    }

    /**
     * @param callable(string): string $escape
     */
    private static function renderFleetGrid(?PDO $pdo, callable $escape, string $heading): string
    {
        if ($pdo === null) {
            return '';
        }
        try {
            $stmt = $pdo->query(
                'SELECT name, max_passengers, max_suitcases, max_hand_luggage, ideal_for, description
                 FROM vehicle_categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
            );
            $cards = [];
            foreach ($stmt->fetchAll() as $row) {
                $cards[] = '<article class="rounded-lg border border-[#DCE3EA] bg-white p-5">'
                    . '<h3 class="text-lg font-semibold text-[#10243A]">' . $escape((string) $row['name']) . '</h3>'
                    . '<p class="mt-1 text-xs font-medium text-[#0F7E69]">Up to ' . (int) $row['max_passengers'] . ' passengers · ' . (int) $row['max_suitcases'] . ' suitcases · ' . (int) $row['max_hand_luggage'] . ' hand bags</p>'
                    . '<p class="mt-2 text-sm text-[#506072]">' . $escape((string) ($row['description'] ?? '')) . '</p>'
                    . '</article>';
            }
            if ($cards === []) {
                return '';
            }
            return '<section class="my-8">' . $heading . '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">' . implode('', $cards) . '</div></section>';
        } catch (\Throwable) {
            return '';
        }
    }

    private static function toneClasses(string $tone): string
    {
        return match ($tone) {
            'navy' => 'bg-[#10243A] text-white',
            'light' => 'bg-[#F3F6F8] border border-[#DCE3EA]',
            'teal_tint' => 'bg-[#EBF7F4] border border-[#B6E0D6]',
            default => 'bg-white border border-[#DCE3EA]',
        };
    }

    /**
     * @param list<array<string, mixed>> $rows
     * @return list<array<string, mixed>>
     */
    private static function buildMenuTree(array $rows): array
    {
        $byId = [];
        $roots = [];
        foreach ($rows as $row) {
            $id = (int) $row['id'];
            $byId[$id] = [
                'id' => $id,
                'label' => (string) $row['label'],
                'url' => (string) $row['url'],
                'open_new_tab' => (bool) $row['open_new_tab'],
                'parent_id' => $row['parent_id'] !== null ? (int) $row['parent_id'] : null,
                'children' => [],
            ];
        }
        foreach ($byId as $id => &$node) {
            $pid = $node['parent_id'];
            if ($pid !== null && isset($byId[$pid])) {
                $byId[$pid]['children'][] = &$node;
            } else {
                $roots[] = &$node;
            }
        }
        unset($node);
        return $roots;
    }
}

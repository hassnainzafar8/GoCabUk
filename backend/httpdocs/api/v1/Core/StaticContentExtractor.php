<?php

declare(strict_types=1);

namespace GoCab\Core;

/**
 * Extracts structured, editable CMS blocks from an existing prerendered static HTML page.
 *
 * Security invariants:
 *   - Strictly confines file reads inside the resolved httpdocs root directory.
 *   - Parses <main> via DOMDocument without executing scripts or fetching external resources.
 *   - Sanitizes every extracted URL and text node through BlockSanitizer.
 *   - Never modifies static HTML files on disk.
 */
final class StaticContentExtractor
{
    /**
     * Resolves and parses a prerendered route's HTML file into editable CMS blocks.
     *
     * @return array{h1: string, blocks: list<array<string, mixed>>, image_count: int, faq_count: int}
     */
    public static function extractFromRoute(string $httpdocsDir, string $canonicalPath): array
    {
        $baseReal = realpath($httpdocsDir);
        if ($baseReal === false) {
            return ['h1' => '', 'blocks' => [], 'image_count' => 0, 'faq_count' => 0];
        }

        $trimmed = trim($canonicalPath, '/');
        if (str_contains($trimmed, '..') || str_contains($trimmed, "\0")) {
            return ['h1' => '', 'blocks' => [], 'image_count' => 0, 'faq_count' => 0];
        }

        $candidate = $trimmed === ''
            ? $baseReal . DIRECTORY_SEPARATOR . 'index.html'
            : $baseReal . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $trimmed) . DIRECTORY_SEPARATOR . 'index.html';

        $resolved = realpath($candidate);
        if (
            $resolved === false
            || !str_starts_with($resolved, $baseReal . DIRECTORY_SEPARATOR)
            || !is_file($resolved)
            || !is_readable($resolved)
        ) {
            return ['h1' => '', 'blocks' => [], 'image_count' => 0, 'faq_count' => 0];
        }

        $html = @file_get_contents($resolved);
        if (!is_string($html) || trim($html) === '') {
            return ['h1' => '', 'blocks' => [], 'image_count' => 0, 'faq_count' => 0];
        }

        return self::extractFromHtml($html, $canonicalPath);
    }

    /**
     * @return array{h1: string, blocks: list<array<string, mixed>>, image_count: int, faq_count: int}
     */
    public static function extractFromHtml(string $html, string $canonicalPath = '/'): array
    {
        if (!class_exists(\DOMDocument::class)) {
            return ['h1' => '', 'blocks' => [], 'image_count' => 0, 'faq_count' => 0];
        }

        $prev = libxml_use_internal_errors(true);
        $doc = new \DOMDocument('1.0', 'UTF-8');
        $doc->loadHTML('<?xml encoding="utf-8" ?>' . $html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
        libxml_clear_errors();
        libxml_use_internal_errors($prev);

        $xpath = new \DOMXPath($doc);
        $mainNodes = $xpath->query('//main');
        $root = ($mainNodes !== false && $mainNodes->length > 0) ? $mainNodes->item(0) : null;
        if (!$root instanceof \DOMElement) {
            $bodyNodes = $xpath->query('//body');
            $root = ($bodyNodes !== false && $bodyNodes->length > 0) ? $bodyNodes->item(0) : null;
        }
        if (!$root instanceof \DOMNode) {
            return ['h1' => '', 'blocks' => [], 'image_count' => 0, 'faq_count' => 0];
        }

        $h1 = '';
        $blocks = [];
        $faqItems = [];
        $imageCount = 0;
        $seenText = [];

        $walk = static function (\DOMNode $node) use (
            &$walk,
            &$h1,
            &$blocks,
            &$faqItems,
            &$imageCount,
            &$seenText
        ): void {
            if ($node->nodeType !== XML_ELEMENT_NODE) {
                return;
            }
            /** @var \DOMElement $node */
            $tag = strtolower($node->nodeName);

            // Skip non-content elements, nav chrome, hidden decorative tags, and interactive form internals
            if (in_array($tag, ['script', 'style', 'noscript', 'svg', 'path', 'header', 'footer', 'nav', 'input', 'select', 'textarea', 'label'], true)) {
                return;
            }

            if ($tag === 'form') {
                $blocks[] = [
                    'id' => self::makeId('emb'),
                    'type' => 'system_embed',
                    'embed_key' => 'booking_form',
                    'embed' => 'booking_form',
                    'heading' => 'Online Enquiry Form',
                ];
                return;
            }

            if ($tag === 'h1') {
                $text = self::cleanText($node->textContent);
                if ($h1 === '' && $text !== '') {
                    $h1 = mb_substr($text, 0, 191, 'UTF-8');
                }
                return;
            }

            if (in_array($tag, ['h2', 'h3', 'h4'], true)) {
                $text = self::cleanText($node->textContent);
                if ($text !== '' && mb_strlen($text, 'UTF-8') <= 300) {
                    $key = $tag . ':' . strtolower($text);
                    if (!isset($seenText[$key])) {
                        $seenText[$key] = true;
                        $blocks[] = [
                            'id' => self::makeId('h'),
                            'type' => 'heading',
                            'level' => (int) substr($tag, 1),
                            'text' => $text,
                        ];
                    }
                }
                return;
            }

            if ($tag === 'p') {
                $runs = self::extractInlineRuns($node);
                $text = self::cleanText($node->textContent);
                if ($text !== '' && mb_strlen($text, 'UTF-8') >= 2) {
                    $key = 'p:' . strtolower($text);
                    if (!isset($seenText[$key])) {
                        $seenText[$key] = true;
                        $entry = [
                            'id' => self::makeId('p'),
                            'type' => 'paragraph',
                            'text' => $text,
                            'align' => 'left',
                        ];
                        $hasLink = false;
                        foreach ($runs as $r) {
                            if (($r['type'] ?? '') === 'link') {
                                $hasLink = true;
                                break;
                            }
                        }
                        if ($hasLink) {
                            $entry['runs'] = $runs;
                        }
                        $blocks[] = $entry;
                    }
                }
                return;
            }

            if ($tag === 'ul' || $tag === 'ol') {
                $items = [];
                foreach ($node->childNodes as $child) {
                    if ($child instanceof \DOMElement && strtolower($child->nodeName) === 'li') {
                        $itemText = self::cleanText($child->textContent);
                        if ($itemText !== '') {
                            $items[] = mb_substr($itemText, 0, 1000, 'UTF-8');
                        }
                    }
                }
                if ($items !== []) {
                    $blocks[] = [
                        'id' => self::makeId('lst'),
                        'type' => 'list',
                        'ordered' => $tag === 'ol',
                        'style' => $tag === 'ol' ? 'ordered' : 'unordered',
                        'items' => $items,
                    ];
                }
                return;
            }

            if ($tag === 'img') {
                $src = BlockSanitizer::sanitizeUrl($node->getAttribute('src'), false, false);
                if ($src !== '') {
                    $alt = BlockSanitizer::sanitizePlainText($node->getAttribute('alt'), 255);
                    $blocks[] = [
                        'id' => self::makeId('img'),
                        'type' => 'image',
                        'src' => $src,
                        'alt' => $alt,
                        'caption' => '',
                    ];
                    $imageCount++;
                }
                return;
            }

            if ($tag === 'blockquote') {
                $text = self::cleanText($node->textContent);
                if ($text !== '') {
                    $blocks[] = [
                        'id' => self::makeId('qt'),
                        'type' => 'quote',
                        'text' => $text,
                        'citation' => '',
                        'attribution' => '',
                    ];
                }
                return;
            }

            if ($tag === 'table') {
                $headers = [];
                $rows = [];
                foreach ($node->getElementsByTagName('th') as $th) {
                    $headers[] = self::cleanText($th->textContent);
                }
                foreach ($node->getElementsByTagName('tr') as $tr) {
                    $cells = [];
                    foreach ($tr->childNodes as $td) {
                        if ($td instanceof \DOMElement && strtolower($td->nodeName) === 'td') {
                            $cells[] = self::cleanText($td->textContent);
                        }
                    }
                    if ($cells !== []) {
                        $rows[] = $cells;
                    }
                }
                if ($headers !== [] || $rows !== []) {
                    $blocks[] = [
                        'id' => self::makeId('tbl'),
                        'type' => 'table',
                        'caption' => '',
                        'headers' => $headers,
                        'rows' => $rows,
                    ];
                }
                return;
            }

            if ($tag === 'details') {
                $q = '';
                $aParts = [];
                foreach ($node->childNodes as $child) {
                    if ($child instanceof \DOMElement && strtolower($child->nodeName) === 'summary') {
                        $q = self::cleanText($child->textContent);
                    } else {
                        $txt = self::cleanText($child->textContent);
                        if ($txt !== '') {
                            $aParts[] = $txt;
                        }
                    }
                }
                if ($q !== '' && $aParts !== []) {
                    $faqItems[] = [
                        'question' => mb_substr($q, 0, 300, 'UTF-8'),
                        'answer' => mb_substr(implode(' ', $aParts), 0, 4000, 'UTF-8'),
                    ];
                }
                return;
            }

            if ($tag === 'a') {
                $href = BlockSanitizer::sanitizeUrl($node->getAttribute('href'), true, true);
                $label = self::cleanText($node->textContent);
                $cls = strtolower($node->getAttribute('class'));
                if ($href !== '' && $label !== '' && mb_strlen($label, 'UTF-8') <= 80) {
                    // Preserve standalone CTA buttons and internal card links outside paragraphs
                    if (str_contains($cls, 'bg-') && (str_contains($cls, 'px-') || str_contains($cls, 'rounded'))) {
                        $blocks[] = [
                            'id' => self::makeId('btn'),
                            'type' => 'button',
                            'label' => $label,
                            'href' => $href,
                            'variant' => str_contains($cls, '10243a') ? 'navy' : 'primary',
                        ];
                        return;
                    }
                    if (str_starts_with($href, '/') && !str_starts_with($href, '//') && $href !== $canonicalPath) {
                        $blocks[] = [
                            'id' => self::makeId('lnk'),
                            'type' => 'internal_link',
                            'label' => $label,
                            'href' => $href,
                            'description' => '',
                        ];
                        return;
                    }
                }
            }

            foreach ($node->childNodes as $child) {
                $walk($child);
            }
        };

        $walk($root);

        if ($faqItems !== []) {
            $blocks[] = [
                'id' => self::makeId('faq'),
                'type' => 'faq',
                'heading' => 'Frequently Asked Questions',
                'emit_schema' => false,
                'items' => $faqItems,
            ];
        }

        // Cap safely at BlockSanitizer::MAX_BLOCKS - 10
        $sanitized = BlockSanitizer::sanitizeBlocks(array_slice($blocks, 0, BlockSanitizer::MAX_BLOCKS - 10));

        return [
            'h1' => $h1,
            'blocks' => $sanitized['blocks'],
            'image_count' => $imageCount,
            'faq_count' => count($faqItems),
        ];
    }

    /**
     * Extracts paragraph text + inline links into structured `runs[]`.
     *
     * @return list<array<string, mixed>>
     */
    private static function extractInlineRuns(\DOMNode $p): array
    {
        $runs = [];
        foreach ($p->childNodes as $child) {
            if ($child->nodeType === XML_TEXT_NODE) {
                $t = preg_replace('/\s+/u', ' ', (string) $child->textContent) ?? '';
                if ($t !== '') {
                    $runs[] = ['type' => 'text', 'text' => $t];
                }
            } elseif ($child instanceof \DOMElement) {
                $tag = strtolower($child->nodeName);
                if ($tag === 'a') {
                    $text = self::cleanText($child->textContent);
                    $href = BlockSanitizer::sanitizeUrl($child->getAttribute('href'), true, true);
                    if ($text !== '' && $href !== '') {
                        $runs[] = [
                            'type' => 'link',
                            'text' => $text,
                            'href' => $href,
                            'new_tab' => $child->getAttribute('target') === '_blank',
                        ];
                    } elseif ($text !== '') {
                        $runs[] = ['type' => 'text', 'text' => $text];
                    }
                } elseif ($tag === 'br') {
                    $runs[] = ['type' => 'line_break'];
                } else {
                    $text = preg_replace('/\s+/u', ' ', (string) $child->textContent) ?? '';
                    if ($text !== '') {
                        $entry = ['type' => 'text', 'text' => $text];
                        if ($tag === 'strong' || $tag === 'b') {
                            $entry['marks'] = ['bold'];
                        } elseif ($tag === 'em' || $tag === 'i') {
                            $entry['marks'] = ['italic'];
                        } elseif ($tag === 'code') {
                            $entry['marks'] = ['code'];
                        }
                        $runs[] = $entry;
                    }
                }
            }
        }
        return $runs;
    }

    private static function cleanText(string $raw): string
    {
        $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $raw) ?? '';
        $text = preg_replace('/\s+/u', ' ', $text) ?? '';
        return trim($text);
    }

    private static function makeId(string $prefix): string
    {
        return $prefix . '_' . bin2hex(random_bytes(5));
    }
}

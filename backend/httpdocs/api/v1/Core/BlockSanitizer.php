<?php

declare(strict_types=1);

namespace GoCab\Core;

use InvalidArgumentException;

/**
 * Validates and sanitizes structured CMS block JSON (`schema_version: 1`)
 * and structured data (JSON-LD) before database storage or rendering.
 *
 * Security invariants:
 *   - Rejects arbitrary raw HTML (stores plain text or allowlisted inline marks only).
 *   - Blocks javascript:, data:, vbscript:, protocol-relative //, backslashes, and control chars.
 *   - Preserves bundled `/src/assets/images/*` and CMS `/uploads/*` image paths safely.
 *   - Enforces max nesting depth and max block count to prevent resource exhaustion.
 *   - Strips internal `editorial_note` fields when producing public-renderable output.
 */
final class BlockSanitizer
{
    public const SCHEMA_VERSION = 1;
    public const MAX_DEPTH = 4;
    public const MAX_BLOCKS = 200;
    public const MAX_TEXT_LENGTH = 20000;

    /** @var list<string> */
    public const ALLOWED_BLOCK_TYPES = [
        'heading',
        'paragraph',
        'list',
        'image',
        'gallery',
        'button',
        'cta',
        'cta_group',
        'columns',
        'container',
        'table',
        'faq',
        'quote',
        'notice',
        'internal_link',
        'custom_html',
        'divider',
        'separator',
        'spacer',
        'pattern_ref',
        'system_embed',
    ];

    /** @var list<string> */
    public const ALLOWED_SYSTEM_EMBEDS = [
        'booking_form',
        'contact_form',
        'fleet_grid',
        'breadcrumbs',
        'related_routes',
        'airport_region_filter',
    ];

    /** @var list<string> */
    public const ALLOWED_INLINE_MARKS = ['bold', 'italic', 'code'];

    /** @var list<string> */
    public const ALLOWED_TONES = ['white', 'light', 'navy', 'teal_tint'];

    /** @var list<string> */
    public const ALLOWED_SPACING = ['compact', 'default', 'spacious'];

    /** @var list<string> */
    public const ALLOWED_ALIGN = ['left', 'center', 'right'];

    /** @var list<string> */
    public const ALLOWED_BUTTON_VARIANTS = ['primary', 'secondary', 'outline', 'navy'];

    /** @var list<string> */
    public const ALLOWED_GALLERY_LAYOUTS = ['grid', 'bento'];

    /**
     * Validates and sanitizes a block array.
     *
     * @param list<mixed> $blocks
     * @return array{blocks: list<array<string, mixed>>, warnings: list<string>}
     */
    public static function sanitizeBlocks(array $blocks): array
    {
        $warnings = [];
        $counter = 0;
        $clean = self::sanitizeBlockList($blocks, 1, $counter, $warnings);

        return [
            'blocks' => $clean,
            'warnings' => $warnings,
        ];
    }

    /**
     * Removes internal-only `editorial_note` metadata before public HTML rendering.
     *
     * @param list<array<string, mixed>> $blocks
     * @return list<array<string, mixed>>
     */
    public static function stripEditorialNotes(array $blocks): array
    {
        $out = [];
        foreach ($blocks as $block) {
            unset($block['editorial_note']);
            if (isset($block['children']) && is_array($block['children'])) {
                $block['children'] = self::stripEditorialNotes($block['children']);
            }
            if (isset($block['columns']) && is_array($block['columns'])) {
                $cleanCols = [];
                foreach ($block['columns'] as $col) {
                    if (is_array($col)) {
                        $cleanCols[] = self::stripEditorialNotes($col);
                    }
                }
                $block['columns'] = $cleanCols;
            }
            $out[] = $block;
        }
        return $out;
    }

    /**
     * Extracts all unique positive `media_id` integers referenced inside a block list.
     *
     * @param list<mixed> $blocks
     * @return list<array{media_id: int, context: string}>
     */
    public static function extractMediaReferences(array $blocks): array
    {
        $refs = [];
        self::walkForMedia($blocks, $refs);

        // Deduplicate by media_id + context
        $unique = [];
        foreach ($refs as $ref) {
            $key = $ref['media_id'] . ':' . $ref['context'];
            $unique[$key] = $ref;
        }
        return array_values($unique);
    }

    /**
     * Extracts internal href paths referenced by blocks (for broken-link SEO audits).
     *
     * @param list<mixed> $blocks
     * @return list<string>
     */
    public static function extractInternalLinks(array $blocks): array
    {
        $links = [];
        self::walkForLinks($blocks, $links);
        return array_values(array_unique($links));
    }

    /**
     * Validates safe URLs for `href` and `src`.
     * Allows single-slash internal paths (including `/uploads/` and `/src/assets/images/`),
     * hash anchors, and `http(s)` (plus optional `mailto:` / `tel:`).
     */
    public static function sanitizeUrl(string $url, bool $allowContactSchemes = true, bool $allowAnchor = true): string
    {
        $trimmed = trim($url);
        if ($trimmed === '' || preg_match('/[\x00-\x1F\x7F]/', $trimmed) === 1) {
            return '';
        }
        if (str_contains($trimmed, '\\') || str_starts_with($trimmed, '//')) {
            return '';
        }
        if ($allowAnchor && str_starts_with($trimmed, '#')) {
            return preg_match('/^#[A-Za-z0-9\-_:.]*$/', $trimmed) === 1 ? $trimmed : '';
        }
        if (str_starts_with($trimmed, '/')) {
            return $trimmed;
        }
        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
        $allowed = $allowContactSchemes ? ['http', 'https', 'mailto', 'tel'] : ['http', 'https'];
        if (!in_array($scheme, $allowed, true)) {
            return '';
        }
        if (in_array($scheme, ['http', 'https'], true) && !filter_var($trimmed, FILTER_VALIDATE_URL)) {
            return '';
        }
        return $trimmed;
    }

    /**
     * Sanitizes plain text (strips control chars and enforces length limit).
     */
    public static function sanitizePlainText(mixed $value, int $maxLength = self::MAX_TEXT_LENGTH): string
    {
        if (!is_scalar($value)) {
            return '';
        }
        $str = (string) $value;
        // Remove NUL and non-whitespace ASCII control characters
        $str = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $str) ?? '';
        $str = trim($str);
        if (mb_strlen($str, 'UTF-8') > $maxLength) {
            $str = mb_substr($str, 0, $maxLength, 'UTF-8');
        }
        return $str;
    }

    /**
     * Validates structured inline runs for rich paragraphs without raw HTML storage.
     *
     * @param list<mixed> $runs
     * @return list<array<string, mixed>>
     */
    public static function sanitizeInlineRuns(array $runs): array
    {
        $out = [];
        foreach ($runs as $run) {
            if (!is_array($run)) {
                continue;
            }
            $type = (string) ($run['type'] ?? 'text');
            if ($type === 'line_break') {
                $out[] = ['type' => 'line_break'];
                continue;
            }
            $text = self::sanitizePlainText($run['text'] ?? '', self::MAX_TEXT_LENGTH);
            if ($text === '') {
                continue;
            }
            if ($type === 'link') {
                $href = self::sanitizeUrl((string) ($run['href'] ?? ''), true, true);
                if ($href === '') {
                    $out[] = ['type' => 'text', 'text' => $text];
                    continue;
                }
                $out[] = [
                    'type' => 'link',
                    'text' => $text,
                    'href' => $href,
                    'new_tab' => (bool) ($run['new_tab'] ?? false),
                ];
                continue;
            }
            $marks = [];
            if (is_array($run['marks'] ?? null)) {
                foreach ($run['marks'] as $mark) {
                    $m = (string) $mark;
                    if (in_array($m, self::ALLOWED_INLINE_MARKS, true) && !in_array($m, $marks, true)) {
                        $marks[] = $m;
                    }
                }
            }
            $entry = ['type' => 'text', 'text' => $text];
            if ($marks !== []) {
                $entry['marks'] = $marks;
            }
            $out[] = $entry;
        }
        return $out;
    }

    /**
     * Validates a JSON-LD structured data payload and returns normalized JSON string or null.
     */
    public static function sanitizeSchemaJson(mixed $input): ?string
    {
        if ($input === null || $input === '') {
            return null;
        }
        $decoded = is_string($input) ? json_decode($input, true) : $input;
        if (!is_array($decoded)) {
            throw new InvalidArgumentException('schema_json must be a valid JSON object.');
        }
        if (!isset($decoded['@context']) && !isset($decoded['@type']) && !isset($decoded['@graph'])) {
            throw new InvalidArgumentException('schema_json must include @context, @type, or @graph.');
        }
        $encoded = json_encode(
            $decoded,
            JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR
        );
        return $encoded;
    }

    /**
     * Checks whether a block array represents real content (non-empty) rather than a placeholder.
     *
     * @param list<mixed> $blocks
     */
    public static function hasSubstantiveBlocks(array $blocks): bool
    {
        return count($blocks) > 0;
    }

    /**
     * @param list<mixed> $blocks
     * @param list<string> $warnings
     * @return list<array<string, mixed>>
     */
    private static function sanitizeBlockList(array $blocks, int $depth, int &$counter, array &$warnings): array
    {
        if ($depth > self::MAX_DEPTH) {
            $warnings[] = 'Maximum block nesting depth exceeded; nested blocks truncated.';
            return [];
        }

        $out = [];
        $h1Count = 0;

        foreach ($blocks as $block) {
            if (!is_array($block)) {
                continue;
            }
            if (++$counter > self::MAX_BLOCKS) {
                $warnings[] = 'Maximum block count (' . self::MAX_BLOCKS . ') reached; excess blocks skipped.';
                break;
            }

            $type = (string) ($block['type'] ?? '');
            if (!in_array($type, self::ALLOWED_BLOCK_TYPES, true)) {
                $warnings[] = "Unsupported block type '{$type}' skipped.";
                continue;
            }

            $id = self::sanitizeId($block['id'] ?? null);
            $base = ['id' => $id, 'type' => $type];

            if (isset($block['editorial_note']) && is_string($block['editorial_note'])) {
                $note = self::sanitizePlainText($block['editorial_note'], 500);
                if ($note !== '') {
                    $base['editorial_note'] = $note;
                }
            }

            $clean = match ($type) {
                'heading' => self::sanitizeHeading($block, $h1Count, $warnings),
                'paragraph' => self::sanitizeParagraph($block),
                'list' => self::sanitizeList($block),
                'image' => self::sanitizeImage($block),
                'gallery' => self::sanitizeGallery($block),
                'button' => self::sanitizeButton($block),
                'cta' => self::sanitizeCta($block),
                'cta_group' => self::sanitizeCtaGroup($block),
                'columns' => self::sanitizeColumns($block, $depth, $counter, $warnings),
                'container' => self::sanitizeContainer($block, $depth, $counter, $warnings),
                'table' => self::sanitizeTable($block),
                'faq' => self::sanitizeFaq($block),
                'quote' => self::sanitizeQuote($block),
                'divider', 'separator' => ['style' => in_array(($block['style'] ?? 'solid'), ['solid', 'subtle', 'dashed'], true) ? (string) $block['style'] : 'solid'],
                'spacer' => (static function (array $b): array {
                    $h = (string) ($b['height'] ?? $b['size'] ?? 'md');
                    $safe = in_array($h, ['sm', 'md', 'lg', 'xl'], true) ? $h : 'md';
                    return ['height' => $safe, 'size' => $safe];
                })($block),
                'pattern_ref' => [
                    'pattern_id' => max(0, (int) ($block['pattern_id'] ?? 0)),
                    'pattern_name' => self::sanitizePlainText($block['pattern_name'] ?? '', 150),
                    'pattern_slug' => self::sanitizeSlug((string) ($block['pattern_slug'] ?? '')),
                ],
                'system_embed' => self::sanitizeSystemEmbed($block, $warnings),
                'notice' => [
                    'variant' => in_array(($block['variant'] ?? 'info'), ['info', 'warning', 'success'], true) ? (string) $block['variant'] : 'info',
                    'title' => self::sanitizePlainText($block['title'] ?? '', 150),
                    'text' => self::sanitizePlainText($block['text'] ?? '', 2000),
                ],
                'custom_html' => [
                    'html' => CmsRenderer::sanitizeCustomHtml((string) ($block['html'] ?? '')),
                ],
                'internal_link' => [
                    'label' => self::sanitizePlainText($block['label'] ?? '', 150),
                    'href' => self::sanitizeUrl((string) ($block['href'] ?? '/'), false, true) ?: '/',
                    'description' => self::sanitizePlainText($block['description'] ?? '', 300),
                ],
            };

            if ($clean === null) {
                continue;
            }

            $out[] = array_merge($base, $clean);
        }

        return $out;
    }

    /**
     * @param array<string, mixed> $block
     * @param list<string> $warnings
     * @return array<string, mixed>
     */
    private static function sanitizeHeading(array $block, int &$h1Count, array &$warnings): array
    {
        $level = (int) ($block['level'] ?? 2);
        if ($level < 1 || $level > 6) {
            $level = 2;
        }
        if ($level === 1) {
            $h1Count++;
            if ($h1Count > 1) {
                $warnings[] = 'Multiple H1 headings detected; use one H1 per page for clear heading hierarchy.';
            }
        }
        $anchor = self::sanitizeSlug((string) ($block['anchor'] ?? ''));
        $align = in_array(($block['align'] ?? 'left'), self::ALLOWED_ALIGN, true) ? (string) $block['align'] : 'left';
        return [
            'level' => $level,
            'text' => self::sanitizePlainText($block['text'] ?? '', 300),
            'align' => $align,
            'anchor' => $anchor !== '' ? $anchor : null,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @return array<string, mixed>
     */
    private static function sanitizeParagraph(array $block): array
    {
        $align = in_array(($block['align'] ?? 'left'), self::ALLOWED_ALIGN, true) ? (string) $block['align'] : 'left';
        $plainText = self::sanitizePlainText($block['text'] ?? '');
        if (isset($block['runs']) && is_array($block['runs']) && count($block['runs']) > 0) {
            $runs = self::sanitizeInlineRuns($block['runs']);
            if ($plainText === '') {
                $parts = [];
                foreach ($runs as $r) {
                    if (isset($r['text'])) {
                        $parts[] = (string) $r['text'];
                    }
                }
                $plainText = trim(implode('', $parts));
            }
            return [
                'text' => $plainText,
                'runs' => $runs,
                'align' => $align,
            ];
        }
        return [
            'text' => $plainText,
            'align' => $align,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @return array<string, mixed>
     */
    private static function sanitizeList(array $block): array
    {
        $style = in_array(($block['style'] ?? 'unordered'), ['unordered', 'ordered', 'check'], true)
            ? (string) $block['style']
            : (($block['ordered'] ?? false) === true ? 'ordered' : 'unordered');
        $items = [];
        if (is_array($block['items'] ?? null)) {
            foreach ($block['items'] as $item) {
                $text = self::sanitizePlainText($item, 1000);
                if ($text !== '') {
                    $items[] = $text;
                }
            }
        }
        return [
            'style' => $style,
            'ordered' => $style === 'ordered',
            'items' => $items,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @return array<string, mixed>|null
     */
    private static function sanitizeImage(array $block): ?array
    {
        $mediaId = isset($block['media_id']) && is_numeric($block['media_id']) && (int) $block['media_id'] > 0
            ? (int) $block['media_id']
            : null;
        $src = self::sanitizeUrl((string) ($block['src'] ?? ''), false, false);
        if ($mediaId === null && $src === '') {
            return null;
        }
        $href = self::sanitizeUrl((string) ($block['href'] ?? ''), true, true);
        return [
            'media_id' => $mediaId,
            'src' => $src,
            'alt' => self::sanitizePlainText($block['alt'] ?? '', 255),
            'caption' => self::sanitizePlainText($block['caption'] ?? '', 255),
            'aspect' => in_array(($block['aspect'] ?? 'auto'), ['auto', '16:9', '4:3', '3:2', '1:1'], true) ? (string) $block['aspect'] : 'auto',
            'lazy' => isset($block['lazy']) ? (bool) $block['lazy'] : true,
            'href' => $href !== '' ? $href : null,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @return array<string, mixed>
     */
    private static function sanitizeGallery(array $block): array
    {
        $layout = in_array(($block['layout'] ?? 'grid'), self::ALLOWED_GALLERY_LAYOUTS, true)
            ? (string) $block['layout']
            : 'grid';
        $columns = max(2, min(4, (int) ($block['columns'] ?? 3)));
        $items = [];
        if (is_array($block['items'] ?? null)) {
            foreach ($block['items'] as $item) {
                if (!is_array($item)) {
                    continue;
                }
                $sanitized = self::sanitizeImage($item);
                if ($sanitized !== null) {
                    $items[] = $sanitized;
                }
            }
        }
        return [
            'layout' => $layout,
            'columns' => $columns,
            'items' => $items,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @return array<string, mixed>
     */
    private static function sanitizeButton(array $block): array
    {
        $href = self::sanitizeUrl((string) ($block['href'] ?? '/book'), true, true);
        if ($href === '') {
            $href = '/book';
        }
        $variant = in_array(($block['variant'] ?? 'primary'), self::ALLOWED_BUTTON_VARIANTS, true)
            ? (string) $block['variant']
            : 'primary';
        return [
            'label' => self::sanitizePlainText($block['label'] ?? 'Request a Quote', 100),
            'href' => $href,
            'variant' => $variant,
            'new_tab' => (bool) ($block['new_tab'] ?? false),
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @return array<string, mixed>
     */
    private static function sanitizeCta(array $block): array
    {
        $btnHref = self::sanitizeUrl((string) ($block['button_href'] ?? '/book'), true, true) ?: '/book';
        $secHrefRaw = trim((string) ($block['secondary_href'] ?? ''));
        $secHref = $secHrefRaw !== '' ? self::sanitizeUrl($secHrefRaw, true, true) : '';
        $tone = in_array(($block['tone'] ?? 'navy'), self::ALLOWED_TONES, true) ? (string) $block['tone'] : 'navy';
        $body = self::sanitizePlainText($block['body'] ?? $block['text'] ?? '', 1000);
        return [
            'heading' => self::sanitizePlainText($block['heading'] ?? '', 200),
            'body' => $body,
            'button_label' => self::sanitizePlainText($block['button_label'] ?? 'Book Now', 100),
            'button_href' => $btnHref,
            'secondary_label' => self::sanitizePlainText($block['secondary_label'] ?? '', 100),
            'secondary_href' => $secHref,
            'tone' => $tone,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @return array<string, mixed>
     */
    private static function sanitizeCtaGroup(array $block): array
    {
        $buttons = [];
        if (is_array($block['buttons'] ?? null)) {
            foreach (array_slice($block['buttons'], 0, 4) as $btn) {
                if (is_array($btn)) {
                    $buttons[] = self::sanitizeButton($btn);
                }
            }
        }
        return [
            'heading' => self::sanitizePlainText($block['heading'] ?? '', 200),
            'text' => self::sanitizePlainText($block['text'] ?? '', 600),
            'tone' => in_array(($block['tone'] ?? 'navy'), self::ALLOWED_TONES, true) ? (string) $block['tone'] : 'navy',
            'buttons' => $buttons,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @param list<string> $warnings
     * @return array<string, mixed>
     */
    private static function sanitizeColumns(array $block, int $depth, int &$counter, array &$warnings): array
    {
        $rawLayout = (string) ($block['layout'] ?? $block['ratio'] ?? '50-50');
        $layout = in_array($rawLayout, ['50-50', '60-40', '40-60', '66-33', '33-66', '33-33-33'], true)
            ? $rawLayout
            : '50-50';
        $rawCols = is_array($block['columns'] ?? null) ? array_slice($block['columns'], 0, 3) : [];
        $columns = [];
        foreach ($rawCols as $col) {
            if (is_array($col) && isset($col['blocks']) && is_array($col['blocks'])) {
                $columns[] = [
                    'id' => self::sanitizeId($col['id'] ?? null),
                    'blocks' => self::sanitizeBlockList($col['blocks'], $depth + 1, $counter, $warnings),
                ];
            } else {
                $columns[] = [
                    'id' => self::sanitizeId(null),
                    'blocks' => is_array($col) ? self::sanitizeBlockList($col, $depth + 1, $counter, $warnings) : [],
                ];
            }
        }
        return [
            'layout' => $layout,
            'ratio' => $layout,
            'columns' => $columns,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @param list<string> $warnings
     * @return array<string, mixed>
     */
    private static function sanitizeContainer(array $block, int $depth, int &$counter, array &$warnings): array
    {
        $tone = in_array(($block['tone'] ?? 'white'), self::ALLOWED_TONES, true) ? (string) $block['tone'] : 'white';
        $spacing = in_array(($block['spacing'] ?? 'default'), self::ALLOWED_SPACING, true) ? (string) $block['spacing'] : 'default';
        $children = is_array($block['children'] ?? null)
            ? self::sanitizeBlockList($block['children'], $depth + 1, $counter, $warnings)
            : [];
        return [
            'tone' => $tone,
            'spacing' => $spacing,
            'children' => $children,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @return array<string, mixed>
     */
    private static function sanitizeTable(array $block): array
    {
        $headers = [];
        if (is_array($block['headers'] ?? null)) {
            foreach (array_slice($block['headers'], 0, 12) as $h) {
                $headers[] = self::sanitizePlainText($h, 200);
            }
        }
        $rows = [];
        if (is_array($block['rows'] ?? null)) {
            foreach (array_slice($block['rows'], 0, 100) as $row) {
                if (!is_array($row)) {
                    continue;
                }
                $cleanRow = [];
                foreach (array_slice($row, 0, 12) as $cell) {
                    $cleanRow[] = self::sanitizePlainText($cell, 500);
                }
                $rows[] = $cleanRow;
            }
        }
        return [
            'caption' => self::sanitizePlainText($block['caption'] ?? '', 255),
            'headers' => $headers,
            'rows' => $rows,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @return array<string, mixed>
     */
    private static function sanitizeFaq(array $block): array
    {
        $items = [];
        if (is_array($block['items'] ?? null)) {
            foreach (array_slice($block['items'], 0, 50) as $item) {
                if (!is_array($item)) {
                    continue;
                }
                $q = self::sanitizePlainText($item['question'] ?? '', 300);
                $a = self::sanitizePlainText($item['answer'] ?? '', 4000);
                if ($q !== '' && $a !== '') {
                    $items[] = ['question' => $q, 'answer' => $a];
                }
            }
        }
        return [
            'heading' => self::sanitizePlainText($block['heading'] ?? '', 200),
            'emit_schema' => (bool) ($block['emit_schema'] ?? false),
            'items' => $items,
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @return array<string, mixed>
     */
    private static function sanitizeQuote(array $block): array
    {
        $citation = self::sanitizePlainText($block['citation'] ?? $block['attribution'] ?? '', 150);
        return [
            'text' => self::sanitizePlainText($block['text'] ?? '', 2000),
            'citation' => $citation,
            'attribution' => $citation,
            'role' => self::sanitizePlainText($block['role'] ?? '', 120),
        ];
    }

    /**
     * @param array<string, mixed> $block
     * @param list<string> $warnings
     * @return array<string, mixed>|null
     */
    private static function sanitizeSystemEmbed(array $block, array &$warnings): ?array
    {
        $embed = (string) ($block['embed_key'] ?? $block['embed'] ?? '');
        if (!in_array($embed, self::ALLOWED_SYSTEM_EMBEDS, true)) {
            $warnings[] = "Unsupported system_embed '{$embed}' skipped.";
            return null;
        }
        return [
            'embed' => $embed,
            'embed_key' => $embed,
            'heading' => self::sanitizePlainText($block['heading'] ?? '', 200),
        ];
    }

    private static function sanitizeId(mixed $id): string
    {
        if (is_string($id) && preg_match('/^[a-zA-Z0-9_\-]{1,64}$/', $id) === 1) {
            return $id;
        }
        return 'blk_' . bin2hex(random_bytes(6));
    }

    private static function sanitizeSlug(string $slug): string
    {
        $clean = strtolower(trim($slug));
        $clean = preg_replace('/[^a-z0-9\-_]/', '-', $clean) ?? '';
        return trim($clean, '-');
    }

    /**
     * @param list<mixed> $blocks
     * @param list<array{media_id: int, context: string}> $refs
     */
    private static function walkForMedia(array $blocks, array &$refs): void
    {
        foreach ($blocks as $block) {
            if (!is_array($block)) {
                continue;
            }
            $type = (string) ($block['type'] ?? '');
            if ($type === 'image' && isset($block['media_id']) && is_numeric($block['media_id']) && (int) $block['media_id'] > 0) {
                $refs[] = ['media_id' => (int) $block['media_id'], 'context' => 'block:image'];
            }
            if ($type === 'gallery' && is_array($block['items'] ?? null)) {
                foreach ($block['items'] as $item) {
                    if (is_array($item) && isset($item['media_id']) && is_numeric($item['media_id']) && (int) $item['media_id'] > 0) {
                        $refs[] = ['media_id' => (int) $item['media_id'], 'context' => 'block:gallery'];
                    }
                }
            }
            if (is_array($block['children'] ?? null)) {
                self::walkForMedia($block['children'], $refs);
            }
            if (is_array($block['columns'] ?? null)) {
                foreach ($block['columns'] as $col) {
                    if (is_array($col) && isset($col['blocks']) && is_array($col['blocks'])) {
                        self::walkForMedia($col['blocks'], $refs);
                    } elseif (is_array($col)) {
                        self::walkForMedia($col, $refs);
                    }
                }
            }
        }
    }

    /**
     * @param list<mixed> $blocks
     * @param list<string> $links
     */
    private static function walkForLinks(array $blocks, array &$links): void
    {
        foreach ($blocks as $block) {
            if (!is_array($block)) {
                continue;
            }
            $addIfInternal = static function (mixed $href) use (&$links): void {
                if (!is_string($href)) {
                    return;
                }
                $safe = self::sanitizeUrl($href, false, false);
                if ($safe !== '' && str_starts_with($safe, '/')) {
                    $links[] = $safe;
                }
            };

            if (isset($block['href'])) {
                $addIfInternal($block['href']);
            }
            if (isset($block['button_href'])) {
                $addIfInternal($block['button_href']);
            }
            if (isset($block['secondary_href'])) {
                $addIfInternal($block['secondary_href']);
            }
            if (is_array($block['buttons'] ?? null)) {
                foreach ($block['buttons'] as $btn) {
                    if (is_array($btn) && isset($btn['href'])) {
                        $addIfInternal($btn['href']);
                    }
                }
            }
            if (is_array($block['runs'] ?? null)) {
                foreach ($block['runs'] as $run) {
                    if (is_array($run) && ($run['type'] ?? '') === 'link' && isset($run['href'])) {
                        $addIfInternal($run['href']);
                    }
                }
            }
            if (is_array($block['children'] ?? null)) {
                self::walkForLinks($block['children'], $links);
            }
            if (is_array($block['columns'] ?? null)) {
                foreach ($block['columns'] as $col) {
                    if (is_array($col) && isset($col['blocks']) && is_array($col['blocks'])) {
                        self::walkForLinks($col['blocks'], $links);
                    } elseif (is_array($col)) {
                        self::walkForLinks($col, $links);
                    }
                }
            }
        }
    }
}

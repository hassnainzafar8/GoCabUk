import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle2, Image as ImageIcon, Info } from 'lucide-react';
import type { CmsBlock, CmsSeoMeta } from '../../types/cms';

interface SeoPanelProps {
  seo: CmsSeoMeta;
  pageTitle: string;
  pagePath: string;
  slug?: string;
  isLockedRoute?: boolean;
  featuredImageUrl?: string | null;
  h1: string;
  blocks: CmsBlock[];
  isStaticPage: boolean;
  canEdit: boolean;
  slugAvailability?: { checking: boolean; available: boolean; message?: string } | null;
  onSlugChange?: (slug: string) => void;
  onChange: (next: CmsSeoMeta) => void;
  onOpenMediaPicker: () => void;
}

interface SeoCheck {
  id: string;
  status: 'pass' | 'warn';
  label: string;
}

function flattenBlocks(blocks: CmsBlock[]): CmsBlock[] {
  const out: CmsBlock[] = [];
  for (const b of blocks) {
    out.push(b);
    if (b.type === 'columns') {
      for (const col of b.columns) {
        out.push(...flattenBlocks(col.blocks));
      }
    }
  }
  return out;
}

function extractBodyText(blocks: CmsBlock[]): string {
  const parts: string[] = [];
  for (const b of flattenBlocks(blocks)) {
    if (b.type === 'paragraph' || b.type === 'heading' || b.type === 'quote' || b.type === 'notice') {
      parts.push(b.text);
    } else if (b.type === 'list') {
      parts.push(b.items.join(' '));
    } else if (b.type === 'faq') {
      if (b.heading) parts.push(b.heading);
      parts.push(b.items.map((i) => `${i.question} ${i.answer}`).join(' '));
    } else if (b.type === 'cta') {
      parts.push(`${b.heading} ${b.body} ${b.button_label} ${b.secondary_label ?? ''}`);
    } else if (b.type === 'table') {
      parts.push(b.headers.join(' '));
      parts.push(b.rows.map((r) => r.join(' ')).join(' '));
    } else if (b.type === 'internal_link') {
      parts.push(`${b.label} ${b.description ?? ''}`);
    }
  }
  return parts.join(' ').trim();
}

function isInternalHref(raw?: string): boolean {
  const href = (raw ?? '').trim().toLowerCase();
  if (!href) return false;
  if (href.startsWith('/') && !href.startsWith('//')) return true;
  if (href.startsWith('https://gocabuk.co.uk') || href.startsWith('https://staging.gocabuk.co.uk')) return true;
  return false;
}

function countInternalLinks(blocks: CmsBlock[]): number {
  let count = 0;
  for (const b of flattenBlocks(blocks)) {
    if (b.type === 'internal_link' && isInternalHref(b.href)) count++;
    if (b.type === 'button' && isInternalHref(b.href)) count++;
    if (b.type === 'cta') {
      if (isInternalHref(b.button_href)) count++;
      if (isInternalHref(b.secondary_href)) count++;
    }
    if (b.type === 'paragraph' && Array.isArray(b.runs)) {
      for (const r of b.runs) {
        if (r.type === 'link' && isInternalHref(r.href)) count++;
      }
    }
  }
  return count;
}

function matchesAnyPhrase(haystack: string, phrases: string[]): boolean {
  const lower = haystack.toLowerCase();
  return phrases.some((p) => p && lower.includes(p));
}

export function SeoPanel({
  seo,
  pageTitle,
  pagePath,
  slug,
  isLockedRoute = false,
  featuredImageUrl,
  h1,
  blocks,
  isStaticPage,
  canEdit,
  slugAvailability,
  onSlugChange,
  onChange,
  onOpenMediaPicker,
}: SeoPanelProps) {
  const update = <K extends keyof CmsSeoMeta>(key: K, val: CmsSeoMeta[K]) => {
    onChange({ ...seo, [key]: val });
  };

  const titleLen = seo.seo_title.trim().length;
  const descLen = seo.meta_description.trim().length;
  const keyphrase = seo.focus_keyphrase.trim().toLowerCase();
  const synonyms = useMemo(
    () => seo.secondary_keyphrases.map((s) => s.trim().toLowerCase()).filter(Boolean),
    [seo.secondary_keyphrases]
  );
  const allPhrases = useMemo(
    () => (keyphrase ? [keyphrase, ...synonyms] : synonyms),
    [keyphrase, synonyms]
  );
  const hasBlocks = blocks.length > 0;

  const checks: SeoCheck[] = useMemo(() => {
    const flat = flattenBlocks(blocks);
    const bodyText = extractBodyText(blocks);
    const wordCount = bodyText ? bodyText.split(/\s+/).filter(Boolean).length : 0;
    const firstParagraph = flat.find((b) => b.type === 'paragraph' && b.text.trim().length > 0);
    const firstParagraphText = firstParagraph && 'text' in firstParagraph ? firstParagraph.text : '';
    const headingsText = [
      h1,
      ...flat
        .filter((b) => b.type === 'heading' && b.level >= 1 && b.level <= 4)
        .map((b) => ('text' in b ? b.text : '')),
    ].join(' ');
    const internalLinks = countInternalLinks(blocks);

    let missingAltCount = 0;
    for (const b of flat) {
      if (b.type === 'image' && b.src.trim() && !b.alt.trim()) missingAltCount++;
      if (b.type === 'gallery') {
        missingAltCount += b.items.filter((i) => i.src.trim() && !i.alt.trim()).length;
      }
    }
    const ogMissingAlt = Boolean(seo.og_image_url.trim() && !seo.og_image_alt.trim());
    if (ogMissingAlt) missingAltCount++;

    const list: SeoCheck[] = [];

    list.push({
      id: 'title-len',
      status: titleLen >= 30 && titleLen <= 65 ? 'pass' : 'warn',
      label:
        titleLen === 0
          ? 'SEO title is empty (aim for 30–65 characters).'
          : titleLen >= 30 && titleLen <= 65
            ? `SEO title length is in the typical display range (${titleLen} chars).`
            : `SEO title is ${titleLen} chars (aim for 30–65 chars to reduce truncation).`,
    });

    list.push({
      id: 'desc-len',
      status: descLen >= 110 && descLen <= 165 ? 'pass' : 'warn',
      label:
        descLen === 0
          ? 'Meta description is empty (aim for 110–165 characters).'
          : descLen >= 110 && descLen <= 165
            ? `Meta description length is in the typical range (${descLen} chars).`
            : `Meta description is ${descLen} chars (aim for 110–165 chars).`,
    });

    if (allPhrases.length > 0) {
      const inTitle = matchesAnyPhrase(seo.seo_title, allPhrases);
      list.push({
        id: 'kp-title',
        status: inTitle ? 'pass' : 'warn',
        label: inTitle
          ? 'Focus keyphrase (or synonym) appears in SEO title.'
          : 'Focus keyphrase does not appear in SEO title.',
      });

      const inDesc = matchesAnyPhrase(seo.meta_description, allPhrases);
      list.push({
        id: 'kp-desc',
        status: inDesc ? 'pass' : 'warn',
        label: inDesc
          ? 'Focus keyphrase (or synonym) appears in meta description.'
          : 'Focus keyphrase does not appear in meta description.',
      });

      if (hasBlocks) {
        const inFirst = matchesAnyPhrase(firstParagraphText, allPhrases);
        list.push({
          id: 'kp-first-p',
          status: inFirst ? 'pass' : 'warn',
          label: inFirst
            ? 'Focus keyphrase appears in the first paragraph.'
            : 'Add the focus keyphrase to the opening paragraph for clearer relevance.',
        });
      }

      const inHeadings = matchesAnyPhrase(headingsText, allPhrases);
      list.push({
        id: 'kp-headings',
        status: inHeadings ? 'pass' : 'warn',
        label: inHeadings
          ? 'Focus keyphrase appears in headings (H1–H4).'
          : 'Focus keyphrase not found in page H1 or H2–H4 headings.',
      });
    } else {
      list.push({
        id: 'kp-missing',
        status: 'warn',
        label: 'Add a focus keyphrase to check title, description, first paragraph, and heading placement.',
      });
    }

    if (hasBlocks) {
      list.push({
        id: 'word-count',
        status: wordCount >= 300 ? 'pass' : 'warn',
        label:
          wordCount >= 300
            ? `Content length looks healthy (${wordCount} words).`
            : `Content length is ${wordCount} words (aim for 300+ words for key landing pages).`,
      });

      list.push({
        id: 'internal-links',
        status: internalLinks >= 1 ? 'pass' : 'warn',
        label:
          internalLinks >= 1
            ? `Includes ${internalLinks} internal link${internalLinks === 1 ? '' : 's'}.`
            : 'No internal links detected in content blocks yet.',
      });
    } else if (isStaticPage) {
      list.push({
        id: 'static-content-note',
        status: 'warn',
        label: 'Load existing page content into the Content tab to check first paragraph, word count, and internal links.',
      });
    }

    list.push({
      id: 'img-alt',
      status: missingAltCount === 0 ? 'pass' : 'warn',
      label:
        missingAltCount === 0
          ? 'All configured images include alt text.'
          : `${missingAltCount} image(s) missing alt text${ogMissingAlt ? ' (including OG sharing image)' : ''}.`,
    });

    list.push({
      id: 'canonical',
      status: seo.canonical_url.trim().length > 0 ? 'pass' : 'warn',
      label:
        seo.canonical_url.trim().length > 0
          ? 'Canonical URL is explicitly set.'
          : 'Canonical URL not set (will default to current page path).',
    });

    list.push({
      id: 'og-image',
      status: seo.og_image_url.trim().length > 0 ? 'pass' : 'warn',
      label:
        seo.og_image_url.trim().length > 0
          ? 'Social sharing (Open Graph) image is configured.'
          : 'No Open Graph image set (will fall back to site default).',
    });

    return list;
  }, [
    allPhrases,
    blocks,
    descLen,
    h1,
    hasBlocks,
    isStaticPage,
    seo.canonical_url,
    seo.meta_description,
    seo.og_image_alt,
    seo.og_image_url,
    seo.seo_title,
    titleLen,
  ]);

  const previewTitle = seo.seo_title.trim() || `${pageTitle || 'Page Title'} | GO CAB UK`;
  const previewDesc =
    seo.meta_description.trim() || 'Add a clear meta description describing this page for search results.';
  const previewUrl = seo.canonical_url.trim() || `https://gocabuk.co.uk${pagePath || '/'}`;
  const ogPreviewTitle = seo.og_title.trim() || previewTitle;
  const ogPreviewDesc = seo.og_description.trim() || previewDesc;
  const ogPreviewImg = seo.og_image_url.trim() || featuredImageUrl || '';
  const passedCount = checks.filter((c) => c.status === 'pass').length;

  return (
    <div className="space-y-6">
      {/* Live Search & Social Previews */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[#DCE3EA] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6C7A89]">
            Google Search Snippet Preview
          </p>
          <div className="mt-3 rounded-lg border border-[#E7EDF2] bg-[#FAFBFD] p-4">
            <p className="truncate text-xs text-[#0F5E4F]">{previewUrl}</p>
            <p className="mt-0.5 text-lg font-medium leading-snug text-[#1A0DAB]">{previewTitle}</p>
            <p className="mt-1 text-sm leading-relaxed text-[#4D5156] line-clamp-2">{previewDesc}</p>
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE3EA] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6C7A89]">
            Social Sharing (Open Graph) Preview
          </p>
          <div className="mt-3 overflow-hidden rounded-lg border border-[#DCE3EA] bg-[#FAFBFD]">
            {ogPreviewImg ? (
              <img
                src={ogPreviewImg}
                alt={seo.og_image_alt || ogPreviewTitle}
                className="h-28 w-full object-cover"
              />
            ) : (
              <div className="flex h-20 items-center justify-center bg-[#EEF2F6] text-xs text-[#6C7A89]">
                No social sharing image selected
              </div>
            )}
            <div className="p-3">
              <p className="truncate text-[11px] uppercase tracking-wide text-[#6C7A89]">gocabuk.co.uk</p>
              <p className="truncate text-sm font-semibold text-[#10243A]">{ogPreviewTitle}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-[#506072]">{ogPreviewDesc}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Metadata Fields */}
      <div className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#10243A]">Core SEO Metadata</h3>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#10243A]">SEO Title</label>
            <span className={`text-[11px] font-medium ${titleLen > 65 ? 'text-[#B42318]' : 'text-[#6C7A89]'}`}>
              {titleLen} / 60 recommended
            </span>
          </div>
          <input
            type="text"
            value={seo.seo_title}
            onChange={(e) => update('seo_title', e.target.value)}
            disabled={!canEdit}
            className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm focus:border-[#16A58A] focus:outline-none disabled:bg-[#F3F6F8]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#10243A]">Meta Description</label>
            <span className={`text-[11px] font-medium ${descLen > 165 ? 'text-[#B42318]' : 'text-[#6C7A89]'}`}>
              {descLen} / 155 recommended
            </span>
          </div>
          <textarea
            rows={3}
            value={seo.meta_description}
            onChange={(e) => update('meta_description', e.target.value)}
            disabled={!canEdit}
            className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm focus:border-[#16A58A] focus:outline-none disabled:bg-[#F3F6F8]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Focus Keyphrase</label>
            <input
              type="text"
              value={seo.focus_keyphrase}
              onChange={(e) => update('focus_keyphrase', e.target.value)}
              disabled={!canEdit}
              placeholder="e.g. Heathrow airport transfers"
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Keyphrase Synonyms (comma-separated)</label>
            <input
              type="text"
              value={seo.secondary_keyphrases.join(', ')}
              onChange={(e) =>
                update(
                  'secondary_keyphrases',
                  e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
              disabled={!canEdit}
              placeholder="e.g. LHR taxi, Heathrow minicab"
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#10243A]">
              URL Slug {isLockedRoute ? '(Protected system URL)' : ''}
            </label>
            <div className="mt-1 flex items-center rounded-md border border-[#DCE3EA] bg-[#F8FAFC]">
              <span className="px-2.5 text-xs text-[#6C7A89]">/</span>
              <input
                type="text"
                value={slug ?? pagePath.replace(/^\/|\/$/g, '')}
                disabled={!canEdit || isLockedRoute || !onSlugChange}
                onChange={(e) => onSlugChange?.(e.target.value)}
                className="w-full rounded-r-md bg-white px-2.5 py-2 text-sm font-mono focus:outline-none disabled:bg-[#F3F6F8] disabled:text-[#506072]"
              />
            </div>
            {slugAvailability && !isLockedRoute && (
              <p className={`mt-1 text-[11px] font-medium ${slugAvailability.checking ? 'text-[#6C7A89]' : slugAvailability.available ? 'text-[#0F5E4F]' : 'text-[#B42318]'}`}>
                {slugAvailability.checking ? 'Checking URL availability…' : slugAvailability.message}
              </p>
            )}
          </div>
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Canonical URL</label>
            <input
              type="text"
              value={seo.canonical_url}
              onChange={(e) => update('canonical_url', e.target.value)}
              disabled={!canEdit}
              placeholder={`https://gocabuk.co.uk${pagePath}`}
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Meta Robots (Indexing)</label>
            <select
              value={seo.robots_index}
              onChange={(e) => update('robots_index', e.target.value as 'index' | 'noindex')}
              disabled={!canEdit}
              className="mt-1 w-full rounded-md border border-[#DCE3EA] bg-white px-2.5 py-2 text-sm disabled:bg-[#F3F6F8]"
            >
              <option value="index">index</option>
              <option value="noindex">noindex</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Meta Robots (Links)</label>
            <select
              value={seo.robots_follow}
              onChange={(e) => update('robots_follow', e.target.value as 'follow' | 'nofollow')}
              disabled={!canEdit}
              className="mt-1 w-full rounded-md border border-[#DCE3EA] bg-white px-2.5 py-2 text-sm disabled:bg-[#F3F6F8]"
            >
              <option value="follow">follow</option>
              <option value="nofollow">nofollow</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Sitemap</label>
            <select
              value={seo.sitemap_include ? '1' : '0'}
              onChange={(e) => update('sitemap_include', e.target.value === '1')}
              disabled={!canEdit}
              className="mt-1 w-full rounded-md border border-[#DCE3EA] bg-white px-2.5 py-2 text-sm disabled:bg-[#F3F6F8]"
            >
              <option value="1">Include</option>
              <option value="0">Exclude</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Priority (0.1–1.0)</label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="1.0"
              value={seo.sitemap_priority ?? ''}
              onChange={(e) =>
                update('sitemap_priority', e.target.value === '' ? null : Number(e.target.value))
              }
              disabled={!canEdit}
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-2 text-sm disabled:bg-[#F3F6F8]"
            />
          </div>
        </div>
      </div>

      {/* Open Graph / Social Sharing */}
      <div className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#10243A]">Social Sharing (Open Graph)</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Open Graph Title</label>
            <input
              type="text"
              value={seo.og_title}
              onChange={(e) => update('og_title', e.target.value)}
              disabled={!canEdit}
              placeholder={previewTitle}
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Breadcrumb Label</label>
            <input
              type="text"
              value={seo.breadcrumb_label}
              onChange={(e) => update('breadcrumb_label', e.target.value)}
              disabled={!canEdit}
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-[#10243A]">Open Graph Description</label>
          <textarea
            rows={2}
            value={seo.og_description}
            onChange={(e) => update('og_description', e.target.value)}
            disabled={!canEdit}
            placeholder={previewDesc}
            className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Social Sharing Image URL</label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={seo.og_image_url}
                onChange={(e) => update('og_image_url', e.target.value)}
                disabled={!canEdit}
                placeholder="/uploads/... or /assets/..."
                className="flex-1 rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
              />
              {canEdit && (
                <button
                  type="button"
                  onClick={onOpenMediaPicker}
                  className="inline-flex items-center gap-1 rounded-md border border-[#DCE3EA] px-3 py-2 text-xs font-medium text-[#10243A] hover:bg-[#F3F6F8]"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Browse
                </button>
              )}
            </div>
            {seo.og_image_url.trim() && (
              <div className="mt-2 flex items-center gap-2">
                <img
                  src={seo.og_image_url}
                  alt={seo.og_image_alt || 'OG image preview'}
                  className="h-14 w-24 rounded border border-[#DCE3EA] object-cover"
                />
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...seo, og_image_url: '', og_image_media_id: null, og_image_id: null })}
                    className="text-xs font-medium text-[#B42318] hover:underline"
                  >
                    Remove image
                  </button>
                )}
              </div>
            )}
          </div>
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Image Alt Text</label>
            <input
              type="text"
              value={seo.og_image_alt}
              onChange={(e) => update('og_image_alt', e.target.value)}
              disabled={!canEdit}
              placeholder="Describe the social sharing image"
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
            />
          </div>
        </div>
      </div>

      {/* Transparent Rule-Based SEO Checklist */}
      <div className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[#10243A]">Content &amp; SEO Checklist</h3>
            <p className="text-xs text-[#6C7A89]">
              {passedCount} of {checks.length} checks passing
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#6C7A89]">
            <Info className="h-3.5 w-3.5" />
            Automated formatting checks only
          </span>
        </div>
        <ul className="space-y-2 text-sm">
          {checks.map((c) => (
            <li key={c.id} className="flex items-start gap-2">
              {c.status === 'pass' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F7E69]" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B54708]" />
              )}
              <span className={c.status === 'pass' ? 'text-[#202B38]' : 'text-[#7A2E0E]'}>
                {c.label}
              </span>
            </li>
          ))}
        </ul>
        <p className="border-t border-[#E7EDF2] pt-2.5 text-xs text-[#6C7A89]">
          Note: These rule-based checks help spot missing metadata and formatting issues. They do not guarantee search engine rankings or traffic.
        </p>
      </div>
    </div>
  );
}

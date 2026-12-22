import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle2, Image as ImageIcon, Info } from 'lucide-react';
import type { CmsBlock, CmsSeoMeta } from '../../types/cms';

interface SeoPanelProps {
  seo: CmsSeoMeta;
  pageTitle: string;
  pagePath: string;
  h1: string;
  blocks: CmsBlock[];
  isStaticPage: boolean;
  canEdit: boolean;
  onChange: (next: CmsSeoMeta) => void;
  onOpenMediaPicker: () => void;
}

interface SeoCheck {
  id: string;
  status: 'pass' | 'warn';
  label: string;
}

function extractBodyText(blocks: CmsBlock[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    if (b.type === 'paragraph' || b.type === 'heading' || b.type === 'quote' || b.type === 'notice') {
      parts.push(b.text);
    } else if (b.type === 'list') {
      parts.push(b.items.join(' '));
    } else if (b.type === 'faq') {
      parts.push(b.items.map((i) => `${i.question} ${i.answer}`).join(' '));
    } else if (b.type === 'cta') {
      parts.push(`${b.heading} ${b.body}`);
    }
  }
  return parts.join(' ').trim();
}

export function SeoPanel({
  seo,
  pageTitle,
  pagePath,
  h1,
  blocks,
  isStaticPage,
  canEdit,
  onChange,
  onOpenMediaPicker,
}: SeoPanelProps) {
  const update = <K extends keyof CmsSeoMeta>(key: K, val: CmsSeoMeta[K]) => {
    onChange({ ...seo, [key]: val });
  };

  const titleLen = seo.seo_title.trim().length;
  const descLen = seo.meta_description.trim().length;
  const keyphrase = seo.focus_keyphrase.trim().toLowerCase();

  const checks: SeoCheck[] = useMemo(() => {
    const bodyText = extractBodyText(blocks).toLowerCase();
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

    if (keyphrase) {
      list.push({
        id: 'kp-title',
        status: seo.seo_title.toLowerCase().includes(keyphrase) ? 'pass' : 'warn',
        label: seo.seo_title.toLowerCase().includes(keyphrase)
          ? 'Focus keyphrase appears in SEO title.'
          : 'Focus keyphrase does not appear in SEO title.',
      });
      list.push({
        id: 'kp-desc',
        status: seo.meta_description.toLowerCase().includes(keyphrase) ? 'pass' : 'warn',
        label: seo.meta_description.toLowerCase().includes(keyphrase)
          ? 'Focus keyphrase appears in meta description.'
          : 'Focus keyphrase does not appear in meta description.',
      });
      list.push({
        id: 'kp-h1',
        status: h1.toLowerCase().includes(keyphrase) ? 'pass' : 'warn',
        label: h1.toLowerCase().includes(keyphrase)
          ? 'Focus keyphrase appears in page H1.'
          : 'Focus keyphrase does not appear in page H1.',
      });
      if (!isStaticPage) {
        list.push({
          id: 'kp-body',
          status: bodyText.includes(keyphrase) ? 'pass' : 'warn',
          label: bodyText.includes(keyphrase)
            ? 'Focus keyphrase appears in block body content.'
            : 'Focus keyphrase not found in block body content yet.',
        });
      }
    }

    if (!isStaticPage) {
      const missingAlt = blocks.filter((b) => b.type === 'image' && !b.alt.trim()).length;
      list.push({
        id: 'img-alt',
        status: missingAlt === 0 ? 'pass' : 'warn',
        label:
          missingAlt === 0
            ? 'All image blocks include alt text.'
            : `${missingAlt} image block(s) are missing alt text.`,
      });
    }

    return list;
  }, [blocks, descLen, h1, isStaticPage, keyphrase, seo.canonical_url, seo.meta_description, seo.og_image_url, seo.seo_title, titleLen]);

  const previewTitle = seo.seo_title.trim() || `${pageTitle || 'Page Title'} | GO CAB UK`;
  const previewDesc =
    seo.meta_description.trim() || 'Add a clear meta description describing this page for search results.';
  const previewUrl = seo.canonical_url.trim() || `https://gocabuk.co.uk${pagePath || '/'}`;

  return (
    <div className="space-y-6">
      {/* Live Search Snippet Preview */}
      <div className="rounded-xl border border-[#DCE3EA] bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#6C7A89]">
          Search Snippet Preview
        </p>
        <div className="mt-3 max-w-2xl rounded-lg border border-[#E7EDF2] bg-[#FAFBFD] p-4">
          <p className="truncate text-xs text-[#0F5E4F]">{previewUrl}</p>
          <p className="mt-0.5 text-lg font-medium leading-snug text-[#1A0DAB]">{previewTitle}</p>
          <p className="mt-1 text-sm leading-relaxed text-[#4D5156] line-clamp-2">{previewDesc}</p>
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
            <label className="text-xs font-semibold text-[#10243A]">Secondary Keyphrases (comma-separated)</label>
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
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
            />
          </div>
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

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Indexing</label>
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
            <label className="text-xs font-semibold text-[#10243A]">Links</label>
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
            <label className="text-xs font-semibold text-[#10243A]">OG Title</label>
            <input
              type="text"
              value={seo.og_title}
              onChange={(e) => update('og_title', e.target.value)}
              disabled={!canEdit}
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
          <label className="text-xs font-semibold text-[#10243A]">OG Description</label>
          <textarea
            rows={2}
            value={seo.og_description}
            onChange={(e) => update('og_description', e.target.value)}
            disabled={!canEdit}
            className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#10243A]">OG Image URL</label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={seo.og_image_url}
                onChange={(e) => update('og_image_url', e.target.value)}
                disabled={!canEdit}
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
          </div>
          <div>
            <label className="text-xs font-semibold text-[#10243A]">OG Image Alt Text</label>
            <input
              type="text"
              value={seo.og_image_alt}
              onChange={(e) => update('og_image_alt', e.target.value)}
              disabled={!canEdit}
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
            />
          </div>
        </div>
      </div>

      {/* Transparent Rule-Based SEO Checklist */}
      <div className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold text-[#10243A]">Content &amp; SEO Checklist</h3>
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

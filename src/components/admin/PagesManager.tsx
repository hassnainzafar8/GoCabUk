import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  FilePlus2,
  History,
  Lock,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  archiveCmsPage,
  createCmsPage,
  createPreviewToken,
  duplicateCmsPage,
  fetchCmsPage,
  fetchCmsPages,
  fetchPatterns,
  publishCmsPage,
  restoreCmsPage,
  switchCmsPageMode,
  trashCmsPage,
  unpublishCmsPage,
  updateCmsPage,
  updateCmsPageSeo,
} from '../../services/cmsService';
import type { AdminUser } from '../../types/booking';
import type {
  CmsBlock,
  CmsPageDetail,
  CmsPageStatus,
  CmsPageSummary,
  CmsPattern,
  CmsRenderMode,
  CmsSeoMeta,
} from '../../types/cms';
import { BlockEditor } from './BlockEditor';
import { ConfirmDialog } from './ConfirmDialog';
import { MediaPickerModal } from './MediaLibraryPanel';
import { RevisionDrawer } from './RevisionDrawer';
import { SeoPanel } from './SeoPanel';

interface PagesManagerProps {
  user: AdminUser;
  openCreateOnMount?: boolean;
  onCreateConsumed?: () => void;
  onBreadcrumbChange?: (extra?: string) => void;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
}

const EMPTY_SEO: CmsSeoMeta = {
  seo_title: '',
  meta_description: '',
  focus_keyphrase: '',
  secondary_keyphrases: [],
  canonical_url: '',
  robots_index: 'index',
  robots_follow: 'follow',
  og_title: '',
  og_description: '',
  og_image_url: '',
  og_image_media_id: null,
  og_image_alt: '',
  breadcrumb_label: '',
  sitemap_include: true,
  sitemap_changefreq: 'weekly',
  sitemap_priority: 0.7,
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const MODE_LABELS: Record<CmsRenderMode, string> = {
  prerender_static: 'Protected Static',
  seo_overlay_static: 'SEO Overlay Static',
  cms_blocks: 'Block Editor',
};

const STATUS_BADGE: Record<CmsPageStatus, string> = {
  published: 'bg-[#EBF7F4] text-[#0F5E4F] border-[#B6E0D6]',
  draft: 'bg-[#F3F6F8] text-[#344252] border-[#DCE3EA]',
  scheduled: 'bg-[#EEF4FA] text-[#1A4B7A] border-[#C5D8EA]',
  unpublished: 'bg-[#FFFBEB] text-[#854D0E] border-[#F5D08A]',
  archived: 'bg-[#F4F5F7] text-[#506072] border-[#DCE3EA]',
  trashed: 'bg-[#FEF3F2] text-[#9A281F] border-[#F2C6C2]',
};

export function PagesManager({
  user,
  openCreateOnMount = false,
  onCreateConsumed,
  onBreadcrumbChange,
  onNotify,
  onAuthFailure,
}: PagesManagerProps) {
  const canManage = user.permissions.includes('cms.manage');
  const canPublish = user.permissions.includes('cms.publish');
  const canDelete = user.permissions.includes('cms.delete');
  const canEditSeo = user.permissions.includes('seo.manage') || canManage;
  const canManageMedia = user.permissions.includes('media.manage');

  // List view state
  const [pages, setPages] = useState<CmsPageSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CmsPageStatus | 'all'>('all');
  const [modeFilter, setModeFilter] = useState<CmsRenderMode | 'all'>('all');

  // Create modal
  const [createOpen, setCreateOpen] = useState(openCreateOnMount);
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [creating, setCreating] = useState(false);

  // Active page editor
  const [activePage, setActivePage] = useState<CmsPageDetail | null>(null);
  const [editorTab, setEditorTab] = useState<'content' | 'seo' | 'settings'>('content');
  const [patterns, setPatterns] = useState<CmsPattern[]>([]);
  const [titleDraft, setTitleDraft] = useState('');
  const [h1Draft, setH1Draft] = useState('');
  const [excerptDraft, setExcerptDraft] = useState('');
  const [blocksDraft, setBlocksDraft] = useState<CmsBlock[]>([]);
  const [seoDraft, setSeoDraft] = useState<CmsSeoMeta>(EMPTY_SEO);
  const [changeNote, setChangeNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [revisionsOpen, setRevisionsOpen] = useState(false);

  // Media picker callback holder
  const [pickerCb, setPickerCb] = useState<((src: string, alt: string, mediaId: number) => void) | null>(null);

  // Confirmation dialogs
  const [confirmTrash, setConfirmTrash] = useState<CmsPageSummary | null>(null);
  const [confirmModeSwitch, setConfirmModeSwitch] = useState<CmsRenderMode | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  useEffect(() => {
    if (openCreateOnMount) {
      setCreateOpen(true);
      onCreateConsumed?.();
    }
  }, [openCreateOnMount, onCreateConsumed]);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchCmsPages({
        search: search || undefined,
        status: statusFilter,
        render_mode: modeFilter,
        per_page: 100,
      });
      setPages(res.pages);
      setTotal(res.total);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load pages.');
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, modeFilter, onAuthFailure, onNotify]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  useEffect(() => {
    onBreadcrumbChange?.(activePage ? activePage.title : undefined);
  }, [activePage, onBreadcrumbChange]);

  const openEditor = async (id: number) => {
    setLoading(true);
    try {
      const [pageRes, patRes] = await Promise.all([
        fetchCmsPage(id),
        fetchPatterns().catch(() => ({ patterns: [] })),
      ]);
      const p = pageRes.page;
      setActivePage(p);
      setPatterns(patRes.patterns);
      setTitleDraft(p.title);
      setH1Draft(p.h1);
      setExcerptDraft(p.excerpt);
      setBlocksDraft(
        Array.isArray(p.draft_blocks_json) && p.draft_blocks_json.length > 0
          ? p.draft_blocks_json
          : Array.isArray(p.blocks_json)
            ? p.blocks_json
            : []
      );
      setSeoDraft({ ...EMPTY_SEO, ...p.seo });
      setChangeNote('');
      setPreviewUrl(null);
      setEditorTab(p.render_mode === 'cms_blocks' ? 'content' : 'seo');
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not open page editor.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const slug = slugify(newSlug || newTitle);
    setCreating(true);
    try {
      const res = await createCmsPage({
        title: newTitle.trim(),
        slug,
        h1: newTitle.trim(),
        blocks_json: [
          {
            id: `blk_${Date.now().toString(36)}`,
            type: 'paragraph',
            text: 'Start writing content for this page…',
            align: 'left',
          },
        ],
      });
      setCreateOpen(false);
      setNewTitle('');
      setNewSlug('');
      onNotify('success', 'New draft page created.');
      await loadList();
      await openEditor(res.id);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not create page.');
      }
    } finally {
      setCreating(false);
    }
  };

  const handleSave = async (asDraft: boolean) => {
    if (!activePage) return;
    setSaving(true);
    try {
      if (activePage.render_mode === 'cms_blocks' && canManage) {
        const res = await updateCmsPage(activePage.id, {
          title: titleDraft,
          h1: h1Draft,
          excerpt: excerptDraft,
          blocks_json: blocksDraft,
          save_as_draft: asDraft,
          lock_version: activePage.lock_version,
          change_note: changeNote || undefined,
        });
        setActivePage((prev) =>
          prev ? { ...prev, lock_version: res.lock_version, title: titleDraft, h1: h1Draft, excerpt: excerptDraft } : prev
        );
      } else if (canManage) {
        // For static/overlay pages update basic CMS record metadata safely without touching body
        const res = await updateCmsPage(activePage.id, {
          title: titleDraft,
          excerpt: excerptDraft,
          lock_version: activePage.lock_version,
          change_note: changeNote || undefined,
        });
        setActivePage((prev) =>
          prev ? { ...prev, lock_version: res.lock_version, title: titleDraft, excerpt: excerptDraft } : prev
        );
      }

      if (canEditSeo) {
        await updateCmsPageSeo(activePage.id, seoDraft);
      }
      setChangeNote('');
      onNotify('success', asDraft ? 'Draft and SEO settings saved.' : 'Changes saved.');
      await loadList();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Save failed.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!activePage || !canPublish) return;
    setBusyAction(true);
    try {
      await handleSave(false);
      await publishCmsPage(activePage.id, { change_note: changeNote || 'Published via CMS' });
      onNotify('success', 'Page published.');
      await openEditor(activePage.id);
      await loadList();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Publish failed.');
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handlePreview = async () => {
    if (!activePage) return;
    try {
      const target =
        activePage.render_mode === 'seo_overlay_static'
          ? 'seo_overlay_static'
          : activePage.render_mode === 'cms_blocks'
            ? 'cms_blocks'
            : 'default';
      const res = await createPreviewToken(activePage.id, { render_target: target });
      setPreviewUrl(res.preview_url);
      onNotify('info', 'Expiring preview link generated (noindex, nofollow).');
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not create preview link.');
      }
    }
  };

  const handleSwitchMode = async () => {
    if (!activePage || !confirmModeSwitch) return;
    setBusyAction(true);
    try {
      await switchCmsPageMode(activePage.id, confirmModeSwitch, true);
      onNotify('success', `Render mode updated to ${MODE_LABELS[confirmModeSwitch]}.`);
      setConfirmModeSwitch(null);
      await openEditor(activePage.id);
      await loadList();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not switch render mode.');
      }
      setConfirmModeSwitch(null);
    } finally {
      setBusyAction(false);
    }
  };

  const handleTrash = async () => {
    if (!confirmTrash) return;
    setBusyAction(true);
    try {
      await trashCmsPage(confirmTrash.id);
      onNotify('success', 'Page moved to trash.');
      if (activePage?.id === confirmTrash.id) setActivePage(null);
      setConfirmTrash(null);
      await loadList();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not move page to trash.');
      }
      setConfirmTrash(null);
    } finally {
      setBusyAction(false);
    }
  };

  /* ---------------- Editor View ---------------- */
  if (activePage) {
    const isProtectedStatic = activePage.render_mode !== 'cms_blocks';
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE3EA] bg-white p-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActivePage(null)}
              className="rounded-md border border-[#DCE3EA] p-2 text-[#344252] hover:bg-[#F3F6F8]"
              aria-label="Back to pages list"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-lg font-bold text-[#10243A]">{activePage.title}</h1>
                <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold capitalize ${STATUS_BADGE[activePage.status]}`}>
                  {activePage.status}
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-[#F3F6F8] px-2 py-0.5 text-[11px] font-semibold text-[#344252]">
                  {isProtectedStatic && <ShieldCheck className="h-3 w-3 text-[#0F7E69]" />}
                  {MODE_LABELS[activePage.render_mode]}
                </span>
              </div>
              <p className="truncate text-xs text-[#6C7A89]">{activePage.path}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRevisionsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-medium text-[#344252] hover:bg-[#F3F6F8]"
            >
              <History className="h-3.5 w-3.5" />
              Revisions
            </button>
            <button
              type="button"
              onClick={() => void handlePreview()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-medium text-[#344252] hover:bg-[#F3F6F8]"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
            {(canManage || canEditSeo) && (
              <button
                type="button"
                onClick={() => void handleSave(activePage.status === 'published')}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#10243A] px-3 py-1.5 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8] disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving…' : activePage.status === 'published' ? 'Save Draft' : 'Save'}
              </button>
            )}
            {canPublish && (
              <button
                type="button"
                onClick={() => void handlePublish()}
                disabled={busyAction || saving}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Publish
              </button>
            )}
          </div>
        </div>

        {previewUrl && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#C5D8EA] bg-[#EEF4FA] px-4 py-2.5 text-xs text-[#1A4B7A]">
            <span className="truncate font-mono">{previewUrl}</span>
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold underline"
            >
              Open Preview <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        {/* Critical Preservation Banner for Existing 45 Static Pages */}
        {isProtectedStatic && (
          <div className="flex flex-col gap-3 rounded-xl border border-[#B6E0D6] bg-[#EBF7F4] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-sm text-[#0F5E4F]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">
                  Existing Public Page Layout Protected ({MODE_LABELS[activePage.render_mode]})
                </p>
                <p className="mt-0.5 text-xs leading-relaxed">
                  This page keeps its original GO CAB UK HTML, forms, images, tables, FAQs, and structured data intact.
                  Use the <strong>SEO &amp; Social</strong> tab below to update titles, descriptions, canonicals, robots, and Open Graph tags safely via SEO Overlay mode.
                </p>
              </div>
            </div>
            {canPublish && activePage.render_mode === 'prerender_static' && (
              <button
                type="button"
                onClick={() => setConfirmModeSwitch('seo_overlay_static')}
                className="shrink-0 rounded-md bg-[#0F7E69] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0C6957]"
              >
                Enable SEO Overlay
              </button>
            )}
          </div>
        )}

        {/* Editor Tabs */}
        <div className="flex border-b border-[#DCE3EA] gap-1">
          {!isProtectedStatic && (
            <button
              type="button"
              onClick={() => setEditorTab('content')}
              className={`border-b-2 px-4 py-2 text-sm font-semibold ${
                editorTab === 'content' ? 'border-[#0F7E69] text-[#10243A]' : 'border-transparent text-[#6C7A89]'
              }`}
            >
              Content Blocks
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditorTab('seo')}
            className={`border-b-2 px-4 py-2 text-sm font-semibold ${
              editorTab === 'seo' ? 'border-[#0F7E69] text-[#10243A]' : 'border-transparent text-[#6C7A89]'
            }`}
          >
            SEO &amp; Social
          </button>
          <button
            type="button"
            onClick={() => setEditorTab('settings')}
            className={`border-b-2 px-4 py-2 text-sm font-semibold ${
              editorTab === 'settings' ? 'border-[#0F7E69] text-[#10243A]' : 'border-transparent text-[#6C7A89]'
            }`}
          >
            Page Settings
          </button>
        </div>

        {editorTab === 'content' && !isProtectedStatic && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#10243A]">Page Title</label>
                <input
                  type="text"
                  value={titleDraft}
                  disabled={!canManage}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-base font-semibold text-[#10243A]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#10243A]">Primary H1 Heading</label>
                <input
                  type="text"
                  value={h1Draft}
                  disabled={!canManage}
                  onChange={(e) => setH1Draft(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <BlockEditor
              blocks={blocksDraft}
              patterns={patterns}
              canEdit={canManage}
              onChange={setBlocksDraft}
              onPickImage={(cb) => setPickerCb(() => cb)}
            />
          </div>
        )}

        {editorTab === 'seo' && (
          <SeoPanel
            seo={seoDraft}
            pageTitle={titleDraft}
            pagePath={activePage.path}
            h1={h1Draft}
            blocks={blocksDraft}
            isStaticPage={isProtectedStatic}
            canEdit={canEditSeo}
            onChange={setSeoDraft}
            onOpenMediaPicker={() =>
              setPickerCb(() => (src: string, alt: string, mediaId: number) => {
                setSeoDraft((prev) => ({
                  ...prev,
                  og_image_url: src,
                  og_image_alt: prev.og_image_alt || alt,
                  og_image_media_id: mediaId,
                }));
              })
            }
          />
        )}

        {editorTab === 'settings' && (
          <div className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#10243A]">CMS Display Title</label>
                <input
                  type="text"
                  value={titleDraft}
                  disabled={!canManage}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#10243A]">Canonical Path (Read-Only for Locked Routes)</label>
                <input
                  type="text"
                  value={activePage.path}
                  disabled
                  className="mt-1 w-full rounded-md border border-[#DCE3EA] bg-[#F3F6F8] px-3 py-2 text-sm font-mono text-[#506072]"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#10243A]">Internal Excerpt / Notes</label>
              <textarea
                rows={2}
                value={excerptDraft}
                disabled={!canManage}
                onChange={(e) => setExcerptDraft(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#10243A]">Revision Change Note (optional)</label>
              <input
                type="text"
                value={changeNote}
                disabled={!canManage}
                placeholder="Describe what you updated for revision history…"
                onChange={(e) => setChangeNote(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm"
              />
            </div>

            {canPublish && (
              <div className="flex flex-wrap items-center gap-2 border-t border-[#E7EDF2] pt-4">
                {activePage.status === 'published' && !activePage.is_locked_system_route && (
                  <button
                    type="button"
                    onClick={async () => {
                      await unpublishCmsPage(activePage.id);
                      onNotify('info', 'Page unpublished.');
                      await openEditor(activePage.id);
                    }}
                    className="rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-medium text-[#344252] hover:bg-[#F3F6F8]"
                  >
                    Unpublish
                  </button>
                )}
                {!activePage.is_locked_system_route && (
                  <button
                    type="button"
                    onClick={async () => {
                      await archiveCmsPage(activePage.id);
                      onNotify('info', 'Page archived.');
                      await openEditor(activePage.id);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-medium text-[#344252] hover:bg-[#F3F6F8]"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Archive
                  </button>
                )}
                {activePage.render_mode !== 'prerender_static' && activePage.is_locked_system_route && (
                  <button
                    type="button"
                    onClick={() => setConfirmModeSwitch('prerender_static')}
                    className="rounded-md border border-[#B6E0D6] bg-[#EBF7F4] px-3 py-1.5 text-xs font-semibold text-[#0F5E4F]"
                  >
                    Roll Back to Protected Static HTML
                  </button>
                )}
                {canDelete && !activePage.is_locked_system_route && (
                  <button
                    type="button"
                    onClick={() => setConfirmTrash(activePage)}
                    className="ml-auto inline-flex items-center gap-1 rounded-md border border-[#F2C6C2] px-3 py-1.5 text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Move to Trash
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <RevisionDrawer
          open={revisionsOpen}
          pageId={activePage.id}
          currentTitle={titleDraft}
          currentBlockCount={blocksDraft.length}
          canRestore={canPublish}
          onClose={() => setRevisionsOpen(false)}
          onRestored={() => void openEditor(activePage.id)}
          onNotify={onNotify}
          onAuthFailure={onAuthFailure}
        />

        <MediaPickerModal
          open={pickerCb !== null}
          canManage={canManageMedia}
          onClose={() => setPickerCb(null)}
          onSelect={(item) => {
            pickerCb?.(item.storage_path, item.alt_text, item.id);
            setPickerCb(null);
          }}
          onNotify={onNotify}
          onAuthFailure={onAuthFailure}
        />

        <ConfirmDialog
          open={confirmModeSwitch !== null}
          title="Change Serving Mode?"
          description={
            confirmModeSwitch === 'seo_overlay_static'
              ? 'This enables SEO Overlay mode so your saved SEO Title, Meta Description, Canonical, Robots, and Open Graph tags are injected into the original HTML <head> while keeping the full body layout unchanged.'
              : confirmModeSwitch === 'prerender_static'
                ? 'Roll back this page to its exact untouched prerendered static HTML file.'
                : 'Change rendering mode for this page?'
          }
          confirmLabel="Confirm Switch"
          busy={busyAction}
          onConfirm={() => void handleSwitchMode()}
          onCancel={() => setConfirmModeSwitch(null)}
        />

        <ConfirmDialog
          open={confirmTrash !== null}
          title="Move Page to Trash?"
          description="Trashed pages immediately return HTTP 404 on the public website and can be restored later."
          confirmLabel="Move to Trash"
          danger
          busy={busyAction}
          onConfirm={() => void handleTrash()}
          onCancel={() => setConfirmTrash(null)}
        />
      </div>
    );
  }

  /* ---------------- List View ---------------- */
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">Pages</h1>
          <p className="mt-1 text-sm text-[#506072]">
            {total} total page{total === 1 ? '' : 's'}. Existing 45 public pages remain protected until you choose SEO Overlay or create new block pages.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957]"
          >
            <FilePlus2 className="h-4 w-4" />
            Add New Page
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DCE3EA] bg-white p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6C7A89]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, slug, or path…"
            className="w-full rounded-md border border-[#DCE3EA] py-1.5 pl-9 pr-3 text-sm focus:border-[#16A58A] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as CmsPageStatus | 'all')}
          className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1.5 text-sm"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
          <option value="unpublished">Unpublished</option>
          <option value="archived">Archived</option>
          <option value="trashed">Trash</option>
        </select>
        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as CmsRenderMode | 'all')}
          className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1.5 text-sm"
          aria-label="Filter by render mode"
        >
          <option value="all">All render modes</option>
          <option value="prerender_static">Protected Static</option>
          <option value="seo_overlay_static">SEO Overlay Static</option>
          <option value="cms_blocks">Block Editor</option>
        </select>
        <button
          type="button"
          onClick={() => void loadList()}
          className="rounded-md border border-[#DCE3EA] p-1.5 text-[#506072] hover:bg-[#F3F6F8]"
          aria-label="Refresh pages"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Pages Table */}
      <div className="overflow-x-auto rounded-xl border border-[#DCE3EA] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#DCE3EA] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#506072]">
            <tr>
              <th className="px-4 py-3">Page</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F6]">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-[#6C7A89]">
                  Loading pages…
                </td>
              </tr>
            ) : pages.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-[#6C7A89]">
                  No pages match these filters.
                </td>
              </tr>
            ) : (
              pages.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => void openEditor(p.id)}
                      className="text-left font-semibold text-[#10243A] hover:text-[#0F7E69]"
                    >
                      {p.title}
                    </button>
                    <p className="font-mono text-xs text-[#6C7A89]">{p.path}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[p.status]}`}>
                      {p.status === 'published' && <CheckCircle2 className="h-3 w-3" />}
                      {p.status === 'trashed' && <AlertTriangle className="h-3 w-3" />}
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#344252]">
                    {MODE_LABELS[p.render_mode]}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6C7A89]">
                    {p.updated_at.slice(0, 10)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void openEditor(p.id)}
                        className="rounded border border-[#DCE3EA] px-2.5 py-1 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8]"
                      >
                        {p.render_mode === 'cms_blocks' ? 'Edit' : 'SEO'}
                      </button>
                      {canManage && !p.is_locked_system_route && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await duplicateCmsPage(p.id);
                              onNotify('success', 'Page duplicated as draft.');
                              await loadList();
                            } catch (err) {
                              if (!onAuthFailure(err)) {
                                onNotify('error', err instanceof Error ? err.message : 'Duplicate failed.');
                              }
                            }
                          }}
                          className="rounded border border-[#DCE3EA] p-1 text-[#506072] hover:bg-[#F3F6F8]"
                          title="Duplicate"
                          aria-label="Duplicate page"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {p.status === 'trashed' && canPublish && (
                        <button
                          type="button"
                          onClick={async () => {
                            await restoreCmsPage(p.id);
                            onNotify('success', 'Page restored from trash.');
                            await loadList();
                          }}
                          className="rounded border border-[#B6E0D6] px-2 py-1 text-xs font-medium text-[#0F5E4F] hover:bg-[#EBF7F4]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create New Page Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243A]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create new page"
        >
          <form
            onSubmit={(e) => void handleCreate(e)}
            className="w-full max-w-md rounded-xl border border-[#DCE3EA] bg-white p-6 shadow-2xl space-y-4"
          >
            <h2 className="text-lg font-bold text-[#10243A]">Create New CMS Page</h2>
            <div>
              <label className="block text-xs font-semibold text-[#10243A]">Page Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  if (!newSlug) setNewSlug(slugify(e.target.value));
                }}
                placeholder="e.g. Cruise Port Transfers"
                className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm focus:border-[#16A58A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#10243A]">URL Slug</label>
              <div className="mt-1 flex items-center rounded-md border border-[#DCE3EA] bg-[#F8FAFC]">
                <span className="px-2.5 text-xs text-[#6C7A89]">/</span>
                <input
                  type="text"
                  value={newSlug}
                  onChange={(e) => setNewSlug(slugify(e.target.value))}
                  placeholder="cruise-port-transfers"
                  className="w-full rounded-r-md bg-white px-2 py-2 text-sm font-mono focus:outline-none"
                />
              </div>
            </div>
            <p className="text-xs text-[#6C7A89]">
              New pages start as drafts in Block Editor mode so you can build and preview before publishing.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-md border border-[#DCE3EA] px-4 py-2 text-sm font-medium text-[#344252]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
              >
                {creating ? 'Creating…' : 'Create Draft'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

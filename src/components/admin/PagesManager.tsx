import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FilePlus2,
  History,
  Image as ImageIcon,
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
  checkPageSlug,
  createCmsPage,
  createPreviewToken,
  duplicateCmsPage,
  fetchCmsPage,
  fetchCmsPages,
  fetchPatterns,
  fetchStaticManifestPage,
  importStaticContent,
  importStaticPageDraft,
  publishCmsPage,
  restoreCmsPage,
  saveStaticPageDraft,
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
  const isAdminRole = user.roles.includes('super_admin') || user.roles.includes('admin');

  // List view state
  const [pages, setPages] = useState<CmsPageSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [dbCount, setDbCount] = useState(0);
  const [manifestUnimportedCount, setManifestUnimportedCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(50);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CmsPageStatus | 'all'>('all');
  const [modeFilter, setModeFilter] = useState<CmsRenderMode | 'all'>('all');

  // Create modal
  const [createOpen, setCreateOpen] = useState(openCreateOnMount);
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newSlugEdited, setNewSlugEdited] = useState(false);
  const [newSlugStatus, setNewSlugStatus] = useState<{ checking: boolean; available: boolean; message?: string } | null>(null);
  const [creating, setCreating] = useState(false);

  // Active page editor
  const [activePage, setActivePage] = useState<CmsPageDetail | null>(null);
  const [editorTab, setEditorTab] = useState<'content' | 'seo' | 'settings'>('content');
  const [patterns, setPatterns] = useState<CmsPattern[]>([]);
  const [titleDraft, setTitleDraft] = useState('');
  const [h1Draft, setH1Draft] = useState('');
  const [slugDraft, setSlugDraft] = useState('');
  const [slugCheck, setSlugCheck] = useState<{ checking: boolean; available: boolean; message?: string } | null>(null);
  const [excerptDraft, setExcerptDraft] = useState('');
  const [featuredMediaIdDraft, setFeaturedMediaIdDraft] = useState<number | null>(null);
  const [featuredMediaUrlDraft, setFeaturedMediaUrlDraft] = useState<string | null>(null);
  const [blocksDraft, setBlocksDraft] = useState<CmsBlock[]>([]);
  const [seoDraft, setSeoDraft] = useState<CmsSeoMeta>(EMPTY_SEO);
  const [changeNote, setChangeNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [importingContent, setImportingContent] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [revisionsOpen, setRevisionsOpen] = useState(false);

  // Media picker callback holder
  const [pickerCb, setPickerCb] = useState<((src: string, alt: string, mediaId: number) => void) | null>(null);

  // Confirmation dialogs
  const [confirmTrash, setConfirmTrash] = useState<CmsPageSummary | null>(null);
  const [confirmModeSwitch, setConfirmModeSwitch] = useState<CmsRenderMode | null>(null);
  const [confirmPublishContentLive, setConfirmPublishContentLive] = useState(false);
  const [confirmReloadStatic, setConfirmReloadStatic] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  useEffect(() => {
    if (openCreateOnMount) {
      setCreateOpen(true);
      onCreateConsumed?.();
    }
  }, [openCreateOnMount, onCreateConsumed]);

  // Debounced slug check for Create modal
  useEffect(() => {
    if (!createOpen) {
      setNewSlugStatus(null);
      return;
    }
    const candidate = slugify(newSlug || newTitle);
    if (!candidate) {
      setNewSlugStatus(null);
      return;
    }
    setNewSlugStatus({ checking: true, available: true });
    const timer = window.setTimeout(() => {
      checkPageSlug(candidate)
        .then((res) => {
          setNewSlugStatus({
            checking: false,
            available: res.available,
            message: res.available
              ? `URL /${res.normalized} is available.`
              : `URL /${res.normalized} is already in use.`,
          });
        })
        .catch(() => setNewSlugStatus(null));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [createOpen, newSlug, newTitle]);

  // Debounced slug check for Editor (non-locked routes only)
  useEffect(() => {
    if (!activePage || activePage.is_locked_system_route) {
      setSlugCheck(null);
      return;
    }
    const candidate = slugify(slugDraft);
    if (!candidate || candidate === activePage.slug) {
      setSlugCheck(null);
      return;
    }
    setSlugCheck({ checking: true, available: true });
    const timer = window.setTimeout(() => {
      checkPageSlug(candidate, activePage.id)
        .then((res) => {
          setSlugCheck({
            checking: false,
            available: res.available,
            message: res.available
              ? `URL /${res.normalized} is available.`
              : `URL /${res.normalized} is already used by another page.`,
          });
        })
        .catch(() => setSlugCheck(null));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [activePage, slugDraft]);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchCmsPages({
        search: search || undefined,
        status: statusFilter,
        render_mode: modeFilter,
        page: currentPage,
        per_page: perPage,
      });
      setPages(Array.isArray(res.pages) ? res.pages : []);
      setTotal(res.total ?? 0);
      setDbCount(res.db_count ?? 0);
      setManifestUnimportedCount(res.manifest_unimported_count ?? 0);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load pages.');
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, modeFilter, currentPage, perPage, onAuthFailure, onNotify]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  useEffect(() => {
    onBreadcrumbChange?.(activePage ? activePage.title : undefined);
  }, [activePage, onBreadcrumbChange]);

  const applyPageToEditor = (p: CmsPageDetail) => {
    setActivePage(p);
    setTitleDraft(p.title);
    setH1Draft(p.h1);
    setSlugDraft(p.slug);
    setExcerptDraft(p.excerpt ?? '');
    setFeaturedMediaIdDraft(p.featured_media_id ?? null);
    setFeaturedMediaUrlDraft(p.featured_media_url ?? null);
    const draftBlocks = p.draft_blocks_json ?? (p as unknown as { draft_blocks?: CmsBlock[] | null }).draft_blocks;
    const liveBlocks = p.blocks_json ?? (p as unknown as { blocks?: CmsBlock[] }).blocks;
    setBlocksDraft(
      Array.isArray(draftBlocks) && draftBlocks.length > 0
        ? draftBlocks
        : Array.isArray(liveBlocks)
          ? liveBlocks
          : []
    );
    setSeoDraft({ ...EMPTY_SEO, ...p.seo });
  };

  const openEditor = async (pageRef: { id: number; path: string; is_manifest_only?: boolean }) => {
    setLoading(true);
    try {
      const pagePromise =
        pageRef.id > 0 && !pageRef.is_manifest_only
          ? fetchCmsPage(pageRef.id)
          : fetchStaticManifestPage(pageRef.path);
      const [pageRes, patRes] = await Promise.all([
        pagePromise,
        fetchPatterns().catch(() => ({ patterns: [] })),
      ]);
      const p = pageRes.page;
      applyPageToEditor(p);
      setPatterns(patRes.patterns);
      setChangeNote('');
      setPreviewUrl(null);
      setSlugCheck(null);
      setEditorTab('content');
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
    if (!slug) {
      onNotify('error', 'Enter a valid URL slug.');
      return;
    }
    if (newSlugStatus && !newSlugStatus.checking && !newSlugStatus.available) {
      onNotify('error', 'That URL slug is already in use. Choose a unique slug.');
      return;
    }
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
      setNewSlugEdited(false);
      onNotify('success', 'New draft page created.');
      await loadList();
      await openEditor({ id: res.id, path: res.path });
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not create page.');
      }
    } finally {
      setCreating(false);
    }
  };

  const handleImportStatic = async (overwriteDraft = false) => {
    if (!activePage || !canManage) return;
    setImportingContent(true);
    try {
      const isManifestOnly = activePage.id === 0 || Boolean(activePage.is_manifest_only);
      const res = isManifestOnly
        ? await importStaticPageDraft(activePage.path, overwriteDraft)
        : await importStaticContent(activePage.id, overwriteDraft);
      applyPageToEditor(res.page);
      setConfirmReloadStatic(false);
      setEditorTab('content');
      onNotify(
        'success',
        `Loaded ${res.extracted.block_count} content block(s) into a safe draft. Your live page is unchanged until you publish content live.`
      );
      await loadList();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not load existing page content.');
      }
      setConfirmReloadStatic(false);
    } finally {
      setImportingContent(false);
    }
  };

  const handleSave = async (asDraft: boolean): Promise<CmsPageDetail | null> => {
    if (!activePage) return null;
    const normalizedSlug = slugify(slugDraft);
    if (!activePage.is_locked_system_route && normalizedSlug !== activePage.slug) {
      if (!normalizedSlug) {
        onNotify('error', 'URL slug cannot be empty.');
        return null;
      }
      if (slugCheck && !slugCheck.checking && !slugCheck.available) {
        onNotify('error', 'URL slug is already used by another page.');
        return null;
      }
    }

    setSaving(true);
    try {
      const isManifestOnly = activePage.id === 0 || Boolean(activePage.is_manifest_only);
      const hasContentBlocksToSave =
        activePage.render_mode === 'cms_blocks' || blocksDraft.length > 0;
      let latestPage: CmsPageDetail | undefined;

      if (isManifestOnly) {
        const res = await saveStaticPageDraft({
          path: activePage.path,
          ...(canManage
            ? {
                title: titleDraft,
                h1: h1Draft,
                excerpt: excerptDraft,
                featured_media_id: featuredMediaIdDraft,
                ...(blocksDraft.length > 0 ? { blocks_json: blocksDraft } : {}),
              }
            : {}),
          ...(canEditSeo ? { seo: seoDraft } : {}),
          change_note: changeNote || undefined,
        });
        latestPage = res.page;
        applyPageToEditor(res.page);
        setChangeNote('');
        onNotify('success', 'Draft and SEO settings saved. Your live page remains unchanged.');
        await loadList();
        return res.page;
      }

      if (canManage) {
        const res = await updateCmsPage(activePage.id, {
          title: titleDraft,
          h1: h1Draft,
          excerpt: excerptDraft,
          featured_media_id: featuredMediaIdDraft,
          ...(!activePage.is_locked_system_route && normalizedSlug && normalizedSlug !== activePage.slug
            ? { slug: normalizedSlug }
            : {}),
          ...(hasContentBlocksToSave ? { blocks_json: blocksDraft, save_as_draft: asDraft } : {}),
          lock_version: activePage.lock_version,
          change_note: changeNote || undefined,
        });
        latestPage = res.page;
        if (res.warnings && res.warnings.length > 0) {
          onNotify('warning', `Saved with note: ${res.warnings[0]}`);
        }
      }

      if (canEditSeo) {
        const seoRes = await updateCmsPageSeo(activePage.id, seoDraft);
        if (seoRes.page) {
          latestPage = seoRes.page;
        }
      }

      let resolvedPage: CmsPageDetail = activePage;
      if (latestPage) {
        applyPageToEditor(latestPage);
        resolvedPage = latestPage;
      } else {
        resolvedPage = {
          ...activePage,
          title: titleDraft,
          h1: h1Draft,
          excerpt: excerptDraft,
          featured_media_id: featuredMediaIdDraft,
          featured_media_url: featuredMediaUrlDraft,
        };
        setActivePage(resolvedPage);
      }

      setChangeNote('');
      onNotify('success', asDraft ? 'Draft and SEO settings saved.' : 'Changes saved.');
      await loadList();
      return resolvedPage;
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Save failed.');
      }
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (options: {
    publish_mode?: 'keep' | 'seo_overlay' | 'cms_blocks';
    confirm_content_live?: boolean;
  } = {}) => {
    if (!activePage || !canPublish) return;
    setBusyAction(true);
    try {
      const savedPage = await handleSave(false);
      if (!savedPage || savedPage.id <= 0) return;

      const res = await publishCmsPage(savedPage.id, {
        change_note: changeNote || (options.confirm_content_live ? 'Published edited content live' : 'Published via CMS'),
        publish_mode: options.publish_mode ?? 'keep',
        confirm_content_live: options.confirm_content_live ?? false,
      });
      setConfirmPublishContentLive(false);
      if (res.page) {
        applyPageToEditor(res.page);
      } else {
        await openEditor({ id: savedPage.id, path: savedPage.path });
      }
      onNotify(
        'success',
        options.confirm_content_live
          ? 'Edited content and SEO published live.'
          : options.publish_mode === 'seo_overlay'
            ? 'SEO metadata published live with original page layout preserved.'
            : 'Page published.'
      );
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
    if (activePage.id === 0 || activePage.is_manifest_only) {
      setPreviewUrl(activePage.path);
      onNotify(
        'info',
        'Showing the current live public page. Load existing content or save a draft to generate a private draft preview link.'
      );
      return;
    }
    try {
      const target =
        blocksDraft.length > 0
          ? 'cms_blocks'
          : activePage.render_mode === 'seo_overlay_static'
            ? 'seo_overlay_static'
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
      let targetPageId = activePage.id;
      let targetPagePath = activePage.path;
      if (targetPageId === 0 || activePage.is_manifest_only) {
        const saved = await handleSave(true);
        if (!saved || saved.id <= 0) {
          setConfirmModeSwitch(null);
          return;
        }
        targetPageId = saved.id;
        targetPagePath = saved.path;
      }
      const res = await switchCmsPageMode(targetPageId, confirmModeSwitch, true);
      onNotify('success', `Render mode updated to ${MODE_LABELS[confirmModeSwitch]}.`);
      setConfirmModeSwitch(null);
      if (res.page) {
        applyPageToEditor(res.page);
      } else {
        await openEditor({ id: targetPageId, path: targetPagePath });
      }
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

  const handleUnpublish = async (pageId: number) => {
    setBusyAction(true);
    try {
      const res = await unpublishCmsPage(pageId);
      onNotify('info', 'Page unpublished. All content and SEO metadata were preserved.');
      if (activePage?.id === pageId) {
        if (res.page) applyPageToEditor(res.page);
        else await openEditor({ id: pageId, path: activePage.path });
      }
      await loadList();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not unpublish page.');
      }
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
    const isManifestOnly = activePage.id === 0 || Boolean(activePage.is_manifest_only);
    const isProtectedStatic = activePage.render_mode !== 'cms_blocks';
    const hasLoadedBlocks = blocksDraft.length > 0;
    const canUnpublishThis =
      !isManifestOnly &&
      activePage.status === 'published' &&
      (!activePage.is_locked_system_route || isAdminRole);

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
                <h1 className="truncate text-lg font-bold text-[#10243A]">{titleDraft || activePage.title}</h1>
                <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold capitalize ${STATUS_BADGE[activePage.status]}`}>
                  {activePage.status}
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-[#F3F6F8] px-2 py-0.5 text-[11px] font-semibold text-[#344252]">
                  {isProtectedStatic && <ShieldCheck className="h-3 w-3 text-[#0F7E69]" />}
                  {MODE_LABELS[activePage.render_mode]}
                </span>
                {activePage.has_draft && (
                  <span className="rounded border border-[#F5D08A] bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#854D0E]">
                    Unpublished draft
                  </span>
                )}
              </div>
              <p className="truncate font-mono text-xs text-[#6C7A89]">{activePage.path}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isManifestOnly && (
              <button
                type="button"
                onClick={() => setRevisionsOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-medium text-[#344252] hover:bg-[#F3F6F8]"
              >
                <History className="h-3.5 w-3.5" />
                Revisions
              </button>
            )}
            <button
              type="button"
              onClick={() => void handlePreview()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-medium text-[#344252] hover:bg-[#F3F6F8]"
            >
              <Eye className="h-3.5 w-3.5" />
              {isManifestOnly ? 'View Live' : 'Preview'}
            </button>
            {(canManage || canEditSeo) && (
              <button
                type="button"
                onClick={() => void handleSave(true)}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#10243A] px-3 py-1.5 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8] disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving…' : 'Save Draft'}
              </button>
            )}
            {canPublish && isProtectedStatic && hasLoadedBlocks && (
              <button
                type="button"
                onClick={() => void handlePublish({ publish_mode: 'seo_overlay' })}
                disabled={busyAction || saving}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#0F7E69] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F7E69] hover:bg-[#EBF7F4] disabled:opacity-50"
              >
                Publish SEO Only
              </button>
            )}
            {canPublish && (
              <button
                type="button"
                onClick={() => {
                  if (isProtectedStatic && hasLoadedBlocks) {
                    setConfirmPublishContentLive(true);
                  } else if (activePage.render_mode === 'prerender_static') {
                    void handlePublish({ publish_mode: 'seo_overlay' });
                  } else {
                    void handlePublish();
                  }
                }}
                disabled={busyAction || saving}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {isProtectedStatic && hasLoadedBlocks
                  ? 'Publish Content Live'
                  : 'Publish'}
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

        {/* Protection Banner for Existing Static Pages */}
        {isProtectedStatic && (
          <div className="flex flex-col gap-3 rounded-xl border border-[#B6E0D6] bg-[#EBF7F4] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-sm text-[#0F5E4F]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">
                  {hasLoadedBlocks
                    ? 'Draft Content Loaded — Live Page Still Protected'
                    : `Existing Public Page Layout Protected (${MODE_LABELS[activePage.render_mode]})`}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed">
                  {hasLoadedBlocks
                    ? 'Your edits are saved safely in draft mode. Click Preview to review, Publish SEO Only to keep the original layout, or Publish Content Live to replace the live body with your edited blocks.'
                    : 'Your original live HTML stays untouched until you explicitly publish edited content. Click "Load Existing Page Content" to pull the current text, headings, lists, links, images, and FAQs into the editor as a safe draft.'}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {canManage && !hasLoadedBlocks && (
                <button
                  type="button"
                  disabled={importingContent}
                  onClick={() => void handleImportStatic(false)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  {importingContent ? 'Loading…' : 'Load Existing Page Content'}
                </button>
              )}
              {canManage && hasLoadedBlocks && (
                <button
                  type="button"
                  disabled={importingContent}
                  onClick={() => setConfirmReloadStatic(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#0F7E69] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F7E69] hover:bg-[#EBF7F4]"
                >
                  Reload from Original HTML
                </button>
              )}
              {canPublish && activePage.render_mode === 'prerender_static' && !hasLoadedBlocks && (
                <button
                  type="button"
                  onClick={() => setConfirmModeSwitch('seo_overlay_static')}
                  className="rounded-md border border-[#0F7E69] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F7E69] hover:bg-[#EBF7F4]"
                >
                  Enable SEO Overlay Only
                </button>
              )}
            </div>
          </div>
        )}

        {/* Editor Tabs */}
        <div className="flex border-b border-[#DCE3EA] gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setEditorTab('content')}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold ${
              editorTab === 'content' ? 'border-[#0F7E69] text-[#10243A]' : 'border-transparent text-[#6C7A89]'
            }`}
          >
            Content Editor
          </button>
          <button
            type="button"
            onClick={() => setEditorTab('seo')}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold ${
              editorTab === 'seo' ? 'border-[#0F7E69] text-[#10243A]' : 'border-transparent text-[#6C7A89]'
            }`}
          >
            SEO &amp; Social
          </button>
          <button
            type="button"
            onClick={() => setEditorTab('settings')}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold ${
              editorTab === 'settings' ? 'border-[#0F7E69] text-[#10243A]' : 'border-transparent text-[#6C7A89]'
            }`}
          >
            Page Settings
          </button>
        </div>

        {editorTab === 'content' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#10243A]">Page Title</label>
                  <input
                    type="text"
                    value={titleDraft}
                    disabled={!canManage}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-base font-semibold text-[#10243A] disabled:bg-[#F3F6F8]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#10243A]">Primary H1 Heading</label>
                  <input
                    type="text"
                    value={h1Draft}
                    disabled={!canManage}
                    onChange={(e) => setH1Draft(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#10243A]">Short Summary / Excerpt</label>
                <textarea
                  rows={2}
                  value={excerptDraft}
                  disabled={!canManage}
                  onChange={(e) => setExcerptDraft(e.target.value)}
                  placeholder="Brief page summary used internally and as fallback snippet…"
                  className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
                />
              </div>

              {/* Featured Image Picker */}
              <div>
                <label className="block text-xs font-semibold text-[#10243A]">Featured Image</label>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  {featuredMediaUrlDraft ? (
                    <img
                      src={featuredMediaUrlDraft}
                      alt={titleDraft || 'Featured image'}
                      className="h-20 w-32 rounded-md border border-[#DCE3EA] object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-32 items-center justify-center rounded-md border border-dashed border-[#C7D3DF] bg-[#F8FAFC] text-[11px] text-[#6C7A89]">
                      No image
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {canManage && (
                      <button
                        type="button"
                        onClick={() =>
                          setPickerCb(() => (src: string, _alt: string, mediaId: number) => {
                            setFeaturedMediaIdDraft(mediaId);
                            setFeaturedMediaUrlDraft(src);
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8]"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        {featuredMediaUrlDraft ? 'Change Featured Image' : 'Choose Featured Image'}
                      </button>
                    )}
                    {canManage && featuredMediaIdDraft !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          setFeaturedMediaIdDraft(null);
                          setFeaturedMediaUrlDraft(null);
                        }}
                        className="rounded-md border border-[#F2C6C2] px-3 py-1.5 text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2]"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {isProtectedStatic && !hasLoadedBlocks ? (
              <div className="rounded-xl border border-dashed border-[#9DB1C6] bg-white p-8 text-center space-y-3">
                <p className="text-base font-semibold text-[#10243A]">
                  Load this page&apos;s existing content to edit sections
                </p>
                <p className="mx-auto max-w-xl text-xs leading-relaxed text-[#506072]">
                  We&apos;ll extract the existing headings (H2–H4), paragraphs, inline links, bullet lists,
                  images with alt text, tables, FAQs, and buttons into a private draft. The live page on
                  staging will not change until you click <strong>Publish Content Live</strong>.
                </p>
                {canManage && (
                  <button
                    type="button"
                    disabled={importingContent}
                    onClick={() => void handleImportStatic(false)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    {importingContent ? 'Loading Existing Content…' : 'Load Existing Page Content into Editor'}
                  </button>
                )}
              </div>
            ) : (
              <BlockEditor
                blocks={blocksDraft}
                patterns={patterns}
                canEdit={canManage}
                onChange={setBlocksDraft}
                onPickImage={(cb) => setPickerCb(() => cb)}
              />
            )}
          </div>
        )}

        {editorTab === 'seo' && (
          <SeoPanel
            seo={seoDraft}
            pageTitle={titleDraft}
            pagePath={activePage.path}
            slug={slugDraft}
            isLockedRoute={activePage.is_locked_system_route}
            featuredImageUrl={featuredMediaUrlDraft}
            h1={h1Draft}
            blocks={blocksDraft}
            isStaticPage={isProtectedStatic && !hasLoadedBlocks}
            canEdit={canEditSeo}
            slugAvailability={slugCheck}
            onSlugChange={(val) => setSlugDraft(slugify(val))}
            onChange={setSeoDraft}
            onOpenMediaPicker={() =>
              setPickerCb(() => (src: string, alt: string, mediaId: number) => {
                setSeoDraft((prev) => ({
                  ...prev,
                  og_image_url: src,
                  og_image_alt: prev.og_image_alt || alt,
                  og_image_id: mediaId,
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
                  className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#10243A]">
                  URL Slug {activePage.is_locked_system_route ? '(Read-Only for Protected System Routes)' : ''}
                </label>
                <div className="mt-1 flex items-center rounded-md border border-[#DCE3EA] bg-[#F8FAFC]">
                  <span className="px-2.5 text-xs text-[#6C7A89]">/</span>
                  <input
                    type="text"
                    value={activePage.is_locked_system_route ? activePage.path.replace(/^\/|\/$/g, '') : slugDraft}
                    disabled={!canManage || activePage.is_locked_system_route}
                    onChange={(e) => setSlugDraft(slugify(e.target.value))}
                    className="w-full rounded-r-md bg-white px-2.5 py-2 text-sm font-mono text-[#10243A] focus:outline-none disabled:bg-[#F3F6F8] disabled:text-[#506072]"
                  />
                </div>
                {slugCheck && !activePage.is_locked_system_route && (
                  <p className={`mt-1 text-[11px] font-medium ${slugCheck.checking ? 'text-[#6C7A89]' : slugCheck.available ? 'text-[#0F5E4F]' : 'text-[#B42318]'}`}>
                    {slugCheck.checking ? 'Checking URL availability…' : slugCheck.message}
                  </p>
                )}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#10243A]">Internal Excerpt / Notes</label>
              <textarea
                rows={2}
                value={excerptDraft}
                disabled={!canManage}
                onChange={(e) => setExcerptDraft(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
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
                className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm disabled:bg-[#F3F6F8]"
              />
            </div>

            {canPublish && (
              <div className="flex flex-wrap items-center gap-2 border-t border-[#E7EDF2] pt-4">
                {canUnpublishThis && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void handleUnpublish(activePage.id)}
                    className="rounded-md border border-[#F5D08A] bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#854D0E] hover:bg-[#FEF3C7] disabled:opacity-50"
                  >
                    Unpublish (Keep Content)
                  </button>
                )}
                {!activePage.is_locked_system_route && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await archiveCmsPage(activePage.id);
                      onNotify('info', 'Page archived.');
                      if (res.page) applyPageToEditor(res.page);
                      else await openEditor({ id: activePage.id, path: activePage.path });
                      await loadList();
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

        {!isManifestOnly && (
          <RevisionDrawer
            open={revisionsOpen}
            pageId={activePage.id}
            currentTitle={titleDraft}
            currentBlockCount={blocksDraft.length}
            canRestore={canPublish}
            onClose={() => setRevisionsOpen(false)}
            onRestored={() => void openEditor({ id: activePage.id, path: activePage.path })}
            onNotify={onNotify}
            onAuthFailure={onAuthFailure}
          />
        )}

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
          open={confirmPublishContentLive}
          title="Publish Edited Content Live?"
          description="This will switch this page to CMS Block mode so your edited headings, paragraphs, images, links, FAQs, and SEO settings appear on the public site. You can roll back to the original static HTML anytime from Page Settings."
          confirmLabel="Publish Content Live"
          busy={busyAction || saving}
          onConfirm={() => void handlePublish({ publish_mode: 'cms_blocks', confirm_content_live: true })}
          onCancel={() => setConfirmPublishContentLive(false)}
        />

        <ConfirmDialog
          open={confirmReloadStatic}
          title="Reload Draft from Original HTML?"
          description="This replaces your current draft blocks with a fresh import from the prerendered HTML file. The live website will not change until you publish."
          confirmLabel="Reload Draft"
          danger
          busy={importingContent}
          onConfirm={() => void handleImportStatic(true)}
          onCancel={() => setConfirmReloadStatic(false)}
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
  const totalPagesCount = Math.max(1, Math.ceil(total / perPage));
  const rangeStart = total === 0 ? 0 : (currentPage - 1) * perPage + 1;
  const rangeEnd = Math.min(total, currentPage * perPage);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">Pages</h1>
          <p className="mt-1 text-sm text-[#506072]">
            {total} total page{total === 1 ? '' : 's'}
            {manifestUnimportedCount > 0
              ? ` · ${manifestUnimportedCount} live static page${manifestUnimportedCount === 1 ? '' : 's'} ready to import into drafts`
              : dbCount > 0
                ? ` · All ${dbCount} database record${dbCount === 1 ? '' : 's'} synced`
                : ''}
            . Existing public pages remain protected until you explicitly publish edited content.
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
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by title, slug, or path…"
            className="w-full rounded-md border border-[#DCE3EA] py-1.5 pl-9 pr-3 text-sm focus:border-[#16A58A] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as CmsPageStatus | 'all');
            setCurrentPage(1);
          }}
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
          onChange={(e) => {
            setModeFilter(e.target.value as CmsRenderMode | 'all');
            setCurrentPage(1);
          }}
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
              <th className="px-4 py-3">SEO Title</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F6]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-[#6C7A89]">
                  Loading pages…
                </td>
              </tr>
            ) : pages.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-[#6C7A89]">
                  No pages match these filters.
                </td>
              </tr>
            ) : (
              pages.map((p) => {
                const isRowManifestOnly = p.id === 0 || Boolean(p.is_manifest_only);
                return (
                <tr key={`${p.id || 'm'}:${p.path}`} className="hover:bg-[#FAFBFD]">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => void openEditor({ id: p.id, path: p.path, is_manifest_only: isRowManifestOnly })}
                      className="text-left font-semibold text-[#10243A] hover:text-[#0F7E69]"
                    >
                      {p.title}
                    </button>
                    <p className="font-mono text-xs text-[#6C7A89]">{p.path}</p>
                  </td>
                  <td className="max-w-[240px] px-4 py-3 text-xs text-[#344252]">
                    <span className="line-clamp-2">{p.seo_title || <span className="italic text-[#98A2B3]">Not set</span>}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[p.status]}`}>
                      {p.status === 'published' && <CheckCircle2 className="h-3 w-3" />}
                      {p.status === 'trashed' && <AlertTriangle className="h-3 w-3" />}
                      {p.status}
                    </span>
                    {p.has_draft && (
                      <p className="mt-1 text-[10px] font-semibold text-[#854D0E]">Draft edits</p>
                    )}
                    {isRowManifestOnly && (
                      <p className="mt-1 text-[10px] font-medium text-[#506072]">Static · Ready to import</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#344252]">
                    {MODE_LABELS[p.render_mode]}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6C7A89] whitespace-nowrap">
                    {p.updated_at ? p.updated_at.slice(0, 10) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void openEditor({ id: p.id, path: p.path, is_manifest_only: isRowManifestOnly })}
                        className="rounded border border-[#DCE3EA] px-2.5 py-1 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8]"
                      >
                        Edit
                      </button>
                      {!isRowManifestOnly && canPublish && p.status === 'published' && (!p.is_locked_system_route || isAdminRole) && (
                        <button
                          type="button"
                          onClick={() => void handleUnpublish(p.id)}
                          className="rounded border border-[#F5D08A] bg-[#FFFBEB] px-2 py-1 text-xs font-medium text-[#854D0E] hover:bg-[#FEF3C7]"
                          title="Unpublish without deleting content"
                        >
                          Unpublish
                        </button>
                      )}
                      {!isRowManifestOnly && canManage && !p.is_locked_system_route && (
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
                      {!isRowManifestOnly && p.status === 'trashed' && canPublish && (
                        <button
                          type="button"
                          onClick={async () => {
                            await restoreCmsPage(p.id);
                            onNotify('success', 'Page restored from trash.');
                            await loadList();
                          }}
                          className="rounded border border-[#B6E0D6] px-2 py-1 text-xs font-medium text-[#0F5E4F] hover:bg-[#EBF7F4]"
                          title="Restore from trash"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE3EA] bg-white px-4 py-2.5 text-xs text-[#506072]">
          <span>
            Showing <strong className="text-[#10243A]">{rangeStart}–{rangeEnd}</strong> of{' '}
            <strong className="text-[#10243A]">{total}</strong> page{total === 1 ? '' : 's'}
          </span>
          <div className="flex items-center gap-2">
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="Pages per screen"
              className="rounded border border-[#DCE3EA] bg-white px-2 py-1 text-xs text-[#344252]"
            >
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
              <option value={100}>100 / page</option>
            </select>
            <button
              type="button"
              disabled={currentPage <= 1 || loading}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              className="rounded border border-[#DCE3EA] px-2.5 py-1 font-medium text-[#10243A] hover:bg-[#F3F6F8] disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-1 font-medium text-[#10243A]">
              Page {currentPage} of {totalPagesCount}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPagesCount || loading}
              onClick={() => setCurrentPage((prev) => Math.min(totalPagesCount, prev + 1))}
              className="rounded border border-[#DCE3EA] px-2.5 py-1 font-medium text-[#10243A] hover:bg-[#F3F6F8] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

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
                  if (!newSlugEdited) setNewSlug(slugify(e.target.value));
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
                  onChange={(e) => {
                    setNewSlugEdited(true);
                    setNewSlug(slugify(e.target.value));
                  }}
                  placeholder="cruise-port-transfers"
                  className="w-full rounded-r-md bg-white px-2 py-2 text-sm font-mono focus:outline-none"
                />
              </div>
              {newSlugStatus && (
                <p className={`mt-1 text-[11px] font-medium ${newSlugStatus.checking ? 'text-[#6C7A89]' : newSlugStatus.available ? 'text-[#0F5E4F]' : 'text-[#B42318]'}`}>
                  {newSlugStatus.checking ? 'Checking URL availability…' : newSlugStatus.message}
                </p>
              )}
            </div>
            <p className="text-xs text-[#6C7A89]">
              New pages start as drafts in Block Editor mode so you can build and preview before publishing.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCreateOpen(false);
                  setNewSlugEdited(false);
                }}
                className="rounded-md border border-[#DCE3EA] px-4 py-2 text-sm font-medium text-[#344252]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating || Boolean(newSlugStatus && !newSlugStatus.checking && !newSlugStatus.available)}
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

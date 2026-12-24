/**
 * GO CAB UK — Authenticated CMS REST API Client (Phases 5C–5F)
 *
 * Uses the exact same in-memory CSRF token and session cookie as `bookingService.ts`.
 * Never uses mock data or localStorage persistence for server records.
 */

import { ApiError, getCsrfToken } from './bookingService';
import type {
  BackupStatusResponse,
  CmsBlock,
  CmsDashboardData,
  CmsPageDetail,
  CmsPageStatus,
  CmsPageSummary,
  CmsPattern,
  CmsRedirect,
  CmsRenderMode,
  CmsRevision,
  CmsSeoMeta,
  FleetCategoryRecord,
  MediaCapabilities,
  MediaItem,
  MediaUsageRef,
  MenuItem,
  MenuLocation,
  RoleDefinition,
  SeoAuditRow,
  SiteSettingEntry,
  StaffUserRecord,
} from '../types/cms';

const API_BASE = '/api/v1';

interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    fields?: Record<string, string>;
  };
}

async function cmsRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: unknown;
    formData?: FormData;
  } = {}
): Promise<T> {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = { Accept: 'application/json' };
  const isWrite = method !== 'GET';

  if (isWrite) {
    const csrf = getCsrfToken();
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
  }
  if (options.body !== undefined && !options.formData) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: options.formData
        ? options.formData
        : options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the CMS API. Please check your connection or server status.',
      0,
      'network_error'
    );
  }

  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload || !payload.ok) {
    const err = payload?.error;
    throw new ApiError(
      err?.message || `CMS request failed (HTTP ${response.status}).`,
      response.status,
      err?.code || `http_${response.status}`,
      err?.fields ?? {}
    );
  }

  return payload.data as T;
}

/* ---------------- Dashboard ---------------- */

export async function fetchCmsDashboard(): Promise<CmsDashboardData> {
  return cmsRequest<CmsDashboardData>('/admin/cms/dashboard');
}

/* ---------------- Pages ---------------- */

export interface PageListFilters {
  search?: string;
  status?: CmsPageStatus | 'all' | '';
  render_mode?: CmsRenderMode | 'all' | '';
  page?: number;
  per_page?: number;
}

export async function fetchCmsPages(filters: PageListFilters = {}): Promise<{
  pages: CmsPageSummary[];
  total: number;
  page: number;
  per_page: number;
  db_count?: number;
  manifest_unimported_count?: number;
}> {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.render_mode && filters.render_mode !== 'all') params.set('render_mode', filters.render_mode);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.per_page) params.set('per_page', String(filters.per_page));
  const qs = params.toString();
  return cmsRequest(`/admin/cms/pages${qs ? `?${qs}` : ''}`);
}

export async function fetchStaticManifestPage(path: string): Promise<{ page: CmsPageDetail }> {
  const params = new URLSearchParams({ path });
  return cmsRequest(`/admin/cms/static-page?${params.toString()}`);
}

export async function fetchCmsPage(id: number): Promise<{ page: CmsPageDetail }> {
  return cmsRequest(`/admin/cms/pages/${id}`);
}

export async function createCmsPage(input: {
  title: string;
  slug: string;
  path?: string;
  h1?: string;
  excerpt?: string;
  parent_id?: number | null;
  template?: string;
  featured_media_id?: number | null;
  blocks_json?: CmsBlock[];
  publish_at?: string | null;
}): Promise<{ id: number; path: string; status: CmsPageStatus; page?: CmsPageDetail; warnings?: string[]; message?: string }> {
  return cmsRequest('/admin/cms/pages', { method: 'POST', body: input });
}

export async function updateCmsPage(
  id: number,
  input: {
    title?: string;
    slug?: string;
    path?: string;
    h1?: string;
    excerpt?: string;
    parent_id?: number | null;
    featured_media_id?: number | null;
    blocks_json?: CmsBlock[];
    save_as_draft?: boolean;
    lock_version?: number;
    change_note?: string;
    publish_at?: string | null;
  }
): Promise<{ id: number; lock_version: number; draft_saved?: boolean; page?: CmsPageDetail; warnings?: string[]; message?: string }> {
  return cmsRequest(`/admin/cms/pages/${id}`, { method: 'PATCH', body: input });
}

export async function updateCmsPageSeo(
  id: number,
  seo: Partial<CmsSeoMeta> & { enable_seo_overlay?: boolean }
): Promise<{ id?: number; page?: CmsPageDetail; message?: string }> {
  return cmsRequest(`/admin/cms/pages/${id}/seo`, { method: 'PUT', body: seo });
}

export async function publishCmsPage(
  id: number,
  payload: {
    publish_at?: string | null;
    change_note?: string;
    publish_mode?: 'keep' | 'seo_overlay' | 'cms_blocks';
    confirm_content_live?: boolean;
  } = {}
): Promise<{ id: number; status: CmsPageStatus; page?: CmsPageDetail; message?: string }> {
  return cmsRequest(`/admin/cms/pages/${id}/publish`, { method: 'POST', body: payload });
}

export async function importStaticContent(
  id: number,
  overwrite_draft = false
): Promise<{
  page: CmsPageDetail;
  extracted: {
    h1: string;
    block_count: number;
    image_count: number;
    faq_count: number;
  };
}> {
  return cmsRequest(`/admin/cms/pages/${id}/import-static-content`, {
    method: 'POST',
    body: { overwrite_draft },
  });
}

export async function importStaticPageDraft(
  path: string,
  overwrite_draft = false
): Promise<{
  page: CmsPageDetail;
  created_record?: boolean;
  extracted: {
    h1: string;
    block_count: number;
    image_count: number;
    faq_count: number;
  };
}> {
  return cmsRequest('/admin/cms/static-page/import-draft', {
    method: 'POST',
    body: { path, overwrite_draft },
  });
}

export async function saveStaticPageDraft(input: {
  path: string;
  title?: string;
  h1?: string;
  excerpt?: string;
  featured_media_id?: number | null;
  blocks_json?: CmsBlock[];
  seo?: Partial<CmsSeoMeta>;
  change_note?: string;
}): Promise<{
  id: number;
  lock_version: number;
  draft_saved: boolean;
  page: CmsPageDetail;
}> {
  return cmsRequest('/admin/cms/static-page/save-draft', {
    method: 'POST',
    body: input,
  });
}

export async function unpublishCmsPage(id: number): Promise<{ id?: number; status?: CmsPageStatus; page?: CmsPageDetail }> {
  return cmsRequest(`/admin/cms/pages/${id}/unpublish`, { method: 'POST', body: {} });
}

export async function archiveCmsPage(id: number): Promise<{ id?: number; status?: CmsPageStatus; page?: CmsPageDetail }> {
  return cmsRequest(`/admin/cms/pages/${id}/archive`, { method: 'POST', body: {} });
}

export async function trashCmsPage(id: number): Promise<{ id?: number; status?: CmsPageStatus; page?: CmsPageDetail }> {
  return cmsRequest(`/admin/cms/pages/${id}/trash`, { method: 'POST', body: {} });
}

export async function restoreCmsPage(id: number): Promise<{ id?: number; status?: CmsPageStatus; page?: CmsPageDetail }> {
  return cmsRequest(`/admin/cms/pages/${id}/restore`, { method: 'POST', body: {} });
}

export async function duplicateCmsPage(id: number): Promise<{ id: number; path: string; title: string; page?: CmsPageDetail }> {
  return cmsRequest(`/admin/cms/pages/${id}/duplicate`, { method: 'POST', body: {} });
}

export async function switchCmsPageMode(
  id: number,
  render_mode: CmsRenderMode,
  confirm_override = false
): Promise<{ id: number; render_mode: CmsRenderMode; page?: CmsPageDetail; message?: string }> {
  return cmsRequest(`/admin/cms/pages/${id}/switch-mode`, {
    method: 'POST',
    body: { render_mode, confirm_override },
  });
}

export async function createPreviewToken(
  id: number,
  options: { ttl_seconds?: number; render_target?: 'default' | 'cms_blocks' | 'seo_overlay_static'; label?: string } = {}
): Promise<{ id: number; token_id?: number; preview_url: string; expires_at: string; render_target?: string }> {
  return cmsRequest(`/admin/cms/pages/${id}/preview-token`, { method: 'POST', body: options });
}

export async function revokePreviewToken(pageId: number, tokenId: number): Promise<{ ok?: boolean; revoked?: boolean }> {
  return cmsRequest(`/admin/cms/pages/${pageId}/preview-token/${tokenId}`, { method: 'DELETE' });
}

export async function fetchPageRevisions(id: number): Promise<{ revisions: CmsRevision[] }> {
  return cmsRequest(`/admin/cms/pages/${id}/revisions`);
}

export async function restorePageRevision(pageId: number, revId: number): Promise<{ page?: CmsPageDetail; message?: string }> {
  return cmsRequest(`/admin/cms/pages/${pageId}/revisions/${revId}/restore`, { method: 'POST', body: {} });
}

export async function checkPageSlug(
  slug: string,
  excludeId?: number
): Promise<{ available: boolean; normalized: string; path?: string; slug?: string; redirect_conflict?: boolean }> {
  const params = new URLSearchParams({ slug });
  if (excludeId) params.set('exclude_id', String(excludeId));
  return cmsRequest(`/admin/cms/check-slug?${params.toString()}`);
}

export interface SeoAuditIssueItem {
  path: string;
  severity: string;
  issue: string;
}

export interface SeoAuditResponse {
  pages?: SeoAuditRow[];
  total_pages?: number;
  noindex_count?: number;
  issue_count?: number;
  issues?: SeoAuditIssueItem[];
}

export async function fetchSeoAudit(): Promise<SeoAuditResponse> {
  return cmsRequest('/admin/cms/seo-audit');
}

/* ---------------- Reusable Patterns ---------------- */

export async function fetchPatterns(): Promise<{ patterns: CmsPattern[] }> {
  return cmsRequest('/admin/cms/patterns');
}

export async function createPattern(input: {
  name: string;
  slug?: string;
  category?: string;
  description?: string;
  blocks_json: CmsBlock[];
  is_synced?: boolean;
}): Promise<{ id: number; message?: string }> {
  return cmsRequest('/admin/cms/patterns', { method: 'POST', body: input });
}

export async function updatePattern(
  id: number,
  input: Partial<{ name: string; category: string; description: string; blocks_json: CmsBlock[]; is_synced: boolean; status: 'active' | 'archived' }>
): Promise<{ id: number; message?: string }> {
  return cmsRequest(`/admin/cms/patterns/${id}`, { method: 'PATCH', body: input });
}

export async function duplicatePattern(id: number): Promise<{ id: number }> {
  return cmsRequest(`/admin/cms/patterns/${id}/duplicate`, { method: 'POST', body: {} });
}

export async function deletePattern(id: number): Promise<{ id: number }> {
  return cmsRequest(`/admin/cms/patterns/${id}`, { method: 'DELETE' });
}

/* ---------------- Media Library ---------------- */

export async function fetchMediaItems(params: {
  search?: string;
  folder?: string;
  mime?: string;
  usage?: 'used' | 'unused' | '';
  page?: number;
  per_page?: number;
} = {}): Promise<{
  items: MediaItem[];
  folders: string[];
  pagination: { page: number; per_page: number; total: number; total_pages: number };
  capabilities: MediaCapabilities;
}> {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.folder && params.folder !== 'all') qs.set('folder', params.folder);
  if (params.mime && params.mime !== 'all') qs.set('mime', params.mime);
  if (params.usage) qs.set('usage', params.usage);
  if (params.page) qs.set('page', String(params.page));
  if (params.per_page) qs.set('per_page', String(params.per_page));
  return cmsRequest(`/admin/media${qs.toString() ? `?${qs.toString()}` : ''}`);
}

export async function fetchMediaDetail(id: number): Promise<{ item: MediaItem; usage: MediaUsageRef[] }> {
  return cmsRequest(`/admin/media/${id}`);
}

export async function uploadMediaFile(
  file: File,
  metadata: { alt_text?: string; title?: string; caption?: string; description?: string; credit?: string; folder?: string } = {}
): Promise<{ item: MediaItem; capabilities: MediaCapabilities; message?: string }> {
  const fd = new FormData();
  fd.append('file', file);
  if (metadata.alt_text !== undefined) fd.append('alt_text', metadata.alt_text);
  if (metadata.title !== undefined) fd.append('title', metadata.title);
  if (metadata.caption !== undefined) fd.append('caption', metadata.caption);
  if (metadata.description !== undefined) fd.append('description', metadata.description);
  if (metadata.credit !== undefined) fd.append('credit', metadata.credit);
  if (metadata.folder !== undefined) fd.append('folder', metadata.folder);
  return cmsRequest('/admin/media', { method: 'POST', formData: fd });
}

export async function updateMediaMetadata(
  id: number,
  input: Partial<{ alt_text: string; title: string; caption: string; description: string; credit: string; folder: string }>
): Promise<{ id: number; message?: string }> {
  return cmsRequest(`/admin/media/${id}`, { method: 'PATCH', body: input });
}

export async function replaceMediaFile(id: number, file: File): Promise<{ id: number; storage_path: string; message?: string }> {
  const fd = new FormData();
  fd.append('file', file);
  return cmsRequest(`/admin/media/${id}/replace`, { method: 'POST', formData: fd });
}

export async function deleteMediaItem(id: number): Promise<{ id: number; message?: string }> {
  return cmsRequest(`/admin/media/${id}`, { method: 'DELETE' });
}

/* ---------------- Redirects, Sitemap & Robots ---------------- */

export async function fetchRedirects(): Promise<{ redirects: CmsRedirect[] }> {
  return cmsRequest('/admin/redirects');
}

export async function createRedirect(input: {
  source_path: string;
  target_url: string;
  status_code: 301 | 302;
  is_active?: boolean;
  note?: string;
}): Promise<{ id: number; message?: string }> {
  return cmsRequest('/admin/redirects', { method: 'POST', body: input });
}

export async function updateRedirect(
  id: number,
  input: Partial<{ source_path: string; target_url: string; status_code: 301 | 302; is_active: boolean; note: string }>
): Promise<{ id: number; message?: string }> {
  return cmsRequest(`/admin/redirects/${id}`, { method: 'PATCH', body: input });
}

export async function deleteRedirect(id: number): Promise<{ id: number }> {
  return cmsRequest(`/admin/redirects/${id}`, { method: 'DELETE' });
}

export async function previewSitemap(): Promise<{ url_count?: number; count?: number; xml: string }> {
  return cmsRequest('/admin/seo/sitemap-preview');
}

export async function rebuildSitemap(): Promise<{ url_count?: number; count?: number; path: string; message?: string }> {
  return cmsRequest('/admin/seo/sitemap-rebuild', { method: 'POST', body: {} });
}

export async function fetchRobotsTxt(): Promise<{ content: string; writable?: boolean }> {
  return cmsRequest('/admin/seo/robots');
}

export async function updateRobotsTxt(content: string, confirm_block_all = false): Promise<{ message?: string }> {
  return cmsRequest('/admin/seo/robots', { method: 'PUT', body: { content, confirm_block_all } });
}

/* ---------------- Menus ---------------- */

export async function fetchMenus(): Promise<{
  locations: MenuLocation[];
  menus: Record<MenuLocation, Array<Omit<MenuItem, 'client_key' | 'parent_key'>>>;
}> {
  return cmsRequest('/admin/menus');
}

export async function saveMenuLocation(
  location: MenuLocation,
  items: MenuItem[]
): Promise<{ location: MenuLocation; message?: string }> {
  return cmsRequest(`/admin/menus/${location}`, { method: 'PUT', body: { items } });
}

/* ---------------- Fleet Categories ---------------- */

export async function fetchFleetCategories(): Promise<{ categories: FleetCategoryRecord[] }> {
  return cmsRequest('/admin/fleet-categories');
}

export async function updateFleetCategory(
  id: number,
  input: Partial<Omit<FleetCategoryRecord, 'id' | 'slug' | 'image_path' | 'image_alt' | 'image_webp_path'>>
): Promise<{ id: number; message?: string }> {
  return cmsRequest(`/admin/fleet-categories/${id}`, { method: 'PATCH', body: input });
}

/* ---------------- Settings ---------------- */

export async function fetchSiteSettings(): Promise<{ settings: Record<string, SiteSettingEntry> }> {
  return cmsRequest('/admin/settings');
}

export async function updateSiteSetting(
  key: string,
  value: Record<string, unknown>
): Promise<{ key: string; value: Record<string, unknown>; message?: string }> {
  return cmsRequest(`/admin/settings/${key}`, { method: 'PATCH', body: { value } });
}

/* ---------------- Users & Roles ---------------- */

export async function fetchStaffUsers(): Promise<{ users: StaffUserRecord[]; roles: RoleDefinition[] }> {
  return cmsRequest('/admin/users');
}

export async function createStaffUser(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  roles: string[];
}): Promise<{ id: number; message?: string }> {
  return cmsRequest('/admin/users', { method: 'POST', body: input });
}

export async function updateStaffUser(
  id: number,
  input: Partial<{ name: string; phone: string; is_active: boolean }>
): Promise<{ id: number; message?: string }> {
  return cmsRequest(`/admin/users/${id}`, { method: 'PATCH', body: input });
}

export async function updateStaffUserRoles(
  id: number,
  roles: string[]
): Promise<{ id: number; roles: string[]; message?: string }> {
  return cmsRequest(`/admin/users/${id}/roles`, { method: 'POST', body: { roles } });
}

export async function issuePasswordResetToken(
  id: number
): Promise<{ id: number; reset_token: string; note: string }> {
  return cmsRequest(`/admin/users/${id}/reset-password`, { method: 'POST', body: {} });
}

/* ---------------- Backups & Cache ---------------- */

export async function fetchBackupStatus(): Promise<BackupStatusResponse> {
  return cmsRequest('/admin/backups');
}

export async function runBackupSnapshot(): Promise<{ file_name: string; file_size: number; checksum_sha256: string; message?: string }> {
  return cmsRequest('/admin/backups/run', { method: 'POST', body: {} });
}

export async function clearCmsCache(): Promise<{ files_removed: number; cache_enabled: boolean; message?: string }> {
  return cmsRequest('/admin/cache/clear', { method: 'POST', body: {} });
}

/**
 * GO CAB UK — Complete CMS TypeScript Types (Phases 5C–5F)
 */

export type CmsPageStatus =
  | 'draft'
  | 'scheduled'
  | 'published'
  | 'unpublished'
  | 'archived'
  | 'trashed';

export type CmsRenderMode = 'prerender_static' | 'seo_overlay_static' | 'cms_blocks';

export type CmsContentCoverage = 'none' | 'meta_only' | 'partial_blocks' | 'full_blocks';

export type AdminSectionId =
  | 'dashboard'
  | 'pages'
  | 'patterns'
  | 'media'
  | 'menus'
  | 'fleet'
  | 'redirects'
  | 'seo'
  | 'bookings'
  | 'contacts'
  | 'users'
  | 'settings';

/* ---------------- 19 Block Schema Types ---------------- */

export type InlineRunMark = 'bold' | 'italic' | 'code';

export interface InlineRun {
  type: 'text' | 'link' | 'line_break';
  text?: string;
  href?: string;
  new_tab?: boolean;
  marks?: InlineRunMark[];
}

export interface ParagraphBlock {
  id: string;
  type: 'paragraph';
  text: string;
  runs?: InlineRun[];
  align?: 'left' | 'center' | 'right';
}

export interface HeadingBlock {
  id: string;
  type: 'heading';
  level: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
  anchor?: string;
}

export interface ImageBlock {
  id: string;
  type: 'image';
  media_id?: number | null;
  src: string;
  alt: string;
  caption?: string;
  align?: 'left' | 'center' | 'full';
}

export interface GalleryItem {
  media_id?: number | null;
  src: string;
  alt: string;
  caption?: string;
}

export interface GalleryBlock {
  id: string;
  type: 'gallery';
  layout: 'grid' | 'bento';
  columns: 2 | 3 | 4;
  items: GalleryItem[];
}

export interface ButtonBlock {
  id: string;
  type: 'button';
  label: string;
  href: string;
  variant: 'primary' | 'secondary' | 'navy';
  new_tab?: boolean;
  align?: 'left' | 'center' | 'right';
}

export interface ListBlock {
  id: string;
  type: 'list';
  ordered: boolean;
  items: string[];
}

export interface QuoteBlock {
  id: string;
  type: 'quote';
  text: string;
  citation?: string;
}

export interface SeparatorBlock {
  id: string;
  type: 'separator';
  style?: 'solid' | 'dashed';
}

export interface SpacerBlock {
  id: string;
  type: 'spacer';
  height: 'sm' | 'md' | 'lg' | 'xl';
}

export interface ColumnSlot {
  id: string;
  blocks: CmsBlock[];
}

export interface ColumnsBlock {
  id: string;
  type: 'columns';
  layout: '50-50' | '33-33-33' | '66-33' | '33-66';
  columns: ColumnSlot[];
}

export interface TableBlock {
  id: string;
  type: 'table';
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqBlock {
  id: string;
  type: 'faq';
  heading?: string;
  items: FaqItem[];
}

export interface CtaBlock {
  id: string;
  type: 'cta';
  heading: string;
  body: string;
  button_label: string;
  button_href: string;
  secondary_label?: string;
  secondary_href?: string;
  tone: 'navy' | 'light' | 'teal_tint';
}

export interface NoticeBlock {
  id: string;
  type: 'notice';
  variant: 'info' | 'success' | 'warning';
  title?: string;
  text: string;
}

export interface CustomHtmlBlock {
  id: string;
  type: 'custom_html';
  html: string;
}

export interface PatternRefBlock {
  id: string;
  type: 'pattern_ref';
  pattern_id: number;
  pattern_name?: string;
}

export interface InternalLinkBlock {
  id: string;
  type: 'internal_link';
  label: string;
  href: string;
  description?: string;
}

export interface SystemEmbedBlock {
  id: string;
  type: 'system_embed';
  embed_key: 'booking_form' | 'contact_form' | 'fleet_grid' | 'airport_region_filter';
  heading?: string;
}

export type CmsBlock =
  | ParagraphBlock
  | HeadingBlock
  | ImageBlock
  | GalleryBlock
  | ButtonBlock
  | ListBlock
  | QuoteBlock
  | SeparatorBlock
  | SpacerBlock
  | ColumnsBlock
  | TableBlock
  | FaqBlock
  | CtaBlock
  | NoticeBlock
  | CustomHtmlBlock
  | PatternRefBlock
  | InternalLinkBlock
  | SystemEmbedBlock;

export type CmsBlockType = CmsBlock['type'];

/* ---------------- Pages, SEO & Revisions ---------------- */

export interface CmsSeoMeta {
  seo_title: string;
  meta_description: string;
  focus_keyphrase: string;
  secondary_keyphrases: string[];
  canonical_url: string;
  robots_index: 'index' | 'noindex';
  robots_follow: 'follow' | 'nofollow';
  og_title: string;
  og_description: string;
  og_image_url: string;
  og_image_id?: number | null;
  og_image_media_id?: number | null;
  og_image_alt: string;
  schema_json?: Record<string, unknown> | null;
  breadcrumb_label: string;
  sitemap_include: boolean;
  sitemap_changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never' | '';
  sitemap_priority: number | null;
}

export interface CmsPageSummary {
  id: number;
  title: string;
  slug: string;
  path: string;
  h1: string;
  excerpt: string;
  page_type: string;
  template: string;
  render_mode: CmsRenderMode;
  content_coverage: CmsContentCoverage;
  content_verified_at: string | null;
  status: CmsPageStatus;
  publish_at: string | null;
  published_at: string | null;
  deleted_at: string | null;
  parent_id: number | null;
  is_locked_system_route: boolean;
  is_homepage: boolean;
  is_manifest_only?: boolean;
  lock_version: number;
  has_draft: boolean;
  seo_title: string | null;
  meta_description: string | null;
  focus_keyphrase: string | null;
  robots_index: string | null;
  updated_at: string;
  created_at: string;
}

export interface CmsPageDetail extends CmsPageSummary {
  blocks_json: CmsBlock[];
  draft_blocks_json: CmsBlock[] | null;
  draft_updated_at: string | null;
  featured_media_id: number | null;
  featured_media_url?: string | null;
  last_edited_note: string | null;
  source_component: string | null;
  seo: CmsSeoMeta;
  preview_tokens?: Array<{
    id: number;
    render_target: string;
    label: string | null;
    expires_at: string;
    created_at: string;
  }>;
}

export interface CmsRevision {
  id: number;
  page_id: number;
  version_number: number;
  title: string;
  h1: string;
  blocks_json?: CmsBlock[];
  block_count?: number;
  seo_snapshot_json?: Record<string, unknown> | null;
  change_note: string | null;
  created_by_name: string | null;
  author_name?: string | null;
  created_at: string;
}

/* ---------------- Dashboard ---------------- */

export interface CmsDashboardData {
  pages: {
    total: number;
    published: number;
    drafts: number;
    scheduled: number;
    trashed: number;
    prerender_static: number;
    seo_overlay_static: number;
    cms_blocks: number;
  };
  media_total: number;
  patterns_total: number;
  redirects_active: number;
  bookings_new: number;
  contacts_new: number;
  recent_pages: Array<{
    id: number;
    title: string;
    path: string;
    status: CmsPageStatus;
    render_mode: CmsRenderMode;
    updated_at: string;
  }>;
  recent_bookings: Array<{
    id: number;
    reference: string;
    customer_name_snapshot: string;
    pickup_location: string;
    destination: string;
    status: string;
    created_at: string;
  }>;
  recent_contacts: Array<{
    id: number;
    reference: string;
    name: string;
    enquiry_type: string;
    status: string;
    created_at: string;
  }>;
  health?: {
    cache_enabled?: boolean;
    sitemap_auto_rebuild?: boolean;
    mail_enabled?: boolean;
  };
}

/* ---------------- Media ---------------- */

export interface MediaCapabilities {
  gd: boolean;
  imagick: boolean;
  webp: boolean;
  avif: boolean;
  uploads_writable: boolean;
}

export interface MediaItem {
  id: number;
  filename: string;
  storage_path: string;
  webp_path: string | null;
  thumbnail_path: string;
  responsive_variants: Record<string, unknown> | null;
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  alt_text: string;
  title: string;
  caption: string;
  description: string;
  credit: string;
  folder: string;
  is_bundled_static: boolean;
  usage_count: number;
  published_usage_count: number;
  uploaded_by_name: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface MediaUsageRef {
  entity_type: string;
  entity_id: number;
  field_context: string;
  is_published_ref: number;
  page_title: string | null;
  page_path: string | null;
  page_status: string | null;
}

/* ---------------- Patterns ---------------- */

export interface CmsPattern {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  blocks_json: CmsBlock[];
  is_synced: boolean;
  status: 'active' | 'archived';
  updated_at: string;
}

/* ---------------- Redirects & SEO ---------------- */

export interface CmsRedirect {
  id: number;
  source_path: string;
  target_url: string;
  status_code: 301 | 302;
  is_active: boolean;
  hit_count: number;
  note: string;
  updated_at: string;
}

export interface SeoAuditRow {
  id: number;
  title: string;
  path: string;
  status: CmsPageStatus;
  render_mode: CmsRenderMode;
  seo_title: string;
  meta_description: string;
  focus_keyphrase: string;
  canonical_url: string;
  robots_index: string;
  has_og_image: boolean;
  issues: string[];
}

/* ---------------- Menus ---------------- */

export type MenuLocation = 'header' | 'footer_nav' | 'footer_airports' | 'footer_legal';

export interface MenuItem {
  id?: number;
  client_key: string;
  parent_key: string | null;
  location: MenuLocation;
  label: string;
  url: string;
  page_id: number | null;
  parent_id?: number | null;
  sort_order: number;
  is_active: boolean;
  open_new_tab: boolean;
}

/* ---------------- Fleet Categories ---------------- */

export interface FleetCategoryRecord {
  id: number;
  slug: string;
  name: string;
  max_passengers: number;
  max_suitcases: number;
  max_hand_luggage: number;
  ideal_for: string;
  description: string;
  example_models: string;
  image_media_id: number | null;
  image_path: string | null;
  image_alt: string | null;
  image_webp_path: string | null;
  sort_order: number;
  is_active: boolean;
}

/* ---------------- Settings ---------------- */

export interface SiteSettingEntry {
  key: string;
  value: Record<string, unknown>;
  is_public: boolean;
  updated_at: string | null;
}

/* ---------------- Users & Roles ---------------- */

export interface StaffUserRecord {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  is_active: boolean;
  roles: string[];
  last_login_at: string | null;
  created_at: string;
}

export interface RoleDefinition {
  id: number;
  slug: string;
  name: string;
  description: string;
  permissions: string[];
}

/* ---------------- Backups ---------------- */

export interface BackupLogEntry {
  id: number;
  backup_type: 'manual' | 'scheduled';
  file_name: string;
  file_size: number | null;
  checksum_sha256: string | null;
  status: 'completed' | 'failed';
  error_message: string | null;
  created_by_name: string;
  created_at: string;
}

export interface BackupStatusResponse {
  capabilities: {
    backup_dir_exists: boolean;
    backup_dir_writable: boolean;
    php_pdo_export_available: boolean;
    cache_enabled: boolean;
  };
  note: string;
  logs: BackupLogEntry[];
}

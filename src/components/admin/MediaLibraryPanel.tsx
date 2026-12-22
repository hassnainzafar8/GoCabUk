import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Grid,
  Image as ImageIcon,
  List,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  deleteMediaItem,
  fetchMediaDetail,
  fetchMediaItems,
  replaceMediaFile,
  updateMediaMetadata,
  uploadMediaFile,
} from '../../services/cmsService';
import type { MediaCapabilities, MediaItem, MediaUsageRef } from '../../types/cms';
import { ConfirmDialog } from './ConfirmDialog';

interface MediaLibraryPanelProps {
  canManage: boolean;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
  /** When provided, displays a "Select Image" button for picker modal reuse. */
  onSelect?: (item: MediaItem) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaLibraryPanel({
  canManage,
  onNotify,
  onAuthFailure,
  onSelect,
}: MediaLibraryPanelProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [folders, setFolders] = useState<string[]>([]);
  const [caps, setCaps] = useState<MediaCapabilities | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('all');
  const [usageFilter, setUsageFilter] = useState<'' | 'used' | 'unused'>('');
  const [uploadFolder, setUploadFolder] = useState('general');
  const [uploading, setUploading] = useState(false);

  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [usageRefs, setUsageRefs] = useState<MediaUsageRef[]>([]);
  const [metaDraft, setMetaDraft] = useState({
    alt_text: '',
    title: '',
    caption: '',
    description: '',
    credit: '',
    folder: 'general',
  });
  const [savingMeta, setSavingMeta] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchMediaItems({
        search: search || undefined,
        folder,
        usage: usageFilter,
        per_page: 48,
      });
      setItems(res.items);
      setFolders(res.folders);
      setCaps(res.capabilities);
    } catch (err) {
      if (!onAuthFailure(err)) {
        setError(err instanceof Error ? err.message : 'Unable to load media library.');
      }
    } finally {
      setLoading(false);
    }
  }, [search, folder, usageFilter, onAuthFailure]);

  useEffect(() => {
    void load();
  }, [load]);

  const openDetail = async (item: MediaItem) => {
    setSelected(item);
    setMetaDraft({
      alt_text: item.alt_text,
      title: item.title,
      caption: item.caption,
      description: item.description,
      credit: item.credit,
      folder: item.folder,
    });
    try {
      const detail = await fetchMediaDetail(item.id);
      setSelected(detail.item);
      setUsageRefs(detail.usage);
    } catch (err) {
      if (!onAuthFailure(err)) {
        setUsageRefs([]);
      }
    }
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !canManage) return;
    setUploading(true);
    let successCount = 0;
    try {
      for (const file of Array.from(files)) {
        await uploadMediaFile(file, { folder: uploadFolder });
        successCount++;
      }
      onNotify('success', `Uploaded ${successCount} image${successCount === 1 ? '' : 's'}.`);
      await load();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Upload failed.');
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !canManage) return;
    setSavingMeta(true);
    try {
      await updateMediaMetadata(selected.id, metaDraft);
      onNotify('success', 'Image details saved.');
      setSelected({ ...selected, ...metaDraft });
      await load();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not update metadata.');
      }
    } finally {
      setSavingMeta(false);
    }
  };

  const handleReplace = async (files: FileList | null) => {
    if (!selected || !files || !files[0] || !canManage) return;
    setSavingMeta(true);
    try {
      await replaceMediaFile(selected.id, files[0]);
      onNotify('success', 'Image file replaced cleanly.');
      await load();
      const updated = await fetchMediaDetail(selected.id);
      setSelected(updated.item);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Replace failed.');
      }
    } finally {
      setSavingMeta(false);
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setDeleting(true);
    try {
      await deleteMediaItem(selected.id);
      onNotify('success', 'Media item deleted.');
      setConfirmDelete(false);
      setSelected(null);
      await load();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Cannot delete this media item.');
      }
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">Media Library</h1>
          <p className="mt-1 text-sm text-[#506072]">
            Upload JPEG, PNG, or WebP images. SVG, HTML, and executable files are blocked for security.
          </p>
        </div>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value)}
              className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-2 text-xs font-medium text-[#344252]"
              aria-label="Target folder for upload"
            >
              <option value="general">Folder: general</option>
              <option value="airports">Folder: airports</option>
              <option value="fleet">Folder: fleet</option>
              <option value="destinations">Folder: destinations</option>
              <option value="seo">Folder: seo</option>
            </select>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => void handleUploadFiles(e.target.files)}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading…' : 'Upload Images'}
            </button>
          </div>
        )}
      </div>

      {caps && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#DCE3EA] bg-white px-4 py-2.5 text-xs text-[#506072]">
          <span className="font-semibold text-[#10243A]">Server Capabilities:</span>
          <span>GD: {caps.gd ? 'Available' : 'Unavailable'}</span>
          <span>Imagick: {caps.imagick ? 'Available' : 'Unavailable'}</span>
          <span>WebP: {caps.webp ? 'Auto-convert on' : 'Not supported on host'}</span>
          <span>AVIF: {caps.avif ? 'Auto-convert on' : 'Not supported on host'}</span>
          <span>Uploads folder: {caps.uploads_writable ? 'Writable' : 'Read-only / missing'}</span>
        </div>
      )}

      {/* Search & filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DCE3EA] bg-white p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6C7A89]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename, title, alt text…"
            className="w-full rounded-md border border-[#DCE3EA] py-1.5 pl-9 pr-3 text-sm focus:border-[#16A58A] focus:outline-none"
          />
        </div>
        <select
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1.5 text-sm text-[#344252]"
          aria-label="Filter by folder"
        >
          <option value="all">All folders</option>
          {folders.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <select
          value={usageFilter}
          onChange={(e) => setUsageFilter(e.target.value as '' | 'used' | 'unused')}
          className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1.5 text-sm text-[#344252]"
          aria-label="Filter by usage"
        >
          <option value="">All usage</option>
          <option value="used">Used on pages</option>
          <option value="unused">Unused</option>
        </select>
        <div className="flex overflow-hidden rounded-md border border-[#DCE3EA]">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-1.5 ${viewMode === 'grid' ? 'bg-[#10243A] text-white' : 'bg-white text-[#506072]'}`}
            aria-label="Grid view"
          >
            <Grid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-1.5 ${viewMode === 'list' ? 'bg-[#10243A] text-white' : 'bg-white text-[#506072]'}`}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-md border border-[#DCE3EA] p-1.5 text-[#506072] hover:bg-[#F3F6F8]"
          aria-label="Refresh media library"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-[#F2C6C2] bg-[#FEF3F2] px-4 py-3 text-sm text-[#9A281F]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className={selected ? 'xl:col-span-2' : 'xl:col-span-3'}>
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-square animate-pulse rounded-lg border border-[#DCE3EA] bg-white" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#C7D3DF] bg-white p-12 text-center">
              <ImageIcon className="mx-auto h-10 w-10 text-[#9DB1C6]" />
              <p className="mt-3 text-sm font-semibold text-[#10243A]">No images found</p>
              <p className="mt-1 text-xs text-[#6C7A89]">
                Upload your first image or clear the search filters above.
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((item) => {
                const isActive = selected?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void openDetail(item)}
                    className={`group overflow-hidden rounded-lg border bg-white text-left transition ${
                      isActive
                        ? 'border-[#16A58A] ring-2 ring-[#16A58A]/30'
                        : 'border-[#DCE3EA] hover:border-[#16A58A]'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F6F8]">
                      <img
                        src={item.thumbnail_path || item.storage_path}
                        alt={item.alt_text || item.filename}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-xs font-semibold text-[#10243A]">
                        {item.title || item.filename}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6C7A89]">
                        {formatBytes(item.file_size)}
                        {item.usage_count > 0 ? ` · Used (${item.usage_count})` : ' · Unused'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#DCE3EA] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DCE3EA] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#506072]">
                  <tr>
                    <th className="px-4 py-3">File</th>
                    <th className="px-4 py-3">Alt Text</th>
                    <th className="px-4 py-3">Folder</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Usage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => void openDetail(item)}
                      className={`cursor-pointer hover:bg-[#F3F6F8] ${
                        selected?.id === item.id ? 'bg-[#EBF7F4]' : ''
                      }`}
                    >
                      <td className="px-4 py-2.5 font-medium text-[#10243A]">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={item.thumbnail_path || item.storage_path}
                            alt=""
                            className="h-9 w-12 rounded object-cover bg-[#F3F6F8]"
                          />
                          <span className="truncate max-w-[180px]">{item.title || item.filename}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-[#506072]">
                        {item.alt_text || <span className="text-[#B42318]">Missing alt text</span>}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-[#506072]">{item.folder}</td>
                      <td className="px-4 py-2.5 text-xs text-[#506072]">{formatBytes(item.file_size)}</td>
                      <td className="px-4 py-2.5 text-xs text-[#506072]">
                        {item.usage_count > 0 ? `${item.usage_count} ref(s)` : 'Unused'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detail editor panel */}
        {selected && (
          <aside className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E7EDF2] pb-3">
              <h2 className="text-sm font-semibold text-[#10243A]">Image Details</h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded p-1 text-[#6C7A89] hover:bg-[#F3F6F8]"
                aria-label="Close image details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#DCE3EA] bg-[#F3F6F8]">
              <img
                src={selected.storage_path}
                alt={selected.alt_text || selected.filename}
                className="max-h-48 w-full object-contain"
              />
            </div>

            {onSelect && (
              <button
                type="button"
                onClick={() => onSelect(selected)}
                className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957]"
              >
                <Check className="h-4 w-4" />
                Select This Image
              </button>
            )}

            <dl className="grid grid-cols-2 gap-2 text-xs text-[#506072]">
              <div>
                <dt className="font-semibold text-[#10243A]">Type</dt>
                <dd>{selected.mime_type}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#10243A]">Dimensions</dt>
                <dd>
                  {selected.width && selected.height ? `${selected.width} × ${selected.height}px` : '—'}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#10243A]">Size</dt>
                <dd>{formatBytes(selected.file_size)}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#10243A]">WebP</dt>
                <dd>{selected.webp_path ? 'Generated' : 'Original only'}</dd>
              </div>
            </dl>

            <form onSubmit={(e) => void handleSaveMetadata(e)} className="space-y-3 border-t border-[#E7EDF2] pt-3">
              <div>
                <label className="block text-xs font-semibold text-[#10243A]">Alt Text (SEO &amp; Accessibility)</label>
                <input
                  type="text"
                  value={metaDraft.alt_text}
                  onChange={(e) => setMetaDraft((d) => ({ ...d, alt_text: e.target.value }))}
                  disabled={!canManage}
                  className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm disabled:bg-[#F3F6F8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#10243A]">Title</label>
                <input
                  type="text"
                  value={metaDraft.title}
                  onChange={(e) => setMetaDraft((d) => ({ ...d, title: e.target.value }))}
                  disabled={!canManage}
                  className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm disabled:bg-[#F3F6F8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#10243A]">Caption</label>
                <input
                  type="text"
                  value={metaDraft.caption}
                  onChange={(e) => setMetaDraft((d) => ({ ...d, caption: e.target.value }))}
                  disabled={!canManage}
                  className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm disabled:bg-[#F3F6F8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#10243A]">Description</label>
                <textarea
                  rows={2}
                  value={metaDraft.description}
                  onChange={(e) => setMetaDraft((d) => ({ ...d, description: e.target.value }))}
                  disabled={!canManage}
                  className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm disabled:bg-[#F3F6F8]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#10243A]">Credit / Source</label>
                  <input
                    type="text"
                    value={metaDraft.credit}
                    onChange={(e) => setMetaDraft((d) => ({ ...d, credit: e.target.value }))}
                    disabled={!canManage}
                    className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm disabled:bg-[#F3F6F8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#10243A]">Folder</label>
                  <input
                    type="text"
                    value={metaDraft.folder}
                    onChange={(e) => setMetaDraft((d) => ({ ...d, folder: e.target.value }))}
                    disabled={!canManage}
                    className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm disabled:bg-[#F3F6F8]"
                  />
                </div>
              </div>

              {canManage && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={savingMeta}
                    className="rounded-md bg-[#10243A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1A3554] disabled:opacity-50"
                  >
                    {savingMeta ? 'Saving…' : 'Save Details'}
                  </button>
                  {!selected.is_bundled_static && (
                    <>
                      <input
                        ref={replaceInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => void handleReplace(e.target.files)}
                      />
                      <button
                        type="button"
                        onClick={() => replaceInputRef.current?.click()}
                        className="rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-medium text-[#344252] hover:bg-[#F3F6F8]"
                      >
                        Replace File
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="ml-auto inline-flex items-center gap-1 rounded-md border border-[#F2C6C2] px-2.5 py-1.5 text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              )}
            </form>

            {usageRefs.length > 0 && (
              <div className="border-t border-[#E7EDF2] pt-3">
                <p className="text-xs font-semibold text-[#10243A]">
                  Used In ({usageRefs.length})
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-[#506072]">
                  {usageRefs.map((ref, idx) => (
                    <li key={idx}>
                      {ref.page_title || ref.entity_type} ({ref.page_path || `#${ref.entity_id}`})
                      {ref.is_published_ref === 1 ? ' — Published' : ' — Draft'}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Media Item?"
        description={
          selected && selected.published_usage_count > 0
            ? 'This image is currently referenced by published content and the server will block deletion until references are removed.'
            : 'This permanently deletes the uploaded image and its generated variants from server storage.'
        }
        confirmLabel="Delete Image"
        danger
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}

interface MediaPickerModalProps {
  open: boolean;
  canManage: boolean;
  onSelect: (item: MediaItem) => void;
  onClose: () => void;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
}

export function MediaPickerModal({
  open,
  canManage,
  onSelect,
  onClose,
  onNotify,
  onAuthFailure,
}: MediaPickerModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243A]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Choose image from Media Library"
    >
      <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-[#DCE3EA] bg-[#F3F6F8] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DCE3EA] bg-white px-5 py-3">
          <h2 className="text-base font-semibold text-[#10243A]">Choose Image</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#506072] hover:bg-[#F3F6F8]"
            aria-label="Close media picker"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <MediaLibraryPanel
            canManage={canManage}
            onNotify={onNotify}
            onAuthFailure={onAuthFailure}
            onSelect={(item) => {
              onSelect(item);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
}

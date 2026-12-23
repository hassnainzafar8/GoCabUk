import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  GripVertical,
  Image as ImageIcon,
  Link2,
  Monitor,
  Plus,
  Redo2,
  Search,
  Smartphone,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import type { CmsBlock, CmsPattern, InlineRun } from '../../types/cms';
import {
  BLOCK_CATALOG,
  type BlockCatalogItem,
  cloneBlockWithNewId,
  createDefaultBlock,
} from './blockFactories';

interface BlockEditorProps {
  blocks: CmsBlock[];
  patterns: CmsPattern[];
  canEdit: boolean;
  onChange: (nextBlocks: CmsBlock[]) => void;
  onPickImage: (callback: (src: string, alt: string, mediaId: number) => void) => void;
}

export function BlockEditor({
  blocks,
  patterns,
  canEdit,
  onChange,
  onPickImage,
}: BlockEditorProps) {
  const [past, setPast] = useState<CmsBlock[][]>([]);
  const [future, setFuture] = useState<CmsBlock[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(blocks[0]?.id ?? null);
  const [inserterOpen, setInserterOpen] = useState(false);
  const [inserterQuery, setInserterQuery] = useState('');
  const [previewMode, setPreviewMode] = useState<'edit' | 'desktop' | 'mobile'>('edit');
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const commit = (next: CmsBlock[]) => {
    setPast((prev) => [...prev.slice(-24), blocks]);
    setFuture([]);
    onChange(next);
  };

  const undo = () => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((prev) => prev.slice(0, -1));
    setFuture((prev) => [blocks, ...prev]);
    onChange(previous);
  };

  const redo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setPast((prev) => [...prev, blocks]);
    onChange(next);
  };

  const addBlock = (item: BlockCatalogItem) => {
    const newBlock = createDefaultBlock(item);
    commit([...blocks, newBlock]);
    setSelectedId(newBlock.id);
    setInserterOpen(false);
    setInserterQuery('');
  };

  const updateBlock = (id: string, nextBlock: CmsBlock) => {
    commit(blocks.map((b) => (b.id === id ? nextBlock : b)));
  };

  const removeBlock = (id: string) => {
    const next = blocks.filter((b) => b.id !== id);
    commit(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? null);
  };

  const duplicateBlock = (index: number) => {
    const copy = cloneBlockWithNewId(blocks[index]);
    const next = [...blocks];
    next.splice(index + 1, 0, copy);
    commit(next);
    setSelectedId(copy.id);
  };

  const moveBlock = (from: number, to: number) => {
    if (to < 0 || to >= blocks.length || from === to) return;
    const next = [...blocks];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    commit(next);
  };

  const filteredCatalog = useMemo(() => {
    const q = inserterQuery.trim().toLowerCase();
    if (!q) return BLOCK_CATALOG;
    return BLOCK_CATALOG.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }, [inserterQuery]);

  return (
    <div className="space-y-4">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCE3EA] bg-white px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => setInserterOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0C6957]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Block
              </button>
              <button
                type="button"
                onClick={undo}
                disabled={past.length === 0}
                className="rounded-md border border-[#DCE3EA] p-1.5 text-[#344252] hover:bg-[#F3F6F8] disabled:opacity-40"
                title="Undo"
                aria-label="Undo"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={future.length === 0}
                className="rounded-md border border-[#DCE3EA] p-1.5 text-[#344252] hover:bg-[#F3F6F8] disabled:opacity-40"
                title="Redo"
                aria-label="Redo"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
          <span className="ml-2 text-xs text-[#6C7A89]">
            {blocks.length} block{blocks.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex items-center overflow-hidden rounded-md border border-[#DCE3EA] text-xs font-medium">
          <button
            type="button"
            onClick={() => setPreviewMode('edit')}
            className={`px-2.5 py-1.5 ${previewMode === 'edit' ? 'bg-[#10243A] text-white' : 'bg-white text-[#506072]'}`}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('desktop')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 ${previewMode === 'desktop' ? 'bg-[#10243A] text-white' : 'bg-white text-[#506072]'}`}
          >
            <Monitor className="h-3.5 w-3.5" />
            Desktop
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('mobile')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 ${previewMode === 'mobile' ? 'bg-[#10243A] text-white' : 'bg-white text-[#506072]'}`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
        </div>
      </div>

      {/* Preview Mode */}
      {previewMode !== 'edit' ? (
        <div className="rounded-xl border border-[#DCE3EA] bg-[#E8EEF3] p-4 sm:p-6">
          <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-[#506072]">
            <Eye className="h-3.5 w-3.5" />
            {previewMode === 'mobile' ? 'Mobile Preview (375px)' : 'Desktop Preview'} — Safe React render (save &amp; open Preview Link for exact server HTML)
          </div>
          <div
            className={`mx-auto rounded-xl border border-[#DCE3EA] bg-white p-6 shadow-sm space-y-4 ${
              previewMode === 'mobile' ? 'max-w-[375px]' : 'max-w-4xl'
            }`}
          >
            {blocks.length === 0 ? (
              <p className="text-sm text-[#6C7A89]">No blocks added yet.</p>
            ) : (
              blocks.map((block) => (
                <SafeBlockPreview key={block.id} block={block} patterns={patterns} />
              ))
            )}
          </div>
        </div>
      ) : (
        /* Block Edit Canvas */
        <div className="space-y-3">
          {blocks.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#C7D3DF] bg-white p-10 text-center">
              <p className="text-sm font-semibold text-[#10243A]">Start building your page</p>
              <p className="mt-1 text-xs text-[#6C7A89]">
                Add headings, paragraphs, images, FAQs, tables, or call-to-action sections.
              </p>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setInserterOpen(true)}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C6957]"
                >
                  <Plus className="h-4 w-4" />
                  Insert First Block
                </button>
              )}
            </div>
          )}

          {blocks.map((block, index) => {
            const isSelected = selectedId === block.id;
            const meta = BLOCK_CATALOG.find(
              (c) =>
                c.type === block.type &&
                (block.type !== 'list' || c.orderedList === block.ordered)
            );
            return (
              <div
                key={block.id}
                draggable={canEdit}
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => {
                  if (dragIndex !== null && dragIndex !== index) e.preventDefault();
                }}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== index) moveBlock(dragIndex, index);
                  setDragIndex(null);
                }}
                onClick={() => setSelectedId(block.id)}
                className={`rounded-xl border bg-white transition ${
                  isSelected
                    ? 'border-[#16A58A] ring-2 ring-[#16A58A]/20'
                    : 'border-[#DCE3EA] hover:border-[#9DB1C6]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#EEF2F6] bg-[#F8FAFC] px-3 py-2 rounded-t-xl">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#10243A]">
                    {canEdit && <GripVertical className="h-4 w-4 cursor-grab text-[#9DB1C6]" />}
                    <span>{meta?.label ?? block.type}</span>
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveBlock(index, index - 1);
                        }}
                        disabled={index === 0}
                        className="rounded p-1 text-[#506072] hover:bg-[#E7EDF2] disabled:opacity-30"
                        aria-label="Move block up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveBlock(index, index + 1);
                        }}
                        disabled={index === blocks.length - 1}
                        className="rounded p-1 text-[#506072] hover:bg-[#E7EDF2] disabled:opacity-30"
                        aria-label="Move block down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateBlock(index);
                        }}
                        className="rounded p-1 text-[#506072] hover:bg-[#E7EDF2]"
                        aria-label="Duplicate block"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeBlock(block.id);
                        }}
                        className="rounded p-1 text-[#B42318] hover:bg-[#FEF3F2]"
                        aria-label="Delete block"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <BlockFields
                    block={block}
                    patterns={patterns}
                    canEdit={canEdit}
                    onChange={(next) => updateBlock(block.id, next)}
                    onPickImage={onPickImage}
                  />
                </div>
              </div>
            );
          })}

          {canEdit && blocks.length > 0 && (
            <button
              type="button"
              onClick={() => setInserterOpen(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#B6C5D4] bg-white/70 py-2.5 text-xs font-semibold text-[#344252] hover:border-[#16A58A] hover:bg-white"
            >
              <Plus className="h-4 w-4 text-[#0F7E69]" />
              Add Another Block
            </button>
          )}
        </div>
      )}

      {/* Block Inserter Modal */}
      {inserterOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243A]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Insert a block"
        >
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#DCE3EA] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DCE3EA] px-5 py-3">
              <h3 className="text-base font-semibold text-[#10243A]">Add Block</h3>
              <button
                type="button"
                onClick={() => setInserterOpen(false)}
                className="rounded p-1 text-[#506072] hover:bg-[#F3F6F8]"
                aria-label="Close inserter"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-[#E7EDF2] p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6C7A89]" />
                <input
                  type="text"
                  value={inserterQuery}
                  onChange={(e) => setInserterQuery(e.target.value)}
                  placeholder="Search blocks (heading, image, FAQ, table, CTA…)"
                  autoFocus
                  className="w-full rounded-md border border-[#DCE3EA] py-2 pl-9 pr-3 text-sm focus:border-[#16A58A] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredCatalog.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => addBlock(item)}
                  className="rounded-lg border border-[#DCE3EA] p-3 text-left transition hover:border-[#16A58A] hover:bg-[#EBF7F4]/50"
                >
                  <p className="text-sm font-semibold text-[#10243A]">{item.label}</p>
                  <p className="mt-0.5 text-xs text-[#6C7A89]">{item.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Per-Block Field Editor ---------------- */

function BlockFields({
  block,
  patterns,
  canEdit,
  onChange,
  onPickImage,
}: {
  block: CmsBlock;
  patterns: CmsPattern[];
  canEdit: boolean;
  onChange: (next: CmsBlock) => void;
  onPickImage: (callback: (src: string, alt: string, mediaId: number) => void) => void;
}) {
  const inputCls =
    'w-full rounded-md border border-[#DCE3EA] px-3 py-1.5 text-sm focus:border-[#16A58A] focus:outline-none disabled:bg-[#F3F6F8]';

  switch (block.type) {
    case 'paragraph': {
      const linkRuns = (block.runs ?? []).filter((r): r is InlineRun & { type: 'link' } => r.type === 'link');
      const rebuildTextFromRuns = (runs: InlineRun[]): string =>
        runs
          .map((r) => (r.type === 'line_break' ? '\n' : r.text ?? ''))
          .join('')
          .replace(/[ \t]+/g, ' ')
          .trim();

      const updateParagraphText = (nextText: string) => {
        // Keep existing inline link metadata intact only if text still matches run content;
        // otherwise clear stale runs so edited copy always renders accurately.
        const currentRunText = block.runs ? rebuildTextFromRuns(block.runs) : '';
        if (block.runs && currentRunText !== nextText.trim()) {
          onChange({ ...block, text: nextText, runs: undefined });
        } else {
          onChange({ ...block, text: nextText });
        }
      };

      const addInlineLink = () => {
        const existingRuns: InlineRun[] = block.runs && block.runs.length > 0
          ? [...block.runs]
          : block.text
            ? [{ type: 'text', text: `${block.text.trimEnd()} ` }]
            : [];
        const nextRuns: InlineRun[] = [
          ...existingRuns,
          { type: 'link', text: 'Learn more', href: '/book', new_tab: false },
        ];
        onChange({ ...block, text: rebuildTextFromRuns(nextRuns), runs: nextRuns });
      };

      const updateLinkRun = (linkIdx: number, patch: Partial<InlineRun>) => {
        const nextRuns = [...(block.runs ?? [])];
        let seen = -1;
        for (let i = 0; i < nextRuns.length; i++) {
          if (nextRuns[i].type === 'link') {
            seen++;
            if (seen === linkIdx) {
              nextRuns[i] = { ...nextRuns[i], ...patch };
              break;
            }
          }
        }
        onChange({ ...block, text: rebuildTextFromRuns(nextRuns), runs: nextRuns });
      };

      const removeLinkRun = (linkIdx: number) => {
        const nextRuns: InlineRun[] = [];
        let seen = -1;
        for (const run of block.runs ?? []) {
          if (run.type === 'link') {
            seen++;
            if (seen === linkIdx) {
              if (run.text) nextRuns.push({ type: 'text', text: run.text });
              continue;
            }
          }
          nextRuns.push(run);
        }
        const stillHasLinks = nextRuns.some((r) => r.type === 'link');
        onChange({
          ...block,
          text: rebuildTextFromRuns(nextRuns),
          runs: stillHasLinks ? nextRuns : undefined,
        });
      };

      return (
        <div className="space-y-2.5">
          <textarea
            rows={3}
            value={block.text}
            disabled={!canEdit}
            onChange={(e) => updateParagraphText(e.target.value)}
            className={inputCls}
            placeholder="Write paragraph text…"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <select
              value={block.align ?? 'left'}
              disabled={!canEdit}
              onChange={(e) => onChange({ ...block, align: e.target.value as 'left' | 'center' | 'right' })}
              className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1 text-xs"
            >
              <option value="left">Align left</option>
              <option value="center">Align center</option>
              <option value="right">Align right</option>
            </select>
            {canEdit && (
              <button
                type="button"
                onClick={addInlineLink}
                className="inline-flex items-center gap-1 rounded-md border border-[#DCE3EA] px-2.5 py-1 text-xs font-medium text-[#10243A] hover:bg-[#F3F6F8]"
              >
                <Link2 className="h-3.5 w-3.5 text-[#0F7E69]" />
                Add Inline Link
              </button>
            )}
          </div>
          {linkRuns.length > 0 && (
            <div className="space-y-2 rounded-lg border border-[#E7EDF2] bg-[#FAFBFD] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6C7A89]">
                Inline Links ({linkRuns.length})
              </p>
              {linkRuns.map((run, li) => (
                <div key={li} className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
                  <input
                    type="text"
                    value={run.text ?? ''}
                    disabled={!canEdit}
                    placeholder="Anchor text"
                    onChange={(e) => updateLinkRun(li, { text: e.target.value })}
                    className={`sm:col-span-4 ${inputCls}`}
                  />
                  <input
                    type="text"
                    value={run.href ?? ''}
                    disabled={!canEdit}
                    placeholder="/heathrow-airport-transfers/ or https://..."
                    onChange={(e) => updateLinkRun(li, { href: e.target.value })}
                    className={`sm:col-span-5 ${inputCls}`}
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#344252] sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={Boolean(run.new_tab)}
                      disabled={!canEdit}
                      onChange={(e) => updateLinkRun(li, { new_tab: e.target.checked })}
                      className="rounded border-[#DCE3EA]"
                    />
                    New tab
                  </label>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => removeLinkRun(li)}
                      className="justify-self-end text-xs font-medium text-[#B42318] hover:underline sm:col-span-1"
                      aria-label="Remove inline link"
                    >
                      Unlink
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    case 'heading':
      return (
        <div className="space-y-1.5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={block.level}
              disabled={!canEdit}
              onChange={(e) => onChange({ ...block, level: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6 })}
              className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1.5 text-sm font-semibold sm:w-36"
            >
              <option value={2}>H2 (Section)</option>
              <option value={3}>H3 (Subsection)</option>
              <option value={4}>H4 (Sub-heading)</option>
              <option value={1}>H1 (Main Title)</option>
              <option value={5}>H5</option>
              <option value={6}>H6</option>
            </select>
            <input
              type="text"
              value={block.text}
              disabled={!canEdit}
              placeholder="Enter section heading…"
              onChange={(e) => onChange({ ...block, text: e.target.value })}
              className={inputCls}
            />
          </div>
          {block.level === 1 && (
            <p className="text-[11px] text-[#854D0E]">
              Tip: The page already has a Primary H1 above. Use H2, H3, or H4 for sections inside the page.
            </p>
          )}
        </div>
      );

    case 'image':
      return (
        <div className="space-y-2.5">
          {block.src && (
            <img src={block.src} alt={block.alt} className="max-h-40 rounded-md border border-[#DCE3EA] object-cover" />
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={block.src}
              disabled={!canEdit}
              placeholder="/uploads/... or /src/assets/images/..."
              onChange={(e) => onChange({ ...block, src: e.target.value })}
              className={inputCls}
            />
            {canEdit && (
              <button
                type="button"
                onClick={() =>
                  onPickImage((src, alt, mediaId) =>
                    onChange({ ...block, src, alt: block.alt || alt, media_id: mediaId })
                  )
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-medium text-[#10243A] hover:bg-[#F3F6F8]"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Library
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={block.alt}
              disabled={!canEdit}
              placeholder="Alt text (required for accessibility)"
              onChange={(e) => onChange({ ...block, alt: e.target.value })}
              className={inputCls}
            />
            <input
              type="text"
              value={block.caption ?? ''}
              disabled={!canEdit}
              placeholder="Caption (optional)"
              onChange={(e) => onChange({ ...block, caption: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      );

    case 'gallery':
      return (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <select
              value={block.layout}
              disabled={!canEdit}
              onChange={(e) => onChange({ ...block, layout: e.target.value as 'grid' | 'bento' })}
              className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1 text-xs"
            >
              <option value="grid">Grid layout</option>
              <option value="bento">Bento layout</option>
            </select>
            <select
              value={block.columns}
              disabled={!canEdit}
              onChange={(e) => onChange({ ...block, columns: Number(e.target.value) as 2 | 3 | 4 })}
              className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1 text-xs"
            >
              <option value={2}>2 columns</option>
              <option value={3}>3 columns</option>
              <option value={4}>4 columns</option>
            </select>
            {canEdit && (
              <button
                type="button"
                onClick={() =>
                  onPickImage((src, alt, mediaId) =>
                    onChange({ ...block, items: [...block.items, { media_id: mediaId, src, alt, caption: '' }] })
                  )
                }
                className="inline-flex items-center gap-1 rounded-md border border-[#DCE3EA] px-2.5 py-1 text-xs font-medium text-[#10243A] hover:bg-[#F3F6F8]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Image from Library
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {block.items.map((item, idx) => (
              <div key={idx} className="rounded-md border border-[#DCE3EA] p-2 space-y-1.5">
                {item.src && <img src={item.src} alt={item.alt} className="h-20 w-full rounded object-cover" />}
                <input
                  type="text"
                  value={item.alt}
                  disabled={!canEdit}
                  placeholder="Alt text"
                  onChange={(e) => {
                    const next = [...block.items];
                    next[idx] = { ...next[idx], alt: e.target.value };
                    onChange({ ...block, items: next });
                  }}
                  className="w-full rounded border border-[#DCE3EA] px-2 py-1 text-xs"
                />
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...block, items: block.items.filter((_, i) => i !== idx) })}
                    className="text-[11px] font-medium text-[#B42318] hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      );

    case 'button':
      return (
        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={block.label}
              disabled={!canEdit}
              placeholder="Button label"
              onChange={(e) => onChange({ ...block, label: e.target.value })}
              className={inputCls}
            />
            <input
              type="text"
              value={block.href}
              disabled={!canEdit}
              placeholder="/book"
              onChange={(e) => onChange({ ...block, href: e.target.value })}
              className={inputCls}
            />
            <select
              value={block.variant}
              disabled={!canEdit}
              onChange={(e) => onChange({ ...block, variant: e.target.value as 'primary' | 'secondary' | 'navy' })}
              className={inputCls}
            >
              <option value="primary">Teal (Primary)</option>
              <option value="navy">Navy</option>
              <option value="secondary">Outline</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#344252]">
            <input
              type="checkbox"
              checked={Boolean(block.new_tab)}
              disabled={!canEdit}
              onChange={(e) => onChange({ ...block, new_tab: e.target.checked })}
              className="rounded border-[#DCE3EA]"
            />
            Open link in a new tab
          </label>
        </div>
      );

    case 'list':
      return (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-medium text-[#506072]">One list item per line:</label>
            <select
              value={block.ordered ? 'ordered' : 'bullet'}
              disabled={!canEdit}
              onChange={(e) => onChange({ ...block, ordered: e.target.value === 'ordered' })}
              className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1 text-xs"
            >
              <option value="bullet">Bullet points</option>
              <option value="ordered">Numbered list</option>
            </select>
          </div>
          <textarea
            rows={4}
            value={block.items.join('\n')}
            disabled={!canEdit}
            onChange={(e) => onChange({ ...block, items: e.target.value.split('\n') })}
            className={inputCls}
          />
        </div>
      );

    case 'quote':
      return (
        <div className="space-y-2">
          <textarea
            rows={2}
            value={block.text}
            disabled={!canEdit}
            onChange={(e) => onChange({ ...block, text: e.target.value })}
            className={inputCls}
            placeholder="Quote text"
          />
          <input
            type="text"
            value={block.citation ?? ''}
            disabled={!canEdit}
            onChange={(e) => onChange({ ...block, citation: e.target.value })}
            className={inputCls}
            placeholder="Attribution / source (optional)"
          />
        </div>
      );

    case 'separator':
      return (
        <select
          value={block.style ?? 'solid'}
          disabled={!canEdit}
          onChange={(e) => onChange({ ...block, style: e.target.value as 'solid' | 'dashed' })}
          className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1.5 text-sm"
        >
          <option value="solid">Solid divider line</option>
          <option value="dashed">Dashed divider line</option>
        </select>
      );

    case 'spacer':
      return (
        <select
          value={block.height}
          disabled={!canEdit}
          onChange={(e) => onChange({ ...block, height: e.target.value as 'sm' | 'md' | 'lg' | 'xl' })}
          className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1.5 text-sm"
        >
          <option value="sm">Small (16px)</option>
          <option value="md">Medium (32px)</option>
          <option value="lg">Large (48px)</option>
          <option value="xl">Extra Large (64px)</option>
        </select>
      );

    case 'columns':
      return (
        <div className="space-y-3">
          <select
            value={block.layout}
            disabled={!canEdit}
            onChange={(e) => onChange({ ...block, layout: e.target.value as '50-50' | '33-33-33' | '66-33' | '33-66' })}
            className="rounded-md border border-[#DCE3EA] bg-white px-2.5 py-1 text-xs"
          >
            <option value="50-50">2 Columns (50 / 50)</option>
            <option value="66-33">2 Columns (66 / 33)</option>
            <option value="33-66">2 Columns (33 / 66)</option>
            <option value="33-33-33">3 Columns (Equal)</option>
          </select>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {block.columns.map((col, ci) => (
              <div key={col.id} className="rounded-md border border-[#DCE3EA] bg-[#FAFBFD] p-3 space-y-2">
                <p className="text-[11px] font-semibold uppercase text-[#6C7A89]">Column {ci + 1}</p>
                {col.blocks.map((inner, bi) => (
                  <textarea
                    key={inner.id}
                    rows={2}
                    disabled={!canEdit}
                    value={'text' in inner ? inner.text : ''}
                    onChange={(e) => {
                      const nextCols = [...block.columns];
                      const nextBlocks = [...nextCols[ci].blocks];
                      nextBlocks[bi] = { ...inner, type: 'paragraph', text: e.target.value } as CmsBlock;
                      nextCols[ci] = { ...nextCols[ci], blocks: nextBlocks };
                      onChange({ ...block, columns: nextCols });
                    }}
                    className={inputCls}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      );

    case 'table':
      return (
        <div className="space-y-2">
          <input
            type="text"
            value={block.caption ?? ''}
            disabled={!canEdit}
            placeholder="Table caption (optional)"
            onChange={(e) => onChange({ ...block, caption: e.target.value })}
            className={inputCls}
          />
          <label className="block text-xs font-medium text-[#506072]">Headers (comma-separated):</label>
          <input
            type="text"
            value={block.headers.join(', ')}
            disabled={!canEdit}
            onChange={(e) =>
              onChange({ ...block, headers: e.target.value.split(',').map((s) => s.trim()) })
            }
            className={inputCls}
          />
          <label className="block text-xs font-medium text-[#506072]">Rows (one row per line, cells separated by | ):</label>
          <textarea
            rows={4}
            value={block.rows.map((r) => r.join(' | ')).join('\n')}
            disabled={!canEdit}
            onChange={(e) =>
              onChange({
                ...block,
                rows: e.target.value.split('\n').map((line) => line.split('|').map((c) => c.trim())),
              })
            }
            className={inputCls}
          />
        </div>
      );

    case 'faq':
      return (
        <div className="space-y-3">
          <input
            type="text"
            value={block.heading ?? ''}
            disabled={!canEdit}
            placeholder="FAQ section heading"
            onChange={(e) => onChange({ ...block, heading: e.target.value })}
            className={inputCls}
          />
          {block.items.map((item, idx) => (
            <div key={idx} className="rounded-md border border-[#DCE3EA] bg-[#FAFBFD] p-3 space-y-2">
              <input
                type="text"
                value={item.question}
                disabled={!canEdit}
                placeholder="Question"
                onChange={(e) => {
                  const next = [...block.items];
                  next[idx] = { ...next[idx], question: e.target.value };
                  onChange({ ...block, items: next });
                }}
                className={inputCls}
              />
              <textarea
                rows={2}
                value={item.answer}
                disabled={!canEdit}
                placeholder="Answer"
                onChange={(e) => {
                  const next = [...block.items];
                  next[idx] = { ...next[idx], answer: e.target.value };
                  onChange({ ...block, items: next });
                }}
                className={inputCls}
              />
              {canEdit && (
                <button
                  type="button"
                  onClick={() => onChange({ ...block, items: block.items.filter((_, i) => i !== idx) })}
                  className="text-xs font-medium text-[#B42318] hover:underline"
                >
                  Remove question
                </button>
              )}
            </div>
          ))}
          {canEdit && (
            <button
              type="button"
              onClick={() => onChange({ ...block, items: [...block.items, { question: '', answer: '' }] })}
              className="rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-medium text-[#10243A] hover:bg-[#F3F6F8]"
            >
              + Add Question
            </button>
          )}
        </div>
      );

    case 'cta':
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={block.heading}
              disabled={!canEdit}
              placeholder="CTA heading"
              onChange={(e) => onChange({ ...block, heading: e.target.value })}
              className={inputCls}
            />
            <select
              value={block.tone}
              disabled={!canEdit}
              onChange={(e) => onChange({ ...block, tone: e.target.value as 'navy' | 'light' | 'teal_tint' })}
              className={inputCls}
            >
              <option value="navy">Dark Navy banner</option>
              <option value="teal_tint">Light Teal tint</option>
              <option value="light">Light Grey box</option>
            </select>
          </div>
          <textarea
            rows={2}
            value={block.body}
            disabled={!canEdit}
            placeholder="Supporting copy"
            onChange={(e) => onChange({ ...block, body: e.target.value })}
            className={inputCls}
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={block.button_label}
              disabled={!canEdit}
              placeholder="Primary button label"
              onChange={(e) => onChange({ ...block, button_label: e.target.value })}
              className={inputCls}
            />
            <input
              type="text"
              value={block.button_href}
              disabled={!canEdit}
              placeholder="/book"
              onChange={(e) => onChange({ ...block, button_href: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={block.secondary_label ?? ''}
              disabled={!canEdit}
              placeholder="Secondary button label (optional)"
              onChange={(e) => onChange({ ...block, secondary_label: e.target.value })}
              className={inputCls}
            />
            <input
              type="text"
              value={block.secondary_href ?? ''}
              disabled={!canEdit}
              placeholder="Secondary URL e.g. /contact (optional)"
              onChange={(e) => onChange({ ...block, secondary_href: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      );

    case 'notice':
      return (
        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <select
              value={block.variant}
              disabled={!canEdit}
              onChange={(e) => onChange({ ...block, variant: e.target.value as 'info' | 'success' | 'warning' })}
              className={inputCls}
            >
              <option value="info">Info notice</option>
              <option value="success">Positive tip</option>
              <option value="warning">Important alert</option>
            </select>
            <input
              type="text"
              value={block.title ?? ''}
              disabled={!canEdit}
              placeholder="Title (optional)"
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className={`sm:col-span-2 ${inputCls}`}
            />
          </div>
          <textarea
            rows={2}
            value={block.text}
            disabled={!canEdit}
            onChange={(e) => onChange({ ...block, text: e.target.value })}
            className={inputCls}
          />
        </div>
      );

    case 'internal_link':
      return (
        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={block.label}
              disabled={!canEdit}
              placeholder="Link title"
              onChange={(e) => onChange({ ...block, label: e.target.value })}
              className={inputCls}
            />
            <input
              type="text"
              value={block.href}
              disabled={!canEdit}
              placeholder="/heathrow-airport-transfers/"
              onChange={(e) => onChange({ ...block, href: e.target.value })}
              className={inputCls}
            />
          </div>
          <input
            type="text"
            value={block.description ?? ''}
            disabled={!canEdit}
            placeholder="Short summary (optional)"
            onChange={(e) => onChange({ ...block, description: e.target.value })}
            className={inputCls}
          />
        </div>
      );

    case 'pattern_ref':
      return (
        <select
          value={block.pattern_id}
          disabled={!canEdit}
          onChange={(e) => {
            const id = Number(e.target.value);
            const found = patterns.find((p) => p.id === id);
            onChange({ ...block, pattern_id: id, pattern_name: found?.name ?? '' });
          }}
          className={inputCls}
        >
          <option value={0}>Choose a reusable pattern…</option>
          {patterns.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.category})
            </option>
          ))}
        </select>
      );

    case 'system_embed':
      return (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <select
            value={block.embed_key}
            disabled={!canEdit}
            onChange={(e) =>
              onChange({
                ...block,
                embed_key: e.target.value as 'booking_form' | 'contact_form' | 'fleet_grid' | 'airport_region_filter',
              })
            }
            className={inputCls}
          >
            <option value="booking_form">Booking Enquiry Form</option>
            <option value="contact_form">Contact Enquiry Form</option>
            <option value="fleet_grid">Live Fleet Categories Grid</option>
            <option value="airport_region_filter">Airport Region Filter</option>
          </select>
          <input
            type="text"
            value={block.heading ?? ''}
            disabled={!canEdit}
            placeholder="Section heading (optional)"
            onChange={(e) => onChange({ ...block, heading: e.target.value })}
            className={inputCls}
          />
        </div>
      );

    case 'custom_html':
      return (
        <div className="space-y-1.5">
          <textarea
            rows={4}
            value={block.html}
            disabled={!canEdit}
            onChange={(e) => onChange({ ...block, html: e.target.value })}
            className={`${inputCls} font-mono text-xs`}
          />
          <p className="text-[11px] text-[#6C7A89]">
            Server-side DOM sanitization strips scripts, event handlers, iframes, and unsafe URLs on save and render.
          </p>
        </div>
      );
  }
}

/* ---------------- Safe React Preview (ZERO dangerouslySetInnerHTML) ---------------- */

function sanitizePreviewHref(raw?: string): string | null {
  const href = (raw ?? '').trim();
  if (!href) return null;
  if (
    href.startsWith('/') ||
    href.startsWith('https://') ||
    href.startsWith('http://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:')
  ) {
    return href;
  }
  return null;
}

function SafeBlockPreview({ block, patterns }: { block: CmsBlock; patterns: CmsPattern[] }) {
  switch (block.type) {
    case 'heading': {
      const Tag = (`h${block.level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6');
      const sizeCls =
        block.level === 1
          ? 'text-2xl'
          : block.level === 2
            ? 'text-xl'
            : block.level === 3
              ? 'text-lg'
              : 'text-base';
      return <Tag className={`font-bold text-[#10243A] ${sizeCls}`}>{block.text}</Tag>;
    }
    case 'paragraph': {
      const alignCls =
        block.align === 'center' ? 'text-center' : block.align === 'right' ? 'text-right' : 'text-left';
      return (
        <p className={`text-sm leading-relaxed text-[#344252] ${alignCls}`}>
          {block.runs && block.runs.length > 0
            ? block.runs.map((run, idx) => {
                if (run.type === 'line_break') return <br key={idx} />;
                if (run.type === 'link') {
                  const safeHref = sanitizePreviewHref(run.href);
                  if (safeHref) {
                    return (
                      <a
                        key={idx}
                        href={safeHref}
                        target={run.new_tab ? '_blank' : undefined}
                        rel={run.new_tab ? 'noopener noreferrer' : undefined}
                        className="font-medium text-[#0F7E69] underline"
                      >
                        {run.text || safeHref}
                      </a>
                    );
                  }
                }
                return <React.Fragment key={idx}>{run.text ?? ''}</React.Fragment>;
              })
            : block.text}
        </p>
      );
    }
    case 'image':
      return block.src ? (
        <figure className="space-y-1.5">
          <img src={block.src} alt={block.alt} className="max-h-72 rounded-lg object-cover" />
          {block.caption && <figcaption className="text-xs text-[#6C7A89]">{block.caption}</figcaption>}
        </figure>
      ) : null;
    case 'gallery':
      return (
        <div className={`grid gap-3 ${block.columns === 2 ? 'grid-cols-2' : block.columns === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {block.items.map((item, i) => (
            <img key={i} src={item.src} alt={item.alt} className="h-32 w-full rounded-lg object-cover" />
          ))}
        </div>
      );
    case 'list':
      return block.ordered ? (
        <ol className="list-decimal space-y-1 pl-5 text-sm text-[#344252]">
          {block.items.map((it, i) => <li key={i}>{it}</li>)}
        </ol>
      ) : (
        <ul className="list-disc space-y-1 pl-5 text-sm text-[#344252]">
          {block.items.map((it, i) => <li key={i}>{it}</li>)}
        </ul>
      );
    case 'quote':
      return (
        <blockquote className="border-l-4 border-[#16A58A] bg-[#F3F6F8] px-4 py-3 text-sm italic text-[#10243A]">
          <p>{block.text}</p>
          {block.citation && <footer className="mt-1 text-xs not-italic text-[#506072]">— {block.citation}</footer>}
        </blockquote>
      );
    case 'separator':
      return <hr className={`border-t border-[#DCE3EA] ${block.style === 'dashed' ? 'border-dashed' : ''}`} />;
    case 'spacer':
      return <div className={block.height === 'sm' ? 'h-4' : block.height === 'lg' ? 'h-12' : block.height === 'xl' ? 'h-16' : 'h-8'} />;
    case 'button':
      return (
        <span className={`inline-block rounded-md px-5 py-2.5 text-sm font-semibold ${
          block.variant === 'navy'
            ? 'bg-[#10243A] text-white'
            : block.variant === 'secondary'
              ? 'border border-[#10243A] text-[#10243A]'
              : 'bg-[#0F7E69] text-white'
        }`}>
          {block.label}
        </span>
      );
    case 'table':
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#DCE3EA] bg-[#F3F6F8]">
                {block.headers.map((h, i) => <th key={i} className="px-3 py-2 font-semibold text-[#10243A]">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri} className="border-b border-[#EEF2F6]">
                  {row.map((cell, ci) => <td key={ci} className="px-3 py-2 text-[#344252]">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'faq':
      return (
        <div className="space-y-2">
          {block.heading && <h3 className="text-base font-bold text-[#10243A]">{block.heading}</h3>}
          {block.items.map((item, i) => (
            <details key={i} className="rounded-lg border border-[#DCE3EA] px-4 py-2.5">
              <summary className="cursor-pointer text-sm font-semibold text-[#10243A]">{item.question}</summary>
              <p className="mt-2 text-sm text-[#506072]">{item.answer}</p>
            </details>
          ))}
        </div>
      );
    case 'cta':
      return (
        <div className={`rounded-xl p-6 ${block.tone === 'navy' ? 'bg-[#10243A] text-white' : block.tone === 'teal_tint' ? 'bg-[#EBF7F4] border border-[#B6E0D6]' : 'bg-[#F3F6F8] border border-[#DCE3EA]'}`}>
          <h3 className="text-lg font-bold">{block.heading}</h3>
          <p className="mt-1 text-sm opacity-90">{block.body}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="inline-block rounded-md bg-[#0F7E69] px-4 py-2 text-xs font-semibold text-white">{block.button_label}</span>
            {block.secondary_label && (
              <span className={`inline-block rounded-md border px-4 py-2 text-xs font-semibold ${block.tone === 'navy' ? 'border-white/40 text-white' : 'border-[#10243A] text-[#10243A]'}`}>
                {block.secondary_label}
              </span>
            )}
          </div>
        </div>
      );
    case 'notice':
      return (
        <div className={`rounded-lg border p-4 text-sm ${block.variant === 'warning' ? 'border-[#F5D08A] bg-[#FFFBEB] text-[#854D0E]' : block.variant === 'success' ? 'border-[#B6E0D6] bg-[#EBF7F4] text-[#0F5E4F]' : 'border-[#C5D8EA] bg-[#EEF4FA] text-[#1A4B7A]'}`}>
          {block.title && <p className="font-semibold">{block.title}</p>}
          <p>{block.text}</p>
        </div>
      );
    case 'internal_link':
      return (
        <div className="rounded-lg border border-[#DCE3EA] p-4">
          <p className="font-semibold text-[#0F7E69]">{block.label}</p>
          {block.description && <p className="mt-1 text-xs text-[#506072]">{block.description}</p>}
        </div>
      );
    case 'pattern_ref': {
      const p = patterns.find((x) => x.id === block.pattern_id);
      return (
        <div className="rounded-lg border border-dashed border-[#16A58A] bg-[#EBF7F4]/40 px-4 py-3 text-xs font-medium text-[#0F5E4F]">
          Reusable Pattern: {p ? p.name : `#${block.pattern_id || 'unselected'}`}
        </div>
      );
    }
    case 'system_embed':
      return (
        <div className="rounded-lg border border-dashed border-[#10243A] bg-[#F3F6F8] px-4 py-3 text-xs font-semibold text-[#10243A]">
          Embedded System Module: {block.embed_key}
        </div>
      );
    case 'custom_html':
      return (
        <div className="rounded-lg border border-[#DCE3EA] bg-[#F8FAFC] p-3 font-mono text-xs text-[#506072]">
          Custom HTML preview disabled in browser editor (sanitized server-side):
          <pre className="mt-1 whitespace-pre-wrap">{block.html}</pre>
        </div>
      );
    case 'columns':
      return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {block.columns.map((c) => (
            <div key={c.id} className="space-y-2 rounded-lg border border-[#E7EDF2] p-3">
              {c.blocks.map((inner) => <SafeBlockPreview key={inner.id} block={inner} patterns={patterns} />)}
            </div>
          ))}
        </div>
      );
  }
}

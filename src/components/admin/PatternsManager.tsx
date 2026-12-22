import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Copy, Layers, Plus, Trash2 } from 'lucide-react';
import {
  createPattern,
  deletePattern,
  duplicatePattern,
  fetchPatterns,
  updatePattern,
} from '../../services/cmsService';
import type { CmsBlock, CmsPattern } from '../../types/cms';
import { BlockEditor } from './BlockEditor';
import { ConfirmDialog } from './ConfirmDialog';
import { MediaPickerModal } from './MediaLibraryPanel';

interface PatternsManagerProps {
  canManage: boolean;
  canManageMedia: boolean;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
}

export function PatternsManager({
  canManage,
  canManageMedia,
  onNotify,
  onAuthFailure,
}: PatternsManagerProps) {
  const [patterns, setPatterns] = useState<CmsPattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<CmsPattern | 'new' | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('general');
  const [description, setDescription] = useState('');
  const [blocks, setBlocks] = useState<CmsBlock[]>([]);
  const [saving, setSaving] = useState(false);
  const [confirmDel, setConfirmDel] = useState<CmsPattern | null>(null);
  const [pickerCb, setPickerCb] = useState<((src: string, alt: string, mediaId: number) => void) | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchPatterns();
      setPatterns(res.patterns);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load patterns.');
      }
    } finally {
      setLoading(false);
    }
  }, [onAuthFailure, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  const startNew = () => {
    setEditing('new');
    setName('');
    setCategory('cta');
    setDescription('');
    setBlocks([]);
  };

  const startEdit = (p: CmsPattern) => {
    setEditing(p);
    setName(p.name);
    setCategory(p.category);
    setDescription(p.description);
    setBlocks(Array.isArray(p.blocks_json) ? p.blocks_json : []);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      onNotify('warning', 'Pattern name is required.');
      return;
    }
    setSaving(true);
    try {
      if (editing === 'new') {
        await createPattern({ name: name.trim(), category, description, blocks_json: blocks, is_synced: true });
        onNotify('success', 'Reusable pattern created.');
      } else if (editing) {
        await updatePattern(editing.id, { name: name.trim(), category, description, blocks_json: blocks });
        onNotify('success', 'Reusable pattern updated.');
      }
      setEditing(null);
      await load();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not save pattern.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (editing !== null) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE3EA] bg-white p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-md border border-[#DCE3EA] p-2 hover:bg-[#F3F6F8]"
              aria-label="Back to patterns"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="text-lg font-bold text-[#10243A]">
              {editing === 'new' ? 'New Reusable Pattern' : `Edit: ${editing.name}`}
            </h1>
          </div>
          {canManage && (
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="rounded-md bg-[#0F7E69] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save Pattern'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#DCE3EA] bg-white p-5 sm:grid-cols-3">
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Pattern Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!canManage}
              placeholder="e.g. Heathrow Trust Banner"
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={!canManage}
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#10243A]">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!canManage}
              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <BlockEditor
          blocks={blocks}
          patterns={patterns.filter((p) => editing === 'new' || p.id !== editing.id)}
          canEdit={canManage}
          onChange={setBlocks}
          onPickImage={(cb) => setPickerCb(() => cb)}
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
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">Reusable Patterns</h1>
          <p className="mt-1 text-sm text-[#506072]">
            Build synced blocks (CTAs, FAQ groups, notices) once and insert them into any CMS page.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957]"
          >
            <Plus className="h-4 w-4" />
            New Pattern
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-[#6C7A89]">Loading patterns…</p>
      ) : patterns.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#C7D3DF] bg-white p-12 text-center">
          <Layers className="mx-auto h-10 w-10 text-[#9DB1C6]" />
          <p className="mt-3 text-sm font-semibold text-[#10243A]">No reusable patterns yet</p>
          <p className="mt-1 text-xs text-[#6C7A89]">Create a shared CTA or FAQ block to reuse across pages.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {patterns.map((p) => (
            <div key={p.id} className="rounded-xl border border-[#DCE3EA] bg-white p-5 flex flex-col justify-between gap-4">
              <div>
                <span className="rounded bg-[#F3F6F8] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#506072]">
                  {p.category}
                </span>
                <h2 className="mt-2 text-base font-bold text-[#10243A]">{p.name}</h2>
                {p.description && <p className="mt-1 text-xs text-[#506072]">{p.description}</p>}
                <p className="mt-2 text-xs text-[#6C7A89]">
                  {Array.isArray(p.blocks_json) ? p.blocks_json.length : 0} block(s)
                </p>
              </div>
              <div className="flex items-center gap-2 border-t border-[#EEF2F6] pt-3">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8]"
                >
                  {canManage ? 'Edit' : 'View'}
                </button>
                {canManage && (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        await duplicatePattern(p.id);
                        onNotify('success', 'Pattern duplicated.');
                        await load();
                      }}
                      className="rounded-md border border-[#DCE3EA] p-1.5 text-[#506072] hover:bg-[#F3F6F8]"
                      aria-label="Duplicate pattern"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDel(p)}
                      className="ml-auto rounded-md border border-[#F2C6C2] p-1.5 text-[#B42318] hover:bg-[#FEF3F2]"
                      aria-label="Delete pattern"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmDel !== null}
        title="Delete Pattern?"
        description="Pages referencing this pattern will stop rendering its content."
        confirmLabel="Delete Pattern"
        danger
        onConfirm={async () => {
          if (!confirmDel) return;
          try {
            await deletePattern(confirmDel.id);
            onNotify('success', 'Pattern deleted.');
            setConfirmDel(null);
            await load();
          } catch (err) {
            if (!onAuthFailure(err)) {
              onNotify('error', err instanceof Error ? err.message : 'Delete failed.');
            }
            setConfirmDel(null);
          }
        }}
        onCancel={() => setConfirmDel(null)}
      />
    </div>
  );
}

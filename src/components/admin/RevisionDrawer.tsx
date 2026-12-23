import React, { useEffect, useState } from 'react';
import { History, RotateCcw, X } from 'lucide-react';
import { fetchPageRevisions, restorePageRevision } from '../../services/cmsService';
import type { CmsRevision } from '../../types/cms';
import { ConfirmDialog } from './ConfirmDialog';

interface RevisionDrawerProps {
  open: boolean;
  pageId: number;
  currentTitle: string;
  currentBlockCount: number;
  canRestore: boolean;
  onClose: () => void;
  onRestored: () => void;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
}

export function RevisionDrawer({
  open,
  pageId,
  currentTitle,
  currentBlockCount,
  canRestore,
  onClose,
  onRestored,
  onNotify,
  onAuthFailure,
}: RevisionDrawerProps) {
  const [revisions, setRevisions] = useState<CmsRevision[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<CmsRevision | null>(null);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetchPageRevisions(pageId)
      .then((res) => setRevisions(res.revisions))
      .catch((err) => {
        if (!onAuthFailure(err)) {
          onNotify('error', err instanceof Error ? err.message : 'Unable to load revisions.');
        }
      })
      .finally(() => setLoading(false));
  }, [open, pageId, onAuthFailure, onNotify]);

  if (!open) return null;

  const confirmRestore = async () => {
    if (!pendingRestore) return;
    setRestoring(true);
    try {
      await restorePageRevision(pageId, pendingRestore.id);
      onNotify('success', `Restored revision v${pendingRestore.version_number}. Previous state saved as a backup revision.`);
      setPendingRestore(null);
      onRestored();
      onClose();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Revision restore failed.');
      }
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#10243A]/50" role="dialog" aria-modal="true" aria-label="Revision History">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DCE3EA] px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#0F7E69]" />
            <h2 className="text-base font-semibold text-[#10243A]">Revision History</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#506072] hover:bg-[#F3F6F8]"
            aria-label="Close revisions drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <div className="rounded-lg border border-[#B6E0D6] bg-[#EBF7F4] p-3 text-xs text-[#0F5E4F]">
            <p className="font-semibold">Current Version</p>
            <p className="mt-0.5">{currentTitle} · {currentBlockCount} block(s)</p>
          </div>

          {loading ? (
            <p className="text-sm text-[#6C7A89]">Loading revisions…</p>
          ) : revisions.length === 0 ? (
            <p className="text-sm text-[#6C7A89]">No saved revisions yet for this page.</p>
          ) : (
            revisions.map((rev) => (
              <div key={rev.id} className="rounded-lg border border-[#DCE3EA] p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#10243A]">Version {rev.version_number}</span>
                  <span className="text-[#6C7A89]">{rev.created_at.slice(0, 16).replace('T', ' ')} UTC</span>
                </div>
                <p className="text-[#344252]">
                  {rev.title} · {rev.block_count ?? (Array.isArray(rev.blocks_json) ? rev.blocks_json.length : 0)} block(s)
                </p>
                {rev.change_note && (
                  <p className="italic text-[#506072]">{rev.change_note}</p>
                )}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[#6C7A89]">By {rev.created_by_name || rev.author_name || 'Staff'}</span>
                  {canRestore && (
                    <button
                      type="button"
                      onClick={() => setPendingRestore(rev)}
                      className="inline-flex items-center gap-1 rounded border border-[#DCE3EA] px-2.5 py-1 font-semibold text-[#10243A] hover:bg-[#F3F6F8]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restore
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ConfirmDialog
        open={pendingRestore !== null}
        title="Restore Revision?"
        description={
          pendingRestore
            ? `Restore version ${pendingRestore.version_number}? The server will automatically snapshot the current version first so nothing is lost.`
            : ''
        }
        confirmLabel="Restore Version"
        busy={restoring}
        onConfirm={() => void confirmRestore()}
        onCancel={() => setPendingRestore(null)}
      />
    </div>
  );
}

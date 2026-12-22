import React, { useCallback, useEffect, useState } from 'react';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import {
  createRedirect,
  deleteRedirect,
  fetchRedirects,
  updateRedirect,
} from '../../services/cmsService';
import type { CmsRedirect } from '../../types/cms';
import { ConfirmDialog } from './ConfirmDialog';

interface RedirectsManagerProps {
  canManage: boolean;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
}

export function RedirectsManager({
  canManage,
  onNotify,
  onAuthFailure,
}: RedirectsManagerProps) {
  const [redirects, setRedirects] = useState<CmsRedirect[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('');
  const [target, setTarget] = useState('');
  const [statusCode, setStatusCode] = useState<301 | 302>(301);
  const [note, setNote] = useState('');
  const [creating, setCreating] = useState(false);
  const [confirmDel, setConfirmDel] = useState<CmsRedirect | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchRedirects();
      setRedirects(res.redirects);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load redirects.');
      }
    } finally {
      setLoading(false);
    }
  }, [onAuthFailure, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await createRedirect({
        source_path: source.trim(),
        target_url: target.trim(),
        status_code: statusCode,
        is_active: true,
        note: note.trim(),
      });
      setSource('');
      setTarget('');
      setNote('');
      onNotify('success', 'Redirect rule added.');
      await load();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not create redirect.');
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">URL Redirects</h1>
          <p className="mt-1 text-sm text-[#506072]">
            Manage 301/302 redirects safely. Server validation prevents self-loops and open redirects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-md border border-[#DCE3EA] bg-white p-2 text-[#506072] hover:bg-[#F3F6F8]"
          aria-label="Refresh redirects"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {canManage && (
        <form onSubmit={(e) => void handleAdd(e)} className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#10243A]">Add Redirect Rule</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              type="text"
              required
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="/old-path"
              className="rounded-md border border-[#DCE3EA] px-3 py-2 text-sm font-mono"
            />
            <input
              type="text"
              required
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="/new-path or https://gocabuk.co.uk/..."
              className="rounded-md border border-[#DCE3EA] px-3 py-2 text-sm font-mono md:col-span-2"
            />
            <select
              value={statusCode}
              onChange={(e) => setStatusCode(Number(e.target.value) as 301 | 302)}
              className="rounded-md border border-[#DCE3EA] bg-white px-3 py-2 text-sm"
            >
              <option value={301}>301 Permanent</option>
              <option value={302}>302 Temporary</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note explaining why this redirect exists"
              className="flex-1 min-w-[220px] rounded-md border border-[#DCE3EA] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {creating ? 'Adding…' : 'Add Redirect'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#DCE3EA] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#DCE3EA] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#506072]">
            <tr>
              <th className="px-4 py-3">From</th>
              <th className="px-4 py-3">To</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Hits</th>
              <th className="px-4 py-3">Status</th>
              {canManage && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F6]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#6C7A89]">Loading redirects…</td>
              </tr>
            ) : redirects.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#6C7A89]">No redirect rules configured yet.</td>
              </tr>
            ) : (
              redirects.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono text-xs text-[#10243A]">{r.source_path}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#0F7E69]">{r.target_url}</td>
                  <td className="px-4 py-3 text-xs font-semibold">{r.status_code}</td>
                  <td className="px-4 py-3 text-xs text-[#506072]">{r.hit_count}</td>
                  <td className="px-4 py-3 text-xs">
                    {canManage ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await updateRedirect(r.id, { is_active: !r.is_active });
                          await load();
                        }}
                        className={`rounded px-2 py-0.5 font-semibold ${r.is_active ? 'bg-[#EBF7F4] text-[#0F5E4F]' : 'bg-[#F3F6F8] text-[#506072]'}`}
                      >
                        {r.is_active ? 'Active' : 'Paused'}
                      </button>
                    ) : (
                      <span>{r.is_active ? 'Active' : 'Paused'}</span>
                    )}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setConfirmDel(r)}
                        className="rounded border border-[#F2C6C2] p-1 text-[#B42318] hover:bg-[#FEF3F2]"
                        aria-label="Delete redirect"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={confirmDel !== null}
        title="Delete Redirect?"
        description={confirmDel ? `Remove redirect from ${confirmDel.source_path} to ${confirmDel.target_url}?` : ''}
        confirmLabel="Delete Redirect"
        danger
        onConfirm={async () => {
          if (!confirmDel) return;
          try {
            await deleteRedirect(confirmDel.id);
            onNotify('success', 'Redirect deleted.');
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

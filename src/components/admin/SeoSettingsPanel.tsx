import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, Save, ShieldAlert } from 'lucide-react';
import {
  fetchRobotsTxt,
  fetchSeoAudit,
  previewSitemap,
  rebuildSitemap,
  updateRobotsTxt,
} from '../../services/cmsService';
import type { SeoAuditRow } from '../../types/cms';
import { ConfirmDialog } from './ConfirmDialog';

interface SeoSettingsPanelProps {
  canManage: boolean;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
}

export function SeoSettingsPanel({
  canManage,
  onNotify,
  onAuthFailure,
}: SeoSettingsPanelProps) {
  const [tab, setTab] = useState<'audit' | 'sitemap' | 'robots'>('audit');
  const [auditRows, setAuditRows] = useState<SeoAuditRow[]>([]);
  const [sitemapPreview, setSitemapPreview] = useState<{ count: number; xml: string } | null>(null);
  const [robotsContent, setRobotsContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [rebuilding, setRebuilding] = useState(false);
  const [savingRobots, setSavingRobots] = useState(false);
  const [confirmBlockAll, setConfirmBlockAll] = useState(false);

  const loadAudit = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchSeoAudit();
      setAuditRows(res.pages);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load SEO audit.');
      }
    } finally {
      setLoading(false);
    }
  }, [onAuthFailure, onNotify]);

  const loadSitemap = useCallback(async () => {
    setLoading(true);
    try {
      const res = await previewSitemap();
      setSitemapPreview(res);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to preview sitemap.');
      }
    } finally {
      setLoading(false);
    }
  }, [onAuthFailure, onNotify]);

  const loadRobots = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchRobotsTxt();
      setRobotsContent(res.content);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load robots.txt.');
      }
    } finally {
      setLoading(false);
    }
  }, [onAuthFailure, onNotify]);

  useEffect(() => {
    if (tab === 'audit') void loadAudit();
    if (tab === 'sitemap') void loadSitemap();
    if (tab === 'robots') void loadRobots();
  }, [tab, loadAudit, loadSitemap, loadRobots]);

  const handleSaveRobots = async (confirmAll = false) => {
    const blocksRoot = /^Disallow:\s*\/\s*$/im.test(robotsContent);
    if (blocksRoot && !confirmAll) {
      setConfirmBlockAll(true);
      return;
    }
    setSavingRobots(true);
    try {
      await updateRobotsTxt(robotsContent, confirmAll);
      onNotify('success', 'robots.txt saved.');
      setConfirmBlockAll(false);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not update robots.txt.');
      }
    } finally {
      setSavingRobots(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">SEO, Sitemap &amp; robots.txt</h1>
        <p className="mt-1 text-sm text-[#506072]">
          Review page metadata across all routes, preview and rebuild sitemap.xml atomically, and edit robots.txt safely.
        </p>
      </div>

      <div className="flex border-b border-[#DCE3EA] gap-1">
        {(['audit', 'sitemap', 'robots'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2 text-sm font-semibold capitalize ${
              tab === t ? 'border-[#0F7E69] text-[#10243A]' : 'border-transparent text-[#6C7A89]'
            }`}
          >
            {t === 'audit' ? 'Site SEO Audit' : t === 'sitemap' ? 'XML Sitemap' : 'robots.txt'}
          </button>
        ))}
      </div>

      {tab === 'audit' && (
        <div className="overflow-x-auto rounded-xl border border-[#DCE3EA] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#DCE3EA] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#506072]">
              <tr>
                <th className="px-4 py-3">Page</th>
                <th className="px-4 py-3">Robots</th>
                <th className="px-4 py-3">Title Len</th>
                <th className="px-4 py-3">Desc Len</th>
                <th className="px-4 py-3">Checks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[#6C7A89]">Loading audit…</td></tr>
              ) : auditRows.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[#6C7A89]">No pages found.</td></tr>
              ) : (
                auditRows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#10243A]">{row.title}</p>
                      <p className="font-mono text-xs text-[#6C7A89]">{row.path}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{row.robots_index}</td>
                    <td className="px-4 py-3 text-xs">{row.seo_title.length}</td>
                    <td className="px-4 py-3 text-xs">{row.meta_description.length}</td>
                    <td className="px-4 py-3 text-xs">
                      {row.issues.length === 0 ? (
                        <span className="inline-flex items-center gap-1 font-medium text-[#0F5E4F]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> No issues flagged
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-[#B54708]">
                          <AlertCircle className="h-3.5 w-3.5" /> {row.issues.join(' · ')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'sitemap' && (
        <div className="space-y-4 rounded-xl border border-[#DCE3EA] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#344252]">
              {sitemapPreview
                ? `Eligible indexable URLs: ${sitemapPreview.count}`
                : 'Previewing sitemap.xml entries…'}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void loadSitemap()}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE3EA] px-3 py-1.5 text-xs font-medium text-[#10243A]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh Preview
              </button>
              {canManage && (
                <button
                  type="button"
                  disabled={rebuilding}
                  onClick={async () => {
                    setRebuilding(true);
                    try {
                      const res = await rebuildSitemap();
                      onNotify('success', `sitemap.xml rebuilt atomically (${res.count} URLs).`);
                      await loadSitemap();
                    } catch (err) {
                      if (!onAuthFailure(err)) {
                        onNotify('error', err instanceof Error ? err.message : 'Rebuild failed.');
                      }
                    } finally {
                      setRebuilding(false);
                    }
                  }}
                  className="rounded-md bg-[#0F7E69] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
                >
                  {rebuilding ? 'Rebuilding…' : 'Rebuild Live sitemap.xml'}
                </button>
              )}
            </div>
          </div>
          {sitemapPreview && (
            <pre className="max-h-96 overflow-auto rounded-lg border border-[#DCE3EA] bg-[#F8FAFC] p-4 font-mono text-xs text-[#202B38]">
              {sitemapPreview.xml}
            </pre>
          )}
        </div>
      )}

      {tab === 'robots' && (
        <div className="space-y-4 rounded-xl border border-[#DCE3EA] bg-white p-5">
          <div className="flex items-start gap-2 rounded-lg border border-[#C5D8EA] bg-[#EEF4FA] p-3 text-xs text-[#1A4B7A]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              The server automatically protects <code>/admin/</code> and <code>/api/</code> disallow rules and requires confirmation before blocking the entire website.
            </span>
          </div>
          <textarea
            rows={12}
            value={robotsContent}
            disabled={!canManage}
            onChange={(e) => setRobotsContent(e.target.value)}
            className="w-full rounded-md border border-[#DCE3EA] p-3 font-mono text-xs disabled:bg-[#F3F6F8]"
          />
          {canManage && (
            <button
              type="button"
              disabled={savingRobots}
              onClick={() => void handleSaveRobots(false)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {savingRobots ? 'Saving…' : 'Save robots.txt'}
            </button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmBlockAll}
        title="Block All Search Engines?"
        description="Your robots.txt contains 'Disallow: /', which instructs search engines not to crawl the entire GO CAB UK website. Are you sure?"
        confirmLabel="Yes, Save Disallow: /"
        danger
        busy={savingRobots}
        onConfirm={() => void handleSaveRobots(true)}
        onCancel={() => setConfirmBlockAll(false)}
      />
    </div>
  );
}

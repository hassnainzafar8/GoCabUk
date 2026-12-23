import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  CalendarCheck,
  FilePlus2,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { fetchCmsDashboard } from '../../services/cmsService';
import type { AdminSectionId, CmsDashboardData } from '../../types/cms';
import type { AdminUser } from '../../types/booking';

interface DashboardHomeProps {
  user: AdminUser;
  onNavigate: (section: AdminSectionId) => void;
  onCreatePage: () => void;
  onAuthFailure: (err: unknown) => boolean;
}

type DashboardApiResponse = Partial<CmsDashboardData> & {
  recent_edits?: CmsDashboardData['recent_pages'];
  media_count?: number | null;
  bookings?: { total?: number; new_enquiries?: number } | null;
};

function normalizeDashboardData(raw: DashboardApiResponse): CmsDashboardData {
  const pages = raw.pages;
  const recentPages = Array.isArray(raw.recent_pages)
    ? raw.recent_pages
    : Array.isArray(raw.recent_edits)
      ? raw.recent_edits
      : [];
  const recentBookings = Array.isArray(raw.recent_bookings) ? raw.recent_bookings : [];
  const recentContacts = Array.isArray(raw.recent_contacts) ? raw.recent_contacts : [];

  return {
    pages: {
      total: typeof pages?.total === 'number' ? pages.total : 0,
      published: typeof pages?.published === 'number' ? pages.published : 0,
      drafts: typeof pages?.drafts === 'number' ? pages.drafts : 0,
      scheduled: typeof pages?.scheduled === 'number' ? pages.scheduled : 0,
      trashed: typeof pages?.trashed === 'number' ? pages.trashed : 0,
      prerender_static: typeof pages?.prerender_static === 'number' ? pages.prerender_static : 0,
      seo_overlay_static: typeof pages?.seo_overlay_static === 'number' ? pages.seo_overlay_static : 0,
      cms_blocks: typeof pages?.cms_blocks === 'number' ? pages.cms_blocks : 0,
    },
    media_total:
      typeof raw.media_total === 'number'
        ? raw.media_total
        : typeof raw.media_count === 'number'
          ? raw.media_count
          : 0,
    patterns_total: typeof raw.patterns_total === 'number' ? raw.patterns_total : 0,
    redirects_active: typeof raw.redirects_active === 'number' ? raw.redirects_active : 0,
    bookings_new:
      typeof raw.bookings_new === 'number'
        ? raw.bookings_new
        : typeof raw.bookings?.new_enquiries === 'number'
          ? raw.bookings.new_enquiries
          : 0,
    contacts_new: typeof raw.contacts_new === 'number' ? raw.contacts_new : 0,
    recent_pages: recentPages,
    recent_bookings: recentBookings,
    recent_contacts: recentContacts,
    health: raw.health,
  };
}

export function DashboardHome({
  user,
  onNavigate,
  onCreatePage,
  onAuthFailure,
}: DashboardHomeProps) {
  const [data, setData] = useState<CmsDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchCmsDashboard();
      setData(normalizeDashboardData(res as DashboardApiResponse));
    } catch (err) {
      if (!onAuthFailure(err)) {
        setError(err instanceof Error ? err.message : 'Unable to load dashboard summary.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canManagePages = user.permissions.includes('cms.manage');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">
            Welcome back, {user.name}
          </h1>
          <p className="mt-1 text-sm text-[#506072]">
            Manage pages, SEO metadata, media, menus, fleet descriptions, and incoming enquiries.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE3EA] bg-white px-3 py-2 text-sm font-medium text-[#10243A] hover:bg-[#F3F6F8] disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {canManagePages && (
            <button
              type="button"
              onClick={onCreatePage}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957]"
            >
              <FilePlus2 className="h-4 w-4" />
              New Page
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-[#F2C6C2] bg-[#FEF3F2] px-4 py-3 text-sm text-[#9A281F]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-[#DCE3EA] bg-white" />
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => onNavigate('pages')}
              className="rounded-xl border border-[#DCE3EA] bg-white p-5 text-left transition hover:border-[#16A58A]"
            >
              <div className="flex items-center justify-between text-[#506072]">
                <span className="text-xs font-semibold uppercase tracking-wide">Published Pages</span>
                <FileText className="h-4 w-4 text-[#0F7E69]" />
              </div>
              <p className="mt-2 text-3xl font-bold text-[#10243A]">{data.pages.published}</p>
              <p className="mt-1 text-xs text-[#6C7A89]">
                {data.pages.drafts} drafts · {data.pages.scheduled} scheduled · {data.pages.trashed} in trash
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('media')}
              className="rounded-xl border border-[#DCE3EA] bg-white p-5 text-left transition hover:border-[#16A58A]"
            >
              <div className="flex items-center justify-between text-[#506072]">
                <span className="text-xs font-semibold uppercase tracking-wide">Media Library</span>
                <ImageIcon className="h-4 w-4 text-[#0F7E69]" />
              </div>
              <p className="mt-2 text-3xl font-bold text-[#10243A]">{data.media_total}</p>
              <p className="mt-1 text-xs text-[#6C7A89]">
                {data.patterns_total} reusable patterns
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('bookings')}
              className="rounded-xl border border-[#DCE3EA] bg-white p-5 text-left transition hover:border-[#16A58A]"
            >
              <div className="flex items-center justify-between text-[#506072]">
                <span className="text-xs font-semibold uppercase tracking-wide">New Bookings</span>
                <CalendarCheck className="h-4 w-4 text-[#0F7E69]" />
              </div>
              <p className="mt-2 text-3xl font-bold text-[#10243A]">{data.bookings_new}</p>
              <p className="mt-1 text-xs text-[#6C7A89]">Awaiting quotation review</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('contacts')}
              className="rounded-xl border border-[#DCE3EA] bg-white p-5 text-left transition hover:border-[#16A58A]"
            >
              <div className="flex items-center justify-between text-[#506072]">
                <span className="text-xs font-semibold uppercase tracking-wide">New Messages</span>
                <MessageSquare className="h-4 w-4 text-[#0F7E69]" />
              </div>
              <p className="mt-2 text-3xl font-bold text-[#10243A]">{data.contacts_new}</p>
              <p className="mt-1 text-xs text-[#6C7A89]">{data.redirects_active} active redirects</p>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <section className="rounded-xl border border-[#DCE3EA] bg-white p-5 lg:col-span-2">
              <div className="flex items-center justify-between border-b border-[#E7EDF2] pb-3">
                <h2 className="text-base font-semibold text-[#10243A]">Recent Page Updates</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('pages')}
                  className="text-xs font-semibold text-[#0F7E69] hover:underline"
                >
                  View all pages
                </button>
              </div>
              {data.recent_pages.length === 0 ? (
                <p className="py-6 text-sm text-[#6C7A89]">No pages found yet.</p>
              ) : (
                <div className="divide-y divide-[#EEF2F6]">
                  {data.recent_pages.map((p) => (
                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#10243A]">{p.title}</p>
                        <p className="truncate text-xs text-[#6C7A89]">{p.path}</p>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="rounded bg-[#F3F6F8] px-2 py-0.5 font-medium text-[#344252]">
                          {p.render_mode === 'prerender_static'
                            ? 'Protected Static'
                            : p.render_mode === 'seo_overlay_static'
                              ? 'SEO Overlay'
                              : 'Block Editor'}
                        </span>
                        <span className="rounded bg-[#EBF7F4] px-2 py-0.5 font-medium text-[#0F5E4F] capitalize">
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-4">
              <h2 className="border-b border-[#E7EDF2] pb-3 text-base font-semibold text-[#10243A]">
                Serving Mode Breakdown
              </h2>
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#506072]">Protected Prerendered</dt>
                  <dd className="font-semibold text-[#10243A]">{data.pages.prerender_static}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#506072]">SEO Overlay Static</dt>
                  <dd className="font-semibold text-[#10243A]">{data.pages.seo_overlay_static}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#506072]">CMS Block Pages</dt>
                  <dd className="font-semibold text-[#10243A]">{data.pages.cms_blocks}</dd>
                </div>
              </dl>

              <div className="border-t border-[#E7EDF2] pt-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6C7A89]">
                  Quick Links
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('seo')}
                    className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm font-medium text-[#10243A] hover:bg-[#F3F6F8]"
                  >
                    <Globe className="h-4 w-4 text-[#0F7E69]" />
                    SEO Audit &amp; Sitemap
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('redirects')}
                    className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm font-medium text-[#10243A] hover:bg-[#F3F6F8]"
                  >
                    <ArrowLeftRight className="h-4 w-4 text-[#0F7E69]" />
                    Manage Redirects
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('patterns')}
                    className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm font-medium text-[#10243A] hover:bg-[#F3F6F8]"
                  >
                    <Layers className="h-4 w-4 text-[#0F7E69]" />
                    Reusable Patterns
                  </button>
                </div>
              </div>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}

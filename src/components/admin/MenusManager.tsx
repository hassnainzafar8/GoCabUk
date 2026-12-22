import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { fetchCmsPages, fetchMenus, saveMenuLocation } from '../../services/cmsService';
import type { CmsPageSummary, MenuItem, MenuLocation } from '../../types/cms';

interface MenusManagerProps {
  canManage: boolean;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
}

const LOCATION_LABELS: Record<MenuLocation, string> = {
  header: 'Header Navigation',
  footer_nav: 'Footer — Navigation',
  footer_airports: 'Footer — Popular Airports',
  footer_legal: 'Footer — Legal Links',
};

const ALL_LOCATIONS: MenuLocation[] = ['header', 'footer_nav', 'footer_airports', 'footer_legal'];

export function MenusManager({
  canManage,
  onNotify,
  onAuthFailure,
}: MenusManagerProps) {
  const [activeLoc, setActiveLoc] = useState<MenuLocation>('header');
  const [menus, setMenus] = useState<Record<MenuLocation, MenuItem[]>>({
    header: [],
    footer_nav: [],
    footer_airports: [],
    footer_legal: [],
  });
  const [pages, setPages] = useState<CmsPageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [menuRes, pageRes] = await Promise.all([
        fetchMenus(),
        fetchCmsPages({ per_page: 100 }).catch(() => ({ pages: [], total: 0, page: 1, per_page: 100 })),
      ]);
      const mapped: Record<MenuLocation, MenuItem[]> = {
        header: [],
        footer_nav: [],
        footer_airports: [],
        footer_legal: [],
      };
      for (const loc of ALL_LOCATIONS) {
        const raw = menuRes.menus[loc] ?? [];
        const idToKey = new Map<number, string>();
        raw.forEach((r, idx) => {
          if (r.id) idToKey.set(r.id, `k_${r.id}_${idx}`);
        });
        mapped[loc] = raw.map((r, idx) => ({
          id: r.id,
          client_key: r.id ? `k_${r.id}_${idx}` : `new_${loc}_${idx}`,
          parent_key: r.parent_id ? (idToKey.get(r.parent_id) ?? null) : null,
          location: loc,
          label: r.label,
          url: r.url,
          page_id: r.page_id ?? null,
          sort_order: r.sort_order ?? (idx + 1) * 10,
          is_active: r.is_active,
          open_new_tab: r.open_new_tab,
        }));
      }
      setMenus(mapped);
      setPages(pageRes.pages);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load menus.');
      }
    } finally {
      setLoading(false);
    }
  }, [onAuthFailure, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  const items = menus[activeLoc];

  const updateItems = (next: MenuItem[]) => {
    setMenus((prev) => ({
      ...prev,
      [activeLoc]: next.map((it, idx) => ({ ...it, sort_order: (idx + 1) * 10 })),
    }));
  };

  const addCustom = () => {
    updateItems([
      ...items,
      {
        client_key: `new_${Date.now().toString(36)}`,
        parent_key: null,
        location: activeLoc,
        label: 'New Link',
        url: '/',
        page_id: null,
        sort_order: (items.length + 1) * 10,
        is_active: true,
        open_new_tab: false,
      },
    ]);
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [m] = next.splice(from, 1);
    next.splice(to, 0, m);
    updateItems(next);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveMenuLocation(activeLoc, items);
      onNotify('success', `${LOCATION_LABELS[activeLoc]} saved.`);
      await load();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not save menu.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">Navigation Menus</h1>
          <p className="mt-1 text-sm text-[#506072]">
            Organise header dropdowns and footer links. Saved menus apply immediately to CMS-rendered pages.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving…' : 'Save Menu'}
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1 border-b border-[#DCE3EA]">
        {ALL_LOCATIONS.map((loc) => (
          <button
            key={loc}
            type="button"
            onClick={() => setActiveLoc(loc)}
            className={`border-b-2 px-3.5 py-2 text-xs sm:text-sm font-semibold ${
              activeLoc === loc ? 'border-[#0F7E69] text-[#10243A]' : 'border-transparent text-[#6C7A89]'
            }`}
          >
            {LOCATION_LABELS[loc]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-[#6C7A89]">Loading menus…</p>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.client_key} className="grid grid-cols-1 gap-2 rounded-xl border border-[#DCE3EA] bg-white p-3 md:grid-cols-12 md:items-center">
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={item.label}
                  disabled={!canManage}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, label: e.target.value };
                    updateItems(next);
                  }}
                  placeholder="Link label"
                  className="w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm"
                />
              </div>
              <div className="md:col-span-4">
                <input
                  type="text"
                  value={item.url}
                  disabled={!canManage}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, url: e.target.value };
                    updateItems(next);
                  }}
                  placeholder="/airport-transfers"
                  className="w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm font-mono"
                />
              </div>
              <div className="md:col-span-2">
                <select
                  value={item.parent_key ?? ''}
                  disabled={!canManage}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, parent_key: e.target.value || null };
                    updateItems(next);
                  }}
                  className="w-full rounded-md border border-[#DCE3EA] bg-white px-2 py-1.5 text-xs"
                  aria-label="Parent menu item"
                >
                  <option value="">Top-level</option>
                  {items
                    .filter((other) => other.client_key !== item.client_key)
                    .map((other) => (
                      <option key={other.client_key} value={other.client_key}>
                        Under: {other.label}
                      </option>
                    ))}
                </select>
              </div>
              <div className="flex items-center justify-end gap-1.5 md:col-span-3">
                {canManage && (
                  <>
                    <label className="flex items-center gap-1 text-xs text-[#506072]">
                      <input
                        type="checkbox"
                        checked={item.is_active}
                        onChange={(e) => {
                          const next = [...items];
                          next[idx] = { ...item, is_active: e.target.checked };
                          updateItems(next);
                        }}
                      />
                      Show
                    </label>
                    <button type="button" onClick={() => move(idx, idx - 1)} disabled={idx === 0} className="rounded border border-[#DCE3EA] p-1 disabled:opacity-30" aria-label="Move up">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => move(idx, idx + 1)} disabled={idx === items.length - 1} className="rounded border border-[#DCE3EA] p-1 disabled:opacity-30" aria-label="Move down">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateItems(items.filter((_, i) => i !== idx))}
                      className="rounded border border-[#F2C6C2] p-1 text-[#B42318] hover:bg-[#FEF3F2]"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}

          {canManage && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={addCustom}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE3EA] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Custom Link
              </button>
              {pages.length > 0 && (
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const p = pages.find((x) => x.id === Number(e.target.value));
                    if (p) {
                      updateItems([
                        ...items,
                        {
                          client_key: `new_p_${Date.now().toString(36)}`,
                          parent_key: null,
                          location: activeLoc,
                          label: p.title,
                          url: p.path,
                          page_id: p.id,
                          sort_order: (items.length + 1) * 10,
                          is_active: true,
                          open_new_tab: false,
                        },
                      ]);
                    }
                    e.target.value = '';
                  }}
                  className="rounded-md border border-[#DCE3EA] bg-white px-3 py-2 text-xs font-medium text-[#344252]"
                >
                  <option value="">+ Add from CMS Page…</option>
                  {pages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.path})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

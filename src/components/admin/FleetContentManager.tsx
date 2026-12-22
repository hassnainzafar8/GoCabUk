import React, { useCallback, useEffect, useState } from 'react';
import { Car, Image as ImageIcon, Save } from 'lucide-react';
import { fetchFleetCategories, updateFleetCategory } from '../../services/cmsService';
import type { FleetCategoryRecord } from '../../types/cms';
import { MediaPickerModal } from './MediaLibraryPanel';

interface FleetContentManagerProps {
  canManage: boolean;
  canManageMedia: boolean;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
}

export function FleetContentManager({
  canManage,
  canManageMedia,
  onNotify,
  onAuthFailure,
}: FleetContentManagerProps) {
  const [categories, setCategories] = useState<FleetCategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [pickerForId, setPickerForId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchFleetCategories();
      setCategories(res.categories);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load fleet categories.');
      }
    } finally {
      setLoading(false);
    }
  }, [onAuthFailure, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  const patchLocal = (id: number, patch: Partial<FleetCategoryRecord>) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleSave = async (cat: FleetCategoryRecord) => {
    setSavingId(cat.id);
    try {
      await updateFleetCategory(cat.id, {
        name: cat.name,
        max_passengers: cat.max_passengers,
        max_suitcases: cat.max_suitcases,
        max_hand_luggage: cat.max_hand_luggage,
        ideal_for: cat.ideal_for,
        description: cat.description,
        example_models: cat.example_models,
        image_media_id: cat.image_media_id,
        sort_order: cat.sort_order,
        is_active: cat.is_active,
      });
      onNotify('success', `${cat.name} updated.`);
      await load();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not update category.');
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">Fleet Content</h1>
        <p className="mt-1 text-sm text-[#506072]">
          Update GO CAB UK vehicle category descriptions, luggage limits, and photos. Capacities are also enforced by the booking enquiry API.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[#6C7A89]">Loading vehicle categories…</p>
      ) : categories.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#C7D3DF] bg-white p-12 text-center">
          <Car className="mx-auto h-10 w-10 text-[#9DB1C6]" />
          <p className="mt-3 text-sm font-semibold text-[#10243A]">No vehicle categories seeded</p>
        </div>
      ) : (
        <div className="space-y-4">
          {categories.map((cat) => (
            <div key={cat.id} className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF2F6] pb-3">
                <div>
                  <span className="font-mono text-[11px] text-[#6C7A89]">{cat.slug}</span>
                  <h2 className="text-base font-bold text-[#10243A]">{cat.name}</h2>
                </div>
                {canManage && (
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs font-medium text-[#344252]">
                      <input
                        type="checkbox"
                        checked={cat.is_active}
                        onChange={(e) => patchLocal(cat.id, { is_active: e.target.checked })}
                      />
                      Active
                    </label>
                    <button
                      type="button"
                      disabled={savingId === cat.id}
                      onClick={() => void handleSave(cat)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingId === cat.id ? 'Saving…' : 'Save Category'}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div className="space-y-2">
                  <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] flex items-center justify-center">
                    {cat.image_path ? (
                      <img src={cat.image_path} alt={cat.image_alt || cat.name} className="h-full w-full object-cover" />
                    ) : (
                      <Car className="h-8 w-8 text-[#9DB1C6]" />
                    )}
                  </div>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => setPickerForId(cat.id)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#DCE3EA] py-1.5 text-xs font-medium text-[#10243A] hover:bg-[#F3F6F8]"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      Choose Photo
                    </button>
                  )}
                </div>

                <div className="md:col-span-3 space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <div className="sm:col-span-1">
                      <label className="text-xs font-semibold text-[#10243A]">Display Name</label>
                      <input
                        type="text"
                        value={cat.name}
                        disabled={!canManage}
                        onChange={(e) => patchLocal(cat.id, { name: e.target.value })}
                        className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#10243A]">Max Passengers</label>
                      <input
                        type="number"
                        min={1}
                        max={16}
                        value={cat.max_passengers}
                        disabled={!canManage}
                        onChange={(e) => patchLocal(cat.id, { max_passengers: Number(e.target.value) })}
                        className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#10243A]">Max Suitcases</label>
                      <input
                        type="number"
                        min={0}
                        max={24}
                        value={cat.max_suitcases}
                        disabled={!canManage}
                        onChange={(e) => patchLocal(cat.id, { max_suitcases: Number(e.target.value) })}
                        className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#10243A]">Max Hand Bags</label>
                      <input
                        type="number"
                        min={0}
                        max={24}
                        value={cat.max_hand_luggage}
                        disabled={!canManage}
                        onChange={(e) => patchLocal(cat.id, { max_hand_luggage: Number(e.target.value) })}
                        className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-[#10243A]">Ideal For</label>
                      <input
                        type="text"
                        value={cat.ideal_for}
                        disabled={!canManage}
                        onChange={(e) => patchLocal(cat.id, { ideal_for: e.target.value })}
                        className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#10243A]">Example Models (optional)</label>
                      <input
                        type="text"
                        value={cat.example_models}
                        disabled={!canManage}
                        onChange={(e) => patchLocal(cat.id, { example_models: e.target.value })}
                        className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#10243A]">Description</label>
                    <textarea
                      rows={2}
                      value={cat.description}
                      disabled={!canManage}
                      onChange={(e) => patchLocal(cat.id, { description: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#DCE3EA] px-2.5 py-1.5 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <MediaPickerModal
        open={pickerForId !== null}
        canManage={canManageMedia}
        onClose={() => setPickerForId(null)}
        onSelect={(item) => {
          if (pickerForId !== null) {
            patchLocal(pickerForId, {
              image_media_id: item.id,
              image_path: item.storage_path,
              image_alt: item.alt_text,
            });
          }
          setPickerForId(null);
        }}
        onNotify={onNotify}
        onAuthFailure={onAuthFailure}
      />
    </div>
  );
}

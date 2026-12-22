import React, { useCallback, useEffect, useState } from 'react';
import { Database, RefreshCw, Save, Trash2 } from 'lucide-react';
import {
  clearCmsCache,
  fetchBackupStatus,
  fetchSiteSettings,
  runBackupSnapshot,
  updateSiteSetting,
} from '../../services/cmsService';
import type { BackupStatusResponse, SiteSettingEntry } from '../../types/cms';
import type { AdminUser } from '../../types/booking';

interface SiteSettingsPanelProps {
  user: AdminUser;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
}

const SETTING_META: Array<{
  key: string;
  label: string;
  fields: Array<{ name: string; label: string; type?: 'text' | 'textarea' | 'checkbox' }>;
}> = [
  {
    key: 'brand',
    label: 'Brand & Colours',
    fields: [
      { name: 'name', label: 'Brand Name' },
      { name: 'tagline', label: 'Tagline' },
      { name: 'logo_url', label: 'Logo URL' },
      { name: 'favicon_url', label: 'Favicon URL' },
      { name: 'primary_color', label: 'Primary Hex Colour' },
      { name: 'accent_color', label: 'Accent Hex Colour' },
    ],
  },
  {
    key: 'contact',
    label: 'Contact & Social',
    fields: [
      { name: 'booking_email', label: 'Booking Email' },
      { name: 'support_email', label: 'Support Email' },
      { name: 'phone', label: 'Telephone (optional)' },
      { name: 'whatsapp', label: 'WhatsApp Number (optional)' },
      { name: 'service_hours', label: 'Service Hours' },
      { name: 'social_facebook', label: 'Facebook URL' },
      { name: 'social_instagram', label: 'Instagram URL' },
      { name: 'social_x', label: 'X / Twitter URL' },
      { name: 'social_linkedin', label: 'LinkedIn URL' },
    ],
  },
  {
    key: 'announcement',
    label: 'Announcement Bar',
    fields: [
      { name: 'enabled', label: 'Show announcement bar on CMS-rendered pages', type: 'checkbox' },
      { name: 'message', label: 'Message' },
      { name: 'link_url', label: 'Link URL (optional)' },
      { name: 'link_label', label: 'Link Label (optional)' },
    ],
  },
  {
    key: 'seo_defaults',
    label: 'SEO Defaults',
    fields: [
      { name: 'title_suffix', label: 'Title Suffix' },
      { name: 'default_meta_description', label: 'Default Meta Description', type: 'textarea' },
      { name: 'default_og_image_url', label: 'Default Open Graph Image URL' },
      { name: 'default_og_image_alt', label: 'Default OG Image Alt Text' },
    ],
  },
  {
    key: 'global_ctas',
    label: 'Global CTAs',
    fields: [
      { name: 'primary_label', label: 'Primary CTA Label' },
      { name: 'primary_url', label: 'Primary CTA URL' },
      { name: 'secondary_label', label: 'Secondary CTA Label' },
      { name: 'secondary_url', label: 'Secondary CTA URL' },
      { name: 'quote_notice', label: 'Quote Notice Text', type: 'textarea' },
    ],
  },
  {
    key: 'footer_copy',
    label: 'Footer Copy',
    fields: [
      { name: 'summary', label: 'Footer Summary', type: 'textarea' },
      { name: 'copyright_name', label: 'Copyright Name' },
      { name: 'service_area_note', label: 'Service Area Note' },
    ],
  },
];

export function SiteSettingsPanel({
  user,
  onNotify,
  onAuthFailure,
}: SiteSettingsPanelProps) {
  const canManageBackups = user.permissions.includes('backups.manage');
  const canClearCache = user.permissions.includes('cms.manage');

  const [activeTab, setActiveTab] = useState<'general' | 'maintenance'>('general');
  const [settings, setSettings] = useState<Record<string, SiteSettingEntry>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const [backupStatus, setBackupStatus] = useState<BackupStatusResponse | null>(null);
  const [runningBackup, setRunningBackup] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchSiteSettings();
      setSettings(res.settings);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load settings.');
      }
    } finally {
      setLoading(false);
    }
  }, [onAuthFailure, onNotify]);

  const loadBackups = useCallback(async () => {
    if (!canManageBackups) return;
    try {
      const res = await fetchBackupStatus();
      setBackupStatus(res);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load backup status.');
      }
    }
  }, [canManageBackups, onAuthFailure, onNotify]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (activeTab === 'maintenance') void loadBackups();
  }, [activeTab, loadBackups]);

  const patchField = (key: string, field: string, val: unknown) => {
    setSettings((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] ?? { key, value: {}, is_public: true, updated_at: null }),
        value: {
          ...(prev[key]?.value ?? {}),
          [field]: val,
        },
      },
    }));
  };

  const handleSaveGroup = async (key: string) => {
    setSavingKey(key);
    try {
      const res = await updateSiteSetting(key, settings[key]?.value ?? {});
      setSettings((prev) => ({
        ...prev,
        [key]: { ...prev[key], key, value: res.value },
      }));
      onNotify('success', 'Settings saved and page cache invalidated.');
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not save settings.');
      }
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">Settings &amp; Maintenance</h1>
        <p className="mt-1 text-sm text-[#506072]">
          Configure brand copy, contact details, global CTAs, SEO defaults, cache clearing, and backups.
        </p>
      </div>

      <div className="flex border-b border-[#DCE3EA] gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('general')}
          className={`border-b-2 px-4 py-2 text-sm font-semibold ${
            activeTab === 'general' ? 'border-[#0F7E69] text-[#10243A]' : 'border-transparent text-[#6C7A89]'
          }`}
        >
          Site Settings
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('maintenance')}
          className={`border-b-2 px-4 py-2 text-sm font-semibold ${
            activeTab === 'maintenance' ? 'border-[#0F7E69] text-[#10243A]' : 'border-transparent text-[#6C7A89]'
          }`}
        >
          Cache &amp; Backups
        </button>
      </div>

      {activeTab === 'general' ? (
        loading ? (
          <p className="text-sm text-[#6C7A89]">Loading settings…</p>
        ) : (
          <div className="space-y-5">
            {SETTING_META.map((group) => {
              const vals = settings[group.key]?.value ?? {};
              return (
                <section key={group.key} className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-3">
                    <h2 className="text-base font-bold text-[#10243A]">{group.label}</h2>
                    <button
                      type="button"
                      disabled={savingKey === group.key}
                      onClick={() => void handleSaveGroup(group.key)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingKey === group.key ? 'Saving…' : 'Save'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {group.fields.map((f) => {
                      const rawVal = vals[f.name];
                      if (f.type === 'checkbox') {
                        return (
                          <label key={f.name} className="sm:col-span-2 flex items-center gap-2 text-sm text-[#344252]">
                            <input
                              type="checkbox"
                              checked={Boolean(rawVal)}
                              onChange={(e) => patchField(group.key, f.name, e.target.checked)}
                            />
                            {f.label}
                          </label>
                        );
                      }
                      if (f.type === 'textarea') {
                        return (
                          <div key={f.name} className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-[#10243A]">{f.label}</label>
                            <textarea
                              rows={2}
                              value={typeof rawVal === 'string' ? rawVal : ''}
                              onChange={(e) => patchField(group.key, f.name, e.target.value)}
                              className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm"
                            />
                          </div>
                        );
                      }
                      return (
                        <div key={f.name}>
                          <label className="block text-xs font-semibold text-[#10243A]">{f.label}</label>
                          <input
                            type="text"
                            value={typeof rawVal === 'string' ? rawVal : ''}
                            onChange={(e) => patchField(group.key, f.name, e.target.value)}
                            className="mt-1 w-full rounded-md border border-[#DCE3EA] px-3 py-2 text-sm"
                          />
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-5">
          {canClearCache && (
            <section className="rounded-xl border border-[#DCE3EA] bg-white p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#10243A]">Page &amp; Fragment Cache</h2>
                <p className="mt-0.5 text-xs text-[#506072]">
                  Clear cached rendered HTML and navigation fragments after bulk edits.
                </p>
              </div>
              <button
                type="button"
                disabled={clearingCache}
                onClick={async () => {
                  setClearingCache(true);
                  try {
                    const res = await clearCmsCache();
                    onNotify('success', res.message || `Cleared ${res.files_removed} cache file(s).`);
                  } catch (err) {
                    if (!onAuthFailure(err)) {
                      onNotify('error', err instanceof Error ? err.message : 'Cache clear failed.');
                    }
                  } finally {
                    setClearingCache(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#10243A] px-4 py-2 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8] disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {clearingCache ? 'Clearing…' : 'Clear Cache'}
              </button>
            </section>
          )}

          {!canManageBackups ? (
            <div className="rounded-xl border border-[#DCE3EA] bg-white p-5 text-sm text-[#506072]">
              <p className="font-semibold text-[#10243A]">Backups Restricted</p>
              <p className="mt-1 text-xs">
                Only accounts with the <code>backups.manage</code> permission (Super Admin) can view or run backups. The standard <code>admin</code> role is intentionally excluded.
              </p>
            </div>
          ) : (
            <section className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-[#0F7E69]" />
                  <h2 className="text-base font-bold text-[#10243A]">CMS Content Snapshots</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadBackups()}
                    className="rounded-md border border-[#DCE3EA] p-2 hover:bg-[#F3F6F8]"
                    aria-label="Refresh backup logs"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={runningBackup}
                    onClick={async () => {
                      setRunningBackup(true);
                      try {
                        const res = await runBackupSnapshot();
                        onNotify('success', `Snapshot saved: ${res.file_name}`);
                        await loadBackups();
                      } catch (err) {
                        if (!onAuthFailure(err)) {
                          onNotify('error', err instanceof Error ? err.message : 'Backup snapshot unavailable.');
                        }
                      } finally {
                        setRunningBackup(false);
                      }
                    }}
                    className="rounded-md bg-[#0F7E69] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C6957] disabled:opacity-50"
                  >
                    {runningBackup ? 'Running…' : 'Create CMS Snapshot'}
                  </button>
                </div>
              </div>

              {backupStatus && (
                <>
                  <p className="text-xs text-[#506072]">{backupStatus.note}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-[#344252]">
                    <span>Backup folder exists: <strong>{backupStatus.capabilities.backup_dir_exists ? 'Yes' : 'No'}</strong></span>
                    <span>Writable: <strong>{backupStatus.capabilities.backup_dir_writable ? 'Yes' : 'No'}</strong></span>
                    <span>Page cache: <strong>{backupStatus.capabilities.cache_enabled ? 'Enabled' : 'Disabled'}</strong></span>
                  </div>
                  <div className="overflow-x-auto rounded-lg border border-[#DCE3EA]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#DCE3EA] bg-[#F8FAFC] font-semibold uppercase text-[#506072]">
                        <tr>
                          <th className="px-3 py-2">Date (UTC)</th>
                          <th className="px-3 py-2">File</th>
                          <th className="px-3 py-2">Status</th>
                          <th className="px-3 py-2">By</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2F6]">
                        {backupStatus.logs.length === 0 ? (
                          <tr><td colSpan={4} className="px-3 py-6 text-center text-[#6C7A89]">No backup logs recorded yet.</td></tr>
                        ) : (
                          backupStatus.logs.map((log) => (
                            <tr key={log.id}>
                              <td className="px-3 py-2">{log.created_at.slice(0, 16).replace('T', ' ')}</td>
                              <td className="px-3 py-2 font-mono">{log.file_name}</td>
                              <td className="px-3 py-2 capitalize">{log.status}{log.error_message ? ` — ${log.error_message}` : ''}</td>
                              <td className="px-3 py-2">{log.created_by_name}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

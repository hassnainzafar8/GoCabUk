import React, { useCallback, useEffect, useState } from 'react';
import { KeyRound, Plus, ShieldCheck } from 'lucide-react';
import {
  createStaffUser,
  fetchStaffUsers,
  issuePasswordResetToken,
  updateStaffUser,
  updateStaffUserRoles,
} from '../../services/cmsService';
import type { AdminUser } from '../../types/booking';
import type { RoleDefinition, StaffUserRecord } from '../../types/cms';

interface UsersRolesManagerProps {
  currentUser: AdminUser;
  onNotify: (tone: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onAuthFailure: (err: unknown) => boolean;
}

export function UsersRolesManager({
  currentUser,
  onNotify,
  onAuthFailure,
}: UsersRolesManagerProps) {
  const actorIsSuper = currentUser.roles.includes('super_admin');
  const [users, setUsers] = useState<StaffUserRecord[]>([]);
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', roles: ['editor'] });
  const [creating, setCreating] = useState(false);
  const [issuedReset, setIssuedReset] = useState<{ email: string; token: string; note: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchStaffUsers();
      setUsers(res.users);
      setRoles(res.roles);
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Unable to load staff accounts.');
      }
    } finally {
      setLoading(false);
    }
  }, [onAuthFailure, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await createStaffUser(form);
      onNotify('success', 'Staff account created.');
      setForm({ name: '', email: '', phone: '', password: '', roles: ['editor'] });
      setShowCreate(false);
      await load();
    } catch (err) {
      if (!onAuthFailure(err)) {
        onNotify('error', err instanceof Error ? err.message : 'Could not create user.');
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">Users &amp; Roles</h1>
          <p className="mt-1 text-sm text-[#506072]">
            Manage staff accounts and role permissions. Only Super Admin accounts can grant <code>super_admin</code> or manage backups.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C6957]"
        >
          <Plus className="h-4 w-4" />
          Add Staff User
        </button>
      </div>

      {issuedReset && (
        <div className="rounded-xl border border-[#C5D8EA] bg-[#EEF4FA] p-4 text-xs text-[#1A4B7A] space-y-1.5">
          <p className="font-semibold">Single-Use Password Reset Token for {issuedReset.email}</p>
          <p className="font-mono break-all rounded bg-white px-3 py-2 border border-[#C5D8EA]">{issuedReset.token}</p>
          <p>{issuedReset.note}</p>
        </div>
      )}

      {showCreate && (
        <form onSubmit={(e) => void handleCreate(e)} className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#10243A]">New Staff Account</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input type="text" required placeholder="Full name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="rounded-md border border-[#DCE3EA] px-3 py-2 text-sm" />
            <input type="email" required placeholder="Email address" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="rounded-md border border-[#DCE3EA] px-3 py-2 text-sm" />
            <input type="text" placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="rounded-md border border-[#DCE3EA] px-3 py-2 text-sm" />
            <input type="password" required minLength={12} placeholder="Initial password (min 12 chars)" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className="rounded-md border border-[#DCE3EA] px-3 py-2 text-sm" />
          </div>
          <div className="flex flex-wrap gap-3">
            {roles
              .filter((r) => actorIsSuper || r.slug !== 'super_admin')
              .map((r) => (
                <label key={r.slug} className="flex items-center gap-1.5 text-xs font-medium text-[#344252]">
                  <input
                    type="checkbox"
                    checked={form.roles.includes(r.slug)}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        roles: e.target.checked
                          ? [...f.roles, r.slug]
                          : f.roles.filter((s) => s !== r.slug),
                      }))
                    }
                  />
                  {r.name}
                </label>
              ))}
          </div>
          <button type="submit" disabled={creating} className="rounded-md bg-[#0F7E69] px-4 py-2 text-sm font-semibold text-white">
            {creating ? 'Creating…' : 'Create Account'}
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#DCE3EA] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#DCE3EA] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#506072]">
            <tr>
              <th className="px-4 py-3">Staff Member</th>
              <th className="px-4 py-3">Roles</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F6]">
            {loading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-[#6C7A89]">Loading users…</td></tr>
            ) : (
              users.map((u) => {
                const targetIsSuper = u.roles.includes('super_admin');
                const canModify = actorIsSuper || !targetIsSuper;
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#10243A]">{u.name}</p>
                      <p className="text-xs text-[#6C7A89]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {roles
                          .filter((r) => actorIsSuper || r.slug !== 'super_admin' || u.roles.includes(r.slug))
                          .map((r) => {
                            const hasRole = u.roles.includes(r.slug);
                            return (
                              <button
                                key={r.slug}
                                type="button"
                                disabled={!canModify}
                                onClick={async () => {
                                  const next = hasRole
                                    ? u.roles.filter((s) => s !== r.slug)
                                    : [...u.roles, r.slug];
                                  if (next.length === 0) return;
                                  try {
                                    await updateStaffUserRoles(u.id, next);
                                    onNotify('success', 'Roles updated.');
                                    await load();
                                  } catch (err) {
                                    if (!onAuthFailure(err)) {
                                      onNotify('error', err instanceof Error ? err.message : 'Role update failed.');
                                    }
                                  }
                                }}
                                className={`rounded border px-2 py-0.5 text-[11px] font-semibold disabled:opacity-50 ${
                                  hasRole
                                    ? 'border-[#0F7E69] bg-[#EBF7F4] text-[#0F5E4F]'
                                    : 'border-[#DCE3EA] bg-white text-[#6C7A89]'
                                }`}
                              >
                                {r.name}
                              </button>
                            );
                          })}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <button
                        type="button"
                        disabled={!canModify || u.id === currentUser.id}
                        onClick={async () => {
                          try {
                            await updateStaffUser(u.id, { is_active: !u.is_active });
                            onNotify('success', u.is_active ? 'Account deactivated & sessions revoked.' : 'Account reactivated.');
                            await load();
                          } catch (err) {
                            if (!onAuthFailure(err)) {
                              onNotify('error', err instanceof Error ? err.message : 'Update failed.');
                            }
                          }
                        }}
                        className={`rounded px-2 py-0.5 font-semibold disabled:opacity-50 ${u.is_active ? 'bg-[#EBF7F4] text-[#0F5E4F]' : 'bg-[#FEF3F2] text-[#9A281F]'}`}
                      >
                        {u.is_active ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canModify && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await issuePasswordResetToken(u.id);
                              setIssuedReset({ email: u.email, token: res.reset_token, note: res.note });
                            } catch (err) {
                              if (!onAuthFailure(err)) {
                                onNotify('error', err instanceof Error ? err.message : 'Could not issue reset token.');
                              }
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded border border-[#DCE3EA] px-2.5 py-1 text-xs font-medium text-[#10243A] hover:bg-[#F3F6F8]"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          Reset Token
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Role Permission Reference */}
      <div className="rounded-xl border border-[#DCE3EA] bg-white p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#0F7E69]" />
          <h2 className="text-sm font-bold text-[#10243A]">Role Permission Matrix</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {roles.map((r) => (
            <div key={r.slug} className="rounded-lg border border-[#EEF2F6] bg-[#FAFBFD] p-3 text-xs space-y-1.5">
              <p className="font-bold text-[#10243A]">{r.name} <span className="font-mono font-normal text-[#6C7A89]">({r.slug})</span></p>
              <p className="text-[#506072]">{r.description}</p>
              <p className="font-mono text-[10px] text-[#344252] leading-relaxed">
                {r.permissions.join(', ') || 'No permissions'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

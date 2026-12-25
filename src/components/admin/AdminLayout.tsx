import React, { useState } from 'react';
import {
  ArrowLeftRight,
  CalendarCheck,
  Car,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  ListTree,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Users,
  X,
} from 'lucide-react';
import type { AdminUser } from '../../types/booking';
import type { AdminSectionId } from '../../types/cms';

interface NavEntry {
  id: AdminSectionId;
  label: string;
  group: 'Overview' | 'Content' | 'Site & SEO' | 'Enquiries' | 'System';
  icon: React.ComponentType<{ className?: string }>;
  requiredPermission?: string;
}

const NAV_ENTRIES: NavEntry[] = [
  { id: 'dashboard', label: 'Dashboard', group: 'Overview', icon: LayoutDashboard },
  { id: 'pages', label: 'Pages', group: 'Content', icon: FileText, requiredPermission: 'cms.view' },
  { id: 'patterns', label: 'Patterns', group: 'Content', icon: Layers, requiredPermission: 'cms.view' },
  { id: 'media', label: 'Media Library', group: 'Content', icon: ImageIcon, requiredPermission: 'media.view' },
  { id: 'menus', label: 'Menus', group: 'Site & SEO', icon: ListTree, requiredPermission: 'cms.view' },
  { id: 'fleet', label: 'Fleet Content', group: 'Site & SEO', icon: Car, requiredPermission: 'fleet.view' },
  { id: 'redirects', label: 'Redirects', group: 'Site & SEO', icon: ArrowLeftRight, requiredPermission: 'seo.view' },
  { id: 'seo', label: 'SEO & Sitemap', group: 'Site & SEO', icon: Globe, requiredPermission: 'seo.view' },
  { id: 'bookings', label: 'Bookings', group: 'Enquiries', icon: CalendarCheck, requiredPermission: 'bookings.view' },
  { id: 'contacts', label: 'Contact Enquiries', group: 'Enquiries', icon: MessageSquare, requiredPermission: 'bookings.view' },
  { id: 'users', label: 'Users & Roles', group: 'System', icon: Users, requiredPermission: 'users.manage' },
  { id: 'settings', label: 'Settings', group: 'System', icon: Settings, requiredPermission: 'settings.manage' },
];

const GROUPS: NavEntry['group'][] = ['Overview', 'Content', 'Site & SEO', 'Enquiries', 'System'];

interface AdminLayoutProps {
  user: AdminUser;
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  onLogout: () => void;
  breadcrumbExtra?: string;
  children: React.ReactNode;
}

export function AdminLayout({
  user,
  activeSection,
  onSelectSection,
  onLogout,
  breadcrumbExtra,
  children,
}: AdminLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleEntries = NAV_ENTRIES.filter((entry) => {
    if (!entry.requiredPermission) return true;
    if (entry.requiredPermission === 'media.view') {
      return user.permissions.includes('media.view') || user.permissions.includes('media.manage');
    }
    return user.permissions.includes(entry.requiredPermission);
  });

  const activeEntry = NAV_ENTRIES.find((e) => e.id === activeSection);

  const handleSelect = (id: AdminSectionId) => {
    onSelectSection(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#10243A] text-white">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <div>
          <p className="text-base font-bold tracking-tight text-white">
            GO CAB <span className="text-[#4FE0C3]">UK</span>
          </p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#9DB1C6]">
            Website CMS
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-md p-1.5 text-[#9DB1C6] hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="CMS navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {GROUPS.map((group) => {
          const items = visibleEntries.filter((e) => e.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#7F97B0]">
                {group}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#16A58A] text-white shadow-sm'
                            : 'text-[#D4DFEA] hover:bg-white/10 hover:text-white'
                        }`}
                        aria-current={active ? 'page' : undefined}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3">
        <a
          href="/"
          className="flex items-center justify-between rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-[#D4DFEA] hover:bg-white/10 hover:text-white"
        >
          <span>View Live Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">{user.name}</p>
            <p className="truncate text-[11px] text-[#9DB1C6]">
              {user.roles.join(', ') || 'Staff'}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-md p-1.5 text-[#9DB1C6] hover:bg-white/10 hover:text-white"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F3F6F8] text-[#202B38]">
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#10243A]/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#DCE3EA] bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md border border-[#DCE3EA] p-2 text-[#344252] hover:bg-[#F3F6F8] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              <span className="font-semibold text-[#6C7A89]">CMS</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#9DB1C6]" />
              <span className="truncate font-semibold text-[#10243A]">
                {activeEntry?.label ?? 'Dashboard'}
              </span>
              {breadcrumbExtra && (
                <>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#9DB1C6]" />
                  <span className="truncate text-[#506072]">{breadcrumbExtra}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#506072] sm:inline">
              {user.email}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE3EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

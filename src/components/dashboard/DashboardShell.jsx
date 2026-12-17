import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { BlueBeaconLogo } from '../ui/BlueBeaconLogo';
import { ROLE_METADATA } from '../ui/RoleBadge';
import { ConfirmModal } from './ui/ConfirmModal';
import { getNavItemsForRole, getPageMetaByPath } from '../../dashboard/navigation';
import { authClient } from '../../services/authClient';

export function DashboardShell({
  user,
  onSignedOut,
  searchQuery,
  onSearchChange,
  unreadCount,
  onRefreshNotifications,
  children,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const profileMenuRef = useRef(null);

  const navItems = getNavItemsForRole(user.role);
  const currentPage = getPageMetaByPath(location.pathname);
  const roleMeta = ROLE_METADATA[user.role] || ROLE_METADATA.fisherman;

  const initials = (user.fullName || 'BB')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  useEffect(() => {
    setMobileNavOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    onRefreshNotifications();
  }, [onRefreshNotifications]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleConfirmLogout() {
    setIsLoggingOut(true);
    try {
      await authClient.logout();
    } finally {
      setIsLoggingOut(false);
      setLogoutModalOpen(false);
      onSignedOut();
    }
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchQuery.trim().toUpperCase();
    if (!trimmed) return;
    if (trimmed.startsWith('SOS')) {
      navigate('/sos');
    } else {
      navigate('/tracking');
    }
  }

  const sections = ['Operations', 'Intelligence', 'System'];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#041226] via-[#061A38] to-[#07264D] text-slate-200">
      {/* Sidebar Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <BlueBeaconLogo variant="light" />
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Role Context Chip */}
      <div className="border-b border-white/10 bg-white/[0.02] px-5 py-3">
        <p className="text-[10px] font-semibold tracking-wider text-cyan-300/80 uppercase">
          Access Role
        </p>
        <p className="mt-0.5 truncate text-xs font-semibold text-white">
          {roleMeta.label}
        </p>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Main dashboard navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {sections.map((sectionName) => {
          const sectionItems = navItems.filter((item) => item.section === sectionName);
          if (sectionItems.length === 0) return null;

          return (
            <div key={sectionName} className="space-y-1">
              <p className="px-3 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                {sectionName}
              </p>
              {sectionItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    className={({ isActive }) =>
                      `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                        isActive
                          ? 'bg-gradient-to-r from-cyan-500/20 to-sky-500/10 text-white shadow-sm shadow-cyan-950/30 ring-1 ring-cyan-400/35'
                          : 'text-slate-300 hover:bg-white/8 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive
                                ? 'text-cyan-300'
                                : 'text-slate-400 group-hover:text-cyan-200'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </span>
                        {item.id === 'notifications' && unreadCount > 0 && (
                          <span className="rounded-full bg-cyan-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                            {unreadCount}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => setLogoutModalOpen(true)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-200 transition-colors hover:bg-rose-500/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/35 to-cyan-50/25 text-slate-900">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-[900] flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="lg:hidden">
              <BlueBeaconLogo variant="dark" />
            </div>

            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-sm sm:flex">
              <span className="font-semibold text-slate-500">BlueBeacon</span>
              <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span className="font-semibold text-slate-900">{currentPage.label}</span>
            </nav>
          </div>

          {/* Search + Bell + User Profile */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search boat or SOS ID..."
                aria-label="Search boats or alert records"
                className="w-56 rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pr-3 pl-9 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:w-64 focus:border-sky-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15"
              />
            </form>

            {/* Notification Bell */}
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1 pr-2.5 pl-1.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#072B53] text-xs font-bold text-cyan-200">
                  {initials}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="max-w-[130px] truncate text-xs font-semibold text-slate-900">
                    {user.fullName}
                  </p>
                  <p className="text-[11px] text-slate-500">{roleMeta.shortLabel}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl"
                >
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {user.fullName}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('/settings');
                    }}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    <span>Account Settings</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setLogoutModalOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Scrollable Page Workspace */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>

      <ConfirmModal
        open={logoutModalOpen}
        title="Sign Out of BlueBeacon?"
        message="This will end your authenticated session on this browser and clear your active session token."
        confirmLabel="Sign Out"
        tone="primary"
        isProcessing={isLoggingOut}
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutModalOpen(false)}
      />
    </div>
  );
}

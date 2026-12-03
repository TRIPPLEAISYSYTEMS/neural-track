import React, { useState } from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  Rocket,
  Briefcase,
  LayoutGrid,
  Dumbbell,
  Lightbulb,
  Trophy,
  Lock,
  Focus,
  Settings,
  X,
  LogIn,
  LogOut,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useAuth } from '../context/AuthContext';
import { DomainRoute } from '../types/neuralTrack';

export const MobileNavBar: React.FC = () => {
  const {
    state,
    setActiveRoute,
    toggleFocusLock,
    setTunnelVisionOpen,
    setSettingsOpen,
    pendingScopeCount,
  } = useWorkspace();

  const { user, signInWithGoogle, signOutUser, authLoading } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreRouteActive =
    state.activeRoute === 'wellness' ||
    state.activeRoute === 'waitlist' ||
    state.activeRoute === 'history';

  const primaryTabs: {
    id: DomainRoute;
    label: string;
    icon: React.FC<{ className?: string }>;
    alert?: boolean;
  }[] = [
    { id: 'command-center', label: 'Focus', icon: LayoutDashboard },
    { id: 'school', label: 'School', icon: GraduationCap },
    { id: 'ventures', label: 'Ventures', icon: Rocket },
    { id: 'clients', label: 'Clients', icon: Briefcase, alert: pendingScopeCount > 0 },
  ];

  const secondaryDomains: {
    id: DomainRoute;
    label: string;
    meta: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'wellness',
      label: 'Personal Wellness',
      meta: `${state.smokeFreeDays}d smoke-free`,
      icon: Dumbbell,
    },
    {
      id: 'waitlist',
      label: 'Idea Waitlist',
      meta: `${state.parkedIdeaCount} parked`,
      icon: Lightbulb,
    },
    {
      id: 'history',
      label: 'Work & Trophies',
      meta: `${state.workHistory.length} wins`,
      icon: Trophy,
    },
  ];

  const handleSelectRoute = (route: DomainRoute) => {
    setActiveRoute(route);
    setMoreOpen(false);
  };

  return (
    <>
      {/* Slide-Up Domain & Controls Bottom Sheet */}
      {moreOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#020510]/80 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="More workspace domains and controls"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="bg-[#09132E] border-t border-primary/35 rounded-t-2xl p-4 pb-safe flex flex-col gap-3.5 max-h-[82dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-outline/50 rounded-full mx-auto" aria-hidden="true" />

            <div className="flex items-center justify-between">
              <span className="font-headline text-headline-md text-on-surface">
                Workspace Domains
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close workspace menu"
                className="min-w-[44px] min-h-[44px] rounded-lg bg-surface-container-high border border-outline-variant text-on-surface-variant inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Focus Lock Row */}
            <div className="bg-surface-container border border-primary/35 rounded-lg p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Lock className="w-4 h-4 text-primary shrink-0" />
                <div className="min-w-0">
                  <span className="block font-title text-title-sm text-on-surface truncate">
                    Focus Lock · {state.focusLockActive ? 'Active' : 'Paused'}
                  </span>
                  <span className="block text-body-sm text-on-surface-variant truncate">
                    {state.settings.lockedProjectTitle}
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={state.focusLockActive}
                aria-label="Toggle Focus Lock"
                onClick={toggleFocusLock}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  state.focusLockActive ? 'bg-primary' : 'bg-surface-container-highest'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full transition-transform ${
                    state.focusLockActive
                      ? 'translate-x-6 bg-on-primary'
                      : 'translate-x-1 bg-on-surface-variant'
                  }`}
                />
              </button>
            </div>

            {/* Secondary Domains List */}
            <div className="flex flex-col gap-2">
              {secondaryDomains.map((dom) => {
                const Icon = dom.icon;
                const active = state.activeRoute === dom.id;
                return (
                  <button
                    key={dom.id}
                    type="button"
                    onClick={() => handleSelectRoute(dom.id)}
                    className={`min-h-[52px] px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-primary-container border-primary/40 text-on-primary-container'
                        : 'bg-surface-container border-outline-variant text-on-surface hover:border-primary/35'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-primary' : 'text-on-surface-variant'}`} />
                      <span className="font-title text-title-sm truncate">{dom.label}</span>
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-variant shrink-0">
                      {dom.meta}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setTunnelVisionOpen(true);
                }}
                className="min-h-[46px] px-3 rounded-lg bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Focus className="w-4 h-4" />
                <span>Tunnel Vision</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setSettingsOpen(true);
                }}
                className="min-h-[46px] px-3 rounded-lg bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
            </div>

            {/* Google Account Row */}
            {user ? (
              <div className="bg-surface-container border border-outline-variant rounded-lg p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <span className="w-8 h-8 rounded-full bg-primary-container text-primary font-label text-label-sm inline-flex items-center justify-center shrink-0">
                      {(user.displayName ?? user.email ?? 'U').slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <span className="block font-title text-title-sm text-on-surface truncate">
                      {user.displayName ?? 'Google Account'}
                    </span>
                    <span className="block text-body-sm text-on-surface-variant truncate">
                      {user.email}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={async () => {
                    setMoreOpen(false);
                    await signOutUser();
                  }}
                  className="min-h-[40px] px-3 rounded-md bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-warning font-label text-label-sm inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={async () => {
                  setMoreOpen(false);
                  await signInWithGoogle();
                }}
                className="min-h-[46px] w-full px-4 rounded-lg bg-white text-[#0B1220] font-label text-label-lg inline-flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign in with Google</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Tab Bar (< 1024px) */}
      <nav
        aria-label="Mobile Domain Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#071026]/95 border-t border-outline-variant pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-14">
          {primaryTabs.map((tab) => {
            const Icon = tab.icon;
            const active = state.activeRoute === tab.id && !moreOpen;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectRoute(tab.id)}
                className={`relative min-h-[48px] h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                  active ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.alert && (
                    <span
                      className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-warning"
                      aria-label="Scope alert"
                    />
                  )}
                </div>
                <span className="font-label text-[10px] leading-tight tracking-tight whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
            className={`min-h-[48px] h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              moreOpen || isMoreRouteActive
                ? 'text-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="font-label text-[10px] leading-tight tracking-tight whitespace-nowrap">
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};

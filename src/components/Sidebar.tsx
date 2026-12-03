import React from 'react';
import {
  Box,
  LayoutDashboard,
  GraduationCap,
  Rocket,
  Briefcase,
  Dumbbell,
  Lightbulb,
  Lock,
  Trophy,
  Settings,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { DomainRoute } from '../types/neuralTrack';

export const Sidebar: React.FC = () => {
  const {
    state,
    setActiveRoute,
    toggleFocusLock,
    lockedProjectProgress,
    pendingScopeCount,
    totalActiveUsers,
    setSettingsOpen,
  } = useWorkspace();

  const navItems: {
    id: DomainRoute;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: React.ReactNode;
  }[] = [
    {
      id: 'command-center',
      label: 'Command Center',
      icon: LayoutDashboard,
      badge:
        state.activeRoute === 'command-center' ? (
          <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
        ) : null,
    },
    {
      id: 'school',
      label: 'School',
      icon: GraduationCap,
      badge:
        state.academicUnits.length > 0 ? (
          <span className="font-mono text-mono-sm text-warning tabular-nums">
            {state.academicUnits.length}
          </span>
        ) : null,
    },
    {
      id: 'ventures',
      label: 'Ventures',
      icon: Rocket,
      badge:
        totalActiveUsers > 0 ? (
          <span className="font-mono text-mono-sm text-success tabular-nums">
            {totalActiveUsers}
          </span>
        ) : state.ventures.length > 0 ? (
          <span className="font-mono text-mono-sm text-success tabular-nums">
            {state.ventures.length}
          </span>
        ) : null,
    },
    {
      id: 'clients',
      label: 'Clients',
      icon: Briefcase,
      badge:
        pendingScopeCount > 0 ? (
          <span
            className="w-1.5 h-1.5 rounded-full bg-warning"
            title={`${pendingScopeCount} scope creep alerts`}
            aria-label="Scope creep alert"
          />
        ) : null,
    },
    {
      id: 'wellness',
      label: 'Personal Wellness',
      icon: Dumbbell,
      badge:
        state.smokeFreeDays > 0 ? (
          <span className="font-mono text-mono-sm text-success tabular-nums">
            {state.smokeFreeDays}d
          </span>
        ) : state.gymRunStreakDays > 0 ? (
          <span className="font-mono text-mono-sm text-primary tabular-nums">
            {state.gymRunStreakDays}d
          </span>
        ) : null,
    },
    {
      id: 'waitlist',
      label: 'Idea Waitlist',
      icon: Lightbulb,
      badge: (
        <span
          role="status"
          className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface font-mono text-mono-sm tabular-nums"
        >
          {state.parkedIdeaCount}
        </span>
      ),
    },
    {
      id: 'history',
      label: 'Work & Trophies',
      icon: Trophy,
      badge: (
        <span className="font-mono text-mono-sm text-warning tabular-nums">
          {state.workHistory.length}
        </span>
      ),
    },
  ];

  return (
    <aside className="hidden lg:flex w-[240px] shrink-0 min-h-screen bg-surface-container-low border-r border-outline-variant flex-col justify-between p-gutter-md gap-gutter-lg">
      <div className="flex flex-col gap-gutter-lg">
        {/* Brand Logo */}
        <div className="flex items-center justify-between px-2 pt-1">
          <button
            type="button"
            onClick={() => setActiveRoute('command-center')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-primary rounded"
          >
            <div className="w-7 h-7 rounded bg-primary-container border border-primary/40 flex items-center justify-center text-primary">
              <Box className="w-4 h-4" />
            </div>
            <span className="font-headline text-headline-md text-on-surface tracking-tight whitespace-nowrap">
              Neural Track
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="Workspace settings"
            aria-label="Open workspace settings"
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="font-mono text-mono-sm">v2.4</span>
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Prominent Glowing FOCUS LOCK Toggle */}
        <div
          className={`bg-surface-container rounded-md p-3 flex items-center justify-between gap-2 transition-all duration-150 border ${
            state.focusLockActive
              ? 'border-primary/40 focus-card-glow'
              : 'border-outline-variant'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
                state.focusLockActive ? 'bg-primary focus-glow' : 'bg-outline'
              }`}
              aria-hidden="true"
            />
            <div className="flex flex-col">
              <span
                className={`font-label text-label-sm uppercase tracking-wider ${
                  state.focusLockActive ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                FOCUS LOCK
              </span>
              <span className="font-mono text-mono-sm text-on-surface">
                {state.focusLockActive ? 'ACTIVE' : 'PAUSED'}
              </span>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.focusLockActive}
            aria-label="Focus Lock Active"
            onClick={toggleFocusLock}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary ${
              state.focusLockActive
                ? 'bg-primary focus-glow'
                : 'bg-surface-container-highest'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full transition-transform duration-150 ${
                state.focusLockActive
                  ? 'translate-x-4 bg-on-primary'
                  : 'translate-x-1 bg-on-surface-variant'
              }`}
            />
          </button>
        </div>

        {/* Domain Navigation Items */}
        <nav aria-label="Workspace Domains" className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = state.activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveRoute(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded text-left transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-primary-container/60 border border-primary/30 text-on-primary-container'
                    : 'border border-transparent text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-primary' : ''
                    }`}
                  />
                  <span className="font-label text-label-lg truncate">{item.label}</span>
                </span>
                {item.badge}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section: Locked Active Project Mini-Card */}
      <button
        type="button"
        onClick={() => setActiveRoute('command-center')}
        className="hidden lg:flex bg-surface-container border border-outline-variant hover:border-primary/40 rounded-md p-3.5 flex-col gap-2.5 text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2 w-full">
          <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
            Locked Project
          </span>
          <Lock className="w-3.5 h-3.5 text-primary" />
        </div>
        <div className="flex items-baseline justify-between gap-2 w-full">
          <span className="font-title text-title-sm text-on-surface truncate">
            {state.settings.lockedProjectTitle}
          </span>
          <span className="font-mono text-mono-md text-primary tabular-nums">
            {lockedProjectProgress}%
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${lockedProjectProgress}%` }}
          />
        </div>
      </button>
    </aside>
  );
};

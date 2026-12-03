import React, { useState, useEffect, useRef } from 'react';
import {
  Flame,
  Clock,
  Zap,
  Play,
  Pause,
  RotateCcw,
  Bell,
  PanelRightClose,
  PanelRightOpen,
  Check,
  Settings,
  Box,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useAuth } from '../context/AuthContext';

export const TopBar: React.FC = () => {
  const {
    state,
    toggleDrawer,
    handleQuickCapture,
    secondsLeft,
    timerRunning,
    toggleTimer,
    resetTimer,
    pendingScopeCount,
    pendingScopeHours,
    activePipelineHours,
    totalActiveUsers,
    acknowledgeNotification,
    setSettingsOpen,
  } = useWorkspace();

  const { user, signInWithGoogle, signOutUser, authLoading } = useAuth();
  const [captureValue, setCaptureValue] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTime = (secs: number) => {
    const mins = String(Math.floor(secs / 60)).padStart(2, '0');
    const rem = String(secs % 60).padStart(2, '0');
    return `${mins}:${rem}`;
  };

  const placeholderByRoute: Record<typeof state.activeRoute, string> = {
    'command-center': 'Capture task or dump idea to waitlist...',
    school: 'Capture assignment or study block...',
    ventures: 'Log venture experiment or KPI...',
    clients: 'Log client deliverable or scope request...',
    wellness: 'Log lift, run, or craving resisted...',
    waitlist: 'Dump raw idea to waitlist without breaking focus...',
    history: 'Log achievement, milestone, or completed win...',
  };

  const onSubmitCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captureValue.trim()) return;
    handleQuickCapture(captureValue);
    setCaptureValue('');
  };

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const leadUnit = state.academicUnits[0];
  const warningUnit =
    state.academicUnits.find((u) => u.tone === 'warning') ?? state.academicUnits[0];
  const completedSessions = state.trainingDays.filter((d) => d.completed).length;

  const notifications = [
    ...(warningUnit
      ? [
          {
            id: `unit-${warningUnit.id}`,
            title: `${warningUnit.code.split(' · ')[0]} · ${warningUnit.nextMilestone}`,
            detail: `${warningUnit.title} · ${warningUnit.dueLabel}`,
            tone: 'warning' as const,
          },
        ]
      : []),
    ...(pendingScopeCount > 0
      ? [
          {
            id: 'scope-alert',
            title: 'Client Scope Creep Alert',
            detail: `${pendingScopeCount} out-of-scope request${
              pendingScopeCount === 1 ? '' : 's'
            } (+${pendingScopeHours}h) awaiting review`,
            tone: 'primary' as const,
          },
        ]
      : []),
  ];

  const unreadCount = notifications.filter(
    (n) => !state.acknowledgedNotifications.includes(n.id)
  ).length;

  return (
    <header className="bg-surface-container-low border-b border-outline-variant px-4 lg:px-gutter-xl py-2.5 flex flex-wrap items-center justify-between gap-2.5 lg:gap-4">
      {/* Left: Mobile Brand + Date & Contextual Telemetry */}
      <div className="flex flex-wrap items-center gap-2.5 min-w-0">
        <span className="inline-flex lg:hidden items-center gap-1.5 font-headline text-title-sm text-on-surface whitespace-nowrap">
          <span className="w-6 h-6 rounded bg-primary-container border border-primary/40 inline-flex items-center justify-center text-primary">
            <Box className="w-3.5 h-3.5" />
          </span>
          <span>Neural Track</span>
        </span>
        <span className="hidden sm:inline-block font-mono text-mono-md text-on-surface tabular-nums whitespace-nowrap">
          {todayLabel}
        </span>
        <span className="hidden sm:inline-block h-4 w-px bg-outline-variant" aria-hidden="true" />

        {state.activeRoute === 'command-center' && (
          <>
            <span
              role="status"
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-success-container text-on-success-container border border-success/30 font-label text-label-sm whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5" />
              <span className="font-mono tabular-nums">{state.gymRunStreakDays}d Streak</span>
            </span>
            {leadUnit && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-warning-container text-on-warning-container border border-warning/30 font-mono text-mono-sm tabular-nums whitespace-nowrap">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {leadUnit.code.split(' · ')[0]} · {leadUnit.dueLabel}
                </span>
              </span>
            )}
          </>
        )}

        {state.activeRoute === 'school' && (
          <>
            <span
              role="status"
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-success-container text-on-success-container border border-success/30 font-label text-label-sm whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5" />
              <span className="font-mono tabular-nums">
                {state.academicsStreakDays}d Study Streak
              </span>
            </span>
            {leadUnit && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-warning-container text-on-warning-container border border-warning/30 font-mono text-mono-sm tabular-nums whitespace-nowrap">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {leadUnit.code.split(' · ')[0]} · {leadUnit.dueLabel}
                </span>
              </span>
            )}
          </>
        )}

        {state.activeRoute === 'ventures' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-success-container text-on-success-container border border-success/30 font-mono text-mono-sm tabular-nums whitespace-nowrap">
            {totalActiveUsers} Active Users
          </span>
        )}

        {state.activeRoute === 'clients' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-warning-container text-on-warning-container border border-warning/30 font-label text-label-sm whitespace-nowrap">
            {pendingScopeCount} Scope Creep Alerts (+{pendingScopeHours}h out-of-scope)
          </span>
        )}

        {state.activeRoute === 'wellness' && (
          <>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-success-container text-on-success-container border border-success/30 font-mono text-mono-sm tabular-nums whitespace-nowrap">
              {state.smokeFreeDays}d Smoke-Free
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container border border-primary/30 font-mono text-mono-sm tabular-nums whitespace-nowrap">
              {completedSessions}/{state.trainingDays.length} Weekly Sessions
            </span>
          </>
        )}

        {state.activeRoute === 'waitlist' && (
          <span className="px-2.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-mono text-mono-sm tabular-nums whitespace-nowrap">
            {state.parkedIdeaCount} Ideas Parked
          </span>
        )}

        {state.activeRoute === 'history' && (
          <span className="px-2.5 py-0.5 rounded-sm bg-warning-container text-on-warning-container border border-warning/30 font-mono text-mono-sm tabular-nums whitespace-nowrap">
            {state.workHistory.length} Verified Wins
          </span>
        )}
      </div>

      {/* Center: Global Quick-Capture Bar */}
      <div className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-md">
        <form onSubmit={onSubmitCapture} className="relative flex items-center">
          <Zap
            className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={captureValue}
            onChange={(e) => setCaptureValue(e.target.value)}
            placeholder={placeholderByRoute[state.activeRoute]}
            aria-label="Global quick capture"
            className="w-full min-h-[40px] lg:min-h-0 bg-surface-container border border-outline-variant rounded pl-9 pr-3 sm:pr-16 py-2 lg:py-1.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors"
          />
          <kbd className="hidden sm:inline-block absolute right-2.5 px-1.5 py-0.5 rounded-sm bg-surface-container-highest border border-outline-variant font-mono text-mono-sm text-on-surface-variant">
            Ctrl+K
          </kbd>
        </form>
      </div>

      {/* Right: Contextual Telemetry + Pomodoro + Notifications + Drawer Toggle */}
      <div className="order-2 lg:order-3 flex items-center gap-2 sm:gap-3 ml-auto lg:ml-0">
        {state.activeRoute === 'clients' && (
          <span className="hidden md:inline-block font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
            {activePipelineHours}h Active Sprint Load
          </span>
        )}
        {state.activeRoute === 'ventures' && (
          <span className="hidden md:inline-block font-mono text-mono-sm text-success tabular-nums whitespace-nowrap">
            {state.settings.shippingVelocity}
          </span>
        )}

        {/* Integrated Pomodoro Timer */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-surface-container border border-outline-variant rounded px-2 sm:px-2.5 py-1 min-h-[40px] lg:min-h-0">
          <span
            className={`w-2 h-2 rounded-full transition-colors ${
              timerRunning ? 'bg-success focus-glow' : 'bg-primary'
            }`}
            aria-hidden="true"
          />
          <span className="font-mono text-mono-md text-on-surface tabular-nums">
            {formatTime(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={toggleTimer}
            aria-label={timerRunning ? 'Pause focus timer' : 'Play focus timer'}
            className="inline-flex items-center justify-center w-8 h-8 lg:w-6 lg:h-6 rounded-sm bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          {secondsLeft !== state.settings.pomodoroMinutes * 60 && (
            <button
              type="button"
              onClick={() => resetTimer(state.settings.pomodoroMinutes)}
              aria-label="Reset focus timer"
              className="inline-flex items-center justify-center w-8 h-8 lg:w-6 lg:h-6 rounded-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Workspace Settings Button */}
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Workspace settings"
          title="Workspace settings"
          className="inline-flex items-center justify-center w-10 h-10 lg:w-8 lg:h-8 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/50 transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label={`Notifications: ${unreadCount} escalating reminders`}
            className="relative inline-flex items-center justify-center w-10 h-10 lg:w-8 lg:h-8 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary/50 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-warning"
                aria-label="Escalating reminder active"
              />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-surface-container border border-outline-variant rounded-md p-3 shadow-xl z-40 flex flex-col gap-2.5">
              <div className="flex items-center justify-between border-b border-outline-variant pb-2">
                <span className="font-label text-label-sm text-on-surface uppercase tracking-wider">
                  Escalating Reminders
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  {unreadCount} active
                </span>
              </div>
              {notifications.length === 0 ? (
                <p className="text-body-sm text-on-surface-variant py-2 text-center">
                  All clear — no active reminders or alerts.
                </p>
              ) : (
                notifications.map((n) => {
                  const acked = state.acknowledgedNotifications.includes(n.id);
                  return (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded border flex items-start justify-between gap-2 ${
                        acked
                          ? 'bg-surface-container-low border-outline-variant opacity-60'
                          : 'bg-surface-container-high border-outline-variant'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-title text-title-sm text-on-surface truncate">
                          {n.title}
                        </p>
                        <p className="text-body-sm text-on-surface-variant">{n.detail}</p>
                      </div>
                      {!acked && (
                        <button
                          type="button"
                          onClick={() => acknowledgeNotification(n.id)}
                          title="Acknowledge reminder"
                          className="shrink-0 p-1 rounded bg-surface-container text-on-surface-variant hover:text-success cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Context Drawer Toggle (visible on Command Center) */}
        {state.activeRoute === 'command-center' && (
          <button
            type="button"
            onClick={toggleDrawer}
            aria-label="Toggle context drawer"
            aria-expanded={state.drawerOpen}
            className="inline-flex items-center justify-center w-10 h-10 lg:w-8 lg:h-8 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary/50 transition-colors cursor-pointer"
          >
            {state.drawerOpen ? (
              <PanelRightClose className="w-4 h-4" />
            ) : (
              <PanelRightOpen className="w-4 h-4" />
            )}
          </button>
        )}

        {/* Google Account Menu / Sign In */}
        <div className="relative" ref={accountRef}>
          {user ? (
            <>
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-label="Google account menu"
                aria-expanded={accountOpen}
                className="inline-flex items-center gap-2 h-10 lg:h-8 px-1.5 sm:px-2 rounded bg-surface-container border border-outline-variant hover:border-primary/50 transition-colors cursor-pointer"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? 'User avatar'}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 lg:w-5 lg:h-5 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-6 h-6 lg:w-5 lg:h-5 rounded-full bg-primary-container text-primary font-label text-[11px] inline-flex items-center justify-center">
                    {(user.displayName ?? user.email ?? 'U').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="hidden xl:inline-block font-label text-label-sm text-on-surface max-w-[110px] truncate">
                  {user.displayName?.split(' ')[0] ?? 'Account'}
                </span>
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-[#09132E] border border-outline-variant rounded-md p-3 shadow-xl z-40 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2.5 pb-2 border-b border-outline-variant">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <span className="w-9 h-9 rounded-full bg-primary-container text-primary font-headline text-title-sm inline-flex items-center justify-center shrink-0">
                        {(user.displayName ?? user.email ?? 'U').slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="font-title text-title-sm text-on-surface truncate">
                        {user.displayName ?? 'Google Account'}
                      </p>
                      <p className="text-body-sm text-on-surface-variant truncate">{user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={async () => {
                      setAccountOpen(false);
                      await signOutUser();
                    }}
                    className="w-full min-h-[38px] px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant hover:border-warning/50 text-on-surface hover:text-warning font-label text-label-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-1.5 h-10 lg:h-8 px-2.5 sm:px-3 rounded bg-primary text-on-primary hover:bg-on-primary-container font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

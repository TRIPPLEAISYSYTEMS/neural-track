import React, { useState, useEffect } from 'react';
import { Settings, X, RotateCcw, Check, AlertTriangle } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export const SettingsModal: React.FC = () => {
  const {
    state,
    setSettingsOpen,
    updateSettings,
    updateStreaks,
    resetWorkspace,
  } = useWorkspace();

  const [lockedProjectTitle, setLockedProjectTitle] = useState(state.settings.lockedProjectTitle);
  const [lockedProjectDomain, setLockedProjectDomain] = useState(state.settings.lockedProjectDomain);
  const [pomodoroMinutes, setPomodoroMinutes] = useState(state.settings.pomodoroMinutes);

  const [degreeCreditsDone, setDegreeCreditsDone] = useState(state.settings.degreeCreditsDone);
  const [degreeCreditsTotal, setDegreeCreditsTotal] = useState(state.settings.degreeCreditsTotal);
  const [daysRemaining, setDaysRemaining] = useState(state.settings.daysRemaining);
  const [dailyStudyFloorMins, setDailyStudyFloorMins] = useState(state.settings.dailyStudyFloorMins);

  const [activeUsersTarget, setActiveUsersTarget] = useState(state.settings.activeUsersTarget);
  const [shippingVelocity, setShippingVelocity] = useState(state.settings.shippingVelocity);
  const [avgCycleTime, setAvgCycleTime] = useState(state.settings.avgCycleTime);

  const [smokeFreeDays, setSmokeFreeDays] = useState(state.smokeFreeDays);
  const [gymRunStreakDays, setGymRunStreakDays] = useState(state.gymRunStreakDays);
  const [academicsStreakDays, setAcademicsStreakDays] = useState(state.academicsStreakDays);
  const [cravingsBeaten, setCravingsBeaten] = useState(state.cravingsBeaten);

  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!state.settingsOpen) return;
    setLockedProjectTitle(state.settings.lockedProjectTitle);
    setLockedProjectDomain(state.settings.lockedProjectDomain);
    setPomodoroMinutes(state.settings.pomodoroMinutes);
    setDegreeCreditsDone(state.settings.degreeCreditsDone);
    setDegreeCreditsTotal(state.settings.degreeCreditsTotal);
    setDaysRemaining(state.settings.daysRemaining);
    setDailyStudyFloorMins(state.settings.dailyStudyFloorMins);
    setActiveUsersTarget(state.settings.activeUsersTarget);
    setShippingVelocity(state.settings.shippingVelocity);
    setAvgCycleTime(state.settings.avgCycleTime);
    setSmokeFreeDays(state.smokeFreeDays);
    setGymRunStreakDays(state.gymRunStreakDays);
    setAcademicsStreakDays(state.academicsStreakDays);
    setCravingsBeaten(state.cravingsBeaten);
    setConfirmReset(false);
  }, [state.settingsOpen, state.settings, state.smokeFreeDays, state.gymRunStreakDays, state.academicsStreakDays, state.cravingsBeaten]);

  useEffect(() => {
    if (!state.settingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.settingsOpen, setSettingsOpen]);

  if (!state.settingsOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      lockedProjectTitle: lockedProjectTitle.trim() || 'Primary Focus',
      lockedProjectDomain: lockedProjectDomain.trim() || 'Focus',
      pomodoroMinutes: Math.max(5, Math.min(180, Number(pomodoroMinutes) || 25)),
      degreeCreditsDone: Math.max(0, Number(degreeCreditsDone) || 0),
      degreeCreditsTotal: Math.max(1, Number(degreeCreditsTotal) || 120),
      daysRemaining: Math.max(0, Number(daysRemaining) || 0),
      dailyStudyFloorMins: Math.max(10, Number(dailyStudyFloorMins) || 90),
      activeUsersTarget: Math.max(1, Number(activeUsersTarget) || 100),
      shippingVelocity: shippingVelocity.trim() || '0 / wk',
      avgCycleTime: avgCycleTime.trim() || '—',
    });
    updateStreaks({
      smokeFreeDays: Math.max(0, Number(smokeFreeDays) || 0),
      gymRunStreakDays: Math.max(0, Number(gymRunStreakDays) || 0),
      academicsStreakDays: Math.max(0, Number(academicsStreakDays) || 0),
      cravingsBeaten: Math.max(0, Number(cravingsBeaten) || 0),
    });
    setSettingsOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#020614]/88 flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workspace-settings-title"
      onClick={() => setSettingsOpen(false)}
    >
      <div
        className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto bg-[#0B1533] border-t sm:border border-primary/40 rounded-t-2xl sm:rounded-md p-4 sm:p-gutter-xl shadow-2xl flex flex-col gap-5 sm:my-auto pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-outline-variant pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-primary-container border border-primary/40 flex items-center justify-center text-primary">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 id="workspace-settings-title" className="font-headline text-headline-md text-on-surface">
                Workspace Settings &amp; Targets
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Customize focus lock defaults, degree finish line, product KPIs, and habit streaks
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            aria-label="Close workspace settings"
            className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <form onSubmit={handleSave} className="flex flex-col gap-5">
          {/* Focus & Locked Project */}
          <section className="flex flex-col gap-3">
            <h3 className="font-label text-label-sm text-primary uppercase tracking-wider">
              Focus Lock &amp; Timer
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-body-sm text-on-surface-variant">Locked Project Name</span>
                <input
                  type="text"
                  value={lockedProjectTitle}
                  onChange={(e) => setLockedProjectTitle(e.target.value)}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Project Domain</span>
                <input
                  type="text"
                  value={lockedProjectDomain}
                  onChange={(e) => setLockedProjectDomain(e.target.value)}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low border border-outline-variant rounded p-3">
              <span className="text-body-sm text-on-surface-variant">
                Default Pomodoro Block (minutes)
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[15, 25, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setPomodoroMinutes(mins)}
                    className={`px-2.5 py-1 rounded-sm font-mono text-mono-sm cursor-pointer transition-colors ${
                      pomodoroMinutes === mins
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={pomodoroMinutes}
                  onChange={(e) => setPomodoroMinutes(Number(e.target.value))}
                  aria-label="Custom pomodoro minutes"
                  className="w-16 bg-surface-container border border-outline-variant rounded px-2 py-1 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none tabular-nums"
                />
              </div>
            </div>
          </section>

          {/* Academics Finish Line */}
          <section className="flex flex-col gap-3 pt-3 border-t border-outline-variant">
            <h3 className="font-label text-label-sm text-primary uppercase tracking-wider">
              Academics Finish Line
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Credits Done</span>
                <input
                  type="number"
                  min={0}
                  value={degreeCreditsDone}
                  onChange={(e) => setDegreeCreditsDone(Number(e.target.value))}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Total Credits</span>
                <input
                  type="number"
                  min={1}
                  value={degreeCreditsTotal}
                  onChange={(e) => setDegreeCreditsTotal(Number(e.target.value))}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Days Left</span>
                <input
                  type="number"
                  min={0}
                  value={daysRemaining}
                  onChange={(e) => setDaysRemaining(Number(e.target.value))}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Study Floor (m/d)</span>
                <input
                  type="number"
                  min={10}
                  value={dailyStudyFloorMins}
                  onChange={(e) => setDailyStudyFloorMins(Number(e.target.value))}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none tabular-nums"
                />
              </label>
            </div>
          </section>

          {/* Ventures & Delivery KPIs */}
          <section className="flex flex-col gap-3 pt-3 border-t border-outline-variant">
            <h3 className="font-label text-label-sm text-success uppercase tracking-wider">
              Ventures &amp; Delivery Targets
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Active Users Target</span>
                <input
                  type="number"
                  min={10}
                  step={10}
                  value={activeUsersTarget}
                  onChange={(e) => setActiveUsersTarget(Number(e.target.value))}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-success focus:outline-none tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Ship Velocity</span>
                <input
                  type="text"
                  value={shippingVelocity}
                  onChange={(e) => setShippingVelocity(e.target.value)}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-success focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Avg Cycle Time</span>
                <input
                  type="text"
                  value={avgCycleTime}
                  onChange={(e) => setAvgCycleTime(e.target.value)}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-success focus:outline-none"
                />
              </label>
            </div>
          </section>

          {/* Wellness Streaks */}
          <section className="flex flex-col gap-3 pt-3 border-t border-outline-variant">
            <h3 className="font-label text-label-sm text-warning uppercase tracking-wider">
              Habit &amp; Wellness Streaks
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Smoke-Free (d)</span>
                <input
                  type="number"
                  min={0}
                  value={smokeFreeDays}
                  onChange={(e) => setSmokeFreeDays(Number(e.target.value))}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-warning focus:outline-none tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Gym+Run (d)</span>
                <input
                  type="number"
                  min={0}
                  value={gymRunStreakDays}
                  onChange={(e) => setGymRunStreakDays(Number(e.target.value))}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-warning focus:outline-none tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Academics (d)</span>
                <input
                  type="number"
                  min={0}
                  value={academicsStreakDays}
                  onChange={(e) => setAcademicsStreakDays(Number(e.target.value))}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-warning focus:outline-none tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-body-sm text-on-surface-variant">Cravings Beaten</span>
                <input
                  type="number"
                  min={0}
                  value={cravingsBeaten}
                  onChange={(e) => setCravingsBeaten(Number(e.target.value))}
                  className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-warning focus:outline-none tabular-nums"
                />
              </label>
            </div>
          </section>

          {/* Footer: Reset + Save */}
          <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-warning hover:border-warning/50 font-label text-label-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Workspace</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-body-sm text-warning">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Restore defaults?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    resetWorkspace();
                    setConfirmReset(false);
                    setSettingsOpen(false);
                  }}
                  className="px-2.5 py-1 rounded bg-warning text-on-warning font-label text-label-sm cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant font-label text-label-sm cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-outline cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>Save Settings</span>
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
};

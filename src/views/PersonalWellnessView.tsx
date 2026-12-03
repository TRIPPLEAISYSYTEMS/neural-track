import React, { useState } from 'react';
import {
  CigaretteOff,
  Footprints,
  GraduationCap,
  Plus,
  Minus,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { LiftEntry, TrainingDay } from '../types/neuralTrack';

export const PersonalWellnessView: React.FC = () => {
  const {
    state,
    logCravingResisted,
    updateStreaks,
    toggleTrainingDay,
    updateTrainingDay,
    incrementLiftWeight,
    addLift,
    updateLift,
    deleteLift,
    addHabitTrigger,
    deleteHabitTrigger,
  } = useWorkspace();

  // Streaks editor
  const [editingStreaks, setEditingStreaks] = useState(false);
  const [smokeInput, setSmokeInput] = useState(String(state.smokeFreeDays));
  const [gymInput, setGymInput] = useState(String(state.gymRunStreakDays));
  const [acadInput, setAcadInput] = useState(String(state.academicsStreakDays));
  const [cravingsInput, setCravingsInput] = useState(String(state.cravingsBeaten));

  // Training split editor
  const [editSplitMode, setEditSplitMode] = useState(false);
  const [editingDayId, setEditingDayId] = useState<string | null>(null);
  const [editDayForm, setEditDayForm] = useState<Partial<TrainingDay>>({});

  // Lifts add/edit
  const [showAddLift, setShowAddLift] = useState(false);
  const [newLiftName, setNewLiftName] = useState('');
  const [newLiftWeight, setNewLiftWeight] = useState('135');
  const [newLiftReps, setNewLiftReps] = useState('5');

  const [editingLiftId, setEditingLiftId] = useState<string | null>(null);
  const [editLiftForm, setEditLiftForm] = useState<Partial<LiftEntry>>({});

  // Habit triggers add
  const [showAddTrigger, setShowAddTrigger] = useState(false);
  const [triggerTitle, setTriggerTitle] = useState('');
  const [triggerReplacement, setTriggerReplacement] = useState('');
  const [triggerBadge, setTriggerBadge] = useState('Resisted');

  const cigsAvoided = state.smokeFreeDays * 20;
  const activeTrainingDays = state.trainingDays.filter((d) => d.type !== 'recovery');
  const doneTrainingDays = activeTrainingDays.filter((d) => d.completed);
  const gymTargetCount = Math.max(1, activeTrainingDays.length);
  const gymProgressPct = Math.min(100, Math.round((doneTrainingDays.length / gymTargetCount) * 100));
  const academicsProgressPct = Math.min(100, Math.round((state.academicsStreakDays / 14) * 100));
  const totalRunKm = state.trainingDays
    .filter((d) => d.completed && d.type === 'run')
    .reduce((sum, d) => sum + (d.distanceKm ?? 0), 0);
  const totalLiftLb = state.trainingDays
    .filter((d) => d.completed && d.type === 'gym')
    .reduce((sum, d) => sum + (d.volumeLb ?? 0), 0);

  const handleSaveStreaks = (e: React.FormEvent) => {
    e.preventDefault();
    updateStreaks({
      smokeFreeDays: Math.max(0, Number(smokeInput) || 0),
      gymRunStreakDays: Math.max(0, Number(gymInput) || 0),
      academicsStreakDays: Math.max(0, Number(acadInput) || 0),
      cravingsBeaten: Math.max(0, Number(cravingsInput) || 0),
    });
    setEditingStreaks(false);
  };

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-5 lg:p-gutter-xl flex flex-col gap-gutter-lg">
      {/* Unified 3-Streak Command Row */}
      <section aria-label="Habit and Training Streaks" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
            Active Discipline Streaks
          </span>
          <button
            type="button"
            onClick={() => {
              setSmokeInput(String(state.smokeFreeDays));
              setGymInput(String(state.gymRunStreakDays));
              setAcadInput(String(state.academicsStreakDays));
              setCravingsInput(String(state.cravingsBeaten));
              setEditingStreaks((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/40 font-label text-label-sm transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{editingStreaks ? 'Close' : 'Edit Streaks'}</span>
          </button>
        </div>

        {editingStreaks && (
          <form
            onSubmit={handleSaveStreaks}
            className="bg-surface-container border border-primary/40 rounded-md p-3.5 grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-end"
          >
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-label text-on-surface-variant">Smoke-Free (d)</span>
              <input
                type="number"
                min={0}
                value={smokeInput}
                onChange={(e) => setSmokeInput(e.target.value)}
                className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-label text-on-surface-variant">Gym+Run (d)</span>
              <input
                type="number"
                min={0}
                value={gymInput}
                onChange={(e) => setGymInput(e.target.value)}
                className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-label text-on-surface-variant">Academics (d)</span>
              <input
                type="number"
                min={0}
                value={acadInput}
                onChange={(e) => setAcadInput(e.target.value)}
                className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-label text-on-surface-variant">Cravings Beaten</span>
              <input
                type="number"
                min={0}
                value={cravingsInput}
                onChange={(e) => setCravingsInput(e.target.value)}
                className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="py-1.5 px-3 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
            >
              Save Streaks
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {/* Smoke-Free Streak Hero Card */}
          <article className="bg-surface-container border border-success/40 rounded-md p-4 sm:p-gutter-lg flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-success-container text-on-success-container font-label text-label-sm">
                <CigaretteOff className="w-3.5 h-3.5" />
                SMOKE-FREE STREAK
              </span>
              <span className="font-mono text-mono-sm text-success tabular-nums">
                {state.cravingsBeaten} urges beaten
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-display text-display-sm text-on-surface font-mono tabular-nums">
                {state.smokeFreeDays} Days
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {cigsAvoided} cigs avoided
              </span>
            </div>
            <button
              type="button"
              onClick={logCravingResisted}
              className="w-full min-h-[44px] py-2 rounded bg-success text-on-success font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
            >
              Log Craving Resisted (+1)
            </button>
          </article>

          {/* Gym + Run Streak */}
          <article className="bg-surface-container border border-primary/40 rounded-md p-4 sm:p-gutter-lg flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-label text-label-sm">
                <Footprints className="w-3.5 h-3.5" />
                GYM + RUN STREAK
              </span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {doneTrainingDays.length} / {activeTrainingDays.length} done
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-display text-display-sm text-on-surface font-mono tabular-nums">
                {state.gymRunStreakDays} Days
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                {state.trainingDays.filter((d) => d.type === 'gym').length} Lifts ·{' '}
                {state.trainingDays.filter((d) => d.type === 'run').length} Runs
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${gymProgressPct}%` }}
              />
            </div>
          </article>

          {/* Academics Streak */}
          <article className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-surface-container-highest text-on-surface font-label text-label-sm">
                <GraduationCap className="w-3.5 h-3.5" />
                ACADEMICS STREAK
              </span>
              <span className="font-mono text-mono-sm text-warning">
                {state.settings.dailyStudyFloorMins}m/day min
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-display text-display-sm text-on-surface font-mono tabular-nums">
                {state.academicsStreakDays} Days
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                {state.settings.daysRemaining > 0
                  ? `${state.settings.daysRemaining}d to finish`
                  : 'Set target in Settings'}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
              <div
                className="h-full bg-warning rounded-full transition-all duration-300"
                style={{ width: `${academicsProgressPct}%` }}
              />
            </div>
          </article>
        </div>
      </section>

      {/* Weekly 3x Gym + 3x Run Cadence */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Weekly 3+3 Training Split
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              {editSplitMode
                ? 'Click any day below to customize its session title, details, or metrics'
                : '3 Strength Sessions + 3 Run Sessions + 1 Recovery Day (click a day to toggle)'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-mono-sm text-success tabular-nums">
              {totalRunKm.toFixed(1)} km run · {totalLiftLb.toLocaleString()} lb lifted
            </span>
            <button
              type="button"
              onClick={() => {
                setEditSplitMode((prev) => !prev);
                setEditingDayId(null);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border font-label text-label-sm transition-colors cursor-pointer ${
                editSplitMode
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-high border-outline-variant text-on-surface hover:border-primary/40 hover:text-primary'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{editSplitMode ? 'Done Editing' : 'Edit Split'}</span>
            </button>
          </div>
        </header>

        {editingDayId && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateTrainingDay(editingDayId, editDayForm);
              setEditingDayId(null);
            }}
            className="bg-surface-container-low border border-primary/40 rounded p-3 grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-center"
          >
            <input
              type="text"
              value={editDayForm.title ?? ''}
              onChange={(e) => setEditDayForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Session title"
              className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
            />
            <input
              type="text"
              value={editDayForm.subtitle ?? ''}
              onChange={(e) => setEditDayForm((f) => ({ ...f, subtitle: e.target.value }))}
              placeholder="Subtitle"
              className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
            />
            <select
              value={editDayForm.type ?? 'gym'}
              onChange={(e) =>
                setEditDayForm((f) => ({ ...f, type: e.target.value as TrainingDay['type'] }))
              }
              className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="gym">Strength / Gym</option>
              <option value="run">Run / Cardio</option>
              <option value="recovery">Recovery</option>
            </select>
            {editDayForm.type === 'run' ? (
              <input
                type="number"
                step="0.5"
                min={0}
                value={editDayForm.distanceKm ?? 0}
                onChange={(e) =>
                  setEditDayForm((f) => ({ ...f, distanceKm: Math.max(0, Number(e.target.value) || 0) }))
                }
                placeholder="Distance (km)"
                className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
            ) : editDayForm.type === 'gym' ? (
              <input
                type="number"
                step="100"
                min={0}
                value={editDayForm.volumeLb ?? 0}
                onChange={(e) =>
                  setEditDayForm((f) => ({ ...f, volumeLb: Math.max(0, Number(e.target.value) || 0) }))
                }
                placeholder="Volume (lb)"
                className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
            ) : (
              <span className="text-body-sm text-on-surface-variant px-2">Rest / Mobility</span>
            )}
            <div className="flex items-center gap-1.5">
              <button
                type="submit"
                className="flex-1 py-1.5 px-3 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
              >
                Save Day
              </button>
              <button
                type="button"
                onClick={() => setEditingDayId(null)}
                className="py-1.5 px-2.5 rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-sm cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {state.trainingDays.map((day) => (
            <button
              key={day.id}
              type="button"
              onClick={() => {
                if (editSplitMode) {
                  setEditingDayId(day.id);
                  setEditDayForm({
                    title: day.title,
                    subtitle: day.subtitle,
                    type: day.type,
                    volumeLb: day.volumeLb ?? 0,
                    distanceKm: day.distanceKm ?? 0,
                  });
                } else {
                  toggleTrainingDay(day.id);
                }
              }}
              className={`last:col-span-2 sm:last:col-span-1 text-left rounded p-3 flex flex-col gap-1 border transition-colors cursor-pointer ${
                editingDayId === day.id
                  ? 'bg-primary-container/50 border-primary'
                  : day.completed
                  ? 'bg-success-container/40 border-success/40'
                  : day.isToday
                  ? 'bg-primary-container/40 border-primary/40'
                  : 'bg-surface-container-low border-outline-variant hover:border-primary/30'
              }`}
            >
              <span
                className={`font-mono text-mono-sm ${
                  day.completed
                    ? 'text-success'
                    : day.isToday
                    ? 'text-primary'
                    : 'text-on-surface-variant'
                }`}
              >
                {day.day}
                {editSplitMode
                  ? ' · EDIT'
                  : day.completed
                  ? ' ✓'
                  : day.isToday
                  ? ' · TODAY'
                  : ''}
              </span>
              <span
                className={`font-title text-title-sm ${
                  day.type === 'recovery' ? 'text-on-surface-variant' : 'text-on-surface'
                }`}
              >
                {day.title}
              </span>
              <span className="text-body-sm text-on-surface-variant">{day.subtitle}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Progressive Overload + Bad Habit Trigger Log */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-on-surface">
              Progressive Overload Tracker
            </h2>
            <button
              type="button"
              onClick={() => setShowAddLift((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary/50 hover:text-primary cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Lift</span>
            </button>
          </header>

          {showAddLift && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newLiftName.trim()) return;
                addLift(newLiftName, Number(newLiftWeight) || 135, Number(newLiftReps) || 5);
                setNewLiftName('');
                setShowAddLift(false);
              }}
              className="bg-surface-container-low border border-primary/30 rounded p-2.5 grid grid-cols-2 sm:grid-cols-5 gap-2"
            >
              <input
                type="text"
                value={newLiftName}
                onChange={(e) => setNewLiftName(e.target.value)}
                placeholder="Exercise name..."
                className="col-span-2 bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
              <input
                type="number"
                min={5}
                value={newLiftWeight}
                onChange={(e) => setNewLiftWeight(e.target.value)}
                placeholder="lb"
                className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
              <input
                type="number"
                min={1}
                value={newLiftReps}
                onChange={(e) => setNewLiftReps(e.target.value)}
                placeholder="reps"
                className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="py-1.5 px-3 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
              >
                Add
              </button>
            </form>
          )}

          <div className="flex flex-col gap-2">
            {state.lifts.length === 0 ? (
              <div className="bg-surface-container-low border border-dashed border-outline-variant rounded p-4 text-center">
                <span className="text-body-sm text-on-surface-variant">
                  No lifts tracked yet. Click &ldquo;Add Lift&rdquo; above to start progressive overload tracking.
                </span>
              </div>
            ) : (
              state.lifts.map((lift) => {
              const isEditing = editingLiftId === lift.id;
              if (isEditing) {
                return (
                  <form
                    key={lift.id}
                    onSubmit={(e) => {
                      e.preventDefault();
                      updateLift(lift.id, editLiftForm);
                      setEditingLiftId(null);
                    }}
                    className="bg-surface-container-low border border-primary/40 rounded p-2.5 flex flex-wrap items-center gap-2"
                  >
                    <input
                      type="text"
                      value={editLiftForm.name ?? ''}
                      onChange={(e) =>
                        setEditLiftForm((f) => ({ ...f, name: e.target.value }))
                      }
                      className="flex-1 min-w-[120px] bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                    <input
                      type="number"
                      min={5}
                      value={editLiftForm.weightLb ?? 135}
                      onChange={(e) =>
                        setEditLiftForm((f) => ({ ...f, weightLb: Number(e.target.value) }))
                      }
                      className="w-16 bg-surface-container border border-outline-variant rounded px-2 py-1 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                    <input
                      type="number"
                      min={1}
                      value={editLiftForm.reps ?? 5}
                      onChange={(e) =>
                        setEditLiftForm((f) => ({ ...f, reps: Number(e.target.value) }))
                      }
                      className="w-14 bg-surface-container border border-outline-variant rounded px-2 py-1 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Save lift"
                      className="w-7 h-7 rounded bg-primary text-on-primary inline-flex items-center justify-center cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLiftId(null)}
                      aria-label="Cancel lift edit"
                      className="w-7 h-7 rounded bg-surface-container border border-outline-variant text-on-surface-variant inline-flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </form>
                );
              }

              return (
                <div
                  key={lift.id}
                  className="group bg-surface-container-low border border-outline-variant rounded p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="text-body-md text-on-surface truncate">{lift.name}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        lift.accent === 'success'
                          ? 'text-success'
                          : lift.accent === 'primary'
                          ? 'text-primary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {lift.weightLb} lb × {lift.reps}
                      {lift.deltaLb > 0 ? ` (+${lift.deltaLb} lb)` : ''}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => incrementLiftWeight(lift.id, -5)}
                        aria-label={`Decrease ${lift.name} by 5 lb`}
                        className="w-8 h-8 sm:w-6 sm:h-6 rounded-sm bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface inline-flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => incrementLiftWeight(lift.id, 5)}
                        aria-label={`Increase ${lift.name} by 5 lb`}
                        className="w-8 h-8 sm:w-6 sm:h-6 rounded-sm bg-surface-container border border-outline-variant text-on-surface-variant hover:text-success hover:border-success/40 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingLiftId(lift.id);
                          setEditLiftForm({
                            name: lift.name,
                            weightLb: lift.weightLb,
                            reps: lift.reps,
                          });
                        }}
                        aria-label={`Edit ${lift.name}`}
                        className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-primary transition-opacity cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLift(lift.id)}
                        aria-label={`Delete ${lift.name}`}
                        className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-warning transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
            )}
          </div>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-3">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-on-surface">
              Bad Habit Recovery &amp; Trigger Log
            </h2>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-mono-sm text-success tabular-nums">
                {state.cravingsBeaten} cravings beaten
              </span>
              <button
                type="button"
                onClick={() => setShowAddTrigger((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-success/50 hover:text-success cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Trigger</span>
              </button>
            </div>
          </header>

          {showAddTrigger && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!triggerTitle.trim()) return;
                addHabitTrigger(triggerTitle, triggerReplacement, triggerBadge);
                setTriggerTitle('');
                setTriggerReplacement('');
                setShowAddTrigger(false);
              }}
              className="bg-surface-container-low border border-success/30 rounded p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              <input
                type="text"
                value={triggerTitle}
                onChange={(e) => setTriggerTitle(e.target.value)}
                placeholder="Trigger context..."
                className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-success focus:outline-none"
              />
              <input
                type="text"
                value={triggerReplacement}
                onChange={(e) => setTriggerReplacement(e.target.value)}
                placeholder="Replacement action..."
                className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-success focus:outline-none"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={triggerBadge}
                  onChange={(e) => setTriggerBadge(e.target.value)}
                  placeholder="Badge"
                  className="flex-1 min-w-0 bg-surface-container border border-outline-variant rounded px-2 py-1.5 font-mono text-mono-sm text-on-surface focus:border-success focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-success text-on-success font-label text-label-sm cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-col gap-2">
            {state.habitTriggers.length === 0 ? (
              <div className="bg-surface-container-low border border-dashed border-outline-variant rounded p-4 text-center">
                <span className="text-body-sm text-on-surface-variant">
                  No habit triggers logged yet. Use &ldquo;Log Trigger&rdquo; above to capture urge contexts and replacements.
                </span>
              </div>
            ) : (
              state.habitTriggers.map((item) => (
              <div
                key={item.id}
                className="group bg-surface-container-low border border-outline-variant rounded p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="block font-title text-title-sm text-on-surface truncate">
                    {item.title}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">{item.replacement}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-sm font-mono text-mono-sm ${
                      item.tone === 'success'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-primary-container text-on-primary-container'
                    }`}
                  >
                    {item.badgeText}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteHabitTrigger(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-warning transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
            )}
          </div>
        </article>
      </section>
    </main>
  );
};


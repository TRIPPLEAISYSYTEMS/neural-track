import React, { useState } from 'react';
import {
  Lock,
  Focus,
  GraduationCap,
  Rocket,
  Briefcase,
  AlertTriangle,
  Dumbbell,
  ArrowUpRight,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { PriorityTask } from '../types/neuralTrack';


export const CommandCenterView: React.FC = () => {
  const {
    state,
    setActiveRoute,
    setTunnelVisionOpen,
    selectTask,
    togglePriorityTask,
    addPriorityTask,
    updatePriorityTask,
    deletePriorityTask,
    updateSettings,
    toggleAssignment,
    promoteIdeaToFocusSlot,
    lockedProjectProgress,
    pendingScopeCount,
    totalActiveUsers,
  } = useWorkspace();

  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  // Inline edit for Locked Project Hero
  const [editingHero, setEditingHero] = useState(false);
  const [heroTitle, setHeroTitle] = useState(state.settings.lockedProjectTitle);
  const [heroDomain, setHeroDomain] = useState(state.settings.lockedProjectDomain);

  // Add priority task form
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTag, setNewTaskTag] = useState<PriorityTask['tag']>('Deep Focus');
  const [newTaskDuration, setNewTaskDuration] = useState('45m');

  // Inline edit priority task
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState('');
  const [editTaskTag, setEditTaskTag] = useState<PriorityTask['tag']>('Deep Focus');
  const [editTaskDuration, setEditTaskDuration] = useState('');

  const semesterPct = Math.min(
    100,
    Math.round(
      (state.settings.degreeCreditsDone / Math.max(1, state.settings.degreeCreditsTotal)) * 100
    )
  );

  const doneCount = state.priorityTasks.filter((t) => t.completed).length;
  const totalTasks = state.priorityTasks.length;

  const leadUnit = state.academicUnits[0];
  const schoolAssignments = state.academicUnits
    .flatMap((u) => u.assignments.map((a) => ({ unitId: u.id, ...a })))
    .slice(0, 2);

  const discoveryCount = state.clientProjects.filter((p) => p.stage === 'Discovery').length;
  const activeCount = state.clientProjects.filter((p) => p.stage === 'In Progress').length;
  const reviewCount = state.clientProjects.filter((p) => p.stage === 'Review').length;
  const deliveredCount = state.clientProjects.filter((p) => p.stage === 'Delivered').length;
  const nextActiveClient = state.clientProjects.find((p) => p.stage !== 'Delivered');

  const topIdeas = state.waitlistIdeas.slice(0, 3);

  const leadVenture = state.ventures[0];
  const growthHist = state.growthHistory;
  const growthDeltaLabel = (() => {
    if (growthHist.length >= 2) {
      const prev = growthHist[growthHist.length - 2].value;
      const curr = growthHist[growthHist.length - 1].value;
      if (prev > 0) {
        const pct = Math.round(((curr - prev) / prev) * 1000) / 10;
        return `${pct >= 0 ? '+' : ''}${pct}%`;
      }
    }
    return `${state.ventures.length} active`;
  })();

  const sparklineCoords = (() => {
    if (growthHist.length >= 2) {
      const vals = growthHist.map((g) => g.value);
      const minV = Math.min(...vals);
      const maxV = Math.max(...vals);
      const span = Math.max(1, maxV - minV);
      return vals.map((v, idx) => ({
        x: Math.round((idx / (vals.length - 1)) * 180),
        y: Math.round(36 - ((v - minV) / span) * 28),
      }));
    }
    return [];
  })();

  const previewLifts = state.lifts.slice(0, 2);
  const todayTraining = state.trainingDays.find((d) => d.isToday) ?? state.trainingDays[0];
  const weeklyVolumeLb = state.trainingDays.reduce((sum, d) => sum + (d.volumeLb ?? 0), 0);
  const maxDayLoad = Math.max(
    1,
    ...state.trainingDays.map((d) => (d.volumeLb && d.volumeLb > 0 ? d.volumeLb : (d.distanceKm ?? 0) * 800))
  );

  // Live adherence across today's tasks, study blocks, and weekly training days
  const totalCheckables =
    state.priorityTasks.length + state.studyBlocks.length + state.trainingDays.length;
  const doneCheckables =
    doneCount +
    state.studyBlocks.filter((b) => b.completed).length +
    state.trainingDays.filter((d) => d.completed).length;
  const adherencePct =
    totalCheckables > 0 &&
    (doneCount > 0 ||
      state.studyBlocks.some((b) => b.completed) ||
      state.trainingDays.some((d) => d.completed) ||
      state.workHistory.length > 0)
      ? Math.round((doneCheckables / totalCheckables) * 100)
      : 0;

  const monthLabels = Array.from({ length: 4 }, (_, idx) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (3 - idx));
    return d.toLocaleDateString('en-US', { month: 'short' });
  });

  // 48-cell activity matrix seeded solely from logged wins & completed actions
  const activityEntries = [
    ...state.workHistory.map((w) => ({
      label: `${w.date} · ${w.title}`,
      level: w.tier === 'legendary' ? 5 : w.tier === 'epic' ? 4 : 3,
    })),
    ...state.priorityTasks
      .filter((t) => t.completed)
      .map((t) => ({ label: `Completed · ${t.title}`, level: 4 })),
    ...state.studyBlocks
      .filter((b) => b.completed)
      .map((b) => ({ label: `Study · ${b.title}`, level: 3 })),
    ...state.trainingDays
      .filter((d) => d.completed)
      .map((d) => ({ label: `${d.day} · ${d.title}`, level: 4 })),
  ];

  const heatmapCells = Array.from({ length: 48 }, (_, idx) => {
    const offsetFromEnd = 47 - idx;
    const entry = activityEntries[offsetFromEnd];
    if (entry) {
      return entry;
    }
    return { level: 0, label: 'No activity logged' };
  });

  const burnDownRemainingRatio =
    totalTasks > 0 ? Math.max(0, (totalTasks - doneCount) / totalTasks) : 1;
  const burnDownEndY = Math.round(70 - burnDownRemainingRatio * 62);

  const tagClass = (tag: string) => {
    if (tag === 'Deep Focus') return 'bg-primary-container text-on-primary-container';
    if (tag === 'Admin') return 'bg-warning-container text-on-warning-container';
    if (tag === 'Physical') return 'bg-success-container text-on-success-container';
    return 'bg-surface-container-highest text-on-surface-variant';
  };

  const cellClass = (level: number) => {
    if (level === 0) return 'bg-surface-container-highest';
    if (level === 1) return 'bg-success/30';
    if (level === 2) return 'bg-success/50';
    if (level === 3) return 'bg-success/75';
    if (level === 4) return 'bg-success';
    return 'bg-primary';
  };

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-5 lg:p-gutter-xl flex flex-col gap-4 sm:gap-gutter-lg">
      {/* Top Hero Card: Active Focus Lock */}
      <section aria-label="Active Focus Lock">
        <article
          className={`bg-surface-container rounded-md p-4 sm:p-gutter-lg flex flex-col gap-gutter-md border transition-all ${
            state.focusLockActive
              ? 'border-primary/40 focus-card-glow'
              : 'border-outline-variant'
          }`}
        >
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5 flex-1 min-w-[220px]">
              {editingHero ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!heroTitle.trim()) return;
                    updateSettings({
                      lockedProjectTitle: heroTitle.trim(),
                      lockedProjectDomain: heroDomain.trim() || 'Client Work',
                    });
                    setEditingHero(false);
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input
                    type="text"
                    value={heroTitle}
                    onChange={(e) => setHeroTitle(e.target.value)}
                    placeholder="Locked project title..."
                    className="bg-surface-container-low border border-primary/50 rounded px-3 py-1.5 font-title text-title-sm text-on-surface focus:outline-none"
                  />
                  <input
                    type="text"
                    value={heroDomain}
                    onChange={(e) => setHeroDomain(e.target.value)}
                    placeholder="Domain label..."
                    className="w-36 bg-surface-container-low border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Save locked project"
                    className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingHero(false)}
                    aria-label="Cancel editing locked project"
                    className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container border border-primary/30 font-label text-label-sm">
                      <Lock className="w-3 h-3" />
                      {state.focusLockActive ? 'ACTIVE FOCUS LOCK' : 'FOCUS LOCK PAUSED'}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-surface-container-highest text-on-surface-variant font-label text-label-sm">
                      {state.settings.lockedProjectDomain}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setHeroTitle(state.settings.lockedProjectTitle);
                        setHeroDomain(state.settings.lockedProjectDomain);
                        setEditingHero(true);
                      }}
                      aria-label="Edit locked project"
                      title="Edit locked project"
                      className="inline-flex items-center justify-center w-6 h-6 rounded bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/40 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                  </div>
                  <h1 className="font-display text-display-sm text-on-surface text-balance">
                    {state.settings.lockedProjectTitle}
                  </h1>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
              <div className="sm:text-right">
                <span className="block font-label text-label-sm text-on-surface-variant">
                  Cascading Progress
                </span>
                <span className="font-mono text-mono-lg text-primary tabular-nums">
                  {lockedProjectProgress}%
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTunnelVisionOpen(true)}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container focus-visible:outline-2 focus-visible:outline-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                <Focus className="w-4 h-4" />
                <span>Tunnel Vision Mode</span>
              </button>
            </div>
          </header>

          {/* Cascading Completion Progress Bar */}
          <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${lockedProjectProgress}%` }}
            />
          </div>

          {/* Top 3 Non-Negotiable Priority Tasks */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                Top {totalTasks} Non-Negotiable Priorities
              </span>
              <div className="flex items-center gap-3">
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {doneCount} / {totalTasks} Done
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddTask((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Task</span>
                </button>
              </div>
            </div>

            {showAddTask && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newTaskTitle.trim()) return;
                  addPriorityTask(newTaskTitle, newTaskTag, newTaskDuration);
                  setNewTaskTitle('');
                  setNewTaskDuration('45m');
                  setShowAddTask(false);
                }}
                className="bg-surface-container-low border border-primary/40 rounded p-2.5 grid grid-cols-1 md:grid-cols-5 gap-2"
              >
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="New priority task..."
                  className="md:col-span-2 bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
                />
                <select
                  value={newTaskTag}
                  onChange={(e) => setNewTaskTag(e.target.value as PriorityTask['tag'])}
                  className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="Deep Focus">Deep Focus</option>
                  <option value="Admin">Admin</option>
                  <option value="Physical">Physical</option>
                  <option value="Academic">Academic</option>
                  <option value="Venture">Venture</option>
                </select>
                <input
                  type="text"
                  value={newTaskDuration}
                  onChange={(e) => setNewTaskDuration(e.target.value)}
                  placeholder="Duration (45m)"
                  className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="submit"
                    className="flex-1 px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddTask(false)}
                    className="px-2.5 py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-2">
              {state.priorityTasks.length === 0 ? (
                <div className="bg-surface-container-low border border-dashed border-outline-variant rounded p-4 text-center flex flex-col items-center gap-2">
                  <span className="text-body-sm text-on-surface-variant">
                    No priority tasks added yet. Add your top focus items for today.
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddTask(true)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded bg-primary-container text-on-primary-container font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add First Priority</span>
                  </button>
                </div>
              ) : (
                state.priorityTasks.map((task) => {
                  const isSelected = state.selectedTaskId === task.id;
                  const isEditing = editingTaskId === task.id;

                  if (isEditing) {
                    return (
                      <form
                        key={task.id}
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!editTaskTitle.trim()) return;
                          updatePriorityTask(task.id, {
                            title: editTaskTitle.trim(),
                            tag: editTaskTag,
                            duration: editTaskDuration.trim() || task.duration,
                          });
                          setEditingTaskId(null);
                        }}
                        className="bg-surface-container-high border border-primary/50 rounded p-2.5 grid grid-cols-1 md:grid-cols-5 gap-2 items-center"
                      >
                        <input
                          type="text"
                          value={editTaskTitle}
                          onChange={(e) => setEditTaskTitle(e.target.value)}
                          className="md:col-span-2 bg-surface-container border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                        <select
                          value={editTaskTag}
                          onChange={(e) => setEditTaskTag(e.target.value as PriorityTask['tag'])}
                          className="bg-surface-container border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        >
                          <option value="Deep Focus">Deep Focus</option>
                          <option value="Admin">Admin</option>
                          <option value="Physical">Physical</option>
                          <option value="Academic">Academic</option>
                          <option value="Venture">Venture</option>
                        </select>
                        <input
                          type="text"
                          value={editTaskDuration}
                          onChange={(e) => setEditTaskDuration(e.target.value)}
                          className="bg-surface-container border border-outline-variant rounded px-2.5 py-1 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="submit"
                            className="flex-1 px-2.5 py-1 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingTaskId(null)}
                            className="px-2.5 py-1 rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-sm cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    );
                  }

                  return (
                    <div
                      key={task.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => selectTask(task.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectTask(task.id);
                        }
                      }}
                      className={`group flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 p-3 rounded border cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-surface-container-high border-primary/40'
                          : 'bg-surface-container-low border-outline-variant hover:bg-surface-container-high hover:border-primary/30'
                      }`}
                    >
                      <label
                        className="flex items-center gap-3 cursor-pointer flex-1 min-w-[180px]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => togglePriorityTask(task.id)}
                          className="w-5 h-5 sm:w-4 sm:h-4 rounded-sm bg-surface-container-low border-outline text-primary accent-primary focus:ring-primary cursor-pointer shrink-0"
                        />
                        <span
                          className={`font-body text-body-md truncate ${
                            task.completed
                              ? 'text-on-surface-variant line-through'
                              : 'text-on-surface'
                          }`}
                        >
                          {task.title}
                        </span>
                      </label>
                      <div className="flex items-center gap-2 shrink-0 ml-auto" onClick={(e) => e.stopPropagation()}>
                        <span
                          className={`px-2 py-0.5 rounded-sm font-label text-label-sm whitespace-nowrap ${tagClass(
                            task.tag
                          )}`}
                        >
                          {task.tag}
                        </span>
                        <span
                          className={`font-mono text-mono-sm tabular-nums ${
                            task.completed ? 'text-success' : 'text-on-surface-variant'
                          }`}
                        >
                          {task.completed ? 'Done' : task.duration}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTaskId(task.id);
                            setEditTaskTitle(task.title);
                            setEditTaskTag(task.tag);
                            setEditTaskDuration(task.duration);
                          }}
                          aria-label={`Edit ${task.title}`}
                          className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 text-on-surface-variant hover:text-primary p-1.5 lg:p-1 rounded transition-opacity cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePriorityTask(task.id)}
                          aria-label={`Delete ${task.title}`}
                          className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 text-on-surface-variant hover:text-warning p-1.5 lg:p-1 rounded transition-opacity cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </article>
      </section>

      {/* Middle Grid: 4-Column Domain Snapshot Cards */}
      <section
        aria-label="Domain Snapshots"
        className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        {/* Card 1: School */}
        <article className="h-full bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveRoute('school')}
                className="flex items-center gap-2 hover:text-primary transition-colors cursor-pointer group"
              >
                <GraduationCap className="w-[18px] h-[18px] text-primary" />
                <h2 className="font-title text-title-sm text-on-surface group-hover:text-primary">
                  School
                </h2>
                <ArrowUpRight className="w-3.5 h-3.5 text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <span className="px-2 py-0.5 rounded-sm bg-warning-container text-on-warning-container font-mono text-mono-sm tabular-nums">
                {state.academicUnits.length} {state.academicUnits.length === 1 ? 'unit' : 'units'}
              </span>
            </header>

            {leadUnit ? (
              <div className="bg-surface-container-low border border-outline-variant rounded p-2.5 flex items-center justify-between gap-2">
                <span className="text-body-sm text-on-surface-variant truncate">
                  {leadUnit.nextMilestone}
                </span>
                <span className="font-mono text-mono-sm text-warning tabular-nums shrink-0">
                  {leadUnit.dueLabel}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setActiveRoute('school')}
                className="bg-surface-container-low border border-dashed border-outline-variant rounded p-2.5 flex items-center justify-between text-left hover:border-primary/40 transition-colors cursor-pointer"
              >
                <span className="text-body-sm text-on-surface-variant">No course units yet</span>
                <span className="font-mono text-mono-sm text-primary">Add →</span>
              </button>
            )}

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-body-sm text-on-surface-variant">Degree Progress</span>
                <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {semesterPct}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${semesterPct}%` }} />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
            <span className="font-label text-label-sm text-on-surface-variant">
              Upcoming Assignments
            </span>
            {schoolAssignments.length === 0 ? (
              <span className="text-body-sm text-on-surface-variant">No deliverables tracked yet</span>
            ) : (
              schoolAssignments.map((item) => (
                <label key={item.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => toggleAssignment(item.unitId, item.id)}
                    className="w-3.5 h-3.5 rounded-sm bg-surface-container-low border-outline text-success accent-success cursor-pointer"
                  />
                  <span
                    className={`text-body-sm truncate ${
                      item.completed ? 'text-on-surface-variant line-through' : 'text-on-surface'
                    }`}
                  >
                    {item.title}
                  </span>
                </label>
              ))
            )}
          </div>
        </article>

        {/* Card 2: Ventures */}
        <article className="h-full bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveRoute('ventures')}
                className="flex items-center gap-2 hover:text-success transition-colors cursor-pointer group"
              >
                <Rocket className="w-[18px] h-[18px] text-success" />
                <h2 className="font-title text-title-sm text-on-surface group-hover:text-success">
                  Ventures
                </h2>
                <ArrowUpRight className="w-3.5 h-3.5 text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <span className="font-mono text-mono-sm text-success tabular-nums">
                {totalActiveUsers} Users
              </span>
            </header>

            <div className="bg-surface-container-low border border-outline-variant rounded p-2.5 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-body-sm text-on-surface-variant">Active Users</span>
                <span className="font-mono text-mono-sm text-success tabular-nums">
                  {growthDeltaLabel}
                </span>
              </div>
              {sparklineCoords.length >= 2 ? (
                <svg
                  viewBox="0 0 180 42"
                  className="w-full h-10 overflow-visible"
                  aria-label="Venture active user growth sparkline"
                >
                  <defs>
                    <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d={`${sparklineCoords
                      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`)
                      .join(' ')} L180 42 L0 42 Z`}
                    fill="url(#sparkFill)"
                  />
                  <path
                    d={sparklineCoords
                      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`)
                      .join(' ')}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={sparklineCoords[sparklineCoords.length - 1].x}
                    cy={sparklineCoords[sparklineCoords.length - 1].y}
                    r="3"
                    fill="#10B981"
                  />
                </svg>
              ) : (
                <div className="h-10 flex items-center justify-between text-body-sm text-on-surface-variant">
                  <span>{state.shippedReleases.length} releases logged</span>
                  <span className="font-mono text-mono-sm text-primary">Add data →</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-body-sm text-on-surface-variant truncate">
                  {leadVenture ? leadVenture.milestoneTitle : 'No active milestone'}
                </span>
                <span className="font-mono text-mono-sm text-on-surface tabular-nums shrink-0">
                  {leadVenture ? `${leadVenture.milestonePct}%` : '0%'}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-success rounded-full transition-all duration-300"
                  style={{ width: `${leadVenture ? leadVenture.milestonePct : 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
            <span className="text-body-sm text-on-surface-variant">Shipping Velocity</span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {state.settings.shippingVelocity}
            </span>
          </div>
        </article>

        {/* Card 3: Client Work */}
        <article className="h-full bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveRoute('clients')}
                className="flex items-center gap-2 hover:text-primary transition-colors cursor-pointer group"
              >
                <Briefcase className="w-[18px] h-[18px] text-primary" />
                <h2 className="font-title text-title-sm text-on-surface group-hover:text-primary">
                  Client Work
                </h2>
                <ArrowUpRight className="w-3.5 h-3.5 text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              {pendingScopeCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveRoute('clients')}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-warning-container text-on-warning-container border border-warning/30 font-label text-label-sm whitespace-nowrap cursor-pointer"
                >
                  <AlertTriangle className="w-3 h-3" />
                  <span>Scope Creep</span>
                </button>
              )}
            </header>

            {/* Mini Pipeline Status */}
            <div className="grid grid-cols-4 gap-1 text-center">
              <div className="bg-surface-container-low border border-outline-variant rounded-sm py-1.5 px-1">
                <span className="block font-mono text-mono-md text-on-surface tabular-nums">
                  {discoveryCount}
                </span>
                <span className="block text-[10px] text-on-surface-variant">Discovery</span>
              </div>
              <div className="bg-primary-container/50 border border-primary/40 rounded-sm py-1.5 px-1">
                <span className="block font-mono text-mono-md text-primary tabular-nums">
                  {activeCount}
                </span>
                <span className="block text-[10px] text-on-primary-container">Active</span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-sm py-1.5 px-1">
                <span className="block font-mono text-mono-md text-on-surface tabular-nums">
                  {reviewCount}
                </span>
                <span className="block text-[10px] text-on-surface-variant">Review</span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-sm py-1.5 px-1">
                <span className="block font-mono text-mono-md text-success tabular-nums">
                  {deliveredCount}
                </span>
                <span className="block text-[10px] text-on-surface-variant">Delivered</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-body-sm text-on-surface-variant truncate">
                  {state.settings.lockedProjectTitle}
                </span>
                <span className="font-mono text-mono-sm text-primary tabular-nums">
                  {lockedProjectProgress}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${lockedProjectProgress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
            <span className={`text-body-sm ${pendingScopeCount > 0 ? 'text-warning' : 'text-success'}`}>
              {pendingScopeCount > 0
                ? `+${pendingScopeCount} scope request${pendingScopeCount === 1 ? '' : 's'}`
                : 'Scope aligned'}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums truncate max-w-[130px]">
              {nextActiveClient ? nextActiveClient.statusLabel : 'No active sprints'}
            </span>
          </div>
        </article>

        {/* Card 4: Personal Wellness */}
        <article className="h-full bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveRoute('wellness')}
                className="flex items-center gap-2 hover:text-success transition-colors cursor-pointer group"
              >
                <Dumbbell className="w-[18px] h-[18px] text-success" />
                <h2 className="font-title text-title-sm text-on-surface group-hover:text-success">
                  Personal Wellness
                </h2>
                <ArrowUpRight className="w-3.5 h-3.5 text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <span className="px-2 py-0.5 rounded-sm bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap truncate max-w-[110px]">
                {todayTraining?.title ?? 'Split'}
              </span>
            </header>

            <div className="bg-surface-container-low border border-outline-variant rounded p-2.5 flex flex-col gap-1.5">
              {previewLifts.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setActiveRoute('wellness')}
                  className="text-left text-body-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  No lifts tracked yet — log lifts in Wellness →
                </button>
              ) : (
                previewLifts.map((lift) => (
                  <div key={lift.id} className="flex items-center justify-between text-body-sm gap-2">
                    <span className="text-on-surface truncate">{lift.name}</span>
                    <span
                      className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                        lift.deltaLb > 0 ? 'text-success' : 'text-on-surface-variant'
                      }`}
                    >
                      {lift.weightLb} × {lift.reps}
                      {lift.deltaLb > 0 ? ` (+${lift.deltaLb})` : ''}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 pt-2 border-t border-outline-variant">
            <div className="flex items-center justify-between">
              <span className="text-body-sm text-on-surface-variant">Weekly Volume</span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                {weeklyVolumeLb.toLocaleString()} lb
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 items-end h-9 pt-1">
              {state.trainingDays.map((day) => {
                const load = day.volumeLb && day.volumeLb > 0 ? day.volumeLb : (day.distanceKm ?? 0) * 800;
                const heightPx = day.completed || load > 0
                  ? Math.max(8, Math.round((load / maxDayLoad) * 32))
                  : 6;
                return (
                  <div
                    key={day.id}
                    className={`rounded-sm transition-all ${
                      day.completed
                        ? 'bg-success/80'
                        : day.isToday
                        ? 'bg-primary'
                        : 'bg-surface-container-highest'
                    }`}
                    style={{ height: `${heightPx}px` }}
                    title={`${day.day}: ${day.title}`}
                  />
                );
              })}
            </div>
          </div>
        </article>
      </section>

      {/* Bottom Row: 2-Column Split */}
      <section
        aria-label="Analytics and Idea Waitlist"
        className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch"
      >
        {/* Left: Analytics & Consistency */}
        <article className="h-full bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-5">
          <header className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-headline text-headline-md text-on-surface truncate">
                Analytics &amp; Consistency
              </h2>
              <p className="text-body-sm text-on-surface-variant truncate">
                {hoveredCell ?? 'Study, deep work & gym habit density · 12 weeks'}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="font-mono text-mono-sm text-success tabular-nums">
                {adherencePct}% adherence
              </span>
              <button
                type="button"
                onClick={() => setActiveRoute('history')}
                className="font-mono text-mono-sm text-warning hover:underline cursor-pointer whitespace-nowrap"
              >
                Trophy Vault →
              </button>
            </div>
          </header>

          {/* Activity Heatmap */}
          <div className="bg-surface-container-low border border-outline-variant rounded p-3 flex flex-col gap-2">
            <div
              className="grid grid-cols-12 gap-1.5"
              aria-label="12-week consistency heatmap"
            >
              {heatmapCells.map((cell, idx) => (
                <button
                  key={idx}
                  type="button"
                  onMouseEnter={() => setHoveredCell(cell.label)}
                  onMouseLeave={() => setHoveredCell(null)}
                  onFocus={() => setHoveredCell(cell.label)}
                  onBlur={() => setHoveredCell(null)}
                  aria-label={cell.label}
                  className={`h-3 rounded-sm transition-transform hover:scale-110 cursor-pointer ${cellClass(
                    cell.level
                  )}`}
                />
              ))}
            </div>
            <div className="flex items-center justify-between text-[11px] text-on-surface-variant">
              {monthLabels.map((m, idx) => (
                <span
                  key={m}
                  className={idx === monthLabels.length - 1 ? 'text-primary font-mono' : ''}
                >
                  {m}
                </span>
              ))}
            </div>
          </div>

          {/* Sprint Burn-down Progress Chart */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant">
                Sprint Burn-Down ({state.settings.lockedProjectTitle})
              </span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {Math.max(0, totalTasks - doneCount)} tasks left
              </span>
            </div>
            <svg
              viewBox="0 0 320 76"
              className="w-full h-20 overflow-visible"
              aria-label="Sprint burn-down chart"
            >
              <line x1="0" y1="70" x2="320" y2="70" stroke="#232936" strokeWidth="1" />
              <line
                x1="0"
                y1="35"
                x2="320"
                y2="35"
                stroke="#232936"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1="0"
                y1="8"
                x2="320"
                y2="70"
                stroke="#5B5E68"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              {totalTasks > 0 ? (
                <>
                  <path
                    d={`M0 8 L140 ${Math.round((8 + burnDownEndY) / 2)} L280 ${burnDownEndY}`}
                    fill="none"
                    stroke="#00E5FF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="280" cy={burnDownEndY} r="3.5" fill="#00E5FF" />
                </>
              ) : (
                <line
                  x1="0"
                  y1="70"
                  x2="280"
                  y2="70"
                  stroke="#00E5FF"
                  strokeWidth="2"
                  strokeDasharray="2 4"
                />
              )}
            </svg>
          </div>
        </article>

        {/* Right: Idea Waitlist Incubator */}
        <article className="h-full bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-headline text-headline-md text-on-surface truncate">
                  Idea Waitlist Incubator
                </h2>
                <p className="text-body-sm text-on-surface-variant">
                  Parked ideas ranked by Impact vs. Effort
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoute('waitlist')}
                className="font-mono text-mono-sm text-primary hover:underline tabular-nums shrink-0 cursor-pointer"
              >
                {state.parkedIdeaCount} parked →
              </button>
            </header>

            <div className="flex flex-col gap-2.5">
              {topIdeas.length === 0 ? (
                <div className="bg-surface-container-low border border-dashed border-outline-variant rounded p-5 text-center flex flex-col items-center gap-2">
                  <span className="text-body-sm text-on-surface-variant">
                    No ideas parked yet. Use Quick Capture (Ctrl+K) or open Waitlist to park ideas without breaking focus.
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveRoute('waitlist')}
                    className="px-3 py-1.5 rounded bg-primary-container text-on-primary-container font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                  >
                    Open Idea Waitlist →
                  </button>
                </div>
              ) : (
                topIdeas.map((idea, idx) => (
                  <div
                    key={idea.id}
                    className="bg-surface-container-low border border-outline-variant rounded p-3 flex flex-col gap-2"
                  >
                    <span className="font-title text-title-sm text-on-surface">{idea.title}</span>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-sm font-label text-label-sm whitespace-nowrap ${
                            idea.impact === 'High Impact'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-surface-container-highest text-on-surface-variant'
                          }`}
                        >
                          {idea.impact}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-sm font-label text-label-sm whitespace-nowrap ${
                            idea.effort === 'Low Effort'
                              ? 'bg-primary-container text-on-primary-container'
                              : idea.effort === 'High Effort'
                              ? 'bg-warning-container text-on-warning-container'
                              : 'bg-surface-container-highest text-on-surface-variant'
                          }`}
                        >
                          {idea.effort}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={idea.promoted}
                        onClick={() => promoteIdeaToFocusSlot(idea.id)}
                        className={`shrink-0 px-2.5 py-1 rounded font-label text-label-sm transition-colors whitespace-nowrap cursor-pointer ${
                          idea.promoted
                            ? 'bg-success-container text-on-success-container cursor-default'
                            : idx === 0
                            ? 'bg-primary text-on-primary hover:bg-on-primary-container'
                            : 'bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary/50 hover:text-primary'
                        }`}
                      >
                        {idea.promoted ? 'Promoted ✓' : 'Promote to Focus Slot'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </article>
      </section>
    </main>
  );
};

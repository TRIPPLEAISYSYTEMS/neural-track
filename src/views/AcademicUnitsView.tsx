import React, { useState } from 'react';
import { Flag, Check, Play, Plus, Pencil, Trash2, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { AcademicUnit } from '../types/neuralTrack';

export const AcademicUnitsView: React.FC = () => {
  const {
    state,
    setSettingsOpen,
    addAcademicUnit,
    updateAcademicUnit,
    deleteAcademicUnit,
    toggleAssignment,
    addAssignment,
    deleteAssignment,
    toggleStudyBlock,
    addStudyBlock,
    updateStudyBlock,
    deleteStudyBlock,
    resetTimer,
    toggleTimer,
    pushToast,
  } = useWorkspace();

  const [showAddUnit, setShowAddUnit] = useState(false);
  const [unitCode, setUnitCode] = useState('');
  const [unitTitle, setUnitTitle] = useState('');
  const [unitCredits, setUnitCredits] = useState('4');
  const [unitGradePct, setUnitGradePct] = useState('88');
  const [unitGradeLetter, setUnitGradeLetter] = useState('A-');
  const [unitMilestone, setUnitMilestone] = useState('');
  const [unitDue, setUnitDue] = useState('Next Tue');
  const [unitTone, setUnitTone] = useState<AcademicUnit['tone']>('primary');

  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);
  const [editUnitForm, setEditUnitForm] = useState<Partial<AcademicUnit>>({});

  const [newAssignmentByUnit, setNewAssignmentByUnit] = useState<Record<string, string>>({});

  const [showAddBlock, setShowAddBlock] = useState(false);
  const [blockTitle, setBlockTitle] = useState('');
  const [blockMinutes, setBlockMinutes] = useState('25');

  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editBlockTitle, setEditBlockTitle] = useState('');
  const [editBlockMinutes, setEditBlockMinutes] = useState('25');

  const completedStudyMinutes = state.studyBlocks
    .filter((b) => b.completed)
    .reduce((sum, b) => sum + b.minutes, 0);

  const finishLinePct = Math.min(
    100,
    Math.round(
      (state.settings.degreeCreditsDone / Math.max(1, state.settings.degreeCreditsTotal)) * 1000
    ) / 10
  );

  const badgeTone = (tone: 'warning' | 'primary' | 'success') => {
    if (tone === 'warning') return 'bg-warning-container text-on-warning-container';
    if (tone === 'success') return 'bg-success-container text-on-success-container';
    return 'bg-primary-container text-on-primary-container';
  };

  const textTone = (tone: 'warning' | 'primary' | 'success') => {
    if (tone === 'warning') return 'text-warning';
    if (tone === 'success') return 'text-success';
    return 'text-primary';
  };

  const handleAddUnitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unitTitle.trim() || !unitCode.trim()) return;
    addAcademicUnit({
      code: unitCode.trim().toUpperCase(),
      credits: Math.max(1, Number(unitCredits) || 4),
      title: unitTitle.trim(),
      gradePct: Math.min(100, Math.max(0, Number(unitGradePct) || 85)),
      gradeLetter: unitGradeLetter.trim() || 'B+',
      nextMilestone: unitMilestone.trim() || 'Midterm Review',
      dueLabel: unitDue.trim() || 'TBD',
      tone: unitTone,
    });
    setUnitCode('');
    setUnitTitle('');
    setUnitMilestone('');
    setShowAddUnit(false);
  };

  const handleAddBlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle.trim()) return;
    addStudyBlock(blockTitle, Number(blockMinutes) || 25);
    setBlockTitle('');
    setBlockMinutes('25');
    setShowAddBlock(false);
  };

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-5 lg:p-gutter-xl flex flex-col gap-4 sm:gap-gutter-lg">
      {/* 5-Month Finish Line Hero Banner */}
      <section aria-label="Graduation Finish Line">
        <article className="bg-surface-container border border-primary/40 rounded-md p-4 sm:p-gutter-lg focus-card-glow flex flex-col gap-4">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container border border-primary/30 font-label text-label-sm whitespace-nowrap">
                  <Flag className="w-3.5 h-3.5" />
                  {state.settings.daysRemaining > 0
                    ? `${state.settings.daysRemaining} DAYS TO FINISH LINE`
                    : 'FINISH LINE TRACKER'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-success-container text-on-success-container border border-success/30 font-label text-label-sm whitespace-nowrap">
                  Low-Burnout Mode · {state.settings.dailyStudyFloorMins}m/day floor
                </span>
              </div>
              <h1 className="font-display text-display-sm text-on-surface">
                Final Semester Sprint
              </h1>
              <p className="text-body-md text-on-surface-variant">
                Protect your GPA with minimum-viable daily blocks—no marathon cramming required.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 sm:gap-5 w-full sm:w-auto">
              <div className="sm:text-right">
                <span className="block font-label text-label-sm text-on-surface-variant">
                  Degree Credits
                </span>
                <span className="font-mono text-mono-lg text-primary tabular-nums">
                  {state.settings.degreeCreditsDone} / {state.settings.degreeCreditsTotal}
                </span>
              </div>
              <div className="sm:text-right">
                <span className="block font-label text-label-sm text-on-surface-variant">
                  Days Remaining
                </span>
                <span className="font-mono text-mono-lg text-warning tabular-nums">
                  {state.settings.daysRemaining}d
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Edit graduation targets"
                title="Edit graduation targets in Workspace Settings"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/40 font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit Targets</span>
              </button>
            </div>
          </header>
          <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${finishLinePct}%` }}
            />
          </div>
        </article>
      </section>

      {/* Academic Units Section Header + Add Form */}
      <section aria-label="Academic Units" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">Active Course Units</h2>
            <p className="text-body-sm text-on-surface-variant">
              Edit unit grades, milestones, or add deliverables directly inside each course card
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddUnit((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary/50 hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Course Unit</span>
          </button>
        </div>

        {showAddUnit && (
          <form
            onSubmit={handleAddUnitSubmit}
            className="bg-surface-container border border-primary/40 rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5"
          >
            <input
              type="text"
              value={unitCode}
              onChange={(e) => setUnitCode(e.target.value)}
              placeholder="Code (e.g. CS-450)"
              className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
            />
            <input
              type="text"
              value={unitTitle}
              onChange={(e) => setUnitTitle(e.target.value)}
              placeholder="Course title..."
              className="lg:col-span-2 bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
            />
            <input
              type="text"
              value={unitMilestone}
              onChange={(e) => setUnitMilestone(e.target.value)}
              placeholder="Next milestone..."
              className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
            />
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                max={100}
                value={unitGradePct}
                onChange={(e) => setUnitGradePct(e.target.value)}
                placeholder="%"
                className="w-16 bg-surface-container-low border border-outline-variant rounded px-2 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
              <input
                type="text"
                value={unitGradeLetter}
                onChange={(e) => setUnitGradeLetter(e.target.value)}
                placeholder="Grade"
                className="w-16 bg-surface-container-low border border-outline-variant rounded px-2 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
              <select
                value={unitTone}
                onChange={(e) => setUnitTone(e.target.value as AcademicUnit['tone'])}
                className="flex-1 bg-surface-container-low border border-outline-variant rounded px-2 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="primary">Primary</option>
                <option value="warning">Warning</option>
                <option value="success">Success</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={unitDue}
                onChange={(e) => setUnitDue(e.target.value)}
                placeholder="Due label"
                className="flex-1 min-w-0 bg-surface-container-low border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
              >
                Add
              </button>
            </div>
          </form>
        )}

        {/* 4-Column Academic Units Grid */}
        {state.academicUnits.length === 0 ? (
          <div className="bg-surface-container border border-dashed border-outline-variant rounded-md p-6 text-center flex flex-col items-center gap-2.5">
            <span className="font-title text-title-sm text-on-surface">
              No course units added yet
            </span>
            <p className="text-body-sm text-on-surface-variant max-w-md">
              Add your active courses to track grades, upcoming milestones, and deliverables.
            </p>
            <button
              type="button"
              onClick={() => setShowAddUnit(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Course Unit</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-gutter-md items-stretch">
            {state.academicUnits.map((unit) => {
            const completedCount = unit.assignments.filter((a) => a.completed).length;
            const bonusPct =
              unit.assignments.length > 0 && completedCount === unit.assignments.length ? 3 : 0;
            const displayPct = Math.min(100, unit.gradePct + bonusPct);
            const isEditing = editingUnitId === unit.id;
            const newAssVal = newAssignmentByUnit[unit.id] ?? '';

            return (
              <article
                key={unit.id}
                className="h-full bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-4"
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      updateAcademicUnit(unit.id, editUnitForm);
                      setEditingUnitId(null);
                    }}
                    className="flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Edit Course Unit
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteAcademicUnit(unit.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-warning hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete Unit
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editUnitForm.code ?? ''}
                        onChange={(e) =>
                          setEditUnitForm((f) => ({ ...f, code: e.target.value }))
                        }
                        placeholder="Code"
                        className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                      <select
                        value={editUnitForm.tone ?? 'primary'}
                        onChange={(e) =>
                          setEditUnitForm((f) => ({
                            ...f,
                            tone: e.target.value as AcademicUnit['tone'],
                          }))
                        }
                        className="bg-surface-container-low border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                      >
                        <option value="primary">Primary</option>
                        <option value="warning">Warning</option>
                        <option value="success">Success</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={editUnitForm.title ?? ''}
                      onChange={(e) => setEditUnitForm((f) => ({ ...f, title: e.target.value }))}
                      placeholder="Unit title"
                      className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={editUnitForm.gradePct ?? 85}
                        onChange={(e) =>
                          setEditUnitForm((f) => ({ ...f, gradePct: Number(e.target.value) }))
                        }
                        placeholder="Grade %"
                        className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editUnitForm.gradeLetter ?? ''}
                        onChange={(e) =>
                          setEditUnitForm((f) => ({ ...f, gradeLetter: e.target.value }))
                        }
                        placeholder="Letter"
                        className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editUnitForm.nextMilestone ?? ''}
                        onChange={(e) =>
                          setEditUnitForm((f) => ({ ...f, nextMilestone: e.target.value }))
                        }
                        placeholder="Next milestone"
                        className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editUnitForm.dueLabel ?? ''}
                        onChange={(e) =>
                          setEditUnitForm((f) => ({ ...f, dueLabel: e.target.value }))
                        }
                        placeholder="Due label"
                        className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="submit"
                        className="flex-1 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingUnitId(null)}
                        className="px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant font-label text-label-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex flex-col gap-3">
                      <header className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-mono-sm ${
                            unit.tone === 'success' ? 'text-success' : 'text-primary'
                          }`}
                        >
                          {unit.code}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-sm font-mono text-mono-sm tabular-nums ${badgeTone(
                              unit.tone
                            )}`}
                          >
                            {displayPct}% ({unit.gradeLetter})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUnitId(unit.id);
                              setEditUnitForm({
                                code: unit.code,
                                title: unit.title,
                                gradePct: unit.gradePct,
                                gradeLetter: unit.gradeLetter,
                                nextMilestone: unit.nextMilestone,
                                dueLabel: unit.dueLabel,
                                tone: unit.tone,
                              });
                            }}
                            aria-label={`Edit ${unit.code}`}
                            className="p-1 rounded text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </header>
                      <h3 className="font-title text-title-sm text-on-surface">{unit.title}</h3>
                      <div className="bg-surface-container-low border border-outline-variant rounded p-2.5 flex items-center justify-between gap-2">
                        <span className="text-body-sm text-on-surface-variant truncate">
                          {unit.nextMilestone}
                        </span>
                        <span
                          className={`font-mono text-mono-sm tabular-nums shrink-0 ${textTone(
                            unit.tone
                          )}`}
                        >
                          {unit.dueLabel}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            unit.tone === 'success' ? 'bg-success' : 'bg-primary'
                          }`}
                          style={{ width: `${displayPct}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
                      {unit.assignments.map((assignment) => (
                        <div
                          key={assignment.id}
                          className="group flex items-center justify-between gap-2"
                        >
                          <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={assignment.completed}
                              onChange={() => toggleAssignment(unit.id, assignment.id)}
                              className="w-3.5 h-3.5 rounded-sm bg-surface-container-low border-outline text-primary accent-primary cursor-pointer shrink-0"
                            />
                            <span
                              className={`text-body-sm truncate ${
                                assignment.completed
                                  ? 'text-on-surface-variant line-through'
                                  : 'text-on-surface'
                              }`}
                            >
                              {assignment.title}
                            </span>
                          </label>
                          <button
                            type="button"
                            onClick={() => deleteAssignment(unit.id, assignment.id)}
                            aria-label={`Remove assignment ${assignment.title}`}
                            className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 text-on-surface-variant hover:text-warning p-1 lg:p-0.5 cursor-pointer transition-opacity shrink-0"
                          >
                            <X className="w-3.5 h-3.5 lg:w-3 lg:h-3" />
                          </button>
                        </div>
                      ))}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!newAssVal.trim()) return;
                          addAssignment(unit.id, newAssVal);
                          setNewAssignmentByUnit((prev) => ({ ...prev, [unit.id]: '' }));
                        }}
                        className="flex items-center gap-1.5 mt-1"
                      >
                        <input
                          type="text"
                          value={newAssVal}
                          onChange={(e) =>
                            setNewAssignmentByUnit((prev) => ({
                              ...prev,
                              [unit.id]: e.target.value,
                            }))
                          }
                          placeholder="+ Add deliverable..."
                          className="flex-1 min-w-0 bg-surface-container-low border border-outline-variant rounded px-2 py-1 text-[12px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
                        />
                        {newAssVal.trim() && (
                          <button
                            type="submit"
                            className="px-2 py-1 rounded bg-primary text-on-primary font-label text-[11px] cursor-pointer"
                          >
                            Add
                          </button>
                        )}
                      </form>
                    </div>
                  </>
                )}
              </article>
            );
          })}
          </div>
        )}
      </section>

      {/* Low-Friction Study Blocks + 5-Month Milestone Map */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Low-Friction Study Queue
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                25-minute micro-blocks designed for low-energy days
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {completedStudyMinutes > 0
                  ? `${completedStudyMinutes}m / ${state.settings.dailyStudyFloorMins}m done`
                  : `${state.settings.dailyStudyFloorMins}m today`}
              </span>
              <button
                type="button"
                onClick={() => setShowAddBlock((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary/50 hover:text-primary cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Block</span>
              </button>
            </div>
          </header>

          {showAddBlock && (
            <form
              onSubmit={handleAddBlockSubmit}
              className="bg-surface-container-low border border-primary/30 rounded p-2.5 flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                value={blockTitle}
                onChange={(e) => setBlockTitle(e.target.value)}
                placeholder="Micro-block topic..."
                className="flex-1 min-w-[160px] bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
              <input
                type="number"
                min={5}
                max={120}
                value={blockMinutes}
                onChange={(e) => setBlockMinutes(e.target.value)}
                className="w-20 bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
              >
                Save
              </button>
            </form>
          )}

          <div className="flex flex-col gap-2">
            {state.studyBlocks.length === 0 ? (
              <div className="bg-surface-container-low border border-dashed border-outline-variant rounded p-4 text-center">
                <span className="text-body-sm text-on-surface-variant">
                  No study blocks queued yet. Click &ldquo;Add Block&rdquo; above or use Quick Capture.
                </span>
              </div>
            ) : (
              state.studyBlocks.map((block) => {
              const isEditingBlock = editingBlockId === block.id;
              if (isEditingBlock) {
                return (
                  <form
                    key={block.id}
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!editBlockTitle.trim()) return;
                      updateStudyBlock(block.id, {
                        title: editBlockTitle.trim(),
                        minutes: Math.max(5, Number(editBlockMinutes) || block.minutes),
                      });
                      setEditingBlockId(null);
                    }}
                    className="bg-surface-container-low border border-primary/40 rounded p-2.5 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={editBlockTitle}
                      onChange={(e) => setEditBlockTitle(e.target.value)}
                      className="flex-1 min-w-0 bg-surface-container border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                    <input
                      type="number"
                      min={5}
                      max={180}
                      value={editBlockMinutes}
                      onChange={(e) => setEditBlockMinutes(e.target.value)}
                      className="w-16 bg-surface-container border border-outline-variant rounded px-2 py-1 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Save study block"
                      className="w-7 h-7 rounded bg-primary text-on-primary inline-flex items-center justify-center cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingBlockId(null)}
                      aria-label="Cancel study block edit"
                      className="w-7 h-7 rounded bg-surface-container border border-outline-variant text-on-surface-variant inline-flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </form>
                );
              }

              return (
                <div
                  key={block.id}
                  className={`group border rounded p-3 flex items-center justify-between gap-3 transition-colors ${
                    block.completed
                      ? 'bg-success-container/20 border-success/40'
                      : 'bg-surface-container-low border-outline-variant'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleStudyBlock(block.id)}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                        block.completed
                          ? 'bg-success border-success text-on-success'
                          : 'border-outline bg-surface-container'
                      }`}
                    >
                      {block.completed && <Check className="w-3 h-3" />}
                    </span>
                    <span
                      className={`text-body-md truncate ${
                        block.completed ? 'text-on-surface-variant line-through' : 'text-on-surface'
                      }`}
                    >
                      {block.title}
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!block.completed && (
                      <button
                        type="button"
                        onClick={() => {
                          resetTimer(block.minutes);
                          toggleTimer();
                          pushToast(`Started ${block.minutes}m timer for study block`, 'primary');
                        }}
                        title="Start Pomodoro timer for this block"
                        className="inline-flex items-center justify-center w-6 h-6 rounded-sm bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/40 cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                      </button>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-sm font-mono text-mono-sm ${
                        block.minutes >= 25
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-surface-container-highest text-on-surface-variant'
                      }`}
                    >
                      {block.minutes}m
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlockId(block.id);
                        setEditBlockTitle(block.title);
                        setEditBlockMinutes(String(block.minutes));
                      }}
                      aria-label={`Edit ${block.title}`}
                      className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 lg:p-1 text-on-surface-variant hover:text-primary transition-opacity cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteStudyBlock(block.id)}
                      aria-label={`Delete ${block.title}`}
                      className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 lg:p-1 text-on-surface-variant hover:text-warning transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
            )}
          </div>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Degree &amp; Milestone Summary
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Live progress across enrolled credits &amp; unit deadlines
              </p>
            </div>
            <span className="font-mono text-mono-sm text-success tabular-nums">
              {finishLinePct}% complete
            </span>
          </header>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between p-3 rounded bg-primary-container/30 border border-primary/30">
              <span className="font-title text-title-sm text-on-surface">
                Active Course Load
              </span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {state.academicUnits.reduce((s, u) => s + u.credits, 0)} Credits Enrolled
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded bg-surface-container-low border border-outline-variant">
              <span className="font-title text-title-sm text-on-surface-variant">
                Remaining to Finish Line
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {Math.max(0, state.settings.degreeCreditsTotal - state.settings.degreeCreditsDone)} Credits Left
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded bg-surface-container-low border border-outline-variant">
              <span className="font-title text-title-sm text-on-surface-variant truncate pr-2">
                {state.academicUnits[0]
                  ? `Next: ${state.academicUnits[0].code.split(' · ')[0]} · ${state.academicUnits[0].nextMilestone}`
                  : 'Next Milestone'}
              </span>
              <span className="font-mono text-mono-sm text-success shrink-0">
                {state.academicUnits[0] ? state.academicUnits[0].dueLabel : 'None set'}
              </span>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
};


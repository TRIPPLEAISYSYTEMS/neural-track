import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, Plus, Pencil, Trash2, RotateCcw, Check, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ClientProject, PipelineStage, ScopeCreepItem } from '../types/neuralTrack';

export const ClientPipelineView: React.FC = () => {
  const {
    state,
    addClientProject,
    updateClientProject,
    deleteClientProject,
    advanceClientProject,
    resolveScopeCreep,
    addScopeCreep,
    updateScopeCreep,
    deleteScopeCreep,
    lockedProjectProgress,
    pendingScopeHours,
  } = useWorkspace();

  const [showAddProject, setShowAddProject] = useState(false);
  const [projTitle, setProjTitle] = useState('');
  const [projClient, setProjClient] = useState('');
  const [projHours, setProjHours] = useState('20');
  const [projStage, setProjStage] = useState<PipelineStage>('Discovery');
  const [projStatus, setProjStatus] = useState('Spec shared');

  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [editProjForm, setEditProjForm] = useState<Partial<ClientProject>>({});

  const [showAddScope, setShowAddScope] = useState(false);
  const [scopeTitle, setScopeTitle] = useState('');
  const [scopeClient, setScopeClient] = useState('');
  const [scopeHours, setScopeHours] = useState('4');

  const [editingScopeId, setEditingScopeId] = useState<string | null>(null);
  const [editScopeForm, setEditScopeForm] = useState<Partial<ScopeCreepItem>>({});

  const stages: {
    key: PipelineStage;
    labelClass: string;
    borderClass: string;
    countClass: string;
  }[] = [
    {
      key: 'Discovery',
      labelClass: 'text-on-surface-variant',
      borderClass: 'border-outline-variant',
      countClass: 'text-on-surface',
    },
    {
      key: 'In Progress',
      labelClass: 'text-primary',
      borderClass: 'border-primary/40',
      countClass: 'text-primary',
    },
    {
      key: 'Review',
      labelClass: 'text-warning',
      borderClass: 'border-outline-variant',
      countClass: 'text-warning',
    },
    {
      key: 'Delivered',
      labelClass: 'text-success',
      borderClass: 'border-outline-variant',
      countClass: 'text-success',
    },
  ];

  const handleAddProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) return;
    addClientProject({
      title: projTitle.trim(),
      client: projClient.trim() || 'New Client',
      effortHours: Math.max(1, Number(projHours) || 16),
      stage: projStage,
      statusLabel: projStatus.trim() || 'Active',
      signedOff: projStage === 'Delivered',
      progress: projStage === 'In Progress' ? 25 : undefined,
    });
    setProjTitle('');
    setProjClient('');
    setProjHours('20');
    setShowAddProject(false);
  };

  const handleAddScopeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scopeTitle.trim()) return;
    addScopeCreep(scopeTitle, scopeClient, Number(scopeHours) || 3);
    setScopeTitle('');
    setShowAddScope(false);
  };

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-5 lg:p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-display-sm text-on-surface">
            Client Pipeline &amp; Scope Tracker
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Track delivery stages, sprint capacity, and out-of-scope requests before they derail timelines.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddProject((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {showAddProject && (
        <form
          onSubmit={handleAddProjectSubmit}
          className="bg-surface-container border border-primary/40 rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5"
        >
          <input
            type="text"
            value={projTitle}
            onChange={(e) => setProjTitle(e.target.value)}
            placeholder="Project title..."
            className="lg:col-span-2 bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
          />
          <input
            type="text"
            value={projClient}
            onChange={(e) => setProjClient(e.target.value)}
            placeholder="Client name..."
            className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
          />
          <input
            type="number"
            min={1}
            value={projHours}
            onChange={(e) => setProjHours(e.target.value)}
            placeholder="Effort (hrs)"
            className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
          />
          <select
            value={projStage}
            onChange={(e) => setProjStage(e.target.value as PipelineStage)}
            className="bg-surface-container-low border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="Discovery">Discovery</option>
            <option value="In Progress">In Progress</option>
            <option value="Review">Review</option>
            <option value="Delivered">Delivered</option>
          </select>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={projStatus}
              onChange={(e) => setProjStatus(e.target.value)}
              placeholder="Status note"
              className="flex-1 min-w-0 bg-surface-container-low border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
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

      {/* 4-Column Pipeline Board */}
      <section
        aria-label="Client Pipeline Stages"
        className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        {stages.map((stage) => {
          const items = state.clientProjects.filter((p) => p.stage === stage.key);
          const displayCount = items.length;
          return (
            <div
              key={stage.key}
              className={`bg-surface-container border ${stage.borderClass} rounded-md p-4 flex flex-col gap-3`}
            >
              <header className="flex items-center justify-between">
                <span className={`font-label text-label-sm uppercase ${stage.labelClass}`}>
                  {stage.key}
                </span>
                <span className={`font-mono text-mono-sm tabular-nums ${stage.countClass}`}>
                  {displayCount}
                </span>
              </header>

              {items.length === 0 && (
                <div className="bg-surface-container-low/60 border border-dashed border-outline-variant rounded p-3 text-center">
                  <span className="text-body-sm text-on-surface-variant">
                    No {stage.key.toLowerCase()} projects
                  </span>
                </div>
              )}

              {items.map((proj) => {
                const effectiveProgress = proj.isLocked ? lockedProjectProgress : proj.progress;
                const isEditing = editingProjId === proj.id;

                if (isEditing) {
                  return (
                    <form
                      key={proj.id}
                      onSubmit={(e) => {
                        e.preventDefault();
                        updateClientProject(proj.id, editProjForm);
                        setEditingProjId(null);
                      }}
                      className="bg-surface-container-high border border-primary/50 rounded p-3 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-sm text-primary uppercase">
                          Edit Project
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            deleteClientProject(proj.id);
                            setEditingProjId(null);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-mono text-warning hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editProjForm.title ?? ''}
                        onChange={(e) =>
                          setEditProjForm((f) => ({ ...f, title: e.target.value }))
                        }
                        placeholder="Title"
                        className="bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={editProjForm.client ?? ''}
                          onChange={(e) =>
                            setEditProjForm((f) => ({ ...f, client: e.target.value }))
                          }
                          placeholder="Client"
                          className="bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                        <input
                          type="number"
                          min={1}
                          value={editProjForm.effortHours ?? 16}
                          onChange={(e) =>
                            setEditProjForm((f) => ({ ...f, effortHours: Number(e.target.value) }))
                          }
                          placeholder="Hours"
                          className="bg-surface-container border border-outline-variant rounded px-2 py-1 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <select
                          value={editProjForm.stage ?? proj.stage}
                          onChange={(e) =>
                            setEditProjForm((f) => ({
                              ...f,
                              stage: e.target.value as PipelineStage,
                            }))
                          }
                          className="bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        >
                          <option value="Discovery">Discovery</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Review">Review</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                        <input
                          type="text"
                          value={editProjForm.statusLabel ?? ''}
                          onChange={(e) =>
                            setEditProjForm((f) => ({ ...f, statusLabel: e.target.value }))
                          }
                          placeholder="Status label"
                          className="bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-[12px] text-on-surface-variant cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editProjForm.signedOff)}
                          onChange={(e) =>
                            setEditProjForm((f) => ({ ...f, signedOff: e.target.checked }))
                          }
                          className="w-3.5 h-3.5 accent-success"
                        />
                        <span>Mark Signed Off</span>
                      </label>
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="submit"
                          className="flex-1 py-1 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProjId(null)}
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
                    key={proj.id}
                    className={`group rounded p-3 flex flex-col gap-2 border ${
                      proj.isLocked
                        ? 'bg-surface-container-high border-primary/40'
                        : 'bg-surface-container-low border-outline-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-title-sm text-on-surface truncate">
                        {proj.title}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {proj.isLocked && effectiveProgress !== undefined && (
                          <span className="font-mono text-mono-sm text-primary tabular-nums">
                            {effectiveProgress}%
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProjId(proj.id);
                            setEditProjForm({
                              title: proj.title,
                              client: proj.client,
                              effortHours: proj.effortHours,
                              stage: proj.stage,
                              statusLabel: proj.statusLabel,
                              signedOff: proj.signedOff,
                            });
                          }}
                          aria-label={`Edit ${proj.title}`}
                          className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1 text-on-surface-variant hover:text-primary transition-opacity cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <span className="text-body-sm text-on-surface-variant">
                      {proj.client} · {proj.signedOff ? 'Signed off' : `${proj.effortHours}h scope`}
                    </span>
                    {proj.isLocked && effectiveProgress !== undefined ? (
                      <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${effectiveProgress}%` }}
                        />
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-mono-sm ${
                            stage.key === 'Review'
                              ? 'text-warning'
                              : stage.key === 'Delivered'
                              ? 'text-success'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          {proj.statusLabel}
                        </span>
                        {stage.key !== 'Delivered' && (
                          <button
                            type="button"
                            onClick={() => advanceClientProject(proj.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-mono text-primary hover:underline cursor-pointer"
                          >
                            Advance
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </section>

      {/* Scope Creep Radar */}
      <section className="bg-surface-container border border-warning/40 rounded-md p-4 sm:p-gutter-lg flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning shrink-0" />
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Scope Creep Radar</h2>
              <p className="text-body-sm text-on-surface-variant">
                Out-of-scope requests flagged for formal add-on scoping before implementation
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-sm bg-warning-container text-on-warning-container font-mono text-mono-sm tabular-nums">
              +{pendingScopeHours}h Out-of-Scope
            </span>
            <button
              type="button"
              onClick={() => setShowAddScope((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-warning/60 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Flag Scope
            </button>
          </div>
        </header>

        {showAddScope && (
          <form
            onSubmit={handleAddScopeSubmit}
            className="bg-surface-container-low border border-warning/30 rounded p-3 grid grid-cols-1 md:grid-cols-4 gap-2.5"
          >
            <input
              type="text"
              value={scopeTitle}
              onChange={(e) => setScopeTitle(e.target.value)}
              placeholder="Out-of-scope request..."
              className="md:col-span-2 bg-surface-container border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-warning focus:outline-none"
            />
            <input
              type="text"
              value={scopeClient}
              onChange={(e) => setScopeClient(e.target.value)}
              placeholder="Client name"
              className="bg-surface-container border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-warning focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={scopeHours}
                onChange={(e) => setScopeHours(e.target.value)}
                placeholder="Hrs"
                className="w-20 bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-warning focus:outline-none"
              />
              <button
                type="submit"
                className="flex-1 px-3 py-1.5 rounded bg-warning text-on-warning font-label text-label-sm cursor-pointer"
              >
                Add
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {state.scopeCreepItems.length === 0 ? (
            <div className="lg:col-span-2 bg-surface-container-low border border-dashed border-outline-variant rounded p-4 text-center">
              <span className="text-body-sm text-on-surface-variant">
                No out-of-scope requests flagged. Use &ldquo;Flag Scope&rdquo; above if new unbudgeted work appears.
              </span>
            </div>
          ) : null}
          {state.scopeCreepItems.map((item, idx) => {
            const isEditingScope = editingScopeId === item.id;
            if (isEditingScope) {
              return (
                <form
                  key={item.id}
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateScopeCreep(item.id, editScopeForm);
                    setEditingScopeId(null);
                  }}
                  className="bg-surface-container-low border border-warning/50 rounded p-3 flex flex-col gap-2"
                >
                  <input
                    type="text"
                    value={editScopeForm.title ?? ''}
                    onChange={(e) =>
                      setEditScopeForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="Request title"
                    className="bg-surface-container border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-warning focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={editScopeForm.client ?? ''}
                      onChange={(e) =>
                        setEditScopeForm((f) => ({ ...f, client: e.target.value }))
                      }
                      placeholder="Client"
                      className="bg-surface-container border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-warning focus:outline-none"
                    />
                    <input
                      type="number"
                      min={1}
                      value={editScopeForm.hours ?? 1}
                      onChange={(e) => {
                        const hrs = Math.max(1, Number(e.target.value) || 1);
                        setEditScopeForm((f) => ({ ...f, hours: hrs }));
                      }}
                      placeholder="Hours"
                      className="bg-surface-container border border-outline-variant rounded px-2.5 py-1 font-mono text-body-sm text-on-surface focus:border-warning focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-warning text-on-warning font-label text-label-sm cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingScopeId(null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-sm cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  </div>
                </form>
              );
            }

            return (
              <div
                key={item.id}
                className="group bg-surface-container-low border border-outline-variant rounded p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-title text-title-sm text-on-surface truncate">
                    {item.title}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    {item.client} · Est. +{item.hours}h
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {item.status === 'pending' ? (
                    idx % 2 === 0 ? (
                      <button
                        type="button"
                        onClick={() => resolveScopeCreep(item.id, 'add-on-scoped')}
                        className="px-3 py-1.5 rounded bg-warning text-on-warning font-label text-label-sm hover:opacity-90 cursor-pointer whitespace-nowrap"
                      >
                        Log Formal Add-On
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => resolveScopeCreep(item.id, 'deferred')}
                        className="px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-warning/60 cursor-pointer whitespace-nowrap"
                      >
                        Defer to Phase 3
                      </button>
                    )
                  ) : (
                    <>
                      <span
                        className={`px-2.5 py-1 rounded-sm font-mono text-mono-sm whitespace-nowrap ${
                          item.status === 'add-on-scoped'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-surface-container-highest text-on-surface-variant'
                        }`}
                      >
                        {item.status === 'add-on-scoped'
                          ? 'Add-On Scoped'
                          : 'Deferred · Phase 3'}
                      </span>
                      <button
                        type="button"
                        onClick={() => resolveScopeCreep(item.id, 'pending')}
                        title="Reopen scope item"
                        aria-label={`Reopen ${item.title}`}
                        className="p-1 text-on-surface-variant hover:text-warning cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingScopeId(item.id);
                      setEditScopeForm({
                        title: item.title,
                        client: item.client,
                        hours: item.hours,
                      });
                    }}
                    aria-label={`Edit ${item.title}`}
                    className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-primary transition-opacity cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteScopeCreep(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-warning transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};


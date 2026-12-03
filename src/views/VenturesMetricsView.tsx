import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { VentureProduct, ShippedRelease } from '../types/neuralTrack';

export const VenturesMetricsView: React.FC = () => {
  const {
    state,
    totalActiveUsers,
    setSettingsOpen,
    addVenture,
    updateVenture,
    deleteVenture,
    logRelease,
    updateRelease,
    deleteRelease,
  } = useWorkspace();

  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  // Add Release state
  const [showAddRelease, setShowAddRelease] = useState(false);
  const [releaseTitle, setReleaseTitle] = useState('');
  const [releaseVenture, setReleaseVenture] = useState(state.ventures[0]?.name ?? '');
  const [releaseImpact, setReleaseImpact] = useState('');

  // Edit Release state
  const [editingReleaseId, setEditingReleaseId] = useState<string | null>(null);
  const [editReleaseForm, setEditReleaseForm] = useState<Partial<ShippedRelease>>({});

  // Add Venture state
  const [showAddVenture, setShowAddVenture] = useState(false);
  const [ventureName, setVentureName] = useState('');
  const [ventureUsers, setVentureUsers] = useState('0');
  const [ventureMilestone, setVentureMilestone] = useState('v1.0 Launch');
  const [venturePct, setVenturePct] = useState('0');
  const [ventureTone, setVentureTone] = useState<VentureProduct['tone']>('primary');

  // Edit Venture state
  const [editingVentureId, setEditingVentureId] = useState<string | null>(null);
  const [editVentureForm, setEditVentureForm] = useState<Partial<VentureProduct>>({});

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
    return `${state.ventures.length} tracked`;
  })();

  const points = (() => {
    if (growthHist.length >= 2) {
      const vals = growthHist.map((g) => g.value);
      const minV = Math.min(...vals);
      const maxV = Math.max(...vals);
      const span = Math.max(1, maxV - minV);
      return vals.map((v, idx) => ({
        x: Math.round((idx / (vals.length - 1)) * 540),
        y: Math.round(130 - ((v - minV) / span) * 108),
      }));
    }
    return [];
  })();

  const handleReleaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!releaseTitle.trim()) return;
    logRelease(
      releaseTitle,
      releaseVenture || state.ventures[0]?.name || 'General Venture',
      releaseImpact || '+1 milestone'
    );
    setReleaseTitle('');
    setReleaseImpact('');
    setShowAddRelease(false);
  };

  const handleAddVentureSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ventureName.trim()) return;
    addVenture({
      name: ventureName.trim(),
      activeUsers: Math.max(0, Number(ventureUsers) || 0),
      milestoneTitle: ventureMilestone.trim() || 'v1.0 Milestone',
      milestonePct: Math.min(100, Math.max(0, Number(venturePct) || 0)),
      tone: ventureTone,
    });
    setVentureName('');
    setVentureUsers('25');
    setVentureMilestone('v1.0 Launch');
    setVenturePct('40');
    setShowAddVenture(false);
  };

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-5 lg:p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-display-sm text-on-surface">
            Ventures &amp; Product Metrics
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Live adoption telemetry, shipping velocity, and product milestones across solo ventures.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/40 font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit KPIs</span>
          </button>
          <span className="px-3 py-1.5 rounded bg-surface-container border border-outline-variant font-mono text-mono-sm text-on-surface">
            {state.ventures.length} Active Products
          </span>
        </div>
      </div>

      {/* 4-Column Product KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-gutter-md">
        <article className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-2">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Active Product Users
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-mono-lg text-success tabular-nums">
              {totalActiveUsers}
            </span>
            <span className="font-mono text-mono-sm text-success">{growthDeltaLabel}</span>
          </div>
        </article>
        <article className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-2">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Shipping Velocity
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-mono-lg text-primary tabular-nums">
              {state.settings.shippingVelocity}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {state.shippedReleases.length} shipped
            </span>
          </div>
        </article>
        <article className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-2">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Avg Cycle Time
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-mono-lg text-on-surface tabular-nums">
              {state.settings.avgCycleTime}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant">Target metric</span>
          </div>
        </article>
        <article className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-2">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Shipped Releases
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-mono-lg text-on-surface tabular-nums">
              {state.shippedReleases.length}
            </span>
            <span className="font-mono text-mono-sm text-primary">Total logged</span>
          </div>
        </article>
      </section>

      {/* Adoption Trajectory + Active Venture Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
        <article className="lg:col-span-2 bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col justify-between gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Active User Growth Trajectory
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                {hoveredMonth !== null && state.growthHistory[hoveredMonth]
                  ? `${state.growthHistory[hoveredMonth].month}: ${state.growthHistory[
                      hoveredMonth
                    ].value.toLocaleString()} active users`
                  : 'Combined solo venture active user adoption'}
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-sm bg-success-container text-on-success-container font-mono text-mono-sm tabular-nums">
              Target: {state.settings.activeUsersTarget} Users
            </span>
          </header>
          {points.length >= 2 ? (
            <svg
              viewBox="0 0 540 160"
              className="w-full h-44 overflow-visible"
              aria-label="Active user growth chart"
            >
              <defs>
                <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="140" x2="540" y2="140" stroke="#232936" strokeWidth="1" />
              <line
                x1="0"
                y1="95"
                x2="540"
                y2="95"
                stroke="#232936"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1="0"
                y1="50"
                x2="540"
                y2="50"
                stroke="#232936"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <path
                d={`${points
                  .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`)
                  .join(' ')} L540 140 L0 140 Z`}
                fill="url(#growthGrad)"
              />
              <path
                d={points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ')}
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {points.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredMonth === i ? 6 : 4}
                  fill="#10B981"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredMonth(i)}
                  onMouseLeave={() => setHoveredMonth(null)}
                />
              ))}
            </svg>
          ) : (
            <div className="h-44 bg-surface-container-low border border-dashed border-outline-variant rounded flex flex-col items-center justify-center text-center px-4 gap-2">
              <span className="font-title text-title-sm text-on-surface">
                {totalActiveUsers > 0
                  ? `${totalActiveUsers} active users currently tracked`
                  : 'No adoption trajectory data yet'}
              </span>
              <span className="text-body-sm text-on-surface-variant max-w-sm">
                Add ventures on the right and log shipped releases below to track live product adoption.
              </span>
            </div>
          )}
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-on-surface">Active Ventures</h2>
              <button
                type="button"
                onClick={() => setShowAddVenture((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-success/50 hover:text-success cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </header>

            {showAddVenture && (
              <form
                onSubmit={handleAddVentureSubmit}
                className="bg-surface-container-low border border-success/40 rounded p-3 flex flex-col gap-2"
              >
                <input
                  type="text"
                  value={ventureName}
                  onChange={(e) => setVentureName(e.target.value)}
                  placeholder="Product name..."
                  className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-success focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={ventureUsers}
                    onChange={(e) => setVentureUsers(e.target.value)}
                    placeholder="Active Users"
                    className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-success focus:outline-none"
                  />
                  <select
                    value={ventureTone}
                    onChange={(e) => setVentureTone(e.target.value as VentureProduct['tone'])}
                    className="bg-surface-container border border-outline-variant rounded px-2 py-1.5 text-body-sm text-on-surface focus:border-success focus:outline-none"
                  >
                    <option value="success">Success</option>
                    <option value="primary">Primary</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={ventureMilestone}
                    onChange={(e) => setVentureMilestone(e.target.value)}
                    placeholder="Milestone"
                    className="col-span-2 bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-success focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={venturePct}
                    onChange={(e) => setVenturePct(e.target.value)}
                    placeholder="%"
                    className="bg-surface-container border border-outline-variant rounded px-2 py-1.5 font-mono text-body-sm text-on-surface focus:border-success focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 rounded bg-success text-on-success font-label text-label-sm cursor-pointer"
                  >
                    Add Venture
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddVenture(false)}
                    className="px-2.5 py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-col gap-3">
              {state.ventures.length === 0 ? (
                <div className="bg-surface-container-low border border-dashed border-outline-variant rounded p-4 text-center">
                  <span className="text-body-sm text-on-surface-variant">
                    No active ventures yet. Click &ldquo;Add&rdquo; above to track your first product.
                  </span>
                </div>
              ) : (
                state.ventures.map((venture) => {
                const isEditing = editingVentureId === venture.id;
                if (isEditing) {
                  return (
                    <form
                      key={venture.id}
                      onSubmit={(e) => {
                        e.preventDefault();
                        updateVenture(venture.id, editVentureForm);
                        setEditingVentureId(null);
                      }}
                      className="bg-surface-container-low border border-primary/40 rounded p-3 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-sm text-primary uppercase">
                          Edit Venture
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            deleteVenture(venture.id);
                            setEditingVentureId(null);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-mono text-warning hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editVentureForm.name ?? ''}
                        onChange={(e) =>
                          setEditVentureForm((f) => ({ ...f, name: e.target.value }))
                        }
                        placeholder="Venture name"
                        className="bg-surface-container border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min={0}
                          value={editVentureForm.activeUsers ?? 0}
                          onChange={(e) =>
                            setEditVentureForm((f) => ({
                              ...f,
                              activeUsers: Number(e.target.value),
                            }))
                          }
                          placeholder="Active Users"
                          className="bg-surface-container border border-outline-variant rounded px-2.5 py-1 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                        <select
                          value={editVentureForm.tone ?? 'primary'}
                          onChange={(e) =>
                            setEditVentureForm((f) => ({
                              ...f,
                              tone: e.target.value as VentureProduct['tone'],
                            }))
                          }
                          className="bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        >
                          <option value="success">Success</option>
                          <option value="primary">Primary</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={editVentureForm.milestoneTitle ?? ''}
                          onChange={(e) =>
                            setEditVentureForm((f) => ({ ...f, milestoneTitle: e.target.value }))
                          }
                          placeholder="Milestone"
                          className="col-span-2 bg-surface-container border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={editVentureForm.milestonePct ?? 0}
                          onChange={(e) =>
                            setEditVentureForm((f) => ({
                              ...f,
                              milestonePct: Number(e.target.value),
                            }))
                          }
                          placeholder="%"
                          className="bg-surface-container border border-outline-variant rounded px-2 py-1 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="flex-1 py-1 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingVentureId(null)}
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
                    key={venture.id}
                    className="group bg-surface-container-low border border-outline-variant rounded p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-title-sm text-on-surface truncate">
                        {venture.name}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`font-mono text-mono-sm tabular-nums ${
                            venture.tone === 'success' ? 'text-success' : 'text-primary'
                          }`}
                        >
                          {venture.activeUsers} users
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingVentureId(venture.id);
                            setEditVentureForm({
                              name: venture.name,
                              activeUsers: venture.activeUsers,
                              milestoneTitle: venture.milestoneTitle,
                              milestonePct: venture.milestonePct,
                              tone: venture.tone,
                            });
                          }}
                          aria-label={`Edit ${venture.name}`}
                          className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1 text-on-surface-variant hover:text-primary transition-opacity cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          venture.tone === 'success' ? 'bg-success' : 'bg-primary'
                        }`}
                        style={{ width: `${venture.milestonePct}%` }}
                      />
                    </div>
                    <span className="text-body-sm text-on-surface-variant">
                      {venture.milestoneTitle} · {venture.milestonePct}%
                    </span>
                  </div>
                );
              })
              )}
            </div>
          </div>
        </article>
      </section>

      {/* Shipping & Experiments Log */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-headline text-headline-md text-on-surface">
              Recent Shipped Releases &amp; Impact
            </h2>
            <span className="font-mono text-mono-sm text-on-surface-variant">Last 14 days</span>
          </div>
          <button
            type="button"
            onClick={() => setShowAddRelease((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Log Release
          </button>
        </header>

        {showAddRelease && (
          <form
            onSubmit={handleReleaseSubmit}
            className="bg-surface-container-low border border-primary/30 rounded p-3 grid grid-cols-1 md:grid-cols-4 gap-2.5"
          >
            <input
              type="text"
              value={releaseTitle}
              onChange={(e) => setReleaseTitle(e.target.value)}
              placeholder="Release title..."
              className="md:col-span-2 bg-surface-container border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
            <select
              value={releaseVenture}
              onChange={(e) => setReleaseVenture(e.target.value)}
              className="bg-surface-container border border-outline-variant rounded px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
            >
              {state.ventures.map((v) => (
                <option key={v.id} value={v.name}>
                  {v.name}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={releaseImpact}
                onChange={(e) => setReleaseImpact(e.target.value)}
                placeholder="Impact (+seats...)"
                className="flex-1 min-w-0 bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full min-w-[540px] text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant text-label-sm text-on-surface-variant uppercase">
                <th className="py-2 pr-4">Release</th>
                <th className="py-2 pr-4">Venture</th>
                <th className="py-2 pr-4">Metric Impact</th>
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-body-sm">
              {state.shippedReleases.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-body-sm text-on-surface-variant">
                    No shipped releases logged yet. Click &ldquo;Log Release&rdquo; above to record your first shipment.
                  </td>
                </tr>
              ) : (
                state.shippedReleases.map((rel) => {
                  const isEditingRel = editingReleaseId === rel.id;
                  if (isEditingRel) {
                    return (
                      <tr key={rel.id} className="bg-surface-container-low/80">
                        <td className="py-2 pr-2">
                          <input
                            type="text"
                            value={editReleaseForm.release ?? ''}
                            onChange={(e) =>
                              setEditReleaseForm((f) => ({ ...f, release: e.target.value }))
                            }
                            className="w-full bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="text"
                            value={editReleaseForm.venture ?? ''}
                            onChange={(e) =>
                              setEditReleaseForm((f) => ({ ...f, venture: e.target.value }))
                            }
                            className="w-full bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="text"
                            value={editReleaseForm.impact ?? ''}
                            onChange={(e) =>
                              setEditReleaseForm((f) => ({ ...f, impact: e.target.value }))
                            }
                            className="w-full bg-surface-container border border-outline-variant rounded px-2 py-1 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="text"
                            value={editReleaseForm.date ?? ''}
                            onChange={(e) =>
                              setEditReleaseForm((f) => ({ ...f, date: e.target.value }))
                            }
                            className="w-24 bg-surface-container border border-outline-variant rounded px-2 py-1 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                          />
                        </td>
                        <td className="py-2 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                updateRelease(rel.id, editReleaseForm);
                                setEditingReleaseId(null);
                              }}
                              aria-label="Save release edit"
                              className="p-1 rounded bg-primary text-on-primary cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingReleaseId(null)}
                              aria-label="Cancel release edit"
                              className="p-1 rounded bg-surface-container border border-outline-variant text-on-surface-variant cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={rel.id}
                      className="group hover:bg-surface-container-low/60 transition-colors"
                    >
                      <td className="py-2.5 pr-4 text-on-surface">{rel.release}</td>
                      <td className="py-2.5 pr-4 text-on-surface-variant">{rel.venture}</td>
                      <td
                        className={`py-2.5 pr-4 font-mono ${
                          rel.tone === 'success' ? 'text-success' : 'text-primary'
                        }`}
                      >
                        {rel.impact}
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-on-surface-variant tabular-nums">
                        {rel.date}
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex items-center gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReleaseId(rel.id);
                              setEditReleaseForm({
                                release: rel.release,
                                venture: rel.venture,
                                impact: rel.impact,
                                date: rel.date,
                              });
                            }}
                            aria-label={`Edit release ${rel.release}`}
                            className="p-1 text-on-surface-variant hover:text-primary cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRelease(rel.id)}
                            aria-label={`Delete release ${rel.release}`}
                            className="p-1 text-on-surface-variant hover:text-warning cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};


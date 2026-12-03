import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { WaitlistIdea } from '../types/neuralTrack';

export const WaitlistIncubatorView: React.FC = () => {
  const {
    state,
    promoteIdeaToFocusSlot,
    addWaitlistIdea,
    updateWaitlistIdea,
    deleteWaitlistIdea,
  } = useWorkspace();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDomain, setNewDomain] = useState('Ventures');
  const [newImpact, setNewImpact] = useState<'High Impact' | 'Med Impact'>('High Impact');
  const [newEffort, setNewEffort] = useState<'Low Effort' | 'Med Effort' | 'High Effort'>(
    'Low Effort'
  );
  const [newQuadrant, setNewQuadrant] = useState<WaitlistIdea['quadrant']>('quick-win');

  const [editingIdeaId, setEditingIdeaId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<WaitlistIdea>>({});

  const quickWins = state.waitlistIdeas.filter((i) => i.quadrant === 'quick-win');
  const bigBets = state.waitlistIdeas.filter((i) => i.quadrant === 'big-bet');
  const queueItems = [...state.waitlistIdeas]
    .filter((i) => i.quadrant === 'queue')
    .sort((a, b) => b.roiScore - a.roiScore);

  const handleAddIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addWaitlistIdea(
      newTitle,
      newDomain,
      newImpact,
      newEffort,
      newQuadrant,
      newQuadrant === 'big-bet' ? 'Incubating' : undefined
    );
    setNewTitle('');
    setShowAddForm(false);
  };

  const renderEditCard = (idea: WaitlistIdea) => (
    <form
      key={idea.id}
      onSubmit={(e) => {
        e.preventDefault();
        const domain = editForm.domain ?? idea.domain;
        updateWaitlistIdea(idea.id, {
          ...editForm,
          summary: `${domain} · ${editForm.impact ?? idea.impact}`,
        });
        setEditingIdeaId(null);
      }}
      className="bg-surface-container-high border border-primary/50 rounded p-3 flex flex-col gap-2"
    >
      <div className="flex items-center justify-between">
        <span className="font-label text-label-sm text-primary uppercase">Edit Idea</span>
        <button
          type="button"
          onClick={() => {
            deleteWaitlistIdea(idea.id);
            setEditingIdeaId(null);
          }}
          className="inline-flex items-center gap-1 text-[11px] font-mono text-warning hover:underline cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          Delete
        </button>
      </div>
      <input
        type="text"
        value={editForm.title ?? ''}
        onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
        placeholder="Idea title"
        className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
      />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <select
          value={editForm.quadrant ?? idea.quadrant}
          onChange={(e) =>
            setEditForm((f) => ({ ...f, quadrant: e.target.value as WaitlistIdea['quadrant'] }))
          }
          className="bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
        >
          <option value="quick-win">Quick Wins</option>
          <option value="big-bet">Big Bets</option>
          <option value="queue">Incubator Queue</option>
        </select>
        <select
          value={editForm.impact ?? idea.impact}
          onChange={(e) =>
            setEditForm((f) => ({ ...f, impact: e.target.value as WaitlistIdea['impact'] }))
          }
          className="bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
        >
          <option value="High Impact">High Impact</option>
          <option value="Med Impact">Med Impact</option>
        </select>
        <select
          value={editForm.effort ?? idea.effort}
          onChange={(e) =>
            setEditForm((f) => ({ ...f, effort: e.target.value as WaitlistIdea['effort'] }))
          }
          className="bg-surface-container border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
        >
          <option value="Low Effort">Low Effort</option>
          <option value="Med Effort">Med Effort</option>
          <option value="High Effort">High Effort</option>
        </select>
        <input
          type="number"
          step="0.1"
          min={1}
          max={10}
          value={editForm.roiScore ?? idea.roiScore}
          onChange={(e) => setEditForm((f) => ({ ...f, roiScore: Number(e.target.value) }))}
          placeholder="ROI"
          className="bg-surface-container border border-outline-variant rounded px-2 py-1 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
        />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={editForm.domain ?? ''}
          onChange={(e) => setEditForm((f) => ({ ...f, domain: e.target.value }))}
          placeholder="Domain"
          className="flex-1 bg-surface-container border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          className="px-3 py-1 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => setEditingIdeaId(null)}
          className="px-2.5 py-1 rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-sm cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </form>
  );

  const startEdit = (idea: WaitlistIdea) => {
    setEditingIdeaId(idea.id);
    setEditForm({
      title: idea.title,
      domain: idea.domain,
      quadrant: idea.quadrant,
      impact: idea.impact,
      effort: idea.effort,
      roiScore: idea.roiScore,
      statusBadge: idea.statusBadge,
    });
  };

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-5 lg:p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-display-sm text-on-surface">
            Idea Waitlist &amp; Incubator
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Capture shiny-object ideas safely off your active execution plate and rank them by Impact vs. Effort.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Park New Idea
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddIdea}
          className="bg-surface-container border border-primary/40 rounded-md p-4 grid grid-cols-1 md:grid-cols-6 gap-3"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Describe shiny-object idea to park..."
            className="md:col-span-2 bg-surface-container-low border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
          <select
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            className="bg-surface-container-low border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="Ventures">Ventures</option>
            <option value="School">School</option>
            <option value="Clients">Clients</option>
            <option value="Personal Wellness">Personal Wellness</option>
          </select>
          <select
            value={newQuadrant}
            onChange={(e) => setNewQuadrant(e.target.value as WaitlistIdea['quadrant'])}
            className="bg-surface-container-low border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="quick-win">Quick Wins</option>
            <option value="big-bet">Big Bets</option>
            <option value="queue">Incubator Queue</option>
          </select>
          <div className="flex items-center gap-2">
            <select
              value={newImpact}
              onChange={(e) => setNewImpact(e.target.value as 'High Impact' | 'Med Impact')}
              className="flex-1 bg-surface-container-low border border-outline-variant rounded px-2 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="High Impact">High Impact</option>
              <option value="Med Impact">Med Impact</option>
            </select>
            <select
              value={newEffort}
              onChange={(e) =>
                setNewEffort(e.target.value as 'Low Effort' | 'Med Effort' | 'High Effort')
              }
              className="flex-1 bg-surface-container-low border border-outline-variant rounded px-2 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="Low Effort">Low Effort</option>
              <option value="Med Effort">Med Effort</option>
              <option value="High Effort">High Effort</option>
            </select>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container cursor-pointer"
          >
            Park Idea
          </button>
        </form>
      )}

      {/* Impact vs Effort 2x2 Quadrant Matrix */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch">
        <article className="bg-surface-container border border-success/40 rounded-md p-4 sm:p-gutter-lg flex flex-col gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-success uppercase">
              Quick Wins · High Impact / Low Effort
            </span>
            <span className="font-mono text-mono-sm text-success shrink-0">Promote First</span>
          </header>
          {quickWins.length === 0 ? (
            <div className="bg-surface-container-low border border-dashed border-outline-variant rounded p-4 text-center">
              <span className="text-body-sm text-on-surface-variant">
                No quick wins parked yet. Click &ldquo;Park New Idea&rdquo; above to capture one.
              </span>
            </div>
          ) : null}
          {quickWins.map((idea, idx) =>
            editingIdeaId === idea.id ? (
              renderEditCard(idea)
            ) : (
              <div
                key={idea.id}
                className="group bg-surface-container-low border border-outline-variant rounded p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <span className="block font-title text-title-sm text-on-surface truncate">
                    {idea.title}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">{idea.summary}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idea.promoted}
                    onClick={() => promoteIdeaToFocusSlot(idea.id)}
                    className={`px-3 py-1.5 rounded font-label text-label-sm transition-colors whitespace-nowrap cursor-pointer ${
                      idea.promoted
                        ? 'bg-success-container text-on-success-container cursor-default'
                        : idx === 0
                        ? 'bg-primary text-on-primary hover:bg-on-primary-container'
                        : 'bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary/50'
                    }`}
                  >
                    {idea.promoted ? 'Promoted ✓' : 'Promote to Focus Slot'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(idea)}
                    aria-label={`Edit ${idea.title}`}
                    className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-primary transition-opacity cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteWaitlistIdea(idea.id)}
                    aria-label={`Delete ${idea.title}`}
                    className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-warning transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-primary uppercase">
              Big Bets · High Impact / High Effort
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant shrink-0">Incubating</span>
          </header>
          {bigBets.length === 0 ? (
            <div className="bg-surface-container-low border border-dashed border-outline-variant rounded p-4 text-center">
              <span className="text-body-sm text-on-surface-variant">
                No big bets incubating yet.
              </span>
            </div>
          ) : null}
          {bigBets.map((idea) =>
            editingIdeaId === idea.id ? (
              renderEditCard(idea)
            ) : (
              <div
                key={idea.id}
                className="group bg-surface-container-low border border-outline-variant rounded p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <span className="block font-title text-title-sm text-on-surface truncate">
                    {idea.title}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">{idea.summary}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-sm font-mono text-mono-sm ${
                      idea.statusBadge === 'Parked'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    {idea.statusBadge ?? 'Incubating'}
                  </span>
                  <button
                    type="button"
                    onClick={() => startEdit(idea)}
                    aria-label={`Edit ${idea.title}`}
                    className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-primary transition-opacity cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteWaitlistIdea(idea.id)}
                    aria-label={`Delete ${idea.title}`}
                    className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-warning transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </article>
      </section>

      {/* Full Waitlist Queue */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-3">
        <header className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface">Incubator Queue</h2>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            Sorted by ROI Score
          </span>
        </header>
        <div className="flex flex-col gap-2">
          {queueItems.length === 0 ? (
            <div className="bg-surface-container-low border border-dashed border-outline-variant rounded p-4 text-center">
              <span className="text-body-sm text-on-surface-variant">
                Incubator queue is empty. Park future ideas here without cluttering your active focus.
              </span>
            </div>
          ) : null}
          {queueItems.map((item) =>
            editingIdeaId === item.id ? (
              renderEditCard(item)
            ) : (
              <div
                key={item.id}
                className="group bg-surface-container-low border border-outline-variant rounded p-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      item.roiScore >= 9
                        ? 'text-success'
                        : item.roiScore >= 8
                        ? 'text-primary'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {item.roiScore.toFixed(1)}
                  </span>
                  <span className="font-title text-title-sm text-on-surface truncate">
                    {item.title}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                      item.impact === 'High Impact'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    {item.impact}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                      item.effort === 'Low Effort'
                        ? 'bg-primary-container text-on-primary-container'
                        : item.effort === 'High Effort'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    {item.effort}
                  </span>
                  <button
                    type="button"
                    disabled={item.promoted}
                    onClick={() => promoteIdeaToFocusSlot(item.id)}
                    className={`px-2.5 py-0.5 rounded font-label text-label-sm transition-colors cursor-pointer ${
                      item.promoted
                        ? 'bg-success-container text-on-success-container cursor-default'
                        : 'bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary/50 hover:text-primary'
                    }`}
                  >
                    {item.promoted ? 'Promoted ✓' : 'Promote'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    aria-label={`Edit ${item.title}`}
                    className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-primary transition-opacity cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteWaitlistIdea(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-warning transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </section>
    </main>
  );
};


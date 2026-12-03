import React, { useState, useEffect } from 'react';
import { FileText, Link2, ExternalLink, Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export const ContextDrawer: React.FC = () => {
  const {
    state,
    updatePriorityTask,
    toggleSubtask,
    addSubtask,
    deleteSubtask,
    addAttachment,
    deleteAttachment,
    cycleReminderState,
    updateScratchpad,
    pushToast,
  } = useWorkspace();

  const [newSubtask, setNewSubtask] = useState('');
  const [editingTask, setEditingTask] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDuration, setEditDuration] = useState('');

  const [showAddAttachment, setShowAddAttachment] = useState(false);
  const [attName, setAttName] = useState('');
  const [attMeta, setAttMeta] = useState('');
  const [attType, setAttType] = useState<'file' | 'link'>('link');

  const selectedTask =
    state.priorityTasks.find((t) => t.id === state.selectedTaskId) ||
    state.priorityTasks[0];

  useEffect(() => {
    setEditingTask(false);
    setShowAddAttachment(false);
  }, [selectedTask?.id]);

  if (!state.drawerOpen) return null;

  if (!selectedTask) {
    return (
      <aside className="w-full xl:w-[320px] shrink-0 bg-surface-container-low border-t xl:border-t-0 xl:border-l border-outline-variant p-4 sm:p-gutter-lg flex flex-col justify-center items-center text-center gap-2 min-h-[220px]">
        <span className="font-label text-label-sm text-primary uppercase tracking-wider">
          Task Context
        </span>
        <p className="text-body-sm text-on-surface-variant max-w-[230px]">
          Add or select a priority task to manage subtasks, reminders, attachments, and scratchpad notes.
        </p>
      </aside>
    );
  }

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    addSubtask(selectedTask.id, newSubtask);
    setNewSubtask('');
  };

  const handleSaveTaskEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    updatePriorityTask(selectedTask.id, {
      title: editTitle.trim(),
      duration: editDuration.trim() || selectedTask.duration,
    });
    setEditingTask(false);
  };

  const handleAddAttachment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attName.trim()) return;
    addAttachment(selectedTask.id, attName, attMeta, attType);
    setAttName('');
    setAttMeta('');
    setShowAddAttachment(false);
  };

  return (
    <aside className="w-full xl:w-[320px] shrink-0 bg-surface-container-low border-t xl:border-t-0 xl:border-l border-outline-variant p-4 sm:p-gutter-lg flex flex-col gap-5">
      <div className="border-b border-outline-variant pb-3">
        {editingTask ? (
          <form onSubmit={handleSaveTaskEdit} className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-primary uppercase tracking-wider">
              Edit Task Details
            </span>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Task title..."
              className="bg-surface-container border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editDuration}
                onChange={(e) => setEditDuration(e.target.value)}
                placeholder="Duration (e.g. 45m)"
                className="flex-1 bg-surface-container border border-outline-variant rounded px-2.5 py-1 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Save task edit"
                className="inline-flex items-center justify-center w-7 h-7 rounded bg-primary text-on-primary cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setEditingTask(false)}
                aria-label="Cancel task edit"
                className="inline-flex items-center justify-center w-7 h-7 rounded bg-surface-container border border-outline-variant text-on-surface-variant cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-sm text-primary uppercase tracking-wider">
                Task Context
              </span>
              <h2 className="font-title text-title-sm text-on-surface truncate">
                {selectedTask.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditTitle(selectedTask.title);
                setEditDuration(selectedTask.duration);
                setEditingTask(true);
              }}
              aria-label="Edit selected task"
              title="Edit task title & duration"
              className="inline-flex items-center justify-center w-7 h-7 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/40 shrink-0 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Subtask Checklist */}
      <fieldset className="flex flex-col gap-2.5">
        <legend className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-1">
          Subtask Checklist
        </legend>
        {selectedTask.subtasks.map((sub) => (
          <div key={sub.id} className="group flex items-center justify-between gap-2">
            <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
              <input
                type="checkbox"
                checked={sub.completed}
                onChange={() => toggleSubtask(selectedTask.id, sub.id)}
                className="w-4 h-4 rounded-sm bg-surface-container border-outline text-primary accent-primary focus:ring-primary cursor-pointer shrink-0"
              />
              <span
                className={`text-body-sm transition-colors truncate ${
                  sub.completed
                    ? 'text-on-surface-variant line-through'
                    : 'text-on-surface'
                }`}
              >
                {sub.title}
              </span>
            </label>
            <button
              type="button"
              onClick={() => deleteSubtask(selectedTask.id, sub.id)}
              aria-label={`Delete subtask ${sub.title}`}
              className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 text-on-surface-variant hover:text-warning p-1.5 lg:p-0.5 rounded cursor-pointer transition-opacity shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        <form onSubmit={handleAddSubtask} className="flex items-center gap-1.5 mt-1">
          <input
            type="text"
            value={newSubtask}
            onChange={(e) => setNewSubtask(e.target.value)}
            placeholder="Add subtask..."
            className="flex-1 bg-surface-container border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Add subtask"
            className="inline-flex items-center justify-center w-7 h-7 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </form>
      </fieldset>

      {/* Smart Escalating Reminders */}
      <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant">
        <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
          Escalating Reminders
        </span>
        <div className="grid grid-cols-3 gap-2">
          {selectedTask.reminders.map((rem) => {
            const cls =
              rem.state === 'active'
                ? 'bg-warning-container border-warning/40 text-on-warning-container'
                : rem.state === 'done'
                ? 'bg-surface-container border-outline-variant text-on-surface-variant'
                : 'bg-surface-container border-outline-variant text-on-surface';
            return (
              <button
                key={rem.id}
                type="button"
                onClick={() => cycleReminderState(selectedTask.id, rem.id)}
                title="Click to cycle reminder status"
                className={`text-center py-1.5 rounded-sm border font-mono text-mono-sm cursor-pointer transition-colors hover:border-primary/40 ${cls}`}
              >
                {rem.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* File / Link Attachments */}
      <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
            Attachments
          </span>
          <button
            type="button"
            onClick={() => setShowAddAttachment((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[11px] font-mono text-primary hover:underline cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            Add
          </button>
        </div>

        {showAddAttachment && (
          <form
            onSubmit={handleAddAttachment}
            className="bg-surface-container border border-primary/30 rounded p-2.5 flex flex-col gap-2"
          >
            <input
              type="text"
              value={attName}
              onChange={(e) => setAttName(e.target.value)}
              placeholder="Attachment label or filename..."
              className="bg-surface-container-low border border-outline-variant rounded px-2.5 py-1 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
            <div className="flex items-center gap-1.5">
              <select
                value={attType}
                onChange={(e) => setAttType(e.target.value as 'file' | 'link')}
                className="bg-surface-container-low border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="link">Link</option>
                <option value="file">File</option>
              </select>
              <input
                type="text"
                value={attMeta}
                onChange={(e) => setAttMeta(e.target.value)}
                placeholder={attType === 'file' ? 'Size (e.g. 240KB)' : 'URL / note'}
                className="flex-1 min-w-0 bg-surface-container-low border border-outline-variant rounded px-2 py-1 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
              >
                Add
              </button>
            </div>
          </form>
        )}

        {selectedTask.attachments.length === 0 ? (
          <span className="text-body-sm text-on-surface-variant">
            No attachments linked to this task.
          </span>
        ) : (
          selectedTask.attachments.map((att) => (
            <div
              key={att.id}
              className="group flex items-center justify-between p-2.5 rounded bg-surface-container border border-outline-variant hover:border-primary/40 transition-colors"
            >
              <button
                type="button"
                onClick={() => pushToast(`Opened ${att.name}`, 'primary')}
                className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
              >
                {att.type === 'file' ? (
                  <FileText className="w-4 h-4 text-primary shrink-0" />
                ) : (
                  <Link2 className="w-4 h-4 text-on-surface-variant shrink-0" />
                )}
                <span className="text-body-sm text-on-surface truncate">{att.name}</span>
              </button>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                {att.type === 'file' ? (
                  <span className="font-mono text-mono-sm text-on-surface-variant">
                    {att.meta}
                  </span>
                ) : (
                  <ExternalLink className="w-3.5 h-3.5 text-on-surface-variant" />
                )}
                <button
                  type="button"
                  onClick={() => deleteAttachment(selectedTask.id, att.id)}
                  aria-label={`Remove ${att.name}`}
                  className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 text-on-surface-variant hover:text-warning p-1.5 lg:p-0.5 rounded cursor-pointer transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick Scratchpad */}
      <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant flex-1">
        <label
          htmlFor="scratchpad-notes"
          className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider"
        >
          Quick Scratchpad
        </label>
        <textarea
          id="scratchpad-notes"
          rows={5}
          value={selectedTask.scratchpad}
          onChange={(e) => updateScratchpad(selectedTask.id, e.target.value)}
          placeholder="Jot down edge cases or blocker notes..."
          className="w-full flex-1 bg-surface-container border border-outline-variant rounded p-3 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none resize-none"
        />
      </div>
    </aside>
  );
};


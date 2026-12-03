import React, { useEffect } from 'react';
import { Focus, X, Play, Pause, CheckCircle2 } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export const TunnelVisionModal: React.FC = () => {
  const {
    state,
    setTunnelVisionOpen,
    secondsLeft,
    timerRunning,
    toggleTimer,
    togglePriorityTask,
    pushToast,
  } = useWorkspace();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.tunnelVisionOpen) {
        setTunnelVisionOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.tunnelVisionOpen, setTunnelVisionOpen]);

  if (!state.tunnelVisionOpen) return null;

  const activeTask =
    state.priorityTasks.find((t) => t.id === state.selectedTaskId) ||
    state.priorityTasks[0];

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      className="fixed inset-0 z-50 bg-[#020614]/88 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tunnel-modal-title"
    >
      <div className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-[#0B1533] border border-primary/50 rounded-md p-5 sm:p-gutter-xl focus-card-glow flex flex-col gap-5 sm:gap-6">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-label text-label-sm">
            <Focus className="w-3.5 h-3.5" />
            TUNNEL VISION MODE
          </span>
          <button
            type="button"
            onClick={() => setTunnelVisionOpen(false)}
            aria-label="Exit Tunnel Vision Mode"
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
            Single Active Task
          </span>
          <h2 id="tunnel-modal-title" className="font-headline text-headline-lg text-on-surface">
            {activeTask?.title ?? 'Deep Focus Sprint'}
          </h2>
          <p className="text-body-md text-on-surface-variant">
            All secondary domains and waitlist queues are muted until this sprint block completes.
          </p>
        </div>

        <div className="bg-surface-container-low border border-outline-variant rounded-md p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-mono-lg text-primary tabular-nums">
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={toggleTimer}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary font-label text-label-sm transition-colors cursor-pointer"
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {timerRunning ? 'Pause' : 'Start Block'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            {activeTask && !activeTask.completed && (
              <button
                type="button"
                onClick={() => {
                  togglePriorityTask(activeTask.id);
                  pushToast(`Completed: ${activeTask.title}`, 'success');
                  setTunnelVisionOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-success text-on-success font-label text-label-lg hover:opacity-90 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Complete
              </button>
            )}
            <button
              type="button"
              onClick={() => setTunnelVisionOpen(false)}
              className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors cursor-pointer"
            >
              Return to Command Center
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

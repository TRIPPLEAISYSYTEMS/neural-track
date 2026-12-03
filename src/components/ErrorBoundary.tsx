import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'Something went wrong while loading your workspace.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string') {
        readable = 'Unable to sync your workspace data. Please verify your sign-in and try again.';
      }
    } catch {
      if (error.message) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#040816] text-on-surface flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0B1533] border border-warning/45 rounded-lg p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-warning-container border border-warning/40 flex items-center justify-center text-warning shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-headline text-headline-md text-on-surface">
                  Workspace Sync Interrupted
                </h1>
                <p className="text-body-sm text-on-surface-variant">
                  Neural Track encountered an unexpected state.
                </p>
              </div>
            </div>
            <p className="text-body-md text-on-surface-variant bg-surface-container-low border border-outline-variant rounded p-3">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] w-full rounded bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2 hover:bg-on-primary-container cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Workspace</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

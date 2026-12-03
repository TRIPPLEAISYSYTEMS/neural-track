import React from 'react';
import { Box, Cloud, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthGate: React.FC = () => {
  const { authReady, authLoading, authError, signInWithGoogle, enterGuestMode } = useAuth();

  return (
    <div className="relative z-10 min-h-screen w-full flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-[#09132E]/95 border border-primary/35 rounded-xl p-6 sm:p-8 shadow-[0_0_50px_rgba(0,229,255,0.12)] flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-primary-container border border-primary/45 flex items-center justify-center text-primary shrink-0">
            <Box className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface tracking-tight">
              Neural Track
            </h1>
            <p className="text-body-sm text-on-surface-variant">
              Personal Execution &amp; Cloud Sync OS
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-title text-title-sm text-on-surface">
            Sign in to sync your workspace across devices
          </h2>
          <p className="text-body-md text-on-surface-variant">
            Keep your priorities, academic units, client pipeline, wellness streaks, and trophy ledger backed up to your account.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-body-sm">
          <div className="bg-surface-container-low border border-outline-variant rounded-md p-3 flex items-start gap-2.5">
            <Cloud className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span className="text-on-surface-variant">
              Real-time cloud backup across desktop and phone
            </span>
          </div>
          <div className="bg-surface-container-low border border-outline-variant rounded-md p-3 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-success shrink-0 mt-0.5" />
            <span className="text-on-surface-variant">
              Private per-user data isolated to your Google account
            </span>
          </div>
        </div>

        {authError && (
          <div
            role="alert"
            className="bg-warning-container/60 border border-warning/40 rounded-md px-3.5 py-2.5 text-body-sm text-on-warning-container"
          >
            {authError}
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            disabled={!authReady || authLoading}
            onClick={signInWithGoogle}
            className="min-h-[48px] w-full rounded-lg bg-white text-[#0B1220] hover:bg-white/90 disabled:opacity-60 font-label text-label-lg px-4 py-2.5 inline-flex items-center justify-center gap-3 transition-colors cursor-pointer shadow-md"
          >
            {authLoading || !authReady ? (
              <Loader2 className="w-5 h-5 animate-spin text-[#0B1220]" />
            ) : (
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            <span>
              {!authReady
                ? 'Checking session...'
                : authLoading
                ? 'Signing in...'
                : 'Continue with Google'}
            </span>
          </button>

          <button
            type="button"
            disabled={authLoading}
            onClick={enterGuestMode}
            className="min-h-[44px] w-full rounded-lg bg-surface-container border border-outline-variant hover:border-primary/40 text-on-surface-variant hover:text-on-surface font-label text-label-sm px-4 py-2 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Continue offline (syncs when signed in online)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

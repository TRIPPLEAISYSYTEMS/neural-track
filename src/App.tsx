import React, { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ConstellationBackground } from './components/ConstellationBackground';
import { AuthGate } from './components/AuthGate';
import { Sidebar } from './components/Sidebar';
import { MobileNavBar } from './components/MobileNavBar';
import { TopBar } from './components/TopBar';
import { ContextDrawer } from './components/ContextDrawer';
import { TunnelVisionModal } from './components/TunnelVisionModal';
import { SettingsModal } from './components/SettingsModal';
import { CommandCenterView } from './views/CommandCenterView';
import { AcademicUnitsView } from './views/AcademicUnitsView';
import { VenturesMetricsView } from './views/VenturesMetricsView';
import { ClientPipelineView } from './views/ClientPipelineView';
import { PersonalWellnessView } from './views/PersonalWellnessView';
import { WaitlistIncubatorView } from './views/WaitlistIncubatorView';
import { HistoryAchievementsView } from './views/HistoryAchievementsView';

const WorkspaceShell: React.FC = () => {
  const { state, toasts } = useWorkspace();
  const { user, authReady, guestMode } = useAuth();

  useEffect(() => {
    const titles: Record<typeof state.activeRoute, string> = {
      'command-center': 'Neural Track — Command Center',
      school: 'Neural Track — Academic Units',
      ventures: 'Neural Track — Ventures & Metrics',
      clients: 'Neural Track — Client Pipeline & Scope',
      wellness: 'Neural Track — Personal Wellness',
      waitlist: 'Neural Track — Waitlist & Incubator',
      history: 'Neural Track — Achievements & Work History',
    };
    document.title = titles[state.activeRoute];
  }, [state.activeRoute]);

  const showAuthGate = !authReady || (!user && !guestMode);

  return (
    <div className="relative min-h-screen w-full text-on-surface overflow-x-hidden">
      <ConstellationBackground />

      {showAuthGate ? (
        <AuthGate />
      ) : (
        <>
          <div className="relative z-10 min-h-screen w-full flex flex-col lg:flex-row">
            <Sidebar />

            <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
              <TopBar />

              <div className="flex-1 flex flex-col xl:flex-row min-w-0">
                {state.activeRoute === 'command-center' && <CommandCenterView />}
                {state.activeRoute === 'school' && <AcademicUnitsView />}
                {state.activeRoute === 'ventures' && <VenturesMetricsView />}
                {state.activeRoute === 'clients' && <ClientPipelineView />}
                {state.activeRoute === 'wellness' && <PersonalWellnessView />}
                {state.activeRoute === 'waitlist' && <WaitlistIncubatorView />}
                {state.activeRoute === 'history' && <HistoryAchievementsView />}

                {state.activeRoute === 'command-center' && <ContextDrawer />}
              </div>
            </div>
          </div>

          <MobileNavBar />
          <TunnelVisionModal />
          <SettingsModal />
        </>
      )}

      {/* Toast Feedback Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-4 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 sm:max-w-sm pointer-events-none"
        >
          {toasts.map((t) => {
            const borderCls =
              t.tone === 'success'
                ? 'border-success/60 text-on-success-container bg-[#032B1D]'
                : t.tone === 'warning'
                ? 'border-warning/60 text-on-warning-container bg-[#341F00]'
                : 'border-primary/60 text-on-primary-container bg-[#0C1938]';
            return (
              <div
                key={t.id}
                className={`px-3.5 py-2.5 rounded border shadow-lg text-body-sm font-label ${borderCls}`}
              >
                {t.message}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <WorkspaceProvider>
          <WorkspaceShell />
        </WorkspaceProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

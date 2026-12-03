import { DomainRoute, WorkspaceSettings, WorkspaceState } from '../types/neuralTrack';
import { INITIAL_WORKSPACE_STATE } from '../data/initialState';

const VALID_ROUTES: DomainRoute[] = [
  'command-center',
  'school',
  'ventures',
  'clients',
  'wellness',
  'waitlist',
  'history',
];

const clampInt = (val: unknown, fallback: number, min: number, max: number): number => {
  const num = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : fallback;
  return Math.min(max, Math.max(min, num));
};

const clampStr = (val: unknown, fallback: string, maxLen: number): string => {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, maxLen);
};

// Recursively strip `undefined` values because Firestore rejects `undefined` properties.
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export function sanitizeSettings(raw: Partial<WorkspaceSettings> | undefined): WorkspaceSettings {
  const base = INITIAL_WORKSPACE_STATE.settings;
  const src = raw ?? base;
  return {
    lockedProjectTitle: clampStr(src.lockedProjectTitle, base.lockedProjectTitle, 160),
    lockedProjectDomain: clampStr(src.lockedProjectDomain, base.lockedProjectDomain, 80),
    pomodoroMinutes: clampInt(src.pomodoroMinutes, base.pomodoroMinutes, 1, 240),
    degreeCreditsDone: clampInt(src.degreeCreditsDone, base.degreeCreditsDone, 0, 500),
    degreeCreditsTotal: clampInt(src.degreeCreditsTotal, base.degreeCreditsTotal, 1, 500),
    daysRemaining: clampInt(src.daysRemaining, base.daysRemaining, 0, 3650),
    dailyStudyFloorMins: clampInt(src.dailyStudyFloorMins, base.dailyStudyFloorMins, 0, 1440),
    activeUsersTarget: clampInt(src.activeUsersTarget, base.activeUsersTarget, 0, 10000000),
    shippingVelocity: clampStr(src.shippingVelocity, base.shippingVelocity, 60),
    avgCycleTime: clampStr(src.avgCycleTime, base.avgCycleTime, 60),
  };
}

export interface PersistedWorkspacePayload {
  activeRoute: DomainRoute;
  focusLockActive: boolean;
  selectedTaskId: string;
  settings: WorkspaceSettings;
  priorityTasks: WorkspaceState['priorityTasks'];
  academicUnits: WorkspaceState['academicUnits'];
  studyBlocks: WorkspaceState['studyBlocks'];
  ventures: WorkspaceState['ventures'];
  shippedReleases: WorkspaceState['shippedReleases'];
  growthHistory: WorkspaceState['growthHistory'];
  clientProjects: WorkspaceState['clientProjects'];
  scopeCreepItems: WorkspaceState['scopeCreepItems'];
  smokeFreeDays: number;
  cravingsBeaten: number;
  gymRunStreakDays: number;
  academicsStreakDays: number;
  trainingDays: WorkspaceState['trainingDays'];
  lifts: WorkspaceState['lifts'];
  habitTriggers: WorkspaceState['habitTriggers'];
  waitlistIdeas: WorkspaceState['waitlistIdeas'];
  parkedIdeaCount: number;
  acknowledgedNotifications: string[];
  workHistory: WorkspaceState['workHistory'];
}

export function sanitizeWorkspaceForFirestore(state: WorkspaceState): PersistedWorkspacePayload {
  const route = VALID_ROUTES.includes(state.activeRoute) ? state.activeRoute : 'command-center';
  return stripUndefined({
    activeRoute: route,
    focusLockActive: Boolean(state.focusLockActive),
    selectedTaskId: clampStr(state.selectedTaskId, '', 128),
    settings: sanitizeSettings(state.settings),
    priorityTasks: (state.priorityTasks ?? []).slice(0, 100),
    academicUnits: (state.academicUnits ?? []).slice(0, 50),
    studyBlocks: (state.studyBlocks ?? []).slice(0, 100),
    ventures: (state.ventures ?? []).slice(0, 50),
    shippedReleases: (state.shippedReleases ?? []).slice(0, 200),
    growthHistory: (state.growthHistory ?? []).slice(0, 60),
    clientProjects: (state.clientProjects ?? []).slice(0, 100),
    scopeCreepItems: (state.scopeCreepItems ?? []).slice(0, 100),
    smokeFreeDays: clampInt(state.smokeFreeDays, 0, 0, 100000),
    cravingsBeaten: clampInt(state.cravingsBeaten, 0, 0, 1000000),
    gymRunStreakDays: clampInt(state.gymRunStreakDays, 0, 0, 100000),
    academicsStreakDays: clampInt(state.academicsStreakDays, 0, 0, 100000),
    trainingDays: (state.trainingDays ?? []).slice(0, 14),
    lifts: (state.lifts ?? []).slice(0, 50),
    habitTriggers: (state.habitTriggers ?? []).slice(0, 100),
    waitlistIdeas: (state.waitlistIdeas ?? []).slice(0, 200),
    parkedIdeaCount: clampInt(state.parkedIdeaCount, 0, 0, 10000),
    acknowledgedNotifications: (state.acknowledgedNotifications ?? [])
      .filter((id): id is string => typeof id === 'string')
      .map((id) => id.slice(0, 128))
      .slice(0, 50),
    workHistory: (state.workHistory ?? []).slice(0, 300),
  });
}

export function hydrateWorkspaceFromDoc(
  remote: Record<string, unknown>,
  prevUI: Pick<WorkspaceState, 'drawerOpen' | 'tunnelVisionOpen' | 'settingsOpen'>
): WorkspaceState {
  const base = INITIAL_WORKSPACE_STATE;
  const route =
    typeof remote.activeRoute === 'string' && VALID_ROUTES.includes(remote.activeRoute as DomainRoute)
      ? (remote.activeRoute as DomainRoute)
      : base.activeRoute;

  return {
    ...base,
    activeRoute: route,
    focusLockActive:
      typeof remote.focusLockActive === 'boolean' ? remote.focusLockActive : base.focusLockActive,
    drawerOpen: prevUI.drawerOpen,
    tunnelVisionOpen: prevUI.tunnelVisionOpen,
    settingsOpen: prevUI.settingsOpen,
    selectedTaskId:
      typeof remote.selectedTaskId === 'string' ? remote.selectedTaskId : base.selectedTaskId,
    settings: sanitizeSettings(remote.settings as Partial<WorkspaceSettings> | undefined),
    priorityTasks: Array.isArray(remote.priorityTasks)
      ? (remote.priorityTasks as WorkspaceState['priorityTasks'])
      : base.priorityTasks,
    academicUnits: Array.isArray(remote.academicUnits)
      ? (remote.academicUnits as WorkspaceState['academicUnits'])
      : base.academicUnits,
    studyBlocks: Array.isArray(remote.studyBlocks)
      ? (remote.studyBlocks as WorkspaceState['studyBlocks'])
      : base.studyBlocks,
    ventures: Array.isArray(remote.ventures)
      ? (remote.ventures as WorkspaceState['ventures'])
      : base.ventures,
    shippedReleases: Array.isArray(remote.shippedReleases)
      ? (remote.shippedReleases as WorkspaceState['shippedReleases'])
      : base.shippedReleases,
    growthHistory: Array.isArray(remote.growthHistory)
      ? (remote.growthHistory as WorkspaceState['growthHistory'])
      : base.growthHistory,
    clientProjects: Array.isArray(remote.clientProjects)
      ? (remote.clientProjects as WorkspaceState['clientProjects'])
      : base.clientProjects,
    scopeCreepItems: Array.isArray(remote.scopeCreepItems)
      ? (remote.scopeCreepItems as WorkspaceState['scopeCreepItems'])
      : base.scopeCreepItems,
    smokeFreeDays:
      typeof remote.smokeFreeDays === 'number' ? remote.smokeFreeDays : base.smokeFreeDays,
    cravingsBeaten:
      typeof remote.cravingsBeaten === 'number' ? remote.cravingsBeaten : base.cravingsBeaten,
    gymRunStreakDays:
      typeof remote.gymRunStreakDays === 'number'
        ? remote.gymRunStreakDays
        : base.gymRunStreakDays,
    academicsStreakDays:
      typeof remote.academicsStreakDays === 'number'
        ? remote.academicsStreakDays
        : base.academicsStreakDays,
    trainingDays: Array.isArray(remote.trainingDays)
      ? (remote.trainingDays as WorkspaceState['trainingDays'])
      : base.trainingDays,
    lifts: Array.isArray(remote.lifts) ? (remote.lifts as WorkspaceState['lifts']) : base.lifts,
    habitTriggers: Array.isArray(remote.habitTriggers)
      ? (remote.habitTriggers as WorkspaceState['habitTriggers'])
      : base.habitTriggers,
    waitlistIdeas: Array.isArray(remote.waitlistIdeas)
      ? (remote.waitlistIdeas as WorkspaceState['waitlistIdeas'])
      : base.waitlistIdeas,
    parkedIdeaCount:
      typeof remote.parkedIdeaCount === 'number' ? remote.parkedIdeaCount : base.parkedIdeaCount,
    acknowledgedNotifications: Array.isArray(remote.acknowledgedNotifications)
      ? (remote.acknowledgedNotifications as string[])
      : base.acknowledgedNotifications,
    workHistory: Array.isArray(remote.workHistory)
      ? (remote.workHistory as WorkspaceState['workHistory'])
      : base.workHistory,
  };
}

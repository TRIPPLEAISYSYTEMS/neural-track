import { INITIAL_WORKSPACE_STATE } from '../data/initialState';
import { WorkspaceState } from '../types/neuralTrack';
import {
  PersistedWorkspacePayload,
  sanitizeSettings,
  sanitizeWorkspaceForFirestore,
} from './workspaceSync';

const OFFLINE_CACHE_KEY = 'neural_track_offline_pending_v1';
const LOCAL_MIRROR_PREFIX = 'neural_track_workspace_v3_';
const LEGACY_KEYS = ['neural_track_workspace_v2', 'neural_track_workspace_v3'];

export interface OfflineCacheRecord {
  ownerUid: string | null;
  payload: PersistedWorkspacePayload;
  payloadJson: string;
  queuedAt: number;
  updatedAt: number;
  pendingCount: number;
}

export function isTransientOfflineError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return true;
  }
  const code = (error as { code?: string })?.code ?? '';
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'deadline-exceeded' ||
    code === 'aborted' ||
    code === 'resource-exhausted' ||
    msg.includes('client is offline') ||
    msg.includes('network') ||
    msg.includes('failed to fetch') ||
    msg.includes('unavailable')
  );
}

export function getOfflineCache(forUid?: string | null): OfflineCacheRecord | null {
  try {
    const raw = localStorage.getItem(OFFLINE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OfflineCacheRecord>;
    if (!parsed || !parsed.payload || typeof parsed.payload !== 'object') {
      return null;
    }
    const ownerUid = typeof parsed.ownerUid === 'string' ? parsed.ownerUid : null;
    if (forUid !== undefined && ownerUid !== null && forUid !== ownerUid) {
      return null;
    }
    return {
      ownerUid,
      payload: parsed.payload,
      payloadJson:
        typeof parsed.payloadJson === 'string'
          ? parsed.payloadJson
          : JSON.stringify(parsed.payload),
      queuedAt: typeof parsed.queuedAt === 'number' ? parsed.queuedAt : Date.now(),
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      pendingCount: typeof parsed.pendingCount === 'number' ? parsed.pendingCount : 1,
    };
  } catch {
    return null;
  }
}

export function saveOfflineCache(
  ownerUid: string | null,
  state: WorkspaceState
): OfflineCacheRecord | null {
  try {
    const payload = sanitizeWorkspaceForFirestore(state);
    const payloadJson = JSON.stringify(payload);
    const existing = getOfflineCache();

    if (existing && existing.ownerUid === ownerUid && existing.payloadJson === payloadJson) {
      return existing;
    }

    const now = Date.now();
    const record: OfflineCacheRecord = {
      ownerUid,
      payload,
      payloadJson,
      queuedAt: existing && existing.ownerUid === ownerUid ? existing.queuedAt : now,
      updatedAt: now,
      pendingCount:
        existing && existing.ownerUid === ownerUid ? existing.pendingCount + 1 : 1,
    };

    localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(record));
    return record;
  } catch {
    return null;
  }
}

export function clearOfflineCache(clearGuestMirror = true): void {
  try {
    localStorage.removeItem(OFFLINE_CACHE_KEY);
    if (clearGuestMirror) {
      localStorage.removeItem(`${LOCAL_MIRROR_PREFIX}local`);
    }
    for (const key of LEGACY_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage cleanup errors
  }
}

export function saveLocalWorkspaceMirror(uid: string | null, state: WorkspaceState): void {
  try {
    const key = `${LOCAL_MIRROR_PREFIX}${uid ?? 'local'}`;
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function readLocalWorkspaceMirror(uid: string | null): WorkspaceState | null {
  try {
    const key = `${LOCAL_MIRROR_PREFIX}${uid ?? 'local'}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    return {
      ...INITIAL_WORKSPACE_STATE,
      ...parsed,
      settings: sanitizeSettings(parsed.settings),
      workHistory: Array.isArray(parsed.workHistory)
        ? parsed.workHistory
        : INITIAL_WORKSPACE_STATE.workHistory,
    };
  } catch {
    return null;
  }
}

export function stateFromPayload(
  payload: PersistedWorkspacePayload,
  prevUI: Pick<WorkspaceState, 'drawerOpen' | 'tunnelVisionOpen' | 'settingsOpen'>
): WorkspaceState {
  return {
    ...INITIAL_WORKSPACE_STATE,
    ...payload,
    settings: sanitizeSettings(payload.settings),
    drawerOpen: prevUI.drawerOpen,
    tunnelVisionOpen: prevUI.tunnelVisionOpen,
    settingsOpen: prevUI.settingsOpen,
  };
}

function mergeById<T extends { id: string }>(remoteList: T[], offlineList: T[]): T[] {
  const seen = new Set(remoteList.map((item) => item.id));
  const merged = [...remoteList];
  for (const item of offlineList) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

export function mergeOfflinePayloadWithRemote(
  remote: WorkspaceState,
  offline: PersistedWorkspacePayload
): PersistedWorkspacePayload {
  const defaultSettingsJson = JSON.stringify(INITIAL_WORKSPACE_STATE.settings);
  const remoteSettingsJson = JSON.stringify(sanitizeSettings(remote.settings));
  const offlineSettings = sanitizeSettings(offline.settings);
  const settings =
    remoteSettingsJson === defaultSettingsJson &&
    JSON.stringify(offlineSettings) !== defaultSettingsJson
      ? offlineSettings
      : remote.settings;

  const growthSeen = new Set(remote.growthHistory.map((g) => g.month));
  const mergedGrowth = [
    ...remote.growthHistory,
    ...offline.growthHistory.filter((g) => !growthSeen.has(g.month)),
  ];

  const defaultDayMap = new Map(INITIAL_WORKSPACE_STATE.trainingDays.map((d) => [d.id, d]));
  const offlineDayMap = new Map(offline.trainingDays.map((d) => [d.id, d]));
  const mergedTrainingDays = remote.trainingDays.map((day) => {
    const offDay = offlineDayMap.get(day.id);
    const defDay = defaultDayMap.get(day.id);
    if (!offDay) return day;
    const offlineChanged =
      offDay.completed ||
      (offDay.volumeLb ?? 0) > 0 ||
      (offDay.distanceKm ?? 0) > 0 ||
      (defDay && (offDay.title !== defDay.title || offDay.subtitle !== defDay.subtitle));
    return offlineChanged ? { ...day, ...offDay } : day;
  });

  const mergedAck = Array.from(
    new Set([...remote.acknowledgedNotifications, ...offline.acknowledgedNotifications])
  );

  const mergedState: WorkspaceState = {
    ...remote,
    settings,
    selectedTaskId: remote.selectedTaskId || offline.selectedTaskId,
    priorityTasks: mergeById(remote.priorityTasks, offline.priorityTasks),
    academicUnits: mergeById(remote.academicUnits, offline.academicUnits),
    studyBlocks: mergeById(remote.studyBlocks, offline.studyBlocks),
    ventures: mergeById(remote.ventures, offline.ventures),
    shippedReleases: mergeById(offline.shippedReleases, remote.shippedReleases),
    growthHistory: mergedGrowth,
    clientProjects: mergeById(remote.clientProjects, offline.clientProjects),
    scopeCreepItems: mergeById(remote.scopeCreepItems, offline.scopeCreepItems),
    smokeFreeDays: Math.max(remote.smokeFreeDays, offline.smokeFreeDays),
    cravingsBeaten: Math.max(remote.cravingsBeaten, offline.cravingsBeaten),
    gymRunStreakDays: Math.max(remote.gymRunStreakDays, offline.gymRunStreakDays),
    academicsStreakDays: Math.max(remote.academicsStreakDays, offline.academicsStreakDays),
    trainingDays: mergedTrainingDays,
    lifts: mergeById(remote.lifts, offline.lifts),
    habitTriggers: mergeById(offline.habitTriggers, remote.habitTriggers),
    waitlistIdeas: mergeById(offline.waitlistIdeas, remote.waitlistIdeas),
    parkedIdeaCount: Math.max(remote.parkedIdeaCount, offline.parkedIdeaCount),
    acknowledgedNotifications: mergedAck,
    workHistory: mergeById(offline.workHistory, remote.workHistory),
  };

  return sanitizeWorkspaceForFirestore(mergedState);
}

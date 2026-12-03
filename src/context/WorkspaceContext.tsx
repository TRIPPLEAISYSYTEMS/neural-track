import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import {
  doc,
  getDoc,
  getDocFromServer,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  WorkspaceState,
  WorkspaceSettings,
  DomainRoute,
  ToastMessage,
  PipelineStage,
  WaitlistIdea,
  WorkHistoryEntry,
  PriorityTask,
  AcademicUnit,
  StudyBlock,
  VentureProduct,
  ShippedRelease,
  ClientProject,
  ScopeCreepItem,
  TrainingDay,
  LiftEntry,
} from '../types/neuralTrack';
import { INITIAL_WORKSPACE_STATE } from '../data/initialState';
import { useAuth } from './AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { hydrateWorkspaceFromDoc, sanitizeWorkspaceForFirestore } from '../lib/workspaceSync';
import {
  clearOfflineCache,
  getOfflineCache,
  isTransientOfflineError,
  mergeOfflinePayloadWithRemote,
  readLocalWorkspaceMirror,
  saveLocalWorkspaceMirror,
  saveOfflineCache,
  stateFromPayload,
} from '../lib/offlineCache';

const INITIAL_PAYLOAD_JSON = JSON.stringify(sanitizeWorkspaceForFirestore(INITIAL_WORKSPACE_STATE));

const formatTodayShort = () =>
  new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

interface WorkspaceContextValue {
  state: WorkspaceState;
  setActiveRoute: (route: DomainRoute) => void;
  toggleFocusLock: () => void;
  toggleDrawer: () => void;
  setTunnelVisionOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  updateSettings: (partial: Partial<WorkspaceSettings>) => void;
  resetWorkspace: () => void;
  // Tasks & Context Drawer
  selectTask: (taskId: string) => void;
  togglePriorityTask: (taskId: string) => void;
  addPriorityTask: (title: string, tag: PriorityTask['tag'], duration: string) => void;
  updatePriorityTask: (taskId: string, partial: Partial<PriorityTask>) => void;
  deletePriorityTask: (taskId: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  addAttachment: (taskId: string, name: string, meta: string, type: 'file' | 'link') => void;
  deleteAttachment: (taskId: string, attachmentId: string) => void;
  cycleReminderState: (taskId: string, reminderId: string) => void;
  updateScratchpad: (taskId: string, text: string) => void;
  // School / Academic Units
  addAcademicUnit: (unit: Omit<AcademicUnit, 'id' | 'assignments'>) => void;
  updateAcademicUnit: (unitId: string, partial: Partial<AcademicUnit>) => void;
  deleteAcademicUnit: (unitId: string) => void;
  toggleAssignment: (unitId: string, assignmentId: string) => void;
  addAssignment: (unitId: string, title: string) => void;
  deleteAssignment: (unitId: string, assignmentId: string) => void;
  toggleStudyBlock: (blockId: string) => void;
  addStudyBlock: (title: string, minutes: number) => void;
  updateStudyBlock: (blockId: string, partial: Partial<StudyBlock>) => void;
  deleteStudyBlock: (blockId: string) => void;
  // Ventures
  addVenture: (venture: Omit<VentureProduct, 'id'>) => void;
  updateVenture: (ventureId: string, partial: Partial<VentureProduct>) => void;
  deleteVenture: (ventureId: string) => void;
  logRelease: (release: string, venture: string, impact: string) => void;
  updateRelease: (releaseId: string, partial: Partial<ShippedRelease>) => void;
  deleteRelease: (releaseId: string) => void;
  // Clients
  addClientProject: (project: Omit<ClientProject, 'id'>) => void;
  updateClientProject: (projectId: string, partial: Partial<ClientProject>) => void;
  deleteClientProject: (projectId: string) => void;
  advanceClientProject: (projectId: string) => void;
  resolveScopeCreep: (itemId: string, action: 'add-on-scoped' | 'deferred' | 'pending') => void;
  addScopeCreep: (title: string, client: string, hours: number) => void;
  updateScopeCreep: (itemId: string, partial: Partial<ScopeCreepItem>) => void;
  deleteScopeCreep: (itemId: string) => void;
  // Personal Wellness
  logCravingResisted: () => void;
  updateStreaks: (partial: {
    smokeFreeDays?: number;
    gymRunStreakDays?: number;
    academicsStreakDays?: number;
    cravingsBeaten?: number;
  }) => void;
  toggleTrainingDay: (dayId: string) => void;
  updateTrainingDay: (dayId: string, partial: Partial<TrainingDay>) => void;
  incrementLiftWeight: (liftId: string, delta: number) => void;
  addLift: (name: string, weightLb: number, reps: number) => void;
  updateLift: (liftId: string, partial: Partial<LiftEntry>) => void;
  deleteLift: (liftId: string) => void;
  addHabitTrigger: (title: string, replacement: string, badgeText: string) => void;
  deleteHabitTrigger: (triggerId: string) => void;
  // Waitlist
  promoteIdeaToFocusSlot: (ideaId: string) => void;
  addWaitlistIdea: (
    title: string,
    domain?: string,
    impact?: 'High Impact' | 'Med Impact',
    effort?: 'Low Effort' | 'Med Effort' | 'High Effort',
    quadrant?: WaitlistIdea['quadrant'],
    statusBadge?: string
  ) => void;
  updateWaitlistIdea: (ideaId: string, partial: Partial<WaitlistIdea>) => void;
  deleteWaitlistIdea: (ideaId: string) => void;
  // History & Global
  handleQuickCapture: (input: string) => void;
  acknowledgeNotification: (id: string) => void;
  logMilestone: (
    title: string,
    domain: WorkHistoryEntry['domain'],
    impact: string,
    detail?: string,
    tier?: WorkHistoryEntry['tier']
  ) => void;
  updateWorkHistoryEntry: (entryId: string, partial: Partial<WorkHistoryEntry>) => void;
  deleteWorkHistoryEntry: (entryId: string) => void;
  // Pomodoro timer
  secondsLeft: number;
  timerRunning: boolean;
  toggleTimer: () => void;
  resetTimer: (minutes?: number) => void;
  // Computed metrics
  lockedProjectProgress: number;
  pendingScopeCount: number;
  pendingScopeHours: number;
  activePipelineHours: number;
  totalActiveUsers: number;
  // Toasts
  toasts: ToastMessage[];
  pushToast: (message: string, tone?: ToastMessage['tone']) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady } = useAuth();

  const [state, setState] = useState<WorkspaceState>(() => {
    const offline = getOfflineCache(user?.uid ?? null);
    if (offline) {
      return stateFromPayload(offline.payload, {
        drawerOpen: INITIAL_WORKSPACE_STATE.drawerOpen,
        tunnelVisionOpen: INITIAL_WORKSPACE_STATE.tunnelVisionOpen,
        settingsOpen: INITIAL_WORKSPACE_STATE.settingsOpen,
      });
    }
    const mirrored = readLocalWorkspaceMirror(user?.uid ?? null);
    return mirrored ?? INITIAL_WORKSPACE_STATE;
  });

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(
    (state.settings?.pomodoroMinutes || 25) * 60
  );
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [firestoreError, setFirestoreError] = useState<Error | null>(null);

  if (firestoreError) {
    throw firestoreError;
  }

  const stateRef = useRef<WorkspaceState>(state);
  stateRef.current = state;

  const userRefObj = useRef(user);
  userRefObj.current = user;

  const cloudHydratedRef = useRef(false);
  const applyingRemoteRef = useRef(false);
  const lastSyncedJsonRef = useRef<string>('');
  const syncTimerRef = useRef<number | null>(null);
  const offlineNotifiedRef = useRef(false);
  const flushingOfflineRef = useRef(false);
  const prevUidRef = useRef<string | null>(null);
  const syncUidRef = useRef<string | null | undefined>(undefined);

  const pushToast = useCallback((message: string, tone: ToastMessage['tone'] = 'primary') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Flush any buffered offline edits to Firestore and clear the offline cache once confirmed online
  const flushOfflineQueue = useCallback(
    async (uid: string) => {
      if (flushingOfflineRef.current) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;

      const offlineRecord = getOfflineCache(uid);
      if (!offlineRecord) return;

      flushingOfflineRef.current = true;
      const workspacePath = `users/${uid}/workspaces/primary`;
      const userDocRef = doc(db, 'users', uid);
      const workspaceRef = doc(db, 'users', uid, 'workspaces', 'primary');

      try {
        const snap = await getDocFromServer(workspaceRef).catch(async (err) => {
          if (isTransientOfflineError(err)) throw err;
          return getDoc(workspaceRef);
        });

        let payloadToUpload = sanitizeWorkspaceForFirestore(
          stateFromPayload(offlineRecord.payload, {
            drawerOpen: stateRef.current.drawerOpen,
            tunnelVisionOpen: stateRef.current.tunnelVisionOpen,
            settingsOpen: stateRef.current.settingsOpen,
          })
        );

        if (!snap.exists()) {
          const batch = writeBatch(db);
          const currentUser = userRefObj.current;
          const userSnap = await getDoc(userDocRef);
          if (!userSnap.exists() && currentUser?.email) {
            batch.set(userDocRef, {
              uid,
              email: currentUser.email.slice(0, 254),
              displayName: (
                currentUser.displayName ??
                currentUser.email.split('@')[0] ??
                'Operator'
              ).slice(0, 120),
              photoURL: (currentUser.photoURL ?? '').slice(0, 512),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          batch.set(workspaceRef, {
            ownerId: uid,
            schemaVersion: 2,
            ...payloadToUpload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
        } else {
          const remoteHydrated = hydrateWorkspaceFromDoc(
            snap.data() as Record<string, unknown>,
            {
              drawerOpen: stateRef.current.drawerOpen,
              tunnelVisionOpen: stateRef.current.tunnelVisionOpen,
              settingsOpen: stateRef.current.settingsOpen,
            }
          );
          if (offlineRecord.ownerUid === null) {
            payloadToUpload = mergeOfflinePayloadWithRemote(
              remoteHydrated,
              offlineRecord.payload
            );
          }
          await updateDoc(workspaceRef, {
            ...payloadToUpload,
            updatedAt: serverTimestamp(),
          });
        }

        const syncedJson = JSON.stringify(payloadToUpload);
        lastSyncedJsonRef.current = syncedJson;
        cloudHydratedRef.current = true;

        const nextState = stateFromPayload(payloadToUpload, {
          drawerOpen: stateRef.current.drawerOpen,
          tunnelVisionOpen: stateRef.current.tunnelVisionOpen,
          settingsOpen: stateRef.current.settingsOpen,
        });
        if (JSON.stringify(sanitizeWorkspaceForFirestore(stateRef.current)) !== syncedJson) {
          applyingRemoteRef.current = true;
          setState(nextState);
        }
        saveLocalWorkspaceMirror(uid, nextState);
        clearOfflineCache(true);
        offlineNotifiedRef.current = false;
        pushToast(
          `Synced ${offlineRecord.pendingCount} offline update${
            offlineRecord.pendingCount === 1 ? '' : 's'
          } online — offline cache cleared`,
          'success'
        );
      } catch (err) {
        if (!isTransientOfflineError(err)) {
          try {
            handleFirestoreError(err, OperationType.WRITE, workspacePath);
          } catch (wrapped) {
            if (wrapped instanceof Error) {
              setFirestoreError(wrapped);
            }
          }
        }
      } finally {
        flushingOfflineRef.current = false;
      }
    },
    [pushToast]
  );

  // Track browser online/offline transitions
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      offlineNotifiedRef.current = false;
      const uid = userRefObj.current?.uid;
      if (uid && getOfflineCache(uid)) {
        void flushOfflineQueue(uid);
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      if (!offlineNotifiedRef.current) {
        offlineNotifiedRef.current = true;
        pushToast(
          'Offline mode active — edits are cached locally and will auto-sync when online.',
          'warning'
        );
      }
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [flushOfflineQueue, pushToast]);

  // Retry flushing offline cache periodically while online if a previous sync deferred
  useEffect(() => {
    if (!authReady || !user || !isOnline) return;
    if (!getOfflineCache(user.uid)) return;

    void flushOfflineQueue(user.uid);
    const interval = window.setInterval(() => {
      if (getOfflineCache(user.uid) && navigator.onLine) {
        void flushOfflineQueue(user.uid);
      }
    }, 10000);
    return () => window.clearInterval(interval);
  }, [authReady, user, isOnline, flushOfflineQueue]);

  // Mirror state locally for fast offline startup
  useEffect(() => {
    saveLocalWorkspaceMirror(user?.uid ?? null, state);
  }, [state, user?.uid]);

  // Real-time Firestore listener for signed-in user's workspace
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      cloudHydratedRef.current = false;
      lastSyncedJsonRef.current = '';
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      if (prevUidRef.current !== null) {
        prevUidRef.current = null;
        applyingRemoteRef.current = true;
        setState(INITIAL_WORKSPACE_STATE);
      }
      return;
    }

    const uid = user.uid;
    prevUidRef.current = uid;
    const workspacePath = `users/${uid}/workspaces/primary`;
    const userDocRef = doc(db, 'users', uid);
    const workspaceRef = doc(db, 'users', uid, 'workspaces', 'primary');
    let cancelled = false;
    let bootstrapping = false;

    cloudHydratedRef.current = false;

    // Immediately hydrate local UI from any pending offline cache or user mirror (crucial when booting offline)
    const pendingOffline = getOfflineCache(uid);
    if (pendingOffline) {
      const restored = stateFromPayload(pendingOffline.payload, {
        drawerOpen: stateRef.current.drawerOpen,
        tunnelVisionOpen: stateRef.current.tunnelVisionOpen,
        settingsOpen: stateRef.current.settingsOpen,
      });
      applyingRemoteRef.current = true;
      setState(restored);
    } else if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const mirrored = readLocalWorkspaceMirror(uid);
      if (mirrored) {
        applyingRemoteRef.current = true;
        setState(mirrored);
      }
    }

    const unsubscribe = onSnapshot(
      workspaceRef,
      async (snapshot) => {
        if (cancelled) return;

        // If offline changes are waiting to be uploaded, flush them instead of letting stale remote overwrite them
        if (getOfflineCache(uid)) {
          await flushOfflineQueue(uid);
          return;
        }

        if (!snapshot.exists()) {
          if (bootstrapping) return;
          bootstrapping = true;
          try {
            const payload = sanitizeWorkspaceForFirestore(stateRef.current);
            const batch = writeBatch(db);
            const userSnap = await getDoc(userDocRef);
            if (!userSnap.exists() && user.email) {
              batch.set(userDocRef, {
                uid,
                email: user.email.slice(0, 254),
                displayName: (
                  user.displayName ??
                  user.email.split('@')[0] ??
                  'Operator'
                ).slice(0, 120),
                photoURL: (user.photoURL ?? '').slice(0, 512),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
            batch.set(workspaceRef, {
              ownerId: uid,
              schemaVersion: 2,
              ...payload,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            await batch.commit();
            if (!cancelled) {
              lastSyncedJsonRef.current = JSON.stringify(payload);
              cloudHydratedRef.current = true;
              clearOfflineCache(true);
            }
          } catch (err) {
            if (isTransientOfflineError(err)) {
              saveOfflineCache(uid, stateRef.current);
            } else {
              try {
                handleFirestoreError(err, OperationType.WRITE, workspacePath);
              } catch (wrapped) {
                if (!cancelled && wrapped instanceof Error) {
                  setFirestoreError(wrapped);
                }
              }
            }
          } finally {
            bootstrapping = false;
          }
          return;
        }

        if (snapshot.metadata.hasPendingWrites) {
          return;
        }

        const data = snapshot.data() as Record<string, unknown>;
        const prev = stateRef.current;
        const hydrated = hydrateWorkspaceFromDoc(data, {
          drawerOpen: prev.drawerOpen,
          tunnelVisionOpen: prev.tunnelVisionOpen,
          settingsOpen: prev.settingsOpen,
        });
        const remotePayloadJson = JSON.stringify(sanitizeWorkspaceForFirestore(hydrated));

        if (remotePayloadJson !== lastSyncedJsonRef.current) {
          lastSyncedJsonRef.current = remotePayloadJson;
          applyingRemoteRef.current = true;
          setState(hydrated);
        }
        cloudHydratedRef.current = true;
      },
      (error) => {
        if (isTransientOfflineError(error)) {
          return;
        }
        try {
          handleFirestoreError(error, OperationType.GET, workspacePath);
        } catch (wrapped) {
          if (!cancelled && wrapped instanceof Error) {
            setFirestoreError(wrapped);
          }
        }
      }
    );

    return () => {
      cancelled = true;
      unsubscribe();
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, [authReady, user, flushOfflineQueue]);

  // Debounced cloud sync when online; immediate offline cache buffering when offline or unhydrated
  useEffect(() => {
    if (!authReady) return;

    if (applyingRemoteRef.current) {
      applyingRemoteRef.current = false;
      return;
    }

    const currentUid = user?.uid ?? null;
    if (syncUidRef.current !== currentUid) {
      syncUidRef.current = currentUid;
      return;
    }

    const payload = sanitizeWorkspaceForFirestore(state);
    const serialized = JSON.stringify(payload);

    if (!user) {
      if (serialized !== INITIAL_PAYLOAD_JSON) {
        saveOfflineCache(null, state);
      }
      return;
    }

    if (serialized === lastSyncedJsonRef.current && !getOfflineCache(user.uid)) {
      return;
    }

    // Always buffer unconfirmed local changes synchronously so offline tab closes never lose edits
    saveOfflineCache(user.uid, state);

    if (!isOnline || !cloudHydratedRef.current) {
      if (!isOnline && !offlineNotifiedRef.current) {
        offlineNotifiedRef.current = true;
        pushToast(
          'Offline — changes stored in offline cache until back online.',
          'warning'
        );
      }
      return;
    }

    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }

    const uid = user.uid;
    const workspacePath = `users/${uid}/workspaces/primary`;
    const workspaceRef = doc(db, 'users', uid, 'workspaces', 'primary');

    syncTimerRef.current = window.setTimeout(async () => {
      syncTimerRef.current = null;
      try {
        await updateDoc(workspaceRef, {
          ...payload,
          updatedAt: serverTimestamp(),
        });
        lastSyncedJsonRef.current = serialized;
        clearOfflineCache(true);
        offlineNotifiedRef.current = false;
      } catch (err) {
        if (isTransientOfflineError(err)) {
          saveOfflineCache(uid, stateRef.current);
          if (!offlineNotifiedRef.current) {
            offlineNotifiedRef.current = true;
            pushToast(
              'Connection interrupted — edits stored in offline cache for auto-sync.',
              'warning'
            );
          }
        } else {
          try {
            handleFirestoreError(err, OperationType.UPDATE, workspacePath);
          } catch (wrapped) {
            if (wrapped instanceof Error) {
              setFirestoreError(wrapped);
            }
          }
        }
      }
    }, 650);

    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, [state, authReady, user, isOnline, pushToast]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          pushToast('Focus block complete — great deep work session!', 'success');
          return (state.settings?.pomodoroMinutes || 25) * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, pushToast, state.settings?.pomodoroMinutes]);

  const toggleTimer = useCallback(() => {
    setTimerRunning((prev) => !prev);
  }, []);

  const resetTimer = useCallback(
    (minutes?: number) => {
      setTimerRunning(false);
      setSecondsLeft((minutes ?? state.settings.pomodoroMinutes ?? 25) * 60);
    },
    [state.settings.pomodoroMinutes]
  );

  const setActiveRoute = useCallback((route: DomainRoute) => {
    setState((prev) => ({ ...prev, activeRoute: route }));
  }, []);

  const toggleFocusLock = useCallback(() => {
    setState((prev) => {
      const next = !prev.focusLockActive;
      pushToast(
        next ? 'Focus Lock activated — distractions muted' : 'Focus Lock paused',
        next ? 'primary' : 'warning'
      );
      return { ...prev, focusLockActive: next };
    });
  }, [pushToast]);

  const toggleDrawer = useCallback(() => {
    setState((prev) => ({ ...prev, drawerOpen: !prev.drawerOpen }));
  }, []);

  const setTunnelVisionOpen = useCallback((open: boolean) => {
    setState((prev) => ({ ...prev, tunnelVisionOpen: open }));
  }, []);

  const setSettingsOpen = useCallback((open: boolean) => {
    setState((prev) => ({ ...prev, settingsOpen: open }));
  }, []);

  const updateSettings = useCallback(
    (partial: Partial<WorkspaceSettings>) => {
      setState((prev) => {
        const nextSettings = { ...prev.settings, ...partial };
        return { ...prev, settings: nextSettings };
      });
      if (partial.pomodoroMinutes && !timerRunning) {
        setSecondsLeft(partial.pomodoroMinutes * 60);
      }
      pushToast('Settings updated', 'success');
    },
    [pushToast, timerRunning]
  );

  const resetWorkspace = useCallback(() => {
    clearOfflineCache(true);
    setState(INITIAL_WORKSPACE_STATE);
    setTimerRunning(false);
    setSecondsLeft(INITIAL_WORKSPACE_STATE.settings.pomodoroMinutes * 60);
    pushToast('Workspace reset to default state', 'warning');
  }, [pushToast]);

  const selectTask = useCallback((taskId: string) => {
    setState((prev) => ({ ...prev, selectedTaskId: taskId }));
  }, []);

  const togglePriorityTask = useCallback((taskId: string) => {
    setState((prev) => {
      const target = prev.priorityTasks.find((t) => t.id === taskId);
      const willComplete = target && !target.completed;
      const nextHistory =
        willComplete && target && !prev.workHistory.some((w) => w.title === target.title)
          ? [
              {
                id: `wh-task-${Date.now()}`,
                title: target.title,
                domain: (target.tag === 'Physical'
                  ? 'Wellness'
                  : target.tag === 'Academic'
                  ? 'School'
                  : target.tag === 'Venture'
                  ? 'Ventures'
                  : 'Focus') as WorkHistoryEntry['domain'],
                date: formatTodayShort(),
                impact: `${target.duration} focus block`,
                detail: 'Completed from Top Non-Negotiable Priorities.',
                tier: 'epic' as const,
              },
              ...prev.workHistory,
            ]
          : prev.workHistory;
      return {
        ...prev,
        priorityTasks: prev.priorityTasks.map((t) =>
          t.id === taskId ? { ...t, completed: !t.completed } : t
        ),
        workHistory: nextHistory,
      };
    });
  }, []);

  const addPriorityTask = useCallback(
    (title: string, tag: PriorityTask['tag'], duration: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const newTask: PriorityTask = {
        id: `task-${Date.now()}`,
        title: trimmed,
        tag,
        duration: duration.trim() || '30m',
        completed: false,
        subtasks: [],
        reminders: [
          { id: `rem-${Date.now()}-1`, label: '24h ✓', state: 'done' },
          { id: `rem-${Date.now()}-2`, label: '2h Active', state: 'active' },
          { id: `rem-${Date.now()}-3`, label: '15m Lock', state: 'upcoming' },
        ],
        attachments: [],
        scratchpad: '',
      };
      setState((prev) => ({
        ...prev,
        priorityTasks: [...prev.priorityTasks, newTask],
        selectedTaskId: newTask.id,
      }));
      pushToast(`Added priority task: "${trimmed}"`, 'primary');
    },
    [pushToast]
  );

  const updatePriorityTask = useCallback(
    (taskId: string, partial: Partial<PriorityTask>) => {
      setState((prev) => ({
        ...prev,
        priorityTasks: prev.priorityTasks.map((t) =>
          t.id === taskId ? { ...t, ...partial } : t
        ),
      }));
      pushToast('Task updated', 'primary');
    },
    [pushToast]
  );

  const deletePriorityTask = useCallback(
    (taskId: string) => {
      setState((prev) => {
        const remaining = prev.priorityTasks.filter((t) => t.id !== taskId);
        return {
          ...prev,
          priorityTasks: remaining,
          selectedTaskId:
            prev.selectedTaskId === taskId ? remaining[0]?.id ?? '' : prev.selectedTaskId,
        };
      });
      pushToast('Task removed', 'warning');
    },
    [pushToast]
  );

  const toggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    setState((prev) => ({
      ...prev,
      priorityTasks: prev.priorityTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, completed: !s.completed } : s
              ),
            }
          : t
      ),
    }));
  }, []);

  const addSubtask = useCallback((taskId: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      priorityTasks: prev.priorityTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: [
                ...t.subtasks,
                { id: `sub-${Date.now()}`, title: trimmed, completed: false },
              ],
            }
          : t
      ),
    }));
  }, []);

  const deleteSubtask = useCallback((taskId: string, subtaskId: string) => {
    setState((prev) => ({
      ...prev,
      priorityTasks: prev.priorityTasks.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks.filter((s) => s.id !== subtaskId) }
          : t
      ),
    }));
  }, []);

  const addAttachment = useCallback(
    (taskId: string, name: string, meta: string, type: 'file' | 'link') => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        priorityTasks: prev.priorityTasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                attachments: [
                  ...t.attachments,
                  {
                    id: `att-${Date.now()}`,
                    name: trimmed,
                    meta: meta.trim() || (type === 'link' ? 'External link' : '120KB'),
                    type,
                  },
                ],
              }
            : t
        ),
      }));
      pushToast(`Attached "${trimmed}"`, 'primary');
    },
    [pushToast]
  );

  const deleteAttachment = useCallback((taskId: string, attachmentId: string) => {
    setState((prev) => ({
      ...prev,
      priorityTasks: prev.priorityTasks.map((t) =>
        t.id === taskId
          ? { ...t, attachments: t.attachments.filter((a) => a.id !== attachmentId) }
          : t
      ),
    }));
  }, []);

  const cycleReminderState = useCallback((taskId: string, reminderId: string) => {
    setState((prev) => ({
      ...prev,
      priorityTasks: prev.priorityTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              reminders: t.reminders.map((r) => {
                if (r.id !== reminderId) return r;
                const nextState =
                  r.state === 'upcoming' ? 'active' : r.state === 'active' ? 'done' : 'upcoming';
                return { ...r, state: nextState };
              }),
            }
          : t
      ),
    }));
  }, []);

  const updateScratchpad = useCallback((taskId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      priorityTasks: prev.priorityTasks.map((t) =>
        t.id === taskId ? { ...t, scratchpad: text } : t
      ),
    }));
  }, []);

  // Academic Units CRUD
  const addAcademicUnit = useCallback(
    (unit: Omit<AcademicUnit, 'id' | 'assignments'>) => {
      setState((prev) => ({
        ...prev,
        academicUnits: [
          ...prev.academicUnits,
          { ...unit, id: `unit-${Date.now()}`, assignments: [] },
        ],
      }));
      pushToast(`Added course unit: ${unit.title}`, 'success');
    },
    [pushToast]
  );

  const updateAcademicUnit = useCallback(
    (unitId: string, partial: Partial<AcademicUnit>) => {
      setState((prev) => ({
        ...prev,
        academicUnits: prev.academicUnits.map((u) =>
          u.id === unitId ? { ...u, ...partial } : u
        ),
      }));
      pushToast('Course unit updated', 'primary');
    },
    [pushToast]
  );

  const deleteAcademicUnit = useCallback(
    (unitId: string) => {
      setState((prev) => ({
        ...prev,
        academicUnits: prev.academicUnits.filter((u) => u.id !== unitId),
      }));
      pushToast('Course unit removed', 'warning');
    },
    [pushToast]
  );

  const toggleAssignment = useCallback((unitId: string, assignmentId: string) => {
    setState((prev) => ({
      ...prev,
      academicUnits: prev.academicUnits.map((u) => {
        if (u.id !== unitId) return u;
        return {
          ...u,
          assignments: u.assignments.map((a) =>
            a.id === assignmentId ? { ...a, completed: !a.completed } : a
          ),
        };
      }),
    }));
  }, []);

  const addAssignment = useCallback(
    (unitId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        academicUnits: prev.academicUnits.map((u) =>
          u.id === unitId
            ? {
                ...u,
                assignments: [
                  ...u.assignments,
                  { id: `a-${Date.now()}`, title: trimmed, completed: false },
                ],
              }
            : u
        ),
      }));
      pushToast(`Added assignment: ${trimmed}`, 'primary');
    },
    [pushToast]
  );

  const deleteAssignment = useCallback((unitId: string, assignmentId: string) => {
    setState((prev) => ({
      ...prev,
      academicUnits: prev.academicUnits.map((u) =>
        u.id === unitId
          ? { ...u, assignments: u.assignments.filter((a) => a.id !== assignmentId) }
          : u
      ),
    }));
  }, []);

  const toggleStudyBlock = useCallback(
    (blockId: string) => {
      setState((prev) => {
        const target = prev.studyBlocks.find((b) => b.id === blockId);
        const willComplete = target && !target.completed;
        if (willComplete && target) {
          pushToast(`Completed ${target.minutes}m block: ${target.title}`, 'success');
        }
        const nextHistory =
          willComplete && target && !prev.workHistory.some((w) => w.title === target.title)
            ? [
                {
                  id: `wh-sb-${Date.now()}`,
                  title: target.title,
                  domain: 'School' as const,
                  date: formatTodayShort(),
                  impact: `${target.minutes}m micro-block`,
                  detail: 'Completed low-friction academic sprint block.',
                  tier: 'rare' as const,
                },
                ...prev.workHistory,
              ]
            : prev.workHistory;
        return {
          ...prev,
          studyBlocks: prev.studyBlocks.map((b) =>
            b.id === blockId ? { ...b, completed: !b.completed } : b
          ),
          workHistory: nextHistory,
        };
      });
    },
    [pushToast]
  );

  const addStudyBlock = useCallback(
    (title: string, minutes: number) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        studyBlocks: [
          ...prev.studyBlocks,
          { id: `sb-${Date.now()}`, title: trimmed, minutes: minutes || 25, completed: false },
        ],
      }));
      pushToast(`Added ${minutes || 25}m study block`, 'primary');
    },
    [pushToast]
  );

  const updateStudyBlock = useCallback((blockId: string, partial: Partial<StudyBlock>) => {
    setState((prev) => ({
      ...prev,
      studyBlocks: prev.studyBlocks.map((b) => (b.id === blockId ? { ...b, ...partial } : b)),
    }));
  }, []);

  const deleteStudyBlock = useCallback((blockId: string) => {
    setState((prev) => ({
      ...prev,
      studyBlocks: prev.studyBlocks.filter((b) => b.id !== blockId),
    }));
  }, []);

  // Ventures CRUD
  const addVenture = useCallback(
    (venture: Omit<VentureProduct, 'id'>) => {
      setState((prev) => ({
        ...prev,
        ventures: [...prev.ventures, { ...venture, id: `v-${Date.now()}` }],
      }));
      pushToast(`Added venture: ${venture.name}`, 'success');
    },
    [pushToast]
  );

  const updateVenture = useCallback(
    (ventureId: string, partial: Partial<VentureProduct>) => {
      setState((prev) => ({
        ...prev,
        ventures: prev.ventures.map((v) => (v.id === ventureId ? { ...v, ...partial } : v)),
      }));
      pushToast('Venture updated', 'primary');
    },
    [pushToast]
  );

  const deleteVenture = useCallback(
    (ventureId: string) => {
      setState((prev) => ({
        ...prev,
        ventures: prev.ventures.filter((v) => v.id !== ventureId),
      }));
      pushToast('Venture removed', 'warning');
    },
    [pushToast]
  );

  const logRelease = useCallback(
    (release: string, venture: string, impact: string) => {
      const trimmed = release.trim();
      if (!trimmed) return;
      const finalVenture = venture.trim() || stateRef.current.ventures[0]?.name || 'General Venture';
      const finalImpact = impact.trim() || '+1 deployment';
      const todayStr = formatTodayShort();
      setState((prev) => ({
        ...prev,
        shippedReleases: [
          {
            id: `rel-${Date.now()}`,
            release: trimmed,
            venture: finalVenture,
            impact: finalImpact,
            tone: 'success',
            date: todayStr,
          },
          ...prev.shippedReleases,
        ],
        workHistory: [
          {
            id: `wh-rel-${Date.now()}`,
            title: trimmed,
            domain: 'Ventures',
            date: todayStr,
            impact: finalImpact,
            detail: `Shipped production release for ${finalVenture}.`,
            tier: 'epic',
          },
          ...prev.workHistory,
        ],
      }));
      pushToast(`Shipped release logged: ${trimmed}`, 'success');
    },
    [pushToast]
  );

  const updateRelease = useCallback((releaseId: string, partial: Partial<ShippedRelease>) => {
    setState((prev) => ({
      ...prev,
      shippedReleases: prev.shippedReleases.map((r) =>
        r.id === releaseId ? { ...r, ...partial } : r
      ),
    }));
  }, []);

  const deleteRelease = useCallback((releaseId: string) => {
    setState((prev) => ({
      ...prev,
      shippedReleases: prev.shippedReleases.filter((r) => r.id !== releaseId),
    }));
  }, []);

  // Client Pipeline & Scope CRUD
  const addClientProject = useCallback(
    (project: Omit<ClientProject, 'id'>) => {
      setState((prev) => ({
        ...prev,
        clientProjects: [...prev.clientProjects, { ...project, id: `cp-${Date.now()}` }],
      }));
      pushToast(`Added project: ${project.title}`, 'success');
    },
    [pushToast]
  );

  const updateClientProject = useCallback(
    (projectId: string, partial: Partial<ClientProject>) => {
      setState((prev) => ({
        ...prev,
        clientProjects: prev.clientProjects.map((p) =>
          p.id === projectId ? { ...p, ...partial } : p
        ),
      }));
      pushToast('Client project updated', 'primary');
    },
    [pushToast]
  );

  const deleteClientProject = useCallback(
    (projectId: string) => {
      setState((prev) => ({
        ...prev,
        clientProjects: prev.clientProjects.filter((p) => p.id !== projectId),
      }));
      pushToast('Client project removed', 'warning');
    },
    [pushToast]
  );

  const advanceClientProject = useCallback(
    (projectId: string) => {
      const stages: PipelineStage[] = ['Discovery', 'In Progress', 'Review', 'Delivered'];
      setState((prev) => {
        let deliveredEntry: WorkHistoryEntry | null = null;
        const nextProjects = prev.clientProjects.map((p) => {
          if (p.id !== projectId) return p;
          const idx = stages.indexOf(p.stage);
          const nextStage = stages[Math.min(stages.length - 1, idx + 1)];
          const nextStatus =
            nextStage === 'In Progress'
              ? '35% complete'
              : nextStage === 'Review'
              ? 'Awaiting sign-off'
              : nextStage === 'Delivered'
              ? formatTodayShort()
              : p.statusLabel;
          pushToast(`${p.title} moved to ${nextStage}`, 'primary');
          if (nextStage === 'Delivered' && p.stage !== 'Delivered') {
            deliveredEntry = {
              id: `wh-cp-${Date.now()}`,
              title: `${p.title} Delivered`,
              domain: 'Clients',
              date: formatTodayShort(),
              impact: `${p.effortHours}h sprint shipped`,
              detail: `Completed full client delivery and handoff for ${p.client}.`,
              tier: 'legendary',
            };
          }
          return {
            ...p,
            stage: nextStage,
            progress: nextStage === 'In Progress' ? p.progress ?? 35 : nextStage === 'Review' ? 95 : 100,
            statusLabel: nextStatus,
            signedOff: nextStage === 'Delivered' ? true : p.signedOff,
          };
        });
        return {
          ...prev,
          clientProjects: nextProjects,
          workHistory: deliveredEntry ? [deliveredEntry, ...prev.workHistory] : prev.workHistory,
        };
      });
    },
    [pushToast]
  );

  const resolveScopeCreep = useCallback(
    (itemId: string, action: 'add-on-scoped' | 'deferred' | 'pending') => {
      setState((prev) => {
        const target = prev.scopeCreepItems.find((i) => i.id === itemId);
        const nextHistory =
          action === 'add-on-scoped' && target
            ? [
                {
                  id: `wh-sc-${Date.now()}`,
                  title: `Protected Sprint Scope: ${target.title}`,
                  domain: 'Clients' as const,
                  date: formatTodayShort(),
                  impact: `+${target.hours}h isolated`,
                  detail: `Separated ${target.hours}h scope creep request from ${target.client} into a formal Phase 3 add-on.`,
                  tier: 'epic' as const,
                },
                ...prev.workHistory,
              ]
            : prev.workHistory;
        return {
          ...prev,
          scopeCreepItems: prev.scopeCreepItems.map((item) =>
            item.id === itemId ? { ...item, status: action } : item
          ),
          workHistory: nextHistory,
        };
      });
      if (action === 'add-on-scoped') {
        pushToast('Formal Phase 3 add-on logged and separated from sprint', 'success');
      } else if (action === 'deferred') {
        pushToast('Scope request deferred to Phase 3 backlog', 'primary');
      } else {
        pushToast('Scope request reopened', 'warning');
      }
    },
    [pushToast]
  );

  const addScopeCreep = useCallback(
    (title: string, client: string, hours: number) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        scopeCreepItems: [
          ...prev.scopeCreepItems,
          {
            id: `sc-${Date.now()}`,
            title: trimmed,
            client: client.trim() || prev.clientProjects[0]?.client || 'General Client',
            hours: hours || 3,
            status: 'pending',
          },
        ],
      }));
      pushToast(`Scope creep flagged: ${trimmed}`, 'warning');
    },
    [pushToast]
  );

  const updateScopeCreep = useCallback((itemId: string, partial: Partial<ScopeCreepItem>) => {
    setState((prev) => ({
      ...prev,
      scopeCreepItems: prev.scopeCreepItems.map((item) =>
        item.id === itemId ? { ...item, ...partial } : item
      ),
    }));
  }, []);

  const deleteScopeCreep = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      scopeCreepItems: prev.scopeCreepItems.filter((item) => item.id !== itemId),
    }));
  }, []);

  // Personal Wellness CRUD
  const logCravingResisted = useCallback(() => {
    setState((prev) => ({
      ...prev,
      cravingsBeaten: prev.cravingsBeaten + 1,
      habitTriggers: [
        {
          id: `ht-${Date.now()}`,
          title: 'Mid-sprint urge logged & redirected',
          replacement: 'Replaced with deep breath + 250ml water',
          badgeText: 'Resisted',
          tone: 'success',
        },
        ...prev.habitTriggers.slice(0, 4),
      ],
    }));
    pushToast('Craving resisted! Streak reinforced (+1)', 'success');
  }, [pushToast]);

  const updateStreaks = useCallback(
    (partial: {
      smokeFreeDays?: number;
      gymRunStreakDays?: number;
      academicsStreakDays?: number;
      cravingsBeaten?: number;
    }) => {
      setState((prev) => ({
        ...prev,
        ...partial,
      }));
      pushToast('Streaks updated', 'success');
    },
    [pushToast]
  );

  const toggleTrainingDay = useCallback((dayId: string) => {
    setState((prev) => ({
      ...prev,
      trainingDays: prev.trainingDays.map((d) =>
        d.id === dayId ? { ...d, completed: !d.completed } : d
      ),
    }));
  }, []);

  const updateTrainingDay = useCallback(
    (dayId: string, partial: Partial<TrainingDay>) => {
      setState((prev) => ({
        ...prev,
        trainingDays: prev.trainingDays.map((d) =>
          d.id === dayId ? { ...d, ...partial } : d
        ),
      }));
      pushToast('Training split day updated', 'primary');
    },
    [pushToast]
  );

  const incrementLiftWeight = useCallback(
    (liftId: string, delta: number) => {
      setState((prev) => ({
        ...prev,
        lifts: prev.lifts.map((l) =>
          l.id === liftId
            ? {
                ...l,
                weightLb: Math.max(45, l.weightLb + delta),
                deltaLb: l.deltaLb + delta,
                accent: 'success',
              }
            : l
        ),
      }));
      pushToast(`Logged ${delta > 0 ? `+${delta}` : delta} lb progression`, 'success');
    },
    [pushToast]
  );

  const addLift = useCallback(
    (name: string, weightLb: number, reps: number) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        lifts: [
          ...prev.lifts,
          {
            id: `lift-${Date.now()}`,
            name: trimmed,
            weightLb: weightLb || 135,
            reps: reps || 5,
            deltaLb: 0,
            accent: 'primary',
          },
        ],
      }));
      pushToast(`Added lift: ${trimmed}`, 'success');
    },
    [pushToast]
  );

  const updateLift = useCallback((liftId: string, partial: Partial<LiftEntry>) => {
    setState((prev) => ({
      ...prev,
      lifts: prev.lifts.map((l) => (l.id === liftId ? { ...l, ...partial } : l)),
    }));
  }, []);

  const deleteLift = useCallback((liftId: string) => {
    setState((prev) => ({
      ...prev,
      lifts: prev.lifts.filter((l) => l.id !== liftId),
    }));
  }, []);

  const addHabitTrigger = useCallback(
    (title: string, replacement: string, badgeText: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        habitTriggers: [
          {
            id: `ht-${Date.now()}`,
            title: trimmed,
            replacement: replacement.trim() || 'Redirected cleanly',
            badgeText: badgeText.trim() || 'Resisted',
            tone: 'success',
          },
          ...prev.habitTriggers,
        ],
      }));
      pushToast(`Logged habit trigger: ${trimmed}`, 'success');
    },
    [pushToast]
  );

  const deleteHabitTrigger = useCallback((triggerId: string) => {
    setState((prev) => ({
      ...prev,
      habitTriggers: prev.habitTriggers.filter((h) => h.id !== triggerId),
    }));
  }, []);

  // Waitlist CRUD
  const promoteIdeaToFocusSlot = useCallback(
    (ideaId: string) => {
      setState((prev) => {
        const idea = prev.waitlistIdeas.find((i) => i.id === ideaId);
        if (!idea) return prev;
        const alreadyTask = prev.priorityTasks.some((t) => t.title === idea.title);
        const newTask: PriorityTask = {
          id: `task-promoted-${Date.now()}`,
          title: idea.title,
          tag: 'Deep Focus',
          duration: '30m',
          completed: false,
          subtasks: [
            { id: `sub-p-${Date.now()}`, title: 'Scope MVP acceptance criteria', completed: false },
          ],
          reminders: [
            { id: `rem-p-1`, label: '24h ✓', state: 'done' },
            { id: `rem-p-2`, label: '2h Active', state: 'active' },
            { id: `rem-p-3`, label: '15m Lock', state: 'upcoming' },
          ],
          attachments: [],
          scratchpad: `Promoted from Idea Waitlist (${idea.domain}).`,
        };
        return {
          ...prev,
          waitlistIdeas: prev.waitlistIdeas.map((i) =>
            i.id === ideaId ? { ...i, promoted: true } : i
          ),
          parkedIdeaCount: Math.max(0, prev.parkedIdeaCount - 1),
          priorityTasks: alreadyTask
            ? prev.priorityTasks
            : [newTask, ...prev.priorityTasks],
          selectedTaskId: alreadyTask ? prev.selectedTaskId : newTask.id,
        };
      });
      pushToast('Idea promoted to Active Focus Slot', 'primary');
    },
    [pushToast]
  );

  const addWaitlistIdea = useCallback(
    (
      title: string,
      domain = 'Ventures',
      impact: 'High Impact' | 'Med Impact' = 'High Impact',
      effort: 'Low Effort' | 'Med Effort' | 'High Effort' = 'Low Effort',
      quadrant?: WaitlistIdea['quadrant'],
      statusBadge?: string
    ) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const roi =
        impact === 'High Impact' && effort === 'Low Effort'
          ? 9.2
          : impact === 'High Impact'
          ? 8.4
          : 7.4;
      const resolvedQuadrant: WaitlistIdea['quadrant'] =
        quadrant ?? (impact === 'High Impact' && effort === 'Low Effort' ? 'quick-win' : 'queue');
      const newIdea: WaitlistIdea = {
        id: `idea-${Date.now()}`,
        title: trimmed,
        domain,
        summary: `${domain} · Parked via Waitlist`,
        quadrant: resolvedQuadrant,
        impact,
        effort,
        roiScore: roi,
        statusBadge,
      };
      setState((prev) => ({
        ...prev,
        waitlistIdeas: [newIdea, ...prev.waitlistIdeas],
        parkedIdeaCount: prev.parkedIdeaCount + 1,
      }));
      pushToast(`Parked to Idea Waitlist: "${trimmed}"`, 'primary');
    },
    [pushToast]
  );

  const updateWaitlistIdea = useCallback(
    (ideaId: string, partial: Partial<WaitlistIdea>) => {
      setState((prev) => ({
        ...prev,
        waitlistIdeas: prev.waitlistIdeas.map((i) => (i.id === ideaId ? { ...i, ...partial } : i)),
      }));
      pushToast('Idea updated', 'primary');
    },
    [pushToast]
  );

  const deleteWaitlistIdea = useCallback(
    (ideaId: string) => {
      setState((prev) => ({
        ...prev,
        waitlistIdeas: prev.waitlistIdeas.filter((i) => i.id !== ideaId),
        parkedIdeaCount: Math.max(0, prev.parkedIdeaCount - 1),
      }));
      pushToast('Idea removed from waitlist', 'warning');
    },
    [pushToast]
  );

  // History & Milestones CRUD
  const logMilestone = useCallback(
    (
      title: string,
      domain: WorkHistoryEntry['domain'],
      impact: string,
      detail = 'Recorded manually in Achievement Vault.',
      tier: WorkHistoryEntry['tier'] = 'epic'
    ) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        workHistory: [
          {
            id: `wh-custom-${Date.now()}`,
            title: trimmed,
            domain,
            date: formatTodayShort(),
            impact: impact.trim() || 'Milestone Verified',
            detail: detail.trim() || 'Recorded manually in Achievement Vault.',
            tier,
          },
          ...prev.workHistory,
        ],
      }));
      pushToast(`Achievement unlocked & logged: "${trimmed}"`, 'success');
    },
    [pushToast]
  );

  const updateWorkHistoryEntry = useCallback(
    (entryId: string, partial: Partial<WorkHistoryEntry>) => {
      setState((prev) => ({
        ...prev,
        workHistory: prev.workHistory.map((w) => (w.id === entryId ? { ...w, ...partial } : w)),
      }));
      pushToast('History entry updated', 'primary');
    },
    [pushToast]
  );

  const deleteWorkHistoryEntry = useCallback(
    (entryId: string) => {
      setState((prev) => ({
        ...prev,
        workHistory: prev.workHistory.filter((w) => w.id !== entryId),
      }));
      pushToast('History entry deleted', 'warning');
    },
    [pushToast]
  );

  const handleQuickCapture = useCallback(
    (input: string) => {
      const trimmed = input.trim();
      if (!trimmed) return;
      if (state.activeRoute === 'school') {
        addStudyBlock(trimmed, 25);
      } else if (state.activeRoute === 'clients') {
        addScopeCreep(trimmed, stateRef.current.clientProjects[0]?.client || 'General Client', 2);
      } else if (state.activeRoute === 'ventures') {
        logRelease(trimmed, stateRef.current.ventures[0]?.name || 'General Venture', '+1 milestone');
      } else if (state.activeRoute === 'wellness') {
        addHabitTrigger(trimmed, 'Logged via Quick Capture', 'Logged');
      } else if (state.activeRoute === 'history') {
        logMilestone(trimmed, 'Focus', 'Milestone Verified', 'Logged via Quick Capture.', 'epic');
      } else {
        addWaitlistIdea(trimmed, 'General', 'High Impact', 'Low Effort');
      }
    },
    [
      state.activeRoute,
      addStudyBlock,
      addScopeCreep,
      logRelease,
      addHabitTrigger,
      addWaitlistIdea,
      logMilestone,
    ]
  );

  const acknowledgeNotification = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      acknowledgedNotifications: prev.acknowledgedNotifications.includes(id)
        ? prev.acknowledgedNotifications
        : [...prev.acknowledgedNotifications, id],
    }));
  }, []);

  // Computed Metrics
  const lockedProjectProgress = useMemo(() => {
    if (state.priorityTasks.length === 0) return 0;
    const checkedCount = state.priorityTasks.filter((t) => t.completed).length;
    return Math.min(100, Math.round((checkedCount / state.priorityTasks.length) * 100));
  }, [state.priorityTasks]);

  const pendingScopeItems = useMemo(
    () => state.scopeCreepItems.filter((item) => item.status === 'pending'),
    [state.scopeCreepItems]
  );

  const pendingScopeCount = pendingScopeItems.length;
  const pendingScopeHours = pendingScopeItems.reduce((sum, i) => sum + i.hours, 0);

  const activePipelineHours = useMemo(
    () =>
      state.clientProjects
        .filter((p) => p.stage !== 'Delivered')
        .reduce((sum, p) => sum + p.effortHours, 0),
    [state.clientProjects]
  );

  const totalActiveUsers = useMemo(
    () => state.ventures.reduce((sum, v) => sum + v.activeUsers, 0),
    [state.ventures]
  );

  return (
    <WorkspaceContext.Provider
      value={{
        state,
        setActiveRoute,
        toggleFocusLock,
        toggleDrawer,
        setTunnelVisionOpen,
        setSettingsOpen,
        updateSettings,
        resetWorkspace,
        selectTask,
        togglePriorityTask,
        addPriorityTask,
        updatePriorityTask,
        deletePriorityTask,
        toggleSubtask,
        addSubtask,
        deleteSubtask,
        addAttachment,
        deleteAttachment,
        cycleReminderState,
        updateScratchpad,
        addAcademicUnit,
        updateAcademicUnit,
        deleteAcademicUnit,
        toggleAssignment,
        addAssignment,
        deleteAssignment,
        toggleStudyBlock,
        addStudyBlock,
        updateStudyBlock,
        deleteStudyBlock,
        addVenture,
        updateVenture,
        deleteVenture,
        logRelease,
        updateRelease,
        deleteRelease,
        addClientProject,
        updateClientProject,
        deleteClientProject,
        advanceClientProject,
        resolveScopeCreep,
        addScopeCreep,
        updateScopeCreep,
        deleteScopeCreep,
        logCravingResisted,
        updateStreaks,
        toggleTrainingDay,
        updateTrainingDay,
        incrementLiftWeight,
        addLift,
        updateLift,
        deleteLift,
        addHabitTrigger,
        deleteHabitTrigger,
        promoteIdeaToFocusSlot,
        addWaitlistIdea,
        updateWaitlistIdea,
        deleteWaitlistIdea,
        handleQuickCapture,
        acknowledgeNotification,
        logMilestone,
        updateWorkHistoryEntry,
        deleteWorkHistoryEntry,
        secondsLeft,
        timerRunning,
        toggleTimer,
        resetTimer,
        lockedProjectProgress,
        pendingScopeCount,
        pendingScopeHours,
        activePipelineHours,
        totalActiveUsers,
        toasts,
        pushToast,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return ctx;
}

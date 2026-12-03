export type DomainRoute =
  | 'command-center'
  | 'school'
  | 'ventures'
  | 'clients'
  | 'wellness'
  | 'waitlist'
  | 'history';

export interface SubtaskItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface ReminderStep {
  id: string;
  label: string;
  state: 'done' | 'active' | 'upcoming';
}

export interface AttachmentItem {
  id: string;
  name: string;
  meta: string;
  type: 'file' | 'link';
}

export interface PriorityTask {
  id: string;
  title: string;
  tag: 'Deep Focus' | 'Admin' | 'Physical' | 'Academic' | 'Venture';
  duration: string;
  completed: boolean;
  subtasks: SubtaskItem[];
  reminders: ReminderStep[];
  attachments: AttachmentItem[];
  scratchpad: string;
}

export interface AssignmentItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface AcademicUnit {
  id: string;
  code: string;
  credits: number;
  title: string;
  gradePct: number;
  gradeLetter: string;
  nextMilestone: string;
  dueLabel: string;
  tone: 'warning' | 'primary' | 'success';
  assignments: AssignmentItem[];
}

export interface StudyBlock {
  id: string;
  title: string;
  minutes: number;
  completed: boolean;
}

export interface VentureProduct {
  id: string;
  name: string;
  activeUsers: number;
  milestoneTitle: string;
  milestonePct: number;
  tone: 'success' | 'primary';
}

export interface ShippedRelease {
  id: string;
  release: string;
  venture: string;
  impact: string;
  tone: 'success' | 'primary';
  date: string;
}

export type PipelineStage = 'Discovery' | 'In Progress' | 'Review' | 'Delivered';

export interface ClientProject {
  id: string;
  title: string;
  client: string;
  effortHours: number;
  signedOff?: boolean;
  stage: PipelineStage;
  progress?: number;
  statusLabel: string;
  isLocked?: boolean;
}

export interface ScopeCreepItem {
  id: string;
  title: string;
  client: string;
  hours: number;
  status: 'pending' | 'add-on-scoped' | 'deferred';
}

export interface TrainingDay {
  id: string;
  day: string;
  title: string;
  subtitle: string;
  completed: boolean;
  isToday?: boolean;
  type: 'gym' | 'run' | 'recovery';
  volumeLb?: number;
  distanceKm?: number;
}

export interface LiftEntry {
  id: string;
  name: string;
  weightLb: number;
  reps: number;
  deltaLb: number;
  accent?: 'success' | 'primary' | 'muted';
}

export interface HabitTrigger {
  id: string;
  title: string;
  replacement: string;
  badgeText: string;
  tone: 'success' | 'primary';
}

export interface WaitlistIdea {
  id: string;
  title: string;
  domain: string;
  summary: string;
  quadrant: 'quick-win' | 'big-bet' | 'queue';
  impact: 'High Impact' | 'Med Impact';
  effort: 'Low Effort' | 'Med Effort' | 'High Effort';
  roiScore: number;
  statusBadge?: string;
  promoted?: boolean;
}

export interface WorkHistoryEntry {
  id: string;
  title: string;
  domain: 'Clients' | 'Ventures' | 'School' | 'Wellness' | 'Focus';
  date: string;
  impact: string;
  detail: string;
  tier: 'legendary' | 'epic' | 'rare';
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'primary' | 'success' | 'warning';
}

export interface WorkspaceSettings {
  lockedProjectTitle: string;
  lockedProjectDomain: string;
  pomodoroMinutes: number;
  degreeCreditsDone: number;
  degreeCreditsTotal: number;
  daysRemaining: number;
  dailyStudyFloorMins: number;
  activeUsersTarget: number;
  shippingVelocity: string;
  avgCycleTime: string;
}

export interface WorkspaceState {
  activeRoute: DomainRoute;
  focusLockActive: boolean;
  drawerOpen: boolean;
  tunnelVisionOpen: boolean;
  settingsOpen: boolean;
  selectedTaskId: string;
  settings: WorkspaceSettings;
  priorityTasks: PriorityTask[];
  academicUnits: AcademicUnit[];
  studyBlocks: StudyBlock[];
  ventures: VentureProduct[];
  shippedReleases: ShippedRelease[];
  growthHistory: { month: string; value: number }[];
  clientProjects: ClientProject[];
  scopeCreepItems: ScopeCreepItem[];
  smokeFreeDays: number;
  cravingsBeaten: number;
  gymRunStreakDays: number;
  academicsStreakDays: number;
  trainingDays: TrainingDay[];
  lifts: LiftEntry[];
  habitTriggers: HabitTrigger[];
  waitlistIdeas: WaitlistIdea[];
  parkedIdeaCount: number;
  acknowledgedNotifications: string[];
  workHistory: WorkHistoryEntry[];
}


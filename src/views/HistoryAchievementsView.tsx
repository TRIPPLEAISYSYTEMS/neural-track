import React, { useState, useMemo } from 'react';
import {
  Trophy,
  Award,
  Flame,
  Dumbbell,
  Rocket,
  ShieldCheck,
  GraduationCap,
  Target,
  Sparkles,
  Plus,
  Search,
  Copy,
  Check,
  X,
  Zap,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { WorkHistoryEntry } from '../types/neuralTrack';

interface AchievementBadge {
  id: string;
  title: string;
  subtitle: string;
  domain: WorkHistoryEntry['domain'];
  rarity: 'Legendary' | 'Epic' | 'Rare';
  unlocked: boolean;
  progressCurrent: number;
  progressTarget: number;
  progressLabel: string;
  earnedDate: string;
  criteria: string;
  metricHighlight: string;
  icon: React.FC<{ className?: string }>;
}

export const HistoryAchievementsView: React.FC = () => {
  const {
    state,
    logMilestone,
    updateWorkHistoryEntry,
    deleteWorkHistoryEntry,
    totalActiveUsers,
    pushToast,
  } = useWorkspace();

  const [domainFilter, setDomainFilter] = useState<'All' | WorkHistoryEntry['domain']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedTrophy, setSelectedTrophy] = useState<AchievementBadge | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add Milestone Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDomain, setNewDomain] = useState<WorkHistoryEntry['domain']>('Ventures');
  const [newImpact, setNewImpact] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newTier, setNewTier] = useState<WorkHistoryEntry['tier']>('epic');

  // Inline Edit Work History Entry State
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editEntryForm, setEditEntryForm] = useState<Partial<WorkHistoryEntry>>({});

  const deliveredProjects = useMemo(
    () => state.clientProjects.filter((p) => p.stage === 'Delivered'),
    [state.clientProjects]
  );

  const deliveredHours = useMemo(
    () => deliveredProjects.reduce((sum, p) => sum + p.effortHours, 0),
    [deliveredProjects]
  );

  const scopedHoursProtected = useMemo(
    () =>
      state.scopeCreepItems
        .filter((s) => s.status !== 'pending')
        .reduce((sum, s) => sum + s.hours, 0),
    [state.scopeCreepItems]
  );

  const completedTasksCount = state.priorityTasks.filter((t) => t.completed).length;
  const primaryLift =
    state.lifts.find((l) => l.name.toLowerCase().includes('bench')) ?? state.lifts[0];
  const primaryLiftWeight = primaryLift?.weightLb ?? 0;
  const topLiftsSummary =
    state.lifts.length > 0
      ? state.lifts
          .slice(0, 3)
          .map((l) => `${l.weightLb} lb ${l.name}`)
          .join(' · ')
      : 'No lifts tracked yet';
  const weeklyLiftVolume = state.trainingDays
    .filter((d) => d.completed && d.type === 'gym')
    .reduce((sum, d) => sum + (d.volumeLb ?? 0), 0);
  const promotedIdeasCount = state.waitlistIdeas.filter((i) => i.promoted).length;
  const completedStudyBlocks = state.studyBlocks.filter((b) => b.completed).length;
  const userTarget = Math.max(1, state.settings.activeUsersTarget || 100);

  const achievements: AchievementBadge[] = useMemo(
    () => [
      {
        id: 'ach-smoke-free',
        title: 'Iron Discipline',
        subtitle: `${state.smokeFreeDays}-Day Smoke-Free Streak`,
        domain: 'Wellness',
        rarity: 'Legendary',
        unlocked: state.smokeFreeDays >= 21,
        progressCurrent: state.smokeFreeDays,
        progressTarget: 21,
        progressLabel: `${state.smokeFreeDays} / 21 days`,
        earnedDate: state.smokeFreeDays >= 21 ? 'Unlocked' : 'In Progress',
        criteria: 'Maintain 21+ consecutive smoke-free days while shipping work.',
        metricHighlight: `${state.smokeFreeDays * 20} cigs skipped · ${state.cravingsBeaten} cravings beaten`,
        icon: Flame,
      },
      {
        id: 'ach-double-plate',
        title: 'Heavy Iron Vanguard',
        subtitle: topLiftsSummary,
        domain: 'Wellness',
        rarity: 'Legendary',
        unlocked: primaryLiftWeight >= 205,
        progressCurrent: primaryLiftWeight,
        progressTarget: 205,
        progressLabel: primaryLift
          ? `${primaryLiftWeight} / 205 lb ${primaryLift.name}`
          : '0 / 205 lb',
        earnedDate: primaryLiftWeight >= 205 ? 'Unlocked' : 'In Progress',
        criteria: 'Hit progressive overload PR of 205 lb+ on a compound lift.',
        metricHighlight: `${weeklyLiftVolume.toLocaleString()} lb completed volume · ${state.gymRunStreakDays}d gym+run streak`,
        icon: Dumbbell,
      },
      {
        id: 'ach-product-shipper',
        title: 'Solo Product Engine',
        subtitle: `${totalActiveUsers} Active Users Across ${state.ventures.length} Tools`,
        domain: 'Ventures',
        rarity: 'Legendary',
        unlocked: totalActiveUsers >= userTarget,
        progressCurrent: totalActiveUsers,
        progressTarget: userTarget,
        progressLabel: `${totalActiveUsers} / ${userTarget} users`,
        earnedDate: totalActiveUsers >= userTarget ? 'Unlocked' : 'In Progress',
        criteria: `Reach ${userTarget}+ active users across solo ventures through consistent shipping.`,
        metricHighlight: `${state.settings.shippingVelocity} shipping velocity · ${state.shippedReleases.length} releases`,
        icon: Rocket,
      },
      {
        id: 'ach-pipeline-closer',
        title: 'Pipeline Closer',
        subtitle: `Shipped ${deliveredProjects.length} Client Sprint${deliveredProjects.length === 1 ? '' : 's'} (${deliveredHours}h)`,
        domain: 'Clients',
        rarity: 'Epic',
        unlocked: deliveredHours >= 20,
        progressCurrent: deliveredHours,
        progressTarget: 20,
        progressLabel: `${deliveredHours} / 20h delivered`,
        earnedDate: deliveredHours >= 20 ? 'Unlocked' : 'In Progress',
        criteria: 'Deliver 20h+ of client sprint scope on schedule with stakeholder sign-off.',
        metricHighlight:
          deliveredProjects.length > 0
            ? `${deliveredProjects[0].client} · ${deliveredProjects[0].title}`
            : 'Deliver a client project on Clients view to progress',
        icon: Trophy,
      },
      {
        id: 'ach-scope-guardian',
        title: 'Zero Scope Bleed',
        subtitle: 'Scope Discipline & Boundary Guard',
        domain: 'Clients',
        rarity: 'Epic',
        unlocked: scopedHoursProtected > 0,
        progressCurrent: scopedHoursProtected > 0 ? 1 : 0,
        progressTarget: 1,
        progressLabel: scopedHoursProtected > 0 ? `${scopedHoursProtected}h bounded` : '0 / 1 bounded',
        earnedDate: scopedHoursProtected > 0 ? 'Unlocked' : 'In Progress',
        criteria: 'Contain an out-of-scope client request via formal Add-On or Phase 3 deferral.',
        metricHighlight:
          scopedHoursProtected > 0
            ? `+${scopedHoursProtected}h protected from scope creep`
            : 'Resolve a scope item on Clients view to unlock',
        icon: ShieldCheck,
      },
      {
        id: 'ach-gpa-guardian',
        title: 'Study Floor Guardian',
        subtitle: '14-Day Low-Burnout Study Streak',
        domain: 'School',
        rarity: 'Epic',
        unlocked: state.academicsStreakDays >= 14,
        progressCurrent: state.academicsStreakDays,
        progressTarget: 14,
        progressLabel: `${state.academicsStreakDays} / 14 days`,
        earnedDate: state.academicsStreakDays >= 14 ? 'Unlocked' : 'In Progress',
        criteria: `Sustain at least ${state.settings.dailyStudyFloorMins}m/day academic execution for 14 straight days.`,
        metricHighlight: `${state.settings.degreeCreditsDone} / ${state.settings.degreeCreditsTotal} credits · ${completedStudyBlocks} blocks done today`,
        icon: GraduationCap,
      },
      {
        id: 'ach-sprint-sweeper',
        title: 'Non-Negotiable Sweeper',
        subtitle: 'Clear All 3 Daily Focus Priorities',
        domain: 'Focus',
        rarity: 'Rare',
        unlocked: completedTasksCount >= 3,
        progressCurrent: completedTasksCount,
        progressTarget: 3,
        progressLabel: `${completedTasksCount} / 3 tasks cleared`,
        earnedDate: completedTasksCount >= 3 ? 'Unlocked' : 'In Progress',
        criteria: 'Complete 3+ Top Non-Negotiable Priorities in Command Center.',
        metricHighlight:
          completedTasksCount >= 3
            ? 'Daily priority sweep achieved'
            : `${Math.max(0, 3 - completedTasksCount)} remaining in Command Center`,
        icon: Target,
      },
      {
        id: 'ach-idea-catalyst',
        title: 'Waitlist Catalyst',
        subtitle: 'Promote High-Impact Incubator Idea',
        domain: 'Focus',
        rarity: 'Rare',
        unlocked: promotedIdeasCount > 0,
        progressCurrent: promotedIdeasCount,
        progressTarget: 1,
        progressLabel: `${promotedIdeasCount} / 1 promoted`,
        earnedDate: promotedIdeasCount > 0 ? 'Unlocked' : 'In Progress',
        criteria: 'Promote a validated Quick Win from the Idea Waitlist into Focus Slot.',
        metricHighlight:
          promotedIdeasCount > 0
            ? `${promotedIdeasCount} high-impact idea promoted`
            : 'Promote an idea from Waitlist to unlock',
        icon: Sparkles,
      },
    ],
    [
      state.smokeFreeDays,
      state.cravingsBeaten,
      state.gymRunStreakDays,
      state.academicsStreakDays,
      state.ventures.length,
      state.shippedReleases.length,
      state.settings.shippingVelocity,
      state.settings.degreeCreditsDone,
      state.settings.degreeCreditsTotal,
      state.settings.dailyStudyFloorMins,
      userTarget,
      primaryLift,
      primaryLiftWeight,
      topLiftsSummary,
      weeklyLiftVolume,
      totalActiveUsers,
      deliveredProjects,
      deliveredHours,
      scopedHoursProtected,
      completedTasksCount,
      promotedIdeasCount,
      completedStudyBlocks,
    ]
  );

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.workHistory.filter((item) => {
      const matchesDomain = domainFilter === 'All' || item.domain === domainFilter;
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.impact.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q);
      return matchesDomain && matchesSearch;
    });
  }, [state.workHistory, domainFilter, searchQuery]);

  const domainStats = useMemo(() => {
    const domains: WorkHistoryEntry['domain'][] = [
      'Clients',
      'Ventures',
      'School',
      'Wellness',
      'Focus',
    ];
    const total = Math.max(1, state.workHistory.length);
    return domains.map((d) => {
      const count = state.workHistory.filter((w) => w.domain === d).length;
      return {
        domain: d,
        count,
        pct: Math.round((count / total) * 100),
      };
    });
  }, [state.workHistory]);

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    logMilestone(newTitle, newDomain, newImpact || 'Milestone Verified', newDetail, newTier);
    setNewTitle('');
    setNewImpact('');
    setNewDetail('');
    setShowAddForm(false);
  };

  const handleCopyTrophy = (trophy: AchievementBadge) => {
    const summary = `[Neural Track Achievement] ${trophy.title} (${trophy.rarity}) — ${trophy.subtitle} | ${trophy.metricHighlight}`;
    navigator.clipboard?.writeText(summary).catch(() => {});
    setCopiedId(trophy.id);
    pushToast('Victory summary copied to clipboard', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const rarityStyles = (rarity: AchievementBadge['rarity'], unlocked: boolean) => {
    if (!unlocked) {
      return {
        card: 'bg-surface-container-low border-outline-variant opacity-80 hover:opacity-100',
        badgeBg: 'bg-surface-container-highest text-on-surface-variant border-outline-variant',
        iconBox: 'bg-surface-container border-outline-variant text-on-surface-variant',
        bar: 'bg-outline',
        accentText: 'text-on-surface-variant',
      };
    }
    if (rarity === 'Legendary') {
      return {
        card: 'bg-surface-container border-warning/50 shadow-[0_0_28px_rgba(245,158,11,0.12)] hover:border-warning',
        badgeBg: 'bg-warning-container/80 text-on-warning-container border-warning/40',
        iconBox: 'bg-warning-container border-warning/50 text-warning shadow-[0_0_16px_rgba(245,158,11,0.28)]',
        bar: 'bg-warning',
        accentText: 'text-warning',
      };
    }
    if (rarity === 'Epic') {
      return {
        card: 'bg-surface-container border-primary/45 shadow-[0_0_24px_rgba(0,229,255,0.10)] hover:border-primary',
        badgeBg: 'bg-primary-container/80 text-on-primary-container border-primary/40',
        iconBox: 'bg-primary-container border-primary/50 text-primary shadow-[0_0_16px_rgba(0,229,255,0.28)]',
        bar: 'bg-primary',
        accentText: 'text-primary',
      };
    }
    return {
      card: 'bg-surface-container border-success/45 shadow-[0_0_24px_rgba(16,185,129,0.10)] hover:border-success',
      badgeBg: 'bg-success-container/80 text-on-success-container border-success/40',
      iconBox: 'bg-success-container border-success/50 text-success shadow-[0_0_16px_rgba(16,185,129,0.25)]',
      bar: 'bg-success',
      accentText: 'text-success',
    };
  };

  const domainAccent = (domain: WorkHistoryEntry['domain']) => {
    switch (domain) {
      case 'Clients':
        return { dot: 'bg-primary', text: 'text-primary', bar: 'bg-primary' };
      case 'Ventures':
        return { dot: 'bg-success', text: 'text-success', bar: 'bg-success' };
      case 'School':
        return { dot: 'bg-warning', text: 'text-warning', bar: 'bg-warning' };
      case 'Wellness':
        return { dot: 'bg-success', text: 'text-success', bar: 'bg-emerald-400' };
      default:
        return { dot: 'bg-primary', text: 'text-primary', bar: 'bg-cyan-300' };
    }
  };

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-5 lg:p-gutter-xl flex flex-col gap-gutter-lg">
      {/* Flashy Trophy Vault Hero Banner */}
      <section aria-label="Achievement Vault Summary">
        <article
          className="relative overflow-hidden bg-surface-container border border-primary/40 rounded-md p-4 sm:p-gutter-xl focus-card-glow flex flex-col gap-5 sm:gap-6"
          style={{
            backgroundImage:
              'radial-gradient(circle at 12% 15%, rgba(0, 229, 255, 0.14), transparent 42%), radial-gradient(circle at 88% 20%, rgba(245, 158, 11, 0.13), transparent 38%), radial-gradient(circle at 55% 100%, rgba(16, 185, 129, 0.10), transparent 45%)',
          }}
        >
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-md bg-warning-container border border-warning/50 flex items-center justify-center text-warning shadow-[0_0_20px_rgba(245,158,11,0.28)] shrink-0">
                <Trophy className="w-6 h-6" />
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2 text-label-sm font-mono">
                  <span className="text-warning uppercase tracking-wider">Hall of Execution</span>
                  <span className="text-outline" aria-hidden="true">·</span>
                  <span className="text-primary tabular-nums">{unlockedCount} / {achievements.length} Trophies Unlocked</span>
                </div>
                <h1 className="font-display text-display-sm text-on-surface text-balance">
                  Achievements &amp; Work History
                </h1>
                <p className="text-body-md text-on-surface-variant max-w-2xl">
                  Verified milestones, shipped releases, signed-off client sprints, and unbroken discipline streaks across Neural Track.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Log Achievement</span>
            </button>
          </header>

          {/* Log New Achievement Inline Form */}
          {showAddForm && (
            <form
              onSubmit={handleLogSubmit}
              className="bg-surface-container-low/95 border border-primary/40 rounded-md p-4 grid grid-cols-1 md:grid-cols-6 gap-3"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Achievement or completed work title..."
                className="md:col-span-2 bg-surface-container border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
              <select
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value as WorkHistoryEntry['domain'])}
                className="bg-surface-container border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Ventures">Ventures</option>
                <option value="Clients">Clients</option>
                <option value="School">School</option>
                <option value="Wellness">Wellness</option>
                <option value="Focus">Focus</option>
              </select>
              <input
                type="text"
                value={newImpact}
                onChange={(e) => setNewImpact(e.target.value)}
                placeholder="Impact (e.g. +5 lb PR or +14 teams)"
                className="bg-surface-container border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
              <select
                value={newTier}
                onChange={(e) => setNewTier(e.target.value as WorkHistoryEntry['tier'])}
                className="bg-surface-container border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="legendary">Legendary</option>
                <option value="epic">Epic</option>
                <option value="rare">Rare</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-success text-on-success font-label text-label-lg hover:opacity-90 cursor-pointer"
              >
                Save Win
              </button>
              <input
                type="text"
                value={newDetail}
                onChange={(e) => setNewDetail(e.target.value)}
                placeholder="Optional context or milestone breakdown..."
                className="md:col-span-6 bg-surface-container border border-outline-variant rounded px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
            </form>
          )}

          {/* 4-Column Luminous Stat Showcase */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <div className="bg-surface-container-low/90 border border-outline-variant rounded p-3.5 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                Verified Wins Logged
              </span>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-mono-lg text-primary tabular-nums">
                  {state.workHistory.length}
                </span>
                <span className="font-mono text-mono-sm text-success">Live synced</span>
              </div>
            </div>

            <div className="bg-surface-container-low/90 border border-outline-variant rounded p-3.5 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                Active Product Users
              </span>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-mono-lg text-success tabular-nums">
                  {totalActiveUsers}
                </span>
                <span className="font-mono text-mono-sm text-success">
                  Across {state.ventures.length} tools
                </span>
              </div>
            </div>

            <div className="bg-surface-container-low/90 border border-outline-variant rounded p-3.5 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                Combined Streak Days
              </span>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-mono-lg text-warning tabular-nums">
                  {state.smokeFreeDays + state.gymRunStreakDays + state.academicsStreakDays}d
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant">3 active</span>
              </div>
            </div>

            <div className="bg-surface-container-low/90 border border-outline-variant rounded p-3.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  Trophy Completion
                </span>
                <span className="font-mono text-mono-sm text-warning tabular-nums">
                  {Math.round((unlockedCount / achievements.length) * 100)}%
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                  {unlockedCount} / {achievements.length}
                </span>
                <span className="font-mono text-mono-sm text-primary">
                  {new Date().getFullYear()} Edition
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary via-success to-warning rounded-full transition-all duration-300"
                  style={{ width: `${(unlockedCount / achievements.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Collectible Achievement Trophies Showcase */}
      <section aria-label="Achievement Trophy Cabinet" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Trophy Cabinet &amp; Milestones
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              Click any trophy to inspect unlock criteria and copy a shareable victory card
            </p>
          </div>
          <span className="font-mono text-mono-sm text-warning tabular-nums">
            {unlockedCount} Unlocked · {achievements.length - unlockedCount} In Progress
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-gutter-md items-stretch">
          {achievements.map((trophy) => {
            const Icon = trophy.icon;
            const styles = rarityStyles(trophy.rarity, trophy.unlocked);
            const pct = Math.min(
              100,
              Math.round((trophy.progressCurrent / Math.max(1, trophy.progressTarget)) * 100)
            );
            return (
              <button
                key={trophy.id}
                type="button"
                onClick={() => setSelectedTrophy(trophy)}
                className={`h-full text-left border rounded-md p-4 flex flex-col justify-between gap-3.5 transition-all duration-150 cursor-pointer hover:-translate-y-0.5 ${styles.card}`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-md border flex items-center justify-center shrink-0 ${styles.iconBox}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-right">
                      <span className={`block font-mono text-mono-sm uppercase ${styles.accentText}`}>
                        {trophy.rarity}
                      </span>
                      <span className="block font-mono text-[11px] text-on-surface-variant">
                        {trophy.unlocked ? `Earned ${trophy.earnedDate}` : 'Locked'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-title text-title-sm text-on-surface">{trophy.title}</h3>
                    <p className="text-body-sm text-on-surface-variant mt-0.5">{trophy.subtitle}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 pt-2 border-t border-outline-variant/80">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-on-surface-variant">{trophy.domain}</span>
                    <span className={`tabular-nums ${styles.accentText}`}>
                      {trophy.progressLabel}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${styles.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Domain Output Matrix + Chronological Victory Ledger */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-md items-start">
        {/* Domain Output Distribution */}
        <article className="bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-4">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Domain Output Mix
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Distribution of logged achievements &amp; completed work
              </p>
            </div>
            <Award className="w-5 h-5 text-primary" />
          </header>

          <div className="flex flex-col gap-3">
            {domainStats.map((stat) => {
              const accent = domainAccent(stat.domain);
              return (
                <div key={stat.domain} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-on-surface font-label">{stat.domain}</span>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {stat.count} wins ({stat.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
                      style={{ width: `${stat.count === 0 ? 0 : Math.max(4, stat.pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded p-3 flex items-center justify-between mt-1">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-body-sm text-on-surface-variant">Auto-capture active</span>
            </div>
            <span className="font-mono text-mono-sm text-primary">All Domains</span>
          </div>
        </article>

        {/* Chronological Work & Achievement Ledger */}
        <article className="xl:col-span-2 bg-surface-container border border-outline-variant rounded-md p-4 sm:p-gutter-lg flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Chronological Work Ledger
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Real-time stream of shipped code, client deliveries, exam prep, and PRs
              </p>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter history..."
                aria-label="Filter work history"
                className="w-full bg-surface-container-low border border-outline-variant rounded pl-8 pr-3 py-1.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
            </div>
          </header>

          {/* Segmented Domain Filters */}
          <div className="flex items-center gap-1 p-1 bg-surface-container-low border border-outline-variant rounded-md w-full sm:w-fit overflow-x-auto no-scrollbar">
            {(['All', 'Clients', 'Ventures', 'School', 'Wellness', 'Focus'] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDomainFilter(tab)}
                  className={`px-3 py-1 rounded-sm font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                    domainFilter === tab
                      ? 'bg-primary-container text-on-primary-container border border-primary/30'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>

          {/* Glowing Timeline Rail */}
          {filteredHistory.length === 0 ? (
            <div className="bg-surface-container-low border border-outline-variant rounded p-6 text-center flex flex-col items-center gap-2">
              <span className="font-title text-title-sm text-on-surface">
                No matching wins in this filter
              </span>
              <span className="text-body-sm text-on-surface-variant">
                Try clearing the search filter or log a new achievement above.
              </span>
            </div>
          ) : (
            <div className="relative pl-5 flex flex-col gap-3">
              <div
                className="absolute left-[7px] top-2 bottom-2 w-px bg-gradient-to-b from-primary/60 via-success/40 to-outline-variant"
                aria-hidden="true"
              />
              {filteredHistory.map((entry) => {
                const accent = domainAccent(entry.domain);
                const tierGlow =
                  entry.tier === 'legendary'
                    ? 'border-warning/40 hover:border-warning/70'
                    : entry.tier === 'epic'
                    ? 'border-primary/35 hover:border-primary/60'
                    : 'border-outline-variant hover:border-success/50';
                const isEditing = editingEntryId === entry.id;

                return (
                  <div key={entry.id} className="relative">
                    <span
                      className={`absolute -left-5 top-4 w-3.5 h-3.5 rounded-full border-2 border-surface ${accent.dot}`}
                      aria-hidden="true"
                    />
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          updateWorkHistoryEntry(entry.id, editEntryForm);
                          setEditingEntryId(null);
                        }}
                        className="bg-surface-container-high border border-primary/50 rounded p-3.5 flex flex-col gap-2.5"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <input
                            type="text"
                            value={editEntryForm.title ?? ''}
                            onChange={(e) =>
                              setEditEntryForm((f) => ({ ...f, title: e.target.value }))
                            }
                            placeholder="Title"
                            className="sm:col-span-2 bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                          />
                          <select
                            value={editEntryForm.domain ?? entry.domain}
                            onChange={(e) =>
                              setEditEntryForm((f) => ({
                                ...f,
                                domain: e.target.value as WorkHistoryEntry['domain'],
                              }))
                            }
                            className="bg-surface-container border border-outline-variant rounded px-2 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                          >
                            <option value="Ventures">Ventures</option>
                            <option value="Clients">Clients</option>
                            <option value="School">School</option>
                            <option value="Wellness">Wellness</option>
                            <option value="Focus">Focus</option>
                          </select>
                          <select
                            value={editEntryForm.tier ?? entry.tier}
                            onChange={(e) =>
                              setEditEntryForm((f) => ({
                                ...f,
                                tier: e.target.value as WorkHistoryEntry['tier'],
                              }))
                            }
                            className="bg-surface-container border border-outline-variant rounded px-2 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                          >
                            <option value="legendary">Legendary</option>
                            <option value="epic">Epic</option>
                            <option value="rare">Rare</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={editEntryForm.impact ?? ''}
                            onChange={(e) =>
                              setEditEntryForm((f) => ({ ...f, impact: e.target.value }))
                            }
                            placeholder="Impact"
                            className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                          />
                          <input
                            type="text"
                            value={editEntryForm.date ?? ''}
                            onChange={(e) =>
                              setEditEntryForm((f) => ({ ...f, date: e.target.value }))
                            }
                            placeholder="Date"
                            className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 font-mono text-body-sm text-on-surface focus:border-primary focus:outline-none"
                          />
                          <div className="flex items-center gap-1.5">
                            <button
                              type="submit"
                              className="flex-1 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingEntryId(null)}
                              className="px-3 py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-sm cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                        <input
                          type="text"
                          value={editEntryForm.detail ?? ''}
                          onChange={(e) =>
                            setEditEntryForm((f) => ({ ...f, detail: e.target.value }))
                          }
                          placeholder="Detail"
                          className="bg-surface-container border border-outline-variant rounded px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </form>
                    ) : (
                      <div
                        className={`group bg-surface-container-low border rounded p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${tierGlow}`}
                      >
                        <div className="flex flex-col gap-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                            <span className={accent.text}>{entry.domain}</span>
                            <span className="text-outline" aria-hidden="true">·</span>
                            <span className="text-on-surface-variant uppercase">{entry.tier}</span>
                            <span className="text-outline" aria-hidden="true">·</span>
                            <span className="text-on-surface-variant tabular-nums">{entry.date}</span>
                          </div>
                          <h3 className="font-title text-title-sm text-on-surface">{entry.title}</h3>
                          <p className="text-body-sm text-on-surface-variant">{entry.detail}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 sm:text-right">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-sm font-mono text-mono-sm tabular-nums ${
                              entry.tier === 'legendary'
                                ? 'bg-warning-container text-on-warning-container'
                                : entry.tier === 'epic'
                                ? 'bg-primary-container text-on-primary-container'
                                : 'bg-success-container text-on-success-container'
                            }`}
                          >
                            {entry.impact}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEntryId(entry.id);
                              setEditEntryForm({
                                title: entry.title,
                                domain: entry.domain,
                                tier: entry.tier,
                                impact: entry.impact,
                                detail: entry.detail,
                                date: entry.date,
                              });
                            }}
                            aria-label={`Edit ${entry.title}`}
                            className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-primary transition-opacity cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteWorkHistoryEntry(entry.id)}
                            aria-label={`Delete ${entry.title}`}
                            className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 p-1.5 text-on-surface-variant hover:text-warning transition-opacity cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>

      {/* Trophy Spotlight Modal */}
      {selectedTrophy && (
        <div
          className="fixed inset-0 z-50 bg-[#020614]/88 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trophy-spotlight-title"
        >
          <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-[#0B1533] border border-warning/40 rounded-md p-5 sm:p-gutter-xl shadow-[0_0_40px_rgba(245,158,11,0.16)] flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-md border flex items-center justify-center ${
                    rarityStyles(selectedTrophy.rarity, selectedTrophy.unlocked).iconBox
                  }`}
                >
                  <selectedTrophy.icon className="w-6 h-6" />
                </div>
                <div>
                  <span
                    className={`font-mono text-mono-sm uppercase ${
                      rarityStyles(selectedTrophy.rarity, selectedTrophy.unlocked).accentText
                    }`}
                  >
                    {selectedTrophy.rarity} · {selectedTrophy.domain}
                  </span>
                  <h2
                    id="trophy-spotlight-title"
                    className="font-headline text-headline-md text-on-surface"
                  >
                    {selectedTrophy.title}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrophy(null)}
                aria-label="Close trophy details"
                className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-surface-container-low border border-outline-variant rounded p-3.5 flex flex-col gap-2">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                Unlock Criteria
              </span>
              <p className="text-body-md text-on-surface">{selectedTrophy.criteria}</p>
              <span className="font-mono text-mono-sm text-success pt-1">
                {selectedTrophy.metricHighlight}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-mono-sm text-on-surface-variant">
                {selectedTrophy.unlocked
                  ? `Unlocked · ${selectedTrophy.earnedDate}`
                  : `Progress · ${selectedTrophy.progressLabel}`}
              </span>
              <button
                type="button"
                onClick={() => handleCopyTrophy(selectedTrophy)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-on-primary-container cursor-pointer"
              >
                {copiedId === selectedTrophy.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Victory Card
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

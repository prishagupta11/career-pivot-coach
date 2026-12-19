'use client';

import Link from 'next/link';
import { 
  ArrowRight, 
  CalendarDays, 
  Send, 
  CheckCircle2, 
  AlertTriangle, 
  FolderGit2,
  Target,
  AudioWaveform,
  User,
  TrendingUp
} from 'lucide-react';
import { useAppState } from '@/lib/storage';
import { useAuth } from '@/context/AuthContext';
import {
  ReadinessRing,
  SkillRadarChart,
  WeeklyHoursChart,
} from '@/components/charts/PivotCharts';

export default function DashboardPage() {
  const [state] = useAppState();
  const { user } = useAuth();

  if (!state) {
    return (
      <div className="p-12 text-center text-slate-500 dark:text-slate-400">
        Loading...
      </div>
    );
  }

  const { profile, jobPostings, skillGapMap, learningPlan, applications, interviews } = state;

  const totalTasks = (learningPlan?.weeks || []).reduce((acc, w) => acc + (w.tasks?.length || 0), 0);
  const completedTasks = (learningPlan?.weeks || []).reduce((acc, w) => acc + (w.tasks?.filter(t => t.completed)?.length || 0), 0);
  const taskProgressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const criticalGaps = (skillGapMap?.skills || []).filter(s => s?.gapSeverity === 'Critical');
  const matchedSkills = (skillGapMap?.skills || []).filter(s => s?.candidateHas);

  const candidateName = profile.fullName?.trim() || user?.displayName || 'Candidate';
  const currentRoleDisplay = profile.currentRole?.trim() || (profile.targetRole ? 'Transitioning Professional' : 'Candidate');

  // Next best action
  let nextAction = {
    title: 'Add Target Job Descriptions to Unlock Skill Gap Map',
    description: 'Add at least 3 job descriptions to map your experience against role requirements.',
    badge: 'Priority 1',
    ctaText: 'Add Job Descriptions',
    ctaHref: '/skill-gaps',
    icon: Target,
  };

  if (jobPostings.length === 0) {
    nextAction = {
      title: 'Add Target Job Descriptions to Unlock Skill Gap Map',
      description: 'Add at least 3 job descriptions to map your experience against role requirements.',
      badge: 'Priority 1',
      ctaText: 'Add Job Descriptions',
      ctaHref: '/skill-gaps',
      icon: Target,
    };
  } else if (!learningPlan?.weeks || learningPlan.weeks.length === 0) {
    nextAction = {
      title: 'Generate Your Custom Learning Curriculum',
      description: 'Your skill gaps have been identified. Generate a week-by-week curriculum tailored to your schedule.',
      badge: 'Priority 2',
      ctaText: 'Generate Learning Plan',
      ctaHref: '/learning-plan',
      icon: CalendarDays,
    };
  } else if (!interviews || interviews.length === 0) {
    nextAction = {
      title: 'Practice Your First Voice Mock Interview',
      description: 'Test your ability to articulate your experience for your target role and get structured feedback.',
      badge: 'Priority 3',
      ctaText: 'Start Voice Interview',
      ctaHref: '/mock-interview',
      icon: AudioWaveform,
    };
  } else {
    nextAction = {
      title: 'Track Your Active Applications',
      description: 'Log your applications to keep track of interview invitations and follow-ups.',
      badge: 'Applications',
      ctaText: 'Open Application Tracker',
      ctaHref: '/applications',
      icon: Send,
    };
  }

  const ActionIcon = nextAction.icon;
  const portfolioProjectsCount = learningPlan?.portfolioProjects?.length || 0;

  const radarAxes = (skillGapMap?.skills || []).slice(0, 6).map((s) => ({
    label: s.skillName,
    userValue: s.candidateHas ? 88 : s.matchStatus === 'partly' ? 52 : 20,
    targetValue: Math.max(55, Math.min(95, s.frequencyPercent || 80)),
  }));

  const weeklyHoursData = (learningPlan?.weeks || []).slice(0, 6).map((w, idx) => {
    const planned = w.hoursNeeded || learningPlan?.hoursPerWeek || 10;
    const tasks = w.tasks || [];
    const doneHours = tasks.reduce((sum, t) => sum + (t.completed ? (t.estimatedHours || 2) : 0), 0);
    return {
      label: `W${w.weekNumber || idx + 1}`,
      planned,
      completed: doneHours,
    };
  });

  const functionsList = [
    {
      title: 'Profile',
      category: 'Background',
      icon: User,
      description: 'Translates your background and resume into target-role transferable skills.',
      dataLine: (profile?.transferableSkills || []).length > 0
        ? `${profile.transferableSkills.length} translated skills identified`
        : 'Ready to parse resume',
      ctaText: 'Open Profile',
      href: '/profile',
    },
    {
      title: 'Skill Gaps',
      category: 'Market Fit',
      icon: Target,
      description: 'Compares your background against real job postings to uncover critical gaps.',
      dataLine: jobPostings.length > 0
        ? `${jobPostings.length} postings added • ${skillGapMap.overallMatchPercentage || 0}% match rate`
        : 'Add target job postings',
      ctaText: 'View Skill Gaps',
      href: '/skill-gaps',
    },
    {
      title: 'Learning Plan',
      category: 'Curriculum',
      icon: CalendarDays,
      description: 'Builds a structured week-by-week study curriculum tailored to your hours.',
      dataLine: totalTasks > 0
        ? `${completedTasks} of ${totalTasks} tasks done (${taskProgressPercent}%)`
        : 'Ready to generate plan',
      ctaText: 'Open Learning Plan',
      href: '/learning-plan',
    },
    {
      title: 'Projects',
      category: 'Portfolio',
      icon: FolderGit2,
      description: 'Guides hands-on capstone portfolio projects to prove your domain capabilities.',
      dataLine: portfolioProjectsCount > 0
        ? `${portfolioProjectsCount} capstone projects available`
        : (learningPlan?.portfolioProject?.title ? '1 capstone project assigned' : 'Unlocks with learning plan'),
      ctaText: 'View Projects',
      href: '/projects',
    },
    {
      title: 'Mock Interview',
      category: 'Interview Prep',
      icon: AudioWaveform,
      description: 'Simulates spoken domain interview questions with scored feedback and rewrites.',
      dataLine: (interviews || []).length > 0
        ? `${interviews.length} practice sessions completed`
        : 'Ready for first practice',
      ctaText: 'Practice Interview',
      href: '/mock-interview',
    },
    {
      title: 'Progress',
      category: 'Tracking',
      icon: TrendingUp,
      description: 'Monitors completed study hours, task milestones, and adapts your schedule.',
      dataLine: (learningPlan?.weeks || []).length > 0
        ? `${(learningPlan.weeks || []).reduce((acc, w) => acc + (w.hoursNeeded || 10), 0)} planned study hours across ${totalTasks} tasks`
        : 'Track weekly study pace',
      ctaText: 'View Progress',
      href: '/progress',
    },
    {
      title: 'Applications',
      category: 'Pipeline',
      icon: Send,
      description: 'Organizes submitted roles, recruiter contacts, and tracks response rates.',
      dataLine: applications.length > 0
        ? `${applications.length} applications logged (${applications.filter(a => a.status === 'Screen' || a.status === 'Interview' || a.status === 'Offer').length} responses)`
        : 'Start tracking pipeline',
      ctaText: 'Track Applications',
      href: '/applications',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. HERO TRANSITION BANNER */}
      <section 
        aria-label="Candidate Overview"
        className="bg-white dark:bg-[#111827] rounded-2xl p-6 sm:p-8 border border-[#E2E8F0] dark:border-[#1E293B] shadow-2xs transition-colors"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8FAFC] dark:bg-[#0B1120] text-[#475569] dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#1E293B] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#0D9488] dark:bg-[#34D399] shrink-0" />
              <span>Active Career Pivot</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
              {candidateName}
            </h1>

            {/* Career Pivot Pathway */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs sm:text-sm">
              <span className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1120] text-[#475569] dark:text-[#94A3B8] font-medium border border-[#E2E8F0] dark:border-[#1E293B]">
                {currentRoleDisplay}
              </span>
              <ArrowRight size={16} className="w-4 h-4 shrink-0 text-[#94A3B8] dark:text-[#64748B]" />
              {profile.targetRole ? (
                <span className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] dark:bg-[#06B6D4]/15 text-[#2563EB] dark:text-[#06B6D4] font-semibold border border-[#DBEAFE] dark:border-[#06B6D4]/30">
                  {profile.targetRole}
                </span>
              ) : (
                <Link
                  href="/profile"
                  className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] dark:bg-[#06B6D4]/15 text-[#2563EB] dark:text-[#06B6D4] font-semibold border border-dashed border-[#2563EB]/50 dark:border-[#06B6D4]/50 hover:border-[#2563EB] transition-colors"
                >
                  + Set Target Role
                </Link>
              )}
            </div>
          </div>

          {/* Right Side: Match KPI Card with Readiness Ring */}
          <div className="lg:col-span-4 bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 flex items-center justify-between gap-4">
            <ReadinessRing
              percentage={jobPostings.length === 0 ? taskProgressPercent : (skillGapMap.overallMatchPercentage || 0)}
              size={80}
              strokeWidth={7}
              label={jobPostings.length === 0 ? 'Plan Progress' : 'Match Rate'}
            />

            <div className="h-12 w-px bg-[#E2E8F0] dark:bg-[#1E293B] shrink-0" />

            {jobPostings.length === 0 ? (
              <div className="text-xs text-[#475569] dark:text-[#94A3B8] space-y-1 text-right">
                <div className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Awaiting job postings</div>
                <div>Add 1+ target role to score</div>
              </div>
            ) : (
              <div className="text-xs text-[#475569] dark:text-[#94A3B8] space-y-1.5 text-right">
                <div className="flex items-center justify-end gap-1.5 font-medium text-[#0D9488] dark:text-[#34D399]">
                  <span>●</span>
                  <span><strong className="text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">{matchedSkills.length}</strong> Skills Matched</span>
                </div>
                <div className="flex items-center justify-end gap-1.5 font-medium text-rose-600 dark:text-rose-400">
                  <span>▲</span>
                  <span><strong className="text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">{criticalGaps.length}</strong> Critical Gaps</span>
                </div>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* 2. NEXT BEST ACTION CARD */}
      <section 
        aria-label="Next Best Action"
        className="p-5 sm:p-6 rounded-2xl bg-[#EFF6FF]/70 dark:bg-[#111827] border border-[#BFDBFE] dark:border-[#06B6D4]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-[#2563EB] dark:bg-[#06B6D4] text-white dark:text-[#0B1120] flex items-center justify-center shrink-0 shadow-xs">
            <ActionIcon size={20} className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white dark:bg-[#06B6D4]/15 text-[#2563EB] dark:text-[#06B6D4] border border-[#DBEAFE] dark:border-[#06B6D4]/30 text-[11px] font-bold">
              <span>{nextAction.badge}</span>
            </div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              {nextAction.title}
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] max-w-2xl leading-relaxed">
              {nextAction.description}
            </p>
          </div>
        </div>

        <Link
          href={nextAction.ctaHref}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#06B6D4] dark:hover:bg-[#0891B2] text-white dark:text-[#0B1120] font-bold text-xs shadow-xs transition-colors shrink-0 whitespace-nowrap cursor-pointer"
        >
          <span>{nextAction.ctaText}</span>
          <ArrowRight size={14} className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* 2B. VISUAL TELEMETRY: RADAR & WEEKLY VELOCITY */}
      {(radarAxes.length >= 3 || weeklyHoursData.length > 0) && (
        <section aria-label="Visual Progress Analytics" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <article className="bg-white dark:bg-[#111827] rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">Skill-Gap Radar</h2>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">Your readiness vs. target job demand</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[#475569] dark:text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB] dark:bg-[#06B6D4]" />You
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#94A3B8] dark:bg-[#A78BFA]" />Target
                </span>
              </div>
            </div>
            {radarAxes.length >= 3 ? (
              <SkillRadarChart axes={radarAxes} />
            ) : (
              <div className="h-[220px] flex items-center justify-center text-xs text-[#475569] dark:text-[#94A3B8] border border-dashed border-[#E2E8F0] dark:border-[#1E293B] rounded-xl">
                Run Skill Gap analysis with 3+ skills to view your radar chart.
              </div>
            )}
          </article>

          <article className="bg-white dark:bg-[#111827] rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">Weekly Study Velocity</h2>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">Planned vs. completed hours per week</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[#475569] dark:text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#E2E8F0] dark:bg-[#1E293B]" />Planned
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0D9488] dark:bg-[#34D399]" />Completed
                </span>
              </div>
            </div>
            {weeklyHoursData.length > 0 ? (
              <WeeklyHoursChart data={weeklyHoursData} />
            ) : (
              <div className="h-[195px] flex items-center justify-center text-xs text-[#475569] dark:text-[#94A3B8] border border-dashed border-[#E2E8F0] dark:border-[#1E293B] rounded-xl">
                Generate a Learning Plan to track weekly study velocity.
              </div>
            )}
          </article>
        </section>
      )}

      {/* 3. CORE FUNCTIONS & DATA TOOLKIT */}
      <section aria-label="Core Functions" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Coach Functions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Explore your career transition toolkit and live data across every function.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-stretch">
          {functionsList.map((fn) => {
            const Icon = fn.icon;
            return (
              <article
                key={fn.title}
                className="bg-white dark:bg-[#111827] rounded-2xl p-5 border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col justify-between h-full transition-colors hover:border-[#2563EB]/40 dark:hover:border-[#06B6D4]/40"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#06B6D4] flex items-center justify-center shrink-0">
                        <Icon size={16} />
                      </div>
                      <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                        {fn.title}
                      </h3>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#F8FAFC] dark:bg-[#0B1120] text-[#475569] dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#1E293B]">
                      {fn.category}
                    </span>
                  </div>

                  {/* One line about the function */}
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    {fn.description}
                  </p>

                  {/* A little data in one line for the user */}
                  <div className="pt-2.5 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    <span className="w-2 h-2 rounded-full bg-[#2563EB] dark:bg-[#06B6D4] shrink-0" />
                    <span className="line-clamp-2 leading-snug" title={fn.dataLine}>{fn.dataLine}</span>
                  </div>
                </div>

                <Link
                  href={fn.href}
                  className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-semibold text-[#2563EB] dark:text-[#06B6D4] hover:opacity-80"
                >
                  <span>{fn.ctaText}</span>
                  <ArrowRight size={14} className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. 2-COLUMN SPLIT: SKILLS VS. GAPS MATRIX */}
      <section 
        aria-label="Skills and Gap Matrix"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Left Card: Your Translated Skills */}
        <article className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-[#E2E8F0] dark:border-[#1E293B] space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Translated Skills
            </h3>
            <Link href="/profile" className="text-xs font-semibold text-[#2563EB] dark:text-[#06B6D4] hover:underline">
              View All &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {profile.transferableSkills.length > 0 ? (
              profile.transferableSkills.slice(0, 4).map((skill) => (
                <div 
                  key={skill.id} 
                  className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="w-3.5 h-3.5 shrink-0 text-[#0D9488] dark:text-[#34D399]" />
                      <span>{skill.translatedSkill}</span>
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">
                      From: {skill.originalSkill}
                    </div>
                  </div>

                  <span className="self-start sm:self-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#F0FDFA] text-[#0D9488] dark:bg-[#34D399]/10 dark:text-[#34D399] border border-[#CCFBF1] dark:border-[#34D399]/30 shrink-0">
                    {skill.category}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-6 px-4 bg-[#F8FAFC] dark:bg-[#0B1120] rounded-xl border border-dashed border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#475569] dark:text-[#94A3B8]">
                <p>No translated skills yet.</p>
                <Link href="/profile" className="mt-2 inline-block font-semibold text-[#2563EB] dark:text-[#06B6D4] hover:underline">
                  Add background in Profile &rarr;
                </Link>
              </div>
            )}
          </div>
        </article>

        {/* Right Card: Top Market Gaps */}
        <article className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-[#E2E8F0] dark:border-[#1E293B] space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="w-4 h-4 shrink-0 text-rose-500 dark:text-rose-400" />
              <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Missing Skills
              </h3>
            </div>
            <Link href="/skill-gaps" className="text-xs font-semibold text-[#2563EB] dark:text-[#06B6D4] hover:underline">
              View Skill Gaps &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {criticalGaps.length > 0 ? (
              criticalGaps.slice(0, 4).map((gap) => (
                <div 
                  key={gap.id} 
                  className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">{gap.skillName}</div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">{gap.reason || gap.recommendation}</div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-rose-600 dark:text-rose-400 shrink-0 font-medium tabular-nums">
                      In {gap.frequencyPercent}% of postings
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 px-4 bg-[#F8FAFC] dark:bg-[#0B1120] rounded-xl border border-dashed border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#475569] dark:text-[#94A3B8]">
                <p>No skill gaps identified yet.</p>
                <Link href="/skill-gaps" className="mt-2 inline-block font-semibold text-[#2563EB] dark:text-[#06B6D4] hover:underline">
                  Add target job postings &rarr;
                </Link>
              </div>
            )}
          </div>
        </article>
      </section>

      {/* 5. TARGET CAPSTONE PORTFOLIO PROJECT BANNER */}
      <section 
        aria-label="Target Capstone Project"
        className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors"
      >
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2 text-[#2563EB] dark:text-[#06B6D4] text-xs font-semibold">
            <FolderGit2 size={16} className="w-4 h-4 shrink-0" />
            <span>Target Capstone Project</span>
          </div>
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
            {learningPlan.portfolioProject?.title || 'Target Capstone Portfolio Project'}
          </h2>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-2xl">
            {learningPlan.portfolioProject?.tagline || 'Generate a learning plan to reveal your recommended capstone project.'}
          </p>
          
          <div className="flex flex-wrap gap-2 mt-3">
            {(learningPlan.portfolioProject?.demonstratedSkills && learningPlan.portfolioProject.demonstratedSkills.length > 0) ? (
              learningPlan.portfolioProject.demonstratedSkills.map((skill, idx) => (
                <span key={idx} className="px-2.5 py-1 text-xs rounded-md bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]">
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#94A3B8] italic">Generate a learning plan to view project milestones.</span>
            )}
          </div>
        </div>

        <Link
          href={learningPlan.weeks.length > 0 ? "/projects" : "/learning-plan"}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#06B6D4] dark:hover:bg-[#0891B2] text-white dark:text-[#0B1120] transition-colors shrink-0 shadow-xs flex items-center justify-center gap-1.5 self-start md:self-center whitespace-nowrap cursor-pointer"
        >
          <span>{learningPlan.weeks.length > 0 ? "View Project Details" : "Generate Learning Plan"}</span>
          <ArrowRight size={14} className="w-3.5 h-3.5 shrink-0" />
        </Link>
      </section>

    </div>
  );
}

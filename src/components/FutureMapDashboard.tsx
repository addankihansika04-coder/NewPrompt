import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  GitCompare,
  GraduationCap,
  MapPin,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { AppRoute, CareerRecommendation, StudentAccount } from '../types.ts';

interface FutureMapDashboardProps {
  student: StudentAccount;
  onNavigate: (route: AppRoute) => void;
  onSelectCareer: (careerId: string) => Promise<void>;
  selectingId: string | null;
}

export function FutureMapDashboard({
  student,
  onNavigate,
  onSelectCareer,
  selectingId,
}: FutureMapDashboardProps) {
  const recs = student.recommendations;
  const activeCareer: CareerRecommendation | undefined =
    recs.find((c) => c.id === student.selectedCareerId) || recs[0];

  const [compareLeftId, setCompareLeftId] = useState<string>(recs[0]?.id || '');
  const [compareRightId, setCompareRightId] = useState<string>(recs[1]?.id || recs[0]?.id || '');

  // Empty state if onboarding not completed yet
  if (!student.onboardingAnswers || recs.length === 0) {
    return (
      <div className="rounded-2xl border border-indigo-950/10 bg-white p-8 sm:p-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEEAF9] text-indigo-700">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-indigo-950">
          Your Future Map is ready to build
        </h2>
        <p className="mt-2 mx-auto max-w-lg text-sm leading-relaxed text-slate-600">
          Complete your 10-question discovery assessment so CareerOS can recommend three personalized career paths, map your existing skills, and create your learning roadmap.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('onboarding')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white hover:from-indigo-700 hover:to-violet-700 cursor-pointer"
        >
          <span>Start 10-Question Assessment</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  const activeRoadmap = activeCareer ? student.roadmaps[activeCareer.id] : undefined;
  const allRoadmapTasks = activeRoadmap
    ? [
        ...activeRoadmap.stage1Foundation.tasks,
        ...activeRoadmap.stage2Exploration.tasks,
        ...activeRoadmap.stage3SkillDevelopment.tasks,
        ...activeRoadmap.stage4FuturePreparation.tasks,
      ]
    : [];
  const doneRoadmapTasks = allRoadmapTasks.filter((t) => t.completed).length;
  const roadmapPct = allRoadmapTasks.length > 0 ? Math.round((doneRoadmapTasks / allRoadmapTasks.length) * 100) : 0;

  const weeklyItems = student.weeklyPlan?.items ?? [];
  const doneWeeklyItems = weeklyItems.filter((i) => i.completed).length;
  const weeklyPct = weeklyItems.length > 0 ? Math.round((doneWeeklyItems / weeklyItems.length) * 100) : 0;

  const skillsHave = activeCareer?.importantSkills.filter((s) => s.status === 'have') ?? [];
  const skillsDevelop = activeCareer?.importantSkills.filter((s) => s.status === 'develop') ?? [];

  const leftCareer = recs.find((c) => c.id === compareLeftId) || recs[0];
  const rightCareer = recs.find((c) => c.id === compareRightId) || recs[1] || recs[0];

  const radarData = activeCareer
    ? [
        {
          dimension: 'Analytical',
          selected: activeCareer.radarMetrics.analytical,
          compare: rightCareer?.radarMetrics.analytical ?? 0,
        },
        {
          dimension: 'Creative',
          selected: activeCareer.radarMetrics.creative,
          compare: rightCareer?.radarMetrics.creative ?? 0,
        },
        {
          dimension: 'People',
          selected: activeCareer.radarMetrics.people,
          compare: rightCareer?.radarMetrics.people ?? 0,
        },
        {
          dimension: 'Technical',
          selected: activeCareer.radarMetrics.technical,
          compare: rightCareer?.radarMetrics.technical ?? 0,
        },
        {
          dimension: 'Business',
          selected: activeCareer.radarMetrics.business,
          compare: rightCareer?.radarMetrics.business ?? 0,
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      {/* Header Summary Strip */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            My Future Map · {student.board} · {student.city}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-indigo-950 sm:text-3xl">
            Welcome back, {student.name.split(' ')[0]}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('nova')}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-950/15 bg-white px-4 py-2 text-sm font-semibold text-indigo-950 hover:bg-[#F6F5FC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <span>Ask Nova AI</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-700 hover:to-violet-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open My Roadmap</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Progress Tracker KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-indigo-950/10 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Selected Direction</p>
          <p className="mt-1.5 font-display text-base font-bold text-indigo-950 truncate">
            {activeCareer?.title || 'Select a career'}
          </p>
          <p className="mt-1 text-xs text-indigo-700">
            Recommended Stream: {activeCareer?.recommendedStream || '—'}
          </p>
        </div>

        <div className="rounded-xl border border-indigo-950/10 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Indicative AI Fit</p>
          <p className="mt-1.5 font-mono-tabular text-2xl font-bold text-indigo-950">
            {activeCareer ? `${activeCareer.compatibilityScore}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">AI estimate, not a formal test</p>
        </div>

        <div className="rounded-xl border border-indigo-950/10 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Roadmap Progress</span>
            <span className="font-mono-tabular font-semibold text-indigo-700">{roadmapPct}%</span>
          </div>
          <p className="mt-1.5 font-mono-tabular text-2xl font-bold text-indigo-950">
            {doneRoadmapTasks} / {allRoadmapTasks.length || 16}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EEEAF9]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all"
              style={{ width: `${roadmapPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-indigo-950/10 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>This Week&apos;s Plan</span>
            <span className="font-mono-tabular font-semibold text-indigo-700">{weeklyPct}%</span>
          </div>
          <p className="mt-1.5 font-mono-tabular text-2xl font-bold text-indigo-950">
            {doneWeeklyItems} / {weeklyItems.length || 7}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="mt-1 text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
          >
            View Weekly Action Plan →
          </button>
        </div>
      </div>

      {/* My Top Career Matches */}
      <section className="rounded-2xl border border-indigo-950/10 bg-white p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-indigo-950">My Top Career Matches</h2>
            <p className="text-xs text-slate-500">
              Indicative AI-generated estimates based on your 10 responses. Select one to focus your roadmap.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="text-sm font-semibold text-indigo-600 hover:underline self-start sm:self-auto cursor-pointer"
          >
            Inspect Full Details →
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {recs.map((career) => {
            const isSelected = activeCareer?.id === career.id;
            const isBusy = selectingId === career.id;
            return (
              <div
                key={career.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                  isSelected
                    ? 'border-indigo-600 bg-[#F6F5FC]'
                    : 'border-indigo-950/10 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 text-xs text-slate-500">
                    <span>{career.recommendedStream}</span>
                    <span className="font-mono-tabular font-semibold text-indigo-700">
                      {career.compatibilityScore}% indicative fit
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-indigo-950">{career.title}</h3>
                  <p className="mt-1 text-sm text-slate-600 line-clamp-2">{career.tagline}</p>
                  <p className="mt-3 text-xs text-slate-500">
                    Qualification: <span className="font-medium text-slate-700">{career.requiredQualification}</span>
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-indigo-950/10 flex items-center justify-between gap-2">
                  {isSelected ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Active Focus
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(selectingId)}
                      onClick={() => onSelectCareer(career.id)}
                      className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 disabled:opacity-50 cursor-pointer"
                    >
                      {isBusy ? 'Preparing Roadmap...' : 'Switch Focus →'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate('discover')}
                    className="text-xs font-medium text-slate-600 hover:text-indigo-950 cursor-pointer"
                  >
                    Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Skills Snapshot + Skill Profile Radar */}
      {activeCareer && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="lg:col-span-7 rounded-2xl border border-indigo-950/10 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Skills Map for {activeCareer.title}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Comparing strengths you already bring with skills to build in Class 11–12.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Skills I Already Have ({skillsHave.length})
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {skillsHave.length > 0 ? (
                    skillsHave.map((skill) => (
                      <li
                        key={skill.name}
                        className="flex items-center justify-between rounded-lg border border-emerald-200/80 bg-emerald-50/50 px-3.5 py-2.5 text-sm text-slate-800"
                      >
                        <span>{skill.name}</span>
                        <span className="text-xs font-medium text-emerald-700">{skill.priority}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-slate-500">
                      You will start fresh and build core habits in Stage 1.
                    </li>
                  )}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                  Skills I Need to Develop ({skillsDevelop.length})
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {skillsDevelop.map((skill) => (
                    <li
                      key={skill.name}
                      className="flex items-center justify-between rounded-lg border border-indigo-950/10 bg-[#F6F5FC] px-3.5 py-2.5 text-sm text-slate-800"
                    >
                      <span>{skill.name}</span>
                      <span className="text-xs font-medium text-indigo-700">{skill.priority}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="lg:col-span-5 rounded-2xl border border-indigo-950/10 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-indigo-950">Role Skill Balance</h2>
            <p className="mt-1 text-xs text-slate-500">
              Indicative weight across 5 core dimensions for {activeCareer.title}.
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke="#CBD5E1" />
                  <PolarAngleAxis dataKey="dimension" tick={{ fill: '#334155', fontSize: 12 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name={activeCareer.title}
                    dataKey="selected"
                    stroke="#4F46E5"
                    fill="#6366F1"
                    fillOpacity={0.28}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}

      {/* Education Pathway & Career Opportunities */}
      {activeCareer && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="lg:col-span-7 rounded-2xl border border-indigo-950/10 bg-white p-6">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-indigo-950">Education Pathway</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Typical Indian academic sequence · Average duration: {activeCareer.avgStudyDuration}
            </p>

            <ol className="mt-5 space-y-4">
              {activeCareer.educationPathway.map((step, index) => (
                <li
                  key={step.step}
                  className="flex gap-4 rounded-xl border border-indigo-950/10 bg-[#F6F5FC]/60 p-4"
                >
                  <span className="font-mono-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="font-display text-sm font-bold text-indigo-950">{step.step}</h3>
                      <span className="text-xs font-medium text-indigo-700">· {step.duration}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{step.details}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="lg:col-span-5 rounded-2xl border border-indigo-950/10 bg-white p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-indigo-950">Career Opportunities</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Real roles you can grow into after completing this pathway.
              </p>

              <ul className="mt-5 space-y-2.5">
                {activeCareer.careerOpportunities.map((opp) => (
                  <li
                    key={opp}
                    className="rounded-lg border border-indigo-950/10 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800"
                  >
                    {opp}
                  </li>
                ))}
              </ul>

              {activeCareer.entranceExams.length > 0 && (
                <div className="mt-6 border-t border-indigo-950/10 pt-4">
                  <p className="text-xs font-semibold text-slate-500">Relevant Entrance Exams</p>
                  <p className="mt-1 text-sm font-medium text-indigo-950">
                    {activeCareer.entranceExams.join(' · ')}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('explorer')}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-950/15 bg-[#F6F5FC] px-4 py-2.5 text-sm font-semibold text-indigo-950 hover:bg-[#EEEAF9] transition-colors cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <span>Test &ldquo;What If?&rdquo; or Generate Parent Report</span>
            </button>
          </section>
        </div>
      )}

      {/* Side-by-Side Career Path Comparison */}
      {recs.length >= 2 && (
        <section className="rounded-2xl border border-indigo-950/10 bg-white p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <GitCompare className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <div>
                <h2 className="font-display text-lg font-bold text-indigo-950">
                  Compare Two Career Paths Side by Side
                </h2>
                <p className="text-xs text-slate-500">
                  Weigh streams, study duration, entrance exams, and trade-offs clearly.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="First career to compare"
                value={leftCareer.id}
                onChange={(e) => setCompareLeftId(e.target.value)}
                className="rounded-lg border border-indigo-950/15 bg-white px-3 py-1.5 text-sm font-medium text-indigo-950"
              >
                {recs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <span className="text-xs font-semibold text-slate-400">vs</span>
              <select
                aria-label="Second career to compare"
                value={rightCareer.id}
                onChange={(e) => setCompareRightId(e.target.value)}
                className="rounded-lg border border-indigo-950/15 bg-white px-3 py-1.5 text-sm font-medium text-indigo-950"
              >
                {recs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-indigo-950/10 text-xs font-semibold text-slate-500">
                  <th className="py-3 pr-4 w-44">Dimension</th>
                  <th className="py-3 px-4 text-indigo-950">{leftCareer.title}</th>
                  <th className="py-3 pl-4 text-indigo-950">{rightCareer.title}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-950/10 text-slate-700">
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-slate-500">Indicative AI Match</td>
                  <td className="py-3.5 px-4 font-mono-tabular font-semibold text-indigo-700">
                    {leftCareer.compatibilityScore}%
                  </td>
                  <td className="py-3.5 pl-4 font-mono-tabular font-semibold text-indigo-700">
                    {rightCareer.compatibilityScore}%
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-slate-500">Class 11–12 Stream</td>
                  <td className="py-3.5 px-4 font-medium text-indigo-950">{leftCareer.recommendedStream}</td>
                  <td className="py-3.5 pl-4 font-medium text-indigo-950">{rightCareer.recommendedStream}</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-slate-500">Required Qualification</td>
                  <td className="py-3.5 px-4">{leftCareer.requiredQualification}</td>
                  <td className="py-3.5 pl-4">{rightCareer.requiredQualification}</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-slate-500">Study Duration</td>
                  <td className="py-3.5 px-4 font-mono-tabular">{leftCareer.avgStudyDuration}</td>
                  <td className="py-3.5 pl-4 font-mono-tabular">{rightCareer.avgStudyDuration}</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-slate-500">Key Entrance Exams</td>
                  <td className="py-3.5 px-4">{leftCareer.entranceExams.join(', ') || 'Portfolio / Merit'}</td>
                  <td className="py-3.5 pl-4">{rightCareer.entranceExams.join(', ') || 'Portfolio / Merit'}</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-slate-500">Main Challenge</td>
                  <td className="py-3.5 px-4">{leftCareer.challenges[0]}</td>
                  <td className="py-3.5 pl-4">{rightCareer.challenges[0]}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

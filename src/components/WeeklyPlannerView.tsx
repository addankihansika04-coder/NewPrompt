import { useState } from 'react';
import { ArrowRight, CalendarCheck2, CheckSquare, Loader2, RefreshCw, Square } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../lib/api.ts';
import type { AppRoute, StudentAccount, WeeklyActionItem } from '../types.ts';

interface WeeklyPlannerViewProps {
  student: StudentAccount;
  onStudentUpdate: (student: StudentAccount) => void;
  onNavigate: (route: AppRoute) => void;
}

const SECTION_META: Array<{
  type: WeeklyActionItem['type'];
  heading: string;
  targetCount: number;
}> = [
  { type: 'objective', heading: '3 Learning Objectives', targetCount: 3 },
  { type: 'activity', heading: '2 Practical Activities', targetCount: 2 },
  { type: 'exploration', heading: '1 Career Exploration Task', targetCount: 1 },
  { type: 'assessment', heading: '1 Self-Assessment Activity', targetCount: 1 },
];

export function WeeklyPlannerView({
  student,
  onStudentUpdate,
  onNavigate,
}: WeeklyPlannerViewProps) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const plan = student.weeklyPlan;

  async function handleGenerate(nextWeek: boolean) {
    setError(null);
    setGenerating(true);
    try {
      const res = await api.generateWeeklyPlan(nextWeek);
      onStudentUpdate(res.student);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate weekly plan.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleToggle(kind: 'item' | 'day', targetId: string) {
    setError(null);
    try {
      const res = await api.toggleWeeklyEntry(kind, targetId);
      onStudentUpdate(res.student);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save progress.');
    }
  }

  if (student.recommendations.length === 0) {
    return (
      <div className="rounded-2xl border border-indigo-950/10 bg-white p-10 text-center">
        <h1 className="font-display text-2xl font-bold text-indigo-950">Weekly Action Planner</h1>
        <p className="mt-2 mx-auto max-w-md text-sm text-slate-600">
          Complete your career discovery first so Nova can generate personalized weekly objectives, activities, and check-ins.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('onboarding')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white cursor-pointer"
        >
          <span>Start Assessment</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="rounded-2xl border border-indigo-950/10 bg-white p-10 text-center">
        <CalendarCheck2 className="mx-auto h-10 w-10 text-indigo-600" aria-hidden="true" />
        <h1 className="mt-4 font-display text-2xl font-bold text-indigo-950">
          Generate Your First Weekly Action Plan
        </h1>
        <p className="mt-2 mx-auto max-w-lg text-sm text-slate-600">
          Every week, Nova prepares 3 learning objectives, 2 practical activities, 1 career exploration task, and 1 self-assessment tailored to your chosen path.
        </p>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <button
          type="button"
          disabled={generating}
          onClick={() => handleGenerate(false)}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
        >
          {generating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{generating ? 'Nova is Building Your Week...' : 'Ask Nova to Generate Week 1'}</span>
        </button>
      </div>
    );
  }

  const totalUnits = plan.items.length + plan.dailyChecks.length;
  const completedUnits =
    plan.items.filter((i) => i.completed).length +
    plan.dailyChecks.filter((d) => d.completed).length;
  const weeklyPct = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const chartData = SECTION_META.map((sec) => {
    const group = plan.items.filter((i) => i.type === sec.type);
    const done = group.filter((i) => i.completed).length;
    return {
      name:
        sec.type === 'objective'
          ? 'Objectives'
          : sec.type === 'activity'
          ? 'Activities'
          : sec.type === 'exploration'
          ? 'Explore'
          : 'Self-Check',
      completed: done,
      remaining: Math.max(0, group.length - done),
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            {plan.weekLabel} · {plan.careerTitle}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-indigo-950 sm:text-3xl">
            {plan.focusTheme}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={generating}
            onClick={() => handleGenerate(false)}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-950/15 bg-white px-4 py-2 text-sm font-semibold text-indigo-950 hover:bg-[#F6F5FC] disabled:opacity-50 cursor-pointer"
          >
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            )}
            <span>Regenerate Week</span>
          </button>

          <button
            type="button"
            disabled={generating}
            onClick={() => handleGenerate(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 cursor-pointer"
          >
            <span>Plan Next Week (Week {plan.weekNumber + 1})</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Weekly Progress Overview + Nova Note */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-indigo-950/10 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-indigo-950">Weekly Completion</h2>
              <span className="font-mono-tabular text-2xl font-extrabold text-indigo-700">{weeklyPct}%</span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#EEEAF9]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
                style={{ width: `${weeklyPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs font-mono-tabular text-slate-500">
              {completedUnits} of {totalUnits} weekly tasks and daily check-ins completed
            </p>
          </div>

          <div className="mt-5 rounded-xl bg-[#F6F5FC] p-4 border border-indigo-950/10">
            <p className="text-xs font-semibold text-indigo-700">Note from Nova</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">{plan.novaNote}</p>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-indigo-950/10 bg-white p-6">
          <h2 className="font-display text-base font-bold text-indigo-950">Progress Breakdown</h2>
          <p className="text-xs text-slate-500">Completed vs remaining tasks this week</p>
          <div className="mt-3 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="completed" stackId="a" fill="#4F46E5" radius={[0, 0, 4, 4]} name="Completed" />
                <Bar dataKey="remaining" stackId="a" fill="#E2E8F0" radius={[4, 4, 0, 0]} name="Remaining" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Action Items + Daily Checkboxes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-5">
          {SECTION_META.map((sec) => {
            const items = plan.items.filter((i) => i.type === sec.type);
            if (items.length === 0) return null;
            return (
              <section key={sec.type} className="rounded-2xl border border-indigo-950/10 bg-white p-6">
                <h2 className="font-display text-base font-bold text-indigo-950">{sec.heading}</h2>
                <div className="mt-3 space-y-2.5">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleToggle('item', item.id)}
                      className={`w-full flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                        item.completed
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : 'border-indigo-950/10 bg-white hover:bg-[#F6F5FC]/60'
                      }`}
                    >
                      {item.completed ? (
                        <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p
                            className={`text-sm font-semibold ${
                              item.completed ? 'line-through text-slate-500' : 'text-indigo-950'
                            }`}
                          >
                            {item.title}
                          </p>
                          <span className="font-mono-tabular text-xs text-slate-500">
                            ~{item.estimatedMinutes} min
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Daily Checkboxes */}
        <aside className="lg:col-span-4 rounded-2xl border border-indigo-950/10 bg-white p-6 h-fit">
          <h2 className="font-display text-base font-bold text-indigo-950">Daily Check-Ins (Mon–Sun)</h2>
          <p className="mt-1 text-xs text-slate-500">
            Tick off each day after 20–30 minutes of focused exploration.
          </p>

          <div className="mt-4 space-y-2.5">
            {plan.dailyChecks.map((d) => (
              <button
                key={d.day}
                type="button"
                onClick={() => handleToggle('day', d.day)}
                className={`w-full flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  d.completed
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-indigo-950/10 bg-[#F6F5FC]/50 hover:bg-[#F6F5FC]'
                }`}
              >
                {d.completed ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                )}
                <div>
                  <p className="font-mono-tabular text-xs font-bold text-indigo-700">{d.day}</p>
                  <p
                    className={`mt-0.5 text-xs leading-relaxed ${
                      d.completed ? 'line-through text-slate-500' : 'text-slate-700'
                    }`}
                  >
                    {d.focusPrompt}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

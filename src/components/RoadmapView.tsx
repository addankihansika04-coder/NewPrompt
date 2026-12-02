import { useState } from 'react';
import { ArrowRight, CheckSquare, Loader2, RefreshCw, Square } from 'lucide-react';
import { api } from '../lib/api.ts';
import type { AppRoute, CareerRoadmap, StudentAccount } from '../types.ts';

interface RoadmapViewProps {
  student: StudentAccount;
  onStudentUpdate: (student: StudentAccount) => void;
  onNavigate: (route: AppRoute) => void;
}

type StageKey =
  | 'stage1Foundation'
  | 'stage2Exploration'
  | 'stage3SkillDevelopment'
  | 'stage4FuturePreparation';

export function RoadmapView({ student, onStudentUpdate, onNavigate }: RoadmapViewProps) {
  const activeCareer =
    student.recommendations.find((c) => c.id === student.selectedCareerId) ||
    student.recommendations[0];
  const roadmap: CareerRoadmap | undefined = activeCareer
    ? student.roadmaps[activeCareer.id]
    : undefined;

  const [activeStage, setActiveStage] = useState<StageKey>('stage1Foundation');
  const [generating, setGenerating] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!activeCareer) {
    return (
      <div className="rounded-2xl border border-indigo-950/10 bg-white p-10 text-center">
        <h1 className="font-display text-2xl font-bold text-indigo-950">Personalized Learning Roadmap</h1>
        <p className="mt-2 mx-auto max-w-md text-sm text-slate-600">
          Complete your 10-question assessment and pick one of your recommended careers to unlock a 4-stage learning roadmap.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white cursor-pointer"
        >
          <span>Go to Discover Careers</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  async function handleGenerateRoadmap() {
    if (!activeCareer) return;
    setError(null);
    setGenerating(true);
    try {
      const res = await api.regenerateRoadmap(activeCareer.id);
      onStudentUpdate(res.student);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate roadmap.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleToggleTask(stageKey: StageKey, taskId: string) {
    if (!activeCareer) return;
    setTogglingId(taskId);
    try {
      const res = await api.toggleRoadmapTask(activeCareer.id, stageKey, taskId);
      onStudentUpdate(res.student);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update task status.');
    } finally {
      setTogglingId(null);
    }
  }

  if (!roadmap) {
    return (
      <div className="rounded-2xl border border-indigo-950/10 bg-white p-10 text-center">
        <h1 className="font-display text-2xl font-bold text-indigo-950">
          Build Your 4-Stage Roadmap for {activeCareer.title}
        </h1>
        <p className="mt-2 mx-auto max-w-lg text-sm text-slate-600">
          Generate a tailored plan spanning your first 30 days, mini-projects, portfolio development, and Class 11–12 entrance preparation.
        </p>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <button
          type="button"
          disabled={generating}
          onClick={handleGenerateRoadmap}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
        >
          {generating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{generating ? 'Creating Roadmap...' : 'Generate Personalized Roadmap'}</span>
        </button>
      </div>
    );
  }

  const stageMeta: Array<{
    key: StageKey;
    label: string;
    subtitle: string;
  }> = [
    { key: 'stage1Foundation', label: 'Stage 1 · Foundation', subtitle: 'First 30 Days' },
    { key: 'stage2Exploration', label: 'Stage 2 · Exploration', subtitle: 'Months 2–3' },
    { key: 'stage3SkillDevelopment', label: 'Stage 3 · Skill Building', subtitle: 'Months 4–6' },
    { key: 'stage4FuturePreparation', label: 'Stage 4 · Future Prep', subtitle: 'Class 11–12 & Beyond' },
  ];

  const allTasks = [
    ...roadmap.stage1Foundation.tasks,
    ...roadmap.stage2Exploration.tasks,
    ...roadmap.stage3SkillDevelopment.tasks,
    ...roadmap.stage4FuturePreparation.tasks,
  ];
  const completedCount = allTasks.filter((t) => t.completed).length;
  const overallPct = allTasks.length > 0 ? Math.round((completedCount / allTasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            Personalized 4-Stage Roadmap · {activeCareer.recommendedStream}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-indigo-950 sm:text-3xl">
            {roadmap.careerTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateRoadmap}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-950/15 bg-white px-4 py-2 text-sm font-semibold text-indigo-950 hover:bg-[#F6F5FC] disabled:opacity-50 cursor-pointer"
          >
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            )}
            <span>Refresh Roadmap</span>
          </button>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="rounded-2xl border border-indigo-950/10 bg-white p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-indigo-950">Overall Roadmap Completion</span>
          <span className="font-mono-tabular font-bold text-indigo-700">
            {completedCount}/{allTasks.length} tasks · {overallPct}%
          </span>
        </div>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EEEAF9]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 transition-all duration-300"
            style={{ width: `${overallPct}%` }}
          />
        </div>
      </div>

      {/* Stage Selector Tabs */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {stageMeta.map((st) => {
          const stTasks = roadmap[st.key].tasks;
          const stDone = stTasks.filter((t) => t.completed).length;
          const isActive = activeStage === st.key;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => setActiveStage(st.key)}
              className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                isActive
                  ? 'border-indigo-600 bg-[#F6F5FC]'
                  : 'border-indigo-950/10 bg-white hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{st.subtitle}</span>
                <span className="font-mono-tabular font-semibold text-indigo-700">
                  {stDone}/{stTasks.length}
                </span>
              </div>
              <p className="mt-1 font-display text-sm font-bold text-indigo-950">{st.label}</p>
            </button>
          );
        })}
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stage Content Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          {/* Interactive Task Checklist */}
          <section className="rounded-2xl border border-indigo-950/10 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-indigo-950">Action Checklist</h2>
            <p className="mt-1 text-sm text-slate-600">{roadmap[activeStage].summary}</p>

            <div className="mt-5 space-y-3">
              {roadmap[activeStage].tasks.map((task) => {
                const isBusy = togglingId === task.id;
                return (
                  <button
                    key={task.id}
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleTask(activeStage, task.id)}
                    className={`w-full flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      task.completed
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-indigo-950/10 bg-white hover:bg-[#F6F5FC]/60'
                    }`}
                  >
                    {task.completed ? (
                      <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold ${
                          task.completed ? 'line-through text-slate-500' : 'text-indigo-950'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {task.category} · {task.estimatedTime}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Stage Specific Guidance & Free Resources */}
        <div className="lg:col-span-5 space-y-6">
          {activeStage === 'stage1Foundation' && (
            <section className="rounded-2xl border border-indigo-950/10 bg-white p-6 space-y-5">
              <div>
                <h3 className="font-display text-base font-bold text-indigo-950">Skills to Learn This Month</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {roadmap.stage1Foundation.skillsToLearn.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">Beginner-Friendly Courses</h3>
                <ul className="mt-2 space-y-3">
                  {roadmap.stage1Foundation.beginnerCourses.map((c) => (
                    <li key={c.title} className="rounded-xl bg-[#F6F5FC] p-3.5 text-sm">
                      <p className="font-semibold text-indigo-950">{c.title}</p>
                      <p className="text-xs text-indigo-700">{c.platform}</p>
                      <p className="mt-1 text-xs text-slate-600">{c.focus}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">Free Learning Resources</h3>
                <ul className="mt-2 space-y-2.5 text-sm">
                  {roadmap.stage1Foundation.freeResources.map((r) => (
                    <li key={r.title}>
                      <span className="font-semibold text-indigo-950">{r.title}</span>
                      <span className="text-xs text-slate-500"> ({r.type})</span>
                      <p className="text-xs text-slate-600">{r.description}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">Weekly Learning Goals</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {roadmap.stage1Foundation.weeklyGoals.map((g) => (
                    <li key={g}>• {g}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {activeStage === 'stage2Exploration' && (
            <section className="rounded-2xl border border-indigo-950/10 bg-white p-6 space-y-5">
              <div>
                <h3 className="font-display text-base font-bold text-indigo-950">Mini-Projects to Try</h3>
                <ul className="mt-2 space-y-2 text-sm text-slate-700">
                  {roadmap.stage2Exploration.miniProjects.map((item) => (
                    <li key={item} className="rounded-xl bg-[#F6F5FC] p-3">{item}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">Practical Exercises</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {roadmap.stage2Exploration.practicalExercises.map((ex) => (
                    <li key={ex}>• {ex}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">Class 11 Subject Preparation</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {roadmap.stage2Exploration.subjectPreparation.map((sp) => (
                    <li key={sp}>• {sp}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {activeStage === 'stage3SkillDevelopment' && (
            <section className="rounded-2xl border border-indigo-950/10 bg-white p-6 space-y-5">
              <div>
                <h3 className="font-display text-base font-bold text-indigo-950">Advanced Learning</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {roadmap.stage3SkillDevelopment.advancedLearning.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">Portfolio-Building Activities</h3>
                <ul className="mt-2 space-y-2 text-sm text-slate-700">
                  {roadmap.stage3SkillDevelopment.portfolioActivities.map((act) => (
                    <li key={act} className="rounded-xl bg-[#F6F5FC] p-3">{act}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">Competitions &amp; Certifications</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {roadmap.stage3SkillDevelopment.competitionsAndCerts.map((cc) => (
                    <li key={cc}>• {cc}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {activeStage === 'stage4FuturePreparation' && (
            <section className="rounded-2xl border border-indigo-950/10 bg-white p-6 space-y-5">
              <div>
                <h3 className="font-display text-base font-bold text-indigo-950">Higher Education Options</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {roadmap.stage4FuturePreparation.higherEducationOptions.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">Entrance Examinations</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {roadmap.stage4FuturePreparation.entranceExams.map((ex) => (
                    <li key={ex}>• {ex}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">College Selection Guidance</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {roadmap.stage4FuturePreparation.collegeSelectionGuidance.map((cg) => (
                    <li key={cg}>• {cg}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">Internship &amp; Career Prep</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {roadmap.stage4FuturePreparation.internshipAndCareerPrep.map((ic) => (
                    <li key={ic}>• {ic}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

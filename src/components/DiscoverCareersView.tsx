import { ArrowRight, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import type { AppRoute, StudentAccount } from '../types.ts';

interface DiscoverCareersViewProps {
  student: StudentAccount;
  onSelectCareer: (careerId: string) => Promise<void>;
  selectingId: string | null;
  onRetakeAssessment: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function DiscoverCareersView({
  student,
  onSelectCareer,
  selectingId,
  onRetakeAssessment,
  onNavigate,
}: DiscoverCareersViewProps) {
  const recs = student.recommendations;

  if (!student.onboardingAnswers || recs.length === 0) {
    return (
      <div className="rounded-2xl border border-indigo-950/10 bg-white p-10 text-center">
        <h1 className="font-display text-2xl font-bold text-indigo-950">Discover Your Top 3 Career Paths</h1>
        <p className="mt-2 mx-auto max-w-md text-sm text-slate-600">
          Answer 10 quick questions about your subjects, strengths, and goals to unlock personalized AI career directions.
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-indigo-700">AI Career Discovery Engine</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-indigo-950 sm:text-3xl">
            Three Personalized Career Directions
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Compatibility scores below are indicative AI-generated estimates based on your self-reflection—not scientific psychometric assessments or guaranteed outcomes.
          </p>
        </div>

        <button
          type="button"
          onClick={onRetakeAssessment}
          className="inline-flex items-center gap-2 rounded-xl border border-indigo-950/15 bg-white px-4 py-2 text-sm font-semibold text-indigo-950 hover:bg-[#F6F5FC] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          <span>Update 10 Answers</span>
        </button>
      </div>

      <div className="space-y-6">
        {recs.map((career, idx) => {
          const isSelected = student.selectedCareerId === career.id;
          const isBusy = selectingId === career.id;

          return (
            <article
              key={career.id}
              className={`rounded-2xl border p-6 sm:p-8 transition-colors ${
                isSelected
                  ? 'border-indigo-600 bg-white shadow-sm'
                  : 'border-indigo-950/10 bg-white'
              }`}
            >
              {/* Header row */}
              <div className="flex flex-col justify-between gap-4 border-b border-indigo-950/10 pb-5 lg:flex-row lg:items-start">
                <div>
                  <p className="text-xs font-semibold text-indigo-600">
                    Direction 0{idx + 1} · Recommended Stream: {career.recommendedStream}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-indigo-950">
                    {career.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 max-w-3xl">
                    {career.description}
                  </p>
                </div>

                <div className="shrink-0 rounded-xl border border-indigo-950/10 bg-[#F6F5FC] px-5 py-3.5 lg:text-right">
                  <p className="text-xs font-medium text-slate-500">Indicative AI Fit</p>
                  <p className="font-mono-tabular text-3xl font-extrabold text-indigo-700">
                    {career.compatibilityScore}%
                  </p>
                  <p className="text-[11px] text-slate-500">AI estimate, not scientific test</p>
                </div>
              </div>

              {/* Compatibility Explanation */}
              <div className="mt-5 rounded-xl bg-[#F6F5FC] p-4 border border-indigo-950/10">
                <p className="text-xs font-semibold text-indigo-950">Why This Score &amp; Match Explanation</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {career.compatibilityExplanation}
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-sm text-slate-700">
                  {career.matchReasons.map((reason) => (
                    <li key={reason} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-indigo-600 shrink-0" aria-hidden="true" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Core Details Grid */}
              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Required Qualification &amp; Stream
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-indigo-950">
                    {career.requiredQualification}
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600">{career.streamReasoning}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    Typical Study Duration: <span className="font-mono-tabular font-medium text-slate-700">{career.avgStudyDuration}</span>
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Important Skills Required
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                    {career.importantSkills.map((sk) => (
                      <li key={sk.name} className="flex items-center justify-between gap-2">
                        <span>{sk.name}</span>
                        <span
                          className={`text-xs font-medium ${
                            sk.status === 'have' ? 'text-emerald-700' : 'text-indigo-700'
                          }`}
                        >
                          {sk.status === 'have' ? 'Strength' : 'To Build'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Opportunities &amp; Honest Challenges
                  </h3>
                  <p className="mt-2 text-xs font-semibold text-indigo-950">Opportunities</p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {career.careerOpportunities.join(' · ')}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-amber-800">Challenges to Know</p>
                  <ul className="mt-1 space-y-1 text-sm text-slate-600">
                    {career.challenges.map((ch) => (
                      <li key={ch}>• {ch}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Footer: Alternatives & Selection Action */}
              <div className="mt-6 flex flex-col justify-between gap-4 border-t border-indigo-950/10 pt-5 sm:flex-row sm:items-center">
                <div className="text-sm text-slate-600">
                  <span className="font-semibold text-indigo-950">Alternative Paths: </span>
                  <span>{career.alternativeCareers.join(' · ')}</span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {isSelected ? (
                    <button
                      type="button"
                      onClick={() => onNavigate('roadmap')}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Selected · View Roadmap</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(selectingId)}
                      onClick={async () => {
                        await onSelectCareer(career.id);
                        onNavigate('roadmap');
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 transition-all cursor-pointer"
                    >
                      {isBusy ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Building 4-Stage Roadmap...</span>
                        </>
                      ) : (
                        <>
                          <span>Choose This Path &amp; Build Roadmap</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

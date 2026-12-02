import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles } from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  AMBITION_OPTIONS,
  DEFAULT_ONBOARDING_ANSWERS,
  DOMAIN_AFFINITIES,
  FINANCIAL_PRIORITY_OPTIONS,
  LEARNING_STYLE_OPTIONS,
  PROBLEM_SOLVING_OPTIONS,
  STRENGTH_OPTIONS,
  SUBJECT_OPTIONS,
  WORK_ENVIRONMENT_OPTIONS,
} from '../data/careerKnowledgeBase.ts';
import { api } from '../lib/api.ts';
import type { EducationBoard, OnboardingAnswers, StudentAccount } from '../types.ts';

interface OnboardingFlowProps {
  student: StudentAccount;
  onComplete: (updatedStudent: StudentAccount) => void;
  onCancel?: () => void;
}

const TOTAL_STEPS = 10;
const BOARDS: EducationBoard[] = ['CBSE', 'ICSE', 'State Board', 'IB / IGCSE'];

export function OnboardingFlow({ student, onComplete, onCancel }: OnboardingFlowProps) {
  const [step, setStep] = useState(1);
  const [studentName, setStudentName] = useState(student.name === 'Student' ? '' : student.name);
  const [board, setBoard] = useState<EducationBoard>(student.board);
  const [answers, setAnswers] = useState<OnboardingAnswers>(
    student.onboardingAnswers ?? DEFAULT_ONBOARDING_ANSWERS
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleArrayItem(field: 'favouriteSubjects' | 'enjoyedActivities' | 'naturalStrengths' | 'careerAmbitions', value: string, maxItems = 4) {
    setAnswers((prev) => {
      const current = prev[field];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter((v) => v !== value) };
      }
      if (current.length >= maxItems) {
        return { ...prev, [field]: [...current.slice(1), value] };
      }
      return { ...prev, [field]: [...current, value] };
    });
  }

  function isCurrentStepValid(): boolean {
    switch (step) {
      case 1:
        return answers.favouriteSubjects.length >= 1;
      case 2:
        return answers.enjoyedActivities.length >= 1;
      case 3:
        return answers.naturalStrengths.length >= 1;
      case 4:
        return Boolean(answers.primaryAffinity);
      case 5:
        return Boolean(answers.learningStyle);
      case 6:
        return Boolean(answers.problemSolvingApproach);
      case 7:
        return true;
      case 8:
        return answers.careerAmbitions.length >= 1;
      case 9:
        return Boolean(answers.workingEnvironment);
      case 10:
        return Boolean(answers.financialGoalPriority);
      default:
        return true;
    }
  }

  async function handleFinish() {
    setError(null);
    setSubmitting(true);
    try {
      const cleanName = studentName.trim() || 'Student';
      if (cleanName !== student.name || board !== student.board) {
        await api.updateProfile({
          name: cleanName,
          board,
          city: student.city,
          class10Status: student.class10Status,
        });
      }
      const res = await api.discoverCareers(answers);
      onComplete(res.student);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not complete AI career discovery. Please try again.'
      );
      setSubmitting(false);
    }
  }

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);
  const displayFirst = (studentName.trim() || student.name).split(' ')[0];

  return (
    <div className="min-h-screen bg-[#F6F5FC] px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-indigo-700">Discover Yourself</p>
            <h1 className="font-display text-2xl font-bold text-indigo-950">
              {displayFirst && displayFirst !== 'Student'
                ? `Hi ${displayFirst}, let's map your strengths`
                : "Let's map your strengths & direction"}
            </h1>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-sm font-medium text-slate-600 hover:text-indigo-950 cursor-pointer"
            >
              Back to Dashboard
            </button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span className="font-mono-tabular">Question {step} of {TOTAL_STEPS}</span>
            <span className="font-mono-tabular">{progressPct}% complete</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-indigo-950/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="mt-6 rounded-2xl border border-indigo-950/10 bg-white p-6 sm:p-8 shadow-sm">
          {submitting ? (
            <div className="py-16 text-center">
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-indigo-600" aria-hidden="true" />
              <h2 className="mt-5 font-display text-xl font-bold text-indigo-950">
                Analyzing your strengths &amp; interests...
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                Our AI Career Discovery Engine is matching your 10 answers with Indian Class 11–12 streams, skills, and three personalized career directions.
              </p>
            </div>
          ) : (
            <>
              {/* Step 1: Favourite school subjects */}
              {step === 1 && (
                <div>
                  <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-indigo-950/10 bg-[#F6F5FC] p-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="onboard-name" className="block text-xs font-semibold text-indigo-950">
                        Your First Name (Optional)
                      </label>
                      <input
                        id="onboard-name"
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="e.g., Aarav"
                        className="mt-1 w-full rounded-lg border border-indigo-950/15 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="onboard-board" className="block text-xs font-semibold text-indigo-950">
                        Class 10 Board
                      </label>
                      <select
                        id="onboard-board"
                        value={board}
                        onChange={(e) => setBoard(e.target.value as EducationBoard)}
                        className="mt-1 w-full rounded-lg border border-indigo-950/15 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                      >
                        {BOARDS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <h2 className="font-display text-xl font-bold text-indigo-950">
                    1. Which school subjects do you genuinely enjoy the most?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Pick up to 4 subjects that feel interesting or satisfying to study.
                  </p>
                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {SUBJECT_OPTIONS.map((subj) => {
                      const active = answers.favouriteSubjects.includes(subj);
                      return (
                        <button
                          key={subj}
                          type="button"
                          onClick={() => toggleArrayItem('favouriteSubjects', subj, 4)}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-[#F6F5FC] text-indigo-950'
                              : 'border-indigo-950/10 bg-white text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          <span>{subj}</span>
                          {active && <Check className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 2: Activities they enjoy */}
              {step === 2 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-indigo-950">
                    2. Outside textbooks, what activities give you energy?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Select up to 3 activities you naturally gravitate toward in free time.
                  </p>
                  <div className="mt-6 grid grid-cols-1 gap-3">
                    {ACTIVITY_OPTIONS.map((act) => {
                      const active = answers.enjoyedActivities.includes(act.label);
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => toggleArrayItem('enjoyedActivities', act.label, 3)}
                          className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-[#F6F5FC] text-indigo-950'
                              : 'border-indigo-950/10 bg-white text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          <div>
                            <span className="text-sm font-medium block">{act.label}</span>
                            <span className="text-xs text-slate-500">{act.tag}</span>
                          </div>
                          {active && <Check className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 3: Natural strengths & talents */}
              {step === 3 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-indigo-950">
                    3. What strengths do teachers, friends, or family notice in you?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Choose up to 4 natural talents that describe you well.
                  </p>
                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {STRENGTH_OPTIONS.map((str) => {
                      const active = answers.naturalStrengths.includes(str);
                      return (
                        <button
                          key={str}
                          type="button"
                          onClick={() => toggleArrayItem('naturalStrengths', str, 4)}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-[#F6F5FC] text-indigo-950'
                              : 'border-indigo-950/10 bg-white text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          <span>{str}</span>
                          {active && <Check className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 4: Creativity, Technology, Business, Science, or Helping People */}
              {step === 4 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-indigo-950">
                    4. Which broad world excites you most right now?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Pick your primary focus area—and optionally a secondary interest.
                  </p>
                  <div className="mt-6 grid grid-cols-1 gap-3">
                    {DOMAIN_AFFINITIES.map((dom) => {
                      const isPrimary = answers.primaryAffinity === dom.value;
                      const isSecondary = answers.secondaryAffinity === dom.value;
                      return (
                        <div
                          key={dom.value}
                          className={`rounded-xl border p-4 transition-colors ${
                            isPrimary
                              ? 'border-indigo-600 bg-[#F6F5FC]'
                              : isSecondary
                              ? 'border-violet-400 bg-white'
                              : 'border-indigo-950/10 bg-white'
                          }`}
                        >
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                              <h3 className="font-display text-base font-bold text-indigo-950">{dom.title}</h3>
                              <p className="mt-0.5 text-sm text-slate-600">{dom.description}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    primaryAffinity: dom.value,
                                    secondaryAffinity: prev.secondaryAffinity === dom.value ? '' : prev.secondaryAffinity,
                                  }))
                                }
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                  isPrimary
                                    ? 'bg-indigo-600 text-white'
                                    : 'border border-indigo-950/15 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {isPrimary ? 'Primary Pick' : 'Set Primary'}
                              </button>
                              <button
                                type="button"
                                disabled={isPrimary}
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    secondaryAffinity: prev.secondaryAffinity === dom.value ? '' : dom.value,
                                  }))
                                }
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                                  isSecondary
                                    ? 'bg-violet-600 text-white'
                                    : 'border border-indigo-950/15 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {isSecondary ? 'Secondary' : 'Add Secondary'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 5: Preferred learning style */}
              {step === 5 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-indigo-950">
                    5. How do you learn a new topic fastest?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Nova will tailor your weekly study plans and resource types around this style.
                  </p>
                  <div className="mt-6 grid grid-cols-1 gap-3">
                    {LEARNING_STYLE_OPTIONS.map((opt) => {
                      const active = answers.learningStyle === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, learningStyle: opt.value }))}
                          className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-[#F6F5FC]'
                              : 'border-indigo-950/10 bg-white hover:border-indigo-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-display text-base font-bold text-indigo-950">{opt.value}</span>
                            {active && <Check className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />}
                          </div>
                          <p className="mt-1 text-sm text-slate-600">{opt.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 6: Problem-solving abilities & comfort sliders */}
              {step === 6 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-indigo-950">
                    6. Tell us about your problem-solving &amp; math comfort
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Be completely honest—there are great careers for every comfort level.
                  </p>

                  <div className="mt-6 space-y-6">
                    <div className="rounded-xl border border-indigo-950/10 bg-[#F6F5FC] p-5">
                      <div className="flex items-center justify-between text-sm font-semibold text-indigo-950">
                        <span>Analytical &amp; Logical Puzzles Comfort</span>
                        <span className="font-mono-tabular text-indigo-700">{answers.analyticalComfort} / 10</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={answers.analyticalComfort}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, analyticalComfort: Number(e.target.value) }))
                        }
                        className="mt-3 w-full accent-indigo-600 cursor-pointer"
                      />
                      <div className="mt-1 flex justify-between text-xs text-slate-500">
                        <span>Prefer open-ended ideas</span>
                        <span>Love structured logic</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-indigo-950/10 bg-[#F6F5FC] p-5">
                      <div className="flex items-center justify-between text-sm font-semibold text-indigo-950">
                        <span>Mathematics Comfort Level</span>
                        <span className="font-mono-tabular text-indigo-700">{answers.mathComfort} / 10</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={answers.mathComfort}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, mathComfort: Number(e.target.value) }))
                        }
                        className="mt-3 w-full accent-indigo-600 cursor-pointer"
                      />
                      <div className="mt-1 flex justify-between text-xs text-slate-500">
                        <span>Find math stressful</span>
                        <span>Very confident with math</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-indigo-950 mb-3">
                        When stuck on a difficult problem, what do you usually do first?
                      </p>
                      <div className="grid grid-cols-1 gap-2.5">
                        {PROBLEM_SOLVING_OPTIONS.map((opt) => {
                          const active = answers.problemSolvingApproach === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({ ...prev, problemSolvingApproach: opt }))
                              }
                              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'border-indigo-600 bg-[#F6F5FC] text-indigo-950'
                                  : 'border-indigo-950/10 bg-white text-slate-700 hover:border-indigo-300'
                              }`}
                            >
                              <span>{opt}</span>
                              {active && <Check className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 7: Indoor vs outdoor work preferences */}
              {step === 7 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-indigo-950">
                    7. Do you prefer indoor studio/desk work or outdoor fieldwork?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Slide toward the setting where you picture yourself feeling most alive.
                  </p>

                  <div className="mt-8 rounded-xl border border-indigo-950/10 bg-[#F6F5FC] p-6">
                    <div className="flex items-center justify-between text-sm font-semibold text-indigo-950">
                      <span>Work Setting Spectrum</span>
                      <span className="font-mono-tabular text-indigo-700">
                        {answers.environmentPreference <= 3
                          ? 'Mostly Indoor'
                          : answers.environmentPreference >= 7
                          ? 'Mostly Outdoor / Field'
                          : 'Balanced Hybrid'}
                        {' · '}
                        {answers.environmentPreference}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={answers.environmentPreference}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, environmentPreference: Number(e.target.value) }))
                      }
                      className="mt-5 w-full accent-indigo-600 cursor-pointer"
                    />
                    <div className="mt-2 flex justify-between text-xs text-slate-500">
                      <span>1 · Quiet desk, studio, or lab</span>
                      <span>5 · Mix of office &amp; visits</span>
                      <span>10 · Active travel &amp; field sites</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 8: Career interests and ambitions */}
              {step === 8 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-indigo-950">
                    8. Which future ambitions sound most exciting to you?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Choose up to 3 ambitions and optionally add a personal thought.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {AMBITION_OPTIONS.map((amb) => {
                      const active = answers.careerAmbitions.includes(amb);
                      return (
                        <button
                          key={amb}
                          type="button"
                          onClick={() => toggleArrayItem('careerAmbitions', amb, 3)}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-[#F6F5FC] text-indigo-950'
                              : 'border-indigo-950/10 bg-white text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          <span>{amb}</span>
                          {active && <Check className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5">
                    <label htmlFor="ambition-note" className="block text-sm font-medium text-indigo-950">
                      Anything else on your mind? (Optional)
                    </label>
                    <input
                      id="ambition-note"
                      type="text"
                      value={answers.ambitionNote}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, ambitionNote: e.target.value }))}
                      placeholder="e.g., I love computers and games, or I want to avoid rote memorization..."
                      className="mt-1.5 w-full rounded-xl border border-indigo-950/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>
                </div>
              )}

              {/* Step 9: Preferred working environment */}
              {step === 9 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-indigo-950">
                    9. What kind of workplace vibe suits your personality?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Select the working environment where you think you would thrive.
                  </p>
                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {WORK_ENVIRONMENT_OPTIONS.map((env) => {
                      const active = answers.workingEnvironment === env;
                      return (
                        <button
                          key={env}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, workingEnvironment: env }))}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-[#F6F5FC] text-indigo-950'
                              : 'border-indigo-950/10 bg-white text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          <span>{env}</span>
                          {active && <Check className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 10: Future lifestyle and financial goals */}
              {step === 10 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-indigo-950">
                    10. What matters most for your future lifestyle &amp; financial goals?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Pick your top priority and balance preference.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3">
                    {FINANCIAL_PRIORITY_OPTIONS.map((opt) => {
                      const active = answers.financialGoalPriority === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, financialGoalPriority: opt }))
                          }
                          className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-[#F6F5FC] text-indigo-950'
                              : 'border-indigo-950/10 bg-white text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          <span>{opt}</span>
                          {active && <Check className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-6 rounded-xl border border-indigo-950/10 bg-[#F6F5FC] p-5">
                    <div className="flex items-center justify-between text-sm font-semibold text-indigo-950">
                      <span>Work-Life Balance vs High-Intensity Ambition</span>
                      <span className="font-mono-tabular text-indigo-700">{answers.workLifeBalanceScore} / 10</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={answers.workLifeBalanceScore}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, workLifeBalanceScore: Number(e.target.value) }))
                      }
                      className="mt-3 w-full accent-indigo-600 cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between text-xs text-slate-500">
                      <span>1 · Intense fast-track grind</span>
                      <span>10 · Steady hours &amp; personal time</span>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Navigation Footer */}
              <div className="mt-8 flex items-center justify-between border-t border-indigo-950/10 pt-5">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-950/15 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                {step < TOTAL_STEPS ? (
                  <button
                    type="button"
                    disabled={!isCurrentStepValid()}
                    onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-indigo-700 hover:to-violet-700 disabled:opacity-40 cursor-pointer"
                  >
                    <span>Next Question</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!isCurrentStepValid()}
                    onClick={handleFinish}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:from-indigo-700 hover:to-blue-700 disabled:opacity-40 cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Discover My 3 Career Paths</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

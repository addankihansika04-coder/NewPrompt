import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  FileText,
  GitBranch,
  Loader2,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  CAREER_DICTIONARY,
  CAREER_MYTHS,
  CAREER_REALITIES,
} from '../data/careerKnowledgeBase.ts';
import { api } from '../lib/api.ts';
import type {
  CareerMythItem,
  DictionaryTerm,
  StudentAccount,
  WhatIfSimulation,
} from '../types.ts';

interface CareerExplorerViewProps {
  student: StudentAccount;
  onStudentUpdate: (student: StudentAccount) => void;
}

type ExplorerTab = 'myths' | 'reality' | 'whatif' | 'parents' | 'dictionary';

export function CareerExplorerView({ student, onStudentUpdate }: CareerExplorerViewProps) {
  const [activeTab, setActiveTab] = useState<ExplorerTab>('myths');

  // Myth Buster state
  const [customMyths, setCustomMyths] = useState<CareerMythItem[]>([]);
  const [mythQuery, setMythQuery] = useState('');
  const [bustingMyth, setBustingMyth] = useState(false);
  const [mythError, setMythError] = useState<string | null>(null);

  // What-If Simulator state
  const defaultFrom =
    student.recommendations.find((c) => c.id === student.selectedCareerId)?.title ||
    student.recommendations[0]?.title ||
    'Software Engineering';
  const [fromCareer, setFromCareer] = useState(defaultFrom);
  const [toCareer, setToCareer] = useState('UI/UX & Product Design');
  const [simLoading, setSimLoading] = useState(false);
  const [simResult, setSimResult] = useState<WhatIfSimulation | null>(null);
  const [simError, setSimError] = useState<string | null>(null);

  // Parent Connect state
  const [parentLoading, setParentLoading] = useState(false);
  const [parentError, setParentError] = useState<string | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);

  // Dictionary state
  const [dictSearch, setDictSearch] = useState('');
  const [dictCategory, setDictCategory] = useState<'All' | DictionaryTerm['category']>('All');

  async function handleBustMyth(e: React.FormEvent) {
    e.preventDefault();
    if (!mythQuery.trim() || bustingMyth) return;
    setMythError(null);
    setBustingMyth(true);
    try {
      const res = await api.bustMyth(mythQuery.trim());
      setCustomMyths((prev) => [res.mythItem, ...prev]);
      setMythQuery('');
    } catch (err) {
      setMythError(err instanceof Error ? err.message : 'Could not fact-check myth.');
    } finally {
      setBustingMyth(false);
    }
  }

  async function handleSimulate(e: React.FormEvent) {
    e.preventDefault();
    if (!fromCareer.trim() || !toCareer.trim()) return;
    setSimError(null);
    setSimLoading(true);
    try {
      const res = await api.runWhatIf(fromCareer, toCareer);
      setSimResult(res.simulation);
    } catch (err) {
      setSimError(err instanceof Error ? err.message : 'Simulation failed.');
    } finally {
      setSimLoading(false);
    }
  }

  async function handleGenerateParentReport() {
    setParentError(null);
    setParentLoading(true);
    try {
      const res = await api.generateParentReport();
      onStudentUpdate(res.student);
    } catch (err) {
      setParentError(err instanceof Error ? err.message : 'Could not generate report.');
    } finally {
      setParentLoading(false);
    }
  }

  async function handleCopyParentReport() {
    if (!student.parentReport) return;
    const r = student.parentReport;
    const text = [
      `CareerOS Parent Connect Report for ${student.name} (${student.board})`,
      '',
      `Summary: ${r.studentSummary}`,
      `Recommended Stream: ${r.recommendedStream}`,
      r.streamExplanationForParents,
      '',
      `Key Strengths: ${r.keyStrengths.join(', ')}`,
      '',
      'Top Career Paths:',
      ...r.topCareerPaths.map((p) => `- ${p.title} (${p.degreePath}): ${p.realisticOutlook}`),
      '',
      'How Parents Can Support:',
      ...r.howParentsCanSupport.map((s) => `- ${s}`),
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  }

  const allMyths = [...customMyths, ...CAREER_MYTHS];

  const filteredDictionary = CAREER_DICTIONARY.filter((item) => {
    const matchesCat = dictCategory === 'All' || item.category === dictCategory;
    const q = dictSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.term.toLowerCase().includes(q) ||
      (item.fullForm && item.fullForm.toLowerCase().includes(q)) ||
      item.meaning.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const tabs: Array<{ id: ExplorerTab; label: string; icon: typeof ShieldCheck }> = [
    { id: 'myths', label: 'Myth Buster', icon: Sparkles },
    { id: 'reality', label: 'Reality Check', icon: ShieldCheck },
    { id: 'whatif', label: 'What If? Simulator', icon: GitBranch },
    { id: 'parents', label: 'Parent Connect', icon: FileText },
    { id: 'dictionary', label: 'Career Dictionary', icon: BookOpen },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-indigo-700">Explore Without Guesswork</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-indigo-950 sm:text-3xl">
          Career Explorer Toolkit
        </h1>
      </div>

      {/* Interactive Segmented Tab Bar */}
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#EEEAF9] p-1.5 no-print">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-indigo-950 shadow-sm'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              <Icon className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Career Myth Buster */}
      {activeTab === 'myths' && (
        <div className="space-y-6">
          <form
            onSubmit={handleBustMyth}
            className="rounded-2xl border border-indigo-950/10 bg-white p-6"
          >
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Heard a confusing claim about a stream or career? Fact-check it with AI
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Example: &ldquo;Can I become a pilot without Physics?&rdquo; or &ldquo;Is Commerce useless if I skip CA?&rdquo;
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={mythQuery}
                onChange={(e) => setMythQuery(e.target.value)}
                placeholder="Type any career myth or worry you heard..."
                className="flex-1 rounded-xl border border-indigo-950/15 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
              <button
                type="submit"
                disabled={bustingMyth || mythQuery.trim().length < 4}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {bustingMyth && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>Bust This Myth</span>
              </button>
            </div>
            {mythError && <p className="mt-2 text-sm text-red-600">{mythError}</p>}
          </form>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {allMyths.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-indigo-950/10 bg-white p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-indigo-600">{item.category}</p>
                  <h3 className="mt-2 font-display text-base font-bold text-rose-900">
                    Myth: &ldquo;{item.myth}&rdquo;
                  </h3>
                  <div className="mt-3 rounded-xl bg-[#F6F5FC] p-4">
                    <p className="text-xs font-semibold text-emerald-700">Reality</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">{item.reality}</p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-slate-500">
                  Real Path: <span className="font-medium text-indigo-950">{item.examplePath}</span>
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 2. Career Reality Check */}
      {activeTab === 'reality' && (
        <div className="space-y-5">
          {student.recommendations.length > 0 && (
            <div className="rounded-2xl border border-indigo-200 bg-[#F6F5FC] p-6">
              <p className="text-xs font-semibold text-indigo-700">Your Personalized Reality Checks</p>
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                {student.recommendations.map((c) => (
                  <div key={c.id} className="rounded-xl border border-indigo-950/10 bg-white p-5">
                    <h3 className="font-display text-base font-bold text-indigo-950">{c.title}</h3>
                    <p className="mt-1 text-xs text-indigo-700">
                      {c.recommendedStream} · {c.avgStudyDuration}
                    </p>
                    <p className="mt-3 text-xs font-semibold text-slate-500">Qualification</p>
                    <p className="text-sm text-slate-700">{c.requiredQualification}</p>
                    <p className="mt-3 text-xs font-semibold text-amber-800">Honest Challenge</p>
                    <p className="text-sm text-slate-600">{c.challenges[0]}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {CAREER_REALITIES.map((item) => (
              <article key={item.id} className="rounded-2xl border border-indigo-950/10 bg-white p-6 space-y-4">
                <div className="border-b border-indigo-950/10 pb-3">
                  <p className="text-xs font-semibold text-indigo-600">
                    {item.stream} · {item.studyDuration}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-indigo-950">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-600">{item.requiredEducation}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500">Day in the Life</p>
                  <p className="mt-1 text-sm text-slate-700">{item.dayInLife}</p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Core Skills</p>
                    <ul className="mt-1.5 space-y-1 text-sm text-slate-700">
                      {item.coreSkills.map((sk) => (
                        <li key={sk}>• {sk}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Realistic Opportunities</p>
                    <ul className="mt-1.5 space-y-1 text-sm text-slate-700">
                      {item.realisticOpportunities.map((op) => (
                        <li key={op}>• {op}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-3.5">
                  <p className="text-xs font-semibold text-amber-900">Real Challenges</p>
                  <ul className="mt-1 space-y-1 text-xs text-amber-950/85">
                    {item.challenges.map((ch) => (
                      <li key={ch}>• {ch}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 3. What If? Simulator */}
      {activeTab === 'whatif' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSimulate}
            className="rounded-2xl border border-indigo-950/10 bg-white p-6"
          >
            <h2 className="font-display text-lg font-bold text-indigo-950">
              What If? Career Switch Simulator
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              See how your Class 11–12 stream, skills, entrance exams, and 30-day plan shift if you change direction.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sim-from" className="block text-xs font-semibold text-slate-600">
                  Current / Starting Career
                </label>
                <input
                  id="sim-from"
                  type="text"
                  required
                  value={fromCareer}
                  onChange={(e) => setFromCareer(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-indigo-950/15 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="sim-to" className="block text-xs font-semibold text-slate-600">
                  Switch To Career
                </label>
                <input
                  id="sim-to"
                  type="text"
                  required
                  value={toCareer}
                  onChange={(e) => setToCareer(e.target.value)}
                  placeholder="e.g., Corporate Law, Biotechnology, Architecture"
                  className="mt-1.5 w-full rounded-xl border border-indigo-950/15 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Quick presets:</span>
              {[
                'UI/UX & Product Design',
                'Biotechnology & Genetics',
                'Chartered Accountancy & FinTech',
                'Corporate Law (CLAT)',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setToCareer(preset)}
                  className="rounded-lg border border-indigo-950/10 bg-[#F6F5FC] px-2.5 py-1 text-xs font-medium text-indigo-950 hover:bg-[#EEEAF9] cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            {simError && <p className="mt-3 text-sm text-red-600">{simError}</p>}

            <button
              type="submit"
              disabled={simLoading}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              {simLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <GitBranch className="h-4 w-4" aria-hidden="true" />}
              <span>{simLoading ? 'Simulating Switch...' : 'Simulate Career Switch'}</span>
            </button>
          </form>

          {simResult && (
            <div className="rounded-2xl border border-indigo-950/10 bg-white p-6 space-y-6">
              <div className="flex flex-wrap items-center gap-3 border-b border-indigo-950/10 pb-4">
                <span className="font-display text-lg font-bold text-slate-700">{simResult.fromCareer}</span>
                <ArrowRight className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                <span className="font-display text-lg font-bold text-indigo-700">{simResult.toCareer}</span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl bg-[#F6F5FC] p-4">
                  <p className="text-xs font-semibold text-indigo-700">Stream Impact After Class 10</p>
                  <p className="mt-1 text-sm font-bold text-indigo-950">
                    Recommended: {simResult.recommendedStreamAfter10}
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{simResult.streamImpact}</p>
                </div>

                <div className="rounded-xl bg-[#F6F5FC] p-4">
                  <p className="text-xs font-semibold text-indigo-700">Timeline &amp; Exam Shift</p>
                  <p className="mt-1 text-sm font-bold text-indigo-950">{simResult.timelineChange}</p>
                  <p className="mt-1 text-sm text-slate-700">
                    Exams: {simResult.entranceExamShift.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    Transferable Skills You Keep
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                    {simResult.transferableSkills.map((sk) => (
                      <li key={sk}>• {sk}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                    New Skills to Build
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                    {simResult.newSkillsNeeded.map((sk) => (
                      <li key={sk}>• {sk}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-indigo-950/10 pt-4">
                <h3 className="font-display text-base font-bold text-indigo-950">30-Day Bridge Plan</h3>
                <ol className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {simResult.bridgePlan30Days.map((step, i) => (
                    <li key={step}>
                      <span className="font-mono-tabular font-semibold text-indigo-700">0{i + 1}. </span>
                      {step}
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-xs text-slate-500">{simResult.realityNote}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Parent Connect */}
      {activeTab === 'parents' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-indigo-950/10 bg-white p-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center no-print">
            <div>
              <h2 className="font-display text-lg font-bold text-indigo-950">Parent Connect Report</h2>
              <p className="mt-1 text-sm text-slate-600">
                Create a clear, thoughtful summary of your strengths and stream options to share with your parents.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {student.parentReport && (
                <>
                  <button
                    type="button"
                    onClick={handleCopyParentReport}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-950/15 bg-white px-4 py-2 text-sm font-semibold text-indigo-950 hover:bg-[#F6F5FC] cursor-pointer"
                  >
                    {copiedReport ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    <span>{copiedReport ? 'Copied' : 'Copy Text'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-950/15 bg-white px-4 py-2 text-sm font-semibold text-indigo-950 hover:bg-[#F6F5FC] cursor-pointer"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Print</span>
                  </button>
                </>
              )}

              <button
                type="button"
                disabled={parentLoading}
                onClick={handleGenerateParentReport}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {parentLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{student.parentReport ? 'Regenerate Report' : 'Generate Parent Report'}</span>
              </button>
            </div>
          </div>

          {parentError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {parentError}
            </div>
          )}

          {student.parentReport ? (
            <article className="rounded-2xl border border-indigo-950/10 bg-white p-8 space-y-6">
              <div className="border-b border-indigo-950/10 pb-5">
                <p className="text-xs font-semibold text-indigo-600">
                  CareerOS Family Summary · {student.name} · {student.board}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-indigo-950">
                  Supporting {student.name.split(' ')[0]}&apos;s Post-Class 10 Direction
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {student.parentReport.studentSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-xl bg-[#F6F5FC] p-5">
                  <h4 className="font-display text-sm font-bold text-indigo-950">Observed Strengths</h4>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                    {student.parentReport.keyStrengths.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-[#F6F5FC] p-5">
                  <h4 className="font-display text-sm font-bold text-indigo-950">Core Interest Areas</h4>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                    {student.parentReport.interestHighlights.map((i) => (
                      <li key={i}>• {i}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-indigo-950/10 p-5">
                <p className="text-xs font-semibold text-indigo-600">Recommended Class 11–12 Stream</p>
                <h4 className="mt-1 font-display text-lg font-bold text-indigo-950">
                  {student.parentReport.recommendedStream}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {student.parentReport.streamExplanationForParents}
                </p>
              </div>

              <div>
                <h4 className="font-display text-base font-bold text-indigo-950">
                  Career Directions Explored
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {student.parentReport.topCareerPaths.map((p) => (
                    <div key={p.title} className="rounded-xl border border-indigo-950/10 p-4">
                      <p className="font-display text-sm font-bold text-indigo-950">{p.title}</p>
                      <p className="mt-1 text-xs font-medium text-indigo-700">{p.degreePath}</p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{p.realisticOutlook}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 border-t border-indigo-950/10 pt-6 md:grid-cols-2">
                <div>
                  <h4 className="font-display text-base font-bold text-indigo-950">
                    How Parents Can Help
                  </h4>
                  <ul className="mt-2 space-y-2 text-sm text-slate-700">
                    {student.parentReport.howParentsCanSupport.map((tip) => (
                      <li key={tip}>• {tip}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-display text-base font-bold text-indigo-950">
                    Conversation Starters for Home
                  </h4>
                  <ul className="mt-2 space-y-2 text-sm text-slate-700">
                    {student.parentReport.conversationStarters.map((q) => (
                      <li key={q} className="rounded-lg bg-[#F6F5FC] p-3">
                        &ldquo;{q}&rdquo;
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ) : (
            <div className="rounded-2xl border border-indigo-950/10 bg-white p-10 text-center">
              <p className="text-sm text-slate-600">
                Click &ldquo;Generate Parent Report&rdquo; above after completing your 10-question assessment to create a family-friendly summary.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 5. Career Dictionary */}
      {activeTab === 'dictionary' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-indigo-950/10 bg-white p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={dictSearch}
                onChange={(e) => setDictSearch(e.target.value)}
                placeholder="Search MPC, CUET, Portfolio, UCEED..."
                className="w-full rounded-xl border border-indigo-950/15 pl-10 pr-4 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Streams', 'Entrance Exams', 'Degrees', 'Career Concepts'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDictCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    dictCategory === cat
                      ? 'bg-indigo-600 text-white'
                      : 'bg-[#F6F5FC] text-slate-700 hover:bg-[#EEEAF9]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredDictionary.map((item) => (
              <article key={item.term} className="rounded-2xl border border-indigo-950/10 bg-white p-5">
                <p className="text-xs font-semibold text-indigo-600">{item.category}</p>
                <h3 className="mt-1 font-display text-lg font-bold text-indigo-950">{item.term}</h3>
                {item.fullForm && (
                  <p className="text-xs font-medium text-slate-500">{item.fullForm}</p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-slate-700">{item.meaning}</p>
                <p className="mt-3 border-t border-indigo-950/10 pt-3 text-xs text-slate-600">
                  Example: {item.example}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

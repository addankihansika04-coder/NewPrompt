import { useState } from 'react';
import { Loader2, RefreshCw, RotateCcw, Save } from 'lucide-react';
import { api } from '../lib/api.ts';
import type { EducationBoard, StudentAccount } from '../types.ts';

interface ProfileViewProps {
  student: StudentAccount;
  onStudentUpdate: (student: StudentAccount) => void;
  onRetakeAssessment: () => void;
  onResetProfile: () => Promise<void>;
}

const BOARDS: EducationBoard[] = ['CBSE', 'ICSE', 'State Board', 'IB / IGCSE'];

export function ProfileView({
  student,
  onStudentUpdate,
  onRetakeAssessment,
  onResetProfile,
}: ProfileViewProps) {
  const [name, setName] = useState(student.name);
  const [board, setBoard] = useState<EducationBoard>(student.board);
  const [city, setCity] = useState(student.city);
  const [class10Status, setClass10Status] = useState(student.class10Status);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    try {
      const res = await api.updateProfile({ name, board, city, class10Status });
      onStudentUpdate(res.student);
      setSavedMsg('Profile saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  }

  const answers = student.onboardingAnswers;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-indigo-700">Student Profile</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-indigo-950 sm:text-3xl">My Profile</h1>
        </div>

        <button
          type="button"
          onClick={onResetProfile}
          className="inline-flex items-center gap-2 rounded-xl border border-indigo-950/15 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-950 hover:bg-[#F6F5FC] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          <span>Start Fresh Profile</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 rounded-2xl border border-indigo-950/10 bg-white p-6 space-y-4 h-fit"
        >
          <h2 className="font-display text-lg font-bold text-indigo-950">Personal &amp; School Details</h2>

          <div>
            <label htmlFor="prof-name" className="block text-sm font-medium text-indigo-950">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-indigo-950/15 px-3.5 py-2.5 text-sm"
            />
          </div>

          {student.email && (
            <div>
              <label className="block text-sm font-medium text-slate-500">Email</label>
              <p className="mt-1 text-sm font-medium text-slate-800">{student.email}</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-board" className="block text-sm font-medium text-indigo-950">
                Board
              </label>
              <select
                id="prof-board"
                value={board}
                onChange={(e) => setBoard(e.target.value as EducationBoard)}
                className="mt-1 w-full rounded-xl border border-indigo-950/15 bg-white px-3.5 py-2.5 text-sm"
              >
                {BOARDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-city" className="block text-sm font-medium text-indigo-950">
                City
              </label>
              <input
                id="prof-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-indigo-950/15 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-status" className="block text-sm font-medium text-indigo-950">
              Academic Stage
            </label>
            <select
              id="prof-status"
              value={class10Status}
              onChange={(e) => setClass10Status(e.target.value)}
              className="mt-1 w-full rounded-xl border border-indigo-950/15 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="Completed Class 10">Completed Class 10</option>
              <option value="Appearing in Class 10 Boards">Appearing in Class 10 Boards</option>
              <option value="Starting Class 11 Soon">Starting Class 11 Soon</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {savedMsg && <p className="text-sm font-medium text-emerald-700">{savedMsg}</p>}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            <span>Save Changes</span>
          </button>
        </form>

        {/* Assessment Summary */}
        <section className="lg:col-span-7 rounded-2xl border border-indigo-950/10 bg-white p-6">
          <div className="flex flex-col justify-between gap-3 border-b border-indigo-950/10 pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-indigo-950">
                10-Question Discovery Responses
              </h2>
              <p className="text-xs text-slate-500">
                Saved to your student profile and used by Nova AI.
              </p>
            </div>
            <button
              type="button"
              onClick={onRetakeAssessment}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-950/15 px-4 py-2 text-xs font-semibold text-indigo-950 hover:bg-[#F6F5FC] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
              <span>Retake Assessment</span>
            </button>
          </div>

          {answers ? (
            <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-[#F6F5FC] p-3.5">
                <dt className="text-xs font-semibold text-slate-500">Favourite Subjects</dt>
                <dd className="mt-1 font-medium text-indigo-950">{answers.favouriteSubjects.join(', ')}</dd>
              </div>
              <div className="rounded-xl bg-[#F6F5FC] p-3.5">
                <dt className="text-xs font-semibold text-slate-500">Core Domain Affinity</dt>
                <dd className="mt-1 font-medium text-indigo-950">
                  {answers.primaryAffinity}
                  {answers.secondaryAffinity ? ` + ${answers.secondaryAffinity}` : ''}
                </dd>
              </div>
              <div className="rounded-xl bg-[#F6F5FC] p-3.5">
                <dt className="text-xs font-semibold text-slate-500">Natural Strengths</dt>
                <dd className="mt-1 font-medium text-indigo-950">{answers.naturalStrengths.join(', ')}</dd>
              </div>
              <div className="rounded-xl bg-[#F6F5FC] p-3.5">
                <dt className="text-xs font-semibold text-slate-500">Learning Style</dt>
                <dd className="mt-1 font-medium text-indigo-950">{answers.learningStyle}</dd>
              </div>
              <div className="rounded-xl bg-[#F6F5FC] p-3.5">
                <dt className="text-xs font-semibold text-slate-500">Analytical &amp; Math Comfort</dt>
                <dd className="mt-1 font-mono-tabular font-medium text-indigo-950">
                  Analytical: {answers.analyticalComfort}/10 · Math: {answers.mathComfort}/10
                </dd>
              </div>
              <div className="rounded-xl bg-[#F6F5FC] p-3.5">
                <dt className="text-xs font-semibold text-slate-500">Work Setting &amp; Environment</dt>
                <dd className="mt-1 font-medium text-indigo-950">
                  {answers.workingEnvironment} ({answers.environmentPreference}/10 indoor-outdoor)
                </dd>
              </div>
              <div className="rounded-xl bg-[#F6F5FC] p-3.5 sm:col-span-2">
                <dt className="text-xs font-semibold text-slate-500">Career Ambitions &amp; Financial Goal</dt>
                <dd className="mt-1 font-medium text-indigo-950">
                  {answers.careerAmbitions.join(', ')} · {answers.financialGoalPriority}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-6 text-sm text-slate-600">
              You haven&apos;t completed your 10-question assessment yet.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { api } from '../lib/api.ts';
import type { EducationBoard, StudentAccount } from '../types.ts';

interface AuthViewProps {
  initialMode?: 'register' | 'login';
  onSuccess: (student: StudentAccount) => void;
  onBack: () => void;
}

const BOARDS: EducationBoard[] = ['CBSE', 'ICSE', 'State Board', 'IB / IGCSE'];
const CLASS_STATUSES = [
  'Completed Class 10',
  'Appearing in Class 10 Boards',
  'Starting Class 11 Soon',
];

export function AuthView({ initialMode = 'register', onSuccess, onBack }: AuthViewProps) {
  const [mode, setMode] = useState<'register' | 'login'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [board, setBoard] = useState<EducationBoard>('CBSE');
  const [city, setCity] = useState('');
  const [class10Status, setClass10Status] = useState('Completed Class 10');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await api.register({
          name,
          email,
          password,
          board,
          city,
          class10Status,
        });
        onSuccess(res.student);
      } else {
        const res = await api.login({ email, password });
        onSuccess(res.student);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F5FC] flex flex-col justify-center px-6 py-12">
      <div className="mx-auto w-full max-w-lg">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to CareerOS</span>
        </button>

        <div className="rounded-2xl border border-indigo-950/10 bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-indigo-950/10 pb-5">
            <div>
              <h1 className="font-display text-2xl font-bold text-indigo-950">
                {mode === 'register' ? 'Create Your Student Profile' : 'Welcome Back to CareerOS'}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {mode === 'register'
                  ? 'Save your assessment, roadmaps, and chats with Nova.'
                  : 'Sign in to continue your career roadmap and planner.'}
              </p>
            </div>
          </div>

          {/* Mode switcher */}
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-[#F6F5FC] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-indigo-950 shadow-sm'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              New Student
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-indigo-950 shadow-sm'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="student-name" className="block text-sm font-medium text-indigo-950">
                  Full Name
                </label>
                <input
                  id="student-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Aarav Sharma"
                  className="mt-1.5 w-full rounded-xl border border-indigo-950/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>
            )}

            <div>
              <label htmlFor="student-email" className="block text-sm font-medium text-indigo-950">
                Email Address
              </label>
              <input
                id="student-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@example.com"
                className="mt-1.5 w-full rounded-xl border border-indigo-950/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>

            <div>
              <label htmlFor="student-password" className="block text-sm font-medium text-indigo-950">
                Password
              </label>
              <input
                id="student-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1.5 w-full rounded-xl border border-indigo-950/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>

            {mode === 'register' && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="student-board" className="block text-sm font-medium text-indigo-950">
                      School Board
                    </label>
                    <select
                      id="student-board"
                      value={board}
                      onChange={(e) => setBoard(e.target.value as EducationBoard)}
                      className="mt-1.5 w-full rounded-xl border border-indigo-950/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    >
                      {BOARDS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="student-city" className="block text-sm font-medium text-indigo-950">
                      City / Town
                    </label>
                    <input
                      id="student-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Bengaluru"
                      className="mt-1.5 w-full rounded-xl border border-indigo-950/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="student-stage" className="block text-sm font-medium text-indigo-950">
                    Current Academic Stage
                  </label>
                  <select
                    id="student-stage"
                    value={class10Status}
                    onChange={(e) => setClass10Status(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-indigo-950/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  >
                    {CLASS_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 transition-all cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>
                {mode === 'register'
                  ? 'Create Profile & Start Discovery'
                  : 'Sign In to CareerOS'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

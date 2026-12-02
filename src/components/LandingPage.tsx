import { ArrowRight, Compass, MessageSquare, Route, Sparkles } from 'lucide-react';
import type { StudentAccount } from '../types.ts';

interface LandingPageProps {
  student: StudentAccount | null;
  onStartJourney: () => void;
  onOpenDashboard: () => void;
}

export function LandingPage({
  student,
  onStartJourney,
  onOpenDashboard,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-indigo-950/10 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-indigo-950 whitespace-nowrap shrink-0"
          >
            CareerOS
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#how-it-works"
              className="hover:text-indigo-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#streams"
              className="hover:text-indigo-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Class 10 Streams
            </a>
            <a
              href="#nova-mentor"
              className="hover:text-indigo-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Meet Nova
            </a>
            <a
              href="#for-parents"
              className="hover:text-indigo-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              For Parents
            </a>
          </nav>

          <div className="shrink-0">
            {student ? (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-700 hover:to-violet-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open My Future Map
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartJourney}
                className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-700 hover:to-violet-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start My Career Journey
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="bg-gradient-to-b from-[#F6F5FC] via-[#F9F8FD] to-white">
        <div className="mx-auto max-w-7xl px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-indigo-700">
                Built for Class 10 Students · CBSE · ICSE · State Boards · IB
              </p>

              <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-indigo-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] text-balance">
                Your Future Doesn&apos;t Have to Be a Guess.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Discover your strengths, explore possibilities, and build a future that feels right for you.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={student ? onOpenDashboard : onStartJourney}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm hover:from-indigo-700 hover:via-violet-700 hover:to-blue-700 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{student ? 'Continue to My Future Map' : 'Start My Career Journey'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-6 text-xs text-slate-500 max-w-lg leading-relaxed">
                CareerOS provides indicative AI-powered guidance to help you explore streams and skills thoughtfully—never rigid labels or guaranteed outcomes.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-indigo-950/10 bg-[#EEEAF9]">
                <img
                  src="/src/assets/images/hero_careeros_future_1796227759197.jpg"
                  alt="Indian student planning Class 11 stream and career roadmap at a sunlit minimalist desk"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column summary strip */}
          <div className="mt-12 grid grid-cols-1 gap-4 border-t border-indigo-950/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-indigo-950/10 bg-white p-5">
              <p className="font-mono-tabular text-xs font-semibold text-indigo-600">01. Self-Discovery</p>
              <h2 className="mt-1.5 font-display text-base font-bold text-indigo-950">10-Question Assessment</h2>
              <p className="mt-1 text-sm text-slate-600">
                Reflect on your favourite subjects, math comfort, learning style, and life priorities.
              </p>
            </div>
            <div className="rounded-xl border border-indigo-950/10 bg-white p-5">
              <p className="font-mono-tabular text-xs font-semibold text-indigo-600">02. AI Direction Engine</p>
              <h2 className="mt-1.5 font-display text-base font-bold text-indigo-950">3 Tailored Career Matches</h2>
              <p className="mt-1 text-sm text-slate-600">
                Explore recommended streams (MPC, BiPC, MEC, CEC, HEC), degrees, and honest challenges.
              </p>
            </div>
            <div className="rounded-xl border border-indigo-950/10 bg-white p-5">
              <p className="font-mono-tabular text-xs font-semibold text-indigo-600">03. Actionable Plan</p>
              <h2 className="mt-1.5 font-display text-base font-bold text-indigo-950">4-Stage Learning Roadmap</h2>
              <p className="mt-1 text-sm text-slate-600">
                Step from your first 30 days into mini-projects, portfolios, and entrance exam readiness.
              </p>
            </div>
            <div className="rounded-xl border border-indigo-950/10 bg-white p-5">
              <p className="font-mono-tabular text-xs font-semibold text-indigo-600">04. Continuous Support</p>
              <h2 className="mt-1.5 font-display text-base font-bold text-indigo-950">24/7 Nova AI Mentor</h2>
              <p className="mt-1 text-sm text-slate-600">
                Ask tough questions anytime, get weekly plans, and generate a Parent Connect summary.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works + Student Journey Visual */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-indigo-950/10 bg-[#F6F5FC]">
              <img
                src="/src/assets/images/student_journey_showcase_1796227760081.jpg"
                alt="Class 10 students comparing career roadmaps and Class 11 stream choices together"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-indigo-600">From Confusion to Clarity</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-indigo-950 sm:text-4xl text-balance">
              Everything you need to decide what comes after Class 10.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              After Class 10 board exams, most students are pressured to pick a stream in a single week. CareerOS slows the rush down—helping you see how your real interests connect to streams, degrees, and everyday careers in India.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEEAF9] text-indigo-700">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-indigo-950">My Future Map</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Compare two careers side by side, see skills you already have, and spot gaps early.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEEAF9] text-indigo-700">
                  <Route className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-indigo-950">What If? Simulator</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Test switching from Software to Design or Medicine to Biotech before committing.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEEAF9] text-indigo-700">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-indigo-950">Myth Buster &amp; Reality Check</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Cut through common myths about marks, math, and streams with grounded facts.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEEAF9] text-indigo-700">
                  <MessageSquare className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-indigo-950">Weekly Action Planner</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    3 learning objectives, 2 activities, 1 exploration task, and 1 self-check every week.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Class 10 Streams & Nova Mentor Preview */}
      <section id="streams" className="border-y border-indigo-950/10 bg-[#F6F5FC] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-indigo-600">Beyond Stream Stereotypes</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-indigo-950 text-balance">
              Understand every Indian post-Class 10 pathway clearly.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: 'MPC (PCM)',
                focus: 'Maths · Physics · Chemistry',
                paths: 'Engineering, Product Design (UCEED), Architecture, Data Science, Aviation, Quantitative Finance.',
              },
              {
                name: 'BiPC (PCB)',
                focus: 'Biology · Physics · Chemistry',
                paths: 'Medicine (MBBS/BDS), Biotechnology, Genetics, Pharmacy, Nutrition, Clinical Psychology.',
              },
              {
                name: 'MEC & CEC',
                focus: 'Maths/Civics · Economics · Commerce',
                paths: 'Chartered Accountancy, FinTech, IIM IPMAT Management, Economics, Corporate Law, Marketing.',
              },
              {
                name: 'HEC & Interdisciplinary',
                focus: 'Humanities · Psychology · Design',
                paths: 'Law (CLAT), UI/UX Design (NID), Public Policy, Media, Behavioural Research, Civil Services.',
              },
            ].map((stream) => (
              <div key={stream.name} className="rounded-xl border border-indigo-950/10 bg-white p-6">
                <h3 className="font-display text-lg font-bold text-indigo-950">{stream.name}</h3>
                <p className="mt-1 text-xs font-medium text-indigo-700">{stream.focus}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{stream.paths}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Nova & Parent Connect */}
      <section id="nova-mentor" className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-indigo-950/10 bg-white p-8">
            <div className="flex items-center gap-4">
              <img
                src="/src/assets/images/mentor_nova_avatar_1796227759706.jpg"
                alt="Nova AI Career Mentor emblem"
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-xl border border-indigo-950/10 object-cover"
              />
              <div>
                <p className="text-xs font-semibold text-indigo-600">24/7 AI Career Mentor</p>
                <h2 className="font-display text-2xl font-bold text-indigo-950">Meet Nova</h2>
              </div>
            </div>

            <div className="mt-6 space-y-4 rounded-xl bg-[#F6F5FC] p-5 border border-indigo-950/10">
              <div>
                <p className="text-xs font-semibold text-slate-500">Student</p>
                <p className="mt-1 text-sm font-medium text-indigo-950">
                  &ldquo;I am interested in computers, but I am not good at mathematics.&rdquo;
                </p>
              </div>
              <div className="border-t border-indigo-950/10 pt-4">
                <p className="text-xs font-semibold text-indigo-700">Nova</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  &ldquo;That&apos;s completely okay! Let&apos;s explore technology careers that match your strengths—like UI/UX Design, Front-End Web Development, or Product Management—and build the exact math concepts you need gradually.&rdquo;
                </p>
              </div>
            </div>
          </div>

          <div id="for-parents" className="rounded-2xl border border-indigo-950/10 bg-gradient-to-br from-indigo-950 to-indigo-900 p-8 text-white flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-indigo-200">Parent Connect</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white text-balance">
                Bring clarity to the family conversation.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-indigo-100/90">
                Choosing a stream after Class 10 is often a family decision. CareerOS generates a calm, easy-to-read Parent Connect Report summarizing your natural strengths, why a stream fits you, realistic college timelines, and conversation prompts to discuss together.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-indigo-200">Ready in 5 minutes</p>
                <p className="text-sm font-semibold text-white">Discover. Decide. Develop.</p>
              </div>
              <button
                type="button"
                onClick={student ? onOpenDashboard : onStartJourney}
                className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-indigo-950 hover:bg-indigo-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {student ? 'Go to Dashboard' : 'Start My Career Journey'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-indigo-950/10 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center">
          <div>
            <span className="font-display text-base font-bold text-indigo-950">CareerOS</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
            <span className="text-sm text-slate-500">Discover. Decide. Develop.</span>
          </div>
          <p className="text-xs text-slate-500">
            Indicative AI career exploration for Class 10 students. Always pair digital guidance with school counsellors and family discussions.
          </p>
        </div>
      </footer>
    </div>
  );
}

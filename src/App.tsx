import { useEffect, useState } from 'react';
import {
  CalendarCheck2,
  Compass,
  LayoutDashboard,
  Loader2,
  Map,
  Menu,
  MessageSquare,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { CareerExplorerView } from './components/CareerExplorerView.tsx';
import { DiscoverCareersView } from './components/DiscoverCareersView.tsx';
import { FutureMapDashboard } from './components/FutureMapDashboard.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { NovaMentorView } from './components/NovaMentorView.tsx';
import { OnboardingFlow } from './components/OnboardingFlow.tsx';
import { ProfileView } from './components/ProfileView.tsx';
import { RoadmapView } from './components/RoadmapView.tsx';
import { WeeklyPlannerView } from './components/WeeklyPlannerView.tsx';
import { api } from './lib/api.ts';
import type { AppRoute, StudentAccount } from './types.ts';

const NAV_ITEMS: Array<{
  id: AppRoute;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover Careers', icon: Compass },
  { id: 'roadmap', label: 'My Roadmap', icon: Map },
  { id: 'planner', label: 'Weekly Planner', icon: CalendarCheck2 },
  { id: 'nova', label: 'Ask Nova AI', icon: MessageSquare },
  { id: 'explorer', label: 'Career Explorer', icon: Sparkles },
  { id: 'profile', label: 'My Profile', icon: User },
];

export default function App() {
  const [student, setStudent] = useState<StudentAccount | null>(null);
  const [route, setRoute] = useState<AppRoute>('landing');
  const [booting, setBooting] = useState(true);
  const [startingJourney, setStartingJourney] = useState(false);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .me()
      .then((res) => {
        if (!active) return;
        setStudent(res.student);
      })
      .catch(() => {
        // Session starts automatically when user clicks Start My Career Journey
      })
      .finally(() => {
        if (active) setBooting(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleStartJourney() {
    if (student) {
      if (!student.onboardingAnswers || student.recommendations.length === 0) {
        setRoute('onboarding');
      } else {
        setRoute('dashboard');
      }
      return;
    }
    setStartingJourney(true);
    try {
      const res = await api.startGuest();
      setStudent(res.student);
      setRoute('onboarding');
    } finally {
      setStartingJourney(false);
    }
  }

  function handleOnboardingComplete(updatedStudent: StudentAccount) {
    setStudent(updatedStudent);
    setRoute('discover');
  }

  async function handleSelectCareer(careerId: string) {
    setSelectingId(careerId);
    try {
      const res = await api.selectCareer(careerId);
      setStudent(res.student);
    } finally {
      setSelectingId(null);
    }
  }

  async function handleResetProfile() {
    await api.logout();
    const res = await api.startGuest();
    setStudent(res.student);
    setRoute('onboarding');
  }

  if (booting || startingJourney) {
    return (
      <div className="min-h-screen bg-[#F6F5FC] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-indigo-950">
            {startingJourney ? 'Preparing your CareerOS workspace...' : 'Loading CareerOS...'}
          </p>
        </div>
      </div>
    );
  }

  if (route === 'landing' || !student) {
    return (
      <LandingPage
        student={student}
        onStartJourney={handleStartJourney}
        onOpenDashboard={() => {
          if (student && (!student.onboardingAnswers || student.recommendations.length === 0)) {
            setRoute('onboarding');
          } else {
            setRoute('dashboard');
          }
        }}
      />
    );
  }

  if (route === 'onboarding') {
    return (
      <OnboardingFlow
        student={student}
        onComplete={handleOnboardingComplete}
        onCancel={student.recommendations.length > 0 ? () => setRoute('dashboard') : undefined}
      />
    );
  }

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === route)?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F6F5FC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-indigo-950/10 bg-white">
        <div className="flex h-16 items-center justify-between border-b border-indigo-950/10 px-6">
          <button
            type="button"
            onClick={() => setRoute('landing')}
            className="font-display text-xl font-bold tracking-tight text-indigo-950 cursor-pointer"
          >
            CareerOS
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary Workspace Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoute(item.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#EEEAF9] text-indigo-950'
                    : 'text-slate-600 hover:bg-[#F6F5FC] hover:text-indigo-950'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-indigo-600' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-indigo-950/10 p-4">
          <button
            type="button"
            onClick={() => setRoute('profile')}
            className="w-full flex items-center gap-3 rounded-xl p-2 text-left hover:bg-[#F6F5FC] transition-colors cursor-pointer"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 font-display text-xs font-bold text-white">
              {student.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-indigo-950">{student.name}</p>
              <p className="truncate text-xs text-slate-500">{student.board} · {student.city}</p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-indigo-950/30 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[80vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-indigo-950/10 px-5">
              <span className="font-display text-lg font-bold text-indigo-950">CareerOS</span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 px-3 py-4">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRoute(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EEEAF9] text-indigo-950'
                        : 'text-slate-600 hover:bg-[#F6F5FC] hover:text-indigo-950'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-indigo-950/10 bg-white/95 px-4 sm:px-8 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline">CareerOS</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-indigo-950 truncate">{currentNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {route !== 'nova' && (
              <button
                type="button"
                onClick={() => setRoute('nova')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEEAF9] px-3 py-1.5 text-xs font-semibold text-indigo-950 hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                <span>Ask Nova</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">
            {route === 'dashboard' && (
              <FutureMapDashboard
                student={student}
                onNavigate={setRoute}
                onSelectCareer={handleSelectCareer}
                selectingId={selectingId}
              />
            )}

            {route === 'discover' && (
              <DiscoverCareersView
                student={student}
                onSelectCareer={handleSelectCareer}
                selectingId={selectingId}
                onRetakeAssessment={() => setRoute('onboarding')}
                onNavigate={setRoute}
              />
            )}

            {route === 'roadmap' && (
              <RoadmapView
                student={student}
                onStudentUpdate={setStudent}
                onNavigate={setRoute}
              />
            )}

            {route === 'planner' && (
              <WeeklyPlannerView
                student={student}
                onStudentUpdate={setStudent}
                onNavigate={setRoute}
              />
            )}

            {route === 'nova' && (
              <NovaMentorView student={student} onStudentUpdate={setStudent} />
            )}

            {route === 'explorer' && (
              <CareerExplorerView student={student} onStudentUpdate={setStudent} />
            )}

            {route === 'profile' && (
              <ProfileView
                student={student}
                onStudentUpdate={setStudent}
                onRetakeAssessment={() => setRoute('onboarding')}
                onResetProfile={handleResetProfile}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

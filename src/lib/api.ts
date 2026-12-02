import type {
  CareerMythItem,
  CareerRecommendation,
  CareerRoadmap,
  EducationBoard,
  OnboardingAnswers,
  ParentConnectReport,
  StudentAccount,
  WeeklyPlan,
  WhatIfSimulation,
} from '../types.ts';

let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'CareerOS',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (memoryToken) {
    headers['Authorization'] = `Bearer ${memoryToken}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${response.status})`);
  }
  return data as T;
}

export const api = {
  async me(): Promise<{ student: StudentAccount }> {
    return apiRequest('/api/auth/me');
  },

  async startGuest(): Promise<{ student: StudentAccount; token: string }> {
    const res = await apiRequest<{ student: StudentAccount; token: string }>('/api/auth/guest', {
      method: 'POST',
    });
    setAuthToken(res.token);
    return res;
  },

  async register(payload: {
    name: string;
    email: string;
    password: string;
    board: EducationBoard;
    city: string;
    class10Status: string;
  }): Promise<{ student: StudentAccount; token: string }> {
    const res = await apiRequest<{ student: StudentAccount; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    return res;
  },

  async login(payload: { email: string; password: string }): Promise<{ student: StudentAccount; token: string }> {
    const res = await apiRequest<{ student: StudentAccount; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    return res;
  },

  async logout(): Promise<void> {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    setAuthToken(null);
  },

  async updateProfile(payload: {
    name: string;
    board: EducationBoard;
    city: string;
    class10Status: string;
  }): Promise<{ student: StudentAccount }> {
    return apiRequest('/api/student/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async saveOnboarding(answers: OnboardingAnswers): Promise<{ student: StudentAccount }> {
    return apiRequest('/api/student/onboarding', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },

  async discoverCareers(answers?: OnboardingAnswers): Promise<{
    student: StudentAccount;
    recommendations: CareerRecommendation[];
  }> {
    return apiRequest('/api/ai/discover-careers', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },

  async selectCareer(careerId: string): Promise<{ student: StudentAccount }> {
    return apiRequest('/api/student/select-career', {
      method: 'POST',
      body: JSON.stringify({ careerId }),
    });
  },

  async regenerateRoadmap(careerId: string): Promise<{ student: StudentAccount; roadmap: CareerRoadmap }> {
    return apiRequest('/api/ai/generate-roadmap', {
      method: 'POST',
      body: JSON.stringify({ careerId }),
    });
  },

  async toggleRoadmapTask(
    careerId: string,
    stageKey: 'stage1Foundation' | 'stage2Exploration' | 'stage3SkillDevelopment' | 'stage4FuturePreparation',
    taskId: string
  ): Promise<{ student: StudentAccount }> {
    return apiRequest('/api/student/roadmap/task', {
      method: 'PATCH',
      body: JSON.stringify({ careerId, stageKey, taskId }),
    });
  },

  async generateWeeklyPlan(nextWeek = false): Promise<{ student: StudentAccount; weeklyPlan: WeeklyPlan }> {
    return apiRequest('/api/ai/weekly-plan', {
      method: 'POST',
      body: JSON.stringify({ nextWeek }),
    });
  },

  async toggleWeeklyEntry(kind: 'item' | 'day', targetId: string): Promise<{ student: StudentAccount }> {
    return apiRequest('/api/student/weekly-plan/toggle', {
      method: 'PATCH',
      body: JSON.stringify({ kind, targetId }),
    });
  },

  async sendNovaMessage(message: string): Promise<{ student: StudentAccount; reply: string }> {
    return apiRequest('/api/ai/nova-chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },

  async clearNovaChat(): Promise<{ student: StudentAccount }> {
    return apiRequest('/api/ai/nova-chat', {
      method: 'DELETE',
    });
  },

  async runWhatIf(fromCareer: string, toCareer: string): Promise<{ simulation: WhatIfSimulation }> {
    return apiRequest('/api/ai/what-if', {
      method: 'POST',
      body: JSON.stringify({ fromCareer, toCareer }),
    });
  },

  async generateParentReport(): Promise<{ student: StudentAccount; report: ParentConnectReport }> {
    return apiRequest('/api/ai/parent-report', {
      method: 'POST',
    });
  },

  async bustMyth(query: string): Promise<{ mythItem: CareerMythItem }> {
    return apiRequest('/api/ai/myth-buster', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });
  },
};

// @vitest-environment node
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockOnboardingAnswers, mockRecommendations, mockRoadmap, mockWeeklyPlan } from './fixtures.ts';

describe('Student Store & API Client', () => {
  let tmpDir = '';

  beforeAll(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'careeros-store-test-'));
  });

  afterAll(async () => {
    vi.restoreAllMocks();
    if (tmpDir) {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  beforeEach(() => {
    vi.resetModules();
    vi.spyOn(process, 'cwd').mockReturnValue(tmpDir);
  });

  it('persists guest student onboarding, recommendations, career selection, roadmap tasks, and weekly checks', async () => {
    const store = await import('../server/store.ts');

    const guest = await store.createGuestStudent();
    expect(guest.id).toBeTruthy();
    expect(guest.name).toBe('Student');
    expect('passwordHash' in guest).toBe(false);

    const token = store.createSessionToken(guest.id);
    expect(store.verifySessionToken(token)).toBe(guest.id);
    expect(store.verifySessionToken(`${token}tampered`)).toBeNull();

    const withOnboarding = await store.saveOnboardingAnswers(guest.id, mockOnboardingAnswers);
    expect(withOnboarding.onboardingAnswers?.primaryAffinity).toBe('Technology');

    const withRecs = await store.saveRecommendations(guest.id, mockRecommendations);
    expect(withRecs.recommendations).toHaveLength(3);
    expect(withRecs.selectedCareerId).toBe(mockRecommendations[0].id);

    const switched = await store.setSelectedCareer(guest.id, mockRecommendations[1].id);
    expect(switched.selectedCareerId).toBe(mockRecommendations[1].id);

    await store.saveRoadmap(guest.id, mockRoadmap);
    const toggledTaskRes = await store.toggleRoadmapTask(
      guest.id,
      mockRoadmap.careerId,
      'stage1Foundation',
      's1-t2'
    );
    const toggledTask = toggledTaskRes.roadmaps[mockRoadmap.careerId].stage1Foundation.tasks.find(
      (t) => t.id === 's1-t2'
    );
    expect(toggledTask?.completed).toBe(true);

    await store.saveWeeklyPlan(guest.id, mockWeeklyPlan);
    const toggledDayRes = await store.toggleWeeklyPlanEntry(guest.id, 'day', 'Tue');
    const tue = toggledDayRes.weeklyPlan?.dailyChecks.find((d) => d.day === 'Tue');
    expect(tue?.completed).toBe(true);

    const fetched = await store.getStudentById(guest.id);
    expect(fetched?.roadmaps[mockRoadmap.careerId]).toBeDefined();
  });

  it('handles duplicate email registration and invalid ID errors safely', async () => {
    const store = await import('../server/store.ts');

    const student = await store.registerStudent({
      name: 'Riya Verma',
      email: 'Riya@Example.com',
      password: 'password123',
      board: 'CBSE',
      city: 'Pune',
      class10Status: 'Completed Class 10',
    });
    expect(student.email).toBe('riya@example.com');
    expect('passwordHash' in student).toBe(false);

    await expect(
      store.registerStudent({
        name: 'Riya 2',
        email: 'riya@example.com',
        password: 'password123',
        board: 'ICSE',
        city: 'Pune',
        class10Status: 'Completed Class 10',
      })
    ).rejects.toThrow('EMAIL_EXISTS');

    const authed = await store.authenticateStudent('riya@example.com', 'password123');
    expect(authed?.id).toBe(student.id);
    expect(await store.authenticateStudent('riya@example.com', 'wrongpass')).toBeNull();

    await expect(store.setSelectedCareer(student.id, 'non-existent-id')).rejects.toThrow(
      'CAREER_NOT_FOUND'
    );
    await expect(
      store.toggleRoadmapTask(student.id, 'missing-roadmap', 'stage1Foundation', 't1')
    ).rejects.toThrow('ROADMAP_NOT_FOUND');
  });

  it('attaches Bearer token on API calls, clears it on logout, and surfaces API errors', async () => {
    const { api, setAuthToken } = await import('../lib/api.ts');
    setAuthToken(null);

    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    // Guest start sets Bearer token
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ student: { id: 'g1', name: 'Student' }, token: 'signed-tok-123' }),
    });
    await api.startGuest();

    // Next call includes Authorization header
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ student: { id: 'g1', name: 'Student' } }),
    });
    await api.me();

    const [, secondCallOpts] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect((secondCallOpts.headers as Record<string, string>)['Authorization']).toBe(
      'Bearer signed-tok-123'
    );
    expect((secondCallOpts.headers as Record<string, string>)['X-Requested-With']).toBe('CareerOS');

    // Error response propagation
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 429,
      json: async () => ({ error: 'AI capacity is temporarily busy.' }),
    });
    await expect(api.discoverCareers(mockOnboardingAnswers)).rejects.toThrow(
      'AI capacity is temporarily busy.'
    );

    // Logout clears token
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ok: true }),
    });
    await api.logout();

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => {
        throw new Error('not json');
      },
    });
    await expect(api.me()).rejects.toThrow('Request failed (401)');
  });
});

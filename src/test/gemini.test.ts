// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMockStudent, mockOnboardingAnswers, mockRecommendations } from './fixtures.ts';

const mockGenerateContent = vi.fn();
const mockSendMessage = vi.fn();
const mockChatsCreate = vi.fn(() => ({
  sendMessage: mockSendMessage,
}));

vi.mock('@google/genai', () => {
  class MockGoogleGenAI {
    models = {
      generateContent: mockGenerateContent,
    };
    chats = {
      create: mockChatsCreate,
    };
    constructor(public config: unknown) {}
  }

  return {
    GoogleGenAI: MockGoogleGenAI,
    ThinkingLevel: {
      LOW: 'LOW',
      MEDIUM: 'MEDIUM',
      HIGH: 'HIGH',
    },
    Type: {
      ARRAY: 'ARRAY',
      OBJECT: 'OBJECT',
      STRING: 'STRING',
      INTEGER: 'INTEGER',
    },
  };
});

import {
  bustCareerMythWithAi,
  chatWithNova,
  generateCareerRecommendations,
  generateParentConnectReport,
  generatePersonalizedRoadmap,
  generateWeeklyActionPlan,
} from '../server/gemini.ts';

describe('Gemini AI Service (Mocked SDK)', () => {
  const originalKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.GEMINI_API_KEY = 'test-only-placeholder-key';
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalKey;
    }
  });

  it('throws a clear configuration error when GEMINI_API_KEY is missing', async () => {
    delete process.env.GEMINI_API_KEY;
    const student = createMockStudent();

    await expect(generateCareerRecommendations(student, mockOnboardingAnswers)).rejects.toThrow(
      'GEMINI_API_KEY is not configured on the server'
    );
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });

  it('generates and normalizes exactly 3 career recommendations and strips JSON code fences', async () => {
    const fourCareers = [
      {
        ...mockRecommendations[0],
        id: 'UI UX Designer!',
        compatibilityScore: 120,
        importantSkills: [{ name: 'Sketching', status: 'unknown', priority: 'Other' }],
        radarMetrics: { analytical: 5, creative: 140, people: 80, technical: 70, business: 60 },
      },
      { ...mockRecommendations[1], compatibilityScore: 20 },
      { ...mockRecommendations[2], compatibilityScore: 84 },
      { ...mockRecommendations[2], id: 'extra-fourth', title: 'Should Be Sliced' },
    ];

    mockGenerateContent.mockResolvedValue({
      text: `\`\`\`json\n${JSON.stringify(fourCareers)}\n\`\`\``,
    });

    const student = createMockStudent({ recommendations: [] });
    const result = await generateCareerRecommendations(student, mockOnboardingAnswers);

    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gemini-4-hydrogen',
      })
    );
    expect(result).toHaveLength(3);
    expect(result[0].id).toBe('ui-ux-designer--1');
    expect(result[0].compatibilityScore).toBe(96); // Clamped max 96
    expect(result[1].compatibilityScore).toBe(65); // Clamped min 65
    expect(result[0].importantSkills[0]).toEqual({
      name: 'Sketching',
      status: 'develop',
      priority: 'Helpful',
    });
    expect(result[0].radarMetrics.analytical).toBe(20); // Clamped min 20
    expect(result[0].radarMetrics.creative).toBe(100); // Clamped max 100
  });

  it('throws when Gemini returns an empty response for career discovery', async () => {
    mockGenerateContent.mockResolvedValue({ text: undefined });
    const student = createMockStudent();

    await expect(generateCareerRecommendations(student, mockOnboardingAnswers)).rejects.toThrow(
      'Empty response from Gemini while generating career recommendations.'
    );
  });

  it('generates a 4-stage personalized roadmap with unique task IDs initialized as incomplete', async () => {
    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify({
        stage1Foundation: {
          summary: 'First 30 days',
          skillsToLearn: ['Python basics'],
          beginnerCourses: [{ title: 'Intro CS', platform: 'NPTEL', focus: 'Logic' }],
          freeResources: [{ title: 'NCERT CS', type: 'Textbook', description: 'Basics' }],
          weeklyGoals: ['Complete 2 exercises'],
          tasks: [{ id: 'raw-1', title: 'Install Python', category: 'Setup', estimatedTime: '30m' }],
        },
        stage2Exploration: {
          summary: 'Months 2-3',
          miniProjects: ['Quiz CLI'],
          practicalExercises: ['Loops'],
          subjectPreparation: ['Class 11 Math'],
          tasks: [{ id: 'raw-2', title: 'Build quiz app', category: 'Project', estimatedTime: '2h' }],
        },
        stage3SkillDevelopment: {
          summary: 'Months 4-6',
          advancedLearning: ['APIs'],
          portfolioActivities: ['GitHub repo'],
          competitionsAndCerts: ['ZIO'],
          tasks: [{ id: 'raw-3', title: 'Publish repo', category: 'Portfolio', estimatedTime: '2h' }],
        },
        stage4FuturePreparation: {
          summary: 'Exam prep',
          higherEducationOptions: ['B.Tech CSE'],
          entranceExams: ['JEE Main'],
          collegeSelectionGuidance: ['Compare NITs'],
          internshipAndCareerPrep: ['Mock interviews'],
          tasks: [{ id: 'raw-4', title: 'Solve mock test', category: 'Exam', estimatedTime: '3h' }],
        },
      }),
    });

    const student = createMockStudent();
    const roadmap = await generatePersonalizedRoadmap(
      student,
      mockOnboardingAnswers,
      mockRecommendations[1]
    );

    expect(roadmap.careerId).toBe(mockRecommendations[1].id);
    expect(roadmap.careerTitle).toBe('Full-Stack Software Engineer');
    expect(roadmap.stage1Foundation.tasks[0].completed).toBe(false);
    expect(roadmap.stage1Foundation.tasks[0].id).toMatch(/^s1-1-/);
    expect(roadmap.stage2Exploration.tasks[0].id).toMatch(/^s2-1-/);
    expect(roadmap.stage3SkillDevelopment.tasks[0].id).toMatch(/^s3-1-/);
    expect(roadmap.stage4FuturePreparation.tasks[0].id).toMatch(/^s4-1-/);
  });

  it('normalizes weekly action plan item types and enforces all 7 days Mon-Sun', async () => {
    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify({
        focusTheme: 'Design Foundations',
        novaNote: 'Keep practicing daily!',
        items: [
          { id: '1', type: 'unknown', title: 'Obj 1', description: 'd', estimatedMinutes: 20 },
          { id: '2', type: 'objective', title: 'Obj 2', description: 'd', estimatedMinutes: 20 },
          { id: '3', type: 'unknown', title: 'Obj 3', description: 'd', estimatedMinutes: 20 },
          { id: '4', type: 'unknown', title: 'Act 1', description: 'd', estimatedMinutes: 30 },
          { id: '5', type: 'activity', title: 'Act 2', description: 'd', estimatedMinutes: 30 },
          { id: '6', type: 'unknown', title: 'Exp 1', description: 'd', estimatedMinutes: 25 },
          { id: '7', type: 'unknown', title: 'Self 1', description: 'd', estimatedMinutes: 15 },
        ],
        dailyChecks: [{ day: 'Mon', focusPrompt: 'Start day 1' }],
      }),
    });

    const student = createMockStudent();
    const plan = await generateWeeklyActionPlan(
      student,
      mockOnboardingAnswers,
      mockRecommendations[0],
      undefined,
      2
    );

    expect(plan.weekNumber).toBe(2);
    expect(plan.weekLabel).toBe('Week 2');
    expect(plan.items.map((i) => i.type)).toEqual([
      'objective',
      'objective',
      'objective',
      'activity',
      'activity',
      'exploration',
      'assessment',
    ]);
    expect(plan.dailyChecks).toHaveLength(7);
    expect(plan.dailyChecks.map((d) => d.day)).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
    ]);
  });

  it('passes student context to Nova chat and returns fallback message if text is empty', async () => {
    mockSendMessage.mockResolvedValueOnce({ text: 'Here is a step-by-step plan for you.' });
    const student = createMockStudent({
      chatHistory: [
        { id: '1', role: 'user', content: 'Hi Nova', timestamp: '2026-12-01T10:00:00.000Z' },
      ],
    });

    const reply = await chatWithNova(student, 'I like tech but struggle with math');
    expect(reply).toBe('Here is a step-by-step plan for you.');
    expect(mockChatsCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gemini-4-hydrogen',
        config: expect.objectContaining({
          systemInstruction: expect.stringContaining('Currently Selected Career: UI/UX & Product Designer'),
        }),
      })
    );

    mockSendMessage.mockResolvedValueOnce({ text: '   ' });
    const fallbackReply = await chatWithNova(student, 'Hello?');
    expect(fallbackReply).toContain('I am here to help you explore your options');
  });

  it('validates Parent Connect prerequisite and normalizes Myth Buster categories', async () => {
    const studentWithoutOnboarding = createMockStudent({ onboardingAnswers: null });
    await expect(generateParentConnectReport(studentWithoutOnboarding)).rejects.toThrow(
      'Please complete the 10-question assessment'
    );

    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify({
        category: 'Unknown Category',
        myth: 'Only toppers can code',
        reality: 'Consistent practice matters most.',
        examplePath: 'Any stream -> BCA',
      }),
    });

    const mythItem = await bustCareerMythWithAi('Only toppers can code');
    expect(mythItem.category).toBe('Science & Tech');
  });
});

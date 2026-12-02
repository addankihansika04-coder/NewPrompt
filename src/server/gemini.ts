import crypto from 'node:crypto';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  CareerMythItem,
  CareerRecommendation,
  CareerRoadmap,
  ChatMessage,
  OnboardingAnswers,
  ParentConnectReport,
  StudentAccount,
  WeeklyPlan,
  WhatIfSimulation,
} from '../types.ts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function summarizeStudentContext(student: StudentAccount, answers: OnboardingAnswers): string {
  return `
Student Name: ${student.name}
Board: ${student.board}
Location: ${student.city}
Stage: ${student.class10Status}

10-Question Discovery Responses:
1. Favourite School Subjects: ${answers.favouriteSubjects.join(', ') || 'Not specified'}
2. Enjoyed Activities: ${answers.enjoyedActivities.join(', ') || 'Not specified'}
3. Natural Strengths: ${answers.naturalStrengths.join(', ') || 'Not specified'}
4. Core Domain Affinities: Primary = ${answers.primaryAffinity || 'Not specified'}, Secondary = ${answers.secondaryAffinity || 'None'}
5. Preferred Learning Style: ${answers.learningStyle || 'Not specified'}
6. Analytical Comfort (1-10): ${answers.analyticalComfort}, Math Comfort (1-10): ${answers.mathComfort}, Problem-Solving Approach: ${answers.problemSolvingApproach || 'Not specified'}
7. Indoor vs Outdoor Preference (1=Indoor, 10=Outdoor): ${answers.environmentPreference}/10
8. Career Ambitions: ${answers.careerAmbitions.join(', ') || 'Not specified'} | Personal Note: ${answers.ambitionNote || 'None'}
9. Preferred Working Environment: ${answers.workingEnvironment || 'Not specified'}
10. Future Lifestyle & Financial Priority: ${answers.financialGoalPriority || 'Not specified'} | Work-Life Balance Priority: ${answers.workLifeBalanceScore}/10
`.trim();
}

function parseJsonSafe<T>(rawText: string | undefined, fallbackLabel: string): T {
  if (!rawText) {
    throw new Error(`Empty response from Gemini while generating ${fallbackLabel}.`);
  }
  const cleaned = rawText.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned) as T;
}

export async function generateCareerRecommendations(
  student: StudentAccount,
  answers: OnboardingAnswers
): Promise<CareerRecommendation[]> {
  const ai = getAiClient();
  const context = summarizeStudentContext(student, answers);

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Analyze this Class 10 Indian student's profile and recommend exactly 3 personalized, realistic career directions that fit their strengths, math/analytical comfort, learning style, and goals.\n\n${context}`,
    config: {
      systemInstruction:
        'You are CareerOS, a warm, realistic Indian academic and career counsellor guiding Class 10 students. Recommend 3 distinct career directions grounded in Indian education pathways (CBSE/ICSE/State/IB, Class 11-12 streams like MPC, BiPC, MEC, CEC, HEC/Humanities, and Indian entrance exams/degrees). Scores (compatibilityScore) must be realistic indicative AI-generated estimates between 72 and 95, explicitly framed in compatibilityExplanation as an indicative AI-generated estimate rather than a scientific psychometric score. Never guarantee career outcomes. Write clear, encouraging, beginner-friendly language.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            tagline: { type: Type.STRING },
            description: { type: Type.STRING },
            compatibilityScore: { type: Type.INTEGER },
            compatibilityExplanation: { type: Type.STRING },
            matchReasons: { type: Type.ARRAY, items: { type: Type.STRING } },
            requiredQualification: { type: Type.STRING },
            recommendedStream: { type: Type.STRING },
            streamReasoning: { type: Type.STRING },
            importantSkills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  status: { type: Type.STRING },
                  priority: { type: Type.STRING },
                },
                required: ['name', 'status', 'priority'],
              },
            },
            careerOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
            challenges: { type: Type.ARRAY, items: { type: Type.STRING } },
            alternativeCareers: { type: Type.ARRAY, items: { type: Type.STRING } },
            educationPathway: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  details: { type: Type.STRING },
                },
                required: ['step', 'duration', 'details'],
              },
            },
            avgStudyDuration: { type: Type.STRING },
            entranceExams: { type: Type.ARRAY, items: { type: Type.STRING } },
            radarMetrics: {
              type: Type.OBJECT,
              properties: {
                analytical: { type: Type.INTEGER },
                creative: { type: Type.INTEGER },
                people: { type: Type.INTEGER },
                technical: { type: Type.INTEGER },
                business: { type: Type.INTEGER },
              },
              required: ['analytical', 'creative', 'people', 'technical', 'business'],
            },
          },
          required: [
            'id',
            'title',
            'tagline',
            'description',
            'compatibilityScore',
            'compatibilityExplanation',
            'matchReasons',
            'requiredQualification',
            'recommendedStream',
            'streamReasoning',
            'importantSkills',
            'careerOpportunities',
            'challenges',
            'alternativeCareers',
            'educationPathway',
            'avgStudyDuration',
            'entranceExams',
            'radarMetrics',
          ],
        },
      },
    },
  });

  const rawList = parseJsonSafe<CareerRecommendation[]>(response.text, 'career recommendations');
  return rawList.slice(0, 3).map((item, idx) => ({
    ...item,
    id: item.id?.trim() ? `${item.id.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}-${idx + 1}` : `career-${idx + 1}`,
    compatibilityScore: Math.min(96, Math.max(65, Math.round(item.compatibilityScore || 80))),
    importantSkills: (item.importantSkills || []).map((s) => ({
      name: s.name,
      status: s.status === 'have' ? 'have' : 'develop',
      priority: s.priority === 'Core' ? 'Core' : 'Helpful',
    })),
    radarMetrics: {
      analytical: Math.min(100, Math.max(20, item.radarMetrics?.analytical ?? 70)),
      creative: Math.min(100, Math.max(20, item.radarMetrics?.creative ?? 70)),
      people: Math.min(100, Math.max(20, item.radarMetrics?.people ?? 70)),
      technical: Math.min(100, Math.max(20, item.radarMetrics?.technical ?? 70)),
      business: Math.min(100, Math.max(20, item.radarMetrics?.business ?? 70)),
    },
  }));
}

export async function generatePersonalizedRoadmap(
  student: StudentAccount,
  answers: OnboardingAnswers,
  career: CareerRecommendation
): Promise<CareerRoadmap> {
  const ai = getAiClient();
  const context = summarizeStudentContext(student, answers);

  const taskItemSchema = {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      title: { type: Type.STRING },
      category: { type: Type.STRING },
      estimatedTime: { type: Type.STRING },
    },
    required: ['id', 'title', 'category', 'estimatedTime'],
  };

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Create a personalized 4-stage learning roadmap for ${student.name} who just completed Class 10 (${student.board}) and selected the career "${career.title}" (Recommended Stream: ${career.recommendedStream}).\n\nStudent Profile:\n${context}\n\nCareer Details:\nQualification: ${career.requiredQualification}\nSkills to develop: ${career.importantSkills.filter((s) => s.status === 'develop').map((s) => s.name).join(', ')}`,
    config: {
      systemInstruction:
        'You are CareerOS, designing a clear, practical 4-stage roadmap for an Indian Class 10 student transitioning into Class 11-12 and beyond. Include genuine, beginner-friendly free Indian and global resources (like NCERT, Khan Academy, NPTEL, SWAYAM, freeCodeCamp, Coursera Audit, YouTube educational channels, Figma Community). Each stage must have 4 concrete actionable tasks.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          stage1Foundation: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              skillsToLearn: { type: Type.ARRAY, items: { type: Type.STRING } },
              beginnerCourses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    platform: { type: Type.STRING },
                    focus: { type: Type.STRING },
                  },
                  required: ['title', 'platform', 'focus'],
                },
              },
              freeResources: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    type: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ['title', 'type', 'description'],
                },
              },
              weeklyGoals: { type: Type.ARRAY, items: { type: Type.STRING } },
              tasks: { type: Type.ARRAY, items: taskItemSchema },
            },
            required: ['summary', 'skillsToLearn', 'beginnerCourses', 'freeResources', 'weeklyGoals', 'tasks'],
          },
          stage2Exploration: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              miniProjects: { type: Type.ARRAY, items: { type: Type.STRING } },
              practicalExercises: { type: Type.ARRAY, items: { type: Type.STRING } },
              subjectPreparation: { type: Type.ARRAY, items: { type: Type.STRING } },
              tasks: { type: Type.ARRAY, items: taskItemSchema },
            },
            required: ['summary', 'miniProjects', 'practicalExercises', 'subjectPreparation', 'tasks'],
          },
          stage3SkillDevelopment: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              advancedLearning: { type: Type.ARRAY, items: { type: Type.STRING } },
              portfolioActivities: { type: Type.ARRAY, items: { type: Type.STRING } },
              competitionsAndCerts: { type: Type.ARRAY, items: { type: Type.STRING } },
              tasks: { type: Type.ARRAY, items: taskItemSchema },
            },
            required: ['summary', 'advancedLearning', 'portfolioActivities', 'competitionsAndCerts', 'tasks'],
          },
          stage4FuturePreparation: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              higherEducationOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
              entranceExams: { type: Type.ARRAY, items: { type: Type.STRING } },
              collegeSelectionGuidance: { type: Type.ARRAY, items: { type: Type.STRING } },
              internshipAndCareerPrep: { type: Type.ARRAY, items: { type: Type.STRING } },
              tasks: { type: Type.ARRAY, items: taskItemSchema },
            },
            required: [
              'summary',
              'higherEducationOptions',
              'entranceExams',
              'collegeSelectionGuidance',
              'internshipAndCareerPrep',
              'tasks',
            ],
          },
        },
        required: [
          'stage1Foundation',
          'stage2Exploration',
          'stage3SkillDevelopment',
          'stage4FuturePreparation',
        ],
      },
    },
  });

  type RawRoadmap = Omit<CareerRoadmap, 'careerId' | 'careerTitle' | 'generatedAt'>;
  const parsed = parseJsonSafe<RawRoadmap>(response.text, 'personalized roadmap');

  const withCompleted = (tasks: Array<{ id: string; title: string; category: string; estimatedTime: string }>, prefix: string) =>
    (tasks || []).map((t, i) => ({
      ...t,
      id: `${prefix}-${i + 1}-${crypto.randomBytes(2).toString('hex')}`,
      completed: false,
    }));

  return {
    careerId: career.id,
    careerTitle: career.title,
    generatedAt: new Date().toISOString(),
    stage1Foundation: {
      ...parsed.stage1Foundation,
      tasks: withCompleted(parsed.stage1Foundation.tasks, 's1'),
    },
    stage2Exploration: {
      ...parsed.stage2Exploration,
      tasks: withCompleted(parsed.stage2Exploration.tasks, 's2'),
    },
    stage3SkillDevelopment: {
      ...parsed.stage3SkillDevelopment,
      tasks: withCompleted(parsed.stage3SkillDevelopment.tasks, 's3'),
    },
    stage4FuturePreparation: {
      ...parsed.stage4FuturePreparation,
      tasks: withCompleted(parsed.stage4FuturePreparation.tasks, 's4'),
    },
  };
}

export async function generateWeeklyActionPlan(
  student: StudentAccount,
  answers: OnboardingAnswers,
  career: CareerRecommendation,
  roadmap: CareerRoadmap | undefined,
  weekNumber: number
): Promise<WeeklyPlan> {
  const ai = getAiClient();
  const completedTasks = roadmap
    ? [
        ...roadmap.stage1Foundation.tasks,
        ...roadmap.stage2Exploration.tasks,
        ...roadmap.stage3SkillDevelopment.tasks,
        ...roadmap.stage4FuturePreparation.tasks,
      ].filter((t) => t.completed).length
    : 0;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Generate Week ${weekNumber} Action Plan for ${student.name} exploring "${career.title}" (${career.recommendedStream}). Learning style: ${answers.learningStyle}. Math comfort: ${answers.mathComfort}/10. Completed roadmap tasks so far: ${completedTasks}.`,
    config: {
      systemInstruction:
        'You are Nova, the AI Career Mentor for CareerOS. Generate a realistic, encouraging weekly action plan for a Class 10/11 student. You MUST output exactly 3 items with type="objective", 2 items with type="activity", 1 item with type="exploration", and 1 item with type="assessment" (7 items total), plus 7 dailyChecks for Mon through Sun with short 20-35 minute daily prompts.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          focusTheme: { type: Type.STRING },
          novaNote: { type: Type.STRING },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedMinutes: { type: Type.INTEGER },
              },
              required: ['id', 'type', 'title', 'description', 'estimatedMinutes'],
            },
          },
          dailyChecks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                focusPrompt: { type: Type.STRING },
              },
              required: ['day', 'focusPrompt'],
            },
          },
        },
        required: ['focusTheme', 'novaNote', 'items', 'dailyChecks'],
      },
    },
  });

  const parsed = parseJsonSafe<{
    focusTheme: string;
    novaNote: string;
    items: Array<{ id: string; type: string; title: string; description: string; estimatedMinutes: number }>;
    dailyChecks: Array<{ day: string; focusPrompt: string }>;
  }>(response.text, 'weekly action plan');

  const days: Array<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'> = [
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
    'Sun',
  ];

  const normalizeType = (rawType: string, idx: number): 'objective' | 'activity' | 'exploration' | 'assessment' => {
    if (rawType === 'objective' || rawType === 'activity' || rawType === 'exploration' || rawType === 'assessment') {
      return rawType;
    }
    if (idx < 3) return 'objective';
    if (idx < 5) return 'activity';
    if (idx === 5) return 'exploration';
    return 'assessment';
  };

  return {
    id: crypto.randomUUID(),
    weekNumber,
    weekLabel: `Week ${weekNumber}`,
    careerTitle: career.title,
    focusTheme: parsed.focusTheme,
    novaNote: parsed.novaNote,
    items: (parsed.items || []).slice(0, 7).map((item, idx) => ({
      id: `wk${weekNumber}-item-${idx + 1}`,
      type: normalizeType(item.type, idx),
      title: item.title,
      description: item.description,
      estimatedMinutes: item.estimatedMinutes || 35,
      completed: false,
    })),
    dailyChecks: days.map((day, idx) => ({
      day,
      focusPrompt: parsed.dailyChecks?.[idx]?.focusPrompt || `Spend 25 mins practicing ${career.title} basics`,
      completed: false,
    })),
    generatedAt: new Date().toISOString(),
  };
}

export async function chatWithNova(
  student: StudentAccount,
  userMessage: string
): Promise<string> {
  const ai = getAiClient();
  const answers = student.onboardingAnswers;
  const selectedCareer = student.recommendations.find((c) => c.id === student.selectedCareerId);
  const roadmap = selectedCareer ? student.roadmaps[selectedCareer.id] : undefined;

  const roadmapProgress = roadmap
    ? (() => {
        const all = [
          ...roadmap.stage1Foundation.tasks,
          ...roadmap.stage2Exploration.tasks,
          ...roadmap.stage3SkillDevelopment.tasks,
          ...roadmap.stage4FuturePreparation.tasks,
        ];
        const done = all.filter((t) => t.completed).length;
        return `${done}/${all.length} tasks completed`;
      })()
    : 'Not generated yet';

  const weeklyProgress = student.weeklyPlan
    ? `${student.weeklyPlan.items.filter((i) => i.completed).length}/${student.weeklyPlan.items.length} weekly tasks completed (${student.weeklyPlan.focusTheme})`
    : 'No weekly plan active yet';

  const systemInstruction = `
You are Nova, the warm, insightful, non-judgmental AI Career Mentor inside CareerOS for Indian students who have completed Class 10.

Student Context:
${answers ? summarizeStudentContext(student, answers) : `Student: ${student.name} (${student.board}, ${student.city}) — Assessment not completed yet.`}

Top Recommended Careers:
${
  student.recommendations.length > 0
    ? student.recommendations
        .map((c) => `- ${c.title} (${c.compatibilityScore}% indicative match, Stream: ${c.recommendedStream})`)
        .join('\n')
    : 'None generated yet.'
}

Currently Selected Career: ${selectedCareer ? `${selectedCareer.title} (${selectedCareer.recommendedStream})` : 'None selected yet'}
Roadmap Progress: ${roadmapProgress}
Weekly Planner Progress: ${weeklyProgress}

Guidance Principles:
1. Remember and naturally reference the student's onboarding answers, strengths, math comfort, and selected career.
2. Explain complex career, stream (MPC/BiPC/MEC/CEC/HEC), and Indian entrance exam concepts in simple, encouraging, jargon-free language.
3. If the student feels anxious, confused, or weak in a subject (like math), reassure them and offer realistic adjacent roles plus a gentle step-by-step skill-building plan.
4. Suggest concrete next actions (e.g., what to study this week, mini-projects, or adjusting focus based on their progress).
5. Never claim guaranteed admissions, jobs, or salaries; frame insights as guidance to explore thoughtfully.
6. Keep responses structured with concise paragraphs or short bullet points so a 15-16 year old can read them easily.
`.trim();

  const history = student.chatHistory.slice(-16).map((msg: ChatMessage) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  const chat = ai.chats.create({
    model: 'gemini-4-hydrogen',
    history,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const response = await chat.sendMessage({ message: userMessage });
  return response.text?.trim() || 'I am here to help you explore your options step by step. Could you share a bit more about what is on your mind?';
}

export async function simulateWhatIfSwitch(
  student: StudentAccount,
  fromCareer: string,
  toCareer: string
): Promise<WhatIfSimulation> {
  const ai = getAiClient();
  const context = student.onboardingAnswers
    ? summarizeStudentContext(student, student.onboardingAnswers)
    : `Student: ${student.name}, Board: ${student.board}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Simulate what happens if ${student.name} (after Class 10) switches their target career direction from "${fromCareer}" to "${toCareer}".\n\nStudent Context:\n${context}`,
    config: {
      systemInstruction:
        'You are CareerOS What-If Simulator. Provide an honest, practical Indian Class 11-12 & college transition comparison showing stream impacts, transferable skills kept, new skills required, entrance exam shifts, timeline changes, and a concrete 30-day bridge plan.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fromCareer: { type: Type.STRING },
          toCareer: { type: Type.STRING },
          streamImpact: { type: Type.STRING },
          recommendedStreamAfter10: { type: Type.STRING },
          transferableSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          newSkillsNeeded: { type: Type.ARRAY, items: { type: Type.STRING } },
          timelineChange: { type: Type.STRING },
          entranceExamShift: { type: Type.ARRAY, items: { type: Type.STRING } },
          bridgePlan30Days: { type: Type.ARRAY, items: { type: Type.STRING } },
          realityNote: { type: Type.STRING },
        },
        required: [
          'fromCareer',
          'toCareer',
          'streamImpact',
          'recommendedStreamAfter10',
          'transferableSkills',
          'newSkillsNeeded',
          'timelineChange',
          'entranceExamShift',
          'bridgePlan30Days',
          'realityNote',
        ],
      },
    },
  });

  return parseJsonSafe<WhatIfSimulation>(response.text, 'What-If simulation');
}

export async function generateParentConnectReport(student: StudentAccount): Promise<ParentConnectReport> {
  const ai = getAiClient();
  if (!student.onboardingAnswers) {
    throw new Error('Please complete the 10-question assessment before generating a Parent Connect report.');
  }
  const context = summarizeStudentContext(student, student.onboardingAnswers);
  const careersSummary = student.recommendations
    .map(
      (c) =>
        `${c.title} (Stream: ${c.recommendedStream}, Qualification: ${c.requiredQualification}, Indicative match: ${c.compatibilityScore}%)`
    )
    .join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Generate a Parent Connect report for ${student.name}'s parents to facilitate a calm, constructive family discussion after Class 10.\n\n${context}\n\nAI Career Directions Explored:\n${careersSummary || 'Pending career discovery'}`,
    config: {
      systemInstruction:
        'You are CareerOS Parent Connect. Write a respectful, reassuring, structured report addressed to Indian parents. Explain the student’s natural strengths, why the recommended Class 11-12 stream fits, realistic degree/career outlooks without hype or guarantees, practical ways parents can support without pressure, and healthy conversation starters.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          studentSummary: { type: Type.STRING },
          keyStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          interestHighlights: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendedStream: { type: Type.STRING },
          streamExplanationForParents: { type: Type.STRING },
          topCareerPaths: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                degreePath: { type: Type.STRING },
                realisticOutlook: { type: Type.STRING },
              },
              required: ['title', 'degreePath', 'realisticOutlook'],
            },
          },
          howParentsCanSupport: { type: Type.ARRAY, items: { type: Type.STRING } },
          conversationStarters: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          'studentSummary',
          'keyStrengths',
          'interestHighlights',
          'recommendedStream',
          'streamExplanationForParents',
          'topCareerPaths',
          'howParentsCanSupport',
          'conversationStarters',
        ],
      },
    },
  });

  const parsed = parseJsonSafe<Omit<ParentConnectReport, 'generatedAt'>>(response.text, 'Parent Connect report');
  return {
    ...parsed,
    generatedAt: new Date().toISOString(),
  };
}

export async function bustCareerMythWithAi(query: string): Promise<CareerMythItem> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `An Indian Class 10 student asked to fact-check this career belief or question: "${query}". Turn this into a clear Career Myth vs Reality breakdown.`,
    config: {
      systemInstruction:
        'You are CareerOS Myth Buster. Identify the common misconception in the query, state the myth clearly, explain the grounded Indian educational/industry reality, and give one concrete Indian stream/degree example path.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          myth: { type: Type.STRING },
          reality: { type: Type.STRING },
          examplePath: { type: Type.STRING },
        },
        required: ['category', 'myth', 'reality', 'examplePath'],
      },
    },
  });

  const parsed = parseJsonSafe<{
    category: CareerMythItem['category'];
    myth: string;
    reality: string;
    examplePath: string;
  }>(response.text, 'myth buster');

  const validCats: CareerMythItem['category'][] = [
    'Science & Tech',
    'Commerce & Business',
    'Design & Humanities',
    'Medical & Bio',
  ];

  return {
    id: `ai-myth-${crypto.randomBytes(3).toString('hex')}`,
    category: validCats.includes(parsed.category) ? parsed.category : 'Science & Tech',
    myth: parsed.myth,
    reality: parsed.reality,
    examplePath: parsed.examplePath,
  };
}

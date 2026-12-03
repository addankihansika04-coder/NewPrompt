import type {
  CareerRecommendation,
  CareerRoadmap,
  OnboardingAnswers,
  StudentAccount,
  WeeklyPlan,
} from '../types.ts';

export const mockOnboardingAnswers: OnboardingAnswers = {
  favouriteSubjects: ['Computer Science / Coding', 'Mathematics', 'Art, Design & Visual Media'],
  enjoyedActivities: [
    'Building apps, websites, or tinkering with gadgets',
    'Sketching, editing videos, or designing posters',
  ],
  naturalStrengths: ['Logical reasoning', 'Visual creativity', 'Spotting patterns quickly'],
  primaryAffinity: 'Technology',
  secondaryAffinity: 'Creativity',
  learningStyle: 'Hands-on projects & experimentation',
  analyticalComfort: 7,
  mathComfort: 6,
  problemSolvingApproach: 'Brainstorm multiple creative angles and sketch ideas freely',
  environmentPreference: 3,
  careerAmbitions: ['Build useful tech or AI products', 'Design digital apps, brands, or physical spaces'],
  ambitionNote: 'I enjoy designing interactive apps.',
  workingEnvironment: 'Collaborative tech or product team',
  financialGoalPriority: 'High income growth & global career mobility',
  workLifeBalanceScore: 7,
  completedAt: '2026-12-01T10:00:00.000Z',
};

export const mockRecommendations: CareerRecommendation[] = [
  {
    id: 'ui-ux-product-designer-1',
    title: 'UI/UX & Product Designer',
    tagline: 'Design intuitive digital apps and human-centered software experiences.',
    description:
      'Blends visual creativity, user empathy, and structured product thinking to shape mobile apps and websites.',
    compatibilityScore: 91,
    compatibilityExplanation:
      'Indicative AI-generated estimate reflecting your strong blend of Creativity, Technology, and hands-on learning.',
    matchReasons: [
      'Combines Computer Science interest with Art & Visual Media',
      'Matches hands-on prototyping and visual problem solving',
    ],
    requiredQualification: 'B.Des (NID / IIT UCEED) or B.Tech + Design Portfolio',
    recommendedStream: 'MPC or Humanities with Design / CS',
    streamReasoning: 'Keeps both IIT UCEED (open across streams) and technical degrees accessible.',
    importantSkills: [
      { name: 'Visual creativity', status: 'have', priority: 'Core' },
      { name: 'User empathy', status: 'have', priority: 'Helpful' },
      { name: 'Figma & Wireframing', status: 'develop', priority: 'Core' },
      { name: 'Design Systems', status: 'develop', priority: 'Helpful' },
    ],
    careerOpportunities: ['Product Designer', 'UX Researcher', 'Interaction Designer'],
    challenges: ['Requires building a strong real-world portfolio alongside marks.'],
    alternativeCareers: ['Front-End Developer', 'Product Manager'],
    educationPathway: [
      { step: 'Class 11–12', duration: '2 years', details: 'Focus on Design sketching and Informatics Practices' },
      { step: 'UCEED / NID DAT', duration: '1 year prep', details: 'Prepare visual aptitude and portfolio' },
      { step: 'B.Des Degree', duration: '4 years', details: 'Undergraduate design studio & internships' },
    ],
    avgStudyDuration: '4 years',
    entranceExams: ['UCEED', 'NID DAT'],
    radarMetrics: { analytical: 75, creative: 92, people: 84, technical: 70, business: 68 },
  },
  {
    id: 'full-stack-developer-2',
    title: 'Full-Stack Software Engineer',
    tagline: 'Build web and mobile applications from database to user interface.',
    description: 'Creates reliable software systems and interactive interfaces using modern programming tools.',
    compatibilityScore: 86,
    compatibilityExplanation:
      'Indicative AI-generated estimate matching your analytical comfort (7/10) and tech building curiosity.',
    matchReasons: [
      'Strong alignment with building apps and websites',
      'Good fit for collaborative product engineering teams',
    ],
    requiredQualification: 'B.Tech CSE / IT or BCA + MCA',
    recommendedStream: 'MPC (PCM)',
    streamReasoning: 'Opens JEE Main, state engineering entrances, and top CS programs.',
    importantSkills: [
      { name: 'Logical reasoning', status: 'have', priority: 'Core' },
      { name: 'TypeScript & Web APIs', status: 'develop', priority: 'Core' },
    ],
    careerOpportunities: ['Software Developer', 'Frontend Engineer', 'AI App Builder'],
    challenges: ['Requires continuous upskilling as frameworks evolve.'],
    alternativeCareers: ['QA Automation Engineer', 'Solutions Architect'],
    educationPathway: [
      { step: 'Class 11–12 (MPC)', duration: '2 years', details: 'Build math & CS fundamentals' },
      { step: 'B.Tech CSE / BCA', duration: '3–4 years', details: 'Core CS & internships' },
    ],
    avgStudyDuration: '4 years',
    entranceExams: ['JEE Main', 'BITSAT', 'CUET'],
    radarMetrics: { analytical: 88, creative: 68, people: 62, technical: 94, business: 60 },
  },
  {
    id: 'product-manager-tech-3',
    title: 'Associate Product Manager',
    tagline: 'Bridge user needs, design craft, and engineering execution.',
    description: 'Guides tech teams to decide what product features to build next and why.',
    compatibilityScore: 81,
    compatibilityExplanation:
      'Indicative AI-generated estimate based on your balanced technology interest and communication goals.',
    matchReasons: ['Connects user insights with technical product strategy'],
    requiredQualification: 'B.Tech / BBA / B.Des + Product Internships or MBA',
    recommendedStream: 'MEC or MPC',
    streamReasoning: 'Builds quantitative business judgment alongside technical literacy.',
    importantSkills: [
      { name: 'Spotting patterns quickly', status: 'have', priority: 'Core' },
      { name: 'Product analytics & SQL', status: 'develop', priority: 'Core' },
    ],
    careerOpportunities: ['Associate Product Manager', 'Product Analyst'],
    challenges: ['Usually requires hands-on project or internship proof before entry-level roles.'],
    alternativeCareers: ['Business Analyst', 'Growth Strategist'],
    educationPathway: [
      { step: 'Class 11–12', duration: '2 years', details: 'Economics or Computer Science foundation' },
      { step: 'Undergraduate Degree', duration: '3–4 years', details: 'Lead campus product projects' },
    ],
    avgStudyDuration: '3–4 years',
    entranceExams: ['IPMAT', 'CUET', 'JEE Main'],
    radarMetrics: { analytical: 82, creative: 76, people: 88, technical: 72, business: 90 },
  },
];

export const mockRoadmap: CareerRoadmap = {
  careerId: 'ui-ux-product-designer-1',
  careerTitle: 'UI/UX & Product Designer',
  generatedAt: '2026-12-01T10:05:00.000Z',
  stage1Foundation: {
    summary: 'Build visual observation and beginner Figma interface skills in your first 30 days.',
    skillsToLearn: ['Visual hierarchy', 'Figma frames & auto-layout'],
    beginnerCourses: [
      { title: 'Figma UI Design Basics', platform: 'Figma Learn (Free)', focus: 'Frames, components, prototyping' },
    ],
    freeResources: [
      { title: 'Google UX Foundations Notes', type: 'Guide', description: 'Intro to user research and wireframes' },
    ],
    weeklyGoals: ['Redesign 1 mobile screen per week'],
    tasks: [
      { id: 's1-t1', title: 'Complete Figma starter tutorial', category: 'Tooling', estimatedTime: '2 hrs', completed: true },
      { id: 's1-t2', title: 'Sketch 3 school app wireframes on paper', category: 'Practice', estimatedTime: '1.5 hrs', completed: false },
    ],
  },
  stage2Exploration: {
    summary: 'Apply design thinking to mini-projects while preparing Class 11 core subjects.',
    miniProjects: ['Redesign your school timetable app'],
    practicalExercises: ['Conduct 3 short interviews with classmates about homework pain points'],
    subjectPreparation: ['Practice UCEED visual spatial puzzles twice a week'],
    tasks: [
      { id: 's2-t1', title: 'Build interactive timetable prototype', category: 'Mini-Project', estimatedTime: '4 hrs', completed: false },
    ],
  },
  stage3SkillDevelopment: {
    summary: 'Assemble 2 portfolio case studies and enter student design challenges.',
    advancedLearning: ['Design systems & accessibility contrast'],
    portfolioActivities: ['Publish first UX case study'],
    competitionsAndCerts: ['School & national young designer hackathons'],
    tasks: [
      { id: 's3-t1', title: 'Write case study explaining user problem and prototype', category: 'Portfolio', estimatedTime: '3 hrs', completed: false },
    ],
  },
  stage4FuturePreparation: {
    summary: 'Prepare for UCEED, NID DAT, and undergraduate design admissions.',
    higherEducationOptions: ['IIT Bombay B.Des (UCEED)', 'NID Ahmedabad B.Des'],
    entranceExams: ['UCEED', 'NID DAT'],
    collegeSelectionGuidance: ['Compare studio curriculum and internship placement support'],
    internshipAndCareerPrep: ['Create clean PDF portfolio before Class 12 interviews'],
    tasks: [
      { id: 's4-t1', title: 'Solve 2 past UCEED question papers', category: 'Exam Prep', estimatedTime: '4 hrs', completed: false },
    ],
  },
};

export const mockWeeklyPlan: WeeklyPlan = {
  id: 'wk-1',
  weekNumber: 1,
  weekLabel: 'Week 1',
  careerTitle: 'UI/UX & Product Designer',
  focusTheme: 'Visual Hierarchy & User Empathy',
  novaNote: 'Take small steady steps this week—focus on noticing how apps feel to use.',
  items: [
    {
      id: 'wk1-item-1',
      type: 'objective',
      title: 'Learn typography & spacing basics',
      description: 'Compare 2 apps you use daily.',
      estimatedMinutes: 30,
      completed: true,
    },
    {
      id: 'wk1-item-2',
      type: 'objective',
      title: 'Understand wireframes vs mockups',
      description: 'Sketch low-fidelity boxes before styling.',
      estimatedMinutes: 25,
      completed: false,
    },
    {
      id: 'wk1-item-3',
      type: 'objective',
      title: 'Explore Class 11 UCEED pattern',
      description: 'Review sample visual reasoning questions.',
      estimatedMinutes: 30,
      completed: false,
    },
    {
      id: 'wk1-item-4',
      type: 'activity',
      title: 'Create your first Figma frame',
      description: 'Recreate a clean login or dashboard card.',
      estimatedMinutes: 40,
      completed: false,
    },
    {
      id: 'wk1-item-5',
      type: 'activity',
      title: 'Sketch 2 layouts on paper',
      description: 'Practice clean alignment.',
      estimatedMinutes: 25,
      completed: false,
    },
    {
      id: 'wk1-item-6',
      type: 'exploration',
      title: 'Read 1 Indian B.Des student story',
      description: 'Note how they built their portfolio.',
      estimatedMinutes: 20,
      completed: false,
    },
    {
      id: 'wk1-item-7',
      type: 'assessment',
      title: 'Reflect on what felt fun vs frustrating',
      description: 'Write 3 sentences in your journal.',
      estimatedMinutes: 15,
      completed: false,
    },
  ],
  dailyChecks: [
    { day: 'Mon', focusPrompt: 'Observe 2 app screens', completed: true },
    { day: 'Tue', focusPrompt: 'Sketch 1 wireframe', completed: false },
    { day: 'Wed', focusPrompt: 'Try Figma shapes', completed: false },
    { day: 'Thu', focusPrompt: 'Solve 5 UCEED puzzles', completed: false },
    { day: 'Fri', focusPrompt: 'Ask a friend for feedback', completed: false },
    { day: 'Sat', focusPrompt: 'Refine layout spacing', completed: false },
    { day: 'Sun', focusPrompt: 'Weekly reflection', completed: false },
  ],
  generatedAt: '2026-12-01T10:10:00.000Z',
};

export function createMockStudent(overrides: Partial<StudentAccount> = {}): StudentAccount {
  return {
    id: 'student-1',
    name: 'Aarav',
    email: '',
    board: 'CBSE',
    city: 'Bengaluru',
    class10Status: 'Completed Class 10',
    createdAt: '2026-12-01T09:55:00.000Z',
    onboardingAnswers: mockOnboardingAnswers,
    recommendations: mockRecommendations,
    selectedCareerId: mockRecommendations[0].id,
    roadmaps: {
      [mockRecommendations[0].id]: mockRoadmap,
    },
    weeklyPlan: mockWeeklyPlan,
    chatHistory: [],
    parentReport: null,
    ...overrides,
  };
}

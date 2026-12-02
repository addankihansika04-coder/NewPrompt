export type EducationBoard = 'CBSE' | 'ICSE' | 'State Board' | 'IB / IGCSE';

export interface OnboardingAnswers {
  favouriteSubjects: string[];
  enjoyedActivities: string[];
  naturalStrengths: string[];
  primaryAffinity: 'Creativity' | 'Technology' | 'Business' | 'Science' | 'Helping People' | '';
  secondaryAffinity: 'Creativity' | 'Technology' | 'Business' | 'Science' | 'Helping People' | '';
  learningStyle: string;
  analyticalComfort: number; // 1-10
  mathComfort: number; // 1-10
  problemSolvingApproach: string;
  environmentPreference: number; // 1 (Indoor) - 10 (Outdoor)
  careerAmbitions: string[];
  ambitionNote: string;
  workingEnvironment: string;
  financialGoalPriority: string;
  workLifeBalanceScore: number; // 1-10
  completedAt?: string;
}

export interface CareerSkillItem {
  name: string;
  status: 'have' | 'develop';
  priority: 'Core' | 'Helpful';
}

export interface EducationPathStep {
  step: string;
  duration: string;
  details: string;
}

export interface CareerRadarMetrics {
  analytical: number;
  creative: number;
  people: number;
  technical: number;
  business: number;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  tagline: string;
  description: string;
  compatibilityScore: number;
  compatibilityExplanation: string;
  matchReasons: string[];
  requiredQualification: string;
  recommendedStream: string;
  streamReasoning: string;
  importantSkills: CareerSkillItem[];
  careerOpportunities: string[];
  challenges: string[];
  alternativeCareers: string[];
  educationPathway: EducationPathStep[];
  avgStudyDuration: string;
  entranceExams: string[];
  radarMetrics: CareerRadarMetrics;
}

export interface RoadmapTask {
  id: string;
  title: string;
  category: string;
  estimatedTime: string;
  completed: boolean;
}

export interface RoadmapCourse {
  title: string;
  platform: string;
  focus: string;
}

export interface RoadmapResource {
  title: string;
  type: string;
  description: string;
}

export interface CareerRoadmap {
  careerId: string;
  careerTitle: string;
  generatedAt: string;
  stage1Foundation: {
    summary: string;
    skillsToLearn: string[];
    beginnerCourses: RoadmapCourse[];
    freeResources: RoadmapResource[];
    weeklyGoals: string[];
    tasks: RoadmapTask[];
  };
  stage2Exploration: {
    summary: string;
    miniProjects: string[];
    practicalExercises: string[];
    subjectPreparation: string[];
    tasks: RoadmapTask[];
  };
  stage3SkillDevelopment: {
    summary: string;
    advancedLearning: string[];
    portfolioActivities: string[];
    competitionsAndCerts: string[];
    tasks: RoadmapTask[];
  };
  stage4FuturePreparation: {
    summary: string;
    higherEducationOptions: string[];
    entranceExams: string[];
    collegeSelectionGuidance: string[];
    internshipAndCareerPrep: string[];
    tasks: RoadmapTask[];
  };
}

export interface WeeklyActionItem {
  id: string;
  type: 'objective' | 'activity' | 'exploration' | 'assessment';
  title: string;
  description: string;
  estimatedMinutes: number;
  completed: boolean;
}

export interface DailyHabitCheck {
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  focusPrompt: string;
  completed: boolean;
}

export interface WeeklyPlan {
  id: string;
  weekNumber: number;
  weekLabel: string;
  careerTitle: string;
  focusTheme: string;
  novaNote: string;
  items: WeeklyActionItem[];
  dailyChecks: DailyHabitCheck[];
  generatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface WhatIfSimulation {
  fromCareer: string;
  toCareer: string;
  streamImpact: string;
  recommendedStreamAfter10: string;
  transferableSkills: string[];
  newSkillsNeeded: string[];
  timelineChange: string;
  entranceExamShift: string[];
  bridgePlan30Days: string[];
  realityNote: string;
}

export interface ParentConnectReport {
  generatedAt: string;
  studentSummary: string;
  keyStrengths: string[];
  interestHighlights: string[];
  recommendedStream: string;
  streamExplanationForParents: string;
  topCareerPaths: {
    title: string;
    degreePath: string;
    realisticOutlook: string;
  }[];
  howParentsCanSupport: string[];
  conversationStarters: string[];
}

export interface StudentAccount {
  id: string;
  name: string;
  email: string;
  board: EducationBoard;
  city: string;
  class10Status: string;
  createdAt: string;
  onboardingAnswers: OnboardingAnswers | null;
  recommendations: CareerRecommendation[];
  selectedCareerId: string | null;
  roadmaps: Record<string, CareerRoadmap>;
  weeklyPlan: WeeklyPlan | null;
  chatHistory: ChatMessage[];
  parentReport: ParentConnectReport | null;
}

export interface CareerMythItem {
  id: string;
  category: 'Science & Tech' | 'Commerce & Business' | 'Design & Humanities' | 'Medical & Bio';
  myth: string;
  reality: string;
  examplePath: string;
}

export interface CareerRealityItem {
  id: string;
  title: string;
  stream: string;
  requiredEducation: string;
  studyDuration: string;
  coreSkills: string[];
  challenges: string[];
  realisticOpportunities: string[];
  dayInLife: string;
}

export interface DictionaryTerm {
  term: string;
  fullForm?: string;
  category: 'Streams' | 'Entrance Exams' | 'Degrees' | 'Career Concepts';
  meaning: string;
  example: string;
}

export type AppRoute =
  | 'landing'
  | 'auth'
  | 'onboarding'
  | 'dashboard'
  | 'discover'
  | 'roadmap'
  | 'planner'
  | 'nova'
  | 'explorer'
  | 'profile';

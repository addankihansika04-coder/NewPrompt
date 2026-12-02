import type { CareerMythItem, CareerRealityItem, DictionaryTerm, OnboardingAnswers } from '../types.ts';

export const DEFAULT_ONBOARDING_ANSWERS: OnboardingAnswers = {
  favouriteSubjects: [],
  enjoyedActivities: [],
  naturalStrengths: [],
  primaryAffinity: '',
  secondaryAffinity: '',
  learningStyle: '',
  analyticalComfort: 6,
  mathComfort: 6,
  problemSolvingApproach: '',
  environmentPreference: 4,
  careerAmbitions: [],
  ambitionNote: '',
  workingEnvironment: '',
  financialGoalPriority: '',
  workLifeBalanceScore: 7,
};

export const SUBJECT_OPTIONS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science / Coding',
  'Economics & Commerce',
  'English & Literature',
  'History & Civics',
  'Art, Design & Visual Media',
  'Psychology & Social Studies',
];

export const ACTIVITY_OPTIONS = [
  { id: 'tech-build', label: 'Building apps, websites, or tinkering with gadgets', tag: 'Technology' },
  { id: 'visual-design', label: 'Sketching, editing videos, or designing posters', tag: 'Creativity' },
  { id: 'data-puzzles', label: 'Solving puzzles, analyzing trends, or working with numbers', tag: 'Analytical' },
  { id: 'help-people', label: 'Listening to friends and helping them solve problems', tag: 'Empathy' },
  { id: 'writing-stories', label: 'Writing stories, blogs, debates, or scripts', tag: 'Communication' },
  { id: 'lead-events', label: 'Organizing school events, clubs, or team projects', tag: 'Leadership' },
  { id: 'science-lab', label: 'Conducting experiments and asking how nature works', tag: 'Science' },
  { id: 'business-manage', label: 'Planning budgets, selling items, or learning how brands grow', tag: 'Business' },
];

export const STRENGTH_OPTIONS = [
  'Logical reasoning',
  'Visual creativity',
  'Empathy & active listening',
  'Clear writing & speaking',
  'Attention to detail',
  'Curiosity & deep research',
  'Team leadership & organizing',
  'Hands-on building & fixing',
  'Staying calm under pressure',
  'Spotting patterns quickly',
];

export const DOMAIN_AFFINITIES: Array<{
  value: 'Creativity' | 'Technology' | 'Business' | 'Science' | 'Helping People';
  title: string;
  description: string;
}> = [
  {
    value: 'Technology',
    title: 'Technology',
    description: 'Building software, AI tools, digital systems, or engineering solutions.',
  },
  {
    value: 'Creativity',
    title: 'Creativity',
    description: 'Designing interfaces, visual storytelling, architecture, media, or product craft.',
  },
  {
    value: 'Science',
    title: 'Science',
    description: 'Exploring biology, medicine, chemistry, physics, or pure research.',
  },
  {
    value: 'Business',
    title: 'Business',
    description: 'Understanding finance, startups, marketing, economics, and strategy.',
  },
  {
    value: 'Helping People',
    title: 'Helping People',
    description: 'Healthcare, psychology, teaching, law, policy, or social impact.',
  },
];

export const LEARNING_STYLE_OPTIONS = [
  {
    value: 'Visual diagrams & video walkthroughs',
    description: 'I grasp ideas fastest with sketches, animations, flowcharts, and visual demos.',
  },
  {
    value: 'Hands-on projects & experimentation',
    description: 'I learn best by building things myself, making mistakes, and trying real tasks.',
  },
  {
    value: 'Structured reading & detailed notes',
    description: 'I prefer clear textbooks, step-by-step guides, and organized study notes.',
  },
  {
    value: 'Discussions, mentoring & group learning',
    description: 'Talking through concepts with teachers, peers, or a mentor helps ideas stick.',
  },
];

export const PROBLEM_SOLVING_OPTIONS = [
  'Break it into logical step-by-step rules and test each part',
  'Brainstorm multiple creative angles and sketch ideas freely',
  'Talk to people involved to understand their real needs first',
  'Research proven case studies and adapt what already works',
];

export const AMBITION_OPTIONS = [
  'Build useful tech or AI products',
  'Become a doctor, researcher, or healthcare specialist',
  'Design digital apps, brands, or physical spaces',
  'Start a company or lead business strategy',
  'Advocate for justice, policy, or public service',
  'Support mental health, education, or community well-being',
  'Master finance, investing, or global economics',
  'Create films, content, or interactive media',
];

export const WORK_ENVIRONMENT_OPTIONS = [
  'Collaborative tech or product team',
  'Creative design studio or media workspace',
  'Hospital, clinic, or scientific research lab',
  'Corporate finance, consulting, or strategy office',
  'Independent / remote flexible workspace',
  'Active community, courtroom, or outdoor field setting',
];

export const FINANCIAL_PRIORITY_OPTIONS = [
  'High income growth & global career mobility',
  'Steady, predictable income & strong job security',
  'Meaningful social impact with comfortable living',
  'Freedom to build my own business or freelance studio',
];

export const CAREER_MYTHS: CareerMythItem[] = [
  {
    id: 'myth-1',
    category: 'Science & Tech',
    myth: 'You must be a math topper to work in technology or computer science.',
    reality:
      'While AI research and competitive algorithms use strong math, roles like UI/UX engineering, web & mobile development, product management, cybersecurity operations, and QA rely far more on logical thinking, empathy, and consistent practice.',
    examplePath: 'Class 11–12 (any stream with Informatics Practices / Math or Design) -> BCA / B.Des / B.Tech',
  },
  {
    id: 'myth-2',
    category: 'Science & Tech',
    myth: 'Choosing MPC after Class 10 means you can only become a mechanical or software engineer.',
    reality:
      'MPC keeps almost every door open: product design (UCEED/NID), architecture (NATA), quantitative finance, aviation, economics, data analytics, defense (NDA), and pure sciences alongside engineering.',
    examplePath: 'MPC -> B.Des (IIT Bombay), B.Stat (ISI), B.Tech, or Integrated M.Sc Economics',
  },
  {
    id: 'myth-3',
    category: 'Medical & Bio',
    myth: 'Taking BiPC only leads to MBBS; if you skip NEET, Biology has no scope.',
    reality:
      'BiPC opens high-growth fields in biotechnology, genetics, bioinformatics, clinical psychology, nutrition, pharmacy, public health, biomedical research, and allied health sciences.',
    examplePath: 'BiPC -> B.Sc Biotechnology / B.Pharm / B.Sc Psychology / Allied Health / IISER BS-MS',
  },
  {
    id: 'myth-4',
    category: 'Commerce & Business',
    myth: 'Commerce is only for students who could not score well in Science.',
    reality:
      'Modern commerce and economics power investment banking, FinTech, corporate law, Chartered Accountancy, actuarial science, brand strategy, and entrepreneurship—requiring sharp analytical and communication skills.',
    examplePath: 'MEC or CEC -> SRCC/DU B.Com (H) / IPMAT (IIM) / CA / CFA / BA Economics',
  },
  {
    id: 'myth-5',
    category: 'Design & Humanities',
    myth: 'Arts, Design, and Humanities careers do not pay well or offer stability.',
    reality:
      'Top UX designers, corporate lawyers (CLAT/NLUs), clinical psychologists, policy analysts, and media strategists earn competitive salaries at leading tech firms, consultancies, and global organizations.',
    examplePath: 'HEC or Any Stream -> NID / NIFT / NLU (CLAT) / TISS / Ashoka / DU Honours',
  },
];

export const CAREER_REALITIES: CareerRealityItem[] = [
  {
    id: 'reality-ux',
    title: 'UI/UX & Product Designer',
    stream: 'Any Stream (Design / Humanities / MPC / Commerce)',
    requiredEducation: 'B.Des (NID / IIT UCEED / Private Design Schools) or B.Tech + Design Portfolio',
    studyDuration: '4 years undergraduate + 3–6 months portfolio internships',
    coreSkills: ['User research', 'Wireframing & Figma', 'Visual hierarchy', 'Design thinking', 'Communication'],
    challenges: [
      'Degrees alone do not guarantee jobs—a strong real-world project portfolio is mandatory.',
      'Requires handling frequent design critique and iterating patiently.',
    ],
    realisticOpportunities: ['Product Designer at SaaS/Tech firms', 'UX Researcher', 'Design Systems Specialist', 'Independent Studio Consultant'],
    dayInLife: 'Interviewing users, sketching user flows, building interactive Figma prototypes, and collaborating with engineers.',
  },
  {
    id: 'reality-swe',
    title: 'Software & AI Application Developer',
    stream: 'MPC (recommended) or MEC / Commerce with Computer Science',
    requiredEducation: 'B.Tech / B.E. in CS/IT, BCA + MCA, or B.Sc Computer Science',
    studyDuration: '3 to 4 years undergraduate + continuous project building',
    coreSkills: ['Programming fundamentals', 'Problem decomposition', 'Databases & APIs', 'Version control', 'Debugging'],
    challenges: [
      'Technology evolves every 2–3 years, requiring lifelong self-learning.',
      'Tier-1 college entrances like JEE can be highly competitive, though strong skills via BCA/state colleges also succeed.',
    ],
    realisticOpportunities: ['Full-Stack Developer', 'Mobile App Engineer', 'Applied AI Engineer', 'Cloud & DevOps Associate'],
    dayInLife: 'Writing and reviewing code, solving user bugs, designing APIs, and shipping software features in sprint teams.',
  },
  {
    id: 'reality-fintech',
    title: 'Financial Analyst & FinTech Strategist',
    stream: 'MEC (Maths, Economics, Commerce) or MPC',
    requiredEducation: 'B.Com (Hons) / BBA / B.A. Economics + CFA / CA / MBA (Finance)',
    studyDuration: '3 years undergrad + 2 years MBA or professional certifications',
    coreSkills: ['Financial modeling', 'Excel & SQL', 'Macroeconomics', 'Risk reasoning', 'Clear reporting'],
    challenges: [
      'High-stakes numbers require intense accuracy and long hours during reporting cycles.',
      'Requires passing demanding certification levels or competitive MBA exams (CAT).',
    ],
    realisticOpportunities: ['Investment & Equity Analyst', 'FinTech Product Analyst', 'Chartered Accountant', 'Corporate Strategy Associate'],
    dayInLife: 'Analyzing company balance sheets, building valuation models, tracking market trends, and advising business decisions.',
  },
  {
    id: 'reality-biotech',
    title: 'Biotech Researcher & Health Innovator',
    stream: 'BiPC (Physics, Chemistry, Biology) or PCMB',
    requiredEducation: 'B.Tech Biotechnology / BS-MS (IISER) / B.Sc Life Sciences + M.Sc/PhD',
    studyDuration: '4 to 6 years including postgraduate specialization',
    coreSkills: ['Lab methodology', 'Molecular biology', 'Data analysis (Bioinformatics)', 'Scientific writing', 'Patience'],
    challenges: [
      'Research careers take longer (often M.Sc or PhD) before peak compensation.',
      'Experiments frequently fail and demand disciplined documentation.',
    ],
    realisticOpportunities: ['Genomics & Bioinformatics Analyst', 'Pharma R&D Associate', 'Clinical Research Coordinator', 'Food & Agri-Tech Scientist'],
    dayInLife: 'Running lab assays, analyzing DNA/protein datasets with Python/R, and documenting findings for clinical teams.',
  },
  {
    id: 'reality-psych',
    title: 'Counselling Psychologist & Behavioral Specialist',
    stream: 'HEC (Humanities with Psychology) or BiPC',
    requiredEducation: 'B.A./B.Sc Psychology + M.A./M.Sc Applied or Clinical Psychology (RCI license for clinical)',
    studyDuration: '5 to 6 years (3-year UG + 2-year PG + supervised practicum)',
    coreSkills: ['Active listening', 'Psychological assessment', 'Research ethics', 'Emotional resilience', 'Report writing'],
    challenges: [
      'Requires at least a Master’s degree to practice professionally in India.',
      'Emotional boundaries are critical to avoid burnout while supporting clients.',
    ],
    realisticOpportunities: ['School & Career Counsellor', 'UX Behavioral Researcher', 'HR Organizational Psychologist', 'Clinical Therapist'],
    dayInLife: 'Conducting 1-on-1 client sessions, designing wellness workshops, or running behavioral research studies.',
  },
];

export const CAREER_DICTIONARY: DictionaryTerm[] = [
  {
    term: 'MPC (PCM)',
    fullForm: 'Mathematics, Physics, Chemistry',
    category: 'Streams',
    meaning: 'Science stream in Class 11–12 focused on quantitative, physical, and computing sciences.',
    example: 'Ideal if you are exploring engineering, architecture, data science, aviation, or pure physics.',
  },
  {
    term: 'BiPC (PCB)',
    fullForm: 'Biology, Physics, Chemistry',
    category: 'Streams',
    meaning: 'Science stream centered on living systems, healthcare, genetics, and life sciences.',
    example: 'Required for MBBS, BDS, pharmacy, biotechnology, and biomedical research.',
  },
  {
    term: 'MEC',
    fullForm: 'Mathematics, Economics, Commerce',
    category: 'Streams',
    meaning: 'Commerce stream combined with higher Mathematics, keeping quantitative business and finance paths open.',
    example: 'Strong fit for Economics (Hons), Actuarial Science, FinTech, CA, and IIM IPMAT.',
  },
  {
    term: 'CEC / Humanities (HEC)',
    fullForm: 'Civics/Commerce, Economics, History/Psychology',
    category: 'Streams',
    meaning: 'Streams focused on society, law, business, design, psychology, public policy, and communication.',
    example: 'Great foundation for CLAT (Law), Civil Services, Journalism, Design, and Psychology.',
  },
  {
    term: 'CUET UG',
    fullForm: 'Common University Entrance Test',
    category: 'Entrance Exams',
    meaning: 'National entrance exam for admission into central and major Indian universities like DU, BHU, and JNU across streams.',
    example: 'Lets a Class 12 student compete fairly for top B.A., B.Com, and B.Sc programs beyond board marks alone.',
  },
  {
    term: 'UCEED & NID DAT',
    fullForm: 'Undergraduate Common Entrance Exam for Design',
    category: 'Entrance Exams',
    meaning: 'National design aptitude tests for IIT B.Des programs (UCEED) and National Institute of Design (NID).',
    example: 'Tests visual observation, sketching, creativity, and problem-solving—not rote memorization.',
  },
  {
    term: 'CLAT',
    fullForm: 'Common Law Admission Test',
    category: 'Entrance Exams',
    meaning: 'Entrance exam right after Class 12 for 5-year integrated law degrees at National Law Universities (NLUs).',
    example: 'Open to students from any Class 11–12 stream—Science, Commerce, or Humanities.',
  },
  {
    term: 'IPMAT',
    fullForm: 'Integrated Programme in Management Aptitude Test',
    category: 'Entrance Exams',
    meaning: 'Entrance test conducted by IIM Indore, IIM Rohtak, and others for a 5-year BBA+MBA right after Class 12.',
    example: 'Allows students to enter an IIM directly after school without waiting for graduation.',
  },
  {
    term: 'Portfolio',
    category: 'Career Concepts',
    meaning: 'A curated collection of real projects, prototypes, writing samples, or code you created to prove your skills.',
    example: 'In software, design, and media, a strong portfolio often matters more than exam percentages.',
  },
  {
    term: 'Skill Transferability',
    category: 'Career Concepts',
    meaning: 'Abilities like clear writing, structured problem-solving, or research that stay useful even if you switch careers later.',
    example: 'Learning Python for Biology easily transfers to Data Analytics or FinTech.',
  },
  {
    term: 'B.Des vs B.Tech',
    fullForm: 'Bachelor of Design vs Bachelor of Technology',
    category: 'Degrees',
    meaning: 'B.Des focuses on human-centered product/visual craft; B.Tech focuses on engineering systems and technical implementation.',
    example: 'Both work side-by-side in modern software companies to build apps people love.',
  },
  {
    term: 'Interdisciplinary Degree',
    category: 'Degrees',
    meaning: 'A modern college program that blends two domains—like Computer Science + Design, or Economics + Data Science.',
    example: 'Programs at IIIT-Delhi, Ashoka, or IITs let you combine technical and creative interests.',
  },
];

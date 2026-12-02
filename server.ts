import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  bustCareerMythWithAi,
  chatWithNova,
  generateCareerRecommendations,
  generateParentConnectReport,
  generatePersonalizedRoadmap,
  generateWeeklyActionPlan,
  simulateWhatIfSwitch,
} from './src/server/gemini.ts';
import {
  appendChatMessages,
  authenticateStudent,
  clearChatMessages,
  createGuestStudent,
  createSessionToken,
  getStudentById,
  registerStudent,
  saveOnboardingAnswers,
  saveParentReport,
  saveRecommendations,
  saveRoadmap,
  saveWeeklyPlan,
  setSelectedCareer,
  toggleRoadmapTask,
  toggleWeeklyPlanEntry,
  updateStudentProfile,
  verifySessionToken,
} from './src/server/store.ts';
import type { OnboardingAnswers, StudentAccount } from './src/types.ts';

interface AuthedRequest extends Request {
  student?: StudentAccount;
}

const COOKIE_NAME = 'careeros_session';

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  return cookieHeader.split(';').reduce<Record<string, string>>((acc, part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      acc[k] = v;
    }
    return acc;
  }, {});
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${60 * 60 * 24 * 7}`,
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    let token: string | null = null;
    let usedCookie = false;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else {
      const cookies = parseCookies(req.headers.cookie);
      if (cookies[COOKIE_NAME]) {
        token = cookies[COOKIE_NAME];
        usedCookie = true;
      }
    }

    if (!token) {
      res.status(401).json({ error: 'Please sign in to continue.' });
      return;
    }

    if (usedCookie && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      if (req.headers['x-requested-with'] !== 'CareerOS') {
        res.status(403).json({ error: 'Invalid request header.' });
        return;
      }
    }

    const userId = verifySessionToken(token);
    if (!userId) {
      res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
      return;
    }

    const student = await getStudentById(userId);
    if (!student) {
      res.status(401).json({ error: 'Account not found. Please sign in again.' });
      return;
    }

    req.student = student;
    next();
  } catch (err) {
    console.error('Auth error:', err);
    res.status(500).json({ error: 'Authentication verification failed.' });
  }
}

function formatAiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Unexpected server error';
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 503, message: msg };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'AI capacity is temporarily busy. Please wait a few seconds and try again.',
    };
  }
  if (msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API key is invalid or missing. Please check Settings > Secrets.',
    };
  }
  return { status: 500, message: msg };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'CareerOS' });
  });

  app.post('/api/auth/guest', async (req: Request, res: Response) => {
    try {
      const student = await createGuestStudent();
      const token = createSessionToken(student.id);
      setSessionCookie(req, res, token);
      res.status(201).json({ student, token });
    } catch (err) {
      console.error('Guest session creation failed:', err);
      res.status(500).json({ error: 'Could not start student session.' });
    }
  });

  app.post('/api/auth/register', async (req: Request, res: Response) => {
    try {
      const { name, email, password, board, city, class10Status } = req.body ?? {};
      if (!name || typeof name !== 'string' || name.trim().length < 2) {
        res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
        return;
      }
      if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (!password || typeof password !== 'string' || password.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters.' });
        return;
      }

      const student = await registerStudent({
        name,
        email,
        password,
        board: board || 'CBSE',
        city: typeof city === 'string' ? city : 'India',
        class10Status: typeof class10Status === 'string' ? class10Status : 'Completed Class 10',
      });

      const token = createSessionToken(student.id);
      setSessionCookie(req, res, token);
      res.status(201).json({ student, token });
    } catch (err) {
      if (err instanceof Error && err.message === 'EMAIL_EXISTS') {
        res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
        return;
      }
      console.error('Register failed:', err);
      res.status(500).json({ error: 'Could not create student account.' });
    }
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body ?? {};
      if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }
      const student = await authenticateStudent(email, password);
      if (!student) {
        res.status(401).json({ error: 'Incorrect email or password.' });
        return;
      }
      const token = createSessionToken(student.id);
      setSessionCookie(req, res, token);
      res.json({ student, token });
    } catch (err) {
      console.error('Login failed:', err);
      res.status(500).json({ error: 'Sign-in failed. Please try again.' });
    }
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ student: req.student });
  });

  app.put('/api/student/profile', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const { name, board, city, class10Status } = req.body ?? {};
      const updated = await updateStudentProfile(req.student!.id, {
        name,
        board,
        city,
        class10Status,
      });
      res.json({ student: updated });
    } catch (err) {
      console.error('Profile update failed:', err);
      res.status(500).json({ error: 'Could not update profile.' });
    }
  });

  app.post('/api/student/onboarding', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const answers = req.body?.answers as OnboardingAnswers | undefined;
      if (!answers || !Array.isArray(answers.favouriteSubjects) || !answers.primaryAffinity) {
        res.status(400).json({ error: 'Please complete the assessment questions before saving.' });
        return;
      }
      const updated = await saveOnboardingAnswers(req.student!.id, answers);
      res.json({ student: updated });
    } catch (err) {
      console.error('Save onboarding failed:', err);
      res.status(500).json({ error: 'Could not save assessment answers.' });
    }
  });

  app.post('/api/ai/discover-careers', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const student = req.student!;
      const answers = (req.body?.answers as OnboardingAnswers | undefined) || student.onboardingAnswers;
      if (!answers) {
        res.status(400).json({ error: 'Please complete your 10-question discovery assessment first.' });
        return;
      }

      if (req.body?.answers) {
        await saveOnboardingAnswers(student.id, answers);
      }

      const recommendations = await generateCareerRecommendations(student, answers);
      const updated = await saveRecommendations(student.id, recommendations);
      res.json({ student: updated, recommendations });
    } catch (err) {
      console.error('Discover careers failed:', err);
      const { status, message } = formatAiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/student/select-career', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const careerId = req.body?.careerId;
      if (!careerId || typeof careerId !== 'string') {
        res.status(400).json({ error: 'Career selection is required.' });
        return;
      }
      let updated = await setSelectedCareer(req.student!.id, careerId);
      const selectedCareer = updated.recommendations.find((c) => c.id === careerId);

      if (selectedCareer && !updated.roadmaps[careerId] && updated.onboardingAnswers) {
        const roadmap = await generatePersonalizedRoadmap(updated, updated.onboardingAnswers, selectedCareer);
        updated = await saveRoadmap(updated.id, roadmap);
      }

      if (selectedCareer && !updated.weeklyPlan && updated.onboardingAnswers) {
        const weeklyPlan = await generateWeeklyActionPlan(
          updated,
          updated.onboardingAnswers,
          selectedCareer,
          updated.roadmaps[careerId],
          1
        );
        updated = await saveWeeklyPlan(updated.id, weeklyPlan);
      }

      res.json({ student: updated });
    } catch (err) {
      console.error('Select career failed:', err);
      const { status, message } = formatAiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/generate-roadmap', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const student = req.student!;
      const careerId = (req.body?.careerId as string | undefined) || student.selectedCareerId;
      const career = student.recommendations.find((c) => c.id === careerId);
      if (!career || !student.onboardingAnswers) {
        res.status(400).json({ error: 'Please complete career discovery and select a career first.' });
        return;
      }
      const roadmap = await generatePersonalizedRoadmap(student, student.onboardingAnswers, career);
      const updated = await saveRoadmap(student.id, roadmap);
      res.json({ student: updated, roadmap });
    } catch (err) {
      console.error('Generate roadmap failed:', err);
      const { status, message } = formatAiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.patch('/api/student/roadmap/task', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const { careerId, stageKey, taskId } = req.body ?? {};
      const validStages = [
        'stage1Foundation',
        'stage2Exploration',
        'stage3SkillDevelopment',
        'stage4FuturePreparation',
      ];
      if (!careerId || !validStages.includes(stageKey) || !taskId) {
        res.status(400).json({ error: 'Invalid roadmap task update request.' });
        return;
      }
      const updated = await toggleRoadmapTask(req.student!.id, careerId, stageKey, taskId);
      res.json({ student: updated });
    } catch (err) {
      console.error('Toggle task failed:', err);
      res.status(500).json({ error: 'Could not update roadmap task.' });
    }
  });

  app.post('/api/ai/weekly-plan', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const student = req.student!;
      const career =
        student.recommendations.find((c) => c.id === student.selectedCareerId) ||
        student.recommendations[0];
      if (!career || !student.onboardingAnswers) {
        res.status(400).json({ error: 'Please complete career discovery and select a career first.' });
        return;
      }
      const nextWeek = req.body?.nextWeek ? (student.weeklyPlan?.weekNumber ?? 0) + 1 : student.weeklyPlan?.weekNumber ?? 1;
      const plan = await generateWeeklyActionPlan(
        student,
        student.onboardingAnswers,
        career,
        student.roadmaps[career.id],
        nextWeek
      );
      const updated = await saveWeeklyPlan(student.id, plan);
      res.json({ student: updated, weeklyPlan: plan });
    } catch (err) {
      console.error('Generate weekly plan failed:', err);
      const { status, message } = formatAiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.patch('/api/student/weekly-plan/toggle', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const { kind, targetId } = req.body ?? {};
      if ((kind !== 'item' && kind !== 'day') || !targetId) {
        res.status(400).json({ error: 'Invalid weekly plan update request.' });
        return;
      }
      const updated = await toggleWeeklyPlanEntry(req.student!.id, kind, targetId);
      res.json({ student: updated });
    } catch (err) {
      console.error('Toggle weekly item failed:', err);
      res.status(500).json({ error: 'Could not update weekly item.' });
    }
  });

  app.post('/api/ai/nova-chat', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const message = req.body?.message;
      if (!message || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Please enter a message for Nova.' });
        return;
      }

      const trimmed = message.trim();
      const reply = await chatWithNova(req.student!, trimmed);

      const now = new Date().toISOString();
      const updated = await appendChatMessages(req.student!.id, [
        { id: `msg-u-${Date.now()}`, role: 'user', content: trimmed, timestamp: now },
        { id: `msg-a-${Date.now() + 1}`, role: 'assistant', content: reply, timestamp: new Date().toISOString() },
      ]);

      res.json({ student: updated, reply });
    } catch (err) {
      console.error('Nova chat failed:', err);
      const { status, message } = formatAiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.delete('/api/ai/nova-chat', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const updated = await clearChatMessages(req.student!.id);
      res.json({ student: updated });
    } catch (err) {
      console.error('Clear Nova chat failed:', err);
      res.status(500).json({ error: 'Could not clear chat history.' });
    }
  });

  app.post('/api/ai/what-if', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const { fromCareer, toCareer } = req.body ?? {};
      if (!fromCareer || !toCareer || typeof fromCareer !== 'string' || typeof toCareer !== 'string') {
        res.status(400).json({ error: 'Please provide both current and target careers to simulate.' });
        return;
      }
      const simulation = await simulateWhatIfSwitch(req.student!, fromCareer.trim(), toCareer.trim());
      res.json({ simulation });
    } catch (err) {
      console.error('What-if simulator failed:', err);
      const { status, message } = formatAiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/parent-report', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const report = await generateParentConnectReport(req.student!);
      const updated = await saveParentReport(req.student!.id, report);
      res.json({ student: updated, report });
    } catch (err) {
      console.error('Parent report failed:', err);
      const { status, message } = formatAiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/myth-buster', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const query = req.body?.query;
      if (!query || typeof query !== 'string' || query.trim().length < 4) {
        res.status(400).json({ error: 'Please type a career myth or question to fact-check.' });
        return;
      }
      const result = await bustCareerMythWithAi(query.trim());
      res.json({ mythItem: result });
    } catch (err) {
      console.error('Myth buster failed:', err);
      const { status, message } = formatAiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});

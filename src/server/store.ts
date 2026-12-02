import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  CareerRecommendation,
  CareerRoadmap,
  ChatMessage,
  EducationBoard,
  OnboardingAnswers,
  ParentConnectReport,
  StudentAccount,
  WeeklyPlan,
} from '../types.ts';

interface StoredUserRecord extends StudentAccount {
  passwordHash: string;
  passwordSalt: string;
}

interface StoreShape {
  users: Record<string, StoredUserRecord>;
  emailToId: Record<string, string>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'careeros-db.json');

// Session signing secret read from env with safe ephemeral fallback
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

let writeQueue: Promise<void> = Promise.resolve();

async function ensureStore(): Promise<StoreShape> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoreShape;
    if (!parsed.users || !parsed.emailToId) {
      return { users: {}, emailToId: {} };
    }
    return parsed;
  } catch {
    const initial: StoreShape = { users: {}, emailToId: {} };
    await fs.writeFile(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

async function mutateStore<T>(fn: (store: StoreShape) => Promise<T> | T): Promise<T> {
  let result!: T;
  const run = writeQueue.then(async () => {
    const store = await ensureStore();
    result = await fn(store);
    const tmpPath = `${STORE_PATH}.tmp.${process.pid}`;
    await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), 'utf8');
    await fs.rename(tmpPath, STORE_PATH);
  });
  writeQueue = run.then(
    () => undefined,
    () => undefined
  );
  await run;
  return result;
}

function hashPassword(password: string, salt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey.toString('hex'));
    });
  });
}

export function sanitizeAccount(record: StoredUserRecord): StudentAccount {
  const { passwordHash: _ph, passwordSalt: _ps, ...publicAccount } = record;
  return publicAccount;
}

export function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid: userId,
      exp: Date.now() + SESSION_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid: string;
      exp: number;
    };
    if (!decoded.uid || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return decoded.uid;
  } catch {
    return null;
  }
}

export async function registerStudent(params: {
  name: string;
  email: string;
  password: string;
  board: EducationBoard;
  city: string;
  class10Status: string;
}): Promise<StudentAccount> {
  const normalizedEmail = params.email.trim().toLowerCase();
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = await hashPassword(params.password, salt);

  return mutateStore((store) => {
    if (store.emailToId[normalizedEmail]) {
      throw new Error('EMAIL_EXISTS');
    }
    const id = crypto.randomUUID();
    const record: StoredUserRecord = {
      id,
      name: params.name.trim(),
      email: normalizedEmail,
      board: params.board,
      city: params.city.trim() || 'India',
      class10Status: params.class10Status || 'Completed Class 10',
      createdAt: new Date().toISOString(),
      onboardingAnswers: null,
      recommendations: [],
      selectedCareerId: null,
      roadmaps: {},
      weeklyPlan: null,
      chatHistory: [],
      parentReport: null,
      passwordHash,
      passwordSalt: salt,
    };
    store.users[id] = record;
    store.emailToId[normalizedEmail] = id;
    return sanitizeAccount(record);
  });
}

export async function createGuestStudent(): Promise<StudentAccount> {
  return mutateStore((store) => {
    const id = crypto.randomUUID();
    const record: StoredUserRecord = {
      id,
      name: 'Student',
      email: '',
      board: 'CBSE',
      city: 'India',
      class10Status: 'Completed Class 10',
      createdAt: new Date().toISOString(),
      onboardingAnswers: null,
      recommendations: [],
      selectedCareerId: null,
      roadmaps: {},
      weeklyPlan: null,
      chatHistory: [],
      parentReport: null,
      passwordHash: '',
      passwordSalt: '',
    };
    store.users[id] = record;
    return sanitizeAccount(record);
  });
}

export async function authenticateStudent(email: string, password: string): Promise<StudentAccount | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const store = await ensureStore();
  const userId = store.emailToId[normalizedEmail];
  if (!userId) return null;
  const record = store.users[userId];
  if (!record) return null;

  const computed = await hashPassword(password, record.passwordSalt);
  const hashBuf = Buffer.from(computed, 'hex');
  const storedBuf = Buffer.from(record.passwordHash, 'hex');
  if (hashBuf.length !== storedBuf.length || !crypto.timingSafeEqual(hashBuf, storedBuf)) {
    return null;
  }
  return sanitizeAccount(record);
}

export async function getStudentById(userId: string): Promise<StudentAccount | null> {
  const store = await ensureStore();
  const record = store.users[userId];
  return record ? sanitizeAccount(record) : null;
}

export async function updateStudentProfile(
  userId: string,
  updates: Partial<Pick<StudentAccount, 'name' | 'board' | 'city' | 'class10Status'>>
): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    if (updates.name?.trim()) user.name = updates.name.trim();
    if (updates.board) user.board = updates.board;
    if (typeof updates.city === 'string') user.city = updates.city.trim() || 'India';
    if (updates.class10Status) user.class10Status = updates.class10Status;
    return sanitizeAccount(user);
  });
}

export async function saveOnboardingAnswers(
  userId: string,
  answers: OnboardingAnswers
): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    user.onboardingAnswers = {
      ...answers,
      completedAt: new Date().toISOString(),
    };
    return sanitizeAccount(user);
  });
}

export async function saveRecommendations(
  userId: string,
  recommendations: CareerRecommendation[]
): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    user.recommendations = recommendations;
    if (recommendations.length > 0 && !recommendations.some((c) => c.id === user.selectedCareerId)) {
      user.selectedCareerId = recommendations[0].id;
    }
    return sanitizeAccount(user);
  });
}

export async function setSelectedCareer(userId: string, careerId: string): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    if (!user.recommendations.some((c) => c.id === careerId)) {
      throw new Error('CAREER_NOT_FOUND');
    }
    user.selectedCareerId = careerId;
    return sanitizeAccount(user);
  });
}

export async function saveRoadmap(userId: string, roadmap: CareerRoadmap): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    user.roadmaps[roadmap.careerId] = roadmap;
    return sanitizeAccount(user);
  });
}

export async function toggleRoadmapTask(
  userId: string,
  careerId: string,
  stageKey: 'stage1Foundation' | 'stage2Exploration' | 'stage3SkillDevelopment' | 'stage4FuturePreparation',
  taskId: string
): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    const roadmap = user.roadmaps[careerId];
    if (!roadmap) throw new Error('ROADMAP_NOT_FOUND');
    const stage = roadmap[stageKey];
    const task = stage.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('TASK_NOT_FOUND');
    task.completed = !task.completed;
    return sanitizeAccount(user);
  });
}

export async function saveWeeklyPlan(userId: string, plan: WeeklyPlan): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    user.weeklyPlan = plan;
    return sanitizeAccount(user);
  });
}

export async function toggleWeeklyPlanEntry(
  userId: string,
  kind: 'item' | 'day',
  targetId: string
): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    if (!user.weeklyPlan) throw new Error('WEEKLY_PLAN_NOT_FOUND');
    if (kind === 'item') {
      const item = user.weeklyPlan.items.find((i) => i.id === targetId);
      if (!item) throw new Error('ITEM_NOT_FOUND');
      item.completed = !item.completed;
    } else {
      const dayEntry = user.weeklyPlan.dailyChecks.find((d) => d.day === targetId);
      if (!dayEntry) throw new Error('DAY_NOT_FOUND');
      dayEntry.completed = !dayEntry.completed;
    }
    return sanitizeAccount(user);
  });
}

export async function appendChatMessages(
  userId: string,
  messages: ChatMessage[]
): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    user.chatHistory = [...user.chatHistory, ...messages].slice(-60);
    return sanitizeAccount(user);
  });
}

export async function clearChatMessages(userId: string): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    user.chatHistory = [];
    return sanitizeAccount(user);
  });
}

export async function saveParentReport(
  userId: string,
  report: ParentConnectReport
): Promise<StudentAccount> {
  return mutateStore((store) => {
    const user = store.users[userId];
    if (!user) throw new Error('NOT_FOUND');
    user.parentReport = report;
    return sanitizeAccount(user);
  });
}

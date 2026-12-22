import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createInitialSeedData, type EchproDatabase } from './server/seedData';
import type {
  AdSlot,
  DayOfWeek,
  LiveState,
  MessageStatus,
  MessageType,
  NewsArticle,
  PublicMessage,
  ScheduleItem,
  VideoCategory,
  VideoPlatform,
  VideoReport,
} from './src/types/tv';
import { isSafeHttpOrLocalUrl, parseVideoUrl } from './src/lib/videoEmbed';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_PATH = path.resolve(DATA_DIR, 'echpro-db.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const ENV_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const ENV_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

const VALID_CATEGORIES: VideoCategory[] = [
  'Política',
  'Sociedade',
  'Economia',
  'Desporto',
  'Cultura',
  'Educação',
  'Saúde',
];

const VALID_DAYS: DayOfWeek[] = [
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
  'Domingo',
];

const VALID_MESSAGE_TYPES: MessageType[] = ['Denúncia', 'Sugestão', 'Aviso', 'Publicidade'];
const VALID_MESSAGE_STATUSES: MessageStatus[] = ['novo', 'lido', 'arquivado'];

// Persistência atómica em ficheiro JSON local
function ensureDbFile(): EchproDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialSeedData();
    saveDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as EchproDatabase;
    parsed.ads = (parsed.ads || []).map((ad) => ({
      ...ad,
      impressions: typeof ad.impressions === 'number' ? ad.impressions : 0,
      clicks: typeof ad.clicks === 'number' ? ad.clicks : 0,
    }));
    return parsed;
  } catch {
    const initial = createInitialSeedData();
    saveDb(initial);
    return initial;
  }
}

function saveDb(data: EchproDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

let db: EchproDatabase = ensureDbFile();

// Helpers de segurança
function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

// Sessões Bearer em memória (expiram após 12 horas)
interface AdminSession {
  token: string;
  email: string;
  expiresAt: number;
}
const activeSessions = new Map<string, AdminSession>();

function issueSession(email: string): AdminSession {
  const token = crypto.randomBytes(32).toString('hex');
  const session: AdminSession = {
    token,
    email,
    expiresAt: Date.now() + 12 * 60 * 60 * 1000,
  };
  activeSessions.set(token, session);
  return session;
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Sessão expirada ou não autenticada.' });
    return;
  }
  const session = activeSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) activeSessions.delete(token);
    res.status(401).json({ error: 'Sessão expirada. Inicie sessão novamente.' });
    return;
  }
  next();
}

// Limitador de pedidos simples por IP
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const current = rateBuckets.get(key);
  if (!current || current.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= maxRequests) return false;
  current.count += 1;
  return true;
}

// Desafio anti-spam assinado no servidor
function createMathChallenge(): { question: string; token: string } {
  const a = crypto.randomInt(2, 10);
  const b = crypto.randomInt(1, 9);
  const answer = a + b;
  const issuedAt = Date.now();
  const payload = `${answer}.${issuedAt}`;
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return {
    question: `Quanto é ${a} + ${b}?`,
    token: `${payload}.${sig}`,
  };
}

function verifyMathChallenge(token: string, userAnswer: string): { ok: boolean; reason?: string } {
  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, reason: 'Verificação anti-spam inválida.' };
  const [answerStr, issuedAtStr, sig] = parts;
  const payload = `${answerStr}.${issuedAtStr}`;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  if (!constantTimeEquals(sig, expectedSig)) {
    return { ok: false, reason: 'Verificação anti-spam inválida.' };
  }
  const issuedAt = Number(issuedAtStr);
  const elapsed = Date.now() - issuedAt;
  if (!Number.isFinite(issuedAt) || elapsed > 30 * 60 * 1000) {
    return { ok: false, reason: 'O desafio anti-spam expirou. Atualize e tente novamente.' };
  }
  if (elapsed < 1500) {
    return { ok: false, reason: 'Envio demasiado rápido. Aguarde um instante e tente novamente.' };
  }
  if (String(userAnswer).trim() !== answerStr) {
    return { ok: false, reason: 'Resposta da verificação anti-spam incorrecta.' };
  }
  return { ok: true };
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

function getManagedByEnv(): boolean {
  return Boolean(ENV_ADMIN_PASSWORD.trim());
}

function recordVisit(): void {
  const today = new Date().toISOString().slice(0, 10);
  db.stats.totalVisits += 1;
  const existing = db.stats.dailyHistory.find((item) => item.date === today);
  if (existing) {
    existing.count += 1;
    db.stats.todayVisits = existing.count;
  } else {
    db.stats.dailyHistory.push({ date: today, count: 1 });
    if (db.stats.dailyHistory.length > 14) {
      db.stats.dailyHistory = db.stats.dailyHistory.slice(-14);
    }
    db.stats.todayVisits = 1;
  }
  saveDb(db);
}

// Express App
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '512kb' }));

// Cabeçalhos de segurança básicos (compatíveis com iframe de pré-visualização)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ======================== ROTAS PÚBLICAS ========================

app.get('/api/public/data', (_req, res) => {
  res.json({
    live: db.live,
    videos: [...db.videos].sort((a, b) => b.date.localeCompare(a.date)),
    news: [...db.news].sort((a, b) => b.date.localeCompare(a.date)),
    schedule: db.schedule,
    ads: db.ads.filter((ad) => ad.active),
    stats: {
      totalVisits: db.stats.totalVisits,
    },
  });
});

app.post('/api/public/visit', (req, res) => {
  const ip = getClientIp(req);
  if (checkRateLimit(`visit:${ip}`, 10, 60_000)) {
    recordVisit();
  }
  res.json({ totalVisits: db.stats.totalVisits });
});

app.post('/api/public/videos/:id/view', (req, res) => {
  const video = db.videos.find((v) => v.id === req.params.id);
  if (!video) {
    res.status(404).json({ error: 'Reportagem não encontrada.' });
    return;
  }
  const ip = getClientIp(req);
  if (checkRateLimit(`view:${ip}:${video.id}`, 5, 60_000)) {
    video.views += 1;
    saveDb(db);
  }
  res.json({ views: video.views });
});

app.post('/api/public/ads/:id/impression', (req, res) => {
  const ad = db.ads.find((a) => a.id === req.params.id && a.active);
  if (!ad) {
    res.status(404).json({ error: 'Anúncio não encontrado.' });
    return;
  }
  const ip = getClientIp(req);
  if (checkRateLimit(`adimp:${ip}:${ad.id}`, 10, 60_000)) {
    ad.impressions = (ad.impressions || 0) + 1;
    saveDb(db);
  }
  res.json({ impressions: ad.impressions });
});

app.post('/api/public/ads/:id/click', (req, res) => {
  const ad = db.ads.find((a) => a.id === req.params.id && a.active);
  if (!ad) {
    res.status(404).json({ error: 'Anúncio não encontrado.' });
    return;
  }
  const ip = getClientIp(req);
  if (checkRateLimit(`adclk:${ip}:${ad.id}`, 10, 60_000)) {
    ad.clicks = (ad.clicks || 0) + 1;
    saveDb(db);
  }
  res.json({ clicks: ad.clicks });
});

app.get('/api/challenge', (_req, res) => {
  res.json(createMathChallenge());
});

app.post('/api/messages', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`msg:${ip}`, 6, 10 * 60_000)) {
    res.status(429).json({ error: 'Demasiados envios seguidos. Aguarde alguns minutos.' });
    return;
  }

  // Honeypot anti-spam
  if (typeof req.body?.website === 'string' && req.body.website.trim().length > 0) {
    res.status(200).json({ ok: true });
    return;
  }

  const challengeToken = sanitizeText(req.body?.challengeToken, 240);
  const challengeAnswer = sanitizeText(req.body?.challengeAnswer, 20);
  const verification = verifyMathChallenge(challengeToken, challengeAnswer);
  if (!verification.ok) {
    res.status(400).json({ error: verification.reason });
    return;
  }

  const type = sanitizeText(req.body?.type, 24) as MessageType;
  if (!VALID_MESSAGE_TYPES.includes(type)) {
    res.status(400).json({ error: 'Tipo de mensagem inválido.' });
    return;
  }

  const name = sanitizeText(req.body?.name, 120);
  const phone = sanitizeText(req.body?.phone, 40);
  const email = sanitizeText(req.body?.email, 160);
  const location = sanitizeText(req.body?.location, 120);
  const message = sanitizeText(req.body?.message, 2000);

  if (name.length < 2) {
    res.status(400).json({ error: 'Indique o seu nome (mínimo 2 caracteres).' });
    return;
  }
  if (message.length < 10) {
    res.status(400).json({ error: 'Escreva uma mensagem com pelo menos 10 caracteres.' });
    return;
  }

  const entry: PublicMessage = {
    id: createId('msg'),
    type,
    name,
    phone,
    email,
    location,
    message,
    status: 'novo',
    createdAt: new Date().toISOString(),
  };

  db.messages.unshift(entry);
  if (db.messages.length > 500) {
    db.messages = db.messages.slice(0, 500);
  }
  saveDb(db);

  res.status(201).json({ ok: true, id: entry.id });
});

// ======================== AUTENTICAÇÃO ADMIN ========================

app.get('/api/admin/status', (req, res) => {
  const token = getBearerToken(req);
  const session = token ? activeSessions.get(token) : undefined;
  const authenticated = Boolean(session && session.expiresAt >= Date.now());
  const managedByEnv = getManagedByEnv();
  const needsSetup = !managedByEnv && !db.admin;

  res.json({
    needsSetup,
    authenticated,
    email: authenticated && session ? session.email : null,
    managedByEnv,
  });
});

app.post('/api/admin/setup', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`setup:${ip}`, 10, 15 * 60_000)) {
    res.status(429).json({ error: 'Demasiadas tentativas. Aguarde antes de tentar novamente.' });
    return;
  }
  if (getManagedByEnv() || db.admin) {
    res.status(403).json({ error: 'A conta de administração já foi configurada.' });
    return;
  }

  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email.includes('@') || email.length < 5) {
    res.status(400).json({ error: 'Indique um endereço de e-mail válido.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'A palavra-passe deve ter pelo menos 8 caracteres.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  db.admin = {
    email,
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
  };
  saveDb(db);

  const session = issueSession(email);
  res.status(201).json({
    token: session.token,
    email: session.email,
  });
});

app.post('/api/admin/login', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`login:${ip}`, 10, 15 * 60_000)) {
    res.status(429).json({ error: 'Demasiadas tentativas de login. Tente novamente dentro de alguns minutos.' });
    return;
  }

  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (getManagedByEnv()) {
    const emailMatches = ENV_ADMIN_EMAIL ? constantTimeEquals(email, ENV_ADMIN_EMAIL) : true;
    const passMatches = constantTimeEquals(password, ENV_ADMIN_PASSWORD);
    if (!emailMatches || !passMatches) {
      res.status(401).json({ error: 'Credenciais inválidas.' });
      return;
    }
    const session = issueSession(email || ENV_ADMIN_EMAIL || 'admin@echpro.mz');
    res.json({ token: session.token, email: session.email });
    return;
  }

  if (!db.admin) {
    res.status(400).json({ error: 'Configure primeiro a conta de administração.' });
    return;
  }

  const emailOk = constantTimeEquals(email, db.admin.email);
  const passOk = verifyPassword(password, db.admin.salt, db.admin.passwordHash);
  if (!emailOk || !passOk) {
    res.status(401).json({ error: 'E-mail ou palavra-passe incorrectos.' });
    return;
  }

  const session = issueSession(db.admin.email);
  res.json({ token: session.token, email: session.email });
});

app.post('/api/admin/logout', (req, res) => {
  const token = getBearerToken(req);
  if (token) activeSessions.delete(token);
  res.json({ ok: true });
});

// ======================== ROTAS PROTEGIDAS ADMIN ========================

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  res.json({
    live: db.live,
    videos: [...db.videos].sort((a, b) => b.date.localeCompare(a.date)),
    news: [...db.news].sort((a, b) => b.date.localeCompare(a.date)),
    schedule: db.schedule,
    ads: db.ads,
    messages: db.messages,
    stats: db.stats,
  });
});

app.put('/api/admin/live', requireAdmin, (req, res) => {
  const body = req.body || {};
  const isLive = Boolean(body.isLive);
  const activePlatform: VideoPlatform = body.activePlatform === 'facebook' ? 'facebook' : 'youtube';
  const youtubeUrl = sanitizeText(body.youtubeUrl, 500);
  const facebookUrl = sanitizeText(body.facebookUrl, 500);

  if (youtubeUrl && !parseVideoUrl(youtubeUrl, 'youtube')) {
    res.status(400).json({ error: 'Ligação do YouTube inválida.' });
    return;
  }
  if (facebookUrl && !parseVideoUrl(facebookUrl, 'facebook')) {
    res.status(400).json({ error: 'Ligação do Facebook inválida.' });
    return;
  }

  const updated: LiveState = {
    isLive,
    activePlatform,
    youtubeUrl,
    facebookUrl,
    title: sanitizeText(body.title, 180) || db.live.title,
    description: sanitizeText(body.description, 600),
    nextProgramTitle: sanitizeText(body.nextProgramTitle, 160),
    nextProgramTime: sanitizeText(body.nextProgramTime, 80),
    nextProgramHost: sanitizeText(body.nextProgramHost, 120),
    updatedAt: new Date().toISOString(),
  };

  db.live = updated;
  saveDb(db);
  res.json(updated);
});

// Vídeos / Reportagens
app.post('/api/admin/videos', requireAdmin, (req, res) => {
  const body = req.body || {};
  const rawUrl = sanitizeText(body.url, 500);
  const parsed = parseVideoUrl(rawUrl);
  if (!parsed) {
    res.status(400).json({ error: 'Cole uma ligação válida do YouTube ou Facebook.' });
    return;
  }

  const title = sanitizeText(body.title, 200);
  if (title.length < 3) {
    res.status(400).json({ error: 'O título da reportagem é obrigatório.' });
    return;
  }

  const category = VALID_CATEGORIES.includes(body.category) ? (body.category as VideoCategory) : 'Sociedade';
  const rawThumb = sanitizeText(body.thumbnailUrl, 500);
  if (rawThumb && !isSafeHttpOrLocalUrl(rawThumb)) {
    res.status(400).json({ error: 'URL de miniatura inválido.' });
    return;
  }

  const video: VideoReport = {
    id: createId('vid'),
    title,
    description: sanitizeText(body.description, 1000),
    category,
    platform: parsed.platform,
    url: parsed.originalUrl,
    thumbnailUrl: rawThumb || parsed.thumbnailUrl || '/src/assets/images/hero_broadcast_studio_1797946882957.jpg',
    date: sanitizeText(body.date, 20) || new Date().toISOString().slice(0, 10),
    duration: sanitizeText(body.duration, 16) || '05:00',
    featured: Boolean(body.featured),
    views: 0,
    isSample: false,
    createdAt: new Date().toISOString(),
  };

  if (video.featured) {
    db.videos = db.videos.map((v) => ({ ...v, featured: false }));
  }

  db.videos.unshift(video);
  saveDb(db);
  res.status(201).json(video);
});

app.put('/api/admin/videos/:id', requireAdmin, (req, res) => {
  const index = db.videos.findIndex((v) => v.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Reportagem não encontrada.' });
    return;
  }

  const current = db.videos[index];
  const body = req.body || {};
  const rawUrl = body.url !== undefined ? sanitizeText(body.url, 500) : current.url;
  const parsed = parseVideoUrl(rawUrl);
  if (!parsed) {
    res.status(400).json({ error: 'Cole uma ligação válida do YouTube ou Facebook.' });
    return;
  }

  const rawThumb = body.thumbnailUrl !== undefined ? sanitizeText(body.thumbnailUrl, 500) : current.thumbnailUrl;
  if (rawThumb && !isSafeHttpOrLocalUrl(rawThumb)) {
    res.status(400).json({ error: 'URL de miniatura inválido.' });
    return;
  }

  const featured = body.featured !== undefined ? Boolean(body.featured) : current.featured;
  if (featured) {
    db.videos = db.videos.map((v) => ({ ...v, featured: false }));
  }

  const updated: VideoReport = {
    ...current,
    title: sanitizeText(body.title, 200) || current.title,
    description: body.description !== undefined ? sanitizeText(body.description, 1000) : current.description,
    category: VALID_CATEGORIES.includes(body.category) ? (body.category as VideoCategory) : current.category,
    platform: parsed.platform,
    url: parsed.originalUrl,
    thumbnailUrl: rawThumb || parsed.thumbnailUrl || current.thumbnailUrl,
    date: sanitizeText(body.date, 20) || current.date,
    duration: sanitizeText(body.duration, 16) || current.duration,
    featured,
    isSample: false,
  };

  db.videos[index] = updated;
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/videos/:id', requireAdmin, (req, res) => {
  const before = db.videos.length;
  db.videos = db.videos.filter((v) => v.id !== req.params.id);
  if (db.videos.length === before) {
    res.status(404).json({ error: 'Reportagem não encontrada.' });
    return;
  }
  saveDb(db);
  res.json({ ok: true });
});

// Notícias
app.post('/api/admin/news', requireAdmin, (req, res) => {
  const body = req.body || {};
  const title = sanitizeText(body.title, 200);
  const content = sanitizeText(body.content, 6000);
  if (title.length < 3 || content.length < 10) {
    res.status(400).json({ error: 'Título e texto da notícia são obrigatórios.' });
    return;
  }

  const imageUrl = sanitizeText(body.imageUrl, 500);
  if (imageUrl && !isSafeHttpOrLocalUrl(imageUrl)) {
    res.status(400).json({ error: 'URL de imagem inválido.' });
    return;
  }

  const article: NewsArticle = {
    id: createId('not'),
    title,
    summary: sanitizeText(body.summary, 400) || content.slice(0, 160),
    content,
    category: VALID_CATEGORIES.includes(body.category) ? (body.category as VideoCategory) : 'Sociedade',
    imageUrl: imageUrl || '/src/assets/images/maxixe_bay_news_1797946882073.jpg',
    author: sanitizeText(body.author, 120) || 'Redacção echpro ei tv',
    date: sanitizeText(body.date, 20) || new Date().toISOString().slice(0, 10),
    readTime: sanitizeText(body.readTime, 20) || '2 min',
    breaking: Boolean(body.breaking),
    isSample: false,
    createdAt: new Date().toISOString(),
  };

  db.news.unshift(article);
  saveDb(db);
  res.status(201).json(article);
});

app.put('/api/admin/news/:id', requireAdmin, (req, res) => {
  const index = db.news.findIndex((n) => n.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Notícia não encontrada.' });
    return;
  }
  const current = db.news[index];
  const body = req.body || {};
  const imageUrl = body.imageUrl !== undefined ? sanitizeText(body.imageUrl, 500) : current.imageUrl;
  if (imageUrl && !isSafeHttpOrLocalUrl(imageUrl)) {
    res.status(400).json({ error: 'URL de imagem inválido.' });
    return;
  }

  const updated: NewsArticle = {
    ...current,
    title: sanitizeText(body.title, 200) || current.title,
    summary: body.summary !== undefined ? sanitizeText(body.summary, 400) : current.summary,
    content: body.content !== undefined ? sanitizeText(body.content, 6000) : current.content,
    category: VALID_CATEGORIES.includes(body.category) ? (body.category as VideoCategory) : current.category,
    imageUrl: imageUrl || current.imageUrl,
    author: sanitizeText(body.author, 120) || current.author,
    date: sanitizeText(body.date, 20) || current.date,
    readTime: sanitizeText(body.readTime, 20) || current.readTime,
    breaking: body.breaking !== undefined ? Boolean(body.breaking) : current.breaking,
    isSample: false,
  };

  db.news[index] = updated;
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/news/:id', requireAdmin, (req, res) => {
  const before = db.news.length;
  db.news = db.news.filter((n) => n.id !== req.params.id);
  if (db.news.length === before) {
    res.status(404).json({ error: 'Notícia não encontrada.' });
    return;
  }
  saveDb(db);
  res.json({ ok: true });
});

// Programação
app.post('/api/admin/schedule', requireAdmin, (req, res) => {
  const body = req.body || {};
  const day = VALID_DAYS.includes(body.day) ? (body.day as DayOfWeek) : 'Segunda';
  const programName = sanitizeText(body.programName, 160);
  const startTime = sanitizeText(body.startTime, 10);
  const endTime = sanitizeText(body.endTime, 10);
  if (!programName || !startTime || !endTime) {
    res.status(400).json({ error: 'Dia, horários e nome do programa são obrigatórios.' });
    return;
  }

  const item: ScheduleItem = {
    id: createId('sch'),
    day,
    startTime,
    endTime,
    programName,
    description: sanitizeText(body.description, 400),
    host: sanitizeText(body.host, 120) || 'Equipa echpro ei tv',
    isSample: false,
  };
  db.schedule.push(item);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/schedule/:id', requireAdmin, (req, res) => {
  const index = db.schedule.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Programa não encontrado.' });
    return;
  }
  const current = db.schedule[index];
  const body = req.body || {};
  const updated: ScheduleItem = {
    ...current,
    day: VALID_DAYS.includes(body.day) ? (body.day as DayOfWeek) : current.day,
    startTime: sanitizeText(body.startTime, 10) || current.startTime,
    endTime: sanitizeText(body.endTime, 10) || current.endTime,
    programName: sanitizeText(body.programName, 160) || current.programName,
    description: body.description !== undefined ? sanitizeText(body.description, 400) : current.description,
    host: sanitizeText(body.host, 120) || current.host,
    isSample: false,
  };
  db.schedule[index] = updated;
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/schedule/:id', requireAdmin, (req, res) => {
  const before = db.schedule.length;
  db.schedule = db.schedule.filter((s) => s.id !== req.params.id);
  if (db.schedule.length === before) {
    res.status(404).json({ error: 'Programa não encontrado.' });
    return;
  }
  saveDb(db);
  res.json({ ok: true });
});

// Publicidade
app.post('/api/admin/ads', requireAdmin, (req, res) => {
  const body = req.body || {};
  const advertiserName = sanitizeText(body.advertiserName, 140);
  const tagline = sanitizeText(body.tagline, 200);
  if (!advertiserName || !tagline) {
    res.status(400).json({ error: 'Nome do anunciante e destaque são obrigatórios.' });
    return;
  }
  const imageUrl = sanitizeText(body.imageUrl, 500);
  const targetUrl = sanitizeText(body.targetUrl, 500);
  if (imageUrl && !isSafeHttpOrLocalUrl(imageUrl)) {
    res.status(400).json({ error: 'URL de imagem inválido.' });
    return;
  }
  if (targetUrl && targetUrl !== '#participacao' && !isSafeHttpOrLocalUrl(targetUrl)) {
    res.status(400).json({ error: 'URL de destino inválido.' });
    return;
  }

  const ad: AdSlot = {
    id: createId('ad'),
    advertiserName,
    tagline,
    description: sanitizeText(body.description, 400),
    imageUrl: imageUrl || '/src/assets/images/maxixe_bay_news_1797946882073.jpg',
    contactPhone: sanitizeText(body.contactPhone, 40) || '+258 827473434',
    targetUrl: targetUrl || '#participacao',
    placement: body.placement === 'lateral' ? 'lateral' : 'banner',
    active: body.active !== undefined ? Boolean(body.active) : true,
    impressions: 0,
    clicks: 0,
    isSample: false,
  };
  db.ads.unshift(ad);
  saveDb(db);
  res.status(201).json(ad);
});

app.put('/api/admin/ads/:id', requireAdmin, (req, res) => {
  const index = db.ads.findIndex((a) => a.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Anúncio não encontrado.' });
    return;
  }
  const current = db.ads[index];
  const body = req.body || {};
  const imageUrl = body.imageUrl !== undefined ? sanitizeText(body.imageUrl, 500) : current.imageUrl;
  const targetUrl = body.targetUrl !== undefined ? sanitizeText(body.targetUrl, 500) : current.targetUrl;
  if (imageUrl && !isSafeHttpOrLocalUrl(imageUrl)) {
    res.status(400).json({ error: 'URL de imagem inválido.' });
    return;
  }
  if (targetUrl && targetUrl !== '#participacao' && !isSafeHttpOrLocalUrl(targetUrl)) {
    res.status(400).json({ error: 'URL de destino inválido.' });
    return;
  }

  const updated: AdSlot = {
    ...current,
    advertiserName: sanitizeText(body.advertiserName, 140) || current.advertiserName,
    tagline: sanitizeText(body.tagline, 200) || current.tagline,
    description: body.description !== undefined ? sanitizeText(body.description, 400) : current.description,
    imageUrl: imageUrl || current.imageUrl,
    contactPhone: sanitizeText(body.contactPhone, 40) || current.contactPhone,
    targetUrl: targetUrl || current.targetUrl,
    placement: body.placement === 'lateral' ? 'lateral' : body.placement === 'banner' ? 'banner' : current.placement,
    active: body.active !== undefined ? Boolean(body.active) : current.active,
    isSample: false,
  };
  db.ads[index] = updated;
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/ads/:id', requireAdmin, (req, res) => {
  const before = db.ads.length;
  db.ads = db.ads.filter((a) => a.id !== req.params.id);
  if (db.ads.length === before) {
    res.status(404).json({ error: 'Anúncio não encontrado.' });
    return;
  }
  saveDb(db);
  res.json({ ok: true });
});

// Mensagens do público
app.put('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const index = db.messages.findIndex((m) => m.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Mensagem não encontrada.' });
    return;
  }
  const status = sanitizeText(req.body?.status, 20) as MessageStatus;
  if (!VALID_MESSAGE_STATUSES.includes(status)) {
    res.status(400).json({ error: 'Estado inválido.' });
    return;
  }
  db.messages[index] = { ...db.messages[index], status };
  saveDb(db);
  res.json(db.messages[index]);
});

app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const before = db.messages.length;
  db.messages = db.messages.filter((m) => m.id !== req.params.id);
  if (db.messages.length === before) {
    res.status(404).json({ error: 'Mensagem não encontrada.' });
    return;
  }
  saveDb(db);
  res.json({ ok: true });
});

// Injecção dinâmica de meta tags SEO / OpenGraph para partilha individual de vídeos e notícias
function injectMetaTags(html: string, req: Request): string {
  const videoId = typeof req.query.video === 'string' ? req.query.video : null;
  const newsId = typeof req.query.noticia === 'string' ? req.query.noticia : null;
  const baseUrl = (process.env.APP_URL || '').replace(/\/+$/, '');

  let title = 'echpro ei tv — Televisão Digital de Maxixe, Inhambane';
  let description =
    'Assista às transmissões em directo, reportagens em vídeo e notícias locais de Maxixe e Inhambane na echpro ei tv.';
  let image = '/src/assets/images/hero_broadcast_studio_1797946882957.jpg';
  let ogType = 'website';

  if (videoId) {
    const found = db.videos.find((v) => v.id === videoId);
    if (found) {
      title = `${found.title} — echpro ei tv`;
      description = found.description.slice(0, 155);
      image = found.thumbnailUrl || image;
      ogType = 'video.other';
    }
  } else if (newsId) {
    const found = db.news.find((n) => n.id === newsId);
    if (found) {
      title = `${found.title} — echpro ei tv`;
      description = found.summary.slice(0, 155);
      image = found.imageUrl || image;
      ogType = 'article';
    }
  }

  const absoluteImage = image.startsWith('http') ? image : baseUrl ? `${baseUrl}${image}` : image;
  const safeTitle = escapeHtmlAttr(title);
  const safeDesc = escapeHtmlAttr(description);
  const safeImage = escapeHtmlAttr(absoluteImage);

  return html
    .replace(/<title>.*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${ogType}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${safeImage}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${safeImage}" />`
    );
}

async function startServer(): Promise<void> {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const templatePath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        const html = injectMetaTags(template, req);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { index: false }));
    app.use('*', (req, res) => {
      const indexPath = path.resolve(distPath, 'index.html');
      const template = fs.readFileSync(indexPath, 'utf-8');
      const html = injectMetaTags(template, req);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`echpro ei tv server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

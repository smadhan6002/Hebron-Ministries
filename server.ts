import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';

interface AdminCredential {
  salt: string;
  hash: string;
  updatedAt: string;
}

interface StoredSong {
  id: string;
  title: string;
  titleTa: string;
  youtubeId: string;
  url: string;
  createdAt: string;
}

interface StoredPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  captionTa: string;
  subtitle: string;
  subtitleTa: string;
  uploadedFilename?: string;
  createdAt: string;
}

interface StoredPromiseQuote {
  id: string;
  imageSrc?: string;
  uploadedFilename?: string;
  reference: string;
  referenceTa: string;
  verse: string;
  verseTa: string;
  focus: string;
  focusTa: string;
  reflection: string;
  reflectionTa: string;
  createdAt: string;
}

interface StoredSermon {
  id: string;
  youtubeId: string;
  url: string;
  label: string;
  labelTa: string;
  titlePlaceholder: string;
  titlePlaceholderTa: string;
  speakerPlaceholder: string;
  speakerPlaceholderTa: string;
  datePlaceholder: string;
  datePlaceholderTa: string;
  createdAt: string;
}

interface StoredTestimony {
  id: string;
  authorName: string;
  location: string;
  quote: string;
  createdAt: string;
}

interface StoredEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  createdAt: string;
}

interface StoredBranch {
  id: string;
  name: string;
  nameTa: string;
  address: string;
  addressTa: string;
  city: string;
  cityTa: string;
  phone?: string;
  serviceTimingPlaceholder?: string;
  serviceTimingPlaceholderTa?: string;
  createdAt: string;
}

interface SiteSettings {
  churchName?: string;
  mottoVerse?: string;
  mottoVerseTa?: string;
  mottoReference?: string;
  mottoReferenceTa?: string;
  phoneDisplay?: string;
  email?: string;
  address?: string;
  ministriesAddress?: string;
  ministriesPhone?: string;
  servicesHeading?: string;
  servicesIntro?: string;
  service1Label?: string;
  service1Timing?: string;
  service1Note?: string;
  service2Label?: string;
  service2Timing?: string;
  service2Note?: string;
  service3Label?: string;
  service3Timing?: string;
  service3Note?: string;
  pastorName?: string;
  pastorDesignation?: string;
  pastorBio?: string;
  ministriesTitle?: string;
  ministriesDescription?: string;
  magazineTitle?: string;
  magazineDescription?: string;
  hlcTitle?: string;
  hlcDescription?: string;
  ministriesPageHeading?: string;
  ministriesPageIntro?: string;
  testimoniesHeading?: string;
  contactHeading?: string;
  contactIntro?: string;
  offeringHeading?: string;
  offeringIntro?: string;
  whatsappNumber?: string;
  churchLogoImage?: string;
  pastorPortraitImage?: string;
  familyPhotoImage?: string;
  hlcImage?: string;
  magazineCoverImage?: string;
}

interface ChurchAdminStore {
  credential: AdminCredential | null;
  songs: StoredSong[];
  photos: StoredPhoto[];
  promises: StoredPromiseQuote[];
  sermons: StoredSermon[];
  testimonies: StoredTestimony[];
  events: StoredEvent[];
  branches: StoredBranch[];
  settings: SiteSettings;
}

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'hebron-castle-church-data')
  : path.resolve(process.cwd(), 'server-data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_FILE = path.resolve(DATA_DIR, 'church-admin-store.json');
const ENV_ADMIN_PASSCODE = process.env.ADMIN_PASSCODE?.trim() ?? '';
const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() ||
  (ENV_ADMIN_PASSCODE
    ? crypto
        .createHash('sha256')
        .update(`hebron-castle-church-session:${ENV_ADMIN_PASSCODE}`)
        .digest('hex')
    : crypto.randomBytes(32).toString('hex'));
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'music.youtube.com',
]);

const revokedTokens = new Set<string>();

function ensureStorageReady(): void {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readStore(): ChurchAdminStore {
  ensureStorageReady();
  if (!fs.existsSync(STORE_FILE)) {
    return {
      credential: null,
      songs: [],
      photos: [],
      promises: [],
      sermons: [],
      testimonies: [],
      events: [],
      branches: [],
      settings: {},
    };
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ChurchAdminStore>;
    return {
      credential: parsed.credential ?? null,
      songs: Array.isArray(parsed.songs) ? parsed.songs : [],
      photos: Array.isArray(parsed.photos) ? parsed.photos : [],
      promises: Array.isArray(parsed.promises) ? parsed.promises : [],
      sermons: Array.isArray(parsed.sermons) ? parsed.sermons : [],
      testimonies: Array.isArray(parsed.testimonies) ? parsed.testimonies : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      branches: Array.isArray(parsed.branches) ? parsed.branches : [],
      settings: parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {},
    };
  } catch {
    return {
      credential: null,
      songs: [],
      photos: [],
      promises: [],
      sermons: [],
      testimonies: [],
      events: [],
      branches: [],
      settings: {},
    };
  }
}

function writeStore(next: ChurchAdminStore): void {
  ensureStorageReady();
  const tempFile = `${STORE_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(tempFile, STORE_FILE);
}

function getEnvPasscode(): string {
  return ENV_ADMIN_PASSCODE;
}

function hashPasswordScrypt(password: string): AdminCredential {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return {
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  };
}

function verifyScrypt(password: string, credential: AdminCredential): boolean {
  try {
    const expected = Buffer.from(credential.hash, 'hex');
    const derived = crypto.scryptSync(password, credential.salt, 64);
    if (expected.length !== derived.length) return false;
    return crypto.timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}

function verifyPlainSecretTimingSafe(candidate: string, expectedSecret: string): boolean {
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const expectedDigest = crypto.createHash('sha256').update(expectedSecret).digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'hebron-admin',
      jti: crypto.randomUUID(),
      exp: Date.now() + TOKEN_TTL_MS,
    }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifySessionToken(token: string): boolean {
  if (!token || revokedTokens.has(token)) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  if (!payload || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    return (
      decoded.sub === 'hebron-admin' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return '';
  return authHeader.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Unauthorized. Please sign in as admin.' });
    return;
  }
  next();
}

function parseYouTubeUrl(rawUrl: string): { youtubeId: string; normalizedUrl: string } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(hostname)) {
    return null;
  }

  let candidateId = '';
  if (hostname === 'youtu.be') {
    candidateId = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
  } else {
    const queryId = parsed.searchParams.get('v');
    if (queryId) {
      candidateId = queryId;
    } else {
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live')
      ) {
        candidateId = segments[1] ?? '';
      }
    }
  }

  if (!/^[A-Za-z0-9_-]{11}$/.test(candidateId)) {
    return null;
  }

  return {
    youtubeId: candidateId,
    normalizedUrl: `https://www.youtube.com/watch?v=${candidateId}`,
  };
}

function validateSafeImageUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 1000) return null;
  if (/[\u0000-\u001F\s]/.test(trimmed)) return null;

  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/uploads/')) {
    if (trimmed.includes('..') || trimmed.includes('\\')) return null;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function detectImageExtension(buffer: Buffer): 'png' | 'jpg' | 'webp' | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function saveUploadedPhoto(dataUrl: string): { src: string; filename: string } | null {
  const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(
    dataUrl.trim()
  );
  if (!match) return null;

  const base64Body = match[2];
  const buffer = Buffer.from(base64Body, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    return null;
  }

  const ext = detectImageExtension(buffer);
  if (!ext) return null;

  ensureStorageReady();
  const filename = `${crypto.randomUUID()}.${ext}`;
  const destination = path.resolve(UPLOADS_DIR, filename);
  if (!destination.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }

  fs.writeFileSync(destination, buffer);
  return {
    src: `/uploads/${filename}`,
    filename,
  };
}

function removeUploadedFileIfSafe(filename?: string): void {
  if (!filename || !/^[a-f0-9-]+\.(png|jpg|jpeg|webp)$/i.test(filename)) {
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return;
  }
  if (fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
}

export function createApiApp(): express.Express {
  ensureStorageReady();
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '8mb' }));

  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!/^[a-f0-9-]+\.(png|jpg|jpeg|webp)$/i.test(filename)) {
      res.status(404).end();
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  // Public content feed merged into Songs, Sanctuary Carousel & Daily Promise Archive
  app.get('/api/content', (_req: Request, res: Response) => {
    const store = readStore();
    res.json({
      songs: store.songs,
      photos: store.photos.map(({ uploadedFilename: _ignored, ...rest }) => rest),
      promises: store.promises.map(({ uploadedFilename: _ignored, ...rest }) => rest),
      sermons: store.sermons,
      testimonies: store.testimonies,
      events: store.events,
      branches: store.branches,
      settings: store.settings,
    });
  });

  // Auth status probe (never reveals secrets or hashes)
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envPasscode = getEnvPasscode();
    const store = readStore();
    const envConfigured = envPasscode.length > 0;
    const configured = envConfigured || store.credential !== null;
    const token = extractBearerToken(req);

    res.json({
      configured,
      envConfigured,
      authenticated: verifySessionToken(token),
    });
  });

  // One-time first-run admin setup when ADMIN_PASSCODE env var is not configured
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (getEnvPasscode().length > 0) {
      res.status(409).json({
        error: 'Admin passcode is managed via environment configuration.',
      });
      return;
    }

    const store = readStore();
    if (store.credential !== null) {
      res.status(409).json({
        error: 'Admin password has already been claimed. Please sign in.',
      });
      return;
    }

    const rawPassword =
      typeof req.body?.password === 'string' ? req.body.password : '';
    if (rawPassword.length < 8 || rawPassword.length > 128) {
      res.status(400).json({
        error: 'Admin password must be between 8 and 128 characters.',
      });
      return;
    }

    const nextStore: ChurchAdminStore = {
      ...store,
      credential: hashPasswordScrypt(rawPassword),
    };
    writeStore(nextStore);

    res.status(201).json({
      token: createSessionToken(),
      expiresInHours: 8,
    });
  });

  // Admin Login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const rawPassword =
      typeof req.body?.password === 'string' ? req.body.password : '';
    if (!rawPassword) {
      res.status(400).json({ error: 'Please enter the admin password.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    const store = readStore();

    if (envPasscode.length > 0) {
      if (!verifyPlainSecretTimingSafe(rawPassword, envPasscode)) {
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }
      res.json({ token: createSessionToken(), expiresInHours: 8 });
      return;
    }

    if (!store.credential) {
      res.status(400).json({
        error: 'Admin password has not been set up yet. Complete initial setup first.',
      });
      return;
    }

    if (!verifyScrypt(rawPassword, store.credential)) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }

    res.json({ token: createSessionToken(), expiresInHours: 8 });
  });

  app.post('/api/admin/logout', requireAdmin, (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      revokedTokens.add(token);
    }
    res.json({ ok: true });
  });

  // Protected Song Management Routes
  app.post('/api/admin/songs', requireAdmin, (req: Request, res: Response) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const titleTa =
      typeof req.body?.titleTa === 'string' ? req.body.titleTa.trim() : '';
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';

    if (title.length < 2 || title.length > 140) {
      res.status(400).json({ error: 'Song name must be between 2 and 140 characters.' });
      return;
    }

    if (titleTa.length > 140) {
      res.status(400).json({ error: 'Tamil song name must not exceed 140 characters.' });
      return;
    }

    const parsedYt = parseYouTubeUrl(url);
    if (!parsedYt) {
      res.status(400).json({
        error: 'Please enter a valid YouTube song link (youtube.com or youtu.be).',
      });
      return;
    }

    const store = readStore();
    const song: StoredSong = {
      id: `custom-song-${crypto.randomUUID()}`,
      title,
      titleTa: titleTa || title,
      youtubeId: parsedYt.youtubeId,
      url: parsedYt.normalizedUrl,
      createdAt: new Date().toISOString(),
    };

    writeStore({
      ...store,
      songs: [song, ...store.songs],
    });

    res.status(201).json({ song });
  });

  app.delete('/api/admin/songs/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const store = readStore();
    const exists = store.songs.some((item) => item.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Song not found in admin entries.' });
      return;
    }

    writeStore({
      ...store,
      songs: store.songs.filter((item) => item.id !== id),
    });

    res.json({ ok: true });
  });

  // Protected Photo Management Routes
  app.post('/api/admin/photos', requireAdmin, (req: Request, res: Response) => {
    const caption =
      typeof req.body?.caption === 'string' ? req.body.caption.trim() : '';
    const subtitle =
      typeof req.body?.subtitle === 'string' ? req.body.subtitle.trim() : '';
    const alt = typeof req.body?.alt === 'string' ? req.body.alt.trim() : '';
    const imageUrl =
      typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
    const imageDataUrl =
      typeof req.body?.imageDataUrl === 'string' ? req.body.imageDataUrl.trim() : '';

    if (caption.length < 2 || caption.length > 140) {
      res.status(400).json({ error: 'Photo title must be between 2 and 140 characters.' });
      return;
    }

    if (subtitle.length > 140 || alt.length > 200) {
      res.status(400).json({ error: 'Subtitle or alt text exceeds length limits.' });
      return;
    }

    let finalSrc: string | null = null;
    let uploadedFilename: string | undefined;

    if (imageDataUrl) {
      const saved = saveUploadedPhoto(imageDataUrl);
      if (!saved) {
        res.status(400).json({
          error: 'Invalid image file. Upload a valid PNG, JPG, or WebP image under 5 MB.',
        });
        return;
      }
      finalSrc = saved.src;
      uploadedFilename = saved.filename;
    } else if (imageUrl) {
      finalSrc = validateSafeImageUrl(imageUrl);
      if (!finalSrc) {
        res.status(400).json({
          error: 'Please provide a valid http(s) image URL or /assets/... path.',
        });
        return;
      }
    } else {
      res.status(400).json({ error: 'Please upload a photo or provide an image URL.' });
      return;
    }

    const store = readStore();
    const photo: StoredPhoto = {
      id: `custom-photo-${crypto.randomUUID()}`,
      src: finalSrc,
      alt: alt || caption,
      caption,
      captionTa: caption,
      subtitle: subtitle || 'Hebron Castle Church · Chennai',
      subtitleTa: subtitle || 'Hebron Castle Church · சென்னை',
      ...(uploadedFilename ? { uploadedFilename } : {}),
      createdAt: new Date().toISOString(),
    };

    writeStore({
      ...store,
      photos: [photo, ...store.photos],
    });

    const { uploadedFilename: _ignored, ...publicPhoto } = photo;
    res.status(201).json({ photo: publicPhoto });
  });

  app.delete('/api/admin/photos/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const store = readStore();
    const target = store.photos.find((item) => item.id === id);
    if (!target) {
      res.status(404).json({ error: 'Photo not found in admin entries.' });
      return;
    }

    removeUploadedFileIfSafe(target.uploadedFilename);

    writeStore({
      ...store,
      photos: store.photos.filter((item) => item.id !== id),
    });

    res.json({ ok: true });
  });

  // Protected Daily Promise Archive Quote Routes
  app.post('/api/admin/promises', requireAdmin, (req: Request, res: Response) => {
    const reference =
      typeof req.body?.reference === 'string' ? req.body.reference.trim() : '';
    const referenceTa =
      typeof req.body?.referenceTa === 'string' ? req.body.referenceTa.trim() : '';
    const verse =
      typeof req.body?.verse === 'string' ? req.body.verse.trim() : '';
    const verseTa =
      typeof req.body?.verseTa === 'string' ? req.body.verseTa.trim() : '';
    const focus =
      typeof req.body?.focus === 'string' ? req.body.focus.trim() : '';
    const focusTa =
      typeof req.body?.focusTa === 'string' ? req.body.focusTa.trim() : '';
    const reflection =
      typeof req.body?.reflection === 'string' ? req.body.reflection.trim() : '';
    const reflectionTa =
      typeof req.body?.reflectionTa === 'string' ? req.body.reflectionTa.trim() : '';
    const imageUrl =
      typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
    const imageDataUrl =
      typeof req.body?.imageDataUrl === 'string' ? req.body.imageDataUrl.trim() : '';

    let imageSrc: string | undefined;
    let uploadedFilename: string | undefined;

    if (imageDataUrl) {
      const saved = saveUploadedPhoto(imageDataUrl);
      if (!saved) {
        res.status(400).json({
          error: 'Invalid image file. Upload a valid PNG, JPG, or WebP image under 5 MB.',
        });
        return;
      }
      imageSrc = saved.src;
      uploadedFilename = saved.filename;
    } else if (imageUrl) {
      const validated = validateSafeImageUrl(imageUrl);
      if (!validated) {
        res.status(400).json({
          error: 'Please provide a valid http(s) image URL or /assets/... path.',
        });
        return;
      }
      imageSrc = validated;
    }

    if (!imageSrc) {
      if (reference.length < 2 || reference.length > 100) {
        res.status(400).json({
          error: 'Please upload a Promise Word image or enter a Scripture reference (2–100 characters).',
        });
        return;
      }

      if (verse.length < 5 || verse.length > 800) {
        res.status(400).json({
          error: 'Promise quote verse must be between 5 and 800 characters.',
        });
        return;
      }
    }

    if (
      reference.length > 100 ||
      referenceTa.length > 120 ||
      verse.length > 800 ||
      verseTa.length > 900 ||
      focus.length > 140 ||
      focusTa.length > 140 ||
      reflection.length > 500 ||
      reflectionTa.length > 600
    ) {
      res.status(400).json({
        error: 'One or more Promise Word fields exceed maximum length limits.',
      });
      return;
    }

    const store = readStore();
    const cleanReference = reference || 'Daily Promise Word';
    const cleanFocus = focus || 'Daily Promise Word';
    const cleanReflection =
      reflection ||
      'Stand firmly on God’s faithful promise for your family and sanctuary fellowship today.';

    const promise: StoredPromiseQuote = {
      id: `custom-promise-${crypto.randomUUID()}`,
      ...(imageSrc ? { imageSrc } : {}),
      ...(uploadedFilename ? { uploadedFilename } : {}),
      reference: cleanReference,
      referenceTa: referenceTa || (reference ? reference : 'தினசரி வாக்குத்தத்த வார்த்தை'),
      verse,
      verseTa: verseTa || verse,
      focus: cleanFocus,
      focusTa: focusTa || cleanFocus,
      reflection: cleanReflection,
      reflectionTa: reflectionTa || cleanReflection,
      createdAt: new Date().toISOString(),
    };

    writeStore({
      ...store,
      promises: [promise, ...store.promises],
    });

    const { uploadedFilename: _ignored, ...publicPromise } = promise;
    res.status(201).json({ promise: publicPromise });
  });

  app.put('/api/admin/promises/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const store = readStore();
    const index = store.promises.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Promise Word quote not found in admin entries.' });
      return;
    }

    const existing = store.promises[index];
    const reference =
      typeof req.body?.reference === 'string' ? req.body.reference.trim() : '';
    const referenceTa =
      typeof req.body?.referenceTa === 'string' ? req.body.referenceTa.trim() : '';
    const verse =
      typeof req.body?.verse === 'string' ? req.body.verse.trim() : '';
    const verseTa =
      typeof req.body?.verseTa === 'string' ? req.body.verseTa.trim() : '';
    const focus =
      typeof req.body?.focus === 'string' ? req.body.focus.trim() : '';
    const focusTa =
      typeof req.body?.focusTa === 'string' ? req.body.focusTa.trim() : '';
    const reflection =
      typeof req.body?.reflection === 'string' ? req.body.reflection.trim() : '';
    const reflectionTa =
      typeof req.body?.reflectionTa === 'string' ? req.body.reflectionTa.trim() : '';
    const imageUrl =
      typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
    const imageDataUrl =
      typeof req.body?.imageDataUrl === 'string' ? req.body.imageDataUrl.trim() : '';

    let nextImageSrc = existing.imageSrc;
    let nextUploadedFilename = existing.uploadedFilename;

    if (imageDataUrl) {
      const saved = saveUploadedPhoto(imageDataUrl);
      if (!saved) {
        res.status(400).json({
          error: 'Invalid image file. Upload a valid PNG, JPG, or WebP image under 5 MB.',
        });
        return;
      }
      removeUploadedFileIfSafe(existing.uploadedFilename);
      nextImageSrc = saved.src;
      nextUploadedFilename = saved.filename;
    } else if (imageUrl) {
      const validated = validateSafeImageUrl(imageUrl);
      if (!validated) {
        res.status(400).json({
          error: 'Please provide a valid http(s) image URL or /assets/... path.',
        });
        return;
      }
      if (validated !== existing.imageSrc) {
        removeUploadedFileIfSafe(existing.uploadedFilename);
        nextUploadedFilename = undefined;
      }
      nextImageSrc = validated;
    }

    if (!nextImageSrc) {
      if (reference.length < 2 || reference.length > 100) {
        res.status(400).json({
          error: 'Scripture reference must be between 2 and 100 characters.',
        });
        return;
      }

      if (verse.length < 5 || verse.length > 800) {
        res.status(400).json({
          error: 'Promise quote verse must be between 5 and 800 characters.',
        });
        return;
      }
    }

    if (
      reference.length > 100 ||
      referenceTa.length > 120 ||
      verse.length > 800 ||
      verseTa.length > 900 ||
      focus.length > 140 ||
      focusTa.length > 140 ||
      reflection.length > 500 ||
      reflectionTa.length > 600
    ) {
      res.status(400).json({
        error: 'One or more Promise Word fields exceed maximum length limits.',
      });
      return;
    }

    const cleanReference = reference || existing.reference || 'Daily Promise Word';
    const cleanFocus = focus || existing.focus || 'Daily Promise Word';
    const cleanReflection =
      reflection ||
      existing.reflection ||
      'Stand firmly on God’s faithful promise for your family and sanctuary fellowship today.';

    const updated: StoredPromiseQuote = {
      ...existing,
      ...(nextImageSrc ? { imageSrc: nextImageSrc } : {}),
      ...(nextUploadedFilename ? { uploadedFilename: nextUploadedFilename } : {}),
      reference: cleanReference,
      referenceTa: referenceTa || (reference ? reference : existing.referenceTa || 'தினசரி வாக்குத்தத்த வார்த்தை'),
      verse: verse || existing.verse,
      verseTa: verseTa || verse || existing.verseTa,
      focus: cleanFocus,
      focusTa: focusTa || cleanFocus,
      reflection: cleanReflection,
      reflectionTa: reflectionTa || cleanReflection,
    };

    const nextPromises = [...store.promises];
    nextPromises[index] = updated;
    writeStore({ ...store, promises: nextPromises });

    const { uploadedFilename: _ignored, ...publicPromise } = updated;
    res.json({ promise: publicPromise });
  });

  app.delete('/api/admin/promises/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const store = readStore();
    const target = store.promises.find((item) => item.id === id);
    if (!target) {
      res.status(404).json({ error: 'Promise Word quote not found in admin entries.' });
      return;
    }

    removeUploadedFileIfSafe(target.uploadedFilename);

    writeStore({
      ...store,
      promises: store.promises.filter((item) => item.id !== id),
    });

    res.json({ ok: true });
  });

  // Protected Sermons Management Routes
  app.post('/api/admin/sermons', requireAdmin, (req: Request, res: Response) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const speaker =
      typeof req.body?.speaker === 'string' && req.body.speaker.trim()
        ? req.body.speaker.trim()
        : 'Bishop Rev. Dr. K. B. Edison';
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';

    if (title.length < 2 || title.length > 140) {
      res.status(400).json({ error: 'Sermon title must be between 2 and 140 characters.' });
      return;
    }

    const youtubeId = parseYouTubeUrl(rawUrl)?.youtubeId ?? null;
    if (!youtubeId) {
      res.status(400).json({ error: 'Please provide a valid YouTube sermon link.' });
      return;
    }

    const store = readStore();
    const sermon: StoredSermon = {
      id: `custom-sermon-${crypto.randomUUID()}`,
      youtubeId,
      url: `https://www.youtube.com/watch?v=${youtubeId}`,
      label: 'Sermon Broadcast',
      labelTa: 'தேவ செய்தி',
      titlePlaceholder: title,
      titlePlaceholderTa: title,
      speakerPlaceholder: speaker,
      speakerPlaceholderTa: speaker,
      datePlaceholder: 'Added via Admin',
      datePlaceholderTa: 'நிர்வாகியால் சேர்க்கப்பட்டது',
      createdAt: new Date().toISOString(),
    };

    writeStore({ ...store, sermons: [sermon, ...store.sermons] });
    res.status(201).json({ sermon });
  });

  app.delete('/api/admin/sermons/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const store = readStore();
    if (!store.sermons.some((item) => item.id === id)) {
      res.status(404).json({ error: 'Sermon not found in admin entries.' });
      return;
    }
    writeStore({ ...store, sermons: store.sermons.filter((item) => item.id !== id) });
    res.json({ ok: true });
  });

  // Protected Testimonies Management Routes
  app.post('/api/admin/testimonies', requireAdmin, (req: Request, res: Response) => {
    const authorName =
      typeof req.body?.authorName === 'string' ? req.body.authorName.trim() : '';
    const location =
      typeof req.body?.location === 'string' && req.body.location.trim()
        ? req.body.location.trim()
        : 'Chennai Congregation';
    const quote = typeof req.body?.quote === 'string' ? req.body.quote.trim() : '';

    if (authorName.length < 2 || authorName.length > 100) {
      res.status(400).json({ error: 'Name must be between 2 and 100 characters.' });
      return;
    }
    if (quote.length < 5 || quote.length > 1000) {
      res.status(400).json({ error: 'Testimony message must be between 5 and 1000 characters.' });
      return;
    }

    const store = readStore();
    const testimony: StoredTestimony = {
      id: `custom-testimony-${crypto.randomUUID()}`,
      authorName,
      location,
      quote,
      createdAt: new Date().toISOString(),
    };

    writeStore({ ...store, testimonies: [testimony, ...store.testimonies] });
    res.status(201).json({ testimony });
  });

  app.delete('/api/admin/testimonies/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const store = readStore();
    if (!store.testimonies.some((item) => item.id === id)) {
      res.status(404).json({ error: 'Testimony not found in admin entries.' });
      return;
    }
    writeStore({
      ...store,
      testimonies: store.testimonies.filter((item) => item.id !== id),
    });
    res.json({ ok: true });
  });

  // Protected Events & Announcements Routes
  app.post('/api/admin/events', requireAdmin, (req: Request, res: Response) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const date = typeof req.body?.date === 'string' ? req.body.date.trim() : '';
    const time = typeof req.body?.time === 'string' ? req.body.time.trim() : '';
    const location =
      typeof req.body?.location === 'string' && req.body.location.trim()
        ? req.body.location.trim()
        : 'Hebron Castle Church Sanctuary';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : '';

    if (title.length < 2 || title.length > 140) {
      res.status(400).json({ error: 'Event title must be between 2 and 140 characters.' });
      return;
    }
    if (!date) {
      res.status(400).json({ error: 'Please enter the event date.' });
      return;
    }

    const store = readStore();
    const event: StoredEvent = {
      id: `custom-event-${crypto.randomUUID()}`,
      title,
      date: date.slice(0, 80),
      time: time.slice(0, 80),
      location: location.slice(0, 140),
      description: description.slice(0, 500),
      createdAt: new Date().toISOString(),
    };

    writeStore({ ...store, events: [event, ...store.events] });
    res.status(201).json({ event });
  });

  app.delete('/api/admin/events/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const store = readStore();
    if (!store.events.some((item) => item.id === id)) {
      res.status(404).json({ error: 'Event not found in admin entries.' });
      return;
    }
    writeStore({ ...store, events: store.events.filter((item) => item.id !== id) });
    res.json({ ok: true });
  });

  // Protected Branch Churches Routes
  app.post('/api/admin/branches', requireAdmin, (req: Request, res: Response) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const address = typeof req.body?.address === 'string' ? req.body.address.trim() : '';
    const city = typeof req.body?.city === 'string' ? req.body.city.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const timing = typeof req.body?.timing === 'string' ? req.body.timing.trim() : '';

    if (name.length < 2 || name.length > 140) {
      res.status(400).json({ error: 'Branch name must be between 2 and 140 characters.' });
      return;
    }
    if (address.length < 3 || address.length > 250) {
      res.status(400).json({ error: 'Branch address must be between 3 and 250 characters.' });
      return;
    }

    const store = readStore();
    const branch: StoredBranch = {
      id: `custom-branch-${crypto.randomUUID()}`,
      name,
      nameTa: name,
      address,
      addressTa: address,
      city: city || 'Tamil Nadu',
      cityTa: city || 'தமிழ்நாடு',
      ...(phone ? { phone: phone.slice(0, 40) } : {}),
      ...(timing
        ? {
            serviceTimingPlaceholder: timing.slice(0, 120),
            serviceTimingPlaceholderTa: timing.slice(0, 120),
          }
        : {}),
      createdAt: new Date().toISOString(),
    };

    writeStore({ ...store, branches: [branch, ...store.branches] });
    res.status(201).json({ branch });
  });

  app.delete('/api/admin/branches/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const store = readStore();
    if (!store.branches.some((item) => item.id === id)) {
      res.status(404).json({ error: 'Branch not found in admin entries.' });
      return;
    }
    writeStore({ ...store, branches: store.branches.filter((item) => item.id !== id) });
    res.json({ ok: true });
  });

  // Protected Site Settings Route
  app.put('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
    const pickStr = (val: unknown, max = 300) =>
      typeof val === 'string' ? val.trim().slice(0, max) : undefined;

    const store = readStore();
    const nextSettings: SiteSettings = {
      ...store.settings,
      churchName: pickStr(req.body?.churchName, 120),
      mottoVerse: pickStr(req.body?.mottoVerse, 400),
      mottoVerseTa: pickStr(req.body?.mottoVerseTa, 400),
      mottoReference: pickStr(req.body?.mottoReference, 100),
      mottoReferenceTa: pickStr(req.body?.mottoReferenceTa, 100),
      phoneDisplay: pickStr(req.body?.phoneDisplay, 40),
      email: pickStr(req.body?.email, 120),
      address: pickStr(req.body?.address, 250),
      ministriesAddress: pickStr(req.body?.ministriesAddress, 250),
      ministriesPhone: pickStr(req.body?.ministriesPhone, 40),
      servicesHeading: pickStr(req.body?.servicesHeading, 120),
      servicesIntro: pickStr(req.body?.servicesIntro, 400),
      service1Label: pickStr(req.body?.service1Label, 80),
      service1Timing: pickStr(req.body?.service1Timing, 80),
      service1Note: pickStr(req.body?.service1Note, 300),
      service2Label: pickStr(req.body?.service2Label, 80),
      service2Timing: pickStr(req.body?.service2Timing, 80),
      service2Note: pickStr(req.body?.service2Note, 300),
      service3Label: pickStr(req.body?.service3Label, 80),
      service3Timing: pickStr(req.body?.service3Timing, 80),
      service3Note: pickStr(req.body?.service3Note, 300),
      pastorName: pickStr(req.body?.pastorName, 120),
      pastorDesignation: pickStr(req.body?.pastorDesignation, 120),
      pastorBio: pickStr(req.body?.pastorBio, 800),
      ministriesTitle: pickStr(req.body?.ministriesTitle, 120),
      ministriesDescription: pickStr(req.body?.ministriesDescription, 800),
      magazineTitle: pickStr(req.body?.magazineTitle, 120),
      magazineDescription: pickStr(req.body?.magazineDescription, 500),
      hlcTitle: pickStr(req.body?.hlcTitle, 120),
      hlcDescription: pickStr(req.body?.hlcDescription, 600),
      ministriesPageHeading: pickStr(req.body?.ministriesPageHeading, 120),
      ministriesPageIntro: pickStr(req.body?.ministriesPageIntro, 400),
      testimoniesHeading: pickStr(req.body?.testimoniesHeading, 120),
      contactHeading: pickStr(req.body?.contactHeading, 120),
      contactIntro: pickStr(req.body?.contactIntro, 400),
      offeringHeading: pickStr(req.body?.offeringHeading, 120),
      offeringIntro: pickStr(req.body?.offeringIntro, 400),
      whatsappNumber: pickStr(req.body?.whatsappNumber, 30),
      churchLogoImage: pickStr(req.body?.churchLogoImage, 600000),
      pastorPortraitImage: pickStr(req.body?.pastorPortraitImage, 600000),
      familyPhotoImage: pickStr(req.body?.familyPhotoImage, 600000),
      hlcImage: pickStr(req.body?.hlcImage, 600000),
      magazineCoverImage: pickStr(req.body?.magazineCoverImage, 600000),
    };

    writeStore({ ...store, settings: nextSettings });
    res.json({ settings: nextSettings });
  });

  return app;
}

async function startServer(): Promise<void> {
  const app = createApiApp();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hebron Castle Church server listening on port ${PORT}`);
  });
}

const isDirectServerRun =
  typeof process.argv[1] === 'string' &&
  (() => {
    try {
      return (
        fs.realpathSync(process.argv[1]) ===
        fs.realpathSync(fileURLToPath(import.meta.url))
      );
    } catch {
      return path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
    }
  })();

if (process.env.VERCEL !== '1' && isDirectServerRun) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

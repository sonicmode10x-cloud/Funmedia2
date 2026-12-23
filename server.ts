import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const VALID_TIERS = ['Nano', 'Micro', 'Upper Micro', 'Mid-tier'] as const;
type ValidTier = (typeof VALID_TIERS)[number];

let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return geminiClient;
}

function normalizeCreatorTier(rawTier: unknown, followers: number): ValidTier {
  const t = typeof rawTier === 'string' ? rawTier.trim().toLowerCase() : '';
  if (t.includes('mid')) return 'Mid-tier';
  if (t.includes('upper')) return 'Upper Micro';
  if (t.includes('micro')) return 'Micro';
  if (t.includes('nano')) return 'Nano';
  if (followers >= 75_000) return 'Mid-tier';
  if (followers >= 30_000) return 'Upper Micro';
  if (followers >= 10_000) return 'Micro';
  return 'Nano';
}

function extractJsonArray(rawText: string): unknown[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(unfenced);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && typeof parsed === 'object' && Array.isArray((parsed as { creators?: unknown[] }).creators)) {
      return (parsed as { creators: unknown[] }).creators;
    }
  } catch {
    const start = unfenced.indexOf('[');
    const end = unfenced.lastIndexOf(']');
    if (start !== -1 && end > start) {
      try {
        const sliced = JSON.parse(unfenced.slice(start, end + 1));
        if (Array.isArray(sliced)) return sliced;
      } catch {
        return [];
      }
    }
  }
  return [];
}

function extractSearchSources(steps: unknown): Array<{ url: string; title?: string }> {
  if (!Array.isArray(steps)) return [];
  const byUrl = new Map<string, { url: string; title?: string }>();
  for (const step of steps) {
    if (!step || typeof step !== 'object') continue;
    const s = step as { type?: string; content?: unknown[] };
    if (s.type !== 'model_output' || !Array.isArray(s.content)) continue;
    for (const block of s.content) {
      if (!block || typeof block !== 'object') continue;
      const b = block as { type?: string; annotations?: unknown[] };
      if (b.type !== 'text' || !Array.isArray(b.annotations)) continue;
      for (const ann of b.annotations) {
        if (!ann || typeof ann !== 'object') continue;
        const a = ann as { type?: string; url?: string; title?: string };
        if (a.type === 'url_citation' && typeof a.url === 'string' && a.url.startsWith('http')) {
          if (!byUrl.has(a.url)) {
            byUrl.set(a.url, { url: a.url, title: typeof a.title === 'string' ? a.title : undefined });
          }
        }
      }
    }
  }
  return Array.from(byUrl.values()).slice(0, 12);
}

interface EnquiryPayload {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  serviceRequired: string;
  budget: string;
  projectDescription: string;
}

interface StoredEnquiry extends EnquiryPayload {
  referenceId: string;
  submittedAt: string;
  emailDispatched: boolean;
}

function resolveServerPort(): number {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--port' && args[i + 1]) {
      const parsed = Number(args[i + 1]);
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    } else if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    }
  }
  if (process.env.NODE_ENV !== 'production') {
    return 3000;
  }
  const envPort = Number(process.env.PORT);
  return Number.isInteger(envPort) && envPort > 0 ? envPort : 3000;
}

const PORT = resolveServerPort();
const DATA_DIR = path.resolve(process.cwd(), 'data');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{7,24}$/;

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function validateEnquiry(body: Record<string, unknown>): {
  data?: EnquiryPayload;
  errors?: Record<string, string>;
} {
  const fullName = sanitizeText(body.fullName, 120);
  const companyName = sanitizeText(body.companyName, 140);
  const email = sanitizeText(body.email, 160).toLowerCase();
  const phone = sanitizeText(body.phone, 40);
  const serviceRequired = sanitizeText(body.serviceRequired, 120);
  const budget = sanitizeText(body.budget, 80);
  const projectDescription = sanitizeText(body.projectDescription, 3000);

  const errors: Record<string, string> = {};

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  if (companyName.length < 2) {
    errors.companyName = 'Please enter your company or brand name.';
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!PHONE_REGEX.test(phone)) {
    errors.phone = 'Please enter a valid contact phone number.';
  }
  if (!serviceRequired) {
    errors.serviceRequired = 'Please select the primary service required.';
  }
  if (!budget) {
    errors.budget = 'Please select an estimated budget range.';
  }
  if (projectDescription.length < 15) {
    errors.projectDescription =
      'Please share a brief overview of your project (at least 15 characters).';
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    data: {
      fullName,
      companyName,
      email,
      phone,
      serviceRequired,
      budget,
      projectDescription,
    },
  };
}

async function persistEnquiry(record: StoredEnquiry): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  let existing: StoredEnquiry[] = [];

  try {
    const raw = await fs.readFile(ENQUIRIES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      existing = parsed;
    }
  } catch {
    existing = [];
  }

  existing.unshift(record);
  await fs.writeFile(ENQUIRIES_FILE, JSON.stringify(existing, null, 2), 'utf-8');
}

async function sendEnquiryEmail(record: StoredEnquiry): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return false;
  }

  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE !== 'false';
  const recipient = process.env.CONTACT_RECIPIENT_EMAIL || 'hello@funmedia.com.np';

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  const html = `
    <div style="font-family: Arial, sans-serif; background:#090909; color:#ffffff; padding:24px;">
      <h2 style="color:#FF4F17; margin:0 0 12px;">New Funmedia Project Enquiry (${escapeHtml(record.referenceId)})</h2>
      <p style="color:#B5B5B5; margin:0 0 20px;">Submitted on ${escapeHtml(record.submittedAt)}</p>
      <table style="width:100%; border-collapse:collapse; max-width:640px;">
        <tr><td style="padding:8px 0; color:#B5B5B5;">Full Name</td><td style="padding:8px 0;">${escapeHtml(record.fullName)}</td></tr>
        <tr><td style="padding:8px 0; color:#B5B5B5;">Company</td><td style="padding:8px 0;">${escapeHtml(record.companyName)}</td></tr>
        <tr><td style="padding:8px 0; color:#B5B5B5;">Email</td><td style="padding:8px 0;">${escapeHtml(record.email)}</td></tr>
        <tr><td style="padding:8px 0; color:#B5B5B5;">Phone</td><td style="padding:8px 0;">${escapeHtml(record.phone)}</td></tr>
        <tr><td style="padding:8px 0; color:#B5B5B5;">Service Required</td><td style="padding:8px 0;">${escapeHtml(record.serviceRequired)}</td></tr>
        <tr><td style="padding:8px 0; color:#B5B5B5;">Estimated Budget</td><td style="padding:8px 0;">${escapeHtml(record.budget)}</td></tr>
      </table>
      <div style="margin-top:20px; padding:16px; background:#151515; border:1px solid #262626;">
        <strong style="color:#FF4F17; display:block; margin-bottom:8px;">Project Description</strong>
        <p style="margin:0; white-space:pre-wrap; line-height:1.6;">${escapeHtml(record.projectDescription)}</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Funmedia Website" <${user}>`,
    to: recipient,
    replyTo: record.email,
    subject: `[Funmedia Enquiry ${record.referenceId}] ${record.companyName} — ${record.serviceRequired}`,
    text: `Reference: ${record.referenceId}\nName: ${record.fullName}\nCompany: ${record.companyName}\nEmail: ${record.email}\nPhone: ${record.phone}\nService: ${record.serviceRequired}\nBudget: ${record.budget}\n\nProject Description:\n${record.projectDescription}`,
    html,
  });

  return true;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'funmedia-web' });
  });

  app.post('/api/enquiries', async (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const { data, errors } = validateEnquiry(body);
    if (errors || !data) {
      res.status(400).json({
        success: false,
        message: 'Please review the highlighted fields and try again.',
        errors,
      });
      return;
    }

    const referenceId = `FM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const submittedAt = new Date().toISOString();

    let emailDispatched = false;
    try {
      const tempRecord: StoredEnquiry = {
        ...data,
        referenceId,
        submittedAt,
        emailDispatched: false,
      };
      emailDispatched = await sendEnquiryEmail(tempRecord);
      await persistEnquiry({
        ...tempRecord,
        emailDispatched,
      });

      res.status(201).json({
        success: true,
        referenceId,
        emailDispatched,
        message:
          'Thank you. Your project enquiry has been received by the Funmedia team.',
      });
    } catch (error) {
      console.error('Failed to process project enquiry:', error);
      res.status(500).json({
        success: false,
        message:
          'We could not submit your enquiry right now. Please message us on WhatsApp (+977 9810396265) or email hello@funmedia.com.np directly.',
      });
    }
  });

  app.post('/api/creators/search', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        success: false,
        message:
          'Creator auto-search is not configured yet. Please check your Gemini API key in Settings > Secrets.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const queryText = sanitizeText(body.query, 160);
    const category = sanitizeText(body.category, 60) || 'Dance & Entertainment';
    const city = sanitizeText(body.city, 60) || 'Any Nepal';
    const tier = sanitizeText(body.tier, 30) || 'Any';
    const rawCount = Number(body.count);
    const count = Number.isFinite(rawCount)
      ? Math.min(25, Math.max(1, Math.round(rawCount)))
      : 10;

    const excludeHandlesRaw = Array.isArray(body.excludeHandles) ? body.excludeHandles : [];
    const excludeHandles = excludeHandlesRaw
      .filter((h): h is string => typeof h === 'string')
      .map((h) => h.trim().toLowerCase().replace(/^@+/, ''))
      .filter((h) => h.length > 0)
      .slice(0, 120);

    const searchInstructions = [
      `Find exactly ${count} real, active, publicly verifiable influencers/creators based in Nepal.`,
      `Requested category focus: ${category}.`,
      city && city.toLowerCase() !== 'any nepal'
        ? `City preference: ${city} (prioritize creators based there).`
        : 'Cities across Nepal (Kathmandu, Pokhara, Lalitpur, Biratnagar, etc.).',
      tier && tier.toLowerCase() !== 'any'
        ? `Preferred follower tier: ${tier} (Nano: 2K-10K, Micro: 10K-30K, Upper Micro: 30K-75K, Mid-tier: 75K-150K).`
        : 'Spread across Nano (2K-10K), Micro (10K-30K), Upper Micro (30K-75K), and Mid-tier (75K-150K) as available.',
      queryText ? `Additional search topic/keywords: ${queryText}.` : '',
      excludeHandles.length > 0
        ? `EXCLUDE these already-added Instagram handles (do NOT return duplicates): ${excludeHandles.map((h) => `@${h}`).join(', ')}.`
        : '',
      'Only include real creators you find via web search. Do NOT invent fake handles or placeholder names.',
      'Do NOT include pricing, cost, fees, budgets, or NPR numbers in the notes.',
      'Use clear niche labels that accurately mention their discipline (e.g., "Hip-Hop Dance & Choreography", "Stand-Up Comedy & Entertainment", "Football & National Sports", "Strength & Fitness", "Trekking & Outdoor Adventure", "Yoga & Wellness").',
      'Set notes to a concise 1-sentence factual profile summary noting live follower count should be verified on outreach.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are a Nepal influencer research specialist. Use Google Search to find real Nepali creators and return only valid JSON matching the requested schema.',
        input: searchInstructions,
        tools: [{ type: 'google_search' }],
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                niche: { type: 'string' },
                city: { type: 'string' },
                tier: {
                  type: 'string',
                  enum: ['Nano', 'Micro', 'Upper Micro', 'Mid-tier'],
                },
                followers: { type: 'integer' },
                instagramHandle: { type: 'string' },
                tiktokHandle: { type: 'string' },
                facebookHandle: { type: 'string' },
                notes: { type: 'string' },
              },
              required: ['name', 'niche', 'city', 'tier', 'followers', 'instagramHandle', 'notes'],
            },
          },
        },
      });

      const rawArray = extractJsonArray(interaction.output_text ?? '');
      const sources = extractSearchSources(interaction.steps);

      const excludeSet = new Set(excludeHandles);
      const seenBatch = new Set<string>();
      const creators: Array<{
        name: string;
        niche: string;
        city: string;
        tier: ValidTier;
        followers: number;
        instagramHandle: string;
        tiktokHandle: string;
        facebookHandle: string;
        notes: string;
      }> = [];

      for (const item of rawArray) {
        if (!item || typeof item !== 'object') continue;
        const c = item as Record<string, unknown>;
        const name = sanitizeText(c.name, 100);
        if (name.length < 2) continue;

        const niche = sanitizeText(c.niche, 60) || (category === 'Any' ? 'Lifestyle & General' : category);
        const creatorCity = sanitizeText(c.city, 60) || (city === 'Any Nepal' ? 'Kathmandu' : city);
        const rawFollowers = Number(c.followers);
        const followers = Number.isFinite(rawFollowers)
          ? Math.min(50_000_000, Math.max(0, Math.round(rawFollowers)))
          : 0;
        const normalizedTier = normalizeCreatorTier(c.tier, followers);

        let ig = sanitizeText(c.instagramHandle, 80);
        if (ig && !ig.startsWith('@') && !/^https?:\/\//i.test(ig)) {
          ig = `@${ig}`.slice(0, 80);
        }
        const igKey = ig.toLowerCase().replace(/^@+/, '');
        if (igKey && (excludeSet.has(igKey) || seenBatch.has(igKey))) {
          continue;
        }
        if (igKey) seenBatch.add(igKey);

        let tt = sanitizeText(c.tiktokHandle, 80);
        if (tt && !tt.startsWith('@') && !/^https?:\/\//i.test(tt)) {
          tt = `@${tt}`.slice(0, 80);
        }
        const fb = sanitizeText(c.facebookHandle, 80);
        const notes = sanitizeText(c.notes, 500);

        creators.push({
          name,
          niche,
          city: creatorCity,
          tier: normalizedTier,
          followers,
          instagramHandle: ig,
          tiktokHandle: tt,
          facebookHandle: fb,
          notes,
        });
      }

      if (creators.length === 0) {
        res.status(404).json({
          success: false,
          message:
            'No new unique creators were found for that search. Try a broader keyword, category, or tier.',
          sources,
        });
        return;
      }

      res.json({
        success: true,
        creators,
        sources,
      });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error('Creator auto-search error:', errMsg);
      if (/API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(errMsg)) {
        res.status(502).json({
          success: false,
          message:
            'Could not authenticate the creator search service. Please verify your API key in Settings > Secrets.',
        });
        return;
      }
      if (/RESOURCE_EXHAUSTED|429|quota/i.test(errMsg)) {
        res.status(429).json({
          success: false,
          message:
            'Creator search quota was reached for the current API key. Please wait a moment and try again, or select a billing-enabled API key in Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({
        success: false,
        message: 'Creator search failed right now. Please try again in a moment.',
      });
    }
  });

  const publicOrDistDir =
    process.env.NODE_ENV === 'production'
      ? path.resolve(process.cwd(), 'dist')
      : path.resolve(process.cwd(), 'public');

  app.get('/robots.txt', async (_req: Request, res: Response) => {
    try {
      const content = await fs.readFile(path.join(publicOrDistDir, 'robots.txt'), 'utf-8');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(content);
    } catch {
      res.status(404).send('Not found');
    }
  });

  app.get('/sitemap.xml', async (_req: Request, res: Response) => {
    try {
      const content = await fs.readFile(path.join(publicOrDistDir, 'sitemap.xml'), 'utf-8');
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(content);
    } catch {
      res.status(404).send('Not found');
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '365d',
        immutable: true,
      }),
    );
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        index: false,
        redirect: false,
      }),
    );

    app.get('*', async (req: Request, res: Response) => {
      const normalizedPath = req.path.replace(/\/+$/, '') || '/';
      const isPrivateRoute =
        normalizedPath === '/admin' ||
        normalizedPath.startsWith('/admin/') ||
        normalizedPath === '/proposal' ||
        normalizedPath.startsWith('/proposal/') ||
        normalizedPath === '/arcfox-proposal' ||
        normalizedPath === '/hilife-proposal' ||
        normalizedPath === '/bir-kitchen-proposal' ||
        normalizedPath === '/zupee-proposal' ||
        normalizedPath === '/zupee-influencer-proposal';

      if (isPrivateRoute) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');

      if (normalizedPath === '/') {
        res.sendFile(path.join(distDir, 'index.html'));
        return;
      }

      const safeSegments = normalizedPath
        .split('/')
        .filter((seg) => seg.length > 0 && seg !== '.' && seg !== '..');
      const candidateHtml = path.resolve(distDir, ...safeSegments, 'index.html');

      if (candidateHtml.startsWith(`${distDir}${path.sep}`)) {
        try {
          await fs.access(candidateHtml);
          res.sendFile(candidateHtml);
          return;
        } catch {
          // Fall through to 404 page
        }
      }

      const notFoundHtml = path.join(distDir, '404.html');
      try {
        await fs.access(notFoundHtml);
        res.status(404).setHeader('X-Robots-Tag', 'noindex, nofollow').sendFile(notFoundHtml);
      } catch {
        res.status(404).sendFile(path.join(distDir, 'index.html'));
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Funmedia server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

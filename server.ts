import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const PUBLIC_ROUTES = [
  '/',
  '/image-resizer',
  '/image-compressor',
  '/image-cropper',
  '/jpg-to-png',
  '/png-to-jpg',
  '/webp-converter',
  '/image-converter',
  '/passport-photo-resizer',
  '/bulk-resizer',
  '/image-rotator',
  '/aspect-ratio-calculator',
  '/blog',
  '/faq',
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms',
  '/disclaimer',
];

const DEFAULT_BLOG_SLUGS = [
  'complete-guide-to-lossless-image-compression',
  'webp-vs-jpg-vs-png-best-format-for-web-speed',
  'social-media-image-dimensions-reference-guide',
  'how-image-resizing-improves-core-web-vitals',
];

// Simple in-memory sliding-window rate limiter for API endpoints
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const prev = rateBuckets.get(ip) || [];
  const active = prev.filter((ts) => now - ts < windowMs);
  if (active.length >= maxRequests) {
    rateBuckets.set(ip, active);
    return true;
  }
  active.push(now);
  rateBuckets.set(ip, active);
  if (rateBuckets.size > 5000) {
    const oldestKey = rateBuckets.keys().next().value;
    if (oldestKey) rateBuckets.delete(oldestKey);
  }
  return false;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getBaseUrl(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  return `${proto}://${host}`.replace(/\/+$/, '');
}

async function fetchPublishedBlogSlugs(): Promise<string[]> {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return DEFAULT_BLOG_SLUGS;
    const raw = fs.readFileSync(configPath, 'utf-8');
    const cfg = JSON.parse(raw) as { projectId?: string; firestoreDatabaseId?: string; apiKey?: string };
    if (!cfg.projectId || !cfg.firestoreDatabaseId || !cfg.apiKey) return DEFAULT_BLOG_SLUGS;

    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(cfg.firestoreDatabaseId)}/documents/blogPosts?pageSize=100&key=${encodeURIComponent(cfg.apiKey)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return DEFAULT_BLOG_SLUGS;

    const json = (await res.json()) as {
      documents?: Array<{
        fields?: {
          slug?: { stringValue?: string };
          published?: { booleanValue?: boolean };
        };
      }>;
    };
    const slugs = (json.documents || [])
      .filter((d) => d.fields?.published?.booleanValue === true)
      .map((d) => d.fields?.slug?.stringValue)
      .filter((s): s is string => typeof s === 'string' && /^[a-z0-9-]+$/.test(s));

    return slugs.length > 0 ? Array.from(new Set([...DEFAULT_BLOG_SLUGS, ...slugs])) : DEFAULT_BLOG_SLUGS;
  } catch {
    return DEFAULT_BLOG_SLUGS;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Basic security headers (compatible with AI Studio iframe embedding)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Dynamic robots.txt
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const body = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /admin/login',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
      '',
    ].join('\n');
    res.type('text/plain').send(body);
  });

  // Dynamic sitemap.xml including public pages and published blog posts
  app.get('/sitemap.xml', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(ip, 60, 60_000)) {
      res.status(429).send('Too many requests');
      return;
    }
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const blogSlugs = await fetchPublishedBlogSlugs();

    const urls = [
      ...PUBLIC_ROUTES.map((route) => ({
        loc: `${baseUrl}${route}`,
        priority: route === '/' ? '1.0' : route.includes('resizer') || route.includes('compressor') ? '0.9' : '0.7',
        changefreq: route === '/' || route === '/blog' ? 'weekly' : 'monthly',
      })),
      ...blogSlugs.map((slug) => ({
        loc: `${baseUrl}/blog/${slug}`,
        priority: '0.7',
        changefreq: 'monthly',
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  });

  // Rate-limited contact pre-flight verification endpoint (spam protection)
  app.post('/api/contact/verify', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`contact:${ip}`, 8, 10 * 60_000)) {
      res.status(429).json({ ok: false, error: 'Too many submissions. Please wait a few minutes.' });
      return;
    }
    const body = req.body as {
      name?: unknown;
      email?: unknown;
      subject?: unknown;
      message?: unknown;
      website?: unknown;
    };
    // Honeypot check
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({ ok: false, error: 'Invalid submission.' });
      return;
    }
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({ ok: false, error: 'Name must be between 2 and 100 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
      res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
      return;
    }
    if (subject.length < 3 || subject.length > 160) {
      res.status(400).json({ ok: false, error: 'Subject must be between 3 and 160 characters.' });
      return;
    }
    if (message.length < 10 || message.length > 4000) {
      res.status(400).json({ ok: false, error: 'Message must be between 10 and 4000 characters.' });
      return;
    }

    res.json({ ok: true });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'pixelscale' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PixelScale server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

import express, { type Request, type Response, type NextFunction } from 'express';
import { BUSINESS_TYPES, QUESTIONS_BY_TYPE } from '../src/data/auditData';
import type { AreaBreakdown, BusinessTypeId, ScoreBand } from '../src/types/audit';
import { generateLeadsCsv, validateNigerianPhone } from '../src/utils/leadUtils';
import { convexAdapter, isConvexConfigured } from './convexAdapter';
import { localStore } from './localStore';

const COOKIE_NAME = 'audit_admin_session';
const VALID_BUSINESS_IDS = new Set(BUSINESS_TYPES.map((b) => b.id));
const VALID_BANDS = new Set<ScoreBand>([
  'Manual and exposed',
  'Partly organised',
  'Mostly organised',
]);

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function getSessionToken(req: Request): string {
  const cookies = parseCookies(req.headers.cookie);
  return cookies[COOKIE_NAME] || '';
}

function isLocalHttp(req: Request): boolean {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http');
  return proto === 'http' && (host.startsWith('localhost') || host.startsWith('127.0.0.1'));
}

function setSessionCookie(req: Request, res: Response, token: string, maxAgeSec: number) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isLocalHttp(req)) {
    // Plain localhost HTTP in headless testing still sends HttpOnly cookies reliably.
    parts.push('SameSite=Lax');
  } else {
    // HTTPS iframe (AI Studio preview) & Vercel production.
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response) {
  setSessionCookie(req, res, '', 0);
}

function verifyCsrf(req: Request): boolean {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '');
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const token = getSessionToken(req);
    if (!token) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const valid = isConvexConfigured()
      ? await convexAdapter.verifySession(token)
      : localStore.verifySession(token);
    if (!valid) {
      clearSessionCookie(req, res);
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

function sanitizeBusinessType(raw: unknown): { id: BusinessTypeId; label: string } | null {
  if (typeof raw !== 'string') return null;
  if (!VALID_BUSINESS_IDS.has(raw as BusinessTypeId)) return null;
  const bt = BUSINESS_TYPES.find((item) => item.id === raw);
  return bt ? { id: bt.id, label: bt.label } : null;
}

function sanitizeAnswers(raw: unknown): AreaBreakdown[] | null {
  if (!Array.isArray(raw) || raw.length !== 8) return null;
  const validKeys = new Set(QUESTIONS_BY_TYPE.school.map((q) => q.key));
  const out: AreaBreakdown[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const obj = item as Record<string, unknown>;
    if (typeof obj.key !== 'string' || !validKeys.has(obj.key as AreaBreakdown['key'])) return null;
    if (typeof obj.score !== 'number' || ![0, 1, 2, 3].includes(obj.score)) return null;
    out.push({
      key: obj.key as AreaBreakdown['key'],
      topicLabel: String(obj.topicLabel ?? '').slice(0, 60),
      selectedLabel: String(obj.selectedLabel ?? '').slice(0, 200),
      score: obj.score as 0 | 1 | 2 | 3,
      status:
        obj.status === 'In place' || obj.status === 'Partly set'
          ? obj.status
          : 'Needs work',
      leakTitle: String(obj.leakTitle ?? '').slice(0, 140),
      leakCost: String(obj.leakCost ?? '').slice(0, 600),
      firstFix: String(obj.firstFix ?? '').slice(0, 600),
    });
  }
  return out;
}

export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!verifyCsrf(req)) {
      res.status(403).json({ error: 'Invalid request origin' });
      return;
    }
    next();
  });

  // --- Public audit endpoints (write-only; never expose lead data) ---
  app.post('/api/audits/start', async (req, res) => {
    try {
      const bt = sanitizeBusinessType(req.body?.businessType);
      if (!bt) {
        res.status(400).json({ error: 'Invalid business type' });
        return;
      }
      const source = typeof req.body?.source === 'string' ? req.body.source : 'direct';
      const ref = typeof req.body?.ref === 'string' ? req.body.ref : null;
      const result = isConvexConfigured()
        ? await convexAdapter.recordStart({
            businessType: bt.id,
            businessTypeLabel: bt.label,
            source,
            ref,
          })
        : localStore.recordStart({
            businessType: bt.id,
            businessTypeLabel: bt.label,
            source,
            ref,
          });
      res.status(201).json(result);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Could not record start' });
    }
  });

  app.post('/api/audits/save', async (req, res) => {
    try {
      const bt = sanitizeBusinessType(req.body?.businessType);
      const answers = sanitizeAnswers(req.body?.answers);
      const score = Number(req.body?.score);
      const band = String(req.body?.band ?? '') as ScoreBand;
      if (!bt || !answers || !Number.isFinite(score) || score < 0 || score > 100 || !VALID_BANDS.has(band)) {
        res.status(400).json({ error: 'Invalid audit payload' });
        return;
      }
      const biggestLeak = String(req.body?.biggestLeak ?? 'No major leaks found').slice(0, 140);
      const source = typeof req.body?.source === 'string' ? req.body.source : 'direct';
      const ref = typeof req.body?.ref === 'string' ? req.body.ref : null;
      const auditId = typeof req.body?.auditId === 'string' ? req.body.auditId : undefined;
      const clientToken = typeof req.body?.clientToken === 'string' ? req.body.clientToken : undefined;

      const saved = isConvexConfigured()
        ? await convexAdapter.saveAudit({
            auditId,
            clientToken,
            businessType: bt.id,
            businessTypeLabel: bt.label,
            score,
            band,
            biggestLeak,
            answers,
            source,
            ref,
          })
        : localStore.saveAudit({
            auditId,
            clientToken,
            businessType: bt.id,
            businessTypeLabel: bt.label,
            score,
            band,
            biggestLeak,
            answers,
            source,
            ref,
          });

      res.status(201).json(saved);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Could not save audit' });
    }
  });

  app.post('/api/audits/lead', async (req, res) => {
    try {
      const auditId = typeof req.body?.auditId === 'string' ? req.body.auditId.trim() : '';
      const clientToken = typeof req.body?.clientToken === 'string' ? req.body.clientToken.trim() : '';
      const businessName = typeof req.body?.businessName === 'string' ? req.body.businessName.trim() : '';
      const contactName = typeof req.body?.contactName === 'string' ? req.body.contactName.trim() : '';
      const rawPhone = typeof req.body?.whatsappNumber === 'string' ? req.body.whatsappNumber : '';
      const bt = req.body?.businessType ? sanitizeBusinessType(req.body.businessType) : null;

      if (!auditId || !clientToken) {
        res.status(400).json({ error: 'Missing audit reference' });
        return;
      }
      if (!businessName) {
        res.status(400).json({ error: 'Please enter your business or school name.' });
        return;
      }
      if (!contactName) {
        res.status(400).json({ error: 'Please enter the contact person name.' });
        return;
      }
      const phone = validateNigerianPhone(rawPhone);
      if (!phone.valid) {
        res.status(400).json({ error: phone.error || 'Enter a valid Nigerian WhatsApp number.' });
        return;
      }

      const saved = isConvexConfigured()
        ? await convexAdapter.attachLead({
            auditId,
            clientToken,
            businessName,
            contactName,
            whatsappNumber: phone.normalized,
            businessType: bt?.id,
            businessTypeLabel: bt?.label,
          })
        : localStore.attachLead({
            auditId,
            clientToken,
            businessName,
            contactName,
            whatsappNumber: phone.normalized,
            businessType: bt?.id,
            businessTypeLabel: bt?.label,
          });

      res.status(200).json({ ok: true, leadId: saved.leadId });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Could not save details' });
    }
  });

  app.post('/api/audits/whatsapp', async (req, res) => {
    try {
      const auditId = typeof req.body?.auditId === 'string' ? req.body.auditId.trim() : '';
      const clientToken = typeof req.body?.clientToken === 'string' ? req.body.clientToken.trim() : '';
      if (!auditId || !clientToken) {
        res.status(400).json({ error: 'Missing audit reference' });
        return;
      }
      const result = isConvexConfigured()
        ? await convexAdapter.markWhatsappClicked({ auditId, clientToken })
        : localStore.markWhatsappClicked({ auditId, clientToken });
      res.json(result);
    } catch {
      res.status(400).json({ error: 'Could not record click' });
    }
  });

  // --- Admin authentication endpoints ---
  app.get('/api/admin/session', async (req, res) => {
    const convex = isConvexConfigured();
    const token = getSessionToken(req);
    const setupRequired = !convex && localStore.isSetupRequired();
    const envPasswordMissingInConvex = convex && !(process.env.ADMIN_PASSWORD ?? '').trim();

    if (!token) {
      res.json({
        authenticated: false,
        setupRequired,
        storageMode: convex ? 'convex' : 'local',
        envNote: envPasswordMissingInConvex,
      });
      return;
    }

    try {
      const valid = convex
        ? await convexAdapter.verifySession(token)
        : localStore.verifySession(token);
      if (!valid) {
        clearSessionCookie(req, res);
      }
      res.json({
        authenticated: valid,
        setupRequired: !valid && setupRequired,
        storageMode: convex ? 'convex' : 'local',
      });
    } catch {
      res.json({
        authenticated: false,
        setupRequired,
        storageMode: convex ? 'convex' : 'local',
      });
    }
  });

  app.post('/api/admin/setup', (req, res) => {
    if (isConvexConfigured()) {
      res.status(400).json({
        error: 'Set ADMIN_PASSWORD in your Convex and Vercel environment variables instead.',
      });
      return;
    }
    try {
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const { sessionToken } = localStore.claimFirstRunPassword(password);
      setSessionCookie(req, res, sessionToken, 7 * 24 * 60 * 60);
      res.status(201).json({ ok: true, authenticated: true });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Setup failed' });
    }
  });

  app.post('/api/admin/login', async (req, res) => {
    try {
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!password) {
        res.status(400).json({ error: 'Enter your admin password.' });
        return;
      }
      const { sessionToken } = isConvexConfigured()
        ? await convexAdapter.login(password)
        : localStore.login(password);

      setSessionCookie(req, res, sessionToken, 7 * 24 * 60 * 60);
      res.json({ ok: true, authenticated: true });
    } catch (err) {
      res.status(401).json({ error: err instanceof Error ? err.message : 'Incorrect password' });
    }
  });

  app.post('/api/admin/logout', async (req, res) => {
    try {
      const token = getSessionToken(req);
      if (token) {
        if (isConvexConfigured()) {
          await convexAdapter.logout(token);
        } else {
          localStore.logout(token);
        }
      }
    } catch {
      // Clear cookie even if remote logout call fails.
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // --- Protected admin analytics & leads endpoints ---
  app.get('/api/admin/overview', requireAdmin, async (req, res) => {
    try {
      const token = getSessionToken(req);
      const data = isConvexConfigured()
        ? await convexAdapter.getOverview(token)
        : localStore.getOverview();
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load overview' });
    }
  });

  app.get('/api/admin/charts', requireAdmin, async (req, res) => {
    try {
      const token = getSessionToken(req);
      const data = isConvexConfigured()
        ? await convexAdapter.getCharts(token)
        : localStore.getCharts();
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load charts' });
    }
  });

  app.get('/api/admin/leads', requireAdmin, async (req, res) => {
    try {
      const token = getSessionToken(req);
      const filters = {
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        status: typeof req.query.status === 'string' ? req.query.status : undefined,
        businessType: typeof req.query.businessType === 'string' ? req.query.businessType : undefined,
        source: typeof req.query.source === 'string' ? req.query.source : undefined,
        sortBy: typeof req.query.sortBy === 'string' ? req.query.sortBy : undefined,
        sortDir: typeof req.query.sortDir === 'string' ? req.query.sortDir : undefined,
        includeAnonymous: req.query.includeAnonymous !== 'false',
      };
      const items = isConvexConfigured()
        ? await convexAdapter.listLeads(token, filters)
        : localStore.listLeads(filters);
      res.json({ items });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load leads' });
    }
  });

  app.get('/api/admin/leads/export', requireAdmin, async (req, res) => {
    try {
      const token = getSessionToken(req);
      const filters = {
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        status: typeof req.query.status === 'string' ? req.query.status : undefined,
        businessType: typeof req.query.businessType === 'string' ? req.query.businessType : undefined,
        source: typeof req.query.source === 'string' ? req.query.source : undefined,
        sortBy: typeof req.query.sortBy === 'string' ? req.query.sortBy : undefined,
        sortDir: typeof req.query.sortDir === 'string' ? req.query.sortDir : undefined,
        includeAnonymous: req.query.includeAnonymous !== 'false',
      };
      const items = isConvexConfigured()
        ? await convexAdapter.listLeads(token, filters)
        : localStore.listLeads(filters);
      const csv = generateLeadsCsv(items);
      const dateStr = new Date().toISOString().slice(0, 10);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="operations-audit-leads-${dateStr}.csv"`
      );
      res.send(csv);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to export CSV' });
    }
  });

  app.get('/api/admin/leads/:id', requireAdmin, async (req, res) => {
    try {
      const token = getSessionToken(req);
      const item = isConvexConfigured()
        ? await convexAdapter.getLeadDetail(token, req.params.id)
        : localStore.getLeadDetail(req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Lead not found' });
        return;
      }
      res.json(item);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load lead detail' });
    }
  });

  app.patch('/api/admin/leads/:id/status', requireAdmin, async (req, res) => {
    try {
      const token = getSessionToken(req);
      const status = typeof req.body?.status === 'string' ? req.body.status : '';
      const result = isConvexConfigured()
        ? await convexAdapter.updateLeadStatus(token, req.params.id, status)
        : localStore.updateLeadStatus(req.params.id, status);
      res.json(result);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Could not update status' });
    }
  });

  return app;
}

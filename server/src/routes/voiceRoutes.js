import { Router } from 'express';
import { getBhashiniConfig } from '../config/bhashiniConfig.js';
import { synthesizeSpeech, transcribeSpeech } from '../services/bhashiniService.js';

export function createRateLimiter({ maxRequests, windowMs }) {
  const hits = new Map();

  return (req, res, next) => {
    const key = req.ip || 'local';
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    record.count += 1;
    if (record.count > maxRequests) {
      return res.status(429).json({
        ok: false,
        errorCode: 'rate_limit_exceeded',
      });
    }

    return next();
  };
}

export function createVoiceRouter({
  getConfig = getBhashiniConfig,
  fetchImpl = fetch,
} = {}) {
  const router = Router();
  const cfg = getConfig();

  const limiter = createRateLimiter({
    maxRequests: cfg.rateLimitMax,
    windowMs: cfg.rateLimitWindowMs,
  });

  router.get('/health', (_req, res) => {
    const current = getConfig();
    res.json({
      ok: true,
      bhashiniConfigured: current.configured,
      supportedLanguages: ['bn', 'en'],
    });
  });

  router.post('/asr', limiter, async (req, res) => {
    try {
      const current = getConfig();
      const result = await transcribeSpeech(req.body || {}, {
        config: current,
        fetchImpl,
      });
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(err.status || 500).json({
        ok: false,
        errorCode: err.errorCode || 'asr_failed',
      });
    }
  });

  router.post('/tts', limiter, async (req, res) => {
    try {
      const current = getConfig();
      const result = await synthesizeSpeech(req.body || {}, {
        config: current,
        fetchImpl,
      });
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(err.status || 500).json({
        ok: false,
        errorCode: err.errorCode || 'tts_failed',
      });
    }
  });

  return router;
}

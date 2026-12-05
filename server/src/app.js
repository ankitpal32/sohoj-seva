import express from 'express';
import cors from 'cors';
import { createVoiceRouter } from './routes/voiceRoutes.js';

export function createApp(options = {}) {
  const app = express();
  const rawOrigins = process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:4173';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    })
  );
  app.use(express.json({ limit: '7mb' }));

  app.use('/api/voice', createVoiceRouter(options));

  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({
        ok: false,
        errorCode: 'audio_too_large',
      });
    }
    return res.status(500).json({
      ok: false,
      errorCode: 'internal_error',
    });
  });

  return app;
}

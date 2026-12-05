import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';

function makeConfig(overrides = {}) {
  return {
    configured: true,
    canDiscoverPipeline: false,
    userId: 'u1',
    ulcaApiKey: 'k1',
    inferenceApiKey: 'inf-secret-key',
    pipelineId: 'p1',
    serviceIds: {
      asr: { bn: 'bn-asr-id', en: 'en-asr-id' },
      tts: { bn: 'bn-tts-id', en: 'en-tts-id' },
    },
    timeoutMs: 2000,
    rateLimitMax: 30,
    rateLimitWindowMs: 60000,
    ...overrides,
  };
}

describe('Voice API Proxy Routes (Stage 7)', () => {
  it('reports health status without leaking credentials', async () => {
    const app = createApp({
      getConfig: () => makeConfig({ configured: false, inferenceApiKey: '' }),
    });

    const res = await request(app).get('/api/voice/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      ok: true,
      bhashiniConfigured: false,
      supportedLanguages: ['bn', 'en'],
    });
    expect(JSON.stringify(res.body)).not.toContain('inf-secret-key');
  });

  it('returns 503 service_not_configured when BHASHINI credentials are absent', async () => {
    const app = createApp({
      getConfig: () => makeConfig({ configured: false, inferenceApiKey: '' }),
    });

    const res = await request(app)
      .post('/api/voice/asr')
      .send({ audioBase64: 'UklGRg==', audioFormat: 'wav', language: 'bn' });

    expect(res.status).toBe(503);
    expect(res.body.errorCode).toBe('service_not_configured');
  });

  it('validates empty audio, unsupported formats, oversized audio, and unsupported languages', async () => {
    const app = createApp({ getConfig: () => makeConfig() });

    const emptyRes = await request(app)
      .post('/api/voice/asr')
      .send({ audioBase64: '', audioFormat: 'wav', language: 'bn' });
    expect(emptyRes.status).toBe(400);
    expect(emptyRes.body.errorCode).toBe('empty_audio');

    const badFormat = await request(app)
      .post('/api/voice/asr')
      .send({ audioBase64: 'UklGRg==', audioFormat: 'flac', language: 'bn' });
    expect(badFormat.status).toBe(400);
    expect(badFormat.body.errorCode).toBe('invalid_audio_format');

    const badLang = await request(app)
      .post('/api/voice/asr')
      .send({ audioBase64: 'UklGRg==', audioFormat: 'wav', language: 'fr' });
    expect(badLang.status).toBe(400);
    expect(badLang.body.errorCode).toBe('unsupported_language');

    const hugeAudio = 'A'.repeat(7 * 1024 * 1024);
    const largeRes = await request(app)
      .post('/api/voice/asr')
      .send({ audioBase64: hugeAudio, audioFormat: 'wav', language: 'bn' });
    expect(largeRes.status).toBe(413);
    expect(largeRes.body.errorCode).toBe('audio_too_large');
  });

  it('handles Bengali ASR and TTS success without logging sensitive audio/text', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const fetchImpl = vi.fn(async (_url, init) => {
      const body = JSON.parse(init.body);
      const taskType = body.pipelineTasks[0].taskType;
      if (taskType === 'asr') {
        return {
          ok: true,
          json: async () => ({
            pipelineResponse: [{ output: [{ source: 'অঞ্জলি মণ্ডল' }] }],
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          pipelineResponse: [{ audio: [{ audioContent: 'UklGRg==' }] }],
        }),
      };
    });

    const app = createApp({ getConfig: () => makeConfig(), fetchImpl });

    const asrRes = await request(app)
      .post('/api/voice/asr')
      .send({ audioBase64: 'UklGRg==', audioFormat: 'wav', language: 'bn' });
    expect(asrRes.status).toBe(200);
    expect(asrRes.body.transcript).toBe('অঞ্জলি মণ্ডল');

    const ttsRes = await request(app)
      .post('/api/voice/tts')
      .send({ text: 'আপনার আবেদন প্রস্তুতি সম্পন্ন হয়েছে।', language: 'bn' });
    expect(ttsRes.status).toBe(200);
    expect(ttsRes.body.audioBase64).toBe('UklGRg==');

    expect(logSpy).not.toHaveBeenCalled();
    logSpy.mockRestore();
  });

  it('handles provider unauthorized (401), rate limit (429), and timeout cleanly', async () => {
    const app401 = createApp({
      getConfig: () => makeConfig(),
      fetchImpl: vi.fn(async () => ({ ok: false, status: 401 })),
    });
    const res401 = await request(app401)
      .post('/api/voice/asr')
      .send({ audioBase64: 'UklGRg==', audioFormat: 'wav', language: 'en' });
    expect(res401.status).toBe(502);
    expect(res401.body.errorCode).toBe('provider_unauthorized');

    const app429 = createApp({
      getConfig: () => makeConfig(),
      fetchImpl: vi.fn(async () => ({ ok: false, status: 429 })),
    });
    const res429 = await request(app429)
      .post('/api/voice/tts')
      .send({ text: 'Hello', language: 'en' });
    expect(res429.status).toBe(429);
    expect(res429.body.errorCode).toBe('provider_rate_limited');

    const appTimeout = createApp({
      getConfig: () => makeConfig(),
      fetchImpl: vi.fn(async () => {
        const err = new Error('aborted');
        err.name = 'AbortError';
        throw err;
      }),
    });
    const resTimeout = await request(appTimeout)
      .post('/api/voice/asr')
      .send({ audioBase64: 'UklGRg==', audioFormat: 'wav', language: 'bn' });
    expect(resTimeout.status).toBe(504);
    expect(resTimeout.body.errorCode).toBe('provider_timeout');
  });

  it('enforces per-IP rate limiting on voice endpoints', async () => {
    const app = createApp({
      getConfig: () => makeConfig({ rateLimitMax: 2 }),
      fetchImpl: vi.fn(async () => ({
        ok: true,
        json: async () => ({
          pipelineResponse: [{ output: [{ source: 'OK' }] }],
        }),
      })),
    });

    const payload = { audioBase64: 'UklGRg==', audioFormat: 'wav', language: 'en' };
    expect((await request(app).post('/api/voice/asr').send(payload)).status).toBe(200);
    expect((await request(app).post('/api/voice/asr').send(payload)).status).toBe(200);
    const third = await request(app).post('/api/voice/asr').send(payload);
    expect(third.status).toBe(429);
    expect(third.body.errorCode).toBe('rate_limit_exceeded');
  });
});

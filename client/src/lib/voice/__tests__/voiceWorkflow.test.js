import { describe, expect, it, vi } from 'vitest';
import {
  MAX_RECORDING_BYTES,
  createAudioRecorder,
  validateAudioBlob,
} from '../audioRecorder';
import { detectVoiceCapabilities } from '../voiceCapabilities';
import {
  checkVoiceBackendHealth,
  playTextToSpeech,
  transcribeWithBhashiniProxy,
} from '../voiceClient';

describe('Client Voice Capabilities, Recorder & Proxy Client (Stage 7)', () => {
  it('detects browser support and missing Bengali TTS voice accurately', () => {
    const capsWithNoBn = detectVoiceCapabilities({
      navigator: {
        onLine: true,
        mediaDevices: { getUserMedia: vi.fn() },
      },
      MediaRecorder: vi.fn(),
      speechSynthesis: {
        getVoices: () => [{ lang: 'en-US', name: 'English' }],
      },
      SpeechSynthesisUtterance: vi.fn(),
    });

    expect(capsWithNoBn.hasMediaRecorder).toBe(true);
    expect(capsWithNoBn.hasSpeechSynthesis).toBe(true);
    expect(capsWithNoBn.hasEnglishTtsVoice).toBe(true);
    expect(capsWithNoBn.hasBengaliTtsVoice).toBe(false);
  });

  it('handles microphone permission granted and denied cleanly', async () => {
    const trackStop = vi.fn();
    class MockMediaRecorder {
      constructor() {
        this.mimeType = 'audio/webm';
        this.state = 'inactive';
      }
      start() {
        this.state = 'recording';
        this.ondataavailable?.({
          data: new Blob(['audio-bytes'], { type: 'audio/webm' }),
        });
      }
      stop() {
        this.state = 'inactive';
        this.onstop?.();
      }
    }

    const grantedRec = createAudioRecorder({
      navigator: {
        mediaDevices: {
          getUserMedia: vi.fn(async () => ({
            getTracks: () => [{ stop: trackStop }],
          })),
        },
      },
      MediaRecorder: MockMediaRecorder,
    });

    await grantedRec.start();
    const stopped = await grantedRec.stop();
    expect(stopped.format).toBe('webm');
    expect(trackStop).toHaveBeenCalledTimes(1);

    const deniedRec = createAudioRecorder({
      navigator: {
        mediaDevices: {
          getUserMedia: vi.fn(async () => {
            const e = new Error('Denied');
            e.name = 'NotAllowedError';
            throw e;
          }),
        },
      },
      MediaRecorder: MockMediaRecorder,
    });

    await expect(deniedRec.start()).rejects.toMatchObject({
      code: 'mic_permission_denied',
    });
  });

  it('validates empty, oversized, and unsupported audio blobs', () => {
    expect(validateAudioBlob(new Blob([], { type: 'audio/wav' }))).toEqual({
      valid: false,
      errorCode: 'empty_audio',
    });
    expect(
      validateAudioBlob({ size: MAX_RECORDING_BYTES + 1, type: 'audio/wav' })
    ).toEqual({
      valid: false,
      errorCode: 'audio_too_large',
    });
    expect(
      validateAudioBlob({ size: 100, type: 'audio/flac' })
    ).toEqual({
      valid: false,
      errorCode: 'invalid_audio_format',
    });
  });

  it('handles Bengali and English transcription via proxy and offline/network errors', async () => {
    const blob = new Blob(['synthetic-audio'], { type: 'audio/wav' });

    const offlineRes = await transcribeWithBhashiniProxy(blob, {
      language: 'bn',
      isOnline: false,
    });
    expect(offlineRes.success).toBe(false);
    expect(offlineRes.errorCode).toBe('offline_unavailable');

    const bnRes = await transcribeWithBhashiniProxy(blob, {
      language: 'bn',
      isOnline: true,
      fetchImpl: vi.fn(async () => ({
        ok: true,
        json: async () => ({ ok: true, transcript: 'অঞ্জলি মণ্ডল' }),
      })),
    });
    expect(bnRes.success).toBe(true);
    expect(bnRes.transcript).toBe('অঞ্জলি মণ্ডল');

    const netErrRes = await transcribeWithBhashiniProxy(blob, {
      language: 'en',
      isOnline: true,
      fetchImpl: vi.fn(async () => {
        throw new Error('Network down');
      }),
    });
    expect(netErrRes.success).toBe(false);
    expect(netErrRes.errorCode).toBe('network_error');
  });

  it('supports TTS playback, cancellation, and missing Bengali voice fallback', async () => {
    const cancelSpy = vi.fn();
    const speakSpy = vi.fn();
    function MockUtterance(text) {
      this.text = text;
    }

    const noBnWin = {
      navigator: { onLine: false },
      speechSynthesis: {
        getVoices: () => [{ lang: 'en-US' }],
        cancel: cancelSpy,
        speak: speakSpy,
      },
      SpeechSynthesisUtterance: MockUtterance,
    };

    const bnMissing = await playTextToSpeech('স্বাগতম', {
      language: 'bn',
      preferBackend: false,
      win: noBnWin,
    });
    expect(bnMissing.playing).toBe(false);
    expect(bnMissing.errorCode).toBe('bengali_voice_missing');

    const enPlayback = await playTextToSpeech('Hello operator', {
      language: 'en',
      preferBackend: false,
      win: noBnWin,
    });
    expect(enPlayback.playing).toBe(true);
    expect(speakSpy).toHaveBeenCalledTimes(1);
    enPlayback.stop();
    expect(cancelSpy).toHaveBeenCalledTimes(2);
  });

  it('reports offline state cleanly in backend health check', async () => {
    expect(await checkVoiceBackendHealth({ isOnline: false })).toEqual({
      available: false,
      bhashiniConfigured: false,
      reason: 'offline',
    });
  });
});

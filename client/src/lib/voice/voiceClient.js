import { blobToBase64, validateAudioBlob } from './audioRecorder';
import { detectVoiceCapabilities } from './voiceCapabilities';

const DEFAULT_API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  '/api/voice';

/**
 * Checks backend BHASHINI proxy health cleanly; returns unconfigured/offline state on failure.
 */
export async function checkVoiceBackendHealth({
  fetchImpl = typeof fetch !== 'undefined' ? fetch : null,
  apiBase = DEFAULT_API_BASE,
  isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true,
} = {}) {
  if (!isOnline || !fetchImpl) {
    return { available: false, bhashiniConfigured: false, reason: 'offline' };
  }

  try {
    const res = await fetchImpl(`${apiBase}/health`);
    if (!res.ok) {
      return { available: false, bhashiniConfigured: false, reason: 'backend_unavailable' };
    }
    const data = await res.json();
    return {
      available: true,
      bhashiniConfigured: Boolean(data?.bhashiniConfigured),
      reason: data?.bhashiniConfigured ? null : 'service_not_configured',
    };
  } catch {
    return { available: false, bhashiniConfigured: false, reason: 'network_error' };
  }
}

/**
 * Sends recorded audio to the secure Express BHASHINI proxy (never directly from browser with keys).
 */
export async function transcribeWithBhashiniProxy(
  blob,
  {
    language = 'bn',
    fetchImpl = typeof fetch !== 'undefined' ? fetch : null,
    apiBase = DEFAULT_API_BASE,
    isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true,
  } = {}
) {
  if (!isOnline) {
    return { success: false, transcript: '', errorCode: 'offline_unavailable' };
  }

  const check = validateAudioBlob(blob);
  if (!check.valid) {
    return { success: false, transcript: '', errorCode: check.errorCode };
  }

  if (!fetchImpl) {
    return { success: false, transcript: '', errorCode: 'network_error' };
  }

  try {
    const audioBase64 = await blobToBase64(blob);
    const res = await fetchImpl(`${apiBase}/asr`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        audioBase64,
        audioFormat: check.format,
        samplingRate: 16000,
        language,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.ok) {
      return {
        success: false,
        transcript: '',
        errorCode: data?.errorCode || 'asr_failed',
      };
    }

    return {
      success: true,
      transcript: (data.transcript || '').trim(),
      provider: 'bhashini',
      errorCode: null,
    };
  } catch {
    return { success: false, transcript: '', errorCode: 'network_error' };
  }
}

/**
 * Synthesizes speech via BHASHINI proxy or explicit browser SpeechSynthesis fallback (only when voice exists).
 */
export async function playTextToSpeech(
  text,
  {
    language = 'bn',
    preferBackend = true,
    fetchImpl = typeof fetch !== 'undefined' ? fetch : null,
    apiBase = DEFAULT_API_BASE,
    win = typeof window !== 'undefined' ? window : null,
  } = {}
) {
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    return { playing: false, provider: null, errorCode: 'empty_text', stop: () => {} };
  }

  const caps = detectVoiceCapabilities(win);

  if (preferBackend && caps.isOnline && fetchImpl) {
    try {
      const res = await fetchImpl(`${apiBase}/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, language }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok && data?.audioBase64 && typeof Audio !== 'undefined') {
        const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        await audio.play();
        return {
          playing: true,
          provider: 'bhashini',
          errorCode: null,
          stop: () => {
            audio.pause();
            audio.currentTime = 0;
          },
        };
      }
    } catch {
      // Fall through to explicit browser capability check if backend unavailable
    }
  }

  if (!caps.hasSpeechSynthesis) {
    return {
      playing: false,
      provider: null,
      errorCode: caps.isOnline ? 'tts_unavailable' : 'offline_unavailable',
      stop: () => {},
    };
  }

  if (language === 'bn' && !caps.hasBengaliTtsVoice) {
    return {
      playing: false,
      provider: null,
      errorCode: 'bengali_voice_missing',
      stop: () => {},
    };
  }

  const utterance = new win.SpeechSynthesisUtterance(cleanText);
  utterance.lang = language === 'bn' ? 'bn-IN' : 'en-IN';
  win.speechSynthesis.cancel();
  win.speechSynthesis.speak(utterance);

  return {
    playing: true,
    provider: 'browser_speech_synthesis',
    errorCode: null,
    stop: () => win.speechSynthesis.cancel(),
  };
}

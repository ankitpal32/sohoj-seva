export const MAX_RECORDING_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_AUDIO_MIME_PREFIXES = [
  'audio/wav',
  'audio/webm',
  'audio/ogg',
  'audio/mpeg',
  'audio/mp3',
];

export function mapMimeToAudioFormat(mimeType = '') {
  const lower = String(mimeType).toLowerCase();
  if (lower.includes('wav')) return 'wav';
  if (lower.includes('ogg')) return 'ogg';
  if (lower.includes('mpeg') || lower.includes('mp3')) return 'mp3';
  if (lower.includes('webm')) return 'webm';
  return null;
}

export function validateAudioBlob(blob) {
  if (!blob || typeof blob.size !== 'number' || blob.size <= 0) {
    return { valid: false, errorCode: 'empty_audio' };
  }
  if (blob.size > MAX_RECORDING_BYTES) {
    return { valid: false, errorCode: 'audio_too_large' };
  }
  const format = mapMimeToAudioFormat(blob.type || 'audio/webm');
  if (!format) {
    return { valid: false, errorCode: 'invalid_audio_format' };
  }
  return { valid: true, format, errorCode: null };
}

export async function blobToBase64(blob) {
  if (blob && typeof blob.arrayBuffer === 'function' && typeof btoa === 'function') {
    const buffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('audio_read_failed'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Creates a transparent, operator-initiated microphone recorder.
 * Releases media tracks immediately on stop or error; never persists audio.
 */
export function createAudioRecorder(win = typeof window !== 'undefined' ? window : null) {
  let mediaRecorder = null;
  let stream = null;
  let chunks = [];

  async function start() {
    if (!win?.navigator?.mediaDevices?.getUserMedia || !win?.MediaRecorder) {
      const err = new Error('mic_unsupported');
      err.code = 'mic_unsupported';
      throw err;
    }

    try {
      stream = await win.navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      const name = err?.name || '';
      const code =
        name === 'NotAllowedError' || name === 'PermissionDeniedError'
          ? 'mic_permission_denied'
          : 'mic_unavailable';
      const wrapped = new Error(code);
      wrapped.code = code;
      throw wrapped;
    }

    chunks = [];
    mediaRecorder = new win.MediaRecorder(stream);
    mediaRecorder.ondataavailable = (event) => {
      if (event?.data && event.data.size > 0) {
        chunks.push(event.data);
      }
    };
    mediaRecorder.start();
  }

  function stopTracks() {
    if (stream && typeof stream.getTracks === 'function') {
      stream.getTracks().forEach((t) => t.stop());
    }
    stream = null;
  }

  function stop() {
    return new Promise((resolve, reject) => {
      if (!mediaRecorder) {
        stopTracks();
        reject(Object.assign(new Error('empty_audio'), { code: 'empty_audio' }));
        return;
      }

      const recorder = mediaRecorder;
      mediaRecorder = null;

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || chunks[0]?.type || 'audio/webm';
        const blob = new Blob(chunks, { type: mimeType });
        chunks = [];
        stopTracks();

        const check = validateAudioBlob(blob);
        if (!check.valid) {
          reject(
            Object.assign(new Error(check.errorCode), { code: check.errorCode })
          );
          return;
        }
        resolve({ blob, format: check.format });
      };

      recorder.onerror = () => {
        chunks = [];
        stopTracks();
        reject(Object.assign(new Error('recording_failed'), { code: 'recording_failed' }));
      };

      recorder.stop();
    });
  }

  function cancel() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try {
        mediaRecorder.stop();
      } catch {
        // Ignore stop error during cancel
      }
    }
    mediaRecorder = null;
    chunks = [];
    stopTracks();
  }

  return { start, stop, cancel };
}

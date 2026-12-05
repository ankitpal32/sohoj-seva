/**
 * Detects actual browser voice capabilities without assuming support.
 */
export function detectVoiceCapabilities(win = typeof window !== 'undefined' ? window : null) {
  if (!win) {
    return {
      hasMediaRecorder: false,
      hasSpeechRecognition: false,
      hasSpeechSynthesis: false,
      hasBengaliTtsVoice: false,
      hasEnglishTtsVoice: false,
      isOnline: false,
    };
  }

  const nav = win.navigator || {};
  const hasMediaRecorder = Boolean(
    nav.mediaDevices &&
      typeof nav.mediaDevices.getUserMedia === 'function' &&
      typeof win.MediaRecorder === 'function'
  );

  const hasSpeechRecognition = Boolean(
    win.SpeechRecognition || win.webkitSpeechRecognition
  );

  const hasSpeechSynthesis = Boolean(
    win.speechSynthesis && typeof win.SpeechSynthesisUtterance === 'function'
  );

  let hasBengaliTtsVoice = false;
  let hasEnglishTtsVoice = false;

  if (hasSpeechSynthesis && typeof win.speechSynthesis.getVoices === 'function') {
    const voices = win.speechSynthesis.getVoices() || [];
    hasBengaliTtsVoice = voices.some((v) =>
      String(v?.lang || '').toLowerCase().startsWith('bn')
    );
    hasEnglishTtsVoice = voices.some((v) =>
      String(v?.lang || '').toLowerCase().startsWith('en')
    );
  }

  return {
    hasMediaRecorder,
    hasSpeechRecognition,
    hasSpeechSynthesis,
    hasBengaliTtsVoice,
    hasEnglishTtsVoice,
    isOnline: typeof nav.onLine === 'boolean' ? nav.onLine : true,
  };
}

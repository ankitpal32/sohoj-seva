import { useEffect, useRef, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { playTextToSpeech } from '../../lib/voice/voiceClient';

/**
 * Optional Text-to-Speech playback button for reviewed explanations and guidance.
 * Never speaks sensitive applicant IDs or numbers automatically.
 */
export default function VoicePlaybackControl({ text, language: propLang }) {
  const { language, t } = useLanguage();
  const targetLang = propLang || (language === 'bn' ? 'bn' : 'en');
  const [playing, setPlaying] = useState(false);
  const [errorCode, setErrorCode] = useState(null);
  const stopRef = useRef(null);

  useEffect(() => {
    return () => {
      stopRef.current?.();
    };
  }, []);

  const handleToggle = async () => {
    if (playing) {
      stopRef.current?.();
      stopRef.current = null;
      setPlaying(false);
      return;
    }

    setErrorCode(null);
    const res = await playTextToSpeech(text, { language: targetLang });
    if (!res.playing) {
      setErrorCode(res.errorCode || 'tts_unavailable');
      setPlaying(false);
      return;
    }

    stopRef.current = res.stop;
    setPlaying(true);
  };

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleToggle}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
      >
        {playing ? (
          <>
            <Square className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
            <span>{t.voice.stopPlayBtn}</span>
          </>
        ) : (
          <>
            <Volume2 className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
            <span>{t.voice.playBtn}</span>
          </>
        )}
      </button>
      {errorCode && (
        <span className="text-[11px] text-amber-800">
          {t.voice.errors[errorCode] || t.voice.errors.tts_unavailable}
        </span>
      )}
    </div>
  );
}

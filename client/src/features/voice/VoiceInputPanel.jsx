import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Check, X, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { createAudioRecorder } from '../../lib/voice/audioRecorder';
import { transcribeWithBhashiniProxy } from '../../lib/voice/voiceClient';
import { detectVoiceCapabilities } from '../../lib/voice/voiceCapabilities';

/**
 * Optional voice input panel with explicit consent, recording timer,
 * editable transcription review, and operator confirmation gate.
 * Never auto-applies or overwrites existing field values without confirmation.
 */
export default function VoiceInputPanel({ onConfirmText, compact = false }) {
  const { language, t } = useLanguage();
  const isOnline = useOnlineStatus();
  const [voiceLang, setVoiceLang] = useState(language === 'bn' ? 'bn' : 'en');
  const [recording, setRecording] = useState(false);
  const [durationSec, setDurationSec] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [draftTranscript, setDraftTranscript] = useState('');
  const [hasTranscript, setHasTranscript] = useState(false);
  const [errorCode, setErrorCode] = useState(null);

  const recorderRef = useRef(null);
  const timerRef = useRef(null);

  const caps = detectVoiceCapabilities();

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      recorderRef.current?.cancel();
    };
  }, []);

  const handleStart = async () => {
    if (!isOnline) {
      setErrorCode('offline_unavailable');
      return;
    }

    setErrorCode(null);
    setHasTranscript(false);
    setDraftTranscript('');

    const recorder = createAudioRecorder();
    recorderRef.current = recorder;

    try {
      await recorder.start();
      setRecording(true);
      setDurationSec(0);
      timerRef.current = setInterval(() => {
        setDurationSec((s) => s + 1);
      }, 1000);
    } catch (err) {
      setErrorCode(err?.code || 'mic_unavailable');
      recorderRef.current = null;
    }
  };

  const handleStop = async () => {
    clearInterval(timerRef.current);
    setRecording(false);
    const recorder = recorderRef.current;
    recorderRef.current = null;
    if (!recorder) return;

    setTranscribing(true);
    try {
      const { blob } = await recorder.stop();
      const res = await transcribeWithBhashiniProxy(blob, {
        language: voiceLang,
        isOnline,
      });
      if (!res.success) {
        setErrorCode(res.errorCode || 'asr_failed');
      } else {
        setDraftTranscript(res.transcript);
        setHasTranscript(true);
      }
    } catch (err) {
      setErrorCode(err?.code || 'asr_failed');
    } finally {
      setTranscribing(false);
    }
  };

  const handleConfirm = () => {
    const clean = draftTranscript.trim();
    if (!clean) return;
    onConfirmText?.(clean);
    setDraftTranscript('');
    setHasTranscript(false);
  };

  const handleReject = () => {
    setDraftTranscript('');
    setHasTranscript(false);
    setErrorCode(null);
  };

  return (
    <div
      className={`rounded-lg border border-slate-200 bg-slate-50/80 ${
        compact ? 'p-3' : 'p-4'
      } space-y-2.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#14532d]">
          {t.voice.optionalBadge}
        </span>

        <div className="flex items-center gap-1.5">
          <label htmlFor="voice-lang-select" className="text-[11px] text-slate-600">
            {t.voice.voiceLangLabel}:
          </label>
          <select
            id="voice-lang-select"
            value={voiceLang}
            onChange={(e) => setVoiceLang(e.target.value)}
            disabled={recording || transcribing}
            className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] text-slate-800"
          >
            <option value="bn">বাংলা</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-600">
        {isOnline ? t.voice.externalNotice : t.voice.offlineNotice}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {!recording ? (
          <button
            type="button"
            onClick={handleStart}
            disabled={!isOnline || !caps.hasMediaRecorder || transcribing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#166534] bg-white px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#f0fdf4] disabled:opacity-50"
          >
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.voice.startRecording}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStop}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
          >
            <Square className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t.voice.stopRecording} ({String(Math.floor(durationSec / 60)).padStart(2, '0')}:
              {String(durationSec % 60).padStart(2, '0')})
            </span>
          </button>
        )}

        {transcribing && (
          <span className="text-xs font-medium text-slate-600">
            {t.voice.transcribing}
          </span>
        )}
      </div>

      {errorCode && (
        <div
          role="alert"
          className="flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t.voice.errors[errorCode] || t.voice.errors.asr_failed}</span>
        </div>
      )}

      {hasTranscript && (
        <div className="space-y-2 border-t border-slate-200 pt-2.5">
          <label className="block text-[11px] font-semibold text-slate-700">
            {t.voice.transcriptLabel}
          </label>
          <input
            type="text"
            value={draftTranscript}
            onChange={(e) => setDraftTranscript(e.target.value)}
            placeholder={t.voice.transcriptPlaceholder}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#166534] focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-1 rounded-md bg-[#166534] px-3 py-1 text-xs font-semibold text-white hover:bg-[#14532d]"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.voice.confirmBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleReject}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.voice.rejectBtn}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

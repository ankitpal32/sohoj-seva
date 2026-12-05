import { ArrowLeft, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import VoicePlaybackControl from '../voice/VoicePlaybackControl';

export default function AssessmentQuestionStep({
  condition,
  currentIndex,
  totalCount,
  value,
  fieldError,
  language,
  t,
  onChange,
  onBack,
  onNext,
}) {
  const lang = language === 'bn' ? 'bn' : 'en';
  const progressPercent = Math.round(((currentIndex + 1) / totalCount) * 100);
  const isLast = currentIndex === totalCount - 1;

  const progressText = t.questions.progressLabel
    .replace('{{current}}', String(currentIndex + 1))
    .replace('{{total}}', String(totalCount));

  let errorMessage = null;
  if (fieldError) {
    if (fieldError.type === 'missing') {
      errorMessage = t.questions.missingError;
    } else if (fieldError.conditionType === 'number_range') {
      errorMessage = t.questions.invalidAgeError;
    } else {
      errorMessage = t.questions.invalidOptionError;
    }
  }

  return (
    <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
      {/* Progress Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>{progressText}</span>
          <span>{progressPercent}%</span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-[#F7E5D2]"
          role="progressbar"
          aria-valuenow={currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={totalCount}
        >
          <div
            className="h-full rounded-full bg-[#D95A00]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="mt-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-[#D95A00]">
            {condition.label[lang]}
          </p>
          <VoicePlaybackControl text={condition.question[lang]} language={lang} />
        </div>
        <h3 className="mt-1.5 text-base font-bold leading-snug text-slate-900 sm:text-lg">
          {condition.question[lang]}
        </h3>
        {condition.helpText?.[lang] && (
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            {condition.helpText[lang]}
          </p>
        )}
      </div>

      {/* Input Control */}
      <div className="mt-5">
        {condition.type === 'number_range' ? (
          <div>
            <label
              htmlFor={`question-${condition.id}`}
              className="sr-only"
            >
              {condition.question[lang]}
            </label>
            <input
              id={`question-${condition.id}`}
              type="number"
              inputMode="numeric"
              min={0}
              max={120}
              value={value ?? ''}
              onChange={(e) => onChange(condition.id, e.target.value)}
              placeholder={t.questions.agePlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:outline-none sm:max-w-xs"
            />
          </div>
        ) : (
          <div className="space-y-2.5" role="radiogroup" aria-label={condition.label[lang]}>
            {(condition.options || []).map((option) => {
              const selected = value === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChange(condition.id, option.value)}
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-3.5 text-left text-sm font-semibold transition-colors ${
                    selected
                      ? 'border-[#D95A00] bg-[#F7E5D2] text-[#702900]'
                      : 'border-[#F7E5D2] bg-white text-[#702900] hover:bg-[#FDF8F3]'
                  }`}
                >
                  <span>{option.label[lang]}</span>
                  {selected && (
                    <CheckCircle2
                      className="h-4.5 w-4.5 shrink-0 text-[#D95A00]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#F7E5D2] pt-5 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#702900] bg-white px-4 py-2.5 text-sm font-semibold text-[#702900] transition-colors hover:bg-[#FDF8F3] sm:min-h-10"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.questions.backBtn}</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B34700]"
        >
          <span>{isLast ? t.questions.evaluateBtn : t.questions.nextBtn}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

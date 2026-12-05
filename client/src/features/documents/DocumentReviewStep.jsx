import { useRef } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  FileUp,
  Info,
  Loader2,
  ScanText,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { DOCUMENT_STATUSES } from '../../lib/documents/documentStatuses';
import { NAME_COMPARISON_OUTCOMES } from '../../lib/documents/nameComparator';
import { SUPPORTED_OCR_LANGUAGES } from '../../lib/ocr/ocrService';
import VoiceInputPanel from '../voice/VoiceInputPanel';
import VoicePlaybackControl from '../voice/VoicePlaybackControl';

const DOC_STATUS_STYLES = {
  [DOCUMENT_STATUSES.NOT_UPLOADED]: 'border-slate-200 bg-slate-100 text-slate-700',
  [DOCUMENT_STATUSES.MISSING]: 'border-amber-200 bg-amber-50 text-amber-800',
  [DOCUMENT_STATUSES.PROCESSING]: 'border-sky-200 bg-sky-50 text-sky-800',
  [DOCUMENT_STATUSES.NEEDS_REVIEW]: 'border-amber-200 bg-amber-50 text-amber-800',
  [DOCUMENT_STATUSES.REVIEWED]: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  [DOCUMENT_STATUSES.UNABLE_TO_PROCESS]: 'border-red-200 bg-red-50 text-red-800',
};

const NAME_OUTCOME_STYLES = {
  [NAME_COMPARISON_OUTCOMES.STRONG_SIMILARITY]:
    'border-emerald-200 bg-emerald-50 text-emerald-800',
  [NAME_COMPARISON_OUTCOMES.POSSIBLE_VARIATION]:
    'border-amber-200 bg-amber-50 text-amber-800',
  [NAME_COMPARISON_OUTCOMES.SIGNIFICANT_DIFFERENCE]:
    'border-red-200 bg-red-50 text-red-800',
  [NAME_COMPARISON_OUTCOMES.INSUFFICIENT_TEXT]:
    'border-slate-200 bg-slate-100 text-slate-700',
};

export default function DocumentReviewStep({
  schemeConfig,
  language,
  t,
  docSession,
  onBackToResult,
  onContinueToPreparation,
}) {
  const lang = language === 'bn' ? 'bn' : 'en';
  const fileInputRef = useRef(null);

  const {
    selectedDocId,
    setSelectedDocId,
    records,
    ocrLanguage,
    setOcrLanguage,
    preprocessEnabled,
    setPreprocessEnabled,
    ocrProgress,
    completeness,
    nameComparisons,
    uploadDocument,
    runOcr,
    updateExtractedText,
    updateExtractedName,
    saveReviewedResult,
    removeDocument,
  } = docSession;

  const activeDocMeta =
    completeness.items.find((d) => d.id === selectedDocId) ||
    completeness.items[0];
  const activeRecord = activeDocMeta ? records[activeDocMeta.id] : null;
  const activeStatus =
    activeRecord?.status ||
    activeDocMeta?.status ||
    DOCUMENT_STATUSES.NOT_UPLOADED;
  const isProcessing = activeStatus === DOCUMENT_STATUSES.PROCESSING;

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file && activeDocMeta) {
      uploadDocument(activeDocMeta.id, file);
    }
    event.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header & Privacy / OCR Notices */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h3 className="text-lg font-bold text-slate-900 sm:text-xl">
          {t.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {t.subtitle}
        </p>

        <div className="mt-4 space-y-2.5">
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs leading-relaxed text-slate-700">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]"
              aria-hidden="true"
            />
            <span>{t.privacyNotice}</span>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-900">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <div>
              <p>{t.ocrLimitationNotice}</p>
              <p className="mt-1 text-amber-800">{t.offlineOcrNotice}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Document Selector + Review Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Document List */}
        <section className="rounded-xl border border-[#F7E5D2] bg-white p-4 sm:p-5">
          <h4 className="text-sm font-bold text-[#702900]">
            {t.docListTitle}
          </h4>
          <ul className="mt-3 space-y-2">
            {completeness.items.map((doc) => {
              const isSelected = activeDocMeta?.id === doc.id;
              return (
                <li key={doc.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-[#D95A00] bg-[#F7E5D2]/70'
                        : 'border-[#F7E5D2] bg-white hover:bg-[#FDF8F3]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-900">
                      {doc.label[lang]}
                    </p>
                    <div className="mt-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          DOC_STATUS_STYLES[doc.status]
                        }`}
                      >
                        {t.statuses[doc.status]}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Active Document Workspace */}
        {activeDocMeta && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-4">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {activeDocMeta.label[lang]}
                </h4>
                <p className="mt-0.5 text-xs text-slate-500">
                  {schemeConfig.name[lang]}
                </p>
              </div>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  DOC_STATUS_STYLES[activeStatus]
                }`}
              >
                {t.statuses[activeStatus]}
              </span>
            </div>

            {/* Upload / Replace / Remove Controls */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/bmp"
                capture="environment"
                onChange={handleFileChange}
                className="sr-only"
                id="document-image-upload"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#B34700] disabled:opacity-50 sm:min-h-9 sm:w-auto"
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                <span>
                  {activeRecord?.hasFile ? t.replaceLabel : t.uploadLabel}
                </span>
              </button>

              {activeRecord?.hasFile && (
                <button
                  type="button"
                  onClick={() => removeDocument(activeDocMeta.id)}
                  disabled={isProcessing}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 sm:min-h-9 sm:w-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.removeBtn}</span>
                </button>
              )}
            </div>

            {/* Validation / OCR Error */}
            {activeRecord?.errorCode && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
              >
                {t.ocrErrors[activeRecord.errorCode] || t.ocrErrors.ocr_failed}
              </div>
            )}

            {/* Restored without image notice */}
            {activeRecord?.restoredWithoutImage && !activeRecord?.previewUrl && (
              <div className="mt-4 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-sky-900">
                {t.imageNotPersistedNote ||
                  'Previous OCR text and status were restored. Re-upload an image if you need a fresh preview.'}
              </div>
            )}

            {/* Image Preview & OCR Controls */}
            {(activeRecord?.previewUrl || activeRecord?.restoredWithoutImage) && (
              <div className="mt-4 space-y-4">
                {activeRecord?.previewUrl && (
                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <img
                      src={activeRecord.previewUrl}
                      alt={t.previewAlt}
                      className="mx-auto max-h-60 rounded object-contain"
                    />
                  </div>
                )}

                {activeDocMeta.supportsOcr && activeRecord?.previewUrl && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="ocr-lang-select"
                          className="text-xs font-semibold text-slate-700"
                        >
                          {t.ocrLanguageLabel}:
                        </label>
                        <select
                          id="ocr-lang-select"
                          value={ocrLanguage}
                          onChange={(e) => setOcrLanguage(e.target.value)}
                          disabled={isProcessing}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                        >
                          {SUPPORTED_OCR_LANGUAGES.map((code) => (
                            <option key={code} value={code}>
                              {t.ocrLanguages[code]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => runOcr(activeDocMeta.id)}
                        disabled={isProcessing}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#D95A00] bg-white px-3.5 py-2 text-xs font-bold text-[#D95A00] transition-colors hover:bg-[#FDF8F3] disabled:opacity-50 sm:min-h-9 sm:w-auto"
                      >
                        {isProcessing ? (
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <ScanText className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{t.runOcrBtn}</span>
                      </button>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={preprocessEnabled}
                        onChange={(e) => setPreprocessEnabled(e.target.checked)}
                        disabled={isProcessing}
                        className="rounded border-slate-300 text-[#166534]"
                      />
                      <span>{t.preprocessLabel}</span>
                    </label>

                    {isProcessing && (
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-slate-700">
                          {t.ocrProgressLabel.replace(
                            '{{progress}}',
                            String(ocrProgress)
                          )}
                        </p>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full bg-[#166534]"
                            style={{ width: `${ocrProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Editable OCR Text & Name */}
                <div className="space-y-3">
                  {activeDocMeta.supportsOcr && (
                    <div>
                      <label
                        htmlFor="extracted-ocr-text"
                        className="block text-xs font-semibold text-slate-800"
                      >
                        {t.extractedTextLabel}
                      </label>
                      <textarea
                        id="extracted-ocr-text"
                        rows={4}
                        value={activeRecord.extractedText || ''}
                        onChange={(e) =>
                          updateExtractedText(activeDocMeta.id, e.target.value)
                        }
                        placeholder={t.extractedTextPlaceholder}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:outline-none"
                      />
                    </div>
                  )}

                  {activeDocMeta.extractsName && (
                    <div className="space-y-2">
                      <label
                        htmlFor="extracted-doc-name"
                        className="block text-xs font-semibold text-slate-800"
                      >
                        {t.extractedNameLabel}
                      </label>
                      <input
                        id="extracted-doc-name"
                        type="text"
                        value={activeRecord.extractedName || ''}
                        onChange={(e) =>
                          updateExtractedName(activeDocMeta.id, e.target.value)
                        }
                        placeholder={t.extractedNamePlaceholder}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:outline-none"
                      />
                      <VoiceInputPanel
                        compact
                        onConfirmText={(text) =>
                          updateExtractedName(activeDocMeta.id, text)
                        }
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.notVerifiedNote}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => saveReviewedResult(activeDocMeta.id)}
                      disabled={isProcessing}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#B34700] disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>{t.saveReviewedBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Document Completeness Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileSearch className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
            <h4 className="text-base font-semibold text-slate-900">
              {t.completenessTitle}
            </h4>
          </div>
          <VoicePlaybackControl
            text={
              completeness.isComplete
                ? t.completenessComplete
                : t.completenessIncomplete.replace(
                    '{{count}}',
                    String(completeness.attentionItems.length)
                  )
            }
            language={lang}
          />
        </div>

        <p
          className={`mt-2 text-sm font-medium ${
            completeness.isComplete ? 'text-emerald-800' : 'text-amber-900'
          }`}
        >
          {completeness.isComplete
            ? t.completenessComplete
            : t.completenessIncomplete.replace(
                '{{count}}',
                String(completeness.attentionItems.length)
              )}
        </p>

        <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {completeness.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5"
            >
              <span className="text-xs font-medium text-slate-800">
                {item.label[lang]}
              </span>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                  DOC_STATUS_STYLES[item.status]
                }`}
              >
                {t.statuses[item.status]}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Cross-Document Name Comparison */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2">
          <Users className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
          <h4 className="text-base font-semibold text-slate-900">
            {t.nameComparisonTitle}
          </h4>
        </div>
        <p className="mt-1.5 text-xs text-slate-600">
          {t.nameComparisonSafeguard}
        </p>

        {nameComparisons.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-xs text-slate-600">
            {t.nameComparisonEmpty}
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {nameComparisons.map((cmp) => (
              <div
                key={`${cmp.docAId}-${cmp.docBId}`}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900">
                    {cmp.docALabel[lang]} ↔ {cmp.docBLabel[lang]}
                  </p>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      NAME_OUTCOME_STYLES[cmp.outcome]
                    }`}
                  >
                    {t.nameOutcomes[cmp.outcome]}
                  </span>
                </div>
                {cmp.scriptMismatch ? (
                  <p className="mt-2 text-xs text-slate-600">
                    {t.crossScriptNote}
                  </p>
                ) : (
                  cmp.similarity !== null && (
                    <p className="mt-2 text-xs text-slate-600">
                      {t.similarityScoreLabel}:{' '}
                      {Math.round(cmp.similarity * 100)}%
                    </p>
                  )
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Back & Continue Navigation */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBackToResult}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.backToResultBtn}</span>
        </button>

        <button
          type="button"
          onClick={onContinueToPreparation}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B34700]"
        >
          <span>{t.continueToPrepBtn}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

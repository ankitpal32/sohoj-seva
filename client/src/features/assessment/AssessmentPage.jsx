import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HardDrive, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useAssessmentSession } from './useAssessmentSession';
import { useDocumentReviewSession } from '../documents/useDocumentReviewSession';
import { usePreparationSession } from '../preparation/usePreparationSession';
import AssessmentIntro from './AssessmentIntro';
import AssessmentQuestionStep from './AssessmentQuestionStep';
import AssessmentResult from './AssessmentResult';
import DocumentReviewStep from '../documents/DocumentReviewStep';
import PreparationStep from '../preparation/PreparationStep';

export default function AssessmentPage() {
  const { language, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSessionId = searchParams.get('sessionId');

  const handleSessionIdAssigned = useCallback(
    (assignedId) => {
      setSearchParams({ sessionId: assignedId }, { replace: true });
    },
    [setSearchParams]
  );

  const assessmentT = t.assessment;
  const documentsT = t.documents;
  const prepT = t.preparation;

  const {
    sessionId,
    restoredSession,
    isRestoring,
    saveState,
    storageErrorCode,
    persistPatch,
    schemeConfig,
    conditions,
    step,
    currentIndex,
    currentCondition,
    answers,
    fieldError,
    assessmentResult,
    setAnswer,
    startQuestions,
    goBack,
    goNext,
    goToDocuments,
    backToResult,
    goToPreparation,
    backToDocuments,
    restart,
  } = useAssessmentSession({
    schemeId: 'annapurna-yojana',
    initialSessionId,
    language,
    onSessionIdAssigned: handleSessionIdAssigned,
  });

  const docSession = useDocumentReviewSession(schemeConfig, sessionId);

  const prepSession = usePreparationSession({
    sessionId,
    restoredSession,
    persistPatch,
    schemeConfig,
    assessmentResult,
    answers,
    documentRecords: docSession.records,
    completeness: docSession.completeness,
    uiLanguage: language,
  });

  const handleFullRestart = () => {
    docSession.clearAllDocuments();
    prepSession.clearPreviews();
    restart();
  };

  const stepsOrder = [
    { key: 'intro', label: assessmentT.stepLabels.intro },
    { key: 'questions', label: assessmentT.stepLabels.questions },
    { key: 'result', label: assessmentT.stepLabels.result },
    { key: 'documents', label: documentsT.stepLabel },
    { key: 'preparation', label: prepT.stepLabel },
  ];

  let storageBanner = null;
  if (saveState === 'error') {
    const errText =
      storageErrorCode === 'storage_quota_exceeded'
        ? t.storage.quotaError
        : storageErrorCode === 'storage_unavailable'
          ? t.storage.unavailableError
          : t.storage.genericError;
    storageBanner = (
      <div
        role="alert"
        className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
      >
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{errText}</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header & Metadata */}
      <section className="no-print rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {assessmentT.pageTitle}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            <HardDrive className="h-3 w-3 text-[#166534]" aria-hidden="true" />
            <span>
              {isRestoring
                ? t.storage.restoring
                : saveState === 'saving'
                  ? t.storage.saving
                  : `${sessionId} • ${t.storage.saved}`}
            </span>
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
          <span>
            {assessmentT.schemeVersionLabel}: v{schemeConfig.version}
          </span>
          <span>
            {assessmentT.effectiveDateLabel}: {schemeConfig.effectiveDate}
          </span>
          <span>
            {assessmentT.verifiedOnLabel}: {schemeConfig.verifiedOn}
          </span>
        </div>

        {storageBanner}

        {/* Step Indicator */}
        <ol className="mt-4 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:grid-cols-5">
          {stepsOrder.map((item) => {
            const active = step === item.key;
            return (
              <li
                key={item.key}
                className={`rounded-lg border px-2.5 py-2 text-center text-xs font-semibold ${
                  active
                    ? 'border-[#D95A00] bg-[#F7E5D2] text-[#702900]'
                    : 'border-[#F7E5D2] bg-[#FDF8F3] text-[#702900]/65'
                }`}
              >
                {item.label}
              </li>
            );
          })}
        </ol>
      </section>

      {step === 'intro' && (
        <AssessmentIntro
          schemeConfig={schemeConfig}
          language={language}
          t={assessmentT}
          onStart={startQuestions}
        />
      )}

      {step === 'questions' && currentCondition && (
        <AssessmentQuestionStep
          condition={currentCondition}
          currentIndex={currentIndex}
          totalCount={conditions.length}
          value={answers[currentCondition.id]}
          fieldError={fieldError}
          language={language}
          t={assessmentT}
          onChange={setAnswer}
          onBack={goBack}
          onNext={goNext}
        />
      )}

      {step === 'result' && assessmentResult && (
        <AssessmentResult
          schemeConfig={schemeConfig}
          result={assessmentResult}
          language={language}
          t={assessmentT}
          onContinueToDocuments={goToDocuments}
          onRestart={handleFullRestart}
        />
      )}

      {step === 'documents' && (
        <DocumentReviewStep
          schemeConfig={schemeConfig}
          language={language}
          t={documentsT}
          docSession={docSession}
          onBackToResult={backToResult}
          onContinueToPreparation={goToPreparation}
        />
      )}

      {step === 'preparation' && (
        <PreparationStep
          t={prepT}
          prepSession={prepSession}
          onBackToDocs={backToDocuments}
        />
      )}
    </div>
  );
}

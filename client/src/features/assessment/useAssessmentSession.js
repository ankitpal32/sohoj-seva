import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSchemeConfig } from '../../lib/eligibility/schemeLoader';
import { validateConditionAnswer } from '../../lib/eligibility/schemaValidator';
import { evaluateEligibility } from '../../lib/eligibility/eligibilityEvaluator';
import {
  SESSION_STATUSES,
  createSession,
  generateSessionId,
  getSession,
  saveSessionPatch,
} from '../../lib/storage/sessionRepository';

/**
 * Manages assessment session state with IndexedDB persistence (no raw PII/Aadhaar).
 * Flow: 'intro' -> 'questions' -> 'result' -> 'documents' -> 'preparation'
 */
export function useAssessmentSession({
  schemeId = 'annapurna-yojana',
  initialSessionId = null,
  language = 'en',
  onSessionIdAssigned,
} = {}) {
  const schemeConfig = useMemo(() => getSchemeConfig(schemeId), [schemeId]);
  const conditions = useMemo(
    () =>
      [...schemeConfig.conditions].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0)
      ),
    [schemeConfig]
  );

  const [sessionId, setSessionId] = useState(
    () => initialSessionId || generateSessionId()
  );
  const [restoredSession, setRestoredSession] = useState(null);
  const [isRestoring, setIsRestoring] = useState(Boolean(initialSessionId));
  const [saveState, setSaveState] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [storageErrorCode, setStorageErrorCode] = useState(null);

  const [step, setStep] = useState('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [fieldError, setFieldError] = useState(null);
  const [assessmentResult, setAssessmentResult] = useState(null);

  const persistPatch = useCallback(
    async (targetId, patch) => {
      setSaveState('saving');
      setStorageErrorCode(null);
      try {
        await saveSessionPatch(targetId, patch);
        setSaveState('saved');
      } catch (err) {
        setSaveState('error');
        setStorageErrorCode(err?.code || 'storage_error');
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    async function initOrRestore() {
      if (initialSessionId && restoredSession?.id === initialSessionId) {
        setIsRestoring(false);
        return;
      }

      if (initialSessionId) {
        setIsRestoring(true);
        try {
          const existing = await getSession(initialSessionId);
          if (!active) return;

          if (existing) {
            setSessionId(existing.id);
            setRestoredSession(existing);
            setAnswers(existing.answers || {});
            setAssessmentResult(existing.assessmentResult || null);
            setStep(existing.step || 'intro');
            setSaveState('saved');
          } else {
            const created = await createSession({
              id: initialSessionId,
              schemeId: schemeConfig.schemeId,
              schemeVersion: schemeConfig.version,
              language,
            });
            if (!active) return;
            setSessionId(created.id);
            setRestoredSession(created);
            setSaveState('saved');
          }
        } catch (err) {
          if (!active) return;
          setSaveState('error');
          setStorageErrorCode(err?.code || 'storage_error');
        } finally {
          if (active) setIsRestoring(false);
        }
      } else {
        try {
          const created = await createSession({
            id: sessionId,
            schemeId: schemeConfig.schemeId,
            schemeVersion: schemeConfig.version,
            language,
          });
          if (!active) return;
          setRestoredSession(created);
          setSaveState('saved');
          onSessionIdAssigned?.(created.id);
        } catch (err) {
          if (!active) return;
          setSaveState('error');
          setStorageErrorCode(err?.code || 'storage_error');
        }
      }
    }

    initOrRestore();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSessionId]);

  const currentCondition = conditions[currentIndex] || null;

  const setAnswer = (conditionId, value) => {
    const nextAnswers = {
      ...answers,
      [conditionId]: value,
    };
    setAnswers(nextAnswers);
    setFieldError(null);
    persistPatch(sessionId, { answers: nextAnswers });
  };

  const startQuestions = () => {
    setStep('questions');
    setCurrentIndex(0);
    setFieldError(null);
    persistPatch(sessionId, {
      step: 'questions',
      status: SESSION_STATUSES.IN_PROGRESS,
    });
  };

  const goBack = () => {
    setFieldError(null);
    if (step === 'result') {
      setStep('questions');
      setCurrentIndex(conditions.length - 1);
      persistPatch(sessionId, { step: 'questions' });
      return;
    }
    if (step === 'questions') {
      if (currentIndex > 0) {
        setCurrentIndex((idx) => idx - 1);
      } else {
        setStep('intro');
        persistPatch(sessionId, { step: 'intro' });
      }
    }
  };

  const goNext = () => {
    if (!currentCondition) return;

    const check = validateConditionAnswer(
      currentCondition,
      answers[currentCondition.id]
    );

    if (check.status !== 'valid') {
      setFieldError({
        type: check.status,
        conditionType: currentCondition.type,
      });
      return;
    }

    setFieldError(null);

    if (currentIndex < conditions.length - 1) {
      setCurrentIndex((idx) => idx + 1);
    } else {
      const result = evaluateEligibility(schemeConfig, answers);
      setAssessmentResult(result);
      setStep('result');
      persistPatch(sessionId, {
        step: 'result',
        answers,
        assessmentResult: result,
        status: SESSION_STATUSES.ASSESSMENT_COMPLETE,
      });
    }
  };

  const goToDocuments = () => {
    setStep('documents');
    persistPatch(sessionId, {
      step: 'documents',
      status: SESSION_STATUSES.DOCUMENTS_PENDING,
    });
  };

  const backToResult = () => {
    setStep('result');
    persistPatch(sessionId, { step: 'result' });
  };

  const goToPreparation = () => {
    setStep('preparation');
    persistPatch(sessionId, {
      step: 'preparation',
      status: SESSION_STATUSES.CHECKLIST_READY,
    });
  };

  const backToDocuments = () => {
    setStep('documents');
    persistPatch(sessionId, { step: 'documents' });
  };

  const restart = async () => {
    const newId = generateSessionId();
    setSessionId(newId);
    setAnswers({});
    setFieldError(null);
    setAssessmentResult(null);
    setCurrentIndex(0);
    setStep('intro');
    onSessionIdAssigned?.(newId);
    try {
      const created = await createSession({
        id: newId,
        schemeId: schemeConfig.schemeId,
        schemeVersion: schemeConfig.version,
        language,
      });
      setRestoredSession(created);
      setSaveState('saved');
    } catch (err) {
      setSaveState('error');
      setStorageErrorCode(err?.code || 'storage_error');
    }
  };

  return {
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
  };
}

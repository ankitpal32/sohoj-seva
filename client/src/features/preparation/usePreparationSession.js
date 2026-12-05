import { useEffect, useMemo, useState } from 'react';
import { generateChecklistData } from '../../lib/documents/checklistGenerator';
import { generateApplicationDraft } from '../../lib/documents/draftGenerator';
import { buildDocumentPdf, downloadPdfBlob } from '../../lib/documents/pdfGenerator';

/**
 * Manages checklist & application draft generation, operator edits, stale detection, and PDF export.
 */
export function usePreparationSession({
  sessionId,
  restoredSession,
  persistPatch,
  schemeConfig,
  assessmentResult,
  answers,
  documentRecords,
  completeness,
  uiLanguage,
}) {
  const [docLanguage, setDocLanguageState] = useState(
    uiLanguage === 'en' ? 'en' : 'bn'
  );
  const [activeTab, setActiveTab] = useState('checklist');
  const [operatorEdits, setOperatorEdits] = useState({});
  const [operatorReviewed, setOperatorReviewedState] = useState(false);
  const [generatedAt, setGeneratedAt] = useState(() =>
    new Date().toISOString()
  );
  const [lastSnapshotKey, setLastSnapshotKey] = useState('');
  const [cleared, setCleared] = useState(false);
  const [exportError, setExportError] = useState(false);

  useEffect(() => {
    if (!restoredSession) return;
    if (restoredSession.operatorEdits) {
      setOperatorEdits(restoredSession.operatorEdits);
    }
    if (typeof restoredSession.operatorReviewed === 'boolean') {
      setOperatorReviewedState(restoredSession.operatorReviewed);
    }
    if (restoredSession.docLanguage) {
      setDocLanguageState(restoredSession.docLanguage);
    }
  }, [restoredSession]);

  const currentSnapshotKey = useMemo(
    () =>
      JSON.stringify({
        answers,
        docStatuses: Object.entries(documentRecords || {}).map(([id, rec]) => [
          id,
          rec?.status,
          rec?.extractedName,
        ]),
        outcome: assessmentResult?.overallOutcome,
      }),
    [answers, documentRecords, assessmentResult]
  );

  const isStale = Boolean(
    lastSnapshotKey && lastSnapshotKey !== currentSnapshotKey
  );

  const checklist = useMemo(() => {
    if (cleared) return null;
    return generateChecklistData({
      schemeConfig,
      sessionId,
      assessmentResult,
      completeness,
      language: docLanguage,
      generatedAt,
    });
  }, [
    cleared,
    schemeConfig,
    sessionId,
    assessmentResult,
    completeness,
    docLanguage,
    generatedAt,
  ]);

  const draft = useMemo(() => {
    if (cleared) return null;
    return generateApplicationDraft({
      schemeConfig,
      sessionId,
      assessmentResult,
      documentRecords,
      completeness,
      answers,
      operatorEdits,
      operatorReviewed,
      language: docLanguage,
      generatedAt,
    });
  }, [
    cleared,
    schemeConfig,
    sessionId,
    assessmentResult,
    documentRecords,
    completeness,
    answers,
    operatorEdits,
    operatorReviewed,
    docLanguage,
    generatedAt,
  ]);

  const setDocLanguage = (lang) => {
    setDocLanguageState(lang);
    persistPatch?.(sessionId, { docLanguage: lang });
  };

  const setOperatorReviewed = (val) => {
    setOperatorReviewedState(val);
    persistPatch?.(sessionId, { operatorReviewed: val });
  };

  const updateDraftField = (fieldId, value) => {
    const nextEdits = {
      ...operatorEdits,
      [fieldId]: value,
    };
    setOperatorEdits(nextEdits);
    setOperatorReviewedState(false);
    persistPatch?.(sessionId, {
      operatorEdits: nextEdits,
      operatorReviewed: false,
    });
  };

  const regenerate = () => {
    setLastSnapshotKey(currentSnapshotKey);
    setCleared(false);
    setExportError(false);
    setGeneratedAt(new Date().toISOString());
  };

  const clearPreviews = () => {
    setCleared(true);
    setExportError(false);
    setOperatorReviewedState(false);
  };

  const exportChecklistPdf = () => {
    if (!checklist) return;
    setExportError(false);
    try {
      const { blob, filename } = buildDocumentPdf(checklist, docLanguage);
      downloadPdfBlob(blob, filename);
    } catch {
      setExportError(true);
    }
  };

  const exportDraftPdf = () => {
    if (!draft || !operatorReviewed) return;
    setExportError(false);
    try {
      const { blob, filename } = buildDocumentPdf(draft, docLanguage);
      downloadPdfBlob(blob, filename);
    } catch {
      setExportError(true);
    }
  };

  return {
    sessionId,
    docLanguage,
    setDocLanguage,
    activeTab,
    setActiveTab,
    operatorEdits,
    operatorReviewed,
    setOperatorReviewed,
    isStale,
    cleared,
    exportError,
    checklist,
    draft,
    updateDraftField,
    regenerate,
    clearPreviews,
    exportChecklistPdf,
    exportDraftPdf,
    initSnapshotIfNeeded: () => {
      if (!lastSnapshotKey) {
        setLastSnapshotKey(currentSnapshotKey);
      }
    },
  };
}

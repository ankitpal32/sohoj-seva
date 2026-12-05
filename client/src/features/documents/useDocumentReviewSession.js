import { useEffect, useMemo, useRef, useState } from 'react';
import { DOCUMENT_STATUSES } from '../../lib/documents/documentStatuses';
import { validateDocumentCompleteness } from '../../lib/documents/documentCompleteness';
import { compareDocumentNames } from '../../lib/documents/nameComparator';
import { validateImageFile } from '../../lib/ocr/imagePreprocessor';
import {
  extractPrintedText,
  terminateOcrWorker,
} from '../../lib/ocr/ocrService';
import {
  deleteDocumentReview,
  getSessionDocuments,
  saveDocumentReview,
} from '../../lib/storage/sessionRepository';

/**
 * Manages document review state with IndexedDB metadata/OCR-text persistence.
 * Never persists raw identity-document images to IndexedDB; revokes ObjectURLs on cleanup.
 */
export function useDocumentReviewSession(schemeConfig, sessionId) {
  const requiredDocs = useMemo(
    () => schemeConfig?.requiredDocuments || [],
    [schemeConfig]
  );

  const [selectedDocId, setSelectedDocId] = useState(
    () => requiredDocs[0]?.id || ''
  );
  const [records, setRecords] = useState({});
  const [ocrLanguage, setOcrLanguage] = useState('eng+ben');
  const [preprocessEnabled, setPreprocessEnabled] = useState(true);
  const [ocrProgress, setOcrProgress] = useState(0);

  const objectUrlsRef = useRef(new Set());

  useEffect(() => {
    let active = true;
    async function loadSavedDocs() {
      if (!sessionId) return;
      try {
        const savedMap = await getSessionDocuments(sessionId);
        if (!active) return;
        const hydrated = {};
        for (const [docId, row] of Object.entries(savedMap)) {
          hydrated[docId] = {
            ...row,
            file: null,
            previewUrl: null,
            restoredWithoutImage: Boolean(row.hasFile),
          };
        }
        setRecords(hydrated);
      } catch {
        // Handled gracefully if storage is unavailable
      }
    }
    loadSavedDocs();
    return () => {
      active = false;
    };
  }, [sessionId]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
      terminateOcrWorker();
    };
  }, []);

  const revokeUrlIfAny = (url) => {
    if (url && objectUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current.delete(url);
    }
  };

  const persistDoc = (docId, record) => {
    if (!sessionId) return;
    saveDocumentReview(sessionId, docId, record).catch(() => {});
  };

  const uploadDocument = (docId, file) => {
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      const nextRec = {
        ...(records[docId] || {}),
        hasFile: false,
        file: null,
        previewUrl: null,
        status: DOCUMENT_STATUSES.UNABLE_TO_PROCESS,
        errorCode: validation.errorCode,
      };
      setRecords((prev) => ({ ...prev, [docId]: nextRec }));
      persistDoc(docId, nextRec);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    objectUrlsRef.current.add(previewUrl);

    const nextRec = {
      hasFile: true,
      file,
      fileName: file.name,
      mimeType: file.type,
      previewUrl,
      restoredWithoutImage: false,
      extractedText: '',
      extractedName: '',
      ocrConfidence: null,
      status: DOCUMENT_STATUSES.NEEDS_REVIEW,
      errorCode: null,
    };

    setRecords((prev) => {
      revokeUrlIfAny(prev[docId]?.previewUrl);
      return { ...prev, [docId]: nextRec };
    });
    persistDoc(docId, nextRec);
  };

  const runOcr = async (docId) => {
    const target = records[docId];
    if (!target?.file) {
      const nextRec = {
        ...(target || {}),
        status: DOCUMENT_STATUSES.UNABLE_TO_PROCESS,
        errorCode: 'missing_file',
      };
      setRecords((prev) => ({ ...prev, [docId]: nextRec }));
      persistDoc(docId, nextRec);
      return;
    }

    setOcrProgress(0);
    setRecords((prev) => ({
      ...prev,
      [docId]: {
        ...prev[docId],
        status: DOCUMENT_STATUSES.PROCESSING,
        errorCode: null,
      },
    }));

    const outcome = await extractPrintedText(target.file, {
      language: ocrLanguage,
      preprocess: preprocessEnabled,
      onProgress: (pct) => setOcrProgress(pct),
    });

    setRecords((prev) => {
      const current = prev[docId];
      if (!current) return prev;

      const updated = !outcome.success
        ? {
            ...current,
            status: DOCUMENT_STATUSES.UNABLE_TO_PROCESS,
            errorCode: outcome.errorCode,
          }
        : {
            ...current,
            extractedText: outcome.text,
            ocrConfidence: outcome.confidence,
            status: DOCUMENT_STATUSES.NEEDS_REVIEW,
            errorCode: null,
          };

      persistDoc(docId, updated);
      return { ...prev, [docId]: updated };
    });
  };

  const updateExtractedText = (docId, text) => {
    setRecords((prev) => {
      const current = prev[docId] || {};
      const updated = {
        ...current,
        extractedText: text,
        status:
          current.status === DOCUMENT_STATUSES.REVIEWED
            ? DOCUMENT_STATUSES.NEEDS_REVIEW
            : current.status || DOCUMENT_STATUSES.NEEDS_REVIEW,
      };
      persistDoc(docId, updated);
      return { ...prev, [docId]: updated };
    });
  };

  const updateExtractedName = (docId, name) => {
    setRecords((prev) => {
      const current = prev[docId] || {};
      const updated = {
        ...current,
        extractedName: name,
        status:
          current.status === DOCUMENT_STATUSES.REVIEWED
            ? DOCUMENT_STATUSES.NEEDS_REVIEW
            : current.status || DOCUMENT_STATUSES.NEEDS_REVIEW,
      };
      persistDoc(docId, updated);
      return { ...prev, [docId]: updated };
    });
  };

  const saveReviewedResult = (docId) => {
    setRecords((prev) => {
      const current = prev[docId];
      if (!current?.hasFile) return prev;
      const updated = {
        ...current,
        status: DOCUMENT_STATUSES.REVIEWED,
        errorCode: null,
      };
      persistDoc(docId, updated);
      return { ...prev, [docId]: updated };
    });
  };

  const removeDocument = (docId) => {
    setRecords((prev) => {
      const next = { ...prev };
      revokeUrlIfAny(next[docId]?.previewUrl);
      delete next[docId];
      return next;
    });
    if (sessionId) {
      deleteDocumentReview(sessionId, docId).catch(() => {});
    }
  };

  const clearAllDocuments = () => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current.clear();
    setRecords({});
  };

  const completeness = useMemo(
    () => validateDocumentCompleteness(schemeConfig, records),
    [schemeConfig, records]
  );

  const nameComparisons = useMemo(
    () => compareDocumentNames(records, schemeConfig),
    [records, schemeConfig]
  );

  return {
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
    clearAllDocuments,
  };
}

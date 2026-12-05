import { classifyStorageError, db } from './db';

export const SESSION_STATUSES = {
  IN_PROGRESS: 'in_progress',
  ASSESSMENT_COMPLETE: 'assessment_complete',
  DOCUMENTS_PENDING: 'documents_pending',
  CHECKLIST_READY: 'checklist_ready',
  SUBMITTED_EXTERNALLY: 'submitted_externally',
  FOLLOW_UP_NEEDED: 'follow_up_needed',
  CLOSED: 'closed',
};

const VALID_SESSION_STATUSES = new Set(Object.values(SESSION_STATUSES));

export function generateSessionId() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SS-${datePart}-${randPart}`;
}

/**
 * Sanitizes a raw IndexedDB session record so corrupted or partial data never crashes the UI.
 * @param {unknown} raw
 * @returns {object | null}
 */
export function sanitizeSessionRecord(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !raw.id.trim()) {
    return null;
  }

  const now = new Date().toISOString();

  return {
    id: raw.id,
    schemeId: typeof raw.schemeId === 'string' ? raw.schemeId : 'annapurna-yojana',
    schemeVersion: typeof raw.schemeVersion === 'string' ? raw.schemeVersion : '1.0.0',
    status: VALID_SESSION_STATUSES.has(raw.status)
      ? raw.status
      : SESSION_STATUSES.IN_PROGRESS,
    language: raw.language === 'bn' ? 'bn' : 'en',
    step: typeof raw.step === 'string' ? raw.step : 'intro',
    answers: raw.answers && typeof raw.answers === 'object' ? raw.answers : {},
    assessmentResult:
      raw.assessmentResult && typeof raw.assessmentResult === 'object'
        ? raw.assessmentResult
        : null,
    operatorEdits:
      raw.operatorEdits && typeof raw.operatorEdits === 'object'
        ? raw.operatorEdits
        : {},
    operatorReviewed: Boolean(raw.operatorReviewed),
    docLanguage: raw.docLanguage === 'en' ? 'en' : 'bn',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
  };
}

function wrapError(error) {
  const classified = classifyStorageError(error);
  const err = new Error(classified.code);
  err.code = classified.code;
  err.isQuotaError = classified.isQuotaError;
  return err;
}

export async function createSession(
  {
    id = generateSessionId(),
    schemeId = 'annapurna-yojana',
    schemeVersion = '1.0.0',
    language = 'en',
  } = {},
  database = db
) {
  const now = new Date().toISOString();
  const record = sanitizeSessionRecord({
    id,
    schemeId,
    schemeVersion,
    status: SESSION_STATUSES.IN_PROGRESS,
    language,
    docLanguage: language === 'en' ? 'en' : 'bn',
    step: 'intro',
    answers: {},
    assessmentResult: null,
    operatorEdits: {},
    operatorReviewed: false,
    createdAt: now,
    updatedAt: now,
  });

  try {
    await database.sessions.put(record);
    return record;
  } catch (error) {
    throw wrapError(error);
  }
}

export async function getSession(sessionId, database = db) {
  if (!sessionId) return null;
  try {
    const raw = await database.sessions.get(sessionId);
    return sanitizeSessionRecord(raw);
  } catch (error) {
    throw wrapError(error);
  }
}

export async function listSessions(
  { search = '', status = 'all' } = {},
  database = db
) {
  try {
    const allRaw = await database.sessions.orderBy('updatedAt').reverse().toArray();
    const cleaned = allRaw.map(sanitizeSessionRecord).filter(Boolean);

    const query = search.trim().toLowerCase();

    return cleaned.filter((session) => {
      if (status !== 'all' && session.status !== status) {
        return false;
      }
      if (!query) return true;
      const haystack = `${session.id} ${session.schemeId} ${
        session.operatorEdits?.district_block_gp || ''
      }`.toLowerCase();
      return haystack.includes(query);
    });
  } catch (error) {
    throw wrapError(error);
  }
}

export async function saveSessionPatch(sessionId, patch = {}, database = db) {
  if (!sessionId) return null;
  try {
    const existing = await getSession(sessionId, database);
    const now = new Date().toISOString();
    const merged = sanitizeSessionRecord({
      ...(existing || { id: sessionId, createdAt: now }),
      ...patch,
      id: sessionId,
      updatedAt: now,
    });
    await database.sessions.put(merged);
    return merged;
  } catch (error) {
    throw wrapError(error);
  }
}

export async function deleteSession(sessionId, database = db) {
  if (!sessionId) return;
  try {
    await database.transaction(
      'rw',
      database.sessions,
      database.documents,
      async () => {
        await database.documents.where('sessionId').equals(sessionId).delete();
        await database.sessions.delete(sessionId);
      }
    );
  } catch (error) {
    throw wrapError(error);
  }
}

/**
 * Persists document review metadata and operator-reviewed OCR text/name.
 * Intentionally does NOT store raw image Blobs or DataURLs in IndexedDB.
 */
export async function saveDocumentReview(
  sessionId,
  docId,
  docData = {},
  database = db
) {
  if (!sessionId || !docId) return null;
  const key = `${sessionId}::${docId}`;
  const now = new Date().toISOString();

  const record = {
    key,
    sessionId,
    docId,
    hasFile: Boolean(docData.hasFile),
    fileName: typeof docData.fileName === 'string' ? docData.fileName : '',
    mimeType: typeof docData.mimeType === 'string' ? docData.mimeType : '',
    status: typeof docData.status === 'string' ? docData.status : 'not_uploaded',
    extractedText:
      typeof docData.extractedText === 'string' ? docData.extractedText : '',
    extractedName:
      typeof docData.extractedName === 'string' ? docData.extractedName : '',
    ocrConfidence:
      typeof docData.ocrConfidence === 'number' ? docData.ocrConfidence : null,
    errorCode: typeof docData.errorCode === 'string' ? docData.errorCode : null,
    updatedAt: now,
  };

  try {
    await database.documents.put(record);
    return record;
  } catch (error) {
    throw wrapError(error);
  }
}

export async function getSessionDocuments(sessionId, database = db) {
  if (!sessionId) return {};
  try {
    const rows = await database.documents
      .where('sessionId')
      .equals(sessionId)
      .toArray();

    const map = {};
    for (const row of rows) {
      if (row && typeof row.docId === 'string') {
        map[row.docId] = row;
      }
    }
    return map;
  } catch (error) {
    throw wrapError(error);
  }
}

export async function deleteDocumentReview(sessionId, docId, database = db) {
  if (!sessionId || !docId) return;
  const key = `${sessionId}::${docId}`;
  try {
    await database.documents.delete(key);
  } catch (error) {
    throw wrapError(error);
  }
}

export async function getPreference(key, defaultValue = null, database = db) {
  try {
    const row = await database.preferences.get(key);
    return row ? row.value : defaultValue;
  } catch {
    return defaultValue;
  }
}

export async function setPreference(key, value, database = db) {
  try {
    await database.preferences.put({
      key,
      value,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    throw wrapError(error);
  }
}

/**
 * Returns strictly non-PII session and document metadata records for local analytics.
 * Strips extractedText, extractedName, fileName, and operatorEdits at the repository boundary.
 */
export async function listAnalyticsRecords(database = db) {
  try {
    const [rawSessions, rawDocs] = await Promise.all([
      database.sessions.toArray(),
      database.documents.toArray(),
    ]);

    const sessions = rawSessions
      .map(sanitizeSessionRecord)
      .filter(Boolean)
      .map((s) => ({
        id: s.id,
        schemeId: s.schemeId,
        schemeVersion: s.schemeVersion,
        status: s.status,
        hasAssessmentResult: Boolean(s.assessmentResult),
        overallOutcome: s.assessmentResult?.overallOutcome || 'not_evaluated',
        assessmentManualReviewCount:
          s.assessmentResult?.summary?.manualReview || 0,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      }));

    const documents = rawDocs
      .filter((d) => d && typeof d.sessionId === 'string' && typeof d.docId === 'string')
      .map((d) => ({
        sessionId: d.sessionId,
        docId: d.docId,
        status: typeof d.status === 'string' ? d.status : 'not_uploaded',
        errorCode: typeof d.errorCode === 'string' ? d.errorCode : null,
        updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : null,
      }));

    return { sessions, documents };
  } catch (error) {
    throw wrapError(error);
  }
}

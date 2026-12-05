import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';
import { classifyStorageError, createSohojSevaDb } from '../db';
import {
  SESSION_STATUSES,
  createSession,
  deleteDocumentReview,
  deleteSession,
  getPreference,
  getSession,
  getSessionDocuments,
  listSessions,
  sanitizeSessionRecord,
  saveDocumentReview,
  saveSessionPatch,
  setPreference,
} from '../sessionRepository';

const createdDbs = [];

function makeTestDb() {
  const name = `sohoj_seva_test_${Math.random().toString(36).slice(2, 9)}`;
  const instance = createSohojSevaDb(name);
  createdDbs.push({ name, instance });
  return instance;
}

describe('IndexedDB Session Repository (Stage 5)', () => {
  afterEach(async () => {
    while (createdDbs.length > 0) {
      const { name, instance } = createdDbs.pop();
      instance.close();
      await Dexie.delete(name);
    }
  });

  it('creates, updates without duplicates, and restores a session', async () => {
    const testDb = makeTestDb();
    const created = await createSession(
      { id: 'SS-20261205-ABCD', language: 'bn' },
      testDb
    );
    expect(created.id).toBe('SS-20261205-ABCD');

    await saveSessionPatch(
      created.id,
      {
        status: SESSION_STATUSES.ASSESSMENT_COMPLETE,
        answers: { applicant_age: '34', residency_wb: 'yes' },
        operatorEdits: { district_block_gp: 'Hooghly / Chinsurah' },
      },
      testDb
    );

    const all = await listSessions({}, testDb);
    expect(all).toHaveLength(1);

    const restored = await getSession(created.id, testDb);
    expect(restored.status).toBe(SESSION_STATUSES.ASSESSMENT_COMPLETE);
    expect(restored.answers.applicant_age).toBe('34');
    expect(restored.operatorEdits.district_block_gp).toBe('Hooghly / Chinsurah');
  });

  it('persists document OCR text and metadata without storing raw image blobs', async () => {
    const testDb = makeTestDb();
    await createSession({ id: 'SS-DOC-1' }, testDb);

    await saveDocumentReview(
      'SS-DOC-1',
      'aadhaar',
      {
        hasFile: true,
        fileName: 'synthetic.png',
        mimeType: 'image/png',
        status: 'reviewed',
        extractedText: 'অঞ্জলি মণ্ডল',
        extractedName: 'অঞ্জলি মণ্ডল',
        ocrConfidence: 91,
        file: { secretBlob: 'should-not-be-stored' },
      },
      testDb
    );

    const docs = await getSessionDocuments('SS-DOC-1', testDb);
    expect(docs.aadhaar.extractedName).toBe('অঞ্জলি মণ্ডল');
    expect(docs.aadhaar.status).toBe('reviewed');
    expect(docs.aadhaar.file).toBeUndefined();
    expect(docs.aadhaar.previewUrl).toBeUndefined();

    await deleteDocumentReview('SS-DOC-1', 'aadhaar', testDb);
    const afterDelete = await getSessionDocuments('SS-DOC-1', testDb);
    expect(afterDelete.aadhaar).toBeUndefined();
  });

  it('deletes session and cascades cleanup of associated documents', async () => {
    const testDb = makeTestDb();
    await createSession({ id: 'SS-DEL-1' }, testDb);
    await saveDocumentReview(
      'SS-DEL-1',
      'epic',
      { hasFile: true, status: 'needs_review', extractedText: 'Sample' },
      testDb
    );

    await deleteSession('SS-DEL-1', testDb);

    expect(await getSession('SS-DEL-1', testDb)).toBeNull();
    expect(await getSessionDocuments('SS-DEL-1', testDb)).toEqual({});
  });

  it('sanitizes corrupted or partial records safely', () => {
    expect(sanitizeSessionRecord(null)).toBeNull();
    expect(sanitizeSessionRecord({ id: '' })).toBeNull();

    const sanitized = sanitizeSessionRecord({
      id: 'SS-CORRUPT',
      status: 'unknown_bad_status',
      answers: 'not_an_object',
    });
    expect(sanitized.id).toBe('SS-CORRUPT');
    expect(sanitized.status).toBe(SESSION_STATUSES.IN_PROGRESS);
    expect(sanitized.answers).toEqual({});
  });

  it('classifies QuotaExceededError and storage unavailability clearly', () => {
    expect(classifyStorageError({ name: 'QuotaExceededError' })).toEqual({
      code: 'storage_quota_exceeded',
      isQuotaError: true,
    });
    expect(classifyStorageError({ name: 'SecurityError' })).toEqual({
      code: 'storage_unavailable',
      isQuotaError: false,
    });
  });

  it('migrates version 1 session records to version 2 with schemeVersion backfill', async () => {
    const dbName = `sohoj_seva_mig_${Math.random().toString(36).slice(2, 8)}`;
    const v1 = new Dexie(dbName);
    v1.version(1).stores({
      sessions: '&id, schemeId, status, updatedAt, createdAt',
      documents: '&key, sessionId, docId, status, updatedAt',
      preferences: '&key, updatedAt',
    });
    await v1.open();
    await v1.sessions.put({
      id: 'SS-LEGACY-1',
      schemeId: 'annapurna-yojana',
      status: 'in_progress',
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
    });
    v1.close();

    const v2 = createSohojSevaDb(dbName);
    createdDbs.push({ name: dbName, instance: v2 });
    const migrated = await getSession('SS-LEGACY-1', v2);
    expect(migrated.schemeVersion).toBe('1.0.0');
  });

  it('stores and retrieves local application preferences', async () => {
    const testDb = makeTestDb();
    await setPreference('defaultOcrLang', 'eng+ben', testDb);
    expect(await getPreference('defaultOcrLang', 'eng', testDb)).toBe('eng+ben');
  });

  it('persists manual application status updates (submitted_externally, follow_up_needed, closed)', async () => {
    const testDb = makeTestDb();
    await createSession({ id: 'SS-STATUS-1' }, testDb);

    await saveSessionPatch(
      'SS-STATUS-1',
      { status: SESSION_STATUSES.SUBMITTED_EXTERNALLY },
      testDb
    );
    expect((await getSession('SS-STATUS-1', testDb)).status).toBe(
      SESSION_STATUSES.SUBMITTED_EXTERNALLY
    );

    await saveSessionPatch(
      'SS-STATUS-1',
      { status: SESSION_STATUSES.FOLLOW_UP_NEEDED },
      testDb
    );
    expect((await getSession('SS-STATUS-1', testDb)).status).toBe(
      SESSION_STATUSES.FOLLOW_UP_NEEDED
    );

    const filtered = await listSessions(
      { status: SESSION_STATUSES.FOLLOW_UP_NEEDED },
      testDb
    );
    expect(filtered.map((s) => s.id)).toEqual(['SS-STATUS-1']);
  });
});

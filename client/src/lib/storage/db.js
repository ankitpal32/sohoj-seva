import Dexie from 'dexie';

export const DB_NAME = 'sohoj_seva_db';

/**
 * Creates a versioned Dexie IndexedDB instance for Sohoj Seva.
 * Note: IndexedDB is unencrypted local browser storage.
 * @param {string} [name]
 * @returns {Dexie}
 */
export function createSohojSevaDb(name = DB_NAME) {
  const instance = new Dexie(name);

  instance.version(1).stores({
    sessions: '&id, schemeId, status, updatedAt, createdAt',
    documents: '&key, sessionId, docId, status, updatedAt',
    preferences: '&key, updatedAt',
  });

  instance
    .version(2)
    .stores({
      sessions: '&id, schemeId, status, updatedAt, createdAt, schemeVersion',
      documents: '&key, sessionId, docId, status, updatedAt',
      preferences: '&key, updatedAt',
    })
    .upgrade((tx) =>
      tx
        .table('sessions')
        .toCollection()
        .modify((session) => {
          if (!session.schemeVersion) {
            session.schemeVersion = '1.0.0';
          }
        })
    );

  return instance;
}

export const db = createSohojSevaDb();

/**
 * Classifies IndexedDB / Dexie errors into safe, non-sensitive error codes.
 * @param {unknown} error
 * @returns {{ code: string, isQuotaError: boolean }}
 */
export function classifyStorageError(error) {
  const name = error?.name || '';
  const innerName = error?.inner?.name || '';
  if (name === 'QuotaExceededError' || innerName === 'QuotaExceededError') {
    return { code: 'storage_quota_exceeded', isQuotaError: true };
  }
  if (
    name === 'SecurityError' ||
    name === 'InvalidStateError' ||
    name === 'OpenFailedError'
  ) {
    return { code: 'storage_unavailable', isQuotaError: false };
  }
  return { code: 'storage_error', isQuotaError: false };
}

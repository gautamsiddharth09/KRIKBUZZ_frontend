/**
 * IndexedDB snapshot cache for Metro / Tunnel Mode.
 *
 * Why IndexedDB instead of localStorage:
 *  - Scorecard snapshots, recent balls and commentary are structured objects
 *    that can be written on every delivery without blocking the main thread
 *    with synchronous JSON serialisation.
 *  - All operations are wrapped in try/catch so private mode, quota errors or
 *    test environments (jsdom) degrade gracefully to plain live mode.
 */
const DB_NAME = 'krikbuzz-offline';
const DB_VERSION = 1;
const STORE = 'scorecards';

function openDb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'matchId' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveMatchSnapshot(matchId, snapshot) {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({
        matchId,
        scorecard: snapshot.scorecard || null,
        lastSeq: Number(snapshot.lastSeq) || 0,
        balls: snapshot.balls || [],
        commentary: snapshot.commentary || [],
        savedAt: Date.now(),
      });
      tx.oncomplete = () => { db.close(); resolve(true); };
      tx.onerror = () => { db.close(); resolve(false); };
      tx.onabort = () => { db.close(); resolve(false); };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

export async function loadMatchSnapshot(matchId) {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).get(matchId);
      request.onsuccess = () => { db.close(); resolve(request.result || null); };
      request.onerror = () => { db.close(); resolve(null); };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

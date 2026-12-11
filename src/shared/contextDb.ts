import type { ContextDocument, ContextSet, GeminiUploadedFileRef } from './types';

const DB_NAME = 'page_notes_context_db';
const DB_VERSION = 1;
const SETS_STORE = 'sets';
const DOCS_STORE = 'documents';

let dbPromise: Promise<IDBDatabase> | null = null;

export function estimateTokens(input: string | number): number {
  const chars = typeof input === 'number' ? input : input.length;
  return Math.max(0, Math.ceil(chars / 4));
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(SETS_STORE)) {
        db.createObjectStore(SETS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(DOCS_STORE)) {
        const docsStore = db.createObjectStore(DOCS_STORE, { keyPath: 'id' });
        docsStore.createIndex('by_setId', 'setId', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Nie udało się otworzyć bazy IndexedDB.'));
    };
  });

  return dbPromise;
}

function wrapRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Błąd operacji IndexedDB.'));
  });
}

function waitTransaction(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Błąd transakcji IndexedDB.'));
    tx.onabort = () => reject(tx.error ?? new Error('Transakcja IndexedDB została przerwana.'));
  });
}

export async function listContextSets(): Promise<ContextSet[]> {
  const db = await openDb();
  const tx = db.transaction(SETS_STORE, 'readonly');
  const sets = await wrapRequest(tx.objectStore(SETS_STORE).getAll() as IDBRequest<ContextSet[]>);
  return sets.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getContextSet(id: string): Promise<ContextSet | null> {
  const db = await openDb();
  const tx = db.transaction(SETS_STORE, 'readonly');
  const found = await wrapRequest(
    tx.objectStore(SETS_STORE).get(id) as IDBRequest<ContextSet | undefined>,
  );
  return found ?? null;
}

export async function createContextSet(name: string): Promise<ContextSet> {
  const now = Date.now();
  const set: ContextSet = {
    id: generateId('set'),
    name: name.trim() || 'Nowy przedmiot',
    createdAt: now,
    updatedAt: now,
  };
  const db = await openDb();
  const tx = db.transaction(SETS_STORE, 'readwrite');
  tx.objectStore(SETS_STORE).put(set);
  await waitTransaction(tx);
  return set;
}

export async function renameContextSet(id: string, name: string): Promise<void> {
  const existing = await getContextSet(id);
  if (!existing) return;
  const updated: ContextSet = {
    ...existing,
    name: name.trim() || existing.name,
    updatedAt: Date.now(),
  };
  const db = await openDb();
  const tx = db.transaction(SETS_STORE, 'readwrite');
  tx.objectStore(SETS_STORE).put(updated);
  await waitTransaction(tx);
}

export async function deleteContextSet(id: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction([SETS_STORE, DOCS_STORE], 'readwrite');
  tx.objectStore(SETS_STORE).delete(id);

  const docsStore = tx.objectStore(DOCS_STORE);
  const index = docsStore.index('by_setId');
  const docKeys = await wrapRequest(index.getAllKeys(id));
  for (const key of docKeys) {
    docsStore.delete(key);
  }
  await waitTransaction(tx);
}

export async function listDocumentsInSet(setId: string): Promise<ContextDocument[]> {
  const db = await openDb();
  const tx = db.transaction(DOCS_STORE, 'readonly');
  const index = tx.objectStore(DOCS_STORE).index('by_setId');
  const docs = await wrapRequest(index.getAll(setId) as IDBRequest<ContextDocument[]>);
  return docs.sort((a, b) => a.createdAt - b.createdAt);
}

export async function addContextDocument(
  doc: Omit<ContextDocument, 'id' | 'createdAt'> & { id?: string; createdAt?: number },
): Promise<ContextDocument> {
  const fullDoc: ContextDocument = {
    ...doc,
    id: doc.id ?? generateId('doc'),
    createdAt: doc.createdAt ?? Date.now(),
  };
  const db = await openDb();
  const tx = db.transaction([DOCS_STORE, SETS_STORE], 'readwrite');
  tx.objectStore(DOCS_STORE).put(fullDoc);

  const setStore = tx.objectStore(SETS_STORE);
  const parentSet = await wrapRequest(
    setStore.get(fullDoc.setId) as IDBRequest<ContextSet | undefined>,
  );
  if (parentSet) {
    setStore.put({ ...parentSet, updatedAt: Date.now() });
  }

  await waitTransaction(tx);
  return fullDoc;
}

export async function updateContextDocument(doc: ContextDocument): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(DOCS_STORE, 'readwrite');
  tx.objectStore(DOCS_STORE).put(doc);
  await waitTransaction(tx);
}

export async function deleteContextDocument(docId: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(DOCS_STORE, 'readwrite');
  tx.objectStore(DOCS_STORE).delete(docId);
  await waitTransaction(tx);
}

export async function updateDocumentGeminiFile(
  docId: string,
  ref: GeminiUploadedFileRef | undefined,
): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(DOCS_STORE, 'readwrite');
  const store = tx.objectStore(DOCS_STORE);
  const existing = await wrapRequest(
    store.get(docId) as IDBRequest<ContextDocument | undefined>,
  );
  if (existing) {
    const next = { ...existing };
    if (ref) {
      next.geminiFile = ref;
    } else {
      delete next.geminiFile;
    }
    store.put(next);
  }
  await waitTransaction(tx);
}

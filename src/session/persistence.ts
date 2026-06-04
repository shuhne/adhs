import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Session } from './types';

interface AdhsDB extends DBSchema {
  sessions: { key: string; value: Session };
}

const DB_NAME = 'adhs-prototype';
const DB_VERSION = 1;
const STORE = 'sessions';

let dbPromise: Promise<IDBPDatabase<AdhsDB>> | null = null;

function getDb(): Promise<IDBPDatabase<AdhsDB>> {
  if (!dbPromise) {
    dbPromise = openDB<AdhsDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function saveSession(session: Session): Promise<void> {
  const db = await getDb();
  await db.put(STORE, session);
}

export async function getSession(id: string): Promise<Session | undefined> {
  const db = await getDb();
  return db.get(STORE, id);
}

export async function getAllSessions(): Promise<Session[]> {
  const db = await getDb();
  return db.getAll(STORE);
}

export async function deleteSession(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(STORE, id);
}

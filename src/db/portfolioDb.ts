import { DBSchema, IDBPDatabase, openDB } from 'idb';
import { getSeedPortfolios } from '../data/templates';
import { PortfolioRecord } from '../types/portfolio';

interface PortivaDB extends DBSchema {
  portfolios: {
    key: string;
    value: PortfolioRecord;
    indexes: { 'by-updatedAt': string };
  };
  preferences: {
    key: string;
    value: { key: string; value: string };
  };
}

// Keep the legacy database name so existing local portfolios remain accessible.
const DB_NAME = 'skillspace-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<PortivaDB>> | null = null;

function getDb(): Promise<IDBPDatabase<PortivaDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PortivaDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('portfolios')) {
          const store = db.createObjectStore('portfolios', { keyPath: 'id' });
          store.createIndex('by-updatedAt', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('preferences')) {
          db.createObjectStore('preferences', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

export async function initDatabaseAndSeed(): Promise<void> {
  const db = await getDb();
  const initialized = await db.get('preferences', 'seeded_v1');
  if (!initialized) {
    const existing = await db.count('portfolios');
    if (existing === 0) {
      const seeds = getSeedPortfolios();
      const tx = db.transaction('portfolios', 'readwrite');
      for (const item of seeds) {
        await tx.store.put(item);
      }
      await tx.done;
    }
    await db.put('preferences', { key: 'seeded_v1', value: 'true' });
  }
}

export async function listPortfolios(): Promise<PortfolioRecord[]> {
  await initDatabaseAndSeed();
  const db = await getDb();
  const all = await db.getAll('portfolios');
  return all.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function getPortfolio(id: string): Promise<PortfolioRecord | undefined> {
  await initDatabaseAndSeed();
  const db = await getDb();
  return db.get('portfolios', id);
}

export async function savePortfolio(portfolio: PortfolioRecord): Promise<PortfolioRecord> {
  const db = await getDb();
  const updated: PortfolioRecord = {
    ...portfolio,
    updatedAt: new Date().toISOString(),
  };
  await db.put('portfolios', updated);
  return updated;
}

export async function deletePortfolio(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('portfolios', id);
}

export async function duplicatePortfolio(id: string): Promise<PortfolioRecord | null> {
  const original = await getPortfolio(id);
  if (!original) return null;
  const now = new Date().toISOString();
  const copy: PortfolioRecord = {
    ...structuredClone(original),
    id: `pf_${Math.random().toString(36).slice(2, 9)}`,
    title: `${original.title} (${original.language === 'ar' ? 'نسخة' : 'Copy'})`,
    createdAt: now,
    updatedAt: now,
  };
  await savePortfolio(copy);
  return copy;
}

export async function getPreference(key: string, fallback: string): Promise<string> {
  const db = await getDb();
  const row = await db.get('preferences', key);
  return row ? row.value : fallback;
}

export async function setPreference(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.put('preferences', { key, value });
}

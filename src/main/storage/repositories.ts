import type { Artist, ConcertEvent, PurchaseIntent, RunSessionSnapshot } from '../../shared/types';
import type { AppDatabase } from './database';

interface EntityWithId {
  id: string;
}

interface JsonRepository<T extends EntityWithId> {
  save(entity: T): void;
  list(): T[];
  get(id: string): T | undefined;
}

function createJsonRepository<T extends EntityWithId>(db: AppDatabase, table: string): JsonRepository<T> {
  const saveStatement = db.prepare(`INSERT OR REPLACE INTO ${table} (id, payload) VALUES (?, ?)`);
  const listStatement = db.prepare(`SELECT payload FROM ${table} ORDER BY id ASC`);
  const getStatement = db.prepare(`SELECT payload FROM ${table} WHERE id = ?`);

  return {
    save(entity) {
      saveStatement.run(entity.id, JSON.stringify(entity));
    },
    list() {
      return listStatement.all().map((row) => JSON.parse((row as { payload: string }).payload) as T);
    },
    get(id) {
      const row = getStatement.get(id) as { payload: string } | undefined;
      return row ? (JSON.parse(row.payload) as T) : undefined;
    },
  };
}

export function createRepositories(db: AppDatabase) {
  return {
    artists: createJsonRepository<Artist>(db, 'artists'),
    events: createJsonRepository<ConcertEvent>(db, 'concert_events'),
    intents: createJsonRepository<PurchaseIntent>(db, 'purchase_intents'),
    runSessions: createJsonRepository<RunSessionSnapshot>(db, 'run_sessions'),
  };
}

function createMemoryRepository<T extends EntityWithId>(): JsonRepository<T> {
  const rows = new Map<string, T>();

  return {
    save(entity) {
      rows.set(entity.id, structuredClone(entity));
    },
    list() {
      return Array.from(rows.values()).map((entity) => structuredClone(entity));
    },
    get(id) {
      const entity = rows.get(id);
      return entity ? structuredClone(entity) : undefined;
    },
  };
}

export function createMemoryRepositories() {
  return {
    artists: createMemoryRepository<Artist>(),
    events: createMemoryRepository<ConcertEvent>(),
    intents: createMemoryRepository<PurchaseIntent>(),
    runSessions: createMemoryRepository<RunSessionSnapshot>(),
  };
}

import { app, ipcMain } from 'electron';
import { join } from 'node:path';
import { createDamaiFixtureAdapter } from '../adapters/damai/DamaiAdapter';
import { damaiFixtureEvent } from '../adapters/damai/damaiFixtureState';
import { createRunSession } from '../core/runSession';
import { buildCandidateQueue } from '../core/ruleEngine';
import { sampleArtist, sampleConcertEvent, sampleConcertEvents, samplePurchaseIntent } from '../shared/sampleData';
import { createMemoryRepositories, createRepositories } from './storage/repositories';

type Repositories = ReturnType<typeof createRepositories>;

async function createAppRepositories(): Promise<Repositories> {
  try {
    const { createDatabase } = await import('./storage/database');
    const db = createDatabase(join(app.getPath('userData'), 'concert-ticket.sqlite'));
    return createRepositories(db);
  } catch (error) {
    console.warn('SQLite unavailable in Electron runtime; using in-memory repositories.', error);
    return createMemoryRepositories();
  }
}

export function registerIpcHandlers(): void {
  const repositoriesPromise = createAppRepositories().then((repositories) => {
    repositories.artists.save(sampleArtist);
    sampleConcertEvents.forEach((event) => repositories.events.save(event));
    repositories.intents.save(samplePurchaseIntent);
    return repositories;
  });

  ipcMain.handle('app:get-dashboard', async () => ({
    artists: (await repositoriesPromise).artists.list(),
    events: (await repositoriesPromise).events.list(),
    intents: (await repositoriesPromise).intents.list(),
  }));

  ipcMain.handle('intent:preview-queue', () => buildCandidateQueue(sampleConcertEvent, samplePurchaseIntent));

  ipcMain.handle('run:start-fixture', async () => {
    const repositories = await repositoriesPromise;
    const session = createRunSession({
      id: `run-${Date.now()}`,
      event: damaiFixtureEvent,
      intent: samplePurchaseIntent,
      adapter: createDamaiFixtureAdapter(damaiFixtureEvent),
      now: () => new Date().toISOString(),
    });
    const snapshot = await session.start();
    repositories.runSessions.save(snapshot);
    return snapshot;
  });
}

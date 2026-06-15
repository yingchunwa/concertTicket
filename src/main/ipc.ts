import { app, ipcMain } from 'electron';
import { join } from 'node:path';
import { createDamaiFixtureAdapter } from '../adapters/damai/DamaiAdapter';
import { damaiFixtureEvent } from '../adapters/damai/damaiFixtureState';
import { createRunSession } from '../core/runSession';
import { buildCandidateQueue } from '../core/ruleEngine';
import { sampleArtist, sampleConcertEvent, samplePurchaseIntent } from '../shared/sampleData';
import { createDatabase } from './storage/database';
import { createRepositories } from './storage/repositories';

export function registerIpcHandlers(): void {
  const db = createDatabase(join(app.getPath('userData'), 'concert-ticket.sqlite'));
  const repositories = createRepositories(db);

  repositories.artists.save(sampleArtist);
  repositories.events.save(sampleConcertEvent);
  repositories.intents.save(samplePurchaseIntent);

  ipcMain.handle('app:get-dashboard', () => ({
    artists: repositories.artists.list(),
    events: repositories.events.list(),
    intents: repositories.intents.list(),
  }));

  ipcMain.handle('intent:preview-queue', () => buildCandidateQueue(sampleConcertEvent, samplePurchaseIntent));

  ipcMain.handle('run:start-fixture', async () => {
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

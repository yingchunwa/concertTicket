import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createDatabase } from './database';
import { createMemoryRepositories, createRepositories } from './repositories';
import { sampleArtist, sampleConcertEvent, samplePurchaseIntent } from '../../shared/sampleData';

describe('repositories', () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'concert-ticket-test-'));

  afterAll(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('saves and reads artists, events, and intents', () => {
    const db = createDatabase(join(tempDir, 'app.sqlite'));
    const repositories = createRepositories(db);

    repositories.artists.save(sampleArtist);
    repositories.events.save(sampleConcertEvent);
    repositories.intents.save(samplePurchaseIntent);

    expect(repositories.artists.list()).toEqual([sampleArtist]);
    expect(repositories.events.list()).toEqual([sampleConcertEvent]);
    expect(repositories.intents.list()).toEqual([samplePurchaseIntent]);

    db.close();
  });

  it('saves and reads entities with the in-memory fallback repositories', () => {
    const repositories = createMemoryRepositories();

    repositories.artists.save(sampleArtist);
    repositories.events.save(sampleConcertEvent);
    repositories.intents.save(samplePurchaseIntent);

    expect(repositories.artists.list()).toEqual([sampleArtist]);
    expect(repositories.events.list()).toEqual([sampleConcertEvent]);
    expect(repositories.intents.list()).toEqual([samplePurchaseIntent]);
  });
});

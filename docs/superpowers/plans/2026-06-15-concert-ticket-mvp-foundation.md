# Concert Ticket MVP Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runnable Electron + React + TypeScript MVP foundation that stores concert data locally, generates a prioritized ticket candidate queue, and runs a simulated Damai purchase-assist session up to human checkpoints.

**Architecture:** Keep ticket decision logic independent from platform automation. The renderer owns the form and queue preview, the main process owns local storage and browser/session orchestration, and platform adapters implement a shared contract so Damai can be replaced or supplemented by other ticket platforms later.

**Tech Stack:** Electron, electron-vite, React, TypeScript, Vitest, Testing Library, SQLite through better-sqlite3, Playwright for browser automation.

---

## Scope

This plan implements the first working foundation:

- A desktop app shell that can start locally.
- Shared domain types for artists, events, purchase intents, candidates, checkpoints, and run sessions.
- A deterministic rule engine for generating candidate queues.
- A SQLite repository layer for artists, events, intents, and run sessions.
- A platform adapter contract plus a simulated Damai adapter backed by fixture page state.
- A run-session coordinator that attempts candidates in order and stops at human checkpoints.
- A React UI for dashboard, intent setup, generated queue preview, and run console.

This plan does not automate the real Damai website yet. Real-page validation follows after the adapter has fixture coverage and the app has a stable browser/session boundary.

## File Structure

Create or modify these files:

- `package.json`: npm scripts, Electron entry, dependency metadata.
- `electron.vite.config.ts`: main/preload/renderer build configuration.
- `tsconfig.json`: shared TypeScript settings.
- `tsconfig.node.json`: Node/Electron build settings.
- `index.html`: renderer entry.
- `src/main/index.ts`: Electron main process, IPC wiring, app lifecycle.
- `src/main/ipc.ts`: typed IPC handlers for repository and run-session commands.
- `src/main/storage/database.ts`: SQLite connection and schema initialization.
- `src/main/storage/repositories.ts`: CRUD methods used by IPC.
- `src/main/browser/browserController.ts`: browser automation boundary.
- `src/preload/index.ts`: safe renderer API exposed with `contextBridge`.
- `src/shared/types.ts`: shared domain and IPC types.
- `src/shared/sampleData.ts`: seed objects used by UI and tests.
- `src/core/ruleEngine.ts`: candidate queue generation.
- `src/core/platformAdapter.ts`: adapter interface and checkpoint types.
- `src/core/runSession.ts`: orchestration of candidate attempts and checkpoint state.
- `src/adapters/damai/damaiFixtureState.ts`: fixture event state for MVP validation.
- `src/adapters/damai/DamaiAdapter.ts`: first adapter implementation against fixture state.
- `src/renderer/src/main.tsx`: React entry.
- `src/renderer/src/App.tsx`: app composition and state flow.
- `src/renderer/src/App.css`: restrained desktop UI styling.
- `src/renderer/src/components/Dashboard.tsx`: upcoming event and countdown view.
- `src/renderer/src/components/IntentForm.tsx`: purchase intent form.
- `src/renderer/src/components/CandidateQueue.tsx`: generated queue preview.
- `src/renderer/src/components/RunConsole.tsx`: run status and checkpoint view.
- `src/renderer/src/vite-env.d.ts`: renderer environment typings.
- `src/core/ruleEngine.test.ts`: rule engine unit tests.
- `src/core/runSession.test.ts`: session orchestration tests.
- `src/main/storage/repositories.test.ts`: SQLite repository tests.
- `src/adapters/damai/DamaiAdapter.test.ts`: fixture adapter tests.
- `src/renderer/src/App.test.tsx`: renderer smoke test.
- `vitest.config.ts`: unit and renderer test configuration.

---

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `electron.vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `index.html`
- Create: `vitest.config.ts`
- Create: `src/main/index.ts`
- Create: `src/preload/index.ts`
- Create: `src/renderer/src/main.tsx`
- Create: `src/renderer/src/App.tsx`
- Create: `src/renderer/src/App.css`
- Create: `src/renderer/src/vite-env.d.ts`

- [ ] **Step 1: Write the scaffold files**

Create `package.json`:

```json
{
  "name": "concert-ticket-assistant",
  "version": "0.1.0",
  "description": "Windows desktop assistant for concert ticket tracking and purchase intent execution.",
  "type": "module",
  "main": "out/main/index.js",
  "scripts": {
    "dev": "electron-vite dev",
    "build": "tsc --noEmit && electron-vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {},
  "devDependencies": {}
}
```

Create `electron.vite.config.ts`:

```ts
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
  },
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src'),
        '@shared': resolve('src/shared'),
        '@core': resolve('src/core'),
      },
    },
    plugins: [react()],
  },
});
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "types": ["vitest/globals"]
  },
  "include": ["src", "electron.vite.config.ts", "vitest.config.ts"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["electron.vite.config.ts", "vitest.config.ts", "src/main", "src/preload"]
}
```

Create `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Concert Ticket Assistant</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/renderer/src/main.tsx"></script>
  </body>
</html>
```

Create `vitest.config.ts`:

```ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
  resolve: {
    alias: {
      '@renderer': '/src/renderer/src',
      '@shared': '/src/shared',
      '@core': '/src/core',
    },
  },
});
```

Create `src/main/index.ts`:

```ts
import { app, BrowserWindow } from 'electron';
import { join } from 'node:path';

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 980,
    minHeight: 640,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
    return;
  }

  void mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
}

void app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

Create `src/preload/index.ts`:

```ts
import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('concertTicket', {
  version: '0.1.0',
});
```

Create `src/renderer/src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './App.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

Create `src/renderer/src/App.tsx`:

```tsx
export function App(): JSX.Element {
  return (
    <main className="app-shell">
      <section className="app-header">
        <p className="eyebrow">Concert Ticket Assistant</p>
        <h1>Ticket strategy workspace</h1>
        <p>Configure the acceptable ticket range before sale time, then execute the queue quickly in a real browser.</p>
      </section>
    </main>
  );
}
```

Create `src/renderer/src/App.css`:

```css
:root {
  color: #18212f;
  background: #f6f7f9;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

body {
  margin: 0;
}

.app-shell {
  min-height: 100vh;
  padding: 32px;
  box-sizing: border-box;
}

.app-header {
  max-width: 760px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #42526b;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
}

h1 {
  margin: 0 0 12px;
  font-size: 34px;
  line-height: 1.15;
}

p {
  line-height: 1.55;
}
```

Create `src/renderer/src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />

interface Window {
  concertTicket: {
    version: string;
  };
}
```

- [ ] **Step 2: Install dependencies**

Run:

```powershell
npm install react react-dom better-sqlite3 playwright
npm install -D @types/better-sqlite3 @types/node @types/react @types/react-dom @vitejs/plugin-react electron electron-vite jsdom typescript vitest @testing-library/jest-dom @testing-library/react
```

Expected: `package-lock.json` is created and `npm` exits with code 0.

- [ ] **Step 3: Verify scaffold builds and tests**

Run:

```powershell
npm run typecheck
npm test
```

Expected:

- `npm run typecheck` exits with code 0.
- `npm test` exits with code 0 and reports no test files or only passing tests, depending on Vitest version.

- [ ] **Step 4: Commit scaffold**

Run:

```powershell
git add package.json package-lock.json electron.vite.config.ts tsconfig.json tsconfig.node.json index.html vitest.config.ts src
git commit -m "chore: scaffold electron app"
```

---

### Task 2: Shared Domain Types And Sample Data

**Files:**
- Create: `src/shared/types.ts`
- Create: `src/shared/sampleData.ts`
- Create: `src/shared/sampleData.test.ts`

- [ ] **Step 1: Write failing sample-data test**

Create `src/shared/sampleData.test.ts`:

```ts
import { sampleConcertEvent, samplePurchaseIntent } from './sampleData';

describe('sample data', () => {
  it('uses Damai and a Jolin Tsai artist keyword', () => {
    expect(sampleConcertEvent.platform).toBe('damai');
    expect(sampleConcertEvent.artistNames).toContain('蔡依林');
    expect(samplePurchaseIntent.artistKeywords).toContain('蔡依林');
  });

  it('contains a budget and exactly two requested tickets', () => {
    expect(samplePurchaseIntent.budget.min).toBe(500);
    expect(samplePurchaseIntent.budget.max).toBe(1000);
    expect(samplePurchaseIntent.quantity).toBe(2);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm test -- src/shared/sampleData.test.ts
```

Expected: FAIL because `src/shared/sampleData.ts` does not exist.

- [ ] **Step 3: Create shared types and sample data**

Create `src/shared/types.ts`:

```ts
export type PlatformId = 'damai';

export type CheckpointType =
  | 'idle'
  | 'login-required'
  | 'verification-required'
  | 'queue'
  | 'final-submit'
  | 'payment'
  | 'success'
  | 'failed'
  | 'manual-intervention';

export interface Artist {
  id: string;
  names: string[];
  aliases: string[];
}

export interface ConcertEvent {
  id: string;
  artistId: string;
  artistNames: string[];
  city: string;
  venue: string;
  date: string;
  saleTime: string;
  platform: PlatformId;
  ticketUrl: string;
  sessions: TicketSession[];
}

export interface TicketSession {
  id: string;
  label: string;
  date: string;
  city: string;
  ticketTiers: TicketTier[];
}

export interface TicketTier {
  id: string;
  label: string;
  price: number;
  available: boolean;
  remainingQuantity: number;
}

export interface Attendee {
  id: string;
  displayName: string;
  priority: number;
}

export interface BudgetRange {
  min: number;
  max: number;
}

export interface PurchaseIntent {
  id: string;
  artistKeywords: string[];
  cityPriority: string[];
  datePriority: string[];
  sessionPriority: string[];
  ticketTierPriority: string[];
  budget: BudgetRange;
  quantity: number;
  attendees: Attendee[];
  platform: PlatformId;
}

export interface Candidate {
  id: string;
  eventId: string;
  sessionId: string;
  sessionLabel: string;
  city: string;
  date: string;
  ticketTierId: string;
  ticketTierLabel: string;
  price: number;
  quantity: number;
  attendeeIds: string[];
  score: number;
  rank: number;
}

export interface HumanCheckpoint {
  type: CheckpointType;
  message: string;
}

export interface RunSessionSnapshot {
  id: string;
  eventId: string;
  intentId: string;
  status: 'idle' | 'running' | 'paused' | 'complete' | 'failed';
  currentCandidate?: Candidate;
  checkpoint: HumanCheckpoint;
  attemptedCandidateIds: string[];
  createdAt: string;
  updatedAt: string;
}
```

Create `src/shared/sampleData.ts`:

```ts
import type { Artist, ConcertEvent, PurchaseIntent } from './types';

export const sampleArtist: Artist = {
  id: 'artist-jolin-tsai',
  names: ['蔡依林', 'Jolin Tsai'],
  aliases: ['Jolin'],
};

export const sampleConcertEvent: ConcertEvent = {
  id: 'event-jolin-shanghai-2026',
  artistId: sampleArtist.id,
  artistNames: sampleArtist.names,
  city: 'Shanghai',
  venue: 'Shanghai Stadium',
  date: '2026-08-22',
  saleTime: '2026-08-01T10:00:00+08:00',
  platform: 'damai',
  ticketUrl: 'https://www.damai.cn/',
  sessions: [
    {
      id: 'session-shanghai-sat',
      label: 'Shanghai Saturday',
      date: '2026-08-22',
      city: 'Shanghai',
      ticketTiers: [
        { id: 'tier-980', label: '980', price: 980, available: true, remainingQuantity: 8 },
        { id: 'tier-780', label: '780', price: 780, available: true, remainingQuantity: 12 },
        { id: 'tier-380', label: '380', price: 380, available: true, remainingQuantity: 20 },
      ],
    },
    {
      id: 'session-hangzhou-sat',
      label: 'Hangzhou Saturday',
      date: '2026-08-29',
      city: 'Hangzhou',
      ticketTiers: [
        { id: 'tier-980-hz', label: '980', price: 980, available: true, remainingQuantity: 4 },
        { id: 'tier-780-hz', label: '780', price: 780, available: true, remainingQuantity: 10 },
      ],
    },
  ],
};

export const samplePurchaseIntent: PurchaseIntent = {
  id: 'intent-jolin-fast-two',
  artistKeywords: ['蔡依林', 'Jolin Tsai'],
  cityPriority: ['Shanghai', 'Hangzhou', 'Nanjing'],
  datePriority: ['2026-08-22', '2026-08-29'],
  sessionPriority: ['session-shanghai-sat', 'session-hangzhou-sat'],
  ticketTierPriority: ['980', '780', '580'],
  budget: { min: 500, max: 1000 },
  quantity: 2,
  attendees: [
    { id: 'attendee-a', displayName: 'Attendee A', priority: 1 },
    { id: 'attendee-b', displayName: 'Attendee B', priority: 2 },
  ],
  platform: 'damai',
};
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```powershell
npm test -- src/shared/sampleData.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit shared domain types**

Run:

```powershell
git add src/shared
git commit -m "feat: add ticket domain types"
```

---

### Task 3: Rule Engine Candidate Queue

**Files:**
- Create: `src/core/ruleEngine.ts`
- Create: `src/core/ruleEngine.test.ts`

- [ ] **Step 1: Write failing rule-engine tests**

Create `src/core/ruleEngine.test.ts`:

```ts
import { buildCandidateQueue } from './ruleEngine';
import { sampleConcertEvent, samplePurchaseIntent } from '../shared/sampleData';

describe('buildCandidateQueue', () => {
  it('orders candidates by city, date, session, and ticket tier priority', () => {
    const queue = buildCandidateQueue(sampleConcertEvent, samplePurchaseIntent);

    expect(queue.map((candidate) => candidate.ticketTierLabel)).toEqual(['980', '780', '980', '780']);
    expect(queue.map((candidate) => candidate.city)).toEqual(['Shanghai', 'Shanghai', 'Hangzhou', 'Hangzhou']);
    expect(queue.map((candidate) => candidate.rank)).toEqual([1, 2, 3, 4]);
  });

  it('filters out prices outside budget and tiers without enough quantity', () => {
    const event = {
      ...sampleConcertEvent,
      sessions: [
        {
          ...sampleConcertEvent.sessions[0],
          ticketTiers: [
            { id: 'tier-1280', label: '1280', price: 1280, available: true, remainingQuantity: 10 },
            { id: 'tier-980', label: '980', price: 980, available: true, remainingQuantity: 1 },
            { id: 'tier-780', label: '780', price: 780, available: true, remainingQuantity: 2 },
          ],
        },
      ],
    };

    const queue = buildCandidateQueue(event, samplePurchaseIntent);

    expect(queue).toHaveLength(1);
    expect(queue[0].ticketTierLabel).toBe('780');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm test -- src/core/ruleEngine.test.ts
```

Expected: FAIL because `buildCandidateQueue` does not exist.

- [ ] **Step 3: Implement rule engine**

Create `src/core/ruleEngine.ts`:

```ts
import type { Candidate, ConcertEvent, PurchaseIntent, TicketSession, TicketTier } from '../shared/types';

function priorityIndex(values: string[], value: string): number {
  const index = values.indexOf(value);
  return index === -1 ? values.length + 100 : index;
}

function isTierAllowed(tier: TicketTier, intent: PurchaseIntent): boolean {
  return (
    tier.available &&
    tier.remainingQuantity >= intent.quantity &&
    tier.price >= intent.budget.min &&
    tier.price <= intent.budget.max
  );
}

function buildScore(session: TicketSession, tier: TicketTier, intent: PurchaseIntent): number {
  const cityScore = priorityIndex(intent.cityPriority, session.city) * 10_000;
  const dateScore = priorityIndex(intent.datePriority, session.date) * 1_000;
  const sessionScore = priorityIndex(intent.sessionPriority, session.id) * 100;
  const tierScore = priorityIndex(intent.ticketTierPriority, tier.label) * 10;
  const budgetDistance = Math.max(0, intent.budget.max - tier.price) / 1_000;
  return cityScore + dateScore + sessionScore + tierScore + budgetDistance;
}

export function buildCandidateQueue(event: ConcertEvent, intent: PurchaseIntent): Candidate[] {
  const candidates = event.sessions.flatMap((session) =>
    session.ticketTiers.filter((tier) => isTierAllowed(tier, intent)).map((tier) => ({
      id: `${event.id}:${session.id}:${tier.id}:${intent.quantity}`,
      eventId: event.id,
      sessionId: session.id,
      sessionLabel: session.label,
      city: session.city,
      date: session.date,
      ticketTierId: tier.id,
      ticketTierLabel: tier.label,
      price: tier.price,
      quantity: intent.quantity,
      attendeeIds: intent.attendees
        .slice()
        .sort((left, right) => left.priority - right.priority)
        .slice(0, intent.quantity)
        .map((attendee) => attendee.id),
      score: buildScore(session, tier, intent),
      rank: 0,
    })),
  );

  return candidates
    .sort((left, right) => left.score - right.score || right.price - left.price)
    .map((candidate, index) => ({ ...candidate, rank: index + 1 }));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```powershell
npm test -- src/core/ruleEngine.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit rule engine**

Run:

```powershell
git add src/core/ruleEngine.ts src/core/ruleEngine.test.ts
git commit -m "feat: add candidate rule engine"
```

---

### Task 4: SQLite Repository Layer

**Files:**
- Create: `src/main/storage/database.ts`
- Create: `src/main/storage/repositories.ts`
- Create: `src/main/storage/repositories.test.ts`

- [ ] **Step 1: Write failing repository test**

Create `src/main/storage/repositories.test.ts`:

```ts
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createDatabase } from './database';
import { createRepositories } from './repositories';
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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm test -- src/main/storage/repositories.test.ts
```

Expected: FAIL because storage files do not exist.

- [ ] **Step 3: Implement SQLite database and repositories**

Create `src/main/storage/database.ts`:

```ts
import Database from 'better-sqlite3';

export type AppDatabase = Database.Database;

export function createDatabase(filePath: string): AppDatabase {
  const db = new Database(filePath);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS artists (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS concert_events (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS purchase_intents (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS run_sessions (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL
    );
  `);
  return db;
}
```

Create `src/main/storage/repositories.ts`:

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```powershell
npm test -- src/main/storage/repositories.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit storage layer**

Run:

```powershell
git add src/main/storage
git commit -m "feat: add sqlite repositories"
```

---

### Task 5: Platform Adapter Contract And Run Session

**Files:**
- Create: `src/core/platformAdapter.ts`
- Create: `src/core/runSession.ts`
- Create: `src/core/runSession.test.ts`

- [ ] **Step 1: Write failing run-session tests**

Create `src/core/runSession.test.ts`:

```ts
import type { Candidate, HumanCheckpoint } from '../shared/types';
import type { PlatformAdapter } from './platformAdapter';
import { createRunSession } from './runSession';
import { buildCandidateQueue } from './ruleEngine';
import { sampleConcertEvent, samplePurchaseIntent } from '../shared/sampleData';

function createFakeAdapter(successfulCandidateId: string): PlatformAdapter {
  return {
    id: 'damai',
    async prepare() {
      return undefined;
    },
    async readEventState() {
      return sampleConcertEvent;
    },
    canAttempt(candidate: Candidate) {
      return candidate.id === successfulCandidateId;
    },
    async attempt(candidate: Candidate) {
      return {
        type: candidate.id === successfulCandidateId ? 'final-submit' : 'failed',
        message: candidate.id === successfulCandidateId ? 'Ready for user final submit.' : 'Candidate failed.',
      };
    },
    async advanceUntilHumanRequired(checkpoint: HumanCheckpoint) {
      return checkpoint;
    },
  };
}

describe('createRunSession', () => {
  it('tries candidates in queue order until a human checkpoint is reached', async () => {
    const queue = buildCandidateQueue(sampleConcertEvent, samplePurchaseIntent);
    const session = createRunSession({
      id: 'run-1',
      event: sampleConcertEvent,
      intent: samplePurchaseIntent,
      adapter: createFakeAdapter(queue[1].id),
      now: () => '2026-06-15T10:00:00.000Z',
    });

    const snapshot = await session.start();

    expect(snapshot.status).toBe('paused');
    expect(snapshot.currentCandidate?.id).toBe(queue[1].id);
    expect(snapshot.checkpoint.type).toBe('final-submit');
    expect(snapshot.attemptedCandidateIds).toEqual([queue[0].id, queue[1].id]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm test -- src/core/runSession.test.ts
```

Expected: FAIL because `platformAdapter.ts` and `runSession.ts` do not exist.

- [ ] **Step 3: Implement adapter contract and run session**

Create `src/core/platformAdapter.ts`:

```ts
import type { Candidate, ConcertEvent, HumanCheckpoint, PlatformId } from '../shared/types';

export interface PlatformAdapter {
  id: PlatformId;
  prepare(context: { event: ConcertEvent }): Promise<void>;
  readEventState(): Promise<ConcertEvent>;
  canAttempt(candidate: Candidate): boolean;
  attempt(candidate: Candidate): Promise<HumanCheckpoint>;
  advanceUntilHumanRequired(checkpoint: HumanCheckpoint): Promise<HumanCheckpoint>;
}
```

Create `src/core/runSession.ts`:

```ts
import type { Candidate, ConcertEvent, PurchaseIntent, RunSessionSnapshot } from '../shared/types';
import type { PlatformAdapter } from './platformAdapter';
import { buildCandidateQueue } from './ruleEngine';

interface RunSessionOptions {
  id: string;
  event: ConcertEvent;
  intent: PurchaseIntent;
  adapter: PlatformAdapter;
  now: () => string;
}

export function createRunSession(options: RunSessionOptions) {
  const attemptedCandidateIds: string[] = [];

  function snapshot(
    status: RunSessionSnapshot['status'],
    currentCandidate: Candidate | undefined,
    checkpoint: RunSessionSnapshot['checkpoint'],
  ): RunSessionSnapshot {
    const timestamp = options.now();
    return {
      id: options.id,
      eventId: options.event.id,
      intentId: options.intent.id,
      status,
      currentCandidate,
      checkpoint,
      attemptedCandidateIds: [...attemptedCandidateIds],
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  }

  return {
    async start(): Promise<RunSessionSnapshot> {
      await options.adapter.prepare({ event: options.event });
      const currentEventState = await options.adapter.readEventState();
      const queue = buildCandidateQueue(currentEventState, options.intent);

      for (const candidate of queue) {
        attemptedCandidateIds.push(candidate.id);

        if (!options.adapter.canAttempt(candidate)) {
          continue;
        }

        const attemptCheckpoint = await options.adapter.attempt(candidate);
        const checkpoint = await options.adapter.advanceUntilHumanRequired(attemptCheckpoint);

        if (checkpoint.type === 'success') {
          return snapshot('complete', candidate, checkpoint);
        }

        if (checkpoint.type !== 'failed') {
          return snapshot('paused', candidate, checkpoint);
        }
      }

      return snapshot('failed', undefined, {
        type: 'failed',
        message: 'No configured candidate could be attempted.',
      });
    },
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```powershell
npm test -- src/core/runSession.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit run-session orchestration**

Run:

```powershell
git add src/core/platformAdapter.ts src/core/runSession.ts src/core/runSession.test.ts
git commit -m "feat: add run session orchestration"
```

---

### Task 6: Simulated Damai Adapter

**Files:**
- Create: `src/adapters/damai/damaiFixtureState.ts`
- Create: `src/adapters/damai/DamaiAdapter.ts`
- Create: `src/adapters/damai/DamaiAdapter.test.ts`

- [ ] **Step 1: Write failing Damai adapter test**

Create `src/adapters/damai/DamaiAdapter.test.ts`:

```ts
import { createDamaiFixtureAdapter } from './DamaiAdapter';
import { damaiFixtureEvent } from './damaiFixtureState';
import { buildCandidateQueue } from '../../core/ruleEngine';
import { samplePurchaseIntent } from '../../shared/sampleData';

describe('createDamaiFixtureAdapter', () => {
  it('accepts an available candidate and pauses at final submit', async () => {
    const adapter = createDamaiFixtureAdapter(damaiFixtureEvent);
    const queue = buildCandidateQueue(damaiFixtureEvent, samplePurchaseIntent);

    await adapter.prepare({ event: damaiFixtureEvent });
    const checkpoint = await adapter.attempt(queue[0]);

    expect(adapter.canAttempt(queue[0])).toBe(true);
    expect(checkpoint.type).toBe('final-submit');
  });

  it('rejects candidates with unavailable tiers', () => {
    const adapter = createDamaiFixtureAdapter(damaiFixtureEvent);
    const unavailableCandidate = {
      id: 'bad',
      eventId: damaiFixtureEvent.id,
      sessionId: damaiFixtureEvent.sessions[0].id,
      sessionLabel: damaiFixtureEvent.sessions[0].label,
      city: damaiFixtureEvent.sessions[0].city,
      date: damaiFixtureEvent.sessions[0].date,
      ticketTierId: 'missing-tier',
      ticketTierLabel: '1880',
      price: 1880,
      quantity: 2,
      attendeeIds: ['attendee-a', 'attendee-b'],
      score: 0,
      rank: 1,
    };

    expect(adapter.canAttempt(unavailableCandidate)).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm test -- src/adapters/damai/DamaiAdapter.test.ts
```

Expected: FAIL because Damai adapter files do not exist.

- [ ] **Step 3: Implement fixture adapter**

Create `src/adapters/damai/damaiFixtureState.ts`:

```ts
import type { ConcertEvent } from '../../shared/types';
import { sampleConcertEvent } from '../../shared/sampleData';

export const damaiFixtureEvent: ConcertEvent = {
  ...sampleConcertEvent,
  id: 'damai-fixture-jolin',
  ticketUrl: 'https://www.damai.cn/',
};
```

Create `src/adapters/damai/DamaiAdapter.ts`:

```ts
import type { Candidate, ConcertEvent, HumanCheckpoint } from '../../shared/types';
import type { PlatformAdapter } from '../../core/platformAdapter';

export function createDamaiFixtureAdapter(initialEvent: ConcertEvent): PlatformAdapter {
  let eventState = initialEvent;

  function findTier(candidate: Candidate) {
    const session = eventState.sessions.find((item) => item.id === candidate.sessionId);
    return session?.ticketTiers.find((tier) => tier.id === candidate.ticketTierId);
  }

  return {
    id: 'damai',
    async prepare(context) {
      eventState = context.event;
    },
    async readEventState() {
      return eventState;
    },
    canAttempt(candidate) {
      const tier = findTier(candidate);
      return Boolean(tier?.available && tier.remainingQuantity >= candidate.quantity);
    },
    async attempt(candidate) {
      if (!this.canAttempt(candidate)) {
        return {
          type: 'failed',
          message: `Damai fixture cannot attempt ${candidate.ticketTierLabel}.`,
        };
      }

      return {
        type: 'final-submit',
        message: `Candidate ${candidate.sessionLabel} ${candidate.ticketTierLabel} is ready for user final submit.`,
      };
    },
    async advanceUntilHumanRequired(checkpoint: HumanCheckpoint) {
      return checkpoint;
    },
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```powershell
npm test -- src/adapters/damai/DamaiAdapter.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit Damai fixture adapter**

Run:

```powershell
git add src/adapters/damai
git commit -m "feat: add damai fixture adapter"
```

---

### Task 7: IPC And Browser Boundary

**Files:**
- Create: `src/main/browser/browserController.ts`
- Create: `src/main/ipc.ts`
- Modify: `src/main/index.ts`
- Modify: `src/preload/index.ts`
- Modify: `src/renderer/src/vite-env.d.ts`

- [ ] **Step 1: Create browser controller boundary**

Create `src/main/browser/browserController.ts`:

```ts
import { chromium, type BrowserContext, type Page } from 'playwright';

export interface BrowserController {
  open(url: string): Promise<Page>;
  close(): Promise<void>;
}

export function createBrowserController(userDataDir: string): BrowserController {
  let context: BrowserContext | undefined;

  return {
    async open(url: string) {
      context ??= await chromium.launchPersistentContext(userDataDir, {
        headless: false,
        viewport: { width: 1366, height: 860 },
      });
      const page = context.pages()[0] ?? (await context.newPage());
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      return page;
    },
    async close() {
      await context?.close();
      context = undefined;
    },
  };
}
```

- [ ] **Step 2: Wire typed IPC handlers**

Create `src/main/ipc.ts`:

```ts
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
```

Modify `src/main/index.ts`:

```ts
import { app, BrowserWindow } from 'electron';
import { join } from 'node:path';
import { registerIpcHandlers } from './ipc';

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 980,
    minHeight: 640,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
    return;
  }

  void mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
}

void app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

Modify `src/preload/index.ts`:

```ts
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('concertTicket', {
  version: '0.1.0',
  getDashboard: () => ipcRenderer.invoke('app:get-dashboard'),
  previewQueue: () => ipcRenderer.invoke('intent:preview-queue'),
  startFixtureRun: () => ipcRenderer.invoke('run:start-fixture'),
});
```

Modify `src/renderer/src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />

import type { Artist, Candidate, ConcertEvent, PurchaseIntent, RunSessionSnapshot } from '../../shared/types';

interface DashboardPayload {
  artists: Artist[];
  events: ConcertEvent[];
  intents: PurchaseIntent[];
}

interface Window {
  concertTicket: {
    version: string;
    getDashboard: () => Promise<DashboardPayload>;
    previewQueue: () => Promise<Candidate[]>;
    startFixtureRun: () => Promise<RunSessionSnapshot>;
  };
}
```

- [ ] **Step 3: Run typecheck**

Run:

```powershell
npm run typecheck
```

Expected: PASS.

- [ ] **Step 4: Commit IPC boundary**

Run:

```powershell
git add src/main src/preload src/renderer/src/vite-env.d.ts
git commit -m "feat: wire desktop ipc boundary"
```

---

### Task 8: Renderer MVP UI

**Files:**
- Create: `src/renderer/src/components/Dashboard.tsx`
- Create: `src/renderer/src/components/IntentForm.tsx`
- Create: `src/renderer/src/components/CandidateQueue.tsx`
- Create: `src/renderer/src/components/RunConsole.tsx`
- Modify: `src/renderer/src/App.tsx`
- Modify: `src/renderer/src/App.css`
- Create: `src/renderer/src/App.test.tsx`

- [ ] **Step 1: Write failing renderer smoke test**

Create `src/renderer/src/App.test.tsx`:

```tsx
import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { App } from './App';
import { sampleConcertEvent, samplePurchaseIntent } from '../../shared/sampleData';

beforeEach(() => {
  window.concertTicket = {
    version: '0.1.0',
    async getDashboard() {
      return {
        artists: [],
        events: [sampleConcertEvent],
        intents: [samplePurchaseIntent],
      };
    },
    async previewQueue() {
      return [];
    },
    async startFixtureRun() {
      return {
        id: 'run-1',
        eventId: sampleConcertEvent.id,
        intentId: samplePurchaseIntent.id,
        status: 'paused',
        checkpoint: { type: 'final-submit', message: 'Ready for user final submit.' },
        attemptedCandidateIds: [],
        createdAt: '2026-06-15T10:00:00.000Z',
        updatedAt: '2026-06-15T10:00:00.000Z',
      };
    },
  };
});

describe('App', () => {
  it('renders the dashboard and intent workspace', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Shanghai Stadium')).toBeInTheDocument();
    });

    expect(screen.getByText('Purchase intent')).toBeInTheDocument();
    expect(screen.getByText('Run console')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm test -- src/renderer/src/App.test.tsx
```

Expected: FAIL because the current `App` does not render the expected sections.

- [ ] **Step 3: Implement renderer components**

Create `src/renderer/src/components/Dashboard.tsx`:

```tsx
import type { ConcertEvent } from '../../../shared/types';

interface DashboardProps {
  events: ConcertEvent[];
}

export function Dashboard({ events }: DashboardProps): JSX.Element {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Dashboard</h2>
        <span>{events.length} watched event</span>
      </div>
      {events.map((event) => (
        <article className="event-row" key={event.id}>
          <div>
            <strong>{event.artistNames.join(' / ')}</strong>
            <p>{event.venue}</p>
          </div>
          <div>
            <span>{event.city}</span>
            <span>{new Date(event.saleTime).toLocaleString()}</span>
          </div>
        </article>
      ))}
    </section>
  );
}
```

Create `src/renderer/src/components/IntentForm.tsx`:

```tsx
import type { PurchaseIntent } from '../../../shared/types';

interface IntentFormProps {
  intent?: PurchaseIntent;
}

export function IntentForm({ intent }: IntentFormProps): JSX.Element {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Purchase intent</h2>
        <span>{intent?.platform ?? 'damai'}</span>
      </div>
      <div className="intent-grid">
        <label>
          Cities
          <input readOnly value={intent?.cityPriority.join(' > ') ?? ''} />
        </label>
        <label>
          Ticket tiers
          <input readOnly value={intent?.ticketTierPriority.join(' > ') ?? ''} />
        </label>
        <label>
          Budget
          <input readOnly value={intent ? `${intent.budget.min}-${intent.budget.max}` : ''} />
        </label>
        <label>
          Quantity
          <input readOnly value={intent?.quantity ?? ''} />
        </label>
      </div>
    </section>
  );
}
```

Create `src/renderer/src/components/CandidateQueue.tsx`:

```tsx
import type { Candidate } from '../../../shared/types';

interface CandidateQueueProps {
  candidates: Candidate[];
  onPreview: () => void;
}

export function CandidateQueue({ candidates, onPreview }: CandidateQueueProps): JSX.Element {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Candidate queue</h2>
        <button type="button" onClick={onPreview}>Preview</button>
      </div>
      <ol className="candidate-list">
        {candidates.map((candidate) => (
          <li key={candidate.id}>
            <span>#{candidate.rank}</span>
            <strong>{candidate.city}</strong>
            <span>{candidate.sessionLabel}</span>
            <span>{candidate.ticketTierLabel}</span>
            <span>{candidate.quantity} tickets</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
```

Create `src/renderer/src/components/RunConsole.tsx`:

```tsx
import type { RunSessionSnapshot } from '../../../shared/types';

interface RunConsoleProps {
  snapshot?: RunSessionSnapshot;
  onStart: () => void;
}

export function RunConsole({ snapshot, onStart }: RunConsoleProps): JSX.Element {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Run console</h2>
        <button type="button" onClick={onStart}>Start fixture run</button>
      </div>
      <div className="console-box">
        <p>Status: {snapshot?.status ?? 'idle'}</p>
        <p>Checkpoint: {snapshot?.checkpoint.type ?? 'idle'}</p>
        <p>{snapshot?.checkpoint.message ?? 'No run has started.'}</p>
      </div>
    </section>
  );
}
```

Modify `src/renderer/src/App.tsx`:

```tsx
import { useEffect, useState } from 'react';
import type { Candidate, ConcertEvent, PurchaseIntent, RunSessionSnapshot } from '../../shared/types';
import { CandidateQueue } from './components/CandidateQueue';
import { Dashboard } from './components/Dashboard';
import { IntentForm } from './components/IntentForm';
import { RunConsole } from './components/RunConsole';

export function App(): JSX.Element {
  const [events, setEvents] = useState<ConcertEvent[]>([]);
  const [intents, setIntents] = useState<PurchaseIntent[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [snapshot, setSnapshot] = useState<RunSessionSnapshot>();

  useEffect(() => {
    void window.concertTicket.getDashboard().then((payload) => {
      setEvents(payload.events);
      setIntents(payload.intents);
    });
  }, []);

  return (
    <main className="app-shell">
      <section className="app-header">
        <p className="eyebrow">Concert Ticket Assistant</p>
        <h1>Ticket strategy workspace</h1>
        <p>Prepare the acceptable ticket range before sale time, then execute the queue quickly with human checkpoints.</p>
      </section>

      <div className="workspace-grid">
        <Dashboard events={events} />
        <IntentForm intent={intents[0]} />
        <CandidateQueue
          candidates={candidates}
          onPreview={() => {
            void window.concertTicket.previewQueue().then(setCandidates);
          }}
        />
        <RunConsole
          snapshot={snapshot}
          onStart={() => {
            void window.concertTicket.startFixtureRun().then(setSnapshot);
          }}
        />
      </div>
    </main>
  );
}
```

Modify `src/renderer/src/App.css`:

```css
:root {
  color: #18212f;
  background: #f6f7f9;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

body {
  margin: 0;
}

button,
input {
  font: inherit;
}

button {
  border: 1px solid #1f6feb;
  border-radius: 6px;
  background: #1f6feb;
  color: #ffffff;
  cursor: pointer;
  font-weight: 700;
  padding: 8px 12px;
}

input {
  border: 1px solid #ccd4e0;
  border-radius: 6px;
  box-sizing: border-box;
  padding: 9px 10px;
  width: 100%;
}

.app-shell {
  min-height: 100vh;
  padding: 28px;
  box-sizing: border-box;
}

.app-header {
  max-width: 820px;
  margin-bottom: 24px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #42526b;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
}

h1,
h2,
p {
  margin-top: 0;
}

h1 {
  margin-bottom: 12px;
  font-size: 34px;
  line-height: 1.15;
}

h2 {
  margin-bottom: 0;
  font-size: 18px;
}

p {
  line-height: 1.55;
}

.workspace-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.panel {
  border: 1px solid #dde3ec;
  border-radius: 8px;
  background: #ffffff;
  padding: 18px;
}

.panel-heading {
  align-items: center;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.event-row,
.candidate-list li {
  align-items: center;
  border-top: 1px solid #edf1f6;
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr auto;
  padding: 12px 0;
}

.event-row p {
  margin-bottom: 0;
  color: #5d6b82;
}

.event-row div:last-child {
  display: grid;
  gap: 4px;
  text-align: right;
}

.intent-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.intent-grid label {
  color: #42526b;
  display: grid;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
}

.candidate-list {
  margin: 0;
  padding-left: 20px;
}

.candidate-list li {
  grid-template-columns: 36px 1fr 1fr 80px 90px;
}

.console-box {
  border-radius: 6px;
  background: #111827;
  color: #e5e7eb;
  padding: 14px;
}

.console-box p {
  margin-bottom: 8px;
}

@media (max-width: 900px) {
  .workspace-grid,
  .intent-grid {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 4: Run renderer test to verify it passes**

Run:

```powershell
npm test -- src/renderer/src/App.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Commit renderer MVP**

Run:

```powershell
git add src/renderer
git commit -m "feat: add mvp desktop workspace"
```

---

### Task 9: Final Validation And Push

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Update README with development commands**

Modify `README.md`:

````md
# Concert Ticket Assistant

Windows desktop assistant for tracking concerts and helping users execute a preconfigured ticket purchase strategy faster than manual operation.

The first planned platform adapter is Damai. The app is designed around a platform-independent rule engine and platform-specific adapters, with human checkpoints for login, verification, final submit, and payment.

See the product design spec:

- [Concert Ticket Assistant Design](docs/superpowers/specs/2026-06-15-concert-ticket-assistant-design.md)

## Development

Install dependencies:

```powershell
npm install
```

Run tests:

```powershell
npm test
```

Run type checking:

```powershell
npm run typecheck
```

Start the desktop app:

```powershell
npm run dev
```
````

- [ ] **Step 2: Run full checks**

Run:

```powershell
npm run typecheck
npm test
npm run build
```

Expected:

- TypeScript check passes.
- All Vitest tests pass.
- Electron/Vite build succeeds.

- [ ] **Step 3: Manually smoke-test the app**

Run:

```powershell
npm run dev
```

Expected:

- Electron window opens.
- Dashboard shows the sample Jolin Tsai / Damai event.
- Purchase intent panel shows city, ticket tier, budget, and quantity preferences.
- Preview button fills the candidate queue.
- Start fixture run button updates the console to a `final-submit` checkpoint.

- [ ] **Step 4: Commit validation docs**

Run:

```powershell
git add README.md
git commit -m "docs: add development commands"
```

- [ ] **Step 5: Push all commits**

Run:

```powershell
git push
```

Expected: `main` pushes successfully to `origin/main`.

---

## Self-Review Notes

Spec coverage:

- Artist and concert tracking starts with seeded local records and repository storage.
- Purchase intent and generated queue are covered by shared types, sample data, and `RuleEngine`.
- Damai is represented by the first `PlatformAdapter` implementation against fixture state.
- Human checkpoints are represented by shared checkpoint types, run-session state, and fixture adapter behavior.
- Browser automation is bounded behind `BrowserController`, ready for real Damai validation after fixture coverage.
- UI covers dashboard, intent setup, queue preview, and run console.

Known future work after this plan:

- Replace seeded event data with editable CRUD screens and real tracking sources.
- Implement real Damai page reading and safe selector operations.
- Add native Windows notifications after in-app reminders are stable.
- Add additional platform adapters after Damai fixture and real-page flows are proven.

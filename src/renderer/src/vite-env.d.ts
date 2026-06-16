/// <reference types="vite/client" />

import type { Artist, Candidate, ConcertEvent, PurchaseIntent, RunSessionSnapshot } from '../../shared/types';

interface DashboardPayload {
  artists: Artist[];
  events: ConcertEvent[];
  intents: PurchaseIntent[];
}

declare global {
  interface Window {
    concertTicket: {
      version: string;
      getDashboard: () => Promise<DashboardPayload>;
      previewQueue: () => Promise<Candidate[]>;
      startFixtureRun: () => Promise<RunSessionSnapshot>;
    };
  }
}

export {};

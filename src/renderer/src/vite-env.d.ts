/// <reference types="vite/client" />

import type {
  Artist,
  Candidate,
  ConcertEvent,
  PurchaseIntent,
  RunSessionSnapshot,
  TicketOptionSelection,
} from '../../shared/types';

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
      startFixtureRun: (selection?: TicketOptionSelection) => Promise<RunSessionSnapshot>;
    };
  }
}

export {};

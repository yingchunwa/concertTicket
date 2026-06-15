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

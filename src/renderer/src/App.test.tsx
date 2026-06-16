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
        checkpoint: { type: 'final-submit', message: '已到达最终提交前，请你手动确认订单。' },
        attemptedCandidateIds: [],
        createdAt: '2026-06-15T10:00:00.000Z',
        updatedAt: '2026-06-15T10:00:00.000Z',
      };
    },
  };
});

describe('App', () => {
  it('renders the dashboard and intent workspace in Chinese', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('上海体育场')).toBeInTheDocument();
    });

    expect(screen.getByText('购票意图')).toBeInTheDocument();
    expect(screen.getByText('运行控制台')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '预览候选队列' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '启动模拟流程' })).toBeInTheDocument();
  });
});

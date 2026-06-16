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
  it('renders an artist-first event search instead of priority configuration', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByLabelText('想看的明星')).toHaveValue('蔡依林');
    });

    expect(screen.getByText('演出选项')).toBeInTheDocument();
    expect(screen.queryByText('城市优先级')).not.toBeInTheDocument();
    expect(screen.queryByText('票档优先级')).not.toBeInTheDocument();
    expect(screen.queryByText('预算范围')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '预览候选队列' })).not.toBeInTheDocument();
    expect(screen.getByText('运行控制台')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '启动模拟流程' })).toBeInTheDocument();

    expect(screen.getAllByText('上海体育场').length).toBeGreaterThan(1);
    expect(screen.getAllByText('杭州奥体中心体育场').length).toBeGreaterThan(1);
    expect(screen.getAllByText('上海 周六场').length).toBeGreaterThan(1);
    expect(screen.getAllByText('杭州 周六场').length).toBeGreaterThan(1);
    expect(screen.getAllByText('980 元').length).toBeGreaterThan(1);
    expect(screen.getByText('余 8 张')).toBeInTheDocument();

    const pageText = document.body.textContent ?? '';
    expect(pageText.indexOf('上海 周六场')).toBeLessThan(pageText.indexOf('杭州 周六场'));
  });
});

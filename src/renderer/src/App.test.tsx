import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';
import { App } from './App';
import { sampleConcertEvent, sampleConcertEvents, samplePurchaseIntent } from '../../shared/sampleData';
import type { RunSessionSnapshot, TicketOptionSelection } from '../../shared/types';

let startFixtureRunMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  startFixtureRunMock = vi.fn(async (selection?: TicketOptionSelection): Promise<RunSessionSnapshot> => ({
    id: 'run-1',
    eventId: selection?.eventId ?? sampleConcertEvent.id,
    intentId: samplePurchaseIntent.id,
    status: 'paused',
    selectedOption: selection,
    checkpoint: { type: 'final-submit', message: `已打开购票页面，正在准备${selection?.sessionLabel}。` },
    attemptedCandidateIds: selection ? [selection.eventId] : [],
    createdAt: '2026-06-15T10:00:00.000Z',
    updatedAt: '2026-06-15T10:00:00.000Z',
  }));

  window.concertTicket = {
    version: '0.1.0',
    async getDashboard() {
      return {
        artists: [],
        events: sampleConcertEvents,
        intents: [samplePurchaseIntent],
      };
    },
    async previewQueue() {
      return [];
    },
    startFixtureRun: startFixtureRunMock as unknown as Window['concertTicket']['startFixtureRun'],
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
    expect(screen.queryByRole('button', { name: '启动模拟流程' })).not.toBeInTheDocument();
    expect(screen.getByText('运行控制台')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: '选择并开始' })).toHaveLength(4);

    expect(screen.queryByText('杭州 5月15日场')).not.toBeInTheDocument();
    expect(screen.getByText('太原 7月4日场')).toBeInTheDocument();
    expect(screen.getByText('南昌 7月11日场')).toBeInTheDocument();
    expect(screen.getAllByText('东安湖体育公园主体育场').length).toBeGreaterThan(1);
    expect(screen.getByText('成都 7月19日场')).toBeInTheDocument();
    expect(screen.getByText('成都 7月20日场')).toBeInTheDocument();
    expect(screen.getAllByText('490-1690 元').length).toBeGreaterThan(1);
    expect(screen.getAllByText('平台实时为准').length).toBeGreaterThan(1);
    expect(screen.queryByText('余 8 张')).not.toBeInTheDocument();
    expect(screen.getByText('数据来源：官方巡演页种子数据；票价和库存以大麦/猫眼实时页面为准。')).toBeInTheDocument();

    const pageText = document.body.textContent ?? '';
    expect(pageText.indexOf('太原 7月4日场')).toBeLessThan(pageText.indexOf('成都 7月19日场'));
  });

  it('starts the purchase flow with the selected event option', async () => {
    render(<App />);

    const chengduCell = await screen.findByText('成都 7月19日场');
    const chengduRow = chengduCell.closest('tr');

    expect(chengduRow).not.toBeNull();
    fireEvent.click(within(chengduRow as HTMLElement).getByRole('button', { name: '选择并开始' }));

    await waitFor(() => {
      expect(startFixtureRunMock).toHaveBeenCalledWith(
        expect.objectContaining({
          city: '成都',
          sessionLabel: '成都 7月19日场',
          ticketTierLabel: '490-1690 元',
          ticketUrl: 'https://detail.damai.cn/item.htm?id=1023079779711',
        }),
      );
    });

    expect(await screen.findByText('已打开购票页面，正在准备成都 7月19日场。')).toBeInTheDocument();
  });
});

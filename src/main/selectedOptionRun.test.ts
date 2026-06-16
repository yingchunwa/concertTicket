import { describe, expect, it } from 'vitest';
import type { TicketOptionSelection } from '../shared/types';
import { createSelectedOptionRunSnapshot } from './selectedOptionRun';

const selectedOption: TicketOptionSelection = {
  id: 'option-chengdu-0719',
  eventId: 'event-jolin-pleasure-2026-official-seed',
  sessionId: 'session-chengdu-2026-07-19',
  sessionLabel: '成都 7月19日场',
  city: '成都',
  venue: '东安湖体育公园主体育场',
  date: '2026-07-19',
  platform: 'damai',
  ticketTierId: 'tier-chengdu-0719-range',
  ticketTierLabel: '490-1690 元',
  ticketUrl: 'https://detail.damai.cn/item.htm?id=1023079779711',
};

describe('createSelectedOptionRunSnapshot', () => {
  it('creates a human-checkpoint run for the selected ticket option', () => {
    const snapshot = createSelectedOptionRunSnapshot({
      id: 'run-1',
      intentId: 'intent-jolin-fast-two',
      now: () => '2026-06-16T11:30:00.000Z',
      selectedOption,
    });

    expect(snapshot.eventId).toBe(selectedOption.eventId);
    expect(snapshot.selectedOption).toEqual(selectedOption);
    expect(snapshot.status).toBe('paused');
    expect(snapshot.checkpoint.type).toBe('login-required');
    expect(snapshot.checkpoint.message).toContain('成都 7月19日场');
    expect(snapshot.attemptedCandidateIds).toEqual([selectedOption.id]);
  });
});

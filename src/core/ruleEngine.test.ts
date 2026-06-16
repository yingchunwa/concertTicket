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

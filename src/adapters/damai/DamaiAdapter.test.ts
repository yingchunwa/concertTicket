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

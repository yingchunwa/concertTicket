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

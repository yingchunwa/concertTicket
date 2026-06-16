import type { Candidate, ConcertEvent, PurchaseIntent, RunSessionSnapshot } from '../shared/types';
import type { PlatformAdapter } from './platformAdapter';
import { buildCandidateQueue } from './ruleEngine';

interface RunSessionOptions {
  id: string;
  event: ConcertEvent;
  intent: PurchaseIntent;
  adapter: PlatformAdapter;
  now: () => string;
}

export function createRunSession(options: RunSessionOptions) {
  const attemptedCandidateIds: string[] = [];

  function snapshot(
    status: RunSessionSnapshot['status'],
    currentCandidate: Candidate | undefined,
    checkpoint: RunSessionSnapshot['checkpoint'],
  ): RunSessionSnapshot {
    const timestamp = options.now();
    return {
      id: options.id,
      eventId: options.event.id,
      intentId: options.intent.id,
      status,
      currentCandidate,
      checkpoint,
      attemptedCandidateIds: [...attemptedCandidateIds],
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  }

  return {
    async start(): Promise<RunSessionSnapshot> {
      await options.adapter.prepare({ event: options.event });
      const currentEventState = await options.adapter.readEventState();
      const queue = buildCandidateQueue(currentEventState, options.intent);

      for (const candidate of queue) {
        attemptedCandidateIds.push(candidate.id);

        if (!options.adapter.canAttempt(candidate)) {
          continue;
        }

        const attemptCheckpoint = await options.adapter.attempt(candidate);
        const checkpoint = await options.adapter.advanceUntilHumanRequired(attemptCheckpoint);

        if (checkpoint.type === 'success') {
          return snapshot('complete', candidate, checkpoint);
        }

        if (checkpoint.type !== 'failed') {
          return snapshot('paused', candidate, checkpoint);
        }
      }

      return snapshot('failed', undefined, {
        type: 'failed',
        message: 'No configured candidate could be attempted.',
      });
    },
  };
}

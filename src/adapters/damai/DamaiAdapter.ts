import type { Candidate, ConcertEvent, HumanCheckpoint } from '../../shared/types';
import type { PlatformAdapter } from '../../core/platformAdapter';

export function createDamaiFixtureAdapter(initialEvent: ConcertEvent): PlatformAdapter {
  let eventState = initialEvent;

  function findTier(candidate: Candidate) {
    const session = eventState.sessions.find((item) => item.id === candidate.sessionId);
    return session?.ticketTiers.find((tier) => tier.id === candidate.ticketTierId);
  }

  return {
    id: 'damai',
    async prepare(context) {
      eventState = context.event;
    },
    async readEventState() {
      return eventState;
    },
    canAttempt(candidate) {
      const tier = findTier(candidate);
      return Boolean(tier?.available && tier.remainingQuantity >= candidate.quantity);
    },
    async attempt(candidate) {
      if (!this.canAttempt(candidate)) {
        return {
          type: 'failed',
          message: `Damai fixture cannot attempt ${candidate.ticketTierLabel}.`,
        };
      }

      return {
        type: 'final-submit',
        message: `Candidate ${candidate.sessionLabel} ${candidate.ticketTierLabel} is ready for user final submit.`,
      };
    },
    async advanceUntilHumanRequired(checkpoint: HumanCheckpoint) {
      return checkpoint;
    },
  };
}

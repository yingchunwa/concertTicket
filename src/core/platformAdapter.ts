import type { Candidate, ConcertEvent, HumanCheckpoint, PlatformId } from '../shared/types';

export interface PlatformAdapter {
  id: PlatformId;
  prepare(context: { event: ConcertEvent }): Promise<void>;
  readEventState(): Promise<ConcertEvent>;
  canAttempt(candidate: Candidate): boolean;
  attempt(candidate: Candidate): Promise<HumanCheckpoint>;
  advanceUntilHumanRequired(checkpoint: HumanCheckpoint): Promise<HumanCheckpoint>;
}

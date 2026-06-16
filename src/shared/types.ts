export type PlatformId = 'damai';

export type CheckpointType =
  | 'idle'
  | 'login-required'
  | 'verification-required'
  | 'queue'
  | 'final-submit'
  | 'payment'
  | 'success'
  | 'failed'
  | 'manual-intervention';

export interface Artist {
  id: string;
  names: string[];
  aliases: string[];
}

export interface ConcertEvent {
  id: string;
  artistId: string;
  artistNames: string[];
  city: string;
  venue: string;
  date: string;
  saleTime: string;
  platform: PlatformId;
  ticketUrl: string;
  sessions: TicketSession[];
}

export interface TicketSession {
  id: string;
  label: string;
  date: string;
  city: string;
  venue?: string;
  ticketUrl?: string;
  ticketTiers: TicketTier[];
}

export interface TicketTier {
  id: string;
  label: string;
  price: number;
  available: boolean;
  remainingQuantity: number;
}

export interface Attendee {
  id: string;
  displayName: string;
  priority: number;
}

export interface BudgetRange {
  min: number;
  max: number;
}

export interface PurchaseIntent {
  id: string;
  artistKeywords: string[];
  cityPriority: string[];
  datePriority: string[];
  sessionPriority: string[];
  ticketTierPriority: string[];
  budget: BudgetRange;
  quantity: number;
  attendees: Attendee[];
  platform: PlatformId;
}

export interface Candidate {
  id: string;
  eventId: string;
  sessionId: string;
  sessionLabel: string;
  city: string;
  date: string;
  ticketTierId: string;
  ticketTierLabel: string;
  price: number;
  quantity: number;
  attendeeIds: string[];
  score: number;
  rank: number;
}

export interface TicketOptionSelection {
  id: string;
  eventId: string;
  sessionId: string;
  sessionLabel: string;
  city: string;
  venue: string;
  date: string;
  platform: PlatformId;
  ticketTierId: string;
  ticketTierLabel: string;
  ticketUrl: string;
}

export interface HumanCheckpoint {
  type: CheckpointType;
  message: string;
}

export interface RunSessionSnapshot {
  id: string;
  eventId: string;
  intentId: string;
  status: 'idle' | 'running' | 'paused' | 'complete' | 'failed';
  currentCandidate?: Candidate;
  selectedOption?: TicketOptionSelection;
  checkpoint: HumanCheckpoint;
  attemptedCandidateIds: string[];
  createdAt: string;
  updatedAt: string;
}

import type { Candidate, ConcertEvent, PurchaseIntent, TicketSession, TicketTier } from '../shared/types';

function priorityIndex(values: string[], value: string): number {
  const index = values.indexOf(value);
  return index === -1 ? values.length + 100 : index;
}

function isTierAllowed(tier: TicketTier, intent: PurchaseIntent): boolean {
  return (
    tier.available &&
    tier.remainingQuantity >= intent.quantity &&
    tier.price >= intent.budget.min &&
    tier.price <= intent.budget.max
  );
}

function buildScore(session: TicketSession, tier: TicketTier, intent: PurchaseIntent): number {
  const cityScore = priorityIndex(intent.cityPriority, session.city) * 10_000;
  const dateScore = priorityIndex(intent.datePriority, session.date) * 1_000;
  const sessionScore = priorityIndex(intent.sessionPriority, session.id) * 100;
  const tierScore = priorityIndex(intent.ticketTierPriority, tier.label) * 10;
  const budgetDistance = Math.max(0, intent.budget.max - tier.price) / 1_000;
  return cityScore + dateScore + sessionScore + tierScore + budgetDistance;
}

export function buildCandidateQueue(event: ConcertEvent, intent: PurchaseIntent): Candidate[] {
  const candidates = event.sessions.flatMap((session) =>
    session.ticketTiers.filter((tier) => isTierAllowed(tier, intent)).map((tier) => ({
      id: `${event.id}:${session.id}:${tier.id}:${intent.quantity}`,
      eventId: event.id,
      sessionId: session.id,
      sessionLabel: session.label,
      city: session.city,
      date: session.date,
      ticketTierId: tier.id,
      ticketTierLabel: tier.label,
      price: tier.price,
      quantity: intent.quantity,
      attendeeIds: intent.attendees
        .slice()
        .sort((left, right) => left.priority - right.priority)
        .slice(0, intent.quantity)
        .map((attendee) => attendee.id),
      score: buildScore(session, tier, intent),
      rank: 0,
    })),
  );

  return candidates
    .sort((left, right) => left.score - right.score || right.price - left.price)
    .map((candidate, index) => ({ ...candidate, rank: index + 1 }));
}

import type { Artist, ConcertEvent, PurchaseIntent } from './types';

export const sampleArtist: Artist = {
  id: 'artist-jolin-tsai',
  names: ['蔡依林', 'Jolin Tsai'],
  aliases: ['Jolin'],
};

export const sampleConcertEvent: ConcertEvent = {
  id: 'event-jolin-shanghai-2026',
  artistId: sampleArtist.id,
  artistNames: sampleArtist.names,
  city: 'Shanghai',
  venue: 'Shanghai Stadium',
  date: '2026-08-22',
  saleTime: '2026-08-01T10:00:00+08:00',
  platform: 'damai',
  ticketUrl: 'https://www.damai.cn/',
  sessions: [
    {
      id: 'session-shanghai-sat',
      label: 'Shanghai Saturday',
      date: '2026-08-22',
      city: 'Shanghai',
      ticketTiers: [
        { id: 'tier-980', label: '980', price: 980, available: true, remainingQuantity: 8 },
        { id: 'tier-780', label: '780', price: 780, available: true, remainingQuantity: 12 },
        { id: 'tier-380', label: '380', price: 380, available: true, remainingQuantity: 20 },
      ],
    },
    {
      id: 'session-hangzhou-sat',
      label: 'Hangzhou Saturday',
      date: '2026-08-29',
      city: 'Hangzhou',
      ticketTiers: [
        { id: 'tier-980-hz', label: '980', price: 980, available: true, remainingQuantity: 4 },
        { id: 'tier-780-hz', label: '780', price: 780, available: true, remainingQuantity: 10 },
      ],
    },
  ],
};

export const samplePurchaseIntent: PurchaseIntent = {
  id: 'intent-jolin-fast-two',
  artistKeywords: ['蔡依林', 'Jolin Tsai'],
  cityPriority: ['Shanghai', 'Hangzhou', 'Nanjing'],
  datePriority: ['2026-08-22', '2026-08-29'],
  sessionPriority: ['session-shanghai-sat', 'session-hangzhou-sat'],
  ticketTierPriority: ['980', '780', '580'],
  budget: { min: 500, max: 1000 },
  quantity: 2,
  attendees: [
    { id: 'attendee-a', displayName: 'Attendee A', priority: 1 },
    { id: 'attendee-b', displayName: 'Attendee B', priority: 2 },
  ],
  platform: 'damai',
};

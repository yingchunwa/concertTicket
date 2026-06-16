import type { Artist, ConcertEvent, PurchaseIntent } from './types';

export const sampleArtist: Artist = {
  id: 'artist-jolin-tsai',
  names: ['蔡依林', 'Jolin Tsai'],
  aliases: ['Jolin', '呸姐'],
};

export const sampleConcertEvent: ConcertEvent = {
  id: 'event-jolin-shanghai-2026',
  artistId: sampleArtist.id,
  artistNames: sampleArtist.names,
  city: '上海',
  venue: '上海体育场',
  date: '2026-08-22',
  saleTime: '2026-08-01T10:00:00+08:00',
  platform: 'damai',
  ticketUrl: 'https://www.damai.cn/',
  sessions: [
    {
      id: 'session-shanghai-sat',
      label: '上海 周六场',
      date: '2026-08-22',
      city: '上海',
      venue: '上海体育场',
      ticketTiers: [
        { id: 'tier-980', label: '980', price: 980, available: true, remainingQuantity: 8 },
        { id: 'tier-780', label: '780', price: 780, available: true, remainingQuantity: 12 },
        { id: 'tier-380', label: '380', price: 380, available: true, remainingQuantity: 20 },
      ],
    },
    {
      id: 'session-hangzhou-sat',
      label: '杭州 周六场',
      date: '2026-08-29',
      city: '杭州',
      venue: '杭州奥体中心体育场',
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
  cityPriority: ['上海', '杭州', '南京'],
  datePriority: ['2026-08-22', '2026-08-29'],
  sessionPriority: ['session-shanghai-sat', 'session-hangzhou-sat'],
  ticketTierPriority: ['980', '780', '580'],
  budget: { min: 500, max: 1000 },
  quantity: 2,
  attendees: [
    { id: 'attendee-a', displayName: '观演人 A', priority: 1 },
    { id: 'attendee-b', displayName: '观演人 B', priority: 2 },
  ],
  platform: 'damai',
};

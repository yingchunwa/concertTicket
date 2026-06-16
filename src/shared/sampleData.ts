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

const platformStatusTier = {
  price: 0,
  available: true,
  remainingQuantity: 0,
};

export const jolinPleasureOfficialSeedEvent: ConcertEvent = {
  id: 'event-jolin-pleasure-2026-official-seed',
  artistId: sampleArtist.id,
  artistNames: sampleArtist.names,
  city: '多城',
  venue: '官方巡演页种子数据',
  date: '2026-05-15',
  saleTime: '2026-06-16T17:31:00+08:00',
  platform: 'damai',
  ticketUrl: 'https://www.jolincai.com/tour?cookie=true',
  sessions: [
    {
      id: 'session-hangzhou-2026-05-15',
      label: '杭州 5月15日场',
      date: '2026-05-15',
      city: '杭州',
      venue: '杭州奥体中心体育场',
      ticketTiers: [{ ...platformStatusTier, id: 'tier-hangzhou-0515-live', label: '以平台实时页面为准' }],
    },
    {
      id: 'session-hangzhou-2026-05-16',
      label: '杭州 5月16日场',
      date: '2026-05-16',
      city: '杭州',
      venue: '杭州奥体中心体育场',
      ticketTiers: [{ ...platformStatusTier, id: 'tier-hangzhou-0516-live', label: '以平台实时页面为准' }],
    },
    {
      id: 'session-hangzhou-2026-05-17',
      label: '杭州 5月17日场',
      date: '2026-05-17',
      city: '杭州',
      venue: '杭州奥体中心体育场',
      ticketTiers: [{ ...platformStatusTier, id: 'tier-hangzhou-0517-live', label: '以平台实时页面为准' }],
    },
    {
      id: 'session-taiyuan-2026-07-04',
      label: '太原 7月4日场',
      date: '2026-07-04',
      city: '太原',
      venue: '山西体育中心体育场',
      ticketTiers: [{ ...platformStatusTier, id: 'tier-taiyuan-0704-live', label: '以平台实时页面为准' }],
    },
    {
      id: 'session-nanchang-2026-07-11',
      label: '南昌 7月11日场',
      date: '2026-07-11',
      city: '南昌',
      venue: '南昌国际体育中心体育场',
      ticketTiers: [{ ...platformStatusTier, id: 'tier-nanchang-0711-live', label: '以平台实时页面为准' }],
    },
    {
      id: 'session-chengdu-2026-07-19',
      label: '成都 7月19日场',
      date: '2026-07-19',
      city: '成都',
      venue: '东安湖体育公园主体育场',
      ticketUrl: 'https://detail.damai.cn/item.htm?id=1023079779711',
      ticketTiers: [{ ...platformStatusTier, id: 'tier-chengdu-0719-range', label: '490-1690 元' }],
    },
    {
      id: 'session-chengdu-2026-07-20',
      label: '成都 7月20日场',
      date: '2026-07-20',
      city: '成都',
      venue: '东安湖体育公园主体育场',
      ticketUrl: 'https://detail.damai.cn/item.htm?id=1023079779711',
      ticketTiers: [{ ...platformStatusTier, id: 'tier-chengdu-0720-range', label: '490-1690 元' }],
    },
  ],
};

export const sampleConcertEvents: ConcertEvent[] = [jolinPleasureOfficialSeedEvent];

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

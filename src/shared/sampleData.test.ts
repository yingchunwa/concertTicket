import { sampleConcertEvent, sampleConcertEvents, samplePurchaseIntent } from './sampleData';

describe('sample data', () => {
  it('uses Damai and a Jolin Tsai artist keyword', () => {
    expect(sampleConcertEvent.platform).toBe('damai');
    expect(sampleConcertEvent.artistNames).toContain('蔡依林');
    expect(samplePurchaseIntent.artistKeywords).toContain('蔡依林');
  });

  it('contains a budget and exactly two requested tickets', () => {
    expect(samplePurchaseIntent.budget.min).toBe(500);
    expect(samplePurchaseIntent.budget.max).toBe(1000);
    expect(samplePurchaseIntent.quantity).toBe(2);
  });

  it('uses Chinese city, venue, and priority labels for the MVP UI', () => {
    expect(sampleConcertEvent.city).toBe('上海');
    expect(sampleConcertEvent.venue).toBe('上海体育场');
    expect(sampleConcertEvent.sessions[0].label).toBe('上海 周六场');
    expect(samplePurchaseIntent.cityPriority).toEqual(['上海', '杭州', '南京']);
  });

  it('includes official-seed July Chengdu tour dates for the artist search UI', () => {
    const sessions = sampleConcertEvents.flatMap((event) => event.sessions);

    expect(sessions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          city: '成都',
          date: '2026-07-19',
          label: '成都 7月19日场',
          venue: '东安湖体育公园主体育场',
        }),
        expect.objectContaining({
          city: '成都',
          date: '2026-07-20',
          label: '成都 7月20日场',
          venue: '东安湖体育公园主体育场',
        }),
      ]),
    );
  });
});

import { sampleConcertEvent, samplePurchaseIntent } from './sampleData';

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
});

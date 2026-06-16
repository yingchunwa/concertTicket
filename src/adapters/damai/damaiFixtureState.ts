import type { ConcertEvent } from '../../shared/types';
import { sampleConcertEvent } from '../../shared/sampleData';

export const damaiFixtureEvent: ConcertEvent = {
  ...sampleConcertEvent,
  id: 'damai-fixture-jolin',
  ticketUrl: 'https://www.damai.cn/',
};

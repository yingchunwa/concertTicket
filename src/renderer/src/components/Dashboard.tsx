import type { ReactElement } from 'react';
import type { ConcertEvent } from '../../../shared/types';

interface DashboardProps {
  events: ConcertEvent[];
}

export function Dashboard({ events }: DashboardProps): ReactElement {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>演出看板</h2>
        <span>{events.length} 场已关注演出</span>
      </div>
      {events.map((event) => (
        <article className="event-row" key={event.id}>
          <div>
            <strong>{event.artistNames.join(' / ')}</strong>
            <p>{event.venue}</p>
          </div>
          <div>
            <span>{event.city}</span>
            <span>{new Date(event.saleTime).toLocaleString('zh-CN')}</span>
          </div>
        </article>
      ))}
    </section>
  );
}

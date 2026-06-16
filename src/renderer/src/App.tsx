import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import type { ConcertEvent, RunSessionSnapshot } from '../../shared/types';
import { ArtistSearch } from './components/ArtistSearch';
import { Dashboard } from './components/Dashboard';
import { buildEventOptions, EventOptions } from './components/EventOptions';
import { RunConsole } from './components/RunConsole';

export function App(): ReactElement {
  const [events, setEvents] = useState<ConcertEvent[]>([]);
  const [artistName, setArtistName] = useState('');
  const [snapshot, setSnapshot] = useState<RunSessionSnapshot>();

  useEffect(() => {
    void window.concertTicket.getDashboard().then((payload) => {
      setEvents(payload.events);
      setArtistName(payload.events[0]?.artistNames[0] ?? '');
    });
  }, []);

  const normalizedArtistName = artistName.trim().toLowerCase();
  const visibleEvents = normalizedArtistName
    ? events.filter((event) =>
        event.artistNames.some((name) => name.toLowerCase().includes(normalizedArtistName)),
      )
    : events;
  const optionCount = buildEventOptions(visibleEvents).length;

  return (
    <main className="app-shell">
      <section className="app-header">
        <p className="eyebrow">演唱会购票助手</p>
        <h1>演出查询工作台</h1>
        <p>输入想看的明星，应用会把匹配演出的场次和票档按时间排出来，先帮你看清楚有哪些选择。</p>
      </section>

      <div className="workspace-grid">
        <Dashboard events={visibleEvents} />
        <ArtistSearch
          artistName={artistName}
          optionCount={optionCount}
          onArtistNameChange={setArtistName}
        />
        <EventOptions events={visibleEvents} />
        <RunConsole
          snapshot={snapshot}
          onStart={() => {
            void window.concertTicket.startFixtureRun().then(setSnapshot);
          }}
        />
      </div>
    </main>
  );
}

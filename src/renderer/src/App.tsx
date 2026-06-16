import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import type { ConcertEvent, RunSessionSnapshot, TicketOptionSelection } from '../../shared/types';
import { ArtistSearch } from './components/ArtistSearch';
import { Dashboard } from './components/Dashboard';
import { buildEventOptions, EventOptions } from './components/EventOptions';
import { RunConsole } from './components/RunConsole';

export function App(): ReactElement {
  const [events, setEvents] = useState<ConcertEvent[]>([]);
  const [artistName, setArtistName] = useState('');
  const [selectedOption, setSelectedOption] = useState<TicketOptionSelection>();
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

  function createLocalSnapshot(
    option: TicketOptionSelection,
    status: RunSessionSnapshot['status'],
    message: string,
  ): RunSessionSnapshot {
    const now = new Date().toISOString();

    return {
      id: `local-${option.id}`,
      eventId: option.eventId,
      intentId: 'artist-search-selection',
      status,
      selectedOption: option,
      checkpoint: {
        type: status === 'failed' ? 'failed' : 'queue',
        message,
      },
      attemptedCandidateIds: [option.id],
      createdAt: now,
      updatedAt: now,
    };
  }

  function handleStartOption(option: TicketOptionSelection): void {
    setSelectedOption(option);
    setSnapshot(createLocalSnapshot(option, 'running', `正在打开购票页面，准备${option.sessionLabel}。`));

    void window.concertTicket
      .startFixtureRun(option)
      .then(setSnapshot)
      .catch(() => {
        setSnapshot(createLocalSnapshot(option, 'failed', '启动购票页面失败，请稍后重试或手动打开平台页面。'));
      });
  }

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
        <EventOptions
          events={visibleEvents}
          selectedOptionId={selectedOption?.id}
          onStartOption={handleStartOption}
        />
        <RunConsole snapshot={snapshot} />
      </div>
    </main>
  );
}

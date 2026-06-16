import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import type { Candidate, ConcertEvent, PurchaseIntent, RunSessionSnapshot } from '../../shared/types';
import { CandidateQueue } from './components/CandidateQueue';
import { Dashboard } from './components/Dashboard';
import { IntentForm } from './components/IntentForm';
import { RunConsole } from './components/RunConsole';

export function App(): ReactElement {
  const [events, setEvents] = useState<ConcertEvent[]>([]);
  const [intents, setIntents] = useState<PurchaseIntent[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [snapshot, setSnapshot] = useState<RunSessionSnapshot>();

  useEffect(() => {
    void window.concertTicket.getDashboard().then((payload) => {
      setEvents(payload.events);
      setIntents(payload.intents);
    });
  }, []);

  return (
    <main className="app-shell">
      <section className="app-header">
        <p className="eyebrow">演唱会购票助手</p>
        <h1>购票策略工作台</h1>
        <p>提前配置可接受的城市、场次、票档和预算，开票时按候选队列快速执行，并在关键节点交给你手动确认。</p>
      </section>

      <div className="workspace-grid">
        <Dashboard events={events} />
        <IntentForm intent={intents[0]} />
        <CandidateQueue
          candidates={candidates}
          onPreview={() => {
            void window.concertTicket.previewQueue().then(setCandidates);
          }}
        />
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

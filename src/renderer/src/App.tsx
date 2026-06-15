import type { ReactElement } from 'react';

export function App(): ReactElement {
  return (
    <main className="app-shell">
      <section className="app-header">
        <p className="eyebrow">Concert Ticket Assistant</p>
        <h1>Ticket strategy workspace</h1>
        <p>Configure the acceptable ticket range before sale time, then execute the queue quickly in a real browser.</p>
      </section>
    </main>
  );
}

import type { ReactElement } from 'react';
import type { RunSessionSnapshot } from '../../../shared/types';

interface RunConsoleProps {
  snapshot?: RunSessionSnapshot;
  onStart: () => void;
}

export function RunConsole({ snapshot, onStart }: RunConsoleProps): ReactElement {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Run console</h2>
        <button type="button" onClick={onStart}>
          Start fixture run
        </button>
      </div>
      <div className="console-box">
        <p>Status: {snapshot?.status ?? 'idle'}</p>
        <p>Checkpoint: {snapshot?.checkpoint.type ?? 'idle'}</p>
        <p>{snapshot?.checkpoint.message ?? 'No run has started.'}</p>
      </div>
    </section>
  );
}

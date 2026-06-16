import type { ReactElement } from 'react';
import type { Candidate } from '../../../shared/types';

interface CandidateQueueProps {
  candidates: Candidate[];
  onPreview: () => void;
}

export function CandidateQueue({ candidates, onPreview }: CandidateQueueProps): ReactElement {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Candidate queue</h2>
        <button type="button" onClick={onPreview}>
          Preview
        </button>
      </div>
      <ol className="candidate-list">
        {candidates.map((candidate) => (
          <li key={candidate.id}>
            <span>#{candidate.rank}</span>
            <strong>{candidate.city}</strong>
            <span>{candidate.sessionLabel}</span>
            <span>{candidate.ticketTierLabel}</span>
            <span>{candidate.quantity} tickets</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

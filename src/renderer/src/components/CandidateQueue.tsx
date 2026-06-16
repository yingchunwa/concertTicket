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
        <h2>候选队列</h2>
        <button type="button" onClick={onPreview}>
          预览候选队列
        </button>
      </div>
      <ol className="candidate-list">
        {candidates.map((candidate) => (
          <li key={candidate.id}>
            <span>#{candidate.rank}</span>
            <strong>{candidate.city}</strong>
            <span>{candidate.sessionLabel}</span>
            <span>{candidate.ticketTierLabel}</span>
            <span>{candidate.quantity} 张</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

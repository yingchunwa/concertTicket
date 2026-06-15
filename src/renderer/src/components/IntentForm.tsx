import type { ReactElement } from 'react';
import type { PurchaseIntent } from '../../../shared/types';

interface IntentFormProps {
  intent?: PurchaseIntent;
}

export function IntentForm({ intent }: IntentFormProps): ReactElement {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Purchase intent</h2>
        <span>{intent?.platform ?? 'damai'}</span>
      </div>
      <div className="intent-grid">
        <label>
          Cities
          <input readOnly value={intent?.cityPriority.join(' > ') ?? ''} />
        </label>
        <label>
          Ticket tiers
          <input readOnly value={intent?.ticketTierPriority.join(' > ') ?? ''} />
        </label>
        <label>
          Budget
          <input readOnly value={intent ? `${intent.budget.min}-${intent.budget.max}` : ''} />
        </label>
        <label>
          Quantity
          <input readOnly value={intent?.quantity ?? ''} />
        </label>
      </div>
    </section>
  );
}

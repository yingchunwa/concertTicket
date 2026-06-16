import type { ReactElement } from 'react';
import type { PurchaseIntent } from '../../../shared/types';

interface IntentFormProps {
  intent?: PurchaseIntent;
}

export function IntentForm({ intent }: IntentFormProps): ReactElement {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>购票意图</h2>
        <span>{intent?.platform === 'damai' ? '大麦' : (intent?.platform ?? '大麦')}</span>
      </div>
      <div className="intent-grid">
        <label>
          城市优先级
          <input readOnly value={intent?.cityPriority.join(' > ') ?? ''} />
        </label>
        <label>
          票档优先级
          <input readOnly value={intent?.ticketTierPriority.join(' > ') ?? ''} />
        </label>
        <label>
          预算范围
          <input readOnly value={intent ? `${intent.budget.min}-${intent.budget.max}` : ''} />
        </label>
        <label>
          张数
          <input readOnly value={intent?.quantity ?? ''} />
        </label>
      </div>
    </section>
  );
}

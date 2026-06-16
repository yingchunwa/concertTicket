import type { ReactElement } from 'react';
import type { ConcertEvent, PlatformId, TicketOptionSelection } from '../../../shared/types';

interface EventOptionsProps {
  events: ConcertEvent[];
  selectedOptionId?: string;
  onStartOption: (selection: TicketOptionSelection) => void;
}

interface EventOption extends TicketOptionSelection {
  id: string;
  eventId: string;
  sessionId: string;
  artistName: string;
  city: string;
  venue: string;
  date: string;
  sessionLabel: string;
  performanceDate: string;
  saleTime: string;
  platform: PlatformId;
  ticketTierId: string;
  ticketTierLabel: string;
  ticketUrl: string;
  price: number;
  priceLabel: string;
  statusText: string;
}

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
});

const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function formatDate(value: string): string {
  return dateFormatter.format(new Date(`${value}T00:00:00+08:00`));
}

function formatDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value));
}

export function buildEventOptions(events: ConcertEvent[]): EventOption[] {
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  return events
    .flatMap((event) =>
      event.sessions
        .filter((session) => new Date(`${session.date}T00:00:00+08:00`).getTime() >= todayStart)
        .flatMap((session) =>
          session.ticketTiers.map((tier) => ({
            id: `${event.id}-${session.id}-${tier.id}`,
            eventId: event.id,
            sessionId: session.id,
            artistName: event.artistNames[0] ?? '',
            city: session.city,
            venue: session.venue ?? event.venue,
            date: session.date,
            sessionLabel: session.label,
            performanceDate: session.date,
            saleTime: event.saleTime,
            platform: event.platform,
            ticketTierId: tier.id,
            ticketTierLabel: tier.label,
            ticketUrl: session.ticketUrl ?? event.ticketUrl,
            price: tier.price,
            priceLabel: tier.price > 0 ? `${tier.price} 元` : tier.label,
            statusText: '平台实时为准',
          })),
        ),
    )
    .sort((left, right) => {
      const dateDelta = new Date(left.performanceDate).getTime() - new Date(right.performanceDate).getTime();

      if (dateDelta !== 0) {
        return dateDelta;
      }

      return right.price - left.price;
    });
}

export function EventOptions({ events, selectedOptionId, onStartOption }: EventOptionsProps): ReactElement {
  const options = buildEventOptions(events);

  return (
    <section className="panel panel-wide">
      <div className="panel-heading">
        <h2>演出选项</h2>
        <span>{options.length} 个票档</span>
      </div>
      {options.length === 0 ? (
        <p className="empty-state">暂时没有匹配的演出选项。</p>
      ) : (
        <div className="option-table-wrap">
          <p className="source-note">数据来源：官方巡演页种子数据；票价和库存以大麦/猫眼实时页面为准。</p>
          <table className="option-table">
            <thead>
              <tr>
                <th>演出时间</th>
                <th>开票时间</th>
                <th>城市/场馆</th>
                <th>场次</th>
                <th>票价/票档</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {options.map((option) => (
                <tr className={selectedOptionId === option.id ? 'option-row-selected' : undefined} key={option.id}>
                  <td>{formatDate(option.performanceDate)}</td>
                  <td>{formatDateTime(option.saleTime)}</td>
                  <td>
                    <strong>{option.city}</strong>
                    <span>{option.venue}</span>
                  </td>
                  <td>{option.sessionLabel}</td>
                  <td>{option.priceLabel}</td>
                  <td>{option.statusText}</td>
                  <td>
                    <button className="table-action" type="button" onClick={() => onStartOption(option)}>
                      选择并开始
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

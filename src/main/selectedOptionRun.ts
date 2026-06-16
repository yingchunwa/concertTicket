import type { RunSessionSnapshot, TicketOptionSelection } from '../shared/types';

interface CreateSelectedOptionRunSnapshotOptions {
  id: string;
  intentId: string;
  now: () => string;
  selectedOption: TicketOptionSelection;
}

export function createSelectedOptionRunSnapshot({
  id,
  intentId,
  now,
  selectedOption,
}: CreateSelectedOptionRunSnapshotOptions): RunSessionSnapshot {
  const timestamp = now();

  return {
    id,
    eventId: selectedOption.eventId,
    intentId,
    status: 'paused',
    selectedOption,
    checkpoint: {
      type: 'login-required',
      message: `已打开购票页面，正在准备${selectedOption.sessionLabel}。请先确认平台登录和验证，最终提交与支付仍需你手动确认。`,
    },
    attemptedCandidateIds: [selectedOption.id],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

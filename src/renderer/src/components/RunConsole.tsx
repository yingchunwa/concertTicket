import type { ReactElement } from 'react';
import type { RunSessionSnapshot } from '../../../shared/types';

interface RunConsoleProps {
  snapshot?: RunSessionSnapshot;
}

const statusLabels: Record<RunSessionSnapshot['status'] | 'idle', string> = {
  idle: '待命',
  running: '运行中',
  paused: '等待人工处理',
  complete: '已完成',
  failed: '失败',
};

const checkpointLabels: Record<RunSessionSnapshot['checkpoint']['type'], string> = {
  idle: '待命',
  'login-required': '需要登录',
  'verification-required': '需要验证',
  queue: '排队中',
  'final-submit': '最终提交前',
  payment: '等待支付',
  success: '成功',
  failed: '失败',
  'manual-intervention': '需要人工接管',
};

export function RunConsole({ snapshot }: RunConsoleProps): ReactElement {
  const status = snapshot?.status ?? 'idle';
  const checkpoint = snapshot?.checkpoint.type ?? 'idle';

  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>运行控制台</h2>
      </div>
      <div className="console-box">
        {snapshot?.selectedOption ? (
          <p>
            当前选择：{snapshot.selectedOption.city} / {snapshot.selectedOption.sessionLabel} /{' '}
            {snapshot.selectedOption.ticketTierLabel}
          </p>
        ) : null}
        <p>状态：{statusLabels[status]}</p>
        <p>人工节点：{checkpointLabels[checkpoint]}</p>
        <p>{snapshot?.checkpoint.message ?? '请先在演出选项中选择一个场次，选择后会自动开始准备购票。'}</p>
      </div>
    </section>
  );
}

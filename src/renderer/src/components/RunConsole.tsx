import type { ReactElement } from 'react';
import type { RunSessionSnapshot } from '../../../shared/types';

interface RunConsoleProps {
  snapshot?: RunSessionSnapshot;
  onStart: () => void;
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

export function RunConsole({ snapshot, onStart }: RunConsoleProps): ReactElement {
  const status = snapshot?.status ?? 'idle';
  const checkpoint = snapshot?.checkpoint.type ?? 'idle';

  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>运行控制台</h2>
        <button type="button" onClick={onStart}>
          启动模拟流程
        </button>
      </div>
      <div className="console-box">
        <p>状态：{statusLabels[status]}</p>
        <p>人工节点：{checkpointLabels[checkpoint]}</p>
        <p>{snapshot?.checkpoint.message ?? '尚未开始运行。'}</p>
      </div>
    </section>
  );
}

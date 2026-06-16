# 演唱会购票助手

这是一个 Windows 桌面端演唱会购票助手，用来跟踪演出信息，并按照你提前配置好的购票策略，比纯手动操作更快地进入合适票档的确认节点。

当前第一阶段优先适配大麦。应用采用“平台无关规则引擎 + 平台适配器”的结构：城市、场次、票档、预算、张数等优先级由规则引擎排序；登录、验证、最终提交、支付等关键节点仍交给你手动确认。

产品设计说明：

- [演唱会购票助手设计文档](docs/superpowers/specs/2026-06-15-concert-ticket-assistant-design.md)

## 开发

安装依赖：

```powershell
npm install
```

运行测试：

```powershell
npm test
```

运行类型检查：

```powershell
npm run typecheck
```

启动桌面应用：

```powershell
npm run dev
```

## 当前存储行为

Node 测试会使用 `better-sqlite3` 验证 SQLite 仓储层。

在 Electron 开发环境里，如果 `better-sqlite3` 是按本机 Node ABI 编译的，而不是按 Electron ABI 编译的，桌面端运行时可能无法加载 SQLite 原生模块。遇到这种情况时，MVP 会记录警告并自动降级为内存仓储，保证应用仍然可以启动，并演示看板、艺人查询、演出选项列表和模拟运行流程。

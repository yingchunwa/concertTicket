# Concert Ticket Assistant

Windows desktop assistant for tracking concerts and helping users execute a preconfigured ticket purchase strategy faster than manual operation.

The first planned platform adapter is Damai. The app is designed around a platform-independent rule engine and platform-specific adapters, with human checkpoints for login, verification, final submit, and payment.

See the product design spec:

- [Concert Ticket Assistant Design](docs/superpowers/specs/2026-06-15-concert-ticket-assistant-design.md)

## Development

Install dependencies:

```powershell
npm install
```

Run tests:

```powershell
npm test
```

Run type checking:

```powershell
npm run typecheck
```

Start the desktop app:

```powershell
npm run dev
```

## Current Storage Behavior

The Node test suite uses `better-sqlite3` to verify the SQLite repository layer.

During Electron development, `better-sqlite3` may fail to load if it was compiled for the local Node ABI instead of Electron's ABI. When that happens, the MVP logs a warning and falls back to in-memory repositories so the desktop app can still launch and exercise the dashboard, queue preview, and fixture run flow.

# Acme Orders API

A tiny, zero-dependency Node.js 18+ example service. It exists to show what `AGENTS.md Architect` produces on a real repository: working commands, a real layer boundary, real tests, and a done gate.

```sh
npm run check   # boundary lint, then node:test
```

- `src/http/server.mjs` — HTTP routing and JSON handling.
- `src/orders/service.mjs` — validation, integer-cent totals, order summaries.
- `src/store/memory.mjs` — in-memory storage.
- `docs/ARCHITECTURE.md` — request flow, storage, validation.

No dependencies, no build step, no install command. Prices and totals are integer cents. Orders live in memory and disappear on restart.

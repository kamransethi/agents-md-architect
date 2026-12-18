# Acme Orders API — agent guide

Zero-dependency Node.js 18+ HTTP service. `src/http/` accepts requests, `src/orders/` owns order rules, and `src/store/` is the only persistence layer. Keep HTTP, order rules, and storage in their lanes.

## Read first

- Read `docs/ARCHITECTURE.md § Request flow` before changing a route, an order field, or storage.
- There is no install or build step. Node 18+ and this checkout are enough.

## Scope and safety

| Boundary | Rule |
| --- | --- |
| Writes | Source, tests, and docs the task needs. Keep each change inside its owning layer. |
| Customer data | Responses include `customer.name` only. Never serialize or log email, phone, or a raw customer object. |
| Ask first | Adding a dependency, changing the public response shape, or adding a persistence backend. |
| Autonomy | Reversible fixes inside one layer: proceed and update its test in the same change. |

## STOP — before you write code

1. Read `docs/ARCHITECTURE.md § Request flow` and the file you will touch.
2. Open `test/orders.test.mjs` and find the test that covers the behavior, or add one.
3. Pick the owning layer: HTTP parsing in `src/http/`, rules in `src/orders/`, persistence in `src/store/`.
4. Check the invariants below. If the change crosses a layer, ask.

## Architecture at a glance

- `src/http/server.mjs` — HTTP boundary: routes, JSON parsing, status codes. Calls order services only.
- `src/orders/service.mjs` — validation, integer-cent totals, public order summaries. The only code allowed to import the store.
- `src/store/memory.mjs` — in-memory order `Map`. No HTTP or business rules.
- `docs/ARCHITECTURE.md` — request flow, storage, validation, and out-of-scope list.

## Task routing

| Task | Go to |
| --- | --- |
| Add or change an HTTP route | `src/http/server.mjs` · add an HTTP test |
| Change validation, totals, or order fields | `src/orders/service.mjs` · `test/orders.test.mjs` |
| Change how orders are stored | `src/store/memory.mjs` · `docs/ARCHITECTURE.md § Storage` |
| Change the response shape | Ask first; update `src/orders/service.mjs`, `src/http/server.mjs`, tests, and docs together |

## Commands

| Purpose | Command | What it covers |
| --- | --- | --- |
| Focused test | `npm test` | All `node:test` files under `test/` |
| Boundary lint | `npm run lint` | Only `src/orders/` imports `src/store/` |
| Done gate | `npm run check` | Lint, then tests |

Run commands from the repo root. None of them need the network.

## Invariants

**Enforced** — these fail the named command.

| Invariant | Checked by |
| --- | --- |
| Only files under `src/orders/` may import `src/store/` | `npm run lint` (`scripts/lint.mjs`) |
| Order totals add integer cents without rounding drift | `npm test` (`test/orders.test.mjs`) |

**Review only / not yet enforced** — flag these in review.

- Never log or return email, phone, or a raw customer object. A reviewer owns every new response field.
- Invalid input returns `400` and unexpected failures return `500`. No HTTP-level test covers status codes yet.

**Settled decisions — don't re-propose**

| Decision | Where |
| --- | --- |
| Stay zero-dependency on Node 18+ built-ins | `README.md` |
| Orders live in memory; a restart clears them | `docs/ARCHITECTURE.md § Storage` |
| Prices and totals stay integer cents | `src/orders/service.mjs` |

## Workflow and done gate

Before saying a change is done, run `npm run check` from the repo root and make sure both steps pass.

If `npm run check` cannot run, stop, name the failing rule, say what you tried, and ask. Do not skip lint or tests. Report what changed, the command output, and anything you did not verify.

## Further reading

- `docs/ARCHITECTURE.md` — request flow, storage, validation, and what is out of scope.

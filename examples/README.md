# Worked example: Acme Orders API

[`acme-api/`](acme-api/) is a small, real Node.js service that ships with this repo so the skill can be tested against something with working commands, a real layer boundary, tests, and a done gate. Nothing in it is a mockup or a benchmark result.

- **App:** zero-dependency Node.js 18+ HTTP service that accepts orders, validates them, totals them in integer cents, and keeps them in memory.
- **Before guide:** [`acme-api/docs/agents-before.md`](acme-api/docs/agents-before.md) — a typical generic `AGENTS.md`.
- **After guide:** [`acme-api/AGENTS.md`](acme-api/AGENTS.md) — the guide AGENTS.md Architect produces and the repo validates on every push.

## Before: generic advice that could belong to any repo

```markdown
# AGENTS.md

You are a helpful coding assistant working on Acme Orders API.

- Follow best practices and keep the code clean.
- Keep the architecture clean and concerns separated.
- Write tests for new features.
- Be careful with user data and never break production.
- Make sure everything works and update the docs before submitting.
- Ask if you are unsure.
```

A fresh agent still has to discover the commands, guess which layer owns its change, hope it does not break a boundary, and decide for itself what "done" means. Every sentence is true in every repository, so none of them changes what happens in this one.

## What the scan and source reading found

`node scripts/scan-repo.mjs --root examples/acme-api` inventories 10 files and surfaces the real evidence behind the rewritten guide:

| Evidence | Found in |
| --- | --- |
| Scripts: `test` → `node --test`, `lint` → `node scripts/lint.mjs`, `check` → `npm run lint && npm test` | `package.json` |
| Boundary guard: only `src/orders/` may import `src/store/` | `scripts/lint.mjs` |
| Request flow: HTTP → order service → in-memory store | `src/http/server.mjs`, `src/orders/service.mjs`, `src/store/memory.mjs` |
| One test file with three tests | `test/orders.test.mjs` |
| Ownership and trust-boundary details | `docs/ARCHITECTURE.md` |
| No install or build step; no dependencies | `package.json`, `README.md` |

## After: an operating guide for this repository

[`acme-api/AGENTS.md`](acme-api/AGENTS.md) is 3,796 bytes (about 943 estimated tokens, 83 lines). It does not repeat the README or the architecture doc. It tells a fresh agent what to read, what to run, what to ask about, and when it is done.

| Generic before | Operating guide after |
| --- | --- |
| "Write tests for new features." | Focused test `npm test`; done gate `npm run check`. |
| "Keep the architecture clean and concerns separated." | HTTP calls orders only. Only `src/orders/` imports `src/store/`; `npm run lint` fails otherwise. |
| "Be careful with user data and never break production." | Responses include `customer.name` only. Never log or serialize email, phone, or a raw customer object — review-only, owned by the reviewer for new response fields. |
| "Make sure everything works and update the docs before submitting." | Done when `npm run check` is green. If it cannot run, stop, name the rule, say what you tried, and ask. |

It also records the decisions an agent might otherwise re-propose: stay zero-dependency on Node 18+, keep orders in memory, and keep money in integer cents.

## Verification

Run from the repo root:

```bash
node scripts/validate-agents.mjs --root examples/acme-api --warn-bytes 6000 --max-bytes 8000
```

Output:

```text
AGENTS.md (root) — 3796 B, ~943 tok, 83 lines — PASS
  measured: avg paragraph 138 chars, longest line 203, tables 26 rows; checked: 0 links, 4 section pointers, 27 paths, 7 script commands

Summary: 1 file(s), 0 error(s), 0 warning(s)
```

Run the app's own checks:

```bash
cd examples/acme-api
npm run check
```

That runs `scripts/lint.mjs` (boundary lint) and `node --test` (three passing tests). CI runs both the validator and the example's own tests.

## Try it on your repository

```bash
npx skills add kamransethi/agents-md-architect
```

Then ask your agent to create or audit an `AGENTS.md` in your repo, or run the scanner directly first:

```bash
node scripts/scan-repo.mjs --root .
```

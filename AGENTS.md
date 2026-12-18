# AGENTS.md Architect — agent guide

Portable agent skill plus the Node scripts it runs. `SKILL.md` is the product prompt; `scripts/scan-repo.mjs` and `scripts/validate-agents.mjs` are its read-only tools. The rest packages, tests, or illustrates them.

## Read first

- Read `SKILL.md` before changing skill behavior; it owns the workflow, budgets, non-negotiables, and report format.
- Read `references/scan-playbook.md` for evidence rules and `references/quality-rubric.md` for the 12-dimension audit.
- Use `examples/acme-api/AGENTS.md` as the reference output shape.

## Scope and safety

| Boundary | Rule |
| --- | --- |
| Writes | Only paths the task needs. Runtime files stay dependency-free and read-only. |
| Off-limits | Never read `.env*`, credentials, keys, or token files. No `npm publish` (`private: true`); no hand-editing generated illustration files. |
| Ask first | Install paths, skill name, repo URL, license, version, core workflow, or a new runtime dependency. |
| Autonomy | Reversible docs, tests, and internal fixes: proceed; change test, guide, and code together. |

## STOP — before you write code

1. Read `SKILL.md` and the owner file for the surface you are changing (Task routing below).
2. For script changes, open its test in `tests/` first; add the failure mode it must cover.
3. Keep one owner per rule; link duplicates.
4. Regenerate illustrations via the CLI; never edit exported images by hand.
5. Confirm README and `INSTALL.md` claims match flags, scripts, and test output.

## Architecture at a glance

- `SKILL.md`, `references/`, `assets/AGENTS.template.md`, `assets/scoped-AGENTS.template.md` — prompt, playbook, rubric, and guide skeletons.
- `scripts/scan-repo.mjs`, `scripts/validate-agents.mjs`, `scripts/install.mjs` — runtime tools; ESM, Node 18+, zero deps. Scan and validate only read the repo; install copies the seven runtime files.
- `examples/acme-api/` — working Node service with its own scripts, tests, architecture doc, and validated `AGENTS.md`.
- `scripts/build-illustrations.mjs` — optional Excalidraw CLI generator for committed scenes, SVG artboards, and social PNGs.

Tests use built-in `node:test`; no build step.

## Task routing

| Task | Go to |
| --- | --- |
| Change skill behavior or report format | `SKILL.md` · matching file in `references/` |
| Change inventory | `scripts/scan-repo.mjs` · `tests/scan-repo.test.mjs` · `references/scan-playbook.md` |
| Change validation rules, flags, or errors | `scripts/validate-agents.mjs` · `tests/validate-agents.test.mjs` · `SKILL.md` |
| Change install flags, targets, or copied files | `scripts/install.mjs` · `tests/install.test.mjs` · `INSTALL.md` |
| Change the worked example | `examples/acme-api/` · `examples/README.md` · refresh recorded output |
| Change README or illustrations | `scripts/build-illustrations.mjs` · regenerate assets · update README alt text and `docs/launch-kit.md` |
| Change packaging, CI, or launch copy | `package.json` · `.github/workflows/ci.yml` · `CONTRIBUTING.md` · `docs/launch-kit.md` |

## Commands

| Purpose | Command |
| --- | --- |
| Run all tests | `npm test` |
| Validate repo guides (6 KB warn / 8 KB max) | `npm run validate` |
| Validate example against its own package scripts | `npm run test:examples` |
| Done gate | `npm run check` |
| Rebuild illustrations (needs Excalidraw CLI + browser) | `npm run illustrations` |

`npm run check` runs `npm test && npm run validate && npm run test:examples`. Tests use temp fixtures and cover scanner, validator, installer, and example guide. `npm run illustrations` cannot run in CI.

## Invariants

**Enforced** — these fail the named command or CI job.

| Invariant | Checked by |
| --- | --- |
| Scanner, validator, and installer keep tested behavior; installer never overwrites silently | `npm test` |
| Root guide has zero errors/warnings and stays under 6 KB | `npm run validate` |
| Example guide resolves against `examples/acme-api/package.json` with zero errors/warnings | `npm run test:examples` |
| Done gate passes on Node 18, 20, and 22 | `.github/workflows/ci.yml` (`npm run check`) |

**Review only / not yet enforced** — the reviewer owns these.

- README, `INSTALL.md`, and `docs/launch-kit.md` claims stay tied to verified evidence; no invented benchmarks or adoption numbers.
- `SKILL_FILES` in `scripts/install.mjs` stays in sync with runtime files; update `tests/install.test.mjs` with it.
- After illustration or copy changes, regenerate artboards and refresh recorded numbers in `examples/README.md`.

**Settled decisions — don't re-propose**

| Decision | Where |
| --- | --- |
| `SKILL.md` stays at the repo root so skills CLI discovery and direct installs work | `SKILL.md` |
| Zero deps, no build, host-neutral Agent Skills; no plugin runtime, hooks, telemetry, or npm publishing | `package.json`, `README.md` |
| Illustrations are generated from code with Excalidraw CLI and committed; never hand-edited | `scripts/build-illustrations.mjs` |
| Canonical repo is [kamransethi/agents-md-architect](https://github.com/kamransethi/agents-md-architect) | `package.json` |

## Workflow and done gate

Run `npm run check` before saying a change is done. For illustration changes, also run `npm run illustrations` and `excalidraw check assets/<name>.excalidraw --strict` on each changed scene; both need the CLI and cannot run in CI.

If a gate cannot run, stop, name the rule, say what you tried, and ask. Do not skip tests, weaken budgets, or leave generated files out of sync. Report what changed, the commands you ran with results, and what you could not verify.

## Further reading

- `README.md`, `INSTALL.md`, `docs/launch-kit.md` — product overview, host setup, launch and social kit.
- `CONTRIBUTING.md` — contributor workflow and review bar.
- `examples/README.md` — generic before guide vs validated after guide with real output.

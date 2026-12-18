# Deep-scan playbook

The scanner gives you a map. This playbook tells you which parts to read and what evidence to collect before drafting. Work read-only until the guide design is settled.

## Output of the scan

`scripts/scan-repo.mjs` produces a JSON inventory and a Markdown summary containing:

- repo root, git state, recent commits;
- file counts, top-level directories, language/extension mix;
- existing agent guides and their size metrics;
- package manager, manifests, root scripts, workspace packages;
- CI workflows and job names;
- lint/test/format/guardrail config candidates and test counts;
- docs, ADR files, key doc headings, and entry-point candidates.

Treat every item as a lead, not a fact. A file named `scripts/check.ts` is not an invariant until you read it and find what it enforces and how it is run.

## 1. Commands and verification

Find the real commands in this order of trust:

1. `package.json` scripts / `pyproject.toml` scripts / `Cargo.toml` / `Makefile` / `justfile` / `Taskfile`.
2. CI workflow `run:` lines and required-check names.
3. `CONTRIBUTING.md`, README contributor sections, `docs/development*`, `TESTING.md`, `WORKFLOW.md`.
4. Existing scripts in `scripts/`, `harness/`, `tools/`, `bin/`.

Record for each command: exact invocation, working directory, what it covers, expected duration/noise, whether it is safe to run during authoring, and its source.

Never put a command in the guide unless it is confirmed in at least one of the sources above.

### Ecosystem hints

- **Node / TypeScript:** check `packageManager`, lockfile (`pnpm-lock.yaml`, `bun.lock*`, `yarn.lock`, `package-lock.json`), workspaces, root vs package scripts, `turbo.json` / `nx.json`, `tsconfig*`, test runner, lint/format config, codegen scripts. Confirm whether commands run from root or a package directory.
- **Python:** check `pyproject.toml`, lockfile/manager (`uv.lock`, `poetry.lock`, `pdm.lock`, `requirements*.txt`), test runner config, `ruff`/`mypy`/`pyright`, `tox`/`nox`, `justfile`/`Makefile`, and any "always use this runner" rules.
- **Rust:** `Cargo.toml` workspace members, `rust-toolchain*`, `clippy`/`rustfmt` config, `cargo nextest`, build scripts, generated code.
- **Go:** `go.mod`, `Makefile`/`Taskfile`, `golangci-lint` config, integration/e2e build tags, generated files.
- **Java / Kotlin / .NET / C++:** wrapper scripts (`mvnw`, `gradlew`), module layout, build presets, test tags, formatting/lint plugins, generated sources.
- **Monorepos:** which scripts are root orchestration vs package-local; filter syntax; package graph rules; generated client/server sync; per-package `AGENTS.md` opportunities.

Also capture:

- The **fast inner loop** command(s).
- The **canonical done gate** command, if one exists.
- The **checks that must not be run locally** (too slow, need CI credentials, platform-only, destructive).
- Known gotchas from docs or scripts: environment variables, cwd requirements, tool version managers, worktree quirks.

## 2. Architecture and boundaries

Read the entry points and top-level source directories. Answer:

- What kind of system is this (library, CLI, service, monorepo, extension, agent harness, data pipeline)?
- What are the runtime processes or deployable units? What must never be mixed or imported across boundaries?
- Where does control enter? How are features/modules registered or activated?
- What are the layers/import rules? Which checks enforce them?
- Who owns state, persistence, configuration, logging, errors, and lifecycle/cleanup?
- What is generated, vendored, or owned by another package? How is it regenerated?
- What are the 3–6 most important files/directories a new agent must know?

Use existing architecture docs and ADRs as evidence, but confirm paths and boundaries still exist in the current tree.

## 3. Invariants and settled decisions

Search for enforcement, not slogans. Look at:

- linter configs and custom rule plugins;
- architecture/boundary tests and dependency-cruiser/import-linter/ArchUnit-style configs;
- `scripts/verify*`, `scripts/check*`, `scripts/guard*`, `harness/checks/*`, code-health tools;
- CI required jobs and branch protection notes in docs;
- baseline/ratchet files and their failure semantics (new violations fail, stale entries fail?);
- codegen freshness checks and parity checks between manifests and registries;
- PR templates, review docs, ADRs, "settled decisions" sections.

For each candidate invariant, write:

| Invariant | Owner / check | Exact command or rule ID | Status | Evidence |
|---|---|---|---|---|
| ... | ... | ... | Enforced / Ratcheted / Review only / Unknown | path |

Rules for the guide:

- Put **Enforced** rules in one table with their check.
- Put **Review only / not yet enforced** rules in a separate short list.
- Put **Settled decisions** in a third table with the owner link.
- If a rule has no owner, either omit it or mark it `Review only`; never call it enforced.

## 4. Workflow and lifecycle

Look for:

- default branch and branch naming; worktree rules; feature start/finish scripts;
- commit convention; PR template and required sections; review/merge policy;
- CI vs local gate; release/versioning process; changelog rules;
- specs/ADRs and when they are required;
- session start state and session end/handoff rules;
- generated-file workflow (edit source, run generator, commit both?);
- issue/triage rules if contributors are expected.

Not every repo needs all of these. Include only what changes agent behavior.

## 5. Task recipes

Build the routing table from the repo's actual shape. Good candidate families:

- Add/modify a feature in the main runtime.
- Add a new command/endpoint/tool/plugin/adapter.
- Change UI or shared components.
- Change storage, persistence, or schema/migrations.
- Add a dependency or change build/config.
- Fix a bug in an area with special debugging/verification rules.
- Change docs, generated references, or release notes.
- Add/modify tests or test infrastructure.
- Onboarding/setup or environment failure.

For each family, name the smallest verified next stop: a doc section, skill, recipe file, or a short set of source files. If the repo has a recipe index, link the exact headings; do not copy the recipes.

## 6. Hierarchy decision

Choose the smallest structure that keeps the root within budget:

| Situation | Put it in |
|---|---|
| Applies to nearly every task: identity, safety, start, done gate, runtime boundaries | Root `AGENTS.md` |
| Applies only inside one area/package (e.g. `packages/desktop`, `src/gateway`) | Scoped `AGENTS.md` next to that area |
| Step-by-step procedure for one task family | Existing recipe/skill doc; route from root |
| Deep architecture rationale or design rules | Existing architecture/design doc or `docs/agents/`; link from root |
| Historical rationale / decisions | ADR or design doc; root lists only settled decisions that get re-proposed |

Rules for scoped guides:

- State `Scope:` and which paths it covers.
- Do not repeat root rules; add only what is different.
- Include local commands, checks, and docs that differ.
- Stay ≤6 KB target / ≤8 KB hard warning unless the area is genuinely complex.
- Do not create a scoped guide just to move bulk out of root if a doc already owns the content.

## 7. Evidence ledger and unknowns

Before drafting, produce a compact ledger like:

```text
[verified] Fast test: pnpm test <file> --maxWorkers=1  ← package.json scripts + CONTRIBUTING.md
[verified] Layer rule: src/shared imports no src layer ← eslint.config.js no-restricted-imports + lint:arch
[unknown] Release process: no release docs or workflows found; ask or omit.
```

If a fact cannot be verified:

- omit it when it is optional;
- or label it explicitly as unverified with what would confirm it;
- or ask the user when it is a required standing order.

## 8. Validation pass

After writing:

1. Run `scripts/validate-agents.mjs`. Fix every error.
2. Read every command and confirm it exists in the manifest/docs/CI. Run only safe, fast checks if useful; do not run full test suites just to validate the guide.
3. Open every relative link's target and check that the section pointer matches a real heading.
4. Read each backticked path from the repo root (and from the file's directory if it is a relative pointer).
5. Confirm no secrets, private URLs, or credentials appear.
6. Ask a fresh-agent question against the draft: "I need to change X in this repo. What do I read, what do I run, and what tells me I'm done?" If the answer is not in the guide or one link away, add the route or remove the dead end.

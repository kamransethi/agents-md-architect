---
name: agents-md-architect
description: Deep-scan a repository and author, refactor, or audit a world-class AGENTS.md (root plus optional scoped guides). Use when asked to create, update, audit, or improve a repo's AGENTS.md, agent guide, or AI contributor instructions.
---

# AGENTS.md Architect

Build the operating guide a fresh coding agent needs to work well in this repository on its first attempt: what the system is, where the boundaries are, what to read before acting, how to verify work, and which decisions are already settled.

The output is **not** a README summary, a style essay, or a dump of everything the scanner found.

## Outcomes

A completed run produces:

1. **`AGENTS.md` at the repo root** — standing orders, routing, done criteria. Budgeted and verified.
2. **Optional scoped `AGENTS.md` files** — only for large or genuinely multi-area repos where area rules do not belong in every session's context.
3. **A scan and validation trail** — every path, command, section pointer, and invariant checked; unresolved questions reported explicitly.
4. **An audit scorecard** — dimension scores, evidence gaps, and assumptions.

Use the exact filename `AGENTS.md`. If the repo already treats `CLAUDE.md` as a symlink or mirror, preserve that relationship; do not create conflicting copies.

## Non-negotiables

1. **Evidence over invention.** Every command, path, script name, section pointer, and "enforced" claim must come from the repo or be verified against it. Never guess a command because it is conventional. Mark unverifiable claims as unknown, or omit them.
2. **Root is for standing orders and routes.** Detail belongs in an existing owner document, a scoped `AGENTS.md`, or a short new reference file. One home per fact.
3. **Every invariant names its enforcer.** Map each rule to an exact lint rule, script, test, CI job, baseline, or explicit `Review only`. Never imply a rule is enforced when it is not.
4. **Protect secrets and user work.** Never read `.env`, `CREDENTIALS*`, keys, tokens, or credential files. Preserve existing guide content and generated blocks. Do not run destructive commands, install dependencies globally, or run long/full test suites just to write the guide.
5. **Finish with checks, not assertions.** Run the validator, resolve errors, explain any remaining warnings, and report what was actually verified.

## Budgets

Default targets:

| Repo profile | Root target | Root warning | Root hard stop |
| --- | ---: | ---: | ---: |
| Small / single-purpose | 3–6 KB | 8 KB | 12 KB |
| Standard multi-module repo | 6–12 KB | 12 KB | 16 KB |
| Large / multi-runtime / monorepo | 10–16 KB | 16 KB | 20 KB, only with user approval |

- Also treat **~2,500 estimated tokens** (characters / 4) as the normal root target; **>4,000** is a warning; **>5,000** needs an explicit reason.
- A scoped `AGENTS.md` targets **≤6 KB** and should rarely exceed **8 KB**.
- If a root draft exceeds its target, apply this order: **relocate detail → remove duplication → condense → raise the budget only with a reason**.
- The file loads on every task and is re-sent on every tool call. A guide that complains about token cost while keeping 8,000 tokens in the root is working against itself.

## Workflow

### 0. Locate the repo and existing guidance

- Resolve the repo root (`git rev-parse --show-toplevel`, or the user-provided path).
- Record branch/commit state and note uncommitted changes.
- Find existing instructions before writing anything:
  - `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursorrules`, `.cursor/rules/`
  - `git ls-files '*AGENTS.md' '*CLAUDE.md'` (or equivalent walk)
  - `.opencode/skills/`, `.agents/skills/`, `.claude/skills/`
  - README, CONTRIBUTING, architecture/design/testing/workflow docs, ADRs, PR template, CI config.
- Decide the output shape:
  - **Default:** root `AGENTS.md` only.
  - **Split** when the repo is large, the root would exceed budget, or an area has rules irrelevant to most tasks. Put area rules in scoped `AGENTS.md` files next to the area.
  - **Do not create** a parallel docs tree if the repo already has an owner for that information. Link to the owner.

### 1. Deep scan

Run the bundled read-only scanner. Use a temp directory outside the repo for scan output:

```sh
node scripts/scan-repo.mjs --root <repo> --out <temp>/agents-scan.json --md <temp>/agents-scan.md
```

It inventories files (respecting `.gitignore` and skipping generated/vendor trees), manifests and scripts, CI workflows, lint/test/guardrail files, docs and ADRs, existing agent guides, directory shape, and recent commits. It never reads credential files.

Then read `references/scan-playbook.md` and fill the scanner's gaps by reading actual files:

- **Manifests and CI:** which package manager, scripts, required checks, and test tiers are real? Are scripts root-level or per-package?
- **Architecture:** what are the processes/runtimes, entry points, layers/import boundaries, state owners, and generated-file paths? Verify against source, not just names.
- **Invariants:** open lint configs, architecture tests, custom check/guard scripts, baselines, codegen parity checks, and CI required jobs. Record the exact command or rule ID for each.
- **Workflow:** default branch, worktree/branch rules, commit/PR conventions, PR template, release steps, ADR/spec lifecycle, session setup/end steps.
- **Task recipes:** find the 6–15 most common change types and the exact recipe/skill/doc section or file set for each.
- **Safety and authority:** secrets, off-limits paths, generated outputs, destructive operations, untrusted code, and what requires asking first.
- **Evidence ledger:** keep a short table of `claim → source path | verified command | unknown`. Do not draft from memory.

### 2. Design before writing

Use `assets/AGENTS.template.md` as a menu, not a straitjacket. A strong root normally contains:

| Section | Job |
| --- | --- |
| Identity and architecture at a glance | What this is and the few boundaries that shape every change |
| Read first / session start | Existing state, setup, starting command, branch/worktree notes |
| Scope and safety | Writes, off-limits paths, secrets, generated files, ask-first actions |
| STOP checklist | 3–7 blockers done before code or an answer |
| Task routing | Common task families → exact recipe section, skill, doc, or file set |
| Commands and verification | Verified setup, focused test, lint, build, and done gate |
| Enforced invariants | Rule → owning check, with review-only rules separated |
| Settled decisions | Decisions agents must not re-propose, with owner links |
| Workflow and done gate | Lifecycle, evidence required, blocked/stop rule, reporting format |

Optional sections only when they carry real weight: UI/design rules, token/agent delegation budget, release process, contribution/PR policy.

Writing rules:

- Use imperative sentences. Prefer "Run X before editing Y" to "It is important that Y be tested."
- Keep paragraphs short; use lists and small tables for routing, invariants, and decisions. Avoid multi-hundred-character table cells.
- Put commands in inline code with exact arguments and placeholders (`npm run feature:start -- <name>`). Never cite a script that does not exist.
- Use relative Markdown links and `FILE.md § Heading` pointers; never line numbers. Link to the owning section rather than restating it.
- Separate **Enforced**, **Not yet enforced / review only**, and **Settled decisions**. Avoid words like "must" for rules no check or reviewer owns.
- Prefer durable facts over volatile ones. Avoid hardcoded model names, costs, token-prefix sizes, and dashboard counts in standing orders unless the repo genuinely depends on them; if included, say when they were measured.
- Include a stop rule: if a required gate cannot be met, name the rule, what was tried, and ask; do not route around it.
- Do not include generic advice ("write clean code", "handle errors") unless the repo has a specific rule and an owner for it.
- Do not duplicate README installation prose, full file inventories, full ADR text, or long code samples.

### 3. Write and preserve

- If `AGENTS.md` already exists, read it fully first. Preserve accurate rules, generated blocks, and links. Use `git diff` to show what changed.
- If the repo is not under git and an existing guide is substantial, ask before overwriting or keep the user's current text as the base and edit incrementally.
- When creating optional scoped guides, use `assets/scoped-AGENTS.template.md`. Each scoped file states its scope and must not repeat root rules.
- Do not reformat unrelated files. Do not add a docs framework or new dependency.

### 4. Validate

Run the bundled validator on the root and every scoped guide:

```sh
node scripts/validate-agents.mjs --root <repo> \
  --warn-bytes 12000 --max-bytes 16000
```

It checks:

- size/token budgets and long lines;
- relative Markdown links and heading anchors;
- `FILE.md § Heading` section pointers (including docs-folder shorthand);
- backticked repo paths;
- explicit package script commands (`npm run`, `pnpm run`, `bun run`, `yarn run`, and test forms);
- TODO/TBD placeholders, unbalanced code fences, duplicate rule lines, and missing H1.

Requirements:

- **Zero errors** before finishing.
- Fix warnings or explain each remaining warning in the final report.
- Commands that are not package scripts (`git`, `just`, `uv`, `cargo`, etc.) must be checked against the manifest, docs, or `--help`; state which ones you could not execute.
- Re-read the final file top to bottom as a fresh agent would. If any rule would make you ask a question that the guide could answer, fix it.

### 5. Audit and report

Score the result with `references/quality-rubric.md` on a 1–5 scale:

1. Accuracy and verifiability
2. Identity and architecture
3. Task routing and recipes
4. Invariant enforcement and settled decisions
5. Verification and done gate
6. Safety, scope, and authority
7. Workflow and lifecycle
8. Conciseness and token economy
9. Progressive disclosure and hierarchy
10. Maintainability and anti-drift
11. Autonomy, reporting, and collaboration
12. Empirical validation — report evidence as **present** or **not demonstrated**; never invent it

Aim for **≥4 on dimensions 1–11**, with no dimension below 3. If the repo has no empirical evidence that the guide improves outcomes, say so instead of claiming it is "best in the world."

Final report format:

```markdown
## Files written
- `AGENTS.md` — N bytes, ~N tokens, N lines
- optional scoped files

## Verification
- `scripts/scan-repo.mjs`: scanned N files, N manifests, N CI workflows
- `scripts/validate-agents.mjs`: 0 errors, N warnings (explain)
- Commands/paths/section pointers checked: N/N
- Assumptions or unknowns: ...

## Scorecard
<table of 12 dimensions with score + one-line evidence>

## What changed / why
Short summary of the key decisions, including what was deliberately left out.
```

## Stop and ask instead of guessing

Stop when:

- the user wants changes to secrets, credentials, or private data handling that would require reading sensitive files;
- a claimed invariant has no discoverable owner and marking it "review only" would misrepresent the repo;
- the existing guide conflicts with code/CI and the intended behavior cannot be resolved from repo evidence;
- the requested root budget cannot hold the mandatory standing orders without dropping a real safety or verification rule;
- writing would overwrite a substantial existing guide outside version control.

When asking, provide the evidence collected, the exact decision needed, and a safe temporary default.

## Supporting files

- `references/quality-rubric.md` — scoring anchors, anti-patterns, and audit template.
- `references/scan-playbook.md` — how to find commands, architecture, invariants, recipes, and the right guide hierarchy.
- `assets/AGENTS.template.md` — root guide skeleton.
- `assets/scoped-AGENTS.template.md` — area guide skeleton.
- `scripts/scan-repo.mjs` — read-only repository inventory.
- `scripts/validate-agents.mjs` — guide validator.

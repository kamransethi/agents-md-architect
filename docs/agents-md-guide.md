# The excellent AGENTS.md: why it matters and what goes in it

**Bottom line:** Every coding agent starts every task cold. An excellent `AGENTS.md` is the short, verified operating manual it reads before acting: what the repo is, where to start, what to run, what not to break, and how to prove a change is done.

This guide backs the LinkedIn post in [`docs/launch-kit.md`](launch-kit.md) and the exhibit at [`assets/operating-manual.svg`](../assets/operating-manual.svg) / [`assets/social/operating-manual.png`](../assets/social/operating-manual.png). Claims were checked against the paper versions available on **2026-12-18**. It describes the evidence on AGENTS.md practice and the structure AGENTS.md Architect uses. It is not a benchmark of the skill.

## Why AGENTS.md matters

### 1. Every session starts cold

A coding agent knows how to write software. It does not know your repository: which layer owns the data, which command actually runs the tests, which paths are off-limits, or what "done" means on this team.

Every new session starts without that history. `AGENTS.md` is the version-controlled file the agent reads before it acts. It turns a blank-slate session into a prepared teammate.

### 2. It preserves the knowledge that is hardest to replace

Most of what slows an agent down is not general programming knowledge. It is repository-specific, non-obvious knowledge:

- An architecture boundary that is easy to violate by accident.
- A test command that looks unusual but is the one CI runs.
- A legacy decision that should not be re-proposed.
- A security or performance constraint that a reviewer would catch later, but the agent should know up front.
- A gate that must be green before anyone says "done."

Without a guide, that knowledge lives in people's heads, old PRs, or scattered docs. `AGENTS.md` gives it one durable home and a route to the deeper owner docs.

### 3. Concrete guidance gets followed

In a 2026 ETH Zurich evaluation, researchers analyzed agent traces with and without context files. Their instruction-following analysis found that agents followed concrete guidance in the files. When a context file named a tool or command, agents used it; with context files present, agents ran more tests and explored more of the repository.

The practical lesson for an excellent `AGENTS.md` is direct: make the command, the boundary, and the rule explicit. An agent can act on "Run `npm run check` before saying done." It cannot act on "follow best practices."

### 4. Adoption is mainstream

A 2026 census of **22,854** popular, active public GitHub repositories in 13 languages found a root `AGENTS.md` or `CLAUDE.md` in **6,006 repositories (26.3%)**. In the top tier — the 89 repositories with the most stars — adoption reached **59.6%**. Adoption rose with repository popularity in every tier.

The format is consolidating around `AGENTS.md`:

- **2,566** adopters had only `AGENTS.md`, **1,052** had only `CLAUDE.md`, and **2,388** had both.
- Where both existed, `CLAUDE.md` usually pointed to `AGENTS.md` (**1,540** repositories versus **182** the other way).
- New adopters moved from starting with `CLAUDE.md` (73.7% from January to August 2025) to starting with `AGENTS.md` (17.1% `CLAUDE.md`-first since May 2026).

The README for agents is now a standard part of a well-maintained repository.

### 5. Strong files share a functional core — the best add guardrails

An empirical study of **2,303 agent context files from 1,925 repositories** found that developers prioritize functional context: test procedures (**75.9%**), implementation details (**70.8%**), and architecture (**68.1%**). Security (**14.8%**) and performance (**14.5%**) were specified far less often.

That is the opportunity for an excellent guide. Start with the functional core the research highlights, then include the guardrails a new engineer would need: what must not be logged or returned, where data can be stored, what must stay fast, and which check owns each rule.

### 6. There is an efficiency signal too

A paired study of **10 repositories and 124 merged pull requests** with Codex (GPT-5.2-Codex) found that the presence of a root `AGENTS.md` was associated with a **28.64% lower median runtime** and **16.58% lower median output-token consumption**, with comparable task-completion behavior. Correctness was not evaluated in that study; treat it as an efficiency signal, not a promise about code quality.

## The eight sections of an excellent AGENTS.md

The root guide loads on every task, so it stays short. It holds standing orders and routes; detail lives behind links with one owner.

| # | Section | What it gives the agent | What excellent looks like |
| ---: | --- | --- | --- |
| 1 | **Identity, scope & architecture** | What the repo is, where the boundaries are, and what is off-limits | A one-to-three-sentence identity, the one or two boundaries that shape most changes, explicit writes/off-limits/ask-first rules, and a link to the detailed architecture map. |
| 2 | **Read first** | The fastest route to the source of truth | The one architecture, design, or testing doc to open before editing; any session-start command or state file; the default branch or worktree rule if it differs from convention. |
| 3 | **STOP checklist** | Three to seven blockers to clear before code or an answer | Checks that prevent real rework: read the impact map, reuse existing owners, open the matching recipe, identify the test layer, and check invariants and settled decisions. |
| 4 | **Task routing** | The exact next stop for each kind of change | Six to fifteen common task families mapped to an owner doc section, skill, or file set. Change types are concrete ("change a persisted field"), and links point to sections, not whole docs. |
| 5 | **Commands & verification** | Exact setup, test, lint, build, and done-gate commands | Copy-paste commands using the repo's real package manager and working directory, plus notes that change behavior: required cwd, environment, platform caveats, and what the full gate does not cover. |
| 6 | **Invariants & enforcers** | The rules that must not break, each with an owner | Enforced rules separated from review-only rules. Every invariant names the lint rule, script, CI job, test, or reviewer that owns it. No orphan "never do X" without an enforcer. |
| 7 | **Settled decisions** | What an agent should not re-propose | The decision, its current status, and the section or ADR that holds the rationale. This is how the guide prevents the same debate from restarting every session. |
| 8 | **Done gate & stop rule** | Unambiguous proof that the change is complete | The exact command that proves done, what it covers, and what evidence to report. If the gate cannot be met: stop, name the rule, say what was tried, and ask. Never route around it. |

### What good looks like in one example

A weak line says:

> Run the usual checks before committing.

An excellent line says:

> Focused test: `npm test` · Done gate: `npm run check`. Done when `npm run check` is green. If it cannot run: stop, name the rule, say what you tried, and ask.

The second version names the commands, the bar, and the escalation path. It fits in two lines and can be verified.

## The four-part standard

The eight sections are the skeleton. Four habits keep every line worth its place.

### 1. Standing orders, not a wiki

The root holds only what changes what the agent does on every task. Architecture rationale, recipes, release checklists, and area rules live in their owner docs or scoped guides. Link to the section; do not copy it. One owner per fact.

### 2. Evidence over invention

Every command, path, and section pointer comes from the repository or is verified against it. If something cannot be verified, omit it or label it explicitly. A plausible-looking command is worse than no command. The guide is an operating manual built from evidence, not a summary of what repositories usually look like.

### 3. Enforcers, not slogans

Each invariant names the linter, script, test, CI job, or reviewer that owns it. Rules that are not enforced yet sit in a clearly labeled review-only lane next to the settled decisions they protect. That separation tells the agent what will fail CI and what a human owns.

### 4. Done is a gate

The guide names the exact command that proves the change and what it covers. If that gate cannot run, the agent stops, names the rule, says what it tried, and asks. No silent workarounds, no asking the user to verify something automatable.

## How to keep it excellent

- **Budget the root guide.** `npm run validate` uses a 6 KB warning / 8 KB error budget for this repository's own guides. The template targets a short standing-orders file. When the guide grows, relocate, deduplicate, and condense before raising the budget.
- **Route before you write.** If a fact already has an owner, link to its section instead of restating it.
- **Use scoped guides only where rules genuinely differ.** A large repository can have `area/AGENTS.md` files for areas with their own conventions; the root links to them.
- **Keep it true after the repo changes.** Commands, paths, and section pointers drift. Re-scan, re-validate, and re-score after structural changes.
- **Validate every pointer.** Check relative links, heading anchors, `FILE.md § Heading` pointers, backticked paths, and package-script commands.
- **Cover guardrails, not just commands.** Include the security, privacy, and performance constraints a new engineer would need, with an owner for each.

## How AGENTS.md Architect applies the structure

One run of the skill turns repository evidence into a guide that follows the structure above:

1. **Deep-scan.** Read-only scanner inventories entry points, package scripts, CI jobs, tests, docs and headings, lint configs, existing agent files, and git state; it skips generated, vendor, and credential-like paths.
2. **Design first.** Choose root vs scoped guides, build an evidence ledger, and route details to their existing owners.
3. **Write and preserve.** Use the strong skeleton, keep accurate existing rules, preserve generated blocks and links, and never overwrite silently.
4. **Validate and score.** Check size and token budgets, relative links, heading anchors, section pointers, backticked paths, package-script commands, placeholders, duplicate lines, code fences, and H1 structure. Then score 12 quality dimensions and name the gaps.

The result is a budgeted `AGENTS.md` that a fresh coding agent can use on its first attempt — plus a validation trail and an honest scorecard.

## Sources

1. Pawel Zarzycki. **What Open-Source Projects Tell Their Coding Agents: A Census of AGENTS.md and CLAUDE.md.** arXiv:2610.31715v2, 26 Oct 2026. Snapshot date: 16 Oct 2026. <https://arxiv.org/abs/2610.31715>
2. Worawalan Chatlatanagulchai, Hao Li, Yutaro Kashiwa, Brittany Reid, Kundjanasith Thonglek, Pattara Leelaprute, Arnon Rungsawang, Bundit Manaskasemsak, Bram Adams, Ahmed E. Hassan, and Hajimu Iida. **Agent READMEs: An Empirical Study of Context Files for Agentic Coding.** arXiv:2511.12884v2, 9 Aug 2026. <https://arxiv.org/abs/2511.12884>
3. Thibaud Gloaguen, Niels Mündler-Sasahara, Mark Niklas Müller, Veselin Raychev, and Martin Vechev. **Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?** arXiv:2602.11988v3, 29 Sep 2026. <https://arxiv.org/abs/2602.11988> — consulted for the instruction-following and tool-use trace analysis.
4. Jai Lal Lulla, Seyedmoein Mohsenimofidi, Matthias Galster, Jie M. Zhang, Sebastian Baltes, and Christoph Treude. **On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents.** JAWs 2026; arXiv:2601.20404v2, 30 Mar 2026. <https://arxiv.org/abs/2601.20404>

## Reproduce the exhibit

The artboard is generated from code, not drawn by hand:

```bash
node scripts/build-illustrations.mjs operating-manual
excalidraw check assets/operating-manual.excalidraw --strict
```

Outputs:

- [`assets/operating-manual.excalidraw`](../assets/operating-manual.excalidraw) — editable scene
- [`assets/operating-manual.svg`](../assets/operating-manual.svg) — README / web
- [`assets/social/operating-manual.png`](../assets/social/operating-manual.png) — 2400 × 3000 LinkedIn-ready PNG (4:5)

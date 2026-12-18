<div align="center">
  <img src="assets/hero.svg" alt="AGENTS.md Architect — Your coding agent is smart. It just doesn't know your repo." width="100%">
  <br>
  <br>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/kamransethi/agents-md-architect?style=flat-square&color=111111" alt="MIT license"></a>
  <a href="https://github.com/kamransethi/agents-md-architect/actions/workflows/ci.yml"><img src="https://github.com/kamransethi/agents-md-architect/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent%20Skills-compatible-111111?style=flat-square" alt="Agent Skills compatible"></a>
  <img src="https://img.shields.io/badge/node-%3E%3D18-111111?style=flat-square" alt="Node.js 18 or newer">
  <img src="https://img.shields.io/badge/dependencies-0-111111?style=flat-square" alt="Zero dependencies">
  <a href="https://github.com/kamransethi/agents-md-architect/stargazers"><img src="https://img.shields.io/github/stars/kamransethi/agents-md-architect?style=flat-square&color=111111" alt="GitHub stars"></a>
</div>

### Your coding agent is smart. It just doesn't know your repo.

So it guesses. It asks where things live. It edits the wrong layer, runs the command from the README that stopped working last quarter, and writes a confident summary anyway.

The model isn't the problem. Missing context is.

**AGENTS.md Architect is a portable agent skill that fixes the context.** It deep-scans the repository, writes the operating guide a fresh coding agent needs on its first attempt, validates every link, command, and gate, and hands you a 12-dimension audit.

Not a README summary. Not a style essay. **An operating manual, built from evidence.**

## Install

```bash
npx skills add kamransethi/agents-md-architect
```

Pick your agent when prompted. That is the whole install.

Start a new agent session in any repository, then ask:

```text
Create an AGENTS.md for this repo.
```

The skill loads when the task matches. You can also be direct:

```text
Audit our AGENTS.md. Fix broken links, phantom commands, and rules with no owner.
```

<details>
<summary><strong>Manual install, other agents, and requirements</strong></summary>

```bash
git clone https://github.com/kamransethi/agents-md-architect
node agents-md-architect/scripts/install.mjs --claude         # Claude Code
node agents-md-architect/scripts/install.mjs --opencode       # OpenCode
node agents-md-architect/scripts/install.mjs --agents         # shared ~/.agents/skills
node agents-md-architect/scripts/install.mjs --target ./skills # any skills directory
```

Add `--project` to install into the current repository instead of your home directory. The installer copies only the seven runtime files: `SKILL.md`, the references, the two guide templates, and the scanner and validator. It leaves README, tests, and illustrations behind.

Agent-by-agent setup, updates, and troubleshooting: **[INSTALL.md](INSTALL.md)**.

Requirements: the skills CLI needs Node 22.20+; the skill's own scripts need Node 18+ and zero dependencies.

</details>

## What you get

- **A budgeted root `AGENTS.md`** — identity, read-first route, scope and safety, STOP checklist, architecture boundaries, task routing, verified commands, enforced vs review-only invariants, settled decisions, and a done gate.
- **Scoped guides only when they earn their keep** — for large or genuinely multi-area repositories where an area has rules that do not belong in every session's context.
- **A validation trail** — what was scanned, which paths, commands, links, and section pointers were checked, which commands actually ran, and what stayed unknown.
- **An honest scorecard** — 12 dimensions scored from evidence, with gaps and assumptions called out. No invented benchmarks, no "world-class" self-certification.

## How it works

![From cold repo to a guide your agent can use: Deep scan, Design first, Write and preserve, Validate and score](assets/how-it-works.svg)

1. **Deep scan.** The bundled read-only scanner inventories the repository: entry points, package scripts, CI jobs and `run:` lines, lint/guardrail configs, tests, docs and headings, existing agent files, git state, and recent commits. It never reads credential-like paths.
2. **Design first.** The skill reads the scan playbook and fills the scanner's gaps from the actual source. It decides root guide vs scoped guides, builds an evidence ledger, and routes details to their existing owner instead of duplicating them.
3. **Write and preserve.** A completed run writes `AGENTS.md` into the repo. If a guide already exists, it is read fully first; accurate rules, generated blocks, and links stay intact, and a substantial guide outside version control triggers a question before any overwrite.
4. **Validate and score.** The validator checks size and token budgets, relative links, heading anchors, `FILE.md § Heading` pointers, backticked repository paths, package-script commands, placeholders, and unbalanced code fences. Zero errors is the bar. Remaining warnings get explained.

Every claim in the finished guide has to trace back to the repository or a command that was verified against it. If something cannot be verified, the skill omits it or labels it explicitly. "Enforced" is reserved for rules with a real check.

## What a strong guide contains

![Anatomy of an AGENTS.md that works: identity and architecture, read first, STOP checklist, task routing, commands and verification, invariants and enforcers, settled decisions, plus the stop rule](assets/anatomy.svg)

The guide loads on every task, so it stays short. Detail lives behind links with one owner. Four habits keep it useful:

- **Standing orders, not a wiki.** The root holds what changes behavior on every task. Architecture rationale, recipes, and area rules live in their owner docs or scoped guides.
- **Evidence over invention.** Every command, path, and section pointer comes from the repo or is verified against it. Plausible commands are deleted, not dressed up.
- **Enforcers, not slogans.** Each invariant names the lint rule, script, test, CI job, or reviewer that owns it. Review-only rules sit in their own lane, next to settled decisions agents should not re-propose.
- **Done is a gate, not a vibe.** The guide names the exact command that proves the change and what it covers. If that gate cannot run, the agent stops, names the rule, says what it tried, and asks.

## Before and after

![Before and after: generic AGENTS.md advice turns into concrete commands, boundaries, sensitive-data rules, and a done gate with a stop rule](assets/before-after.svg)

Both files are called `AGENTS.md`. Only one changes what the agent does first.

The examples above mirror the working commands and real layer boundary in [`examples/acme-api`](examples/acme-api/AGENTS.md), a tiny zero-dependency Node service used to test this skill on something real. See the [full case study](examples/README.md) for the generic guide it replaced, the guide it got, and the commands that check it.

## What the research says

![Evidence brief: AGENTS.md adoption is mainstream, but impact is conditional — three studies show mixed results, quality gaps remain, and specific verified instructions are what earn a place](assets/evidence.svg)

AGENTS.md is now mainstream in popular repositories, but the 2026 evidence does not support treating it as a performance switch. In the tested settings, generic or auto-generated context added cost without a measurable success gain, while developer-written files performed better than generated ones. What the research does support is specificity: concrete commands, tools, and non-obvious repository rules get followed. The [research brief](docs/research-brief.md) covers the five studies, their numbers, limitations, and the design choices they imply for this skill.

## Try it directly

You do not need an agent to use the two scripts. Both are read-only and dependency-free:

```bash
# Markdown inventory of a repository, printed to stdout
node scripts/scan-repo.mjs --root .

# Save the full JSON report and Markdown summary outside the repo
node scripts/scan-repo.mjs --root . --out /tmp/agents-scan.json --md /tmp/agents-scan.md

# Validate every AGENTS.md under a repository
node scripts/validate-agents.mjs --root .

# Tighten the budgets: warning above 6 KB, hard error above 8 KB
node scripts/validate-agents.mjs --root . --warn-bytes 6000 --max-bytes 8000
```

The scanner honours `.gitignore` through `git ls-files`, skips generated and vendor directories, and excludes credential-like paths (`.env*`, `CREDENTIALS*`, `*.pem`, `*.key`, `secrets.*`, and similar) from both its inventory and its reads. It works without git by walking the filesystem. Run `node scripts/scan-repo.mjs --help` or `node scripts/validate-agents.mjs --help` for every flag.

## Works with your agent

| Host | Install |
| --- | --- |
| Claude Code, Codex, Cursor, OpenCode, Gemini CLI, GitHub Copilot, and other Agent Skills hosts | `npx skills add kamransethi/agents-md-architect` |
| Claude Code, by hand | `node scripts/install.mjs --claude` (add `--project` for repo-local) |
| OpenCode, by hand | `node scripts/install.mjs --opencode` (add `--project` for repo-local) |
| Shared `.agents/skills/` | `node scripts/install.mjs --agents --project` |
| Any other skills directory | `node scripts/install.mjs --target <your-skills-dir>` |
| An agent that only reads a rules file | Point it at [`SKILL.md`](SKILL.md) and ask it to follow the workflow. |

The skill is plain Markdown plus Node built-ins. There is no plugin runtime, no telemetry, no hosted service, and no lock-in to one coding agent.

## FAQ

**Does it overwrite an existing `AGENTS.md`?** No silent overwrites. An existing guide is read fully first and accurate content is preserved. If the repository is not under git and the current guide is substantial, the skill asks before replacing anything.

**Will it produce generic "write clean code" filler?** Not if the skill does its job. Generic advice is only included when the repository has a specific rule and an owner for it. Everything else names a path, a command, a check, or a reviewer.

**Does the scanner upload my code?** No. The scanner and validator are local Node scripts with no dependencies and no network calls. The only model in the loop is the agent you already chose to run, under your host's rules.

**Does it handle large repositories?** The scanner inventories up to 30,000 files by default (`--max-files` changes the cap). Large and multi-area repositories get a small root guide plus scoped guides only where area rules genuinely differ.

**Do you have benchmark numbers?** No, and this README will not invent any. The repo ships automated tests for the scanner, validator, installer, and worked example, plus a rubric that reports empirical evidence as present, partial, or not demonstrated. The [research brief](docs/research-brief.md) summarizes external studies on AGENTS.md; those are not benchmarks of this skill. When there is real outcome data for the skill, it will be linked here with its method and limits.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. The short version: run `npm run check`, add a test for behavior changes, keep claims tied to evidence, and mark a rule review-only when no check owns it.

If AGENTS.md Architect saves your agent from a bad first attempt, [give the repo a star](https://github.com/kamransethi/agents-md-architect/stargazers). It helps other developers find it.

## License

[MIT](LICENSE) © Kamran Sethi.

## Star History

[![Star History Chart](https://api.star-history.com/chart?repos=kamransethi/agents-md-architect&type=Date)](https://www.star-history.com/#kamransethi/agents-md-architect&Date)

# The AGENTS.md evidence

**Bottom line:** AGENTS.md has gone mainstream, but its presence is not a performance switch. The 2026 research is mixed on task success, positive on efficiency in some settings, and consistent on one point: concrete, repository-specific instructions are what agents follow. Generic repository tours and auto-generated filler mostly add cost.

This brief backs the LinkedIn post in [`docs/launch-kit.md`](launch-kit.md) and the exhibit at [`assets/evidence.svg`](../assets/evidence.svg) / [`assets/social/evidence.png`](../assets/social/evidence.png). Claims were checked against the paper versions available on **2026-12-18**. The sources are external research; no benchmark of AGENTS.md Architect is claimed here or anywhere in this repository.

## The evidence at a glance

| Study | Design | Headline finding | Main limit |
| --- | --- | --- | --- |
| **Gloaguen et al., ETH Zurich (2026)** — *Evaluating AGENTS.md* | 4 agent/model pairs; SWE-bench Lite (300 tasks) + CTXbench (138 tasks from 12 niche Python repos); no file vs LLM-generated vs developer-committed file | No general task-success improvement; inference cost +20% or more on average. LLM-generated files added cost with no gain; developer-written files beat generated ones but not the no-file baseline | Python only; 12 repos in CTXbench; single evaluation snapshot; task-resolution metric |
| **Lulla et al., JAWs 2026** — *On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents* | Paired runs with/without root AGENTS.md; Codex + GPT-5.2-Codex; 10 repos, 124 merged PRs | Median runtime −28.64%; median output tokens −16.58%; comparable task-completion behavior | One agent/model; small PRs; correctness not evaluated; total-token median essentially unchanged |
| **Khatri, REALM 2026** — *Do Context Files Help Coding Agents?* | Controlled context-injection ablation; Claude Code + Codex; 17 tasks from 3 repos; 288 runs with gold tests | No measurable correctness movement (equivalence bound 10–15pp); failures were implementation-skill failures, not missing repository knowledge | Small task and repo sample; agent-specific task difficulty |
| **Zarzycki (2026)** — *A Census of AGENTS.md and CLAUDE.md* | 22,854 popular, active public GitHub repos in 13 languages; 341,852 statements; snapshot 2026-10-16 | 26.3% adopt a root AGENTS.md or CLAUDE.md; 59.6% of the 89 most-starred repos; 74.0% of directives give no reason; 1 in 3 instruction sets carry a generator, tool, shared-text, or AI-creation trace | Popular active repos only; one snapshot; model-assisted annotation; associations are not causal effects |
| **Chatlatanagulchai et al. (2026)** — *Agent READMEs* | 2,303 context files from 1,925 repositories; content analysis of 16 instruction types | Functional context dominates: test procedures 75.9%, implementation details 70.8%, architecture 68.1%. Security 14.8% and performance 14.5% are rarely specified | Descriptive content study; does not measure agent outcomes |

## What each study actually found

### 1. Adoption is mainstream — and consolidating around AGENTS.md

Zarzycki's census checked every one of 22,854 public repositories with at least 1,000 stars, recent activity, and one of 13 primary languages for a root `AGENTS.md` or `CLAUDE.md`. Of those, **6,006 (26.3%)** had at least one. Adoption rose with popularity: from **23.2%** in the lowest star tier to **59.6% of the 89 repositories with the most stars**.

The two filenames are converging on AGENTS.md:

- **2,566** adopters had only `AGENTS.md`, **1,052** had only `CLAUDE.md`, and **2,388** had both.
- Where both existed, `CLAUDE.md` usually deferred to `AGENTS.md` via a link, import, or pointer (**1,540** repositories vs **182** in the reverse direction).
- New adopters have shifted from starting with `CLAUDE.md` (73.7% from January to August 2025) to starting with `AGENTS.md` (17.1% `CLAUDE.md`-first since May 2026).

**Read it as:** the format is consolidating as the default. The open question is whether the content earns its context-window cost.

### 2. Generic context is not a performance switch

Gloaguen et al. (ETH Zurich) evaluated four agent/model pairs: Claude Code + Sonnet 4.5, Codex + GPT-5.2, Codex + GPT-5.1 mini, and Qwen Code + Qwen3-30B. They ran SWE-bench Lite (300 tasks from 11 popular Python repositories) with LLM-generated files, and built **CTXbench** (138 tasks from 12 niche Python repositories) to test real developer-committed files against both no-file and LLM-generated settings.

The results:

- Across settings, context files **did not generally improve task success rates**, while increasing inference cost by **over 20% on average**.
- **LLM-generated files:** resolution rate fell 0.5% on average on SWE-bench and 2% on CTXbench versus no file (not statistically significant); inference cost rose **20%** and **23%**, respectively.
- **Developer-provided files:** resolution rate rose **2.4%** on average versus no file, but that difference was **not statistically significant** (p = 0.21). Developer-written files did significantly outperform LLM-generated ones (p = 0.038), while still increasing step count and cost (by up to 19%).
- **Behaviour trace:** agents *did* follow the files. Mentioning `uv`, `pytest`, or a repository-specific tool caused the agent to use it; agents ran more tests and explored more files. But repository overviews did **not** help agents reach the files relevant to the task sooner.
- The authors conclude that human-written files should contain specific, non-inferable instructions (for example, non-standard conventions or non-functional requirements) and be rigorously evaluated before adoption.

**Read it as:** the file changes what agents do, but not necessarily what they get right. A repository overview is documentation for humans; an operating constraint is what changes agent behavior.

### 3. Efficiency can improve — but that is not the same as correctness

Lulla et al. (JAWs 2026) ran a paired experiment on **10 repositories and 124 merged pull requests** with Codex (GPT-5.2-Codex), with and without a root `AGENTS.md`. They filtered to repositories whose files covered conventions, architecture, and project description.

- Median wall-clock runtime: **98.57s → 70.34s (−28.64%)**.
- Median output tokens: **2,925 → 2,440 (−16.58%)**.
- Task-completion behavior: comparable in their sanity check; the study did **not** evaluate correctness or semantic equivalence against the merged PRs.
- Median total tokens were essentially unchanged (+1.29%), with a small mean decrease.

**Read it as:** a useful guide can reduce wasted motion on small, well-scoped tasks. This study is evidence for efficiency, not proof that the agent produces better code.

### 4. Correctness evidence is still mixed

Khatri (REALM 2026) ran a controlled ablation across Claude Code and Codex on **17 real tasks from 3 repositories**, producing **288 evaluated runs** with gold-test evaluation. Context-injection strategy did not measurably move correctness on either agent; the effect was bounded to within 10–15 percentage points by equivalence testing. Failure-mode triage attributed failures to implementation skill — feature design, pattern selection, exact wiring — rather than missing repository knowledge a context file could supply.

**Read it as:** do not sell or adopt an AGENTS.md as a correctness lever. Expect any gains to be selective and task-dependent, and measure them where they matter.

### 5. The quality gap is measurable

Two descriptive studies show why many files fall short of the evidence:

- In Zarzycki's census, **74.0% of directives gave no reason**, and only **10.8%** of repositories cited an incident or evidence. A third of instruction sets showed at least one of: a generator-associated signature, a tool-inserted block, shared text, or an AI-marked creation commit. (These are traces of reuse or assistance, not a classification of whole files as machine-written.) Four in five sets were edited after creation, so the artifacts are maintained, not static.
- Chatlatanagulchai et al. analyzed **2,303 context files from 1,925 repositories**. Functional content dominated — test procedures 75.9%, implementation details 70.8%, architecture 68.1% — while **security (14.8%) and performance (14.5%)** were rarely specified. The authors describe context files as evolving configuration code with few guardrails for secure or performant output.

**Read it as:** most files are not yet operating manuals. They are a mix of onboarding notes, generated text, and conventions — often without the specificity, ownership, or verification that would make them reliable infrastructure.

## What the evidence does not say

- It does **not** show that every AGENTS.md improves task success, reduces cost, or raises code quality.
- It does **not** show that LLM-generated context files are useless in every setting; it shows they underperformed in the tested settings, while developer-written files did better in comparison.
- It does **not** prove that "shorter is always better." Length was not a strong driver in Gloaguen et al.'s ablations. Budgeting the root guide is a design choice to limit always-loaded context and duplication, not a measured law.
- It does **not** establish a numerical performance claim for AGENTS.md Architect. This repository has no outcome benchmark and should not be marketed as if it does.

## What this means for an operating manual

| Evidence signal | Design choice in AGENTS.md Architect |
| --- | --- |
| Instructions are followed; repository overviews are not helpful | Standing orders, exact commands, and a read-first route instead of a repo tour. Deep detail stays behind links with one owner. |
| Auto-generated context adds cost without a measured success gain | Evidence over invention: scan the repo, verify paths and scripts, and omit or label anything unverified. |
| Developer-written files can outperform generated ones but still add cost | Start from a strong skeleton, preserve accurate existing rules, and keep the always-loaded root guide budgeted. |
| Most directives lack reasons; few files address security or performance | Name the enforcer or reviewer for each invariant; include a stop-and-ask rule; keep review-only rules in their own lane. |
| Files are edited after creation and often carry reused or generated text | Read an existing guide fully first, never overwrite silently, and validate links, paths, package scripts, pointers, and budgets. |
| Correctness gains are uncertain and task-dependent | Position the guide as operating context that removes avoidable ambiguity. Do not promise accuracy, speed, or cost improvements that have not been measured on the target repo. |

## Sources

1. Thibaud Gloaguen, Niels Mündler-Sasahara, Mark Niklas Müller, Veselin Raychev, and Martin Vechev. **Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?** arXiv:2602.11988v3, 29 Sep 2026. <https://arxiv.org/abs/2602.11988>
2. Jai Lal Lulla, Seyedmoein Mohsenimofidi, Matthias Galster, Jie M. Zhang, Sebastian Baltes, and Christoph Treude. **On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents.** JAWs 2026; arXiv:2601.20404v2, 30 Mar 2026. <https://arxiv.org/abs/2601.20404>
3. Prakhar Khatri. **Do Context Files Help Coding Agents? A Two-Agent Ablation Study on Real Repositories.** REALM 2026, pp. 57–67; arXiv:2607.27250, 28 Jul 2026. <https://arxiv.org/abs/2607.27250>
4. Pawel Zarzycki. **What Open-Source Projects Tell Their Coding Agents: A Census of AGENTS.md and CLAUDE.md.** arXiv:2610.31715v2, 26 Oct 2026. Snapshot date: 16 Oct 2026. <https://arxiv.org/abs/2610.31715>
5. Worawalan Chatlatanagulchai, Hao Li, Yutaro Kashiwa, Brittany Reid, Kundjanasith Thonglek, Pattara Leelaprute, Arnon Rungsawang, Bundit Manaskasemsak, Bram Adams, Ahmed E. Hassan, and Hajimu Iida. **Agent READMEs: An Empirical Study of Context Files for Agentic Coding.** arXiv:2511.12884v2, 9 Aug 2026. <https://arxiv.org/abs/2511.12884>

## Reproduce the exhibit

The artboard is generated from code, not drawn by hand:

```bash
node scripts/build-illustrations.mjs evidence
excalidraw check assets/evidence.excalidraw --strict
```

Outputs:

- [`assets/evidence.excalidraw`](../assets/evidence.excalidraw) — editable scene
- [`assets/evidence.svg`](../assets/evidence.svg) — README / web
- [`assets/social/evidence.png`](../assets/social/evidence.png) — 2400 × 3000 LinkedIn-ready PNG (4:5)

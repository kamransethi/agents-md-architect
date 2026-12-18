# Quality rubric

Use this rubric both to design the guide and to audit the finished file. Scores are about the guide's usefulness to a fresh coding agent in this repository, not literary quality.

## Scoring scale

| Score | Meaning |
| ---: | --- |
| 5 | Exemplary: a fresh agent can act correctly from this alone plus the links it names; claims are verified; failure modes are covered. |
| 4 | Strong: reliable and actionable; minor gaps do not change correct behavior. |
| 3 | Usable: covers the essentials, but an agent will still need to explore or ask before important work. |
| 2 | Weak: vague, incomplete, duplicated, or partly inaccurate; likely to mislead or waste effort. |
| 1 | Absent or harmful: missing, contradicted by the repo, or forces unsafe/incorrect behavior. |

Target: **≥4 on dimensions 1–11**, no dimension below 3. Dimension 12 is not a quality score you can award yourself; report what evidence exists.

## Dimensions

### 1. Accuracy and verifiability

- Every path, command, script, config name, and section pointer exists (or is clearly marked as a placeholder/unknown).
- Commands use the repo's actual package manager and working directory.
- No claims copied from convention, memory, or another repo.
- Links use relative paths and heading references, never line numbers.
- Evidence is recent enough to trust; branch/commit is known.

**1:** invented or broken references. **3:** mostly accurate with a few unverified claims. **5:** all references checked; unknowns explicitly listed.

### 2. Identity and architecture

- First paragraph says what the product/repo is, its primary runtime, and the one or two boundaries that shape most changes.
- Entry points, process/runtime boundaries, layers/import rules, and state owners are explicit where they change how code is written.
- Detail lives behind links; the root does not attempt a full architecture manual.

**1:** no identity or architecture. **3:** purpose is clear but boundaries are vague. **5:** a newcomer can place a change in the architecture immediately and knows where the detailed map lives.

### 3. Task routing and recipes

- Common task families (6–15) map to exact owner sections, skills, docs, or file sets.
- A "before you act" checklist names the few blockers that actually prevent rework.
- Agents know which recipe to open rather than reading the entire docs tree.

**1:** no routing. **3:** a few useful links. **5:** almost every likely task has an obvious, verified next stop.

### 4. Invariant enforcement and settled decisions

- Each invariant names an exact check, rule ID, script, CI job, baseline, or `Review only`.
- Enforced, not-yet-enforced, and shrink-only/baseline rules are distinguished.
- Settled decisions are listed so agents do not re-propose them, with links to their owners.
- Rules with existing debt explain how to avoid adding more.

**1:** rules are slogans with no ownership. **3:** the main rules are listed, but enforcement is unclear. **5:** an agent can tell what will fail CI, what a reviewer owns, and what is already decided.

### 5. Verification and done gate

- Setup, focused test, lint/typecheck, build, and full-gate commands are exact.
- The gate says what must be green and what evidence to report.
- Test-layer selection is clear; agents are not told to ask the user to verify something automatable.
- There is a stop rule for gates that cannot be met: name the rule, state attempts, ask; never route around it.

**1:** no verification. **3:** commands exist but the bar for done is fuzzy. **5:** "done" is unambiguous and evidence-based.

### 6. Safety, scope, and authority

- Writes, off-limits/generated paths, secrets, and destructive or external actions are explicit.
- The guide says when to ask, when to proceed on reversible choices, and whose approval is required.
- It does not instruct an agent to read credentials or exfiltrate data.
- It names the safe defaults.

**1:** unsafe or silent about scope. **3:** basic do-not-touch list. **5:** authority and boundaries are precise without being paralyzing.

### 7. Workflow and lifecycle

- Session start, branch/worktree rules, commit/PR conventions, review/merge, release, and session end are covered where they exist.
- If the repo has a scripted lifecycle, the exact commands and order are given.
- This section is omitted or linked when it is not relevant to the repo.

**1:** missing or contradictory. **3:** branch/commit basics only. **5:** the whole lifecycle is clear and scriptable.

### 8. Conciseness and token economy

- Root stays within budget; every line earns its place on every task.
- No README duplication, full inventories, long code samples, or repeated rules.
- Short paragraphs, scan-friendly lists/tables, no giant table cells.
- Volatile facts (costs, model names, prefix sizes) are absent or clearly dated and justified.

**1:** bloated and dense. **3:** moderately long but mostly useful. **5:** short without losing a required standing order; detail is routed.

### 9. Progressive disclosure and hierarchy

- Root holds only standing orders and routes; details have one owner.
- Large/multi-area repos use scoped `AGENTS.md` files with clear scope and no repetition.
- Links are specific (section, not whole doc) and section names resolve.
- Subtree guides are discoverable from the root and from the directory itself.

**1:** one undifferentiated wall or an empty pointer farm. **3:** some links, but a flat or inconsistent hierarchy. **5:** each file does one job; an agent can enter at root or an area and find exactly what applies.

### 10. Maintainability and anti-drift

- Budgets are checked; links/pointers are linted or validated.
- Counts, generated facts, and scripts point to their owning check rather than being restated.
- Rules are self-contained and link to deeper rationale instead of duplicating it.
- Updating the guide has an obvious owner and review path.

**1:** rots on contact. **3:** manual upkeep only. **5:** automated validation plus clear ownership keeps it honest.

### 11. Autonomy, reporting, and collaboration

- Agents know which choices to resolve themselves and which to escalate.
- Expected report format is clear: result first, evidence, gaps, remaining decisions.
- Where relevant: contributor rubric, PR template rules, anti-slop/human-review rules, and credit/disclosure requirements.
- User instructions vs guide precedence is explicit if the repo has a deliberate rule.

**1:** no guidance, or contradictory escalation. **3:** basic ask-when-stuck rule. **5:** autonomous on reversible work, escalates the right decisions, reports useful evidence.

### 12. Empirical validation

A guide cannot be certified "best in the world" by inspection. Report one of:

- **Present:** the repo has evals/studies measuring whether this guide or comparable instructions improve agent outcomes; cite them.
- **Partial:** related eval practice exists (for example, skill-change eval rules) but not for the guide itself.
- **Not demonstrated:** no outcome evidence found. Say this plainly.

## Mandatory root sections checklist

Use when deciding whether the root is complete:

- [ ] Title and 1–3 sentence identity/architecture
- [ ] Read-first/session-start route (if the repo has state, setup, or a start command)
- [ ] Scope/safety/off-limits or a precise link to the owner
- [ ] STOP checklist (3–7 items)
- [ ] Architecture/runtime boundaries or a precise map link
- [ ] Task routing table
- [ ] Commands/verification gate
- [ ] Invariants with owners (enforced separated from review-only)
- [ ] Settled decisions (if any)
- [ ] Done rule and blocked-gate rule

Optional: workflow/lifecycle, UI/design, token/delegation budget, release, contribution/PR policy.

## Anti-patterns to remove

- **README clone:** product marketing, feature list, or install instructions with no agent decision value.
- **Generic advice:** "write tests", "keep functions small", "follow best practices" without repo-specific rules or owners.
- **Orphan invariant:** "never do X" with no linter, test, CI job, or named reviewer.
- **Phantom command:** a plausible command that is not in the manifest/CI/docs. Delete or verify.
- **Unbounded root:** all details in one file because linking feels like extra work. Relocate.
- **Giant cells:** table rows or paragraphs hundreds of characters long; split or route.
- **Stale restatement:** hand-copied file counts, package lists, commands, model names, costs, or version numbers that a generator or manifest already owns.
- **Emphasis inflation:** bold/caps everywhere, so nothing stands out.
- **Line-number links:** `file.ts:42` pointers that break on the next edit. Use headings/symbols.
- **Secret leak:** examples containing real tokens, internal URLs, customer names, or credentials.
- **Tool lock-in:** hardcoded harness names or agent-specific commands in standing orders when the repo is harness-neutral. Put harness-specific notes in a labeled subsection.
- **Ask-first paralysis:** every reversible decision requires the user; state the autonomy rule.
- **Guide as changelog:** history, reasoning transcripts, or "we used to..." that belongs in ADRs/PRs.

## Budget audit procedure

When over budget, apply in order:

1. **Relocate:** is a paragraph actually a recipe, ADR, architecture section, or area rule with a better home? Move it and leave a one-line route.
2. **Deduplicate:** search distinctive phrases; keep one home and link the rest.
3. **Condense:** turn prose into imperative bullets or a compact table row; remove hedging, examples, and restated context.
4. **Raise the budget only with a reason:** write why the remaining content is mandatory standing orders. Update the validator flags for this repo if needed.

## Audit report template

```markdown
### AGENTS.md audit — <repo> @ <short sha>

| # | Dimension | Score | Evidence |
|---:|---|---:|---|
| 1 | Accuracy and verifiability | N/5 | ... |
| 2 | Identity and architecture | N/5 | ... |
| 3 | Task routing and recipes | N/5 | ... |
| 4 | Invariant enforcement and settled decisions | N/5 | ... |
| 5 | Verification and done gate | N/5 | ... |
| 6 | Safety, scope, and authority | N/5 | ... |
| 7 | Workflow and lifecycle | N/5 | ... |
| 8 | Conciseness and token economy | N/5 | N bytes, ~N tokens |
| 9 | Progressive disclosure and hierarchy | N/5 | ... |
| 10 | Maintainability and anti-drift | N/5 | ... |
| 11 | Autonomy, reporting, and collaboration | N/5 | ... |
| 12 | Empirical validation | Present / Partial / Not demonstrated | ... |

**Verdict:** <one paragraph: what is best-in-class, what is weak, what to fix first>
```

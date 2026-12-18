<!--
AGENTS.md template for agents-md-architect.
Replace every <...> placeholder, delete sections that do not carry real weight,
and keep the root within 12 KB (~3,000 tokens) unless the audit justifies more.
Standing orders only: detail belongs behind the links you name.
-->

# <Project> — agent guide

<One to three sentences: what this repo is, the primary runtime/product, and the boundary that shapes most changes.>

> Loads on every task, so this stays short. Detail lives in the owners linked below; open the section you need, not the whole file.

## Read first

- <Session/state file or onboarding command, e.g. `npm run session:start`; what it does and when to run it.>
- <Default branch and worktree rule, or a link to the owner.>
- <The one architecture/design/testing doc a newcomer must open before changing code.>

## Scope and safety

| Boundary | Rule |
| --- | --- |
| Writes | <Only paths the change needs; generated files go through their generator; ask before touching X.> |
| Off-limits | <Generated/build outputs, secrets, credentials, destructive operations, external actions.> |
| Ask first | <Irreversible actions, new dependencies, schema/storage changes, protected paths.> |
| Autonomy | <Resolve reversible choices yourself; ask only when the decision changes scope, safety, or a settled decision.> |

## STOP — before you write code or answer

1. <Inspect the relevant architecture/impact map or symbol, or state the fallback search command.>
2. <Check what already exists: reuse owner/helper/recipe; read the source before claiming absence.>
3. <Open the matching recipe/skill for this task; if none fits, say what you tried and ask or choose the closest owner.>
4. <Test first / identify the test layer and the contract that proves the change.>
5. <Check the invariants and settled decisions below.>

## Architecture at a glance

<Short prose or a few bullets: processes/runtimes, entry points, layers/import boundaries, state owners, generated files. Link the full map by section.>

- `<path>` — <responsibility/ownership>.
- `<path>` — <responsibility/ownership>.

`<ARCHITECTURE.md § Section>` has the detailed map; `<module map section>` lists module owners.

## Task routing

| Task | Go to |
| --- | --- |
| <Add/change a command/endpoint/tool> | `<RECIPES.md § Exact heading>` |
| <Change persisted state/schema> | `<DOC.md § Exact heading>` |
| <Change UI / shared components> | `<DESIGN.md § Section>` · `<skill path>` |
| <Add a dependency / change build or config> | `<DOC.md § Exact heading>` |
| <Fix a bug in a special area> | `<AREA/AGENTS.md>` |
| <Docs / generated references / release> | `<DOC.md § Exact heading>` |

## Commands

| Purpose | Command |
| --- | --- |
| Install | `<exact command>` |
| Focused test | `<exact command>` |
| Lint / typecheck | `<exact command>` |
| Build | `<exact command>` |
| Full gate before done | `<exact command>` |

<Notes that change behavior: required cwd, environment variable, platform caveat, check that must not run locally.>

## Invariants

**Enforced** — <the check fails when this is violated; list name/ID and run it here.>

| Invariant | Checked by |
| --- | --- |
| <Rule with a precise owner/check> | `<lint rule / script / CI job>` |
| <Rule with a precise owner/check> | `<lint rule / script / CI job>` |

**Review only / not yet enforced** — don't add more violations; fix what you touch.

- <Rule> — <reviewer/owner>.
- <Rule> — <reviewer/owner>.

**settled decisions — don't re-propose**

| Decision | Where |
| --- | --- |
| <Decision an agent might otherwise revisit> | `<DOC.md § Heading>` |

## Workflow and done gate

- <Branch/worktree/commit/PR/release rules that differ from conventional defaults, or a link.>
- <Session end/handoff rule.>

Before saying it is done:

1. `<full gate command>` is green; <what it covers and what it does not>.
2. <Targeted checks for the layer you changed> are green.
3. A test at the right layer proves the change; nothing is left for the user to verify manually.
4. No forbidden suppressions/workarounds (`<list>`) in the diff.
5. <Required records: ADR, spec status, changelog, docs update.>

**If a gate cannot be met:** don't route around it. Stop, name the rule, say what you tried, and ask.

## Further reading

- `<ARCHITECTURE.md>` — runtime and module map.
- `<DESIGN.md>` / `<TESTING.md>` / `<WORKFLOW.md>` — owners for UI, tests, and process.
- `<RECIPES.md>` — task procedures.

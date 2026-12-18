<!--
Scoped AGENTS.md template. Use only when an area has rules that do not belong
in every session's root context. Target <=6 KB; hard warning at 8 KB.
Do not repeat root rules; link them.
-->

# <Area> — agent rules

**Scope:** applies to `<path/to/area/**>`; the root [`AGENTS.md`](../../AGENTS.md) still applies everywhere.

## Local map

- Entry points: `<path>` — <responsibility>.
- State/ownership: <who owns what; the local boundary that differs from the rest of the repo.>
- Local docs: `<path>` · `<path>`.

## Rules specific to this area

- <Rule that is true here and not already in root/rules; name the check or reviewer.>
- <Known trap and the correct path around it.>

## Local checks

| Purpose | Command |
| --- | --- |
| Focused test | `<exact command from this area>` |
| Lint / typecheck / build | `<exact command from this area>` |

**Enforced by:** `<local lint rule / script / CI job>`. **Review only:** <if any>.

## Go deeper

- `<LOCAL_DOC.md § Heading>` — <why to open it>.

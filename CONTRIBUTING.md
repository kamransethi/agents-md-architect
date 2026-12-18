# Contributing to AGENTS.md Architect

Thanks for helping make coding agents better on their first try. Bug reports, sharper wording, new host notes, and small focused pull requests are all welcome.

## Ground rules

- **Evidence over invention.** Every command, path, link, and claim in the skill, docs, and tests must work or be clearly labeled unknown.
- **One owner per rule.** Change the owning file and link to it from everywhere else instead of copying the same paragraph.
- **Host-neutral first.** The workflow and scripts should work for any coding agent. Host-specific install notes belong in `INSTALL.md`.
- **Zero runtime dependencies.** `scripts/scan-repo.mjs`, `scripts/validate-agents.mjs`, and the installed skill use Node built-ins only. No build step, no network calls, no telemetry.
- **No invented numbers.** Do not add benchmarks, star counts, adoption claims, or "works with X" lists you have not verified. If you measured something, include the method and raw data link.

## Set up

Requirements: Node.js 18 or newer and git. There is nothing to install.

```bash
git clone https://github.com/kamransethi/agents-md-architect.git
cd agents-md-architect
npm run check
```

`npm run check` runs every test, validates the repo's `AGENTS.md` files, and validates the worked example against its own package scripts. Tests create fixtures under the OS temp directory and clean them up.

Useful commands while developing:

| Command | What it does |
| --- | --- |
| `npm test` | Runs `tests/*.test.mjs` with the built-in Node test runner |
| `npm run validate` | Validates every `AGENTS.md` in the repo with 6 KB warn / 8 KB max budgets |
| `npm run test:examples` | Validates `examples/acme-api/AGENTS.md` against the example's package scripts |
| `npm run scan` | Prints a read-only inventory of this repository |
| `npm run illustrations` | Rebuilds every artboard and social PNG (needs Excalidraw CLI v1.4+ and a browser) |

Before opening a pull request, read this repo's own [`AGENTS.md`](AGENTS.md). It is short and tells you where each kind of change belongs.

## Common changes

### Skill behavior or wording

Edit `SKILL.md` when the workflow, budgets, non-negotiables, or report format changes. Update the matching owner in `references/scan-playbook.md` or `references/quality-rubric.md`, and keep the guide templates in `assets/` consistent. The skill is loaded into every session that uses it, so prefer deleting a sentence over adding one.

### Scanner or validator

Add a failing test in `tests/scan-repo.test.mjs` or `tests/validate-agents.test.mjs` first, then change `scripts/scan-repo.mjs` or `scripts/validate-agents.mjs`.

- Keep both tools read-only and free of network calls.
- Never read credential-like files (`.env*`, `CREDENTIALS*`, keys, tokens). The existing tests assert this, and a leak is a security issue.
- Keep `--help` text, the README, and `INSTALL.md` in sync when you add or rename a flag.
- If you change a check, make sure a passing fixture actually exercises it and a failing fixture reports the right rule.

### Installer

`scripts/install.mjs` owns the list of runtime files in `SKILL_FILES`. If you add a reference, template, or script the skill needs at runtime, update `SKILL_FILES`, `tests/install.test.mjs`, and the file list in `INSTALL.md` together. Keep the refusal to overwrite without `--force`, the `--dry-run` behavior, and `--target` path semantics intact.

### Worked example

`examples/acme-api/` is a small working Node service, not a mockup. Keep its `npm run check` green, keep `examples/acme-api/AGENTS.md` under the 6 KB warning budget, and refresh any recorded byte counts, validator output, or test counts in `examples/README.md` in the same pull request.

### Illustrations and README

Do not edit the exported `.excalidraw`, `.svg`, or PNG files by hand. Edit `scripts/build-illustrations.mjs`, run `npm run illustrations`, and check each changed scene:

```bash
excalidraw check assets/<name>.excalidraw --strict
```

The CLI is optional for contributors. If you cannot run it, say so in the pull request and ask a maintainer to regenerate; do not commit hand-edited images. If the README copy changes, update image alt text and `docs/launch-kit.md` so the launch assets still match.

### Install docs and launch material

`INSTALL.md`, `docs/launch-kit.md`, and the README should only describe flags, scripts, and paths that exist. If you change an install target or add a host note, say which agent and version you verified it with. Launch copy must stay honest: no benchmark or adoption claims without public method and data.

## Pull requests

- Branch from `main` and keep the pull request focused on one change.
- Use a clear title that says what changed, for example `fix: reject anchors with decoded spaces` or `docs: add Cursor install note`.
- Fill in the pull request template: what changed, why, how you verified it, and anything you could not verify.
- Add or update tests for behavior changes. Docs-only changes should still pass `npm run check`.
- For visual changes, include the regenerated image in the pull request description.
- You are responsible for the code and claims you submit, including anything drafted with an assistant. Run the checks yourself and report real output.

A maintainer reviews for evidence, scope, and clarity. Review-only rules in `AGENTS.md` are owned by the reviewer; if a rule should become enforced, add the check and the test in the same pull request.

## Releases

Maintainers update `version` in `package.json` and the `CHANGELOG.md` entry together, then tag the release:

```bash
git tag -a v1.0.0 -m "AGENTS.md Architect 1.0.0"
git push origin v1.0.0
```

The GitHub Release body comes from the matching `CHANGELOG.md` section. There is no npm publish step; the package is `private: true` and distribution is GitHub plus the skills CLI.

## Code of conduct

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report unacceptable behavior privately to the maintainer through GitHub.

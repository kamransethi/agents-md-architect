# Changelog

All notable changes to AGENTS.md Architect are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- AGENTS.md guide (`docs/agents-md-guide.md`) and operating-manual exhibit (`assets/operating-manual.svg`, `assets/social/operating-manual.png`) covering why AGENTS.md matters, the eight sections of an excellent guide, and the four-part standard behind it, plus a LinkedIn post in `docs/launch-kit.md`.

### Changed

- Restyled all five Excalidraw artboards with Nunito typography and a McKinsey-inspired blue and gray palette; regenerated the SVGs, LinkedIn PNGs, and GitHub social preview.

## [1.0.0] - 2026-12-18

First public release.

### Added

- Portable agent skill (`SKILL.md`) that deep-scans a repository, designs the guide, writes and preserves `AGENTS.md` (root plus optional scoped guides), validates the result, and reports a 12-dimension audit.
- Read-only repository scanner (`scripts/scan-repo.mjs`) with Markdown and JSON output, `.gitignore` awareness, generated/vendor directory skipping, and credential-like path exclusion.
- Read-only guide validator (`scripts/validate-agents.mjs`) covering size/token budgets, relative links, heading anchors, `FILE.md § Heading` pointers, backticked repository paths, package-script commands (resolved from each guide's nearest `package.json`), placeholders, duplicate lines, code fences, and H1 structure.
- Manual installer (`scripts/install.mjs`) for Claude Code, OpenCode, shared `.agents/skills`, project-local installs, explicit targets, dry runs, and safe `--force` replacement.
- Worked example (`examples/acme-api/`) with a generic before guide, a validated after guide, real package scripts, boundary lint, tests, and a case study.
- Guide templates (`assets/AGENTS.template.md`, `assets/scoped-AGENTS.template.md`), the scan playbook, and the quality rubric.
- README illustrations generated with the Excalidraw CLI: hero, workflow, anatomy, and before/after artboards, plus a GitHub social preview and LinkedIn-ready PNGs.
- Test suite using the built-in `node:test` runner for the scanner, validator, installer, and worked example.
- CI workflow running the done gate on Node 18, 20, and 22.
- Contributor docs, launch kit, issue templates, pull request template, security policy, and code of conduct.

### Notes

- No benchmark or adoption claims are included. The README will only link outcome data when its method and raw data are public.
- The package is `private: true`; distribution is through GitHub and the skills CLI, not npm publishing.

[1.0.0]: https://github.com/kamransethi/agents-md-architect/releases/tag/v1.0.0

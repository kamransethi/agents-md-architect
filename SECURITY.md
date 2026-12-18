# Security Policy

## Supported versions

Only the latest release on `main` receives security fixes.

| Version | Supported |
| --- | --- |
| 1.x | Yes |
| < 1.0 | No |

## What is in scope

AGENTS.md Architect is local Markdown and three dependency-free Node scripts:

- `scripts/scan-repo.mjs` inventories a repository and may write JSON/Markdown only to explicit `--out` and `--md` paths.
- `scripts/validate-agents.mjs` validates `AGENTS.md` files and never writes to the target repository.
- `scripts/install.mjs` copies a fixed list of runtime files into a chosen skills directory.

Security issues worth reporting privately include:

- A path that causes the scanner or validator to read or expose credential-like files (`.env*`, `CREDENTIALS*`, `*.pem`, `*.key`, `secrets.*`, and similar).
- A way to make the installer copy files outside the intended skill folder, overwrite without `--force`, or delete something other than the target `agents-md-architect` folder.
- Command or script injection caused by repository content that the scripts process (for example, a malicious `package.json` or `AGENTS.md`).
- A broken link or prompt-injection path in the skill itself that could mislead an agent into unsafe actions.
- Accidental network access, telemetry, or data exfiltration in the bundled scripts.

## What is out of scope

- Vulnerabilities in the coding agent, skills CLI, Excalidraw CLI, or other third-party tools you use with this skill. Report those to their maintainers.
- Issues that require an attacker to already control your local filesystem, shell, or the target repository beyond content the scripts are designed to read.
- The skill producing incorrect advice for a repository. Report those as normal bugs; they are still welcome.
- General prompt-injection behavior of the underlying model when it is not caused by this skill's instructions or scripts.

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Use GitHub's private vulnerability reporting: go to the repository's **Security** tab and select **Report a vulnerability**. If that option is unavailable, contact the maintainer [@kamransethi](https://github.com/kamransethi) privately through GitHub and ask for a secure channel before sharing details.

Include:

- A short description of the issue and its impact.
- A minimal reproduction: the files or command needed, and the observed output.
- The version or commit you tested.
- Any suggested fix or mitigation, if you have one.

Please do not include real secrets, tokens, private repository contents, or personal data in the report. Use dummy values in your reproduction.

## What to expect

- Initial acknowledgement within a few days.
- A private assessment and, if confirmed, a fix on a private branch or a coordinated public fix when appropriate.
- Credit in the release notes if you would like it.

## Safe defaults for users

- Review the diff of any generated `AGENTS.md` before committing it. The skill is built to preserve existing rules and stop on conflicts, but you own what lands in your repository.
- Run `node scripts/install.mjs --dry-run` before installing if you want to see exactly which files will be copied.
- The scanner and validator never need network access. If you see network activity from a fork, treat it as a security issue.
- Only install the skill from `kamransethi/agents-md-architect` on GitHub or through `npx skills add kamransethi/agents-md-architect`.

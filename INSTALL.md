# Install AGENTS.md Architect

AGENTS.md Architect is a standard Agent Skills folder: `SKILL.md` at the root, with references, templates, and two Node scripts beside it. If your agent can load skills, it can load this one.

## Requirements

- An agent host that supports Agent Skills (Claude Code, Codex, Cursor, OpenCode, Gemini CLI, GitHub Copilot, and many more), or any agent you can point at `SKILL.md`.
- **Node.js 18 or newer** to run the bundled `scan-repo.mjs` and `validate-agents.mjs` scripts. They have zero dependencies; there is no `npm install` step.
- `git` is optional. The scanner uses it when present and falls back to a filesystem walk when it is not.

The [skills CLI](https://skills.sh) path needs **Node.js 22.20 or newer**. The manual installer and the bundled scripts work on Node 18+.

## Fastest: the skills CLI

```bash
npx skills add kamransethi/agents-md-architect
```

Pick your agent when prompted. Useful flags from the skills CLI:

```bash
# Install for one agent, globally instead of in the current project
npx skills add kamransethi/agents-md-architect --skill agents-md-architect -a claude-code -g

# Update, check, or remove later
npx skills update
npx skills check
npx skills remove agents-md-architect
```

Run `npx skills add --help` for the full flag list and supported agent IDs. The skills CLI copies the folder into that agent's skills directory and records it in its lockfile.

## Manual install

```bash
git clone https://github.com/kamransethi/agents-md-architect.git
cd agents-md-architect
node scripts/install.mjs --claude
```

The installer copies only the runtime files — `SKILL.md`, both references, both guide templates, and the scanner and validator — into `agents-md-architect/` under the chosen skills directory. It leaves README, tests, and illustrations behind.

| Command | Installs to |
| --- | --- |
| `node scripts/install.mjs --claude` | `~/.claude/skills/agents-md-architect` |
| `node scripts/install.mjs --opencode` | `~/.config/opencode/skills/agents-md-architect` |
| `node scripts/install.mjs --agents` | `~/.agents/skills/agents-md-architect` |
| `node scripts/install.mjs --claude --project` | `<repo>/.claude/skills/agents-md-architect` |
| `node scripts/install.mjs --opencode --project` | `<repo>/.opencode/skills/agents-md-architect` |
| `node scripts/install.mjs --agents --project` | `<repo>/.agents/skills/agents-md-architect` |
| `node scripts/install.mjs --target <skills-dir>` | `<skills-dir>/agents-md-architect` |

- `--project` uses the current working directory as the repo instead of your home directory.
- `--target` cannot be combined with `--project` or a host flag. It always appends `agents-md-architect`.
- `--dry-run` prints what would be copied without writing.
- `--force` replaces an existing `agents-md-architect` folder. Without it, the installer refuses to overwrite anything.
- Running with no flags starts an interactive prompt for the host and scope.

### Copy by hand

Copy these paths into `<your-skills-dir>/agents-md-architect/`, keeping the structure:

```text
SKILL.md
references/quality-rubric.md
references/scan-playbook.md
assets/AGENTS.template.md
assets/scoped-AGENTS.template.md
scripts/scan-repo.mjs
scripts/validate-agents.mjs
```

Copying the whole repository works too; the root `SKILL.md` is the skill entry point and the extra files are ignored by the host. A lean copy just keeps the skill context and disk footprint smaller.

## Host notes

### Claude Code

Personal skills live in `~/.claude/skills/<skill-name>/SKILL.md`; project skills live in `.claude/skills/<skill-name>/SKILL.md`. Use `--claude` or `--claude --project`. Skills placed in a repository are shared with anyone who checks it out; a personal install covers all your projects on that machine.

### OpenCode

Global skills live in `~/.config/opencode/skills/<skill-name>/SKILL.md`; project skills live in `.opencode/skills/<skill-name>/SKILL.md`. Use `--opencode` or `--opencode --project`. OpenCode also reads the shared `.claude/skills` and `.agents/skills` locations.

### Codex, Cursor, Gemini CLI, GitHub Copilot, and other Agent Skills hosts

The simplest path is `npx skills add kamransethi/agents-md-architect`, which knows each agent's skills directory. To install manually into the shared project directory those hosts read, run this from your repository:

```bash
node /path/to/agents-md-architect/scripts/install.mjs --agents --project
```

That creates `.agents/skills/agents-md-architect/` in the current repository. Commit it if the whole team should get the skill.

### Any other host or directory

Pass the skills directory explicitly:

```bash
node scripts/install.mjs --target /path/to/your/skills
```

The skill ends up at `/path/to/your/skills/agents-md-architect/`. If your agent has no skill mechanism at all, point it at [`SKILL.md`](SKILL.md) and ask it to follow the workflow in order. It will work, but you lose automatic skill discovery.

## Verify the install

1. Start a new agent session (some hosts only scan skill directories at startup; reload first if your host supports it).
2. Make sure the installed directory contains `SKILL.md` at its root, with `name: agents-md-architect` in the first lines.
3. Ask the agent to create or audit an `AGENTS.md` in a test repository. If the skill does not trigger automatically, mention `agents-md-architect` or its path explicitly.

You can also run the installed scripts directly:

```bash
node <skills-dir>/agents-md-architect/scripts/scan-repo.mjs --help
node <skills-dir>/agents-md-architect/scripts/validate-agents.mjs --help
```

## Update

- **Skills CLI:** `npx skills update`, then `npx skills check`.
- **Manual clone:** `git pull` inside your checkout, then re-run the same installer command with `--force`.
- **Skills CLI to manual (or back):** remove the old copy first so only one `agents-md-architect` is loaded.

The installer only replaces the `agents-md-architect` folder it manages. It does not touch other skills.

## Uninstall

- **Skills CLI:** `npx skills remove agents-md-architect`.
- **Manual install:** delete the `agents-md-architect` folder from the skills directory you installed it into (or run `npx skills remove agents-md-architect` if the CLI installed it).

## Troubleshooting

**The skill does not appear.** Confirm the file is at `<skills-dir>/agents-md-architect/SKILL.md` (not inside an extra nested folder), that the frontmatter starts on line 1, and that your agent supports Agent Skills. Reload or start a new session.

**`npx skills` fails on my Node version.** The skills CLI needs Node 22.20+. Either upgrade Node or use the manual installer, which works on Node 18+.

**`already exists` from the installer.** Another copy is already at that path. Re-run with `--force` if you want to replace it, or remove it yourself.

**The agent cannot run the scripts.** Node 18+ must be installed and the agent must be allowed to execute commands. Without that, the agent can still follow the skill manually, but it cannot run the scanner or validator and should say so in its report.

**The scanner reports no git state.** The target is not a git repository (or `git` is unavailable). The filesystem walk still inventories the repo; branch, HEAD, and recent commits are simply absent.

#!/usr/bin/env node
// Install the skill into a skills directory. No dependencies. Node.js 18+.

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL_NAME = 'agents-md-architect';
const SKILL_FILES = [
  'SKILL.md',
  'references/quality-rubric.md',
  'references/scan-playbook.md',
  'assets/AGENTS.template.md',
  'assets/scoped-AGENTS.template.md',
  'scripts/scan-repo.mjs',
  'scripts/validate-agents.mjs',
];

const HOSTS = {
  claude: { project: ['.claude', 'skills'], global: ['.claude', 'skills'] },
  opencode: { project: ['.opencode', 'skills'], global: ['.config', 'opencode', 'skills'] },
  agents: { project: ['.agents', 'skills'], global: ['.agents', 'skills'] },
};

function usage() {
  return `Usage: node scripts/install.mjs [options]

Copy the skill files into a skills directory, without README, tests, or
illustrations.

Options:
  --claude            Install for Claude Code
  --opencode          Install for OpenCode
  --agents            Install for Codex, Cursor, Gemini, Copilot, and other
                      agents that read the shared Agent Skills directory
  --target <dir>      Install under <dir>/${SKILL_NAME} (an explicit skills directory)
  --project           Use the current project instead of your home directory
  --force             Replace an existing ${SKILL_NAME} install
  --dry-run           Print what would be copied without writing anything
  -h, --help          Show this help

Without --claude, --opencode, --agents, or --target, the installer is interactive.
Global defaults:
  Claude Code   ~/.claude/skills
  OpenCode      ~/.config/opencode/skills
  Shared agents ~/.agents/skills

Examples:
  node scripts/install.mjs --claude
  node scripts/install.mjs --opencode --project
  node scripts/install.mjs --agents --project --force
  node scripts/install.mjs --target ./team-skills
`;
}

function parseArgs(argv) {
  const args = {
    claude: false,
    opencode: false,
    agents: false,
    target: null,
    project: false,
    force: false,
    dryRun: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--claude') args.claude = true;
    else if (a === '--opencode') args.opencode = true;
    else if (a === '--agents') args.agents = true;
    else if (a === '--project') args.project = true;
    else if (a === '--force') args.force = true;
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--help' || a === '-h') args.help = true;
    else if (a === '--target') {
      const v = argv[++i];
      if (!v) throw new Error('Missing value for --target');
      args.target = v;
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return args;
}

async function prompt(question) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('No interactive terminal. Pass --claude, --opencode, --agents, or --target <dir>.');
  }
  const readline = await import('node:readline/promises');
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

async function chooseInteractive(args) {
  const hostChoice = await prompt('Install for [1] Claude Code, [2] OpenCode, [3] shared agents, [4] custom directory: ');
  const host = { 1: 'claude', 2: 'opencode', 3: 'agents', 4: 'target' }[hostChoice];
  if (!host) throw new Error(`Unknown choice: ${hostChoice || '(empty)'}`);
  if (host === 'target') {
    const dir = await prompt('Skills directory: ');
    if (!dir) throw new Error('No directory given.');
    args.target = dir;
    return args;
  }
  args[host] = true;
  const scope = await prompt('Install [g] globally for your user or [p] in this project? [g]: ');
  args.project = ['p', 'project', 'local'].includes(scope.toLowerCase());
  return args;
}

function resolveSkillDir(args, cwd) {
  const chosen = [args.claude && 'claude', args.opencode && 'opencode', args.agents && 'agents', args.target && 'target'].filter(Boolean);
  if (chosen.length === 0) return null;
  if (chosen.length > 1) throw new Error('Choose only one of --claude, --opencode, --agents, or --target.');
  if (args.target) {
    if (args.project) throw new Error('--project cannot be combined with --target.');
    return path.resolve(cwd, args.target, SKILL_NAME);
  }
  const host = HOSTS[chosen[0]];
  const parts = args.project ? host.project : host.global;
  const base = args.project ? cwd : os.homedir();
  return path.join(base, ...parts, SKILL_NAME);
}

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(usage());
    return;
  }

  let skillDir = resolveSkillDir(args, process.cwd());
  if (!skillDir) {
    if (!process.stdin.isTTY || !process.stdout.isTTY) {
      throw new Error('No install target. Pass --claude, --opencode, --agents, or --target <dir>. See --help.');
    }
    skillDir = resolveSkillDir(await chooseInteractive(args), process.cwd());
  }

  const sourceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  for (const rel of SKILL_FILES) {
    if (!(await exists(path.join(sourceRoot, ...rel.split('/'))))) {
      throw new Error(`Source checkout is missing ${rel}. Run this script from a full checkout of ${SKILL_NAME}.`);
    }
  }

  if (args.dryRun) {
    console.log(`Would install ${SKILL_NAME} to ${skillDir}`);
    for (const rel of SKILL_FILES) console.log(`  ${rel}`);
    return;
  }

  if (await exists(skillDir)) {
    if (!args.force) {
      throw new Error(`${skillDir} already exists. Re-run with --force to replace it, or remove it first.`);
    }
    await fs.rm(skillDir, { recursive: true, force: true });
  }

  for (const rel of SKILL_FILES) {
    const from = path.join(sourceRoot, ...rel.split('/'));
    const to = path.join(skillDir, ...rel.split('/'));
    await fs.mkdir(path.dirname(to), { recursive: true });
    await fs.copyFile(from, to);
  }

  console.log(`Installed ${SKILL_NAME} to ${skillDir}`);
  console.log(`Copied ${SKILL_FILES.length} files. Start a new agent session and ask it to create or audit an AGENTS.md.`);
}

main().catch((err) => {
  process.stderr.write(`install: ${err.message || err}\n`);
  process.exit(1);
});

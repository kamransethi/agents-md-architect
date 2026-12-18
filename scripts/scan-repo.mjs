#!/usr/bin/env node
// Read-only repository inventory for agents-md-architect.
// No dependencies. Never writes inside the target repo unless --out/--md point there.

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const VERSION = '1.0.0';

const IGNORE_DIRS = new Set([
  '.git', '.hg', '.svn', 'node_modules', 'dist', 'out', 'build', 'coverage',
  '.next', '.nuxt', '.svelte-kit', '.turbo', '.cache', '.parcel-cache',
  '.venv', 'venv', 'env', '__pycache__', '.tox', '.mypy_cache', '.pytest_cache',
  '.ruff_cache', '.gradle', '.idea', '.vscode-test', '.yarn', '.pnpm-store',
  'pods', 'deriveddata', 'vendor', 'third_party', 'third-party', 'bower_components',
  'jspm_packages', 'tmp', 'target', 'obj', 'site-packages',
]);

const MAX_LIST = 30;

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function parseArgs(argv) {
  const args = {
    root: process.cwd(),
    out: null,
    md: null,
    json: false,
    maxFiles: 30000,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') args.help = true;
    else if (a === '--json') args.json = true;
    else if (a === '--root' || a === '--out' || a === '--md' || a === '--max-files') {
      const v = argv[++i];
      if (v == null) throw new Error(`Missing value for ${a}`);
      if (a === '--root') args.root = v;
      else if (a === '--out') args.out = v;
      else if (a === '--md') args.md = v;
      else args.maxFiles = Number(v) || 30000;
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return args;
}

function usage() {
  return `Usage: node scripts/scan-repo.mjs [options]

Read-only repository inventory for AGENTS.md authoring.

Options:
  --root <dir>       Repository to scan (default: current directory)
  --out <file>       Write the full JSON report to this file
  --md <file>        Write a Markdown summary to this file
  --json             Print JSON instead of Markdown when no --out/--md is given
  --max-files <n>    File listing cap (default: 30000)
  -h, --help         Show this help

Credential-like paths (.env*, CREDENTIALS*, *.pem, *.key, ...) are never read
and are excluded from the inventory. Generated/vendor directories are skipped.
`;
}

async function runGit(cwd, gitArgs, maxBuffer = 64 * 1024 * 1024) {
  try {
    const { stdout } = await execFileAsync('git', ['-C', cwd, ...gitArgs], {
      maxBuffer,
      windowsHide: true,
      encoding: 'utf8',
    });
    return stdout;
  } catch {
    return null;
  }
}

function isSecretPath(rel) {
  const parts = rel.toLowerCase().split('/');
  return parts.some((part) => {
    if (part === '.env' || part.startsWith('.env.')) return true;
    if (part === 'credentials' || part.startsWith('credentials.')) return true;
    if (part === 'secrets' || part === 'secrets.json' || part === 'secrets.yaml' || part === 'secrets.yml') return true;
    if (/\.(pem|key|p12|pfx|jks|keystore)$/.test(part)) return true;
    if (part === 'id_rsa' || part === 'id_ed25519' || part === '.npmrc' || part === '.pypirc') return true;
    return false;
  });
}

function isIgnoredRel(rel) {
  const dirs = rel.split('/').slice(0, -1);
  return dirs.some((seg) => IGNORE_DIRS.has(seg.toLowerCase()));
}

async function walkFiles(root, maxFiles) {
  const files = [];
  let secretSkipped = 0;
  const stack = [''];
  while (stack.length > 0 && files.length < maxFiles) {
    const relDir = stack.pop();
    let entries;
    try {
      entries = await fs.readdir(path.join(root, ...relDir.split('/')), { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (IGNORE_DIRS.has(entry.name.toLowerCase())) continue;
        if (isSecretPath(rel)) continue;
        stack.push(rel);
      } else if (entry.isFile()) {
        if (isSecretPath(rel)) {
          secretSkipped++;
          continue;
        }
        files.push(rel);
        if (files.length >= maxFiles) break;
      }
    }
  }
  return { files, secretSkipped, truncated: files.length >= maxFiles };
}

async function listFiles(root, maxFiles) {
  const gitTop = await runGit(root, ['rev-parse', '--show-toplevel']);
  const inside = await runGit(root, ['rev-parse', '--is-inside-work-tree']);
  if (gitTop && inside && inside.trim() === 'true') {
    const out = await runGit(path.resolve(gitTop.trim()), [
      'ls-files', '-z', '--full-name', '--cached', '--others', '--exclude-standard',
    ]);
    if (out != null) {
      const raw = out.split('\0').filter(Boolean).map(toPosix);
      let secretSkipped = 0;
      const filtered = [];
      for (const rel of raw) {
        if (isIgnoredRel(rel)) continue;
        if (isSecretPath(rel)) {
          secretSkipped++;
          continue;
        }
        filtered.push(rel);
      }
      const truncated = filtered.length > maxFiles;
      return {
        root: path.resolve(gitTop.trim()),
        files: truncated ? filtered.slice(0, maxFiles) : filtered,
        secretSkipped,
        truncated,
        fromGit: true,
      };
    }
  }
  const walked = await walkFiles(root, maxFiles);
  return { ...walked, root, fromGit: false };
}

async function readText(root, rel, maxBytes = 300000) {
  if (isSecretPath(rel)) return null;
  const abs = path.join(root, ...rel.split('/'));
  try {
    const st = await fs.stat(abs);
    if (!st.isFile() || st.size > maxBytes) return null;
    return await fs.readFile(abs, 'utf8');
  } catch {
    return null;
  }
}

function analyzeText(text) {
  const lines = text.split(/\r?\n/);
  const nonEmpty = lines.filter((l) => l.trim());
  const words = (text.match(/[A-Za-z0-9][A-Za-z0-9'_’-]*/g) || []).length;
  return {
    bytes: Buffer.byteLength(text, 'utf8'),
    lines: lines.length,
    nonEmptyLines: nonEmpty.length,
    words,
    estTokens: Math.ceil(text.length / 4),
  };
}

function extractHeadings(text, max = 40) {
  const out = [];
  let inFence = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (m) {
      out.push(`${'#'.repeat(m[1].length)} ${m[2].trim()}`);
      if (out.length >= max) break;
    }
  }
  return out;
}

async function safeJson(root, rel, maxBytes = 2000000) {
  const text = await readText(root, rel, maxBytes);
  if (text == null) return null;
  try {
    return { value: JSON.parse(text), text };
  } catch (err) {
    return { error: String(err.message || err) };
  }
}

function uniq(arr) {
  return [...new Set(arr)];
}

function parseMakeTargets(text) {
  const targets = [];
  for (const raw of text.split(/\r?\n/)) {
    const m = /^([A-Za-z0-9_][A-Za-z0-9_.-]*)(?:\s+[^:=]*)?:(?!=)/.exec(raw);
    if (m && !m[1].startsWith('.')) targets.push(m[1]);
    if (targets.length >= 80) break;
  }
  return uniq(targets);
}

function parseJustTargets(text) {
  const targets = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || /^\s/.test(line) || line.trim().startsWith('#')) continue;
    const m = /^([A-Za-z_][A-Za-z0-9_-]*)(?:\s+[^:]*)?:\s*(?:#.*)?$/.exec(line);
    if (m && m[1] !== 'set' && m[1] !== 'alias') targets.push(m[1]);
    if (targets.length >= 80) break;
  }
  return uniq(targets);
}

function parseWorkflow(text) {
  const name = /^name:\s*(.+?)\s*$/m.exec(text)?.[1]?.replace(/^['"]|['"]$/g, '') ?? null;
  const jobs = [];
  let inJobs = false;
  let jobIndent = null;
  for (const line of text.split(/\r?\n/)) {
    if (/^jobs:\s*$/.test(line)) {
      inJobs = true;
      jobIndent = null;
      continue;
    }
    if (!inJobs) continue;
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    if (/^\S/.test(line)) break;
    const indent = /^(\s+)/.exec(line)?.[1].length ?? 0;
    const m = /^(\s+)([A-Za-z0-9_.-]+):\s*(?:#.*)?$/.exec(line);
    if (m) {
      if (jobIndent == null) jobIndent = m[1].length;
      if (m[1].length === jobIndent) jobs.push(m[2]);
    }
  }
  const runsOn = uniq([...text.matchAll(/^\s+runs-on:\s*(.+?)\s*$/gm)].map((m) => m[1].replace(/^['"]|['"]$/g, '')));
  const runSamples = uniq(
    [...text.matchAll(/^\s+(?:-\s+)?run:\s*(.+?)\s*$/gm)]
      .map((m) => m[1].replace(/^['"]|['"]$/g, ''))
      .filter((s) => s && s !== '|' && s !== '>-' && s !== '|-' && s !== '>')
  );
  return { name, jobs: uniq(jobs), runsOn: runsOn.slice(0, 20), runSamples: runSamples.slice(0, 40) };
}

function markdownCode(s) {
  return `\`${String(s).replaceAll('`', "'")}\``;
}

function renderMarkdown(r) {
  const out = [];
  out.push(`# Repository scan: ${r.repo.name}`, '');
  out.push(`- Root: ${markdownCode(r.repo.root)}`);
  out.push(`- Scanned: ${r.scannedAt} · scanner ${r.scannerVersion} · source: ${r.repo.fromGit ? 'git ls-files' : 'filesystem walk'}`);
  out.push(`- Files inventoried: ${r.files.total}${r.files.truncated ? ` (truncated at ${r.files.cap})` : ''}`);
  out.push(`- Skipped: ${r.files.secretSkipped} credential-like path(s); generated/vendor directories ignored`, '');
  if (r.repo.git) {
    out.push('## Git', '');
    out.push(`- Branch: ${markdownCode(r.repo.git.branch || 'unknown')} · HEAD: ${markdownCode(r.repo.git.head || 'unknown')} · dirty entries: ${r.repo.git.dirtyEntries}`);
    if (r.repo.git.recentCommits.length) {
      out.push('- Recent commits:');
      for (const c of r.repo.git.recentCommits) out.push(`  - ${markdownCode(c.hash)} ${c.date} — ${c.subject}`);
    }
    out.push('');
  }
  out.push('## Top-level shape', '');
  if (r.structure.topLevelDirs.length) {
    out.push('| Directory | Files |', '| --- | ---: |');
    for (const d of r.structure.topLevelDirs) out.push(`| ${markdownCode(d.path + '/')} | ${d.files} |`);
    out.push('');
  }
  if (r.structure.rootFiles.length) {
    out.push(`Root files: ${r.structure.rootFiles.slice(0, 40).map(markdownCode).join(', ')}${r.structure.rootFiles.length > 40 ? ` … +${r.structure.rootFiles.length - 40} more` : ''}`, '');
  }
  out.push('Top extensions: ' + r.structure.extensions.slice(0, 12).map((e) => `${markdownCode('.' + e.ext)} ${e.count}`).join(' · '), '');

  out.push('## Existing agent guidance', '');
  if (r.agentGuidance.agentsFiles.length) {
    out.push('| File | Bytes | Lines | ~Tokens |', '| --- | ---: | ---: | ---: |');
    for (const f of r.agentGuidance.agentsFiles) out.push(`| ${markdownCode(f.path)} | ${f.bytes} | ${f.lines} | ${f.estTokens} |`);
    out.push('');
    if (r.agentGuidance.rootAgents?.headings?.length) {
      out.push(`Headings in ${markdownCode('AGENTS.md')}: ${r.agentGuidance.rootAgents.headings.slice(0, 24).map((h) => markdownCode(h.replace(/^#+\s*/, ''))).join(' · ')}`, '');
    }
  } else {
    out.push('No `AGENTS.md` found.', '');
  }
  if (r.agentGuidance.otherAgentFiles.length) {
    out.push('Other agent instruction files: ' + r.agentGuidance.otherAgentFiles.slice(0, 30).map(markdownCode).join(', '), '');
  }
  if (r.agentGuidance.skillFiles.length) {
    out.push(`Harness skills found (${r.agentGuidance.skillFiles.length}): ` + r.agentGuidance.skillFiles.slice(0, 24).map(markdownCode).join(', '), '');
  }

  out.push('## Manifests and commands', '');
  if (r.commands.packageManager) out.push(`- Package manager: ${markdownCode(r.commands.packageManager)}`);
  if (r.commands.rootPackage?.error) out.push(`- package.json parse error: ${r.commands.rootPackage.error}`);
  if (r.commands.rootScripts.length) {
    out.push('', 'Root scripts:', '');
    for (const [name, cmd] of r.commands.rootScripts) out.push(`- ${markdownCode(name)}: ${markdownCode(cmd)}`);
    out.push('');
  }
  if (r.commands.workspacePackages.length) {
    out.push(`Workspace packages (${r.commands.workspacePackages.length}): ` + r.commands.workspacePackages.slice(0, 20).map((p) => `${markdownCode(p.name || p.path)} ${p.path !== p.name ? `(${markdownCode(p.path)})` : ''}`).join(' · '), '');
  }
  if (r.commands.manifests.length) out.push(`Manifests: ${r.commands.manifests.slice(0, 30).map(markdownCode).join(', ')}${r.commands.manifests.length > 30 ? ' …' : ''}`, '');
  if (r.commands.targets.make?.length) out.push(`Make targets: ${r.commands.targets.make.slice(0, 40).map(markdownCode).join(', ')}`, '');
  if (r.commands.targets.just?.length) out.push(`Just recipes: ${r.commands.targets.just.slice(0, 40).map(markdownCode).join(', ')}`, '');
  out.push('');

  out.push('## CI workflows', '');
  if (r.ci.length) {
    for (const w of r.ci) {
      out.push(`- ${markdownCode(w.path)} — ${w.name || 'unnamed'}${w.jobs.length ? ` · jobs: ${w.jobs.map(markdownCode).join(', ')}` : ''}${w.runsOn.length ? ` · runs-on: ${w.runsOn.map(markdownCode).join(', ')}` : ''}`);
      if (w.runSamples.length) out.push(`  - run samples: ${w.runSamples.slice(0, 8).map(markdownCode).join(' · ')}${w.runSamples.length > 8 ? ' …' : ''}`);
    }
  } else out.push('None found.');
  out.push('');

  out.push('## Tooling, guardrails, tests', '');
  if (r.tooling.configs.length) out.push(`Configs: ${r.tooling.configs.slice(0, 40).map(markdownCode).join(', ')}${r.tooling.configs.length > 40 ? ' …' : ''}`, '');
  if (r.tooling.guardrailCandidates.length) {
    out.push('Guardrail/lint/check/codegen candidates:', '');
    for (const f of r.tooling.guardrailCandidates.slice(0, 30)) out.push(`- ${markdownCode(f)}`);
    out.push('');
  }
  out.push(`Test-like files: ${r.tooling.testFileCount}${r.tooling.testFiles.length ? ` · samples: ${r.tooling.testFiles.slice(0, 10).map(markdownCode).join(', ')}` : ''}`, '');

  out.push('## Docs, ADRs, entry points', '');
  out.push(`Docs (${r.docs.totalDocs} markdown files). Top doc directories: ${r.docs.docDirs.slice(0, 10).map((d) => `${markdownCode(d.path + '/')} ${d.files}`).join(' · ') || 'n/a'}`, '');
  if (r.docs.keyDocs.length) {
    out.push('Key docs and headings:');
    for (const d of r.docs.keyDocs.slice(0, 12)) {
      out.push(`- ${markdownCode(d.path)} (${d.bytes} B, ${d.lines} L)`);
      if (d.headings.length) out.push(`  - ${d.headings.slice(0, 12).map((h) => h.replace(/^#+\s*/, '')).join(' · ')}`);
    }
    out.push('');
  }
  if (r.docs.adrFiles.length) out.push(`ADR/decision files (${r.docs.adrFiles.length}): ${r.docs.adrFiles.slice(0, 20).map(markdownCode).join(', ')}${r.docs.adrFiles.length > 20 ? ' …' : ''}`, '');
  if (r.docs.entryPoints.length) out.push(`Entry-point candidates: ${r.docs.entryPoints.slice(0, 20).map(markdownCode).join(', ')}`, '');
  out.push('');

  if (r.warnings.length) {
    out.push('## Warnings', '');
    for (const w of r.warnings) out.push(`- ${w}`);
    out.push('');
  }
  out.push('## Next step', '');
  out.push('Read the repository evidence before drafting: confirm commands in manifests/CI, find owners for invariants, then follow `references/scan-playbook.md`. Validate the finished guide with `scripts/validate-agents.mjs`.', '');
  return out.join('\n');
}

async function scan(rootArg, maxFiles) {
  const requestedRoot = path.resolve(rootArg);
  const stat = await fs.stat(requestedRoot).catch(() => null);
  if (!stat || !stat.isDirectory()) throw new Error(`Not a directory: ${requestedRoot}`);

  const warnings = [];
  const listed = await listFiles(requestedRoot, maxFiles);
  const root = listed.root;
  const files = listed.files;
  if (listed.truncated) warnings.push(`File listing truncated at ${maxFiles}; counts and samples are partial.`);
  if (listed.secretSkipped) warnings.push(`${listed.secretSkipped} credential-like path(s) excluded from inventory and never read.`);

  // git state
  const branch = (await runGit(root, ['rev-parse', '--abbrev-ref', 'HEAD']))?.trim() || null;
  const head = (await runGit(root, ['rev-parse', '--short', 'HEAD']))?.trim() || null;
  const statusOut = await runGit(root, ['status', '--short']);
  const dirtyEntries = statusOut == null ? null : statusOut.split(/\r?\n/).filter(Boolean).length;
  const logOut = await runGit(root, ['log', '-8', '--date=short', '--pretty=format:%h%x09%ad%x09%s']);
  const recentCommits = (logOut || '').split(/\r?\n/).filter(Boolean).map((line) => {
    const [hash, date, ...rest] = line.split('\t');
    return { hash, date, subject: rest.join('\t') };
  });
  const git = branch || head ? { branch, head, dirtyEntries, recentCommits } : null;

  // structure
  const topCounts = new Map();
  const dirCounts = new Map();
  const extCounts = new Map();
  const rootFiles = [];
  for (const rel of files) {
    const parts = rel.split('/');
    if (parts.length === 1) rootFiles.push(rel);
    else topCounts.set(parts[0], (topCounts.get(parts[0]) || 0) + 1);
    for (let i = 1; i < Math.min(parts.length, 4); i++) {
      const dir = parts.slice(0, i).join('/');
      dirCounts.set(dir, (dirCounts.get(dir) || 0) + 1);
    }
    const base = parts[parts.length - 1];
    const dot = base.lastIndexOf('.');
    const ext = dot > 0 ? base.slice(dot + 1).toLowerCase() : '(none)';
    extCounts.set(ext, (extCounts.get(ext) || 0) + 1);
  }
  const structure = {
    totalFiles: files.length,
    topLevelDirs: [...topCounts.entries()].map(([p, n]) => ({ path: p, files: n })).sort((a, b) => b.files - a.files || a.path.localeCompare(b.path)).slice(0, 30),
    directories: [...dirCounts.entries()].filter(([p]) => p.includes('/')).map(([p, n]) => ({ path: p, files: n })).sort((a, b) => b.files - a.files || a.path.localeCompare(b.path)).slice(0, 30),
    rootFiles: rootFiles.sort(),
    extensions: [...extCounts.entries()].map(([ext, count]) => ({ ext, count })).sort((a, b) => b.count - a.count || a.ext.localeCompare(b.ext)).slice(0, 25),
  };

  // existing agent guidance
  const agentsFiles = files.filter((rel) => path.posix.basename(rel).toLowerCase() === 'agents.md').slice(0, 60);
  const agentGuidance = { agentsFiles: [], rootAgents: null, otherAgentFiles: [], skillFiles: [] };
  for (const rel of agentsFiles) {
    const text = await readText(root, rel, 500000);
    if (text == null) continue;
    const m = analyzeText(text);
    const item = { path: rel, ...m, headings: extractHeadings(text, 40) };
    agentGuidance.agentsFiles.push(item);
    if (rel.toLowerCase() === 'agents.md') agentGuidance.rootAgents = item;
  }
  agentGuidance.otherAgentFiles = files.filter((rel) => {
    const low = rel.toLowerCase();
    return low === 'claude.md' || low === 'gemini.md' || low === '.github/copilot-instructions.md'
      || low === '.cursorrules' || low.startsWith('.cursor/rules/')
      || /(^|\/)(\.opencode|\.agents|\.claude)\/skills\/[^/]+\/skill\.md$/.test(low)
      || /(^|\/)(\.opencode|\.agents|\.claude)\/commands\/[^/]+$/.test(low)
      || /(^|\/)\.opencode\/agents\/[^/]+$/.test(low);
  }).slice(0, 80);
  agentGuidance.skillFiles = files.filter((rel) => /(^|\/)(\.opencode|\.agents|\.claude)\/skills\/[^/]+\/skill\.md$/i.test(rel)).slice(0, 80);

  // package / commands
  const commands = {
    packageManager: null,
    rootPackage: null,
    rootScripts: [],
    workspaces: null,
    workspacePackages: [],
    manifests: [],
    targets: {},
  };
  const rootPkg = await safeJson(root, 'package.json');
  if (rootPkg?.error) commands.rootPackage = { path: 'package.json', error: rootPkg.error };
  if (rootPkg?.value) {
    const pkg = rootPkg.value;
    commands.rootPackage = { path: 'package.json', name: pkg.name ?? null, version: pkg.version ?? null, private: pkg.private ?? null, packageManager: pkg.packageManager ?? null, engines: pkg.engines ?? null };
    commands.rootScripts = Object.entries(pkg.scripts || {}).map(([k, v]) => [k, String(v)]);
    const ws = Array.isArray(pkg.workspaces) ? pkg.workspaces : (Array.isArray(pkg.workspaces?.packages) ? pkg.workspaces.packages : null);
    commands.workspaces = ws;
    commands.packageManager = pkg.packageManager || null;
    commands.bin = typeof pkg.bin === 'string' ? { [pkg.name || 'bin']: pkg.bin } : (pkg.bin || null);
  }
  for (const lock of ['pnpm-lock.yaml', 'bun.lock', 'bun.lockb', 'yarn.lock', 'package-lock.json', 'npm-shrinkwrap.json', 'uv.lock', 'poetry.lock', 'pdm.lock', 'Cargo.lock', 'go.sum', 'composer.lock', 'Gemfile.lock']) {
    if (files.includes(lock)) commands.manifests.push(lock);
  }
  if (rootPkg?.value) commands.manifests.unshift('package.json');
  const manifestNames = new Set([
    'pyproject.toml', 'setup.py', 'setup.cfg', 'requirements.txt', 'requirements-dev.txt', 'pipfile',
    'cargo.toml', 'go.mod', 'pom.xml', 'build.gradle', 'build.gradle.kts', 'settings.gradle', 'settings.gradle.kts',
    'gemfile', 'composer.json', 'makefile', 'gnumakefile', 'justfile', 'taskfile.yml', 'taskfile.yaml',
    'dockerfile', 'docker-compose.yml', 'docker-compose.yaml', 'compose.yml', 'compose.yaml',
    'flake.nix', 'shell.nix', '.nvmrc', '.tool-versions', '.python-version', '.node-version', 'rust-toolchain', 'rust-toolchain.toml',
    'directory.build.props', 'directory.build.targets', 'cmakelists.txt', 'meson.build', 'build.sbt', 'mix.exs',
  ]);
  for (const rel of files) {
    const base = path.posix.basename(rel).toLowerCase();
    if (manifestNames.has(base) || base.endsWith('.csproj') || base.endsWith('.sln') || /^requirements[^/]*\.txt$/.test(base)) {
      if (!commands.manifests.includes(rel)) commands.manifests.push(rel);
    }
  }
  commands.manifests = uniq(commands.manifests).slice(0, 80);

  const packageFiles = files.filter((rel) => path.posix.basename(rel) === 'package.json' && rel !== 'package.json').slice(0, 80);
  for (const rel of packageFiles) {
    const parsed = await safeJson(root, rel, 500000);
    if (!parsed?.value) continue;
    commands.workspacePackages.push({
      path: rel.replace(/\/package\.json$/, ''),
      name: parsed.value.name || null,
      scriptNames: Object.keys(parsed.value.scripts || {}).sort(),
    });
    if (commands.workspacePackages.length >= 60) break;
  }

  for (const [rel, kind] of [['Makefile', 'make'], ['makefile', 'make'], ['GNUmakefile', 'make'], ['justfile', 'just'], ['Justfile', 'just'], ['Taskfile.yml', 'task'], ['Taskfile.yaml', 'task']]) {
    if (!commands.targets[kind] && files.includes(rel)) {
      const text = await readText(root, rel, 500000);
      if (text != null) {
        if (kind === 'make') commands.targets[kind] = parseMakeTargets(text);
        else if (kind === 'just') commands.targets[kind] = parseJustTargets(text);
        else commands.targets[kind] = [];
      }
    }
  }

  // CI
  const ciPaths = files.filter((rel) => /^\.github\/workflows\/[^/]+\.ya?ml$/i.test(rel)
    || /^(\.gitlab-ci\.ya?ml|azure-pipelines\.ya?ml|appveyor\.ya?ml|jenkinsfile|\.drone\.ya?ml|bitbucket-pipelines\.ya?ml)$/i.test(rel)
    || /^\.circleci\/config\.ya?ml$/i.test(rel)
    || /^\.buildkite\/[^/]+\.ya?ml$/i.test(rel)).slice(0, 40);
  const ci = [];
  for (const rel of ciPaths) {
    const text = await readText(root, rel, 500000);
    if (text == null) continue;
    ci.push({ path: rel, ...parseWorkflow(text) });
  }

  // tooling configs / guardrail candidates / tests
  const CONFIG_RE = /(^|\/)(eslint[^/]*|\.eslintrc[^/]*|biome\.jsonc?|oxlint[^/]*|\.oxlintrc[^/]*|tsconfig[^/]*\.json|jsconfig[^/]*\.json|jest\.config\.[^/]+|vitest\.config\.[^/]+|playwright[^/]*\.config\.[^/]+|cypress\.config\.[^/]+|pytest\.ini|tox\.ini|noxfile\.py|ruff\.toml|\.ruff\.toml|\.flake8|mypy\.ini|pyrightconfig\.json|\.pre-commit-config\.yaml|lefthook\.ya?ml|knip\.json|prettier[^/]*|\.prettierrc[^/]*|stylelint[^/]*|\.stylelintrc[^/]*|turbo\.jsonc?|nx\.json|pnpm-workspace\.yaml|lerna\.json|\.golangci[^/]*|clippy\.toml|rustfmt\.toml|dprint\.jsonc?|babel\.config\.[^/]+|vite\.config\.[^/]+|webpack\.config\.[^/]+|rollup\.config\.[^/]+|tsup\.config\.[^/]+|esbuild[^/]*|cmakelists\.txt|meson\.build|flake\.nix|\.editorconfig)$/i;
  const configs = files.filter((rel) => CONFIG_RE.test(rel)).slice(0, 100);
  const guardrailCandidates = files.filter((rel) => {
    const low = rel.toLowerCase();
    const guardWord = /(^|[/._-])(arch|architecture|architectural|boundary|boundaries|invariant|invariants|lint|guard|guards|guardrail|guardrails|ratchet)([/._-]|$)/;
    const guardStart = /(^|[/._-])(arch|architecture|lint|guard|boundary|invariant|ratchet)/;
    if (low.endsWith('.md')) return false;
    if (/(^|\/)(tests?|__tests__|spec|fixtures?)\//.test(low) && !guardWord.test(low)) return false;
    if (/(^|\/)(harness\/checks|scripts|tools|bin|code[_-]?health|checks|eng)\//.test(low) && /(lint|check|guard|verify|codegen|generat|arch|boundary|invariant|ratchet|baseline|health|sync|parity)/.test(low)) return true;
    if (guardStart.test(low) && /\.(test|spec)\.[cm]?[jt]sx?$/.test(low)) return true;
    return /(^|\/)(eslint|lint|check|guard|verify|code-health|arch)[^/]*\.[cm]?[jt]s$/.test(low);
  }).slice(0, 100);
  const testFiles = files.filter((rel) => /([._-](test|spec)\.[cm]?[jt]sx?$|(^|\/)test_[^/]+\.py$|_test\.(go|rs)$|(^|\/)tests?\/.*\.(py|rb|php|java|kt|cs)$)/i.test(rel));
  const tooling = {
    configs,
    guardrailCandidates,
    testFileCount: testFiles.length,
    testFiles: testFiles.slice(0, 40),
  };

  // docs / ADRs / entry points
  const docFiles = files.filter((rel) => /\.(md|mdx|rst)$/i.test(rel) && !/(^|\/)(changelog|changes|license|licence|copying|code_of_conduct|security)(\.|$)/i.test(path.posix.basename(rel) + '.'));
  const docDirCounts = new Map();
  for (const rel of docFiles) {
    const dir = path.posix.dirname(rel);
    if (dir === '.') continue;
    docDirCounts.set(dir, (docDirCounts.get(dir) || 0) + 1);
  }
  const adrFiles = files.filter((rel) => /(^|\/)(adr|adrs|decisions?|architecture-decisions?|adr-files)(\/|$)/i.test(rel) && /\.(md|mdx|rst)$/i.test(rel)).slice(0, 100);
  const keyDocScore = (rel) => {
    const low = rel.toLowerCase();
    const base = path.posix.basename(low);
    if (low === 'agents.md') return 0;
    if (low === 'readme.md' || low === 'readme.mdx') return 1;
    if (low === 'contributing.md' || low === 'contributing.mdx') return 2;
    if (low === 'docs/readme.md' || low === 'harness/readme.md' || low === 'docs/adr/readme.md') return 3;
    const docTop = !low.includes('/') || /^(docs|harness\/docs|documentation)\//.test(low);
    if (docTop && /^(architecture|design|testing|workflow|recipes|abstractions|development|contributing|agent|onboarding)[^/]*\.(md|mdx|rst)$/.test(base)) return 5;
    if (/^(docs|harness\/docs|documentation)\//.test(low)) return 15;
    return 30;
  };
  const keyDocPaths = docFiles
    .filter((rel) => keyDocScore(rel) <= 10 || rel.split('/').length <= 2)
    .sort((a, b) => keyDocScore(a) - keyDocScore(b) || a.localeCompare(b))
    .slice(0, 20);
  const keyDocs = [];
  for (const rel of keyDocPaths) {
    const text = await readText(root, rel, 400000);
    if (text == null) continue;
    keyDocs.push({ path: rel, ...analyzeText(text), headings: extractHeadings(text, 30) });
  }
  const entryRe = /(^|\/)(index|main|cli|app|server|extension|entry|bootstrap|run_agent|mod|lib)\.[a-z0-9]+$/i;
  const entryPoints = files.filter((rel) => entryRe.test(rel) && !/(^|\/)(tests?|__tests__|fixtures?|examples?|docs?)\//i.test(rel))
    .sort((a, b) => a.split('/').length - b.split('/').length || a.length - b.length || a.localeCompare(b))
    .slice(0, 40);
  const docs = {
    totalDocs: docFiles.length,
    docDirs: [...docDirCounts.entries()].map(([p, n]) => ({ path: p, files: n })).sort((a, b) => b.files - a.files || a.path.localeCompare(b.path)).slice(0, 20),
    keyDocs,
    adrFiles,
    entryPoints,
  };

  return {
    scannerVersion: VERSION,
    scannedAt: new Date().toISOString(),
    repo: {
      name: path.basename(root),
      root,
      requestedRoot,
      fromGit: listed.fromGit,
      git,
    },
    files: {
      total: files.length,
      cap: maxFiles,
      truncated: listed.truncated,
      secretSkipped: listed.secretSkipped,
      ignoredDirs: [...IGNORE_DIRS].sort(),
    },
    structure,
    agentGuidance,
    commands,
    ci,
    tooling,
    docs,
    warnings,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(usage());
    return;
  }
  const report = await scan(args.root, args.maxFiles);
  const json = JSON.stringify(report, null, 2) + '\n';
  const md = renderMarkdown(report);
  if (args.out) {
    const outAbs = path.resolve(args.out);
    await fs.mkdir(path.dirname(outAbs), { recursive: true });
    await fs.writeFile(outAbs, json, 'utf8');
  }
  if (args.md) {
    const mdAbs = path.resolve(args.md);
    await fs.mkdir(path.dirname(mdAbs), { recursive: true });
    await fs.writeFile(mdAbs, md, 'utf8');
  }
  if (!args.out && !args.md) {
    process.stdout.write(args.json ? json : md);
  } else if (!args.json && args.out && !args.md) {
    process.stderr.write(`Wrote ${path.resolve(args.out)} (${report.files.total} files inventoried)\n`);
  }
}

main().catch((err) => {
  process.stderr.write(`scan-repo: ${err.message || err}\n`);
  process.exit(1);
});

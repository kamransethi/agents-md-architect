#!/usr/bin/env node
// Validator for AGENTS.md and scoped AGENTS.md files.
// No dependencies. Read-only.

import fs from 'node:fs';
import path from 'node:path';

const VERSION = '1.0.0';
const SKIP_DIRS = new Set([
  '.git', '.hg', '.svn', 'node_modules', 'dist', 'out', 'build', 'coverage',
  '.next', '.nuxt', '.svelte-kit', '.turbo', '.cache', '.parcel-cache',
  '.venv', 'venv', 'env', '__pycache__', '.tox', '.mypy_cache', '.pytest_cache',
  '.ruff_cache', '.gradle', '.idea', '.vscode-test', '.yarn', '.pnpm-store',
  'pods', 'deriveddata', 'vendor', 'third_party', 'third-party', 'bower_components',
  'jspm_packages', 'tmp', 'target', 'obj', 'site-packages',
]);
const STRONG_PREFIXES = [
  'src/', 'docs/', 'harness/', 'scripts/', 'packages/', 'apps/', 'specs/',
  '.github/', '.agents/', '.opencode/', '.claude/', 'tests/', 'test/',
  'contributing/', 'skills/', 'ui/', 'extensions/', 'plugins/', 'vendor/',
  'bin/', 'tools/', 'examples/', 'fixtures/',
];
const KNOWN_EXTS = new Set([
  'md', 'mdx', 'markdown', 'ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs', 'json', 'jsonc',
  'css', 'scss', 'sass', 'less', 'html', 'htm', 'vue', 'svelte', 'astro', 'yml', 'yaml',
  'toml', 'py', 'pyi', 'rs', 'go', 'mod', 'sum', 'java', 'kt', 'kts', 'cs', 'csproj',
  'sln', 'c', 'cc', 'cpp', 'cxx', 'h', 'hpp', 'rb', 'php', 'sh', 'bash', 'zsh', 'fish',
  'ps1', 'psm1', 'bat', 'cmd', 'xml', 'gradle', 'props', 'targets', 'lock', 'env', 'ini',
  'cfg', 'conf', 'config', 'txt', 'csv', 'tsv', 'svg', 'png', 'jpg', 'jpeg', 'gif', 'webp',
  'ico', 'vsix', 'nix', 'cmake', 'tf', 'tfvars', 'proto', 'sql', 'graphql', 'gql', 'prisma',
  'snap', 'bin', 'exe', 'dll', 'so', 'dylib', 'jar', 'war', 'zip', 'tar', 'gz', 'tgz',
  'pdf', 'rst', 'adoc', 'md', 'sol', 'swift', 'dart', 'lua', 'pl', 'r', 'scala', 'ex', 'exs',
  'erl', 'hrl', 'clj', 'cljs', 'fs', 'fsx', 'vb', 'asm', 's', 'cmake', 'bzl', 'bazel',
]);
const PNPM_BUILTINS = new Set([
  'install', 'i', 'add', 'remove', 'rm', 'uninstall', 'un', 'update', 'up', 'upgrade',
  'exec', 'dlx', 'create', 'init', 'link', 'unlink', 'publish', 'pack', 'deploy', 'env',
  'import', 'why', 'list', 'ls', 'config', 'set', 'get', 'audit', 'outdated', 'prune',
  'rebuild', 'root', 'store', 'cache', 'fetch', 'patch', 'licenses', 'bin', 'help',
  'version', 'view', 'info', 'search', 'workspace', 'filter', 'recursive', 'help',
  'setup', 'node', 'run', 'test', 'start', 'stop', 'restart', 'outdated', 'deploy',
]);

function usage() {
  return `Usage: node scripts/validate-agents.mjs [options]

Validate AGENTS.md files: budgets, links, heading anchors, section pointers,
backticked repo paths, package-script commands, placeholders, duplicate lines.

Options:
  --root <dir>                 Repository root (default: current directory)
  --file <path>                File to validate, relative to root or absolute (repeatable)
  --warn-bytes <n>             Root size warning (default: 12000)
  --max-bytes <n>              Root hard limit (default: 16000)
  --scoped-warn-bytes <n>      Scoped guide warning (default: 6000)
  --scoped-max-bytes <n>       Scoped guide hard limit (default: 8000)
  --json                       Print JSON
  -h, --help                   Show this help

With no --file, discovers AGENTS.md at the root and in subdirectories
(skipping generated/vendor directories).

Exit code: 0 if there are no errors (warnings allowed), 1 if errors exist.
`;
}

function parseArgs(argv) {
  const args = {
    root: process.cwd(), files: [], json: false, help: false,
    warnBytes: 12000, maxBytes: 16000, scopedWarnBytes: 6000, scopedMaxBytes: 8000,
  };
  const numeric = new Set(['--warn-bytes', '--max-bytes', '--scoped-warn-bytes', '--scoped-max-bytes']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') args.help = true;
    else if (a === '--json') args.json = true;
    else if (a === '--root' || a === '--file' || numeric.has(a)) {
      const v = argv[++i];
      if (v == null) throw new Error(`Missing value for ${a}`);
      if (a === '--root') args.root = v;
      else if (a === '--file') args.files.push(v);
      else {
        const n = Number(v);
        if (!Number.isFinite(n) || n <= 0) throw new Error(`Invalid number for ${a}: ${v}`);
        if (a === '--warn-bytes') args.warnBytes = n;
        else if (a === '--max-bytes') args.maxBytes = n;
        else if (a === '--scoped-warn-bytes') args.scopedWarnBytes = n;
        else args.scopedMaxBytes = n;
      }
    } else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function isSecretBase(name) {
  const part = name.toLowerCase();
  if (part === '.env' || part.startsWith('.env.')) return true;
  if (part === 'credentials' || part.startsWith('credentials.')) return true;
  if (part === 'secrets' || part === 'secrets.json' || part === 'secrets.yaml' || part === 'secrets.yml') return true;
  if (/\.(pem|key|p12|pfx|jks|keystore)$/.test(part)) return true;
  if (part === 'id_rsa' || part === 'id_ed25519' || part === '.npmrc' || part === '.pypirc') return true;
  return false;
}

function isSecretPath(rel) {
  return rel.split('/').some(isSecretBase);
}

function normSpace(s) {
  return String(s).replace(/\s+/g, ' ').trim();
}

function normHeading(s) {
  return normSpace(
    String(s)
      .replace(/[`*_~]/g, '')
      .replace(/[“”"'‘’]/g, '')
      .replace(/[—–−]/g, '-')
  ).replace(/[.,;:]+$/, '').toLowerCase();
}

function slugify(text) {
  let s = String(text).trim().toLowerCase();
  s = s.replace(/<[^>]*>/g, '');
  s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  s = s.replace(/[^\p{L}\p{N}\s_-]/gu, '');
  s = s.replace(/\s/g, '-');
  return s;
}

function splitFences(text) {
  const all = [];
  const prose = [];
  let inFence = false;
  let fenceCount = 0;
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isFence = /^\s*(```|~~~)/.test(line);
    if (isFence) {
      fenceCount++;
      inFence = !inFence;
      all.push({ n: i + 1, text: line, fence: true });
      continue;
    }
    all.push({ n: i + 1, text: line, fence: inFence });
    if (!inFence) prose.push({ n: i + 1, text: line });
  }
  return { all, prose, fenceBalanced: fenceCount % 2 === 0 };
}

function makeTools(root, warnBytes, maxBytes, scopedWarnBytes, scopedMaxBytes) {
  const absRoot = path.resolve(root);
  const mdIndex = new Map();
  const agentsDiscovered = [];
  const headingCache = new Map();
  let mdCount = 0;
  let modeTruncated = false;

  function walk() {
    const stack = [''];
    while (stack.length > 0) {
      const relDir = stack.pop();
      let entries;
      try {
        entries = fs.readdirSync(path.join(absRoot, ...(relDir ? relDir.split('/') : [])), { withFileTypes: true });
      } catch {
        continue;
      }
      for (const entry of entries) {
        const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
        if (entry.isSymbolicLink()) continue;
        if (entry.isDirectory()) {
          const lowRel = rel.toLowerCase();
          if (SKIP_DIRS.has(entry.name.toLowerCase()) || isSecretBase(entry.name)) continue;
          // Skip harness worktree copies (e.g. .claude/worktrees/<name>/AGENTS.md).
          if (/(^|\/)(\.claude|\.codex|\.cursor)\/worktrees(\/|$)/.test(lowRel)) continue;
          stack.push(rel);
        } else if (entry.isFile()) {
          if (isSecretPath(rel)) continue;
          if (/\.(md|mdx)$/i.test(entry.name)) {
            if (mdCount >= 20000) {
              modeTruncated = true;
              continue;
            }
            mdCount++;
            const base = entry.name.toLowerCase();
            if (!mdIndex.has(base)) mdIndex.set(base, []);
            mdIndex.get(base).push(rel);
            if (base === 'agents.md') agentsDiscovered.push(rel);
          }
        }
      }
    }
  }
  walk();

  function exists(abs) {
    try { return fs.statSync(abs).isFile() || fs.statSync(abs).isDirectory(); } catch { return false; }
  }

  function isFile(abs) {
    try { return fs.statSync(abs).isFile(); } catch { return false; }
  }

  function readText(abs, maxBytes = 2000000) {
    try {
      const st = fs.statSync(abs);
      if (!st.isFile() || st.size > maxBytes) return null;
      return fs.readFileSync(abs, 'utf8');
    } catch {
      return null;
    }
  }

  function getHeadings(abs) {
    if (headingCache.has(abs)) return headingCache.get(abs);
    const text = /\.(md|mdx)$/i.test(abs) ? readText(abs, 3000000) : null;
    const headings = [];
    const slugs = new Set();
    let raw = '';
    if (text != null) {
      raw = text;
      const { prose } = splitFences(text);
      const slugCounts = new Map();
      for (const { text: line } of prose) {
        const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
        if (!m) continue;
        const heading = m[2].trim();
        headings.push(heading);
        const baseSlug = slugify(heading);
        const count = slugCounts.get(baseSlug) || 0;
        slugCounts.set(baseSlug, count + 1);
        slugs.add(count === 0 ? baseSlug : `${baseSlug}-${count}`);
      }
    }
    const info = { headings, slugs, raw };
    headingCache.set(abs, info);
    return info;
  }

  function docsFallbackDirs() {
    return ['harness/docs', 'docs', 'docs/agents', 'docs/adr', 'harness/docs/adr', 'skills', '']
      .map((d) => path.join(absRoot, ...(d ? d.split('/') : [])));
  }

  function resolveRef(ref, currentAbs, { fallback = true } = {}) {
    const cleaned = String(ref).replace(/^<|>$/g, '');
    const cands = [];
    const add = (p) => { if (p && !cands.includes(p)) cands.push(p); };
    if (cleaned.startsWith('/')) {
      add(path.resolve(absRoot, '.' + cleaned));
    } else {
      add(path.resolve(path.dirname(currentAbs), cleaned));
      if (!cleaned.startsWith('./') && !cleaned.startsWith('../')) add(path.resolve(absRoot, cleaned));
    }
    if (fallback) {
      const base = path.posix.basename(cleaned).toLowerCase();
      if (!cleaned.includes('/')) {
        for (const dir of docsFallbackDirs()) add(path.resolve(dir, cleaned));
        for (const rel of mdIndex.get(base) || []) add(path.resolve(absRoot, ...rel.split('/')));
      }
    }
    const existing = cands.filter(exists);
    return { cands, existing, ambiguous: (mdIndex.get(path.posix.basename(cleaned).toLowerCase()) || []).length > 1 };
  }

  function sectionMatches(section, headings) {
    const ns = normHeading(section);
    if (!ns) return true;
    return headings.some((h) => {
      const nh = normHeading(h);
      return nh === ns
        || nh.startsWith(ns + ' ')
        || nh.startsWith(ns + '.')
        || nh.startsWith(ns + ':')
        || nh.startsWith(ns + ' -')
        || ns.startsWith(nh + ' ')
        || ns === nh;
    });
  }

  function cleanSection(raw) {
    let s = raw.trim();
    s = s.replace(/[.,;:]+$/g, '').trim();
    s = s.replace(/^["'“”]+|["'“”]+$/g, '').trim();
    // Strip only unmatched trailing closers (e.g. a pointer written inside prose parentheses).
    // Keep balanced parentheticals that are part of the heading, such as "(spec 135)".
    const count = (str, ch) => str.split(ch).length - 1;
    while (s.endsWith(')') && count(s, '(') < count(s, ')')) s = s.slice(0, -1).trim();
    while (s.endsWith(']') && count(s, '[') < count(s, ']')) s = s.slice(0, -1).trim();
    s = s.replace(/[.,;:]+$/g, '').trim();
    return s;
  }

  function looksLikePath(token) {
    if (!token || /\s/.test(token)) return false;
    if (token.includes('§')) return false;
    if (/^[a-z][a-z0-9+.-]*:/i.test(token)) return false;
    if (/^[@#~$]/.test(token)) return false;
    if (/[*?<>{}()=|;,"'\[\]]/.test(token)) return false;
    if (token.startsWith('-')) return false;
    const noAnchor = token.split('#')[0];
    if (!noAnchor) return false;
    if (noAnchor.startsWith('/')) return false;
    const hasSlash = noAnchor.includes('/');
    const extMatch = /\.([A-Za-z][A-Za-z0-9]{0,9})$/.exec(noAnchor);
    const hasKnownExt = !!extMatch && KNOWN_EXTS.has(extMatch[1].toLowerCase());
    return hasSlash || hasKnownExt;
  }

  return {
    absRoot, mdIndex, agentsDiscovered, exists, isFile, readText, getHeadings,
    resolveRef, sectionMatches, cleanSection, looksLikePath,
    isTruncated: () => modeTruncated,
  };
}

function inlineCodeTokens(line) {
  const tokens = [];
  const re = /`([^`\n]+)`/g;
  let m;
  while ((m = re.exec(line))) tokens.push(m[1]);
  return tokens;
}

function validateFile(fileArg, args, tools, rootPkg) {
  const abs = path.resolve(args.root, fileArg);
  const rel = toPosix(path.relative(tools.absRoot, abs)) || path.basename(abs);
  const isRoot = rel.toLowerCase() === 'agents.md';
  const warnBytes = isRoot ? args.warnBytes : args.scopedWarnBytes;
  const maxBytes = isRoot ? args.maxBytes : args.scopedMaxBytes;
  const errors = [];
  const warnings = [];
  const stats = { links: 0, pointers: 0, paths: 0, scripts: 0 };
  const add = (level, line, rule, message) => {
    (level === 'error' ? errors : warnings).push({ line, rule, message });
  };

  let text;
  try {
    text = fs.readFileSync(abs, 'utf8');
  } catch (err) {
    return { file: rel, isRoot, fatal: true, errors: [{ line: 0, rule: 'io', message: `cannot read file: ${err.message}` }], warnings: [], stats };
  }

  const bytes = Buffer.byteLength(text, 'utf8');
  const chars = text.length;
  const lines = text.split(/\r?\n/);
  const words = (text.match(/[A-Za-z0-9][A-Za-z0-9'_’-]*/g) || []).length;
  const estTokens = Math.ceil(chars / 4);
  const fences = splitFences(text);
  const nonEmpty = lines.filter((l) => l.trim());
  const paragraphs = text.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const avgParaChars = paragraphs.length ? Math.round(paragraphs.reduce((a, p) => a + p.length, 0) / paragraphs.length) : 0;
  const maxLineLen = Math.max(0, ...lines.map((l) => l.length));
  const tableRows = countMatching(lines, /^\s*\|/);
  const headings = [];
  for (const { text: line } of fences.prose) {
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (m) headings.push({ level: m[1].length, text: m[2].trim() });
  }
  const metrics = { bytes, chars, estTokens, lines: lines.length, nonEmptyLines: nonEmpty.length, words, headings: headings.length, tableRows, avgParaChars, maxLineLen, paragraphs: paragraphs.length };

  // Budgets
  if (bytes > maxBytes) add('error', 1, 'budget', `${isRoot ? 'root guide' : 'scoped guide'} is ${bytes} B, above the ${maxBytes} B hard limit; relocate detail, deduplicate, condense, or get explicit approval to raise the budget`);
  else if (bytes > warnBytes) add('warn', 1, 'budget', `${isRoot ? 'root guide' : 'scoped guide'} is ${bytes} B, above the ${warnBytes} B warning threshold (${estTokens} est. tokens)`);
  const tokenWarn = isRoot ? 4000 : 2000;
  if (estTokens > tokenWarn) add('warn', 1, 'budget', `${estTokens} estimated tokens exceeds the ${tokenWarn}-token guidance; confirm every paragraph is standing orders`);
  if (avgParaChars > 500) add('warn', 1, 'density', `average paragraph is ${avgParaChars} characters; split or route detail`);
  for (const { n, text: line, fence } of fences.all) {
    if (!fence && line.length > 600) add('warn', n, 'density', `line is ${line.length} characters; split or shorten for scanability and diffability`);
  }

  // Structure
  if (!headings.some((h) => h.level === 1)) add('warn', 1, 'structure', 'no H1 heading found');
  if (headings.filter((h) => h.level === 1).length > 1) add('warn', 1, 'structure', 'multiple H1 headings found');
  if (!fences.fenceBalanced) add('error', 0, 'structure', 'unbalanced fenced code block');
  for (const { n, text: line } of fences.prose) {
    if (/\b(TODO|TBD|FIXME|REPLACE_ME|FILL[ _-]?IN|PLACEHOLDER)\b/.test(line)) {
      add('warn', n, 'placeholder', 'unresolved placeholder text found');
    }
  }

  // Duplicate prose lines
  const seenLines = new Map();
  for (const { n, text: line } of fences.prose) {
    const trimmed = line.trim();
    if (trimmed.length < 50 || /^\|[\s:|-]+\|$/.test(trimmed) || trimmed.startsWith('#')) continue;
    const key = trimmed.replace(/\s+/g, ' ');
    if (seenLines.has(key)) add('warn', n, 'duplicate', `line duplicates line ${seenLines.get(key)}; keep one home for each rule`);
    else seenLines.set(key, n);
  }

  // Markdown links
  for (const { n, text: line } of fences.prose) {
    const scrubbed = line.replace(/`[^`\n]*`/g, '');
    const re = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g;
    let m;
    while ((m = re.exec(scrubbed))) {
      let target = m[1].trim().replace(/^<|>$/g, '');
      if (!target) continue;
      if (/^(https?:|mailto:|tel:|data:)/i.test(target)) continue;
      if (/[*?<>{}]/.test(target)) continue;
      stats.links++;
      let clean = target;
      try { clean = decodeURIComponent(clean); } catch { /* keep */ }
      const hashIdx = clean.indexOf('#');
      let pathPart = hashIdx >= 0 ? clean.slice(0, hashIdx) : clean;
      const anchor = hashIdx >= 0 ? clean.slice(hashIdx + 1) : '';
      let targetAbs;
      if (!pathPart) targetAbs = abs;
      else if (pathPart.startsWith('/')) targetAbs = path.resolve(tools.absRoot, '.' + pathPart);
      else targetAbs = path.resolve(path.dirname(abs), pathPart);
      if (!tools.exists(targetAbs)) {
        add('error', n, 'link', `broken relative link: ${target}`);
        continue;
      }
      if (anchor && tools.isFile(targetAbs) && /\.(md|mdx)$/i.test(targetAbs)) {
        const info = tools.getHeadings(targetAbs);
        const decoded = anchor;
        const custom = info.raw.includes(`id="${decoded}"`) || info.raw.includes(`name="${decoded}"`) || info.raw.includes(`{#${decoded}}`);
        if (!info.slugs.has(decoded) && !custom) add('error', n, 'anchor', `link anchor #${decoded} does not match a heading in ${toPosix(path.relative(tools.absRoot, targetAbs))}`);
      }
    }
  }

  // FILE.md § Heading pointers
  const pointerRe = /(`?)([A-Za-z0-9_.][A-Za-z0-9_./-]*\.md)\1?\s*§\s*([^`\n|]+)/g;
  for (const { n, text: line } of fences.prose) {
    let m;
    while ((m = pointerRe.exec(line))) {
      const ref = m[2];
      const section = tools.cleanSection(m[3]);
      if (!section) continue;
      stats.pointers++;
      const res = tools.resolveRef(ref, abs, { fallback: true });
      if (res.existing.length === 0) {
        add('error', n, 'pointer', `section pointer references missing file: ${ref}`);
        continue;
      }
      const filesToCheck = res.existing.filter(tools.isFile);
      const hit = filesToCheck.some((f) => tools.sectionMatches(section, tools.getHeadings(f).headings));
      if (!hit) add('error', n, 'pointer', `section pointer "${ref} § ${section}" does not match a heading in ${filesToCheck.map((f) => toPosix(path.relative(tools.absRoot, f))).join(' or ') || ref}`);
    }
  }

  // Backticked repo paths
  for (const { n, text: line } of fences.prose) {
    for (const rawToken of inlineCodeTokens(line)) {
      const token = rawToken.trim();
      if (!tools.looksLikePath(token)) continue;
      const candidates = [];
      const addCand = (p) => { if (p && !candidates.includes(p)) candidates.push(p); };
      const noHash = token.split('#')[0];
      addCand(path.resolve(path.dirname(abs), noHash));
      if (!noHash.startsWith('./') && !noHash.startsWith('../')) {
        addCand(path.resolve(tools.absRoot, noHash));
      }
      const cleanRef = noHash.replace(/^\.\//, '');
      if (!cleanRef.includes('/')) {
        for (const dir of ['harness/docs', 'docs', 'docs/agents', 'docs/adr', 'harness/docs/adr', 'skills', '']) {
          addCand(path.resolve(tools.absRoot, ...(dir ? dir.split('/') : []), cleanRef));
        }
        for (const relMd of tools.mdIndex.get(path.posix.basename(cleanRef).toLowerCase()) || []) {
          addCand(path.resolve(tools.absRoot, ...relMd.split('/')));
        }
      }
      stats.paths++;
      if (candidates.some(tools.exists)) continue;
      const strong = STRONG_PREFIXES.some((p) => cleanRef.startsWith(p)) || token.startsWith('./') || token.startsWith('../');
      add(strong ? 'error' : 'warn', n, 'path', `unresolved ${strong ? 'repo path' : 'path-like token'}: ${token}`);
    }
  }

  // Package script commands
  if (rootPkg) {
    const scripts = new Set(Object.keys(rootPkg.scripts || {}));
    const bins = new Set(Object.keys(rootPkg.binObj || {}));
    const issue = (n, msg) => add(isRoot ? 'error' : 'warn', n, 'command', msg);
    for (const { n, text: line } of fences.all) {
      for (const m of line.matchAll(/\b(npm|pnpm|bun|yarn)\s+run\s+([A-Za-z0-9:._-]+)/g)) {
        stats.scripts++;
        if (!scripts.has(m[2])) issue(n, `${m[1]} run ${m[2]}: no "${m[2]}" script in root package.json`);
      }
      for (const m of line.matchAll(/\b(npm|pnpm|yarn)\s+(test|start)\b/g)) {
        stats.scripts++;
        if (!scripts.has(m[2])) issue(n, `${m[1]} ${m[2]}: no "${m[2]}" script in root package.json`);
      }
      for (const m of line.matchAll(/\b(pnpm|yarn)\s+([A-Za-z0-9:._-]+)/g)) {
        const cmd = m[2];
        if (cmd === 'run' || cmd === 'test' || cmd === 'start' || PNPM_BUILTINS.has(cmd)) continue;
        stats.scripts++;
        if (scripts.has(cmd) || bins.has(cmd)) continue;
        add(isRoot ? 'warn' : 'warn', n, 'command', `${m[1]} ${cmd}: not a root script or bin; verify it is a workspace command, package runner, or built-in`);
      }
    }
  } else if (/\b(npm|pnpm|bun|yarn)\s+(run\s+)?[A-Za-z0-9:._-]+/.test(text)) {
    add('warn', 0, 'command', 'package-manager commands found but no readable root package.json; scripts not checked');
  }

  errors.sort((a, b) => a.line - b.line);
  warnings.sort((a, b) => a.line - b.line);
  return { file: rel, isRoot, metrics, budgets: { warnBytes, maxBytes }, stats, errors, warnings };
}

function countMatching(lines, re) {
  let c = 0;
  for (const l of lines) if (re.test(l)) c++;
  return c;
}

function printText(results) {
  let totalErrors = 0;
  let totalWarnings = 0;
  for (const r of results) {
    const m = r.metrics;
    const status = r.errors.length ? 'FAIL' : r.warnings.length ? 'WARN' : 'PASS';
    console.log(`${r.file}${r.isRoot ? ' (root)' : ' (scoped)'} — ${m ? `${m.bytes} B, ~${m.estTokens} tok, ${m.lines} lines` : ''} — ${status}`);
    if (m) {
      console.log(`  measured: avg paragraph ${m.avgParaChars} chars, longest line ${m.maxLineLen}, tables ${m.tableRows} rows; checked: ${r.stats.links || 0} links, ${r.stats.pointers || 0} section pointers, ${r.stats.paths || 0} paths, ${r.stats.scripts || 0} script commands`);
    }
    for (const e of r.errors) console.log(`  ERROR ${e.line ? `L${e.line}` : ''} [${e.rule}] ${e.message}`);
    for (const w of r.warnings) console.log(`  WARN  ${w.line ? `L${w.line}` : ''} [${w.rule}] ${w.message}`);
    totalErrors += r.errors.length;
    totalWarnings += r.warnings.length;
  }
  console.log(`\nSummary: ${results.length} file(s), ${totalErrors} error(s), ${totalWarnings} warning(s)`);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(usage());
    return;
  }
  args.root = path.resolve(args.root);
  const tools = makeTools(args.root, args.warnBytes, args.maxBytes, args.scopedWarnBytes, args.scopedMaxBytes);
  if (tools.isTruncated()) process.stderr.write('validate-agents: markdown index truncated at 20000 files; some docs shorthand may not resolve\n');

  let files = args.files;
  if (files.length === 0) {
    files = tools.agentsDiscovered.slice().sort((a, b) => {
      const ar = a.toLowerCase() === 'agents.md' ? 0 : 1;
      const br = b.toLowerCase() === 'agents.md' ? 0 : 1;
      return ar - br || a.localeCompare(b);
    });
    if (files.length === 0) {
      console.error(`validate-agents: no AGENTS.md found under ${args.root}`);
      process.exitCode = 1;
      return;
    }
    if (files.length > 200) {
      process.stderr.write(`validate-agents: found ${files.length} AGENTS.md files; validating the first 200\n`);
      files = files.slice(0, 200);
    }
  }

  // Resolve package scripts from the nearest package.json so scoped guides in
  // workspace packages are checked against their own scripts, not the root's.
  const pkgCache = new Map();
  function readPackage(dir) {
    if (pkgCache.has(dir)) return pkgCache.get(dir);
    let pkg = null;
    try {
      const pkgText = fs.readFileSync(path.join(dir, 'package.json'), 'utf8');
      const parsed = JSON.parse(pkgText);
      const binObj = {};
      if (typeof parsed.bin === 'string') binObj[parsed.name || 'bin'] = parsed.bin;
      else if (parsed.bin && typeof parsed.bin === 'object') Object.assign(binObj, parsed.bin);
      pkg = { scripts: parsed.scripts || {}, binObj };
    } catch { pkg = null; }
    pkgCache.set(dir, pkg);
    return pkg;
  }
  function nearestPackageFor(fileAbs) {
    let dir = path.dirname(fileAbs);
    for (;;) {
      if (fs.existsSync(path.join(dir, 'package.json'))) return readPackage(dir);
      if (dir === args.root) return null;
      const parent = path.dirname(dir);
      if (parent === dir) return null;
      dir = parent;
    }
  }

  const results = files.map((f) => validateFile(f, args, tools, nearestPackageFor(path.resolve(args.root, f))));
  if (args.json) {
    process.stdout.write(JSON.stringify({ scannerVersion: VERSION, root: args.root, results }, null, 2) + '\n');
  } else {
    printText(results);
  }
  if (results.some((r) => r.errors.length > 0)) process.exitCode = 1;
}

try {
  main();
} catch (err) {
  process.stderr.write(`validate-agents: ${err.message || err}\n`);
  process.exit(1);
}

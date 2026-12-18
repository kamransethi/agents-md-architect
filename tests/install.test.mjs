import { test } from 'node:test';
import { assert, exists, fs, makeTempDir, path, runScriptResult } from './helpers.mjs';

test('install copies only the runtime skill files into the target skills directory', async (t) => {
  const root = await makeTempDir(t);
  const target = path.join(root, 'team-skills');
  const result = await runScriptResult('install.mjs', ['--target', target]);
  assert.equal(result.code, 0, result.stderr);

  const skillDir = path.join(target, 'agents-md-architect');
  for (const rel of [
    'SKILL.md',
    'references/quality-rubric.md',
    'references/scan-playbook.md',
    'assets/AGENTS.template.md',
    'assets/scoped-AGENTS.template.md',
    'scripts/scan-repo.mjs',
    'scripts/validate-agents.mjs',
  ]) {
    assert.equal(await exists(path.join(skillDir, ...rel.split('/'))), true, `${rel} should be installed`);
  }

  for (const rel of ['README.md', 'package.json', 'scripts/install.mjs', 'tests', 'assets/hero.svg']) {
    assert.equal(await exists(path.join(skillDir, ...rel.split('/'))), false, `${rel} should not be installed`);
  }

  const installed = await fs.readFile(path.join(skillDir, 'SKILL.md'), 'utf8');
  assert.match(installed, /^---\nname: agents-md-architect\n/);
});

test('install refuses to overwrite an existing install unless --force is passed', async (t) => {
  const root = await makeTempDir(t);
  const target = path.join(root, 'skills');
  const first = await runScriptResult('install.mjs', ['--target', target]);
  assert.equal(first.code, 0, first.stderr);

  const marker = path.join(target, 'agents-md-architect', 'local-marker.txt');
  await fs.writeFile(marker, 'keep me unless forced\n', 'utf8');

  const refused = await runScriptResult('install.mjs', ['--target', target]);
  assert.equal(refused.code, 1);
  assert.match(refused.stderr, /already exists/);
  assert.equal(await exists(marker), true);

  const forced = await runScriptResult('install.mjs', ['--target', target, '--force']);
  assert.equal(forced.code, 0, forced.stderr);
  assert.equal(await exists(marker), false);
  assert.equal(await exists(path.join(target, 'agents-md-architect', 'SKILL.md')), true);
});

test('install --dry-run and option validation leave the filesystem untouched', async (t) => {
  const root = await makeTempDir(t);
  const target = path.join(root, 'skills');

  const dry = await runScriptResult('install.mjs', ['--target', target, '--dry-run']);
  assert.equal(dry.code, 0, dry.stderr);
  assert.match(dry.stdout, /Would install agents-md-architect/);
  assert.equal(await exists(path.join(target, 'agents-md-architect')), false);

  const conflict = await runScriptResult('install.mjs', ['--claude', '--opencode', '--project']);
  assert.equal(conflict.code, 1);
  assert.match(conflict.stderr, /Choose only one/);

  const unknown = await runScriptResult('install.mjs', ['--nope']);
  assert.equal(unknown.code, 1);
  assert.match(unknown.stderr, /Unknown argument: --nope/);
});

test('install --help prints usage without writing files', async () => {
  const result = await runScriptResult('install.mjs', ['--help']);
  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /^Usage: node scripts\/install\.mjs/);
  assert.match(result.stdout, /--target <dir>/);
});

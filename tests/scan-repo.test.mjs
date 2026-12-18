import { test } from 'node:test';
import { assert, exists, fs, makeTempDir, path, runScriptResult, writeFiles } from './helpers.mjs';

const fixtureFiles = {
  'package.json': JSON.stringify({
    name: 'fixture-repo',
    private: true,
    scripts: { test: 'node --test', check: 'npm test' },
  }),
  'AGENTS.md': '# Fixture — agent guide\n',
  'src/index.mjs': 'export const answer = 42;\n',
  'docs/ARCHITECTURE.md': '# Architecture\n\n## Request flow\n\nHTTP calls services.\n',
  '.github/workflows/ci.yml': 'name: CI\non: [push]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm test\n',
  'eslint.config.js': 'export default [];\n',
  '.env': 'SECRET_TOKEN=must-never-be-read\n',
  'secrets.json': '{"token":"must-never-be-read"}\n',
  'node_modules/left-pad/index.js': 'module.exports = () => {};\n',
  'dist/bundle.js': 'console.log("ignored");\n',
};

test('scan-repo inventories the repo, finds commands and CI, and skips secrets and generated folders', async (t) => {
  const root = await makeTempDir(t);
  await writeFiles(root, fixtureFiles);
  const out = path.join(root, 'out', 'scan.json');
  const md = path.join(root, 'out', 'scan.md');

  const result = await runScriptResult('scan-repo.mjs', ['--root', root, '--out', out, '--md', md]);
  assert.equal(result.code, 0, result.stderr);
  assert.equal(await exists(out), true);
  assert.equal(await exists(md), true);

  const report = JSON.parse(await fs.readFile(out, 'utf8'));
  assert.equal(report.repo.name, path.basename(root));
  assert.equal(report.files.secretSkipped, 2);
  assert.equal(report.files.total, 6);
  assert.equal(report.commands.rootScripts.some(([name, command]) => name === 'test' && command === 'node --test'), true);
  assert.equal(report.commands.rootScripts.some(([name]) => name === 'check'), true);
  assert.equal(report.ci.length, 1);
  assert.equal(report.ci[0].path, '.github/workflows/ci.yml');
  assert.deepEqual(report.ci[0].jobs, ['test']);
  assert.equal(report.tooling.configs.includes('eslint.config.js'), true);
  assert.equal(report.agentGuidance.agentsFiles.some((file) => file.path === 'AGENTS.md'), true);
  assert.equal(report.docs.keyDocs.some((doc) => doc.path === 'docs/ARCHITECTURE.md'), true);
  assert.equal(JSON.stringify(report).includes('must-never-be-read'), false);

  const summary = await fs.readFile(md, 'utf8');
  assert.match(summary, /# Repository scan:/);
  assert.match(summary, /- `\.github\/workflows\/ci\.yml` — CI · jobs: `test`/);
  assert.match(summary, /2 credential-like path\(s\)/);
});

test('scan-repo prints a Markdown summary to stdout when no output file is given', async (t) => {
  const root = await makeTempDir(t);
  await writeFiles(root, fixtureFiles);
  const result = await runScriptResult('scan-repo.mjs', ['--root', root]);
  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /^# Repository scan:/);
  assert.match(result.stdout, /Root scripts:/);
  assert.match(result.stdout, /- `test`: `node --test`/);
});

test('scan-repo rejects a missing directory with a clear error', async (t) => {
  const root = await makeTempDir(t);
  const result = await runScriptResult('scan-repo.mjs', ['--root', path.join(root, 'does-not-exist')]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /Not a directory:/);
});

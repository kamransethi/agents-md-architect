import { test } from 'node:test';
import { assert, fs, makeTempDir, path, runScriptResult, writeFiles } from './helpers.mjs';

const packageJson = JSON.stringify({
  name: 'fixture-repo',
  private: true,
  scripts: { test: 'node --test', check: 'npm test' },
});

const guideDoc = '# Guide\n\n## Request flow\n\nHTTP handlers call order services.\n\n## Storage\n\nOrders live in memory.\n';

const validGuide = `# Fixture — agent guide

This fixture repository owns orders. HTTP code calls order services only.

## Read first

Open [the guide](docs/guide.md) before changing storage. Storage details live under [Storage](docs/guide.md#storage).

## Commands

| Purpose | Command |
| --- | --- |
| Focused test | \`npm test\` |
| Done gate | \`npm run check\` |

## Task routing

- Storage work: \`docs/guide.md § Storage\`.
- Request flow: \`docs/guide.md § Request flow\`.

## Scope

Only edit \`src/app.mjs\` when changing routes. Keep \`docs/guide.md\` current.
`;

function parseJson(stdout) {
  return JSON.parse(stdout);
}

test('validate-agents passes a guide whose links, anchors, pointers, paths, and scripts resolve', async (t) => {
  const root = await makeTempDir(t);
  await writeFiles(root, {
    'package.json': packageJson,
    'AGENTS.md': validGuide,
    'docs/guide.md': guideDoc,
    'src/app.mjs': 'export const app = true;\n',
  });

  const result = await runScriptResult('validate-agents.mjs', ['--root', root, '--json']);
  assert.equal(result.code, 0, result.stderr);
  const report = parseJson(result.stdout);
  assert.equal(report.results.length, 1);
  const [file] = report.results;
  assert.equal(file.file, 'AGENTS.md');
  assert.equal(file.isRoot, true);
  assert.equal(file.errors.length, 0);
  assert.equal(file.warnings.length, 0);
  assert.equal(file.stats.links, 2);
  assert.equal(file.stats.pointers, 2);
  assert.equal(file.stats.scripts, 2);
});

test('validate-agents reports broken links, anchors, pointers, paths, phantom scripts, and placeholders', async (t) => {
  const root = await makeTempDir(t);

  const brokenGuide = `# Broken fixture

TODO: replace this placeholder before publishing.

Read [missing](docs/missing.md) and [wrong anchor](docs/guide.md#nowhere).

See \`docs/guide.md § Ghost section\` and edit \`src/missing.mjs\`.

Run \`npm run deploy\` before finishing. This sentence is long enough to stay unique in the fixture.
`;

  await writeFiles(root, {
    'package.json': packageJson,
    'AGENTS.md': brokenGuide,
    'docs/guide.md': guideDoc,
  });

  const result = await runScriptResult('validate-agents.mjs', ['--root', root, '--json']);
  assert.equal(result.code, 1);
  const [file] = parseJson(result.stdout).results;
  const rules = file.errors.map((error) => error.rule).sort();
  assert.deepEqual(rules, ['anchor', 'command', 'link', 'path', 'pointer']);
  assert.equal(file.warnings.some((warning) => warning.rule === 'placeholder'), true);
  assert.equal(file.errors.find((error) => error.rule === 'link').message.includes('docs/missing.md'), true);
  assert.equal(file.errors.find((error) => error.rule === 'anchor').message.includes('#nowhere'), true);
  assert.equal(file.errors.find((error) => error.rule === 'pointer').message.includes('Ghost section'), true);
  assert.equal(file.errors.find((error) => error.rule === 'path').message.includes('src/missing.mjs'), true);
  assert.equal(file.errors.find((error) => error.rule === 'command').message.includes('npm run deploy'), true);
});

test('validate-agents enforces size budgets and reports valid scoped files separately', async (t) => {
  const root = await makeTempDir(t);
  await writeFiles(root, {
    'package.json': packageJson,
    'AGENTS.md': validGuide,
    'docs/guide.md': guideDoc,
    'src/app.mjs': 'export const app = true;\n',
    'packages/web/AGENTS.md': '# Web package rules\n\nEdit `src/app.mjs` in this package. The root guide still applies everywhere in the repo.\n',
  });

  const passing = await runScriptResult('validate-agents.mjs', ['--root', root, '--json']);
  assert.equal(passing.code, 0, passing.stderr);
  const report = parseJson(passing.stdout);
  assert.equal(report.results.length, 2);
  assert.equal(report.results.find((file) => file.file === 'packages/web/AGENTS.md').isRoot, false);

  const tight = await runScriptResult('validate-agents.mjs', ['--root', root, '--file', 'AGENTS.md', '--warn-bytes', '100', '--max-bytes', '120', '--json']);
  assert.equal(tight.code, 1);
  const [file] = parseJson(tight.stdout).results;
  assert.equal(file.errors.some((error) => error.rule === 'budget'), true);
});

test('validate-agents checks scoped guides against their nearest package.json scripts', async (t) => {
  const root = await makeTempDir(t);
  await writeFiles(root, {
    'package.json': packageJson,
    'AGENTS.md': validGuide,
    'docs/guide.md': guideDoc,
    'src/app.mjs': 'export const app = true;\n',
    'packages/web/package.json': JSON.stringify({
      name: 'web-package',
      private: true,
      scripts: { lint: 'node lint.mjs', test: 'node --test' },
    }),
    'packages/web/AGENTS.md': '# Web package rules\n\nRun `npm run lint` and `npm run test` before saying a change is done. This package owns its own scripts.\n',
  });

  const result = await runScriptResult('validate-agents.mjs', ['--root', root, '--json']);
  assert.equal(result.code, 0, result.stderr);
  const report = parseJson(result.stdout);
  const scoped = report.results.find((file) => file.file === 'packages/web/AGENTS.md');
  assert.equal(scoped.isRoot, false);
  assert.equal(scoped.errors.length, 0);
  assert.equal(scoped.warnings.length, 0);
  assert.equal(scoped.stats.scripts, 2);
});

test('validate-agents fails when no AGENTS.md exists', async (t) => {
  const root = await makeTempDir(t);
  const result = await runScriptResult('validate-agents.mjs', ['--root', root]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /no AGENTS\.md found/);
});

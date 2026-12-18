import { test } from 'node:test';
import { assert, path, runScriptResult } from './helpers.mjs';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exampleRoot = path.join(repoRoot, 'examples', 'acme-api');

test('the acme-api example guide passes the validator with its own package scripts', async () => {
  const result = await runScriptResult(
    'validate-agents.mjs',
    ['--root', exampleRoot, '--warn-bytes', '6000', '--max-bytes', '8000', '--json'],
  );
  assert.equal(result.code, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.results.length, 1);
  const [file] = report.results;
  assert.equal(file.errors.length, 0);
  assert.equal(file.warnings.length, 0);
  assert.equal(file.metrics.bytes < 6000, true);
  assert.equal(file.stats.scripts > 0, true);
});

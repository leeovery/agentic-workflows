'use strict';

// ---------------------------------------------------------------------------
// The `npm test` script's own guard (package.json): one `node --test`, in a
// folder of the run's own for the worlds its suites share, naming every node
// suite under tests/ once, and nothing that is not one, so a suite split or
// added is never left out of the run. A suite is any file that takes a test
// from `node:test`, whatever its name, extension or folder; a support module
// that takes only hooks, or names the module only as a type, is not one.
//
// Layer: unit. World: the script and the folder as they stand, and a temp
// folder for the scan's own cases.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PACKAGE = path.join(__dirname, '../../package.json');
const REPO = path.join(__dirname, '../..');
// Run by hand against the real API, never by the script (tests/README.md §3).
const MANUAL = ['tests/scripts/knowledge-openai-smoke.cjs'];
const HOOKS = ['before', 'after', 'beforeEach', 'afterEach', 'mock'];

// The worlds folder (run-worlds.cjs), made before the `node --test` and
// removed as the script exits, a Ctrl-C among the ways out: /bin/sh runs no
// EXIT trap on an INT it has no trap for; and the sources hash the worlds
// are keyed by, hashed once for the run.
const WORLDS = 'export AGENTIC_WORKFLOWS_TEST_WORLDS=$(mktemp -d) AGENTIC_WORKFLOWS_TEST_SOURCES=$(node tests/scripts/run-worlds.cjs); trap \'rm -rf "$AGENTIC_WORKFLOWS_TEST_WORLDS"\' EXIT; trap \'exit 130\' INT; ';

/** The `npm test` script. */
const script = () => JSON.parse(fs.readFileSync(PACKAGE, 'utf8')).scripts.test;

/** The files the `npm test` script's one `node --test` runs, in its order. */
function listed() {
  const runs = [...script().matchAll(/(?:^|[\s;&|])node --test ([^;&|]+)/g)];
  assert.strictEqual(runs.length, 1, 'the script runs node --test once');
  return runs[0][1].trim().split(/\s+/);
}

/** Whether a source takes a test from `node:test`: the module whole, or any name of it but a hook. @param {string} source */
function takesATest(source) {
  const taken = [
    ...[...source.matchAll(/(?:const|let|var)\s+(\{[^}]*\}|[\w$]+)\s*=\s*require\(\s*['"]node:test['"]\s*\)/g)].map((m) => m[1]),
    ...[...source.matchAll(/^\s*import\s+([^'"]+?)\s+from\s+['"]node:test['"]/gm)].map((m) => m[1]),
  ];
  return taken.some((binding) => {
    const names = /^\{([^}]*)\}$/.exec(binding.trim());
    if (names === null) return true;
    return names[1].split(',').map((name) => name.trim().split(/\s*(?::|\bas\b)\s*/)[0]).some((name) => name && !HOOKS.includes(name));
  });
}

/** A file's text, or null where a suite running alongside removed it after the folder was read. @param {string} file */
function sourceOf(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (err) {
    if (/** @type {NodeJS.ErrnoException} */ (err).code === 'ENOENT') return null;
    throw err;
  }
}

/**
 * The suites under `dir`, relative to `root`: every `.cjs`, `.js` or `.mjs`
 * at any depth that takes a test from `node:test`.
 * @param {string} dir @param {string} root
 * @returns {string[]}
 */
function suites(dir, root) {
  return /** @type {string[]} */ (fs.readdirSync(dir, { recursive: true }))
    .filter((name) => /\.(c|m)?js$/.test(name) && !name.split(path.sep).includes('node_modules'))
    .filter((name) => {
      const source = sourceOf(path.join(dir, name));
      return source !== null && takesATest(source);
    })
    .map((name) => path.relative(root, path.join(dir, name)))
    .sort();
}

describe('the npm test script', () => {
  it('runs in a worlds folder of the run\'s own, made at its start and removed at its end, a Ctrl-C\'s too, its sources hashed once at its start', () => {
    assert.ok(script().startsWith(WORLDS), script().slice(0, 200));
  });

  it('runs every node suite under tests/, each once, and names no file that is not one', () => {
    const found = suites(path.join(REPO, 'tests'), REPO).filter((file) => !MANUAL.includes(file));
    const run = listed();
    assert.ok(found.length > 50, `found ${found.length} suites — the folder read is broken`);
    assert.deepStrictEqual(found.filter((file) => !run.includes(file)), [], 'suites the script leaves out');
    assert.deepStrictEqual(run.filter((file) => !found.includes(file)), [], 'files the script names that are not suites');
    assert.deepStrictEqual(run.filter((file, i) => run.indexOf(file) !== i), [], 'suites the script names twice');
  });

  it('counts a file that takes a test, whatever its name, extension or depth, and never one that takes only hooks or a type', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'suite-list-'));
    const files = {
      'tests/test-named.cjs': "const { describe, it } = require('node:test');\n",
      'tests/checks.test.cjs': "const {\n  test,\n} = require('node:test');\n",
      'tests/nested/deep/more.js': "const test = require('node:test');\n",
      'tests/esm.mjs': "import { describe, it as check } from 'node:test';\n",
      'tests/esm-whole.mjs': "import test from 'node:test';\n",
      'tests/family-world.cjs': "const { beforeEach, afterEach } = require('node:test');\n",
      'tests/harness.cjs': "/** @param {import('node:test').TestContext} t */\nfunction f(t) {}\n",
      'tests/helper.cjs': "const assert = require('node:assert');\n",
      'tests/node_modules/dep/test.js': "const { it } = require('node:test');\n",
    };
    try {
      for (const [name, text] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
        fs.writeFileSync(path.join(root, name), text);
      }
      assert.deepStrictEqual(suites(path.join(root, 'tests'), root),
        ['tests/checks.test.cjs', 'tests/esm-whole.mjs', 'tests/esm.mjs', 'tests/nested/deep/more.js', 'tests/test-named.cjs']);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});

// `grep -q` exits at its first match while the writer is still writing, and
// the writer takes SIGPIPE: under `set -o pipefail` the check then fails at
// random. A here-string hands grep its input with no pipe.
const EARLY_EXIT_GREP = /\|\s*grep\s+(?:-[A-Za-z]*[qlm]|--quiet|--silent|--max-count|--files-with-matches)/;

/**
 * The lines of a shell suite's source that pipe into an early-exiting grep.
 * @param {string} source
 * @returns {number[]} line numbers, from 1
 */
function pipedIntoEarlyGrep(source) {
  return source.split('\n').flatMap((line, i) => (EARLY_EXIT_GREP.test(line) ? [i + 1] : []));
}

describe('the shell suites', () => {
  it('never pipe into a grep that exits early', () => {
    const dir = path.join(REPO, 'tests');
    const shells = /** @type {string[]} */ (fs.readdirSync(dir, { recursive: true })).filter((name) => name.endsWith('.sh'));
    assert.ok(shells.length > 10, `found ${shells.length} shell suites — the folder read is broken`);
    const found = shells.flatMap((name) => pipedIntoEarlyGrep(fs.readFileSync(path.join(dir, name), 'utf8')).map((n) => `tests/${name}:${n}`));
    assert.deepStrictEqual(found, [], 'use `grep -q … <<<"$x"`, never `echo "$x" | grep -q …`');
  });

  it('catches a pipe into -q, -qF, -m, -l or --quiet, behind echo, printf or cat, and leaves a grep that reads it all', () => {
    const early = ['echo "$x" | grep -q a', 'printf %s "$x" | grep -qF -- a', 'cat f | grep -m 1 a', 'ls | grep -l a', 'echo "$x" | grep --quiet a'];
    const whole = ['echo "$x" | grep -c a', 'echo "$x" | grep -v a', 'grep -q a <<<"$x"'];
    assert.deepStrictEqual(pipedIntoEarlyGrep(early.join('\n')), [1, 2, 3, 4, 5]);
    assert.deepStrictEqual(pipedIntoEarlyGrep(whole.join('\n')), []);
  });
});

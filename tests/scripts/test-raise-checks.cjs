'use strict';

// The raise (raise-checks.cjs): lint check 40 over temp skills, each rule
// caught where it breaks and each sanctioned shape passed. The corpus runs
// through it in test-conventions-lint.cjs.
//
// Layer: unit.

require('./hermetic-env.cjs');

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { checkRaisingLoads } = require('./raise-checks.cjs');

/** @param {(dir: string) => void} fn */
function withTemp(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'raise-checks-'));
  try {
    fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** @param {string} dir @param {string} relPath @param {string[]} lines */
function write(dir, relPath, lines) {
  const p = path.join(dir, relPath);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, lines.join('\n'));
  return p;
}

/** @param {{file: string, line: number, message: string}[]} v */
const at = (v) => v.map((x) => `${x.file.split(path.sep).slice(-3).join('/')}:${x.line}`);

const FRAMEWORK = 'Load **[framework.md](../ledger-shared/references/framework.md)** and follow its instructions as written.';
const backbone = (/** @type {string[]} */ ...body) => ['# Phase', '', '## Instructions', '', FRAMEWORK, '', ...body, ''];
/** A load of the file from where it sits, `with` its parameters, entering a section, or bare. @param {string} href @param {string} [rest] */
const raising = (href, rest = ' with place = `{place}`, flags = `--answers {id}`, put = `talk`,') => `Load **[raising-a-call.md](${href})**${rest} and follow its instructions as written.`;
const FROM_BACKBONE = '../ledger-shared/references/raising-a-call.md';
const FROM_REFERENCE = '../../ledger-shared/references/raising-a-call.md';
// The fixtures' own phases that raise; the corpus's are the ones CONVENTIONS names.
const RAISING = new Set(['ledger-a-process', 'ledger-b-process']);

test('check 40 (the raise) — permits a load with its parameters at the point of a call, in a phase that raises or a shared reference, one entering a section, the queue\'s own verbs, a fenced load, the migration directive and a skill\'s scripts', () => {
  withTemp((dir) => {
    write(dir, 'skills/ledger-shared/references/raising-a-call.md', ['# Raising a Call', '', 'A call → `raise {place}`, then `raise answer {id}`.']);
    const files = [
      write(dir, 'skills/ledger-a-process/SKILL.md', backbone('## Step 1: Work', '', `A call comes up: ${raising(FROM_BACKBONE).replace('Load', 'load')}`, '', '→ Proceed to **Step 2**.')),
      write(dir, 'skills/ledger-a-process/references/talk.md', ['# Talk', '', raising(FROM_REFERENCE), '', `Their answer: ${raising(FROM_REFERENCE, ' from **D. Their Answer**, with id = `{raise}`,').replace('Load', 'load')}`]),
      write(dir, 'skills/ledger-b-process/references/waiting.md', ['# Waiting', '', 'The queue → `raise waiting {work_unit}`; one set aside → `raise aside {work_unit} Q{n}`.', '', '```bash', 'node .claude/skills/ledger-engine/scripts/engine.cjs raise draw {work_unit} Q{n}', '```', '', '```markdown', raising(FROM_REFERENCE, ''), '```']),
      write(dir, 'skills/ledger-shared/references/built-otherwise.md', ['# Built Otherwise', '', raising('raising-a-call.md', ' with place = `{place}`, flags = `--replaces {decision}`, put = `{put}`,')]),
      write(dir, 'skills/ledger/references/migration-directive.md', ['# Migration Directive', '', 'Its `e/explain` → `raise answer {id} --didnt-follow`, then `raise show {id}`.']),
      write(dir, 'skills/ledger-migrate/scripts/migrations/079-records.md', ['Raise each with `raise`.']),
    ];
    const v = checkRaisingLoads(files, RAISING);
    assert.deepStrictEqual(at(v), [], `the function form is clean, got ${at(v).join(', ')}`);
  });
});

test('check 40 (the raise) — catches a raw raise in a code span or an engine call, its answer and show among them, a load with no parameters, a load in a skill that raises no call, and a load under Instructions', () => {
  withTemp((dir) => {
    const files = [
      write(dir, 'skills/ledger-a-process/references/gaps.md', ['# Gaps', '', 'Raise it, `raise {place} --answers {id}`.', '', '```bash', 'node .claude/skills/ledger-engine/scripts/engine.cjs raise {place} --replaces {id}', '```', '', 'Its answer → `raise answer {id} --pick {n}`, then `raise show {id}`.']),
      write(dir, 'skills/ledger-a-process/references/bare.md', ['# Bare', '', raising(FROM_REFERENCE, '')]),
      write(dir, 'skills/ledger-shared/references/framework.md', ['# Framework', '', raising('raising-a-call.md', '')]),
      write(dir, 'skills/ledger-keep/SKILL.md', backbone(`Keeping a call: ${raising(FROM_BACKBONE).replace('Load', 'load')}`)),
      write(dir, 'skills/ledger-roadmap/SKILL.md', backbone('Raise it, `raise {place} --answers {id}`.')),
      write(dir, 'skills/ledger-b-process/SKILL.md', backbone(raising(FROM_BACKBONE))),
    ];
    const v = checkRaisingLoads(files, RAISING);
    assert.deepStrictEqual(at(v), [
      'ledger-a-process/references/bare.md:3',
      'ledger-a-process/references/gaps.md:3',
      'ledger-a-process/references/gaps.md:6',
      'ledger-a-process/references/gaps.md:9',
      'skills/ledger-b-process/SKILL.md:7',
      'skills/ledger-keep/SKILL.md:7',
      'skills/ledger-roadmap/SKILL.md:7',
      'ledger-shared/references/framework.md:3',
    ], `each breach is caught at its line, got ${at(v).join(', ')}`);
    const said = (/** @type {string} */ where) => v.find((x) => at([x])[0] === where)?.message ?? '';
    assert.match(said('ledger-a-process/references/gaps.md:3'), /^a raw raise — a call is raised by loading raising-a-call\.md at its point, with its parameters/);
    assert.match(said('ledger-a-process/references/bare.md:3'), /^raising-a-call\.md loads with its parameters, at the point a call is raised/);
    assert.match(said('ledger-shared/references/framework.md:3'), /^raising-a-call\.md loads with its parameters/);
    assert.match(said('skills/ledger-keep/SKILL.md:7'), /^raising-a-call\.md loads only in a phase that raises a call, or a shared reference that raises one$/);
    assert.match(said('skills/ledger-b-process/SKILL.md:7'), /^raising-a-call\.md loads at the point a call comes up, never under `## Instructions`$/);
  });
});

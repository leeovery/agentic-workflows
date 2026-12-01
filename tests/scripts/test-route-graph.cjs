'use strict';

// The route graph (route-graph.cjs): its fence parse, and lint checks 20 and
// 46 over temp skills, each rule caught where it breaks and each sanctioned
// shape passed. The corpus runs through both in test-conventions-lint.cjs.
//
// Layer: unit.

require('./hermetic-env.cjs');

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseFences, checkEndings, checkRouteGraph } = require('./route-graph.cjs');

/** @param {(dir: string) => void} fn */
function withTemp(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'route-graph-'));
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

const HEADER = ['*Reference for **[ledger-x](../SKILL.md)***', '', '---', ''];
const at = (/** @type {{file: string, line: number}[]} */ v) => v.map((x) => `${path.basename(x.file)}:${x.line}`).sort();
const said = (/** @type {{file: string, line: number, message: string}[]} */ v, /** @type {string} */ where) => v.find((x) => `${path.basename(x.file)}:${x.line}` === where)?.message ?? '';

test('fence parsing — a numbered list item may open a fence, and a longer fence holds a shorter one', () => {
  assert.deepStrictEqual(parseFences(['3. ```bash', 'engine render x', '   ```', 'after']).inFence, [false, true, false, false]);
  assert.deepStrictEqual(parseFences(['````markdown', '```', '````', 'after']).inFence, [false, true, false, false]);
});

test('check 20 (branches) — catches an H4 or bold branch ending on no route, on a load, or with content after its route, a `next` line worded otherwise among them; permits each route form, either stop, a handoff, an invoke, its `next` taking the work on, an H4 whose last bold branch routes, the glossed bold form, an H4 ending in its last bold branch reported at that branch alone, and leaves a nested bold branch to check 44', () => {
  withTemp((dir) => {
    const file = write(dir, 'agents/work.md', [
      '# Work', '', '## A. First', '',
      '#### If it proceeds', '', '→ Proceed to **B. Second**.', '',
      '#### If it returns on its load', '', 'Load **[other.md](other.md)** and follow its instructions as written.', '', '→ On return, proceed to **B. Second**.', '',
      '#### If it returns to the caller on its load', '', 'Load **[other.md](other.md)** and follow its instructions as written.', '', '→ On return, return to caller.', '',
      '#### If it ends', '', '**STOP.** Do not proceed — terminal condition.', '',
      '#### If it waits', '', "**STOP.** Wait for the person's answer.", '',
      '#### If it hands off', '', '```bash', 'node .claude/skills/ledger-engine/scripts/engine.cjs handoff /ledger-continue-epic {work_unit}', '```', '',
      '#### If it invokes', '', 'Invoke `/ledger-x {work_unit}`.', '',
      '#### If its next carries it on', '', 'Its `next` takes the work on.', '',
      '#### If it branches in bold', '', '**If `roadmap`:**', '', '→ Proceed to **B. Second**.', '', '**If work_type is set** (feature or epic):', '', '→ Proceed to **B. Second**.', '', '---', '',
      '## B. Second', '',
      '#### If it trails off', '', 'Says what to do.', '',
      '#### If more follows its route', '', '→ Return to caller.', '', 'Then more.', '',
      '#### If its bold branch trails off', '', '**If `inbox`:**', '', 'Says what to do.', '',
      '#### If it ends on a load', '', '→ Load **[other.md](other.md)** with names = `{name}`.', '',
      '#### If its next is worded otherwise', '', 'The gate\'s `next` carries the work on.', '',
      '#### Otherwise', '', '**If the outer holds:**', '', 'Shared.', '', '**If the inner holds:**', '', '→ Return to caller.', '',
    ]);
    const v = checkEndings([file]);
    assert.deepStrictEqual(at(v), ['work.md:57', 'work.md:61', 'work.md:69', 'work.md:73', 'work.md:77'], `each branch ending on no route is caught at its conditional, an H4 ending in its bold branch at the bold branch alone, got ${at(v).join(', ')}`);
    assert.match(said(v, 'work.md:57'), /^a branch that ends on no route/);
    assert.match(said(v, 'work.md:73'), /^a branch that ends on a load/);
    assert.match(said(v, 'work.md:77'), /^a branch that ends on no route .* or its `next` taking the work on$/);
  });
});

test('check 20 (steps and sections) — catches a step but the last, a lettered section, a named section entered alone and a reference\'s end ending on no route or on a load; permits the last step, a named case read whole, the frame and the requests, and reports a section ending in its last branch once, at the branch', () => {
  withTemp((dir) => {
    const load = (ref) => `Load **[${ref}](references/${ref})** and follow its instructions as written.`;
    const skill = write(dir, 'skills/ledger-x/SKILL.md', [
      '---', 'name: ledger-x', '---', '', '# X', '',
      '## Instructions', '', load('cases.md'), '', '---', '',
      '## Step 1: Enter', '', load('ordered.md'), '', '→ On return, proceed to **Step 2**.', '', '---', '',
      '## Step 2: Work', '', load('ordered.md'), '', '---', '',
      '## Step 3: Close', '', load('bare.md'), '', '---', '',
      '## At Any Point', '', '### A Request', '', load('cases.md'),
    ]);
    const ordered = write(dir, 'skills/ledger-x/references/ordered.md', [
      '# Ordered', '', ...HEADER, 'What it does.', '', '→ Proceed to **A. First**.', '',
      '## A. First', '', 'Work.', '',
      '## B. Second', '', '#### If not done', '', '→ Return to caller.', '', '#### If done', '', 'Says so.', '',
      '## C. Third', '', 'Load **[cases.md](cases.md)** from **Entered Alone**, and follow its instructions as written.', '', '→ Return to caller.',
    ]);
    const cases = write(dir, 'skills/ledger-x/references/cases.md', [
      '# Cases', '', ...HEADER, 'What each case covers.', '',
      '## Read Whole', '', 'Work.', '',
      '## Entered Alone', '', 'Work.', '',
      '## The Last', '', 'Work.', '', '→ Return to caller.',
    ]);
    const bare = write(dir, 'skills/ledger-x/references/bare.md', ['# Bare', '', ...HEADER, 'One thing to do.', '', 'Done.']);
    const v = checkEndings([skill, ordered, cases, bare]);
    assert.deepStrictEqual(at(v), ['SKILL.md:21', 'bare.md:9', 'cases.md:13', 'ordered.md:11', 'ordered.md:21'], `got ${at(v).join(', ')}`);
    assert.match(said(v, 'SKILL.md:21'), /^a step that ends on a load/);
    assert.match(said(v, 'bare.md:9'), /^a reference that ends on no route/);
    assert.match(said(v, 'cases.md:13'), /^a section that ends on no route/);
  });
});

test('check 46 (reachability) — catches a section no route or load reaches and a reference no load reaches; permits a section reached by a route, a load entering it, a return to it from a reference, a route to the skill and the read on from a section ending on no route, a set of cases read whole, the requests, a skill with no steps, and a reference the engine names', () => {
  withTemp((dir) => {
    const skill = write(dir, 'skills/ledger-x/SKILL.md', [
      '# X', '',
      '## Step 1: Enter', '', 'Load **[ordered.md](references/ordered.md)** and follow its instructions as written.', '', '→ On return, proceed to **Step 2**.', '',
      '## Step 2: Work', '', '→ Proceed to **Step 4**.', '',
      '## Step 3: Never', '', 'Work.', '',
      '## Step 4: Close', '', 'Work.', '',
      '## At Any Point', '', '### A Request', '', 'Load **[cases.md](references/cases.md)** and follow its instructions as written.',
    ]);
    const ordered = write(dir, 'skills/ledger-x/references/ordered.md', [
      '# Ordered', '', ...HEADER, 'What it does.', '',
      '## A. First', '', 'Work, reading on.', '',
      '## B. Second', '', 'Load **[returns.md](returns.md)** and follow its instructions as written.', '', '→ On return, proceed to **D. Fourth**.', '',
      '## C. Third', '', '→ Return to caller.', '',
      '## D. Fourth', '', '→ Return to **[the skill](../SKILL.md)** for **Step 4**.', '',
      '## E. Fifth', '', '→ Return to caller.',
    ]);
    const returns = write(dir, 'skills/ledger-x/references/returns.md', ['# Returns', '', ...HEADER, '→ Return to caller for **E. Fifth**.']);
    const cases = write(dir, 'skills/ledger-x/references/cases.md', ['# Cases', '', ...HEADER, '## One', '', 'Work.', '', '## Two', '', '→ Return to caller.']);
    const orphan = write(dir, 'skills/ledger-x/references/orphan.md', ['# Orphan', '', ...HEADER, '→ Return to caller.']);
    const named = write(dir, 'skills/ledger-shared/references/named.md', ['# Named', '', "*Shared reference. Loaded where an entry's DATA names it.*", '', '---', '', '→ Return to caller.']);
    const field = write(dir, 'skills/ledger-y/SKILL.md', ['# Y', '', '## A Field', '', 'Work.', '', '## Another', '', 'Work.']);
    const v = checkRouteGraph([skill, ordered, returns, cases, orphan, named, field]);
    assert.deepStrictEqual(at(v), ['SKILL.md:13', 'ordered.md:19', 'orphan.md:1'], `got ${at(v).join(', ')}`);
    assert.match(said(v, 'SKILL.md:13'), /^a step no route or load reaches/);
    assert.match(said(v, 'ordered.md:19'), /^a section no route or load reaches/);
    assert.match(said(v, 'orphan.md:1'), /^a reference no load reaches/);
  });
});

test('check 46 (targets) — catches a return to a section one caller lacks and a load entering a named section its file lacks; leaves a lettered one to check 15, and permits a return every caller resolves', () => {
  withTemp((dir) => {
    const skill = write(dir, 'skills/ledger-x/SKILL.md', [
      '# X', '',
      '## Step 1: Enter', '', 'Load **[shared.md](references/shared.md)** and follow its instructions as written.', '', '→ On return, proceed to **Step 2**.', '',
      '## Step 2: Work', '', 'Load **[cases.md](references/cases.md)** from **Absent**, and follow its instructions as written.', '', '→ On return, proceed to **Step 3**.', '',
      '## Step 3: More', '', 'Load **[ordered.md](references/ordered.md)** from **Z. Absent**, and follow its instructions as written.', '', '→ On return, proceed to **Step 4**.', '',
      '## Step 4: Close', '', 'Load **[good.md](references/good.md)** and follow its instructions as written.',
    ]);
    const ordered = write(dir, 'skills/ledger-x/references/ordered.md', [
      '# Ordered', '', ...HEADER, '## A. First', '', 'Load **[shared.md](shared.md)** and follow its instructions as written.', '', '→ Return to caller.', '',
      '## B. Second', '', '→ Return to caller.',
    ]);
    const shared = write(dir, 'skills/ledger-x/references/shared.md', ['# Shared', '', ...HEADER, '→ Return to caller for **B. Second**.']);
    const good = write(dir, 'skills/ledger-x/references/good.md', ['# Good', '', ...HEADER, 'Load **[back.md](back.md)** and follow its instructions as written.', '', '→ Return to caller.', '', '## B. Second', '', '→ Return to caller.']);
    const back = write(dir, 'skills/ledger-x/references/back.md', ['# Back', '', ...HEADER, '→ Return to caller for **B. Second**.']);
    const cases = write(dir, 'skills/ledger-x/references/cases.md', ['# Cases', '', ...HEADER, '## Present', '', '→ Return to caller.']);
    const v = checkRouteGraph([skill, ordered, shared, good, back, cases]);
    assert.deepStrictEqual(at(v), ['SKILL.md:11', 'shared.md:7'], `got ${at(v).join(', ')}`);
    assert.match(said(v, 'SKILL.md:11'), /^a load entering \*\*Absent\*\*, which cases\.md has no heading for/);
    assert.match(said(v, 'shared.md:7'), /^`→ Return to caller for \*\*B\. Second\*\*` — \.\.\/SKILL\.md loads this file and has no \*\*B\. Second\*\*/);
  });
});

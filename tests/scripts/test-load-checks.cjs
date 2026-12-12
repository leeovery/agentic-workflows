'use strict';

// The loads (load-checks.cjs): lint checks 7b, 11 and 12 over temp skills,
// each rule caught where it breaks and each sanctioned shape passed. The
// corpus runs through all three in test-conventions-lint.cjs.
//
// Layer: unit.

require('./hermetic-env.cjs');

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { checkLoadLines, checkLoadFooters, checkInertLoadChrome } = require('./load-checks.cjs');
const { tempSkills } = require('./lint-world.cjs');

const { withTemp, write } = tempSkills('load-checks-');

/** @param {{file: string, line: number, message: string}[]} violations */
const report = (violations) => violations.map((v) => `  ${path.basename(v.file)}:${v.line} — ${v.message}`).join('\n');

test('check 7b (load lines) — catches a load carried mid-sentence, in either case, after a sentence on its line, and after a moment holding another colon; permits one opening its line, after an arrow, a list marker or a bold label, or after its moment\'s colon, a code span\'s dots and colons among it; passes a word ending in load, and skips fences', () => {
  withTemp((dir) => {
    const load = 'Load **[choosing-a-horizon.md](choosing-a-horizon.md)** with names = `{name}` and follow its instructions as written.';
    const lower = load.replace('Load', 'load');
    const bad = write(dir, 'skills/x/a.md', [
      `The horizon is the one they named, else ${load}`,
      `For each they gave none, ${load}`,
      `The horizon is the one they named, else ${lower}`,
      `The person shares a file. ${load}`,
      `Signing off is a pause. Bring the log up to date: ${lower}`,
      `Their word makes it theirs: their replacement, recorded as theirs: ${lower}`,
      `- **A report:** it is read whole. Then: ${lower}`,
      '',
    ]);
    assert.deepStrictEqual(checkLoadLines([bad]).map(({ line }) => line), [1, 2, 3, 4, 5, 6, 7]);

    const good = write(dir, 'skills/x/b.md', [
      load,
      `→ ${load}`,
      `- ${load}`,
      `2. ${load}`,
      `Once it is drawn: ${load}`,
      `Where they named none: ${lower}`,
      `- **A report:** ${lower}`,
      `**If the answer is yes.** ${load}`,
      `Where \`ledger.since\` names a call, or \`a: b\` holds: ${lower}`,
      'Keep the download **[report.md](report.md)** and reload **[map.md](map.md)** as they are.',
      '```',
      `say so. Then ${load}`,
      '```',
      '',
    ]);
    assert.strictEqual(checkLoadLines([good]).length, 0, 'a load opening its line, after an arrow, a list marker, a bold label or its moment, or in a fence, must pass');
  });
});

test('check 11 (the route beneath a load) — catches a bare proceed or return directly beneath a load, to the caller, a section or the skill, a load at its moment and a list of loads among them; permits each On return form, a route below a stop, a bold conditional or further work, and fenced content', () => {
  withTemp((dir) => {
    const load = 'Load **[a.md](references/a.md)** and follow its instructions as written.';
    const file = write(dir, 'skills/workflows-x/SKILL.md', [
      '## Step 1: A', '', load, '', '→ Proceed to **Step 2**.', '',
      '## Step 2: B', '', load, '', '→ On return, proceed to **Step 3**.', '',
      '## Step 3: C', '', '- A report: load **[a.md](references/a.md)** and follow its instructions as written.', '', '→ Proceed to **Step 4**.', '',
      '## Step 4: D', '', load, '', "**STOP.** Wait for the person's answer.", '', '→ Proceed to **Step 5**.', '',
      '## Step 5: E', '', load, '', '**If ready:**', '', '→ Proceed to **Step 6**.', '',
      '## Step 6: F', '', load, '', 'Then say what landed.', '', '→ Proceed to **Step 7**.', '',
      '```markdown', load, '', '→ Proceed to **Step 2**.', '```', '',
      '## Step 7: G', '', load, '', '→ Return to caller.', '',
      '## Step 8: H', '', load, '', '→ Return to **Step 7**.', '',
      '## Step 9: I', '', load, '', '→ Return to **[the skill](../SKILL.md)** for **Step 2**.', '',
      '## Step 10: J', '', load, '', '→ On return, return to caller.', '',
    ].join('\n'));
    const v = checkLoadFooters([file]);
    assert.deepStrictEqual(v.map((x) => x.line), [5, 17, 53, 59, 65], `each bare route beneath a load is caught at its line, got ${report(v)}`);
    assert.match(v[0].message, /^a bare route beneath a load — it opens on `On return,`/);
  });
});

test('check 12 (a marker is earned) — catches a marker, fenced or said, on a step that only loads a reference showing the person nothing at any depth; permits a reference that stops, runs a command, invokes, or speaks of or to the person, at any depth, a step with conditionals or more work, a step with no marker, and an unresolvable or parameterised load', () => {
  withTemp((dir) => {
    write(dir, 'skills/workflows-x/references/inert.md', '# Inert\n\nRead the file and hold its values.\n\nLoad **[deeper.md](deeper.md)** and follow its instructions as written.\n');
    write(dir, 'skills/workflows-x/references/deeper.md', '# Deeper\n\nHold the values.\n');
    write(dir, 'skills/workflows-x/references/stops.md', "# Stops\n\n**STOP.** Wait for the person's answer.\n");
    write(dir, 'skills/workflows-x/references/runs.md', '# Runs\n\n```bash\nnode .claude/skills/workflows-engine/scripts/engine.cjs enter x\n```\n');
    write(dir, 'skills/workflows-x/references/invokes.md', '# Invokes\n\nInvoke `/workflows-y`.\n');
    write(dir, 'skills/workflows-x/references/speaks.md', '# Speaks\n\nTell them what landed.\n');
    write(dir, 'skills/workflows-x/references/nested.md', '# Nested\n\nLoad **[speaks.md](speaks.md)** and follow its instructions as written.\n');
    const step = (n, body) => [`## Step ${n}: S`, '', ...body, '', `→ On return, proceed to **Step ${n + 1}**.`, ''];
    const loads = (ref) => `Load **[${ref}](references/${ref})** and follow its instructions as written.`;
    const fenced = ['```markdown', '**`□ Reading`**', '```', ''];
    const skill = write(dir, 'skills/workflows-x/SKILL.md', [
      ...step(1, [...fenced, loads('inert.md')]),
      ...step(2, ['Say the marker **`▪ Reading`** on a line of its own.', '', loads('inert.md')]),
      ...step(3, [...fenced, loads('stops.md')]),
      ...step(4, [...fenced, loads('runs.md')]),
      ...step(5, [...fenced, loads('invokes.md')]),
      ...step(6, [...fenced, loads('nested.md')]),
      ...step(7, [...fenced, '#### If ready', '', loads('inert.md')]),
      ...step(8, [...fenced, loads('inert.md'), '', 'Then record it.']),
      ...step(9, [loads('inert.md')]),
      ...step(10, [...fenced, loads('gone.md')]),
      ...step(11, [...fenced, 'Load **[{reference}](references/{reference})** and follow its instructions as written.']),
      '## Step 12: End', '',
    ].join('\n'));
    const v = checkInertLoadChrome([skill]);
    assert.deepStrictEqual(v.map((x) => x.line), [4, 13], `each unearned marker is caught at its line, got ${report(v)}`);
    assert.match(v[0].message, /^a marker on a step that only loads references\/inert\.md/);
  });
});

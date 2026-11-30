'use strict';

// ---------------------------------------------------------------------------
// The items of a topic's decided checklist the engine sees part of
// (ledger-engine/scripts/domain/checklist.cjs, over agent-state.cjs's
// `closingPasses` and domain/topic-compliance.cjs), whose `checklist done`
// it refuses while it finds them wanting:
// - the closing pass: refused until a pass has reported on the topic, then
//   while the topic has moved since the latest one read it — a further pass
//   the person's to take, never run unasked — unless they declined it, the
//   mark recording `declined`; a decline taken by no other item;
// - compliance: refused while the state holds a file outside the layout,
//   the unit's state is left uncommitted, or a file the topic's log links
//   is linked from no entry — each named with its way on.
// Every refusal writes and commits nothing.
//
// Layer: verb. World: the ledger suites' unit, a question asked on its note
// window and answered, the decision's and its question's short ids kept,
// and everything committed, built once and copied. A closing pass reports
// as its reader leaves one (pipeline-world.cjs).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const { ok, refusedPristine, writeState, readManifest, statePath, layout, commitAll, fixtureFrom, cleanupFixture } = require('./engine-harness.cjs');
const { createManifest } = require('./discovery-test-utils.cjs');
const { UNIT, SESSION, MADE, NOTE, SPACE, PHASES, ledgerHelpers } = require('./ledger-world.cjs');
const { closingPassRead } = require('./pipeline-world.cjs');

const TOPIC = 'note-window';

/** The world's entries, by name. */
const made = { where: '', opens: '' };

const world = fixtureFrom('decided-items-', (template) => {
  createManifest(template, UNIT, { work_type: 'epic', phases: PHASES });
  const { write } = ledgerHelpers(() => template);
  made.where = write('ask', NOTE, [], { ...MADE, text: 'Where does a new note open?' }).id;
  made.opens = write('decide', NOTE, ['--answers', made.where], { ...MADE, text: 'Under the cursor.', why: 'A note follows the person.' }).id;
  commitAll(template, 'the note window');
}, { kept: made });

/** @type {string} */
let dir;

beforeEach(() => {
  dir = world();
});

afterEach(() => {
  cleanupFixture(dir);
});

const { write } = ledgerHelpers(() => dir);

/** An engine call in the conversation: its response. @param {string[]} argv */
const run = (argv) => ok(dir, argv, { env: SESSION });

/** The decided checklist's item `item` marked done, with `flags`: its answer. @param {string} item @param {string[]} [flags] */
const done = (item, flags = []) => run(['checklist', 'done', 'decided', UNIT, TOPIC, item, ...flags]);

/** The mark refused, writing and committing nothing: its error. @param {string} item @param {string[]} [flags] */
const refused = (item, flags = []) => refusedPristine(dir, ['checklist', 'done', 'decided', UNIT, TOPIC, item, ...flags], { env: SESSION }).error;

/** The item's mark as the unit's manifest keeps it, but the time. @param {string} item */
function markOf(item) {
  const { at, ...mark } = readManifest(dir, UNIT).checklists.decided[TOPIC].items[item];
  assert.strictEqual(typeof at, 'string');
  return mark;
}

/** A question asked on `at` by Claude: its short id. @param {string} at @param {string} text */
const asked = (at, text) => write('ask', at, [], { ...MADE, text }).id;

const MOVED = 'checklist done: closing-pass is not done: note-window has moved since its latest closing pass read it — offer the person another: mark it once a pass changes nothing, or with --declined where they decline one';

describe('the closing pass: offered again, never run unasked', () => {
  it('is refused until a pass has reported on the topic — one dispatched with no report counts for nothing, a decline among them', () => {
    run(['agent', 'dispatch', UNIT, 'discussion', TOPIC, '--kind', 'closing-pass']);
    const none = 'checklist done: closing-pass is not done: no closing pass has reported on note-window — dispatch the closing-pass reader, and mark it once its report is read';

    assert.deepStrictEqual([refused('closing-pass'), refused('closing-pass', ['--declined'])], [none, none]);
  });

  it('is done once a pass reported and the topic has not moved since it read it: a finding, a question asked on another topic, and a question\'s state moving nothing', () => {
    const snaps = asked(NOTE, 'Does a note snap to the grid?');
    closingPassRead(run, UNIT, TOPIC);
    write('find', NOTE, [], { ...MADE, text: 'Most people work on one screen.', how: 'seen in a study', known: 'documented' });
    asked(SPACE, 'Does a note follow its space?');
    run(['ledger', 'state', NOTE, `${snaps}=converging`]);

    done('closing-pass');

    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done' });
  });

  it('once the topic moved since the latest pass read it, is refused, offering another; the person\'s decline marks it, the mark saying so; a further pass that changes nothing marks it plainly', () => {
    closingPassRead(run, UNIT, TOPIC);
    asked(NOTE, 'Does a note snap to the grid?');

    assert.strictEqual(refused('closing-pass'), MOVED);
    done('closing-pass', ['--declined']);
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done', declined: true });

    closingPassRead(run, UNIT, TOPIC);
    done('closing-pass');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done' });
  });

  it('a decline is the closing pass\'s alone: on any other item it is refused', () => {
    assert.strictEqual(refused('decisions-entered', ['--declined']), 'checklist done: decisions-entered takes no --declined — only a pass the person may decline does');
  });
});

describe('compliance: the state as the doors left it', () => {
  it('is done on the state as the doors left it, the topic\'s log uncommitted counting for nothing — the next commit takes it', () => {
    writeState(dir, layout.doc(UNIT, 'discussion', TOPIC), '# Note window\n\nWhere a note opens.\n');

    done('compliance');

    assert.deepStrictEqual(markOf('compliance'), { state: 'done' });
  });

  it('is refused while the state holds a file outside the layout, wherever it is, the unit\'s state is left uncommitted, or a file the topic\'s log links no entry links — each named with its way on — and done once each is put right: the stray removed, the unit committed, the file linked from the entry it informs', () => {
    writeState(dir, layout.assets(UNIT, 'board.md'), '# Board\n');
    writeState(dir, layout.assets(UNIT, 'sketch.md'), '# Sketch\n');
    run(['commit', UNIT, '-m', 'the sketch']);
    writeState(dir, 'notes.md', 'a stray\n');
    writeState(dir, layout.assets(UNIT, 'board.md'), '# Board, changed and uncommitted\n');
    writeState(dir, layout.doc(UNIT, 'discussion', TOPIC), '# Note window\n\nSee [the sketch](../../assets/sketch.md).\n');

    assert.strictEqual(refused('compliance'), [
      'checklist done: compliance is not done: the state holds notes.md, outside Ledger\'s layout — remove it, or move it into the layout',
      `${layout.assets(UNIT, 'board.md')} left uncommitted — commit the unit: engine commit ${UNIT} -m "<message>"`,
      `${TOPIC}'s log links ${layout.assets(UNIT, 'sketch.md')}, which no entry links — link it from the entry it informs: asset add ${UNIT} <path> --entry <id> --status <canonical|reference>`,
    ].join('; '));

    fs.rmSync(statePath(dir, 'notes.md'));
    run(['commit', UNIT, '-m', 'the board']);
    run(['asset', 'add', UNIT, layout.assets(UNIT, 'sketch.md'), '--entry', made.opens, '--status', 'reference']);
    done('compliance');

    assert.deepStrictEqual(markOf('compliance'), { state: 'done' });
  });

  it('a file another topic\'s log links, and no entry, is that topic\'s to link', () => {
    writeState(dir, layout.assets(UNIT, 'dock.md'), '# Dock\n');
    writeState(dir, layout.doc(UNIT, 'discussion', 'space-homing'), '# Space homing\n\nSee [the dock](../../assets/dock.md).\n');
    run(['commit', UNIT, '-m', 'the dock']);

    done('compliance');

    assert.deepStrictEqual(markOf('compliance'), { state: 'done' });
  });
});

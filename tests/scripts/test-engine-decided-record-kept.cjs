'use strict';

// ---------------------------------------------------------------------------
// `record-kept`, the engine's item of a topic's decided checklist, worked
// out at every call and naming its fault with its way on (workflows-engine/
// scripts/domain/record-kept.cjs, through checklist.cjs): a file the
// topic's log links no entry made in the unit links — a replaced one's link
// counting, another unit's file passed over. `compliance`, the read the
// engine cannot make, is Claude's mark alone.
//
// Layer: verb. World: the decided items suites' (decided-items-world.cjs),
// copied for each test. A closing pass reports as its reader leaves one
// (engine-harness.cjs, `closingPassRead`).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const { refusedPristine, writeState, layout, cleanupFixture, closingPassRead } = require('./engine-harness.cjs');
const { UNIT, SESSION, NOTE } = require('./ledger-world.cjs');
const { TOPIC, OTHERS, made, world, itemsHelpers } = require('./decided-items-world.cjs');

/** @type {string} */
let dir;

beforeEach(() => {
  dir = world();
});

afterEach(() => {
  cleanupFixture(dir);
});

const { write, run, mark, markOf, markTheRest, recordKept, logged } = itemsHelpers(() => dir);

describe('record-kept: the record as the doors keep it', () => {
  it('is done where the topic\'s log links nothing no entry links, and compliance is Claude\'s to mark', () => {
    logged('Where a note opens.');

    mark('compliance');

    assert.deepStrictEqual([recordKept().state, markOf('compliance')], ['done', { state: 'done' }]);
  });

  it('is open while a file the topic\'s log links no entry links, named with its way on, and holds the close', () => {
    writeState(dir, layout.assets(UNIT, 'sketch.md'), '# Sketch\n');
    logged('See [the sketch](../../assets/sketch.md).');

    assert.deepStrictEqual(recordKept(), {
      key: 'record-kept',
      text: 'the record kept as the doors keep it: every file the topic\'s log links linked from an entry',
      by: 'engine',
      state: 'open',
      way: `${TOPIC}'s log links ${layout.assets(UNIT, 'sketch.md')}, which no entry links — link it from the entry it informs: asset add ${UNIT} <path> --entry <id> --status <canonical|reference>`,
    });
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    markTheRest();
    assert.strictEqual(refusedPristine(dir, ['checklist', 'close', 'decided', UNIT, TOPIC], { env: SESSION }).error, 'checklist close: decided.note-window has items open: record-kept');
  });

  it('a log linking a spike no entry links finds it; linked from the entry it informs, and edited since, nothing is found', () => {
    const spike = layout.spike(UNIT, '001-frames', 'board.html');
    writeState(dir, spike, '<p>frames</p>\n');
    logged(`See [the board](../../spikes/001-frames/board.html).`);

    assert.strictEqual(recordKept().way, `${TOPIC}'s log links ${spike}, which no entry links — link it from the entry it informs: asset add ${UNIT} <path> --entry <id> --status <canonical|reference>`);
    run(['asset', 'add', UNIT, spike, '--entry', made.opens, '--status', 'reference']);
    writeState(dir, spike, '<p>frames, edited</p>\n');
    assert.strictEqual(recordKept().state, 'done');
  });

  it('counts a link from an entry replaced since: the log linking a file the replaced decision linked finds nothing', () => {
    writeState(dir, layout.assets(UNIT, 'sketch.md'), '# Sketch\n');
    run(['asset', 'add', UNIT, layout.assets(UNIT, 'sketch.md'), '--entry', made.opens, '--status', 'reference']);
    logged('See [the sketch](../../assets/sketch.md).');
    write('replace', NOTE, ['--replaces', made.opens, '--reason', 'changed-mind'], { by: 'person', who_moved_whom: 'person-moved-claude', drops: ['Under the cursor.'], text: 'At the pointer.', why: 'The person wants it so.' });

    assert.strictEqual(recordKept().state, 'done');
  });

  it('finds nothing of what is not the topic\'s: an asset nothing links, kept off the branch on purpose; a peer topic\'s log linking a spike no entry links; and the topic\'s log linking another unit\'s file, which no entry here can link', () => {
    writeState(dir, layout.assets(UNIT, 'loose.md'), '# Loose\n');
    writeState(dir, layout.spike(UNIT, '002-dock', 'dock.md'), '# Dock\n');
    writeState(dir, layout.doc(UNIT, 'discussion', 'space-homing'), '# Space homing\n\nSee [the dock](../../spikes/002-dock/dock.md).\n');
    logged(`See [the rates](${OTHERS}).`);

    assert.strictEqual(recordKept().state, 'done');
  });
});

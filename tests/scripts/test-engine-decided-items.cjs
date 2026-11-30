'use strict';

// ---------------------------------------------------------------------------
// The closing pass of a topic's decided checklist, Claude's to mark, its
// mark refused for what the engine sees (ledger-engine/scripts/domain/
// checklist.cjs, over agent-state.cjs's `closingPasses`): done or skipped
// only once a pass has reported on the topic; done while the topic has not
// moved since the latest pass was dispatched, or where it moved and the
// person declined another, the mark recording `declined`; a decline refused
// where there is nothing to decline, and on any other item; and asked again
// at the close, so a mark gone stale since is marked again, a decline kept
// holding once a later pass changed nothing. Every refusal writes and
// commits nothing.
//
// Layer: verb. World: the decided items suites' (decided-items-world.cjs),
// copied for each test. A closing pass reports as its reader leaves one
// (engine-harness.cjs, `closingPassRead`).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const { refusedPristine, cleanupFixture, closingPassRead } = require('./engine-harness.cjs');
const { UNIT, SESSION, MADE, NOTE, SPACE } = require('./ledger-world.cjs');
const { TOPIC, world, itemsHelpers } = require('./decided-items-world.cjs');

/** @type {string} */
let dir;

beforeEach(() => {
  dir = world();
});

afterEach(() => {
  cleanupFixture(dir);
});

const { write, run, mark, refused, markOf, asked, ownCall, markTheRest } = itemsHelpers(() => dir);

const NO_PASS = 'no closing pass has reported on note-window, and the first is owed — dispatch the closing-pass reader, and mark it once its report is read';
const MOVED = 'note-window has moved since its latest closing pass was dispatched — offer the person another: mark it once a pass changes nothing, or with --declined where they decline one';

describe('the closing pass: offered again, never run unasked', () => {
  it('is refused, done, declined or skipped, until a pass has reported on the topic — one dispatched with no report counts for nothing — and skipped once one has', () => {
    run(['agent', 'dispatch', UNIT, 'discussion', TOPIC, '--kind', 'closing-pass']);

    assert.deepStrictEqual([refused('closing-pass'), refused('closing-pass', ['--declined']), refused('closing-pass', ['--reason', 'One reader ran.'], 'skip')], [
      `checklist done: closing-pass is not done: ${NO_PASS}`, `checklist done: closing-pass is not done: ${NO_PASS}`, `checklist skip: closing-pass is not skipped: ${NO_PASS}`,
    ]);
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass', ['--reason', 'One reader ran.'], 'skip');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'skipped', reason: 'One reader ran.' });
  });

  it('is done once a pass reported and the topic has not moved since it was dispatched: a finding, a question asked on another topic, and a question\'s state moving nothing; a decline there is refused, there being nothing to decline', () => {
    const snaps = asked(NOTE, 'Does a note snap to the grid?');
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    write('find', NOTE, [], { ...MADE, text: 'Most people work on one screen.', how: 'seen in a study', known: 'documented' });
    asked(SPACE, 'Does a note follow its space?');
    run(['ledger', 'state', NOTE, `${snaps}=converging`]);

    assert.strictEqual(refused('closing-pass', ['--declined']), 'checklist done: closing-pass is not done: note-window has not moved since its latest closing pass was dispatched, so there is no further pass to decline — mark it done without --declined');
    mark('closing-pass');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done' });
  });

  it('once the topic moved since the latest pass was dispatched, is refused, offering another; the person\'s decline marks it, the mark saying so; a further pass that changes nothing marks it plainly', () => {
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    asked(NOTE, 'Does a note snap to the grid?');

    assert.strictEqual(refused('closing-pass'), `checklist done: closing-pass is not done: ${MOVED}`);
    mark('closing-pass', ['--declined']);
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done', declined: true });

    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done' });
  });

  it('a mark gone stale is caught at the close: the topic moved after it, the close is refused, naming why, until it is marked again', () => {
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    markTheRest();
    ownCall('Does a note keep its colour?');

    assert.strictEqual(refusedPristine(dir, ['checklist', 'close', 'decided', UNIT, TOPIC], { env: SESSION }).error,
      `checklist close: decided.note-window's closing-pass no longer holds as marked: ${MOVED} — it is marked again once it does`);
    mark('closing-pass', ['--declined']);
    assert.strictEqual(typeof run(['checklist', 'close', 'decided', UNIT, TOPIC]).closed, 'string');
  });

  it('a decline kept holds at the close once a pass run after it changed nothing, the topic standing still since', () => {
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    ownCall('Does a note snap to the grid?');
    mark('closing-pass', ['--declined']);
    markTheRest();
    closingPassRead(dir, UNIT, TOPIC, SESSION);

    assert.strictEqual(typeof run(['checklist', 'close', 'decided', UNIT, TOPIC]).closed, 'string');
  });

  it('a decline is the closing pass\'s alone: on any other item it is refused', () => {
    assert.strictEqual(refused('decisions-entered', ['--declined']), 'checklist done: decisions-entered takes no --declined — only a pass the person may decline does');
  });
});

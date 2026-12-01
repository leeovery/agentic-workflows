'use strict';

// ---------------------------------------------------------------------------
// The closing pass of a topic's decided checklist, Claude's to mark, its
// mark refused for what the engine sees (ledger-engine/scripts/domain/
// checklist.cjs, over agent-state.cjs's `closingPasses`): done or skipped
// only once a pass has reported on the topic, or, two readers lost since
// the topic's last close, skipped or declined as the person closes without
// one — one lost, dispatched once more; done while the topic has
// opened nothing since the latest pass was dispatched — no question asked or
// moved to it, no answer replaced — or where it has and the person declined
// another, the mark recording `declined`; a decline refused where there is
// nothing to decline, and on any other item; and asked again at the close,
// so a mark gone stale since is marked again, a decline kept holding once a
// later pass opened nothing. Every refusal writes and
// commits nothing.
//
// Layer: verb. World: the decided items suites' (decided-items-world.cjs),
// copied for each test. A closing pass reports as its reader leaves one
// (engine-harness.cjs, `closingPassRead`).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const { ok, refusedPristine, cleanupFixture, closingPassRead } = require('./engine-harness.cjs');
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
/** A question asked on the topic and the person's answer to it: one question opened. @param {string} text */
const theirs = (text) => write('decide', NOTE, ['--answers', asked(NOTE, text)], { by: 'person', who_moved_whom: 'none', text: 'Yes.', why: 'It reads well.' });

const LOST_ONCE = 'no closing pass has reported on note-window: its reader was lost — dispatch it once more, and mark it once its report is read';
const LOST_TWICE = 'no closing pass has reported on note-window: 2 of its readers were lost — the person may close without one: skip it, or mark it --declined; or dispatch it once more, and mark it once its report is read';

const OPENED = 'note-window has opened a question or replaced an answer since its latest closing pass was dispatched — offer the person another: mark it once a pass opens nothing, or with --declined where they decline one';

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

  it('with no pass reported, one reader lost — its process gone, no report — is dispatched once more, a skip or a decline refused; two lost, the person may close without one, skipped or declined, never marked done; while none went out, a skip and a decline are refused', () => {
    const lost = () => ok(dir, ['agent', 'dispatch', UNIT, 'discussion', TOPIC, '--kind', 'closing-pass'], { env: { ...SESSION, CLAUDE_PID: '2147483646' } });
    const without = () => [refused('closing-pass', ['--declined']), refused('closing-pass', ['--reason', 'Its reader was lost twice.'], 'skip')];
    const none = without();
    lost();
    const once = [refused('closing-pass'), ...without()];
    lost();

    assert.deepStrictEqual([none, once, refused('closing-pass')], [
      [`checklist done: closing-pass is not done: ${NO_PASS}`, `checklist skip: closing-pass is not skipped: ${NO_PASS}`],
      [`checklist done: closing-pass is not done: ${LOST_ONCE}`, `checklist done: closing-pass is not done: ${LOST_ONCE}`, `checklist skip: closing-pass is not skipped: ${LOST_ONCE}`],
      `checklist done: closing-pass is not done: ${LOST_TWICE}`,
    ]);
    mark('closing-pass', ['--declined']);
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done', declined: true });
    mark('closing-pass', ['--reason', 'Its reader was lost twice.'], 'skip');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'skipped', reason: 'Its reader was lost twice.' });
  });

  it('a reader that ended with no report, closed by the conversation that sent it, is lost as one whose process went: once, dispatched once more; twice, the person closing without one, skipped or declined', () => {
    const ended = () => {
      const { id } = run(['agent', 'dispatch', UNIT, 'discussion', TOPIC, '--kind', 'closing-pass']);
      run(['agent', 'incorporate', UNIT, 'discussion', TOPIC, id]);
    };
    ended();
    const once = refused('closing-pass', ['--declined']);
    ended();

    assert.deepStrictEqual([once, refused('closing-pass')], [`checklist done: closing-pass is not done: ${LOST_ONCE}`, `checklist done: closing-pass is not done: ${LOST_TWICE}`]);
    mark('closing-pass', ['--reason', 'Its reader ended twice with nothing.'], 'skip');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'skipped', reason: 'Its reader ended twice with nothing.' });
  });

  it('readers lost before the topic\'s last close count no more once it opens again: one lost since is dispatched once more', () => {
    const ended = () => {
      const { id } = run(['agent', 'dispatch', UNIT, 'discussion', TOPIC, '--kind', 'closing-pass']);
      run(['agent', 'incorporate', UNIT, 'discussion', TOPIC, id]);
    };
    ended();
    ended();
    mark('closing-pass', ['--declined']);
    markTheRest();
    run(['checklist', 'close', 'decided', UNIT, TOPIC]);
    theirs('Does a note keep its colour?');
    ended();

    assert.strictEqual(refused('closing-pass', ['--declined']), `checklist done: closing-pass is not done: ${LOST_ONCE}`);
  });

  it('is done once a pass reported and the topic has opened nothing since it was dispatched: a finding, a question asked on another topic, a question\'s state, Claude\'s own call landed, a question answered and one moved away opening nothing; a decline there is refused, there being nothing to decline', () => {
    const snaps = asked(NOTE, 'Does a note snap to the grid?');
    const sized = asked(NOTE, 'How big is a new note?');
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    write('find', NOTE, [], { ...MADE, text: 'Most people work on one screen.', how: 'seen in a study', known: 'documented' });
    asked(SPACE, 'Does a note follow its space?');
    run(['ledger', 'state', NOTE, `${snaps}=converging`]);
    ownCall('Does a note keep its colour?');
    write('decide', NOTE, ['--answers', snaps], { by: 'person', who_moved_whom: 'none', text: 'It snaps.', why: 'Tidy.' });
    write('move', NOTE, ['--question', sized, '--to', 'space-homing'], MADE);

    assert.strictEqual(refused('closing-pass', ['--declined']), 'checklist done: closing-pass is not done: note-window has opened nothing since its latest closing pass was dispatched — no question asked or moved to it, no answer replaced — so there is no further pass to decline — mark it done without --declined');
    mark('closing-pass');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done' });
  });

  it('once the topic opened something since the latest pass was dispatched — a question asked on it, one moved to it, or an answer replaced — is refused, offering another; the person\'s decline marks it, the mark saying so; a further pass that opens nothing marks it plainly', () => {
    const answered = write('decide', NOTE, ['--answers', asked(NOTE, 'Does a note float?')], { by: 'person', who_moved_whom: 'none', text: 'It floats.', why: 'Above the rest.' }).id;
    const followed = asked(SPACE, 'Does a note follow its space?');
    /** Whether the mark is refused, offering another, once `opening` ran after a pass. @param {() => void} opening */
    const offered = (opening) => {
      closingPassRead(dir, UNIT, TOPIC, SESSION);
      opening();
      return refused('closing-pass') === `checklist done: closing-pass is not done: ${OPENED}`;
    };

    assert.deepStrictEqual([
      offered(() => asked(NOTE, 'Does a note snap to the grid?')),
      offered(() => write('move', SPACE, ['--question', followed, '--to', TOPIC], MADE)),
      offered(() => write('replace', NOTE, ['--replaces', answered, '--reason', 'changed-mind'], { by: 'person', who_moved_whom: 'none', drops: [], text: 'It sits flat.', why: 'Less clutter.' })),
    ], [true, true, true]);
    mark('closing-pass', ['--declined']);
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done', declined: true });

    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done' });
  });

  it('a mark gone stale is caught at the close: the topic opened a question after it, the close is refused, naming why, until it is marked again', () => {
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    markTheRest();
    theirs('Does a note keep its colour?');

    assert.strictEqual(refusedPristine(dir, ['checklist', 'close', 'decided', UNIT, TOPIC], { env: SESSION }).error,
      `checklist close: decided.note-window's closing-pass no longer holds as marked: ${OPENED} — it is marked again once it does`);
    mark('closing-pass', ['--declined']);
    assert.strictEqual(typeof run(['checklist', 'close', 'decided', UNIT, TOPIC]).closed, 'string');
  });

  it('a decline kept holds at the close once a pass run after it opened nothing, the topic opening nothing since', () => {
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    theirs('Does a note snap to the grid?');
    mark('closing-pass', ['--declined']);
    markTheRest();
    closingPassRead(dir, UNIT, TOPIC, SESSION);

    assert.strictEqual(typeof run(['checklist', 'close', 'decided', UNIT, TOPIC]).closed, 'string');
  });

  it('a decline is the closing pass\'s alone: on any other item it is refused', () => {
    assert.strictEqual(refused('decisions-entered', ['--declined']), 'checklist done: decisions-entered takes no --declined — only a pass the person may decline does');
  });
});

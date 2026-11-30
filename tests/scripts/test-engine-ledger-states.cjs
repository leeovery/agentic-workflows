'use strict';

// ---------------------------------------------------------------------------
// Where a topic's open questions stand in the talk (9.5.6)
// (ledger-engine/scripts/domain/ledger-states.cjs, `engine ledger state`,
// with domain/ledger-fold.cjs's map): several questions stated at once, one
// `stated` line each, appended and committed together; the map reading the
// latest live line stating a question on the topic it stands on since it
// last came onto it, pending where none does, decided once a decision
// answers it; at a discussion topic alone; and every refusal writing and
// committing nothing.
//
// Layer: verb. World: the ledger suites' unit, three questions asked on its
// note window, built once and copied (ledger-world.cjs, `askedWorld`).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const { ok, refusedPristine, stateGit, layout, cleanupFixture } = require('./engine-harness.cjs');

const { UNIT, SESSION, MADE, NOTE, SPACE, askedWorld, ledgerReadHelpers } = require('./ledger-world.cjs');

const { world, asked } = askedWorld('ledger-states-', {
  discovery: { approved_at: '2026-09-30T09:00:00.000Z', items: { 'note-window': {}, 'space-homing': {} } },
  discussion: { items: { 'note-window': { status: 'in-progress' }, 'space-homing': { status: 'in-progress' } } },
}, { frame: 'Does a note have a frame?', snap: 'Does a note snap to the grid?', home: 'Where does a note open?' });

/** @type {string} */
let dir;

beforeEach(() => {
  dir = world();
});

afterEach(() => {
  cleanupFixture(dir);
});

const { write, entries, full, read, decide, reword } = ledgerReadHelpers(() => dir);

/** `ledger state` at `address`, each pair `<id>=<state>`, that must succeed: its response. @param {string} address @param {...string} pairs */
function state(address, ...pairs) {
  return ok(dir, ['ledger', 'state', address, ...pairs], { env: SESSION });
}

/** Each row of the topic's map by its id, with its state. @param {string} [topic] */
function states(topic = 'note-window') {
  return Object.fromEntries(read('map', UNIT, topic).questions.map((/** @type {{id: string, state: string|null}} */ row) => [row.id, row.state]));
}

/** A refusal of `ledger state` with `args`, writing and committing nothing: its error. @param {string[]} args @param {Record<string, string|undefined>} [env] */
function refused(args, env = SESSION) {
  return refusedPristine(dir, ['ledger', 'state', ...args], { env }).error;
}

describe('ledger state (9.5.6)', () => {
  it('states several open questions at once, one line each appended together in one commit of the ledger alone, answering each by its short id with its state', () => {
    const before = entries().length;

    const res = state(NOTE, `${asked.frame}=exploring`, `${asked.snap}=converging`);

    assert.deepStrictEqual(res, { ok: true, states: [{ id: asked.frame, state: 'exploring' }, { id: asked.snap, state: 'converging' }], committed: stateGit(dir, ['rev-parse', '--short', 'HEAD']).trim() });
    const lines = entries().slice(before);
    assert.deepStrictEqual(lines.map(({ v, id, at, ...line }) => line), [
      { event: 'stated', unit: UNIT, topic: 'note-window', phase: 'discussion', session: 'session-1', question: full(asked.frame), state: 'exploring' },
      { event: 'stated', unit: UNIT, topic: 'note-window', phase: 'discussion', session: 'session-1', question: full(asked.snap), state: 'converging' },
    ]);
    assert.strictEqual(stateGit(dir, ['show', '--name-only', '--pretty=format:', 'HEAD']).trim(), layout.ledger);
    assert.strictEqual(stateGit(dir, ['log', '-1', '--format=%s']).trim(), `ledger(${UNIT}): stated ${asked.frame}, ${asked.snap} in note-window`);
  });

  it('draws each open question where its latest line states it, one no line states pending, and a rewording keeping its question\'s state', () => {
    state(NOTE, `${asked.frame}=exploring`, `${asked.snap}=exploring`);
    state(NOTE, `${asked.snap}=converging`);
    assert.deepStrictEqual(states(), { [asked.frame]: 'exploring', [asked.snap]: 'converging', [asked.home]: 'pending' });

    const reworded = reword(NOTE, asked.snap, 'Does a note snap to the grid, or float?');

    assert.deepStrictEqual(states()[reworded], 'converging');
  });

  it('draws a question a decision answers decided, whatever was stated of it, and refuses to state it, naming why', () => {
    state(NOTE, `${asked.frame}=converging`);
    decide(NOTE, asked.frame, 'A thin frame.');

    assert.strictEqual(states()[asked.frame], 'decided');
    assert.match(refused([NOTE, `${asked.frame}=exploring`]), new RegExp(`^ledger state: ${asked.frame} is answered — only an open question is stated; one a decision answers is decided$`));
  });

  it('counts a state for its topic alone: a question moved to another topic starts there pending, and on the map it left stands nowhere in the talk', () => {
    state(NOTE, `${asked.home}=exploring`);

    write('move', NOTE, ['--question', asked.home, '--to', 'space-homing'], MADE);

    assert.strictEqual(states()[asked.home], null);
    assert.strictEqual(states('space-homing')[asked.home], 'pending');
    state(SPACE, `${asked.home}=converging`);
    assert.strictEqual(states('space-homing')[asked.home], 'converging');
  });

  it('a question moved away and back starts pending again: only what is stated since it came back counts', () => {
    state(NOTE, `${asked.home}=converging`);
    write('move', NOTE, ['--question', asked.home, '--to', 'space-homing'], MADE);
    write('move', SPACE, ['--question', asked.home, '--to', 'note-window'], MADE);

    assert.strictEqual(states()[asked.home], 'pending');
    state(NOTE, `${asked.home}=exploring`);
    assert.strictEqual(states()[asked.home], 'exploring');
  });

  it('refuses, writing nothing: no pair, a pair of another shape, a state no line states, a place that is no discussion topic, no session, a question named twice, an entry that is no question, and a question standing on another topic', () => {
    const finding = write('find', NOTE, [], { ...MADE, text: 'Notes float.', how: 'seen in a spike', known: 'spike' }).id;
    const elsewhere = write('ask', SPACE, [], { ...MADE, text: 'Does a space remember its notes?' }).id;

    assert.match(refused([NOTE]), /^Usage: engine ledger state <work-unit>\.discussion\.<topic> <id>=<exploring\|converging>/);
    assert.match(refused([NOTE, asked.frame]), new RegExp(`^ledger state: "${asked.frame}" is no <id>=<state> pair`));
    assert.match(refused([NOTE, `${asked.frame}=decided`]), new RegExp(`^ledger state: ${asked.frame}'s state is exploring or converging, not "decided"`));
    assert.match(refused([NOTE, `${asked.frame}=pending`]), /not "pending" — a question is pending until it is taken up/);
    for (const place of [`${UNIT}.discussion`, `${UNIT}.specification`]) {
      assert.strictEqual(refused([place, `${asked.frame}=exploring`]), 'ledger state: a question\'s state is on a discussion topic\'s map — name the topic: fumi.discussion.<topic>', place);
    }
    assert.match(refused([NOTE, `${asked.frame}=exploring`], {}), /^ledger state: no session to tag the lines with/);
    assert.match(refused([NOTE, `${asked.frame}=exploring`, `${asked.frame}=converging`]), new RegExp(`^ledger state: ${asked.frame} is named twice`));
    assert.match(refused([NOTE, `${finding}=exploring`]), new RegExp(`^ledger state: ${finding}=exploring names ${finding}, a finding — it must name a question$`));
    assert.match(refused([NOTE, `${elsewhere}=exploring`]), new RegExp(`^ledger state: ${elsewhere}=exploring names ${elsewhere}, a question .* — before the spec a topic writes on its own entries alone`));
  });
});

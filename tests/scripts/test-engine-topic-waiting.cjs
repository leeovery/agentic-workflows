'use strict';

// ---------------------------------------------------------------------------
// What waits on a topic, in one read (ledger-engine/scripts/domain/
// topic-waiting.cjs, `topic waiting`): its mailbox, its entries an answer
// replaced since holds against, its experiments reported and not taken in
// or abandoned since its last entry, each by its title, and Claude's calls
// on it no look has
// shown — each as its own read answers it — writing nothing; and its
// refusals.
//
// Layer: verb. World: ledger-world.cjs's fumi, written afresh for each test.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');

const { ok, refusedPristine, statePath, layout, writeState, cleanupFixture } = require('./engine-harness.cjs');
const { createManifest } = require('./discovery-test-utils.cjs');
const { UNIT, SESSION, MADE, NOTE, SPACE, PHASES, ledgerWorld, ledgerHelpers } = require('./ledger-world.cjs');

const TOPIC = 'note-window';

/** @type {string} */
let dir;

beforeEach(() => {
  dir = ledgerWorld('topic-waiting-');
});

afterEach(() => {
  cleanupFixture(dir);
});

const { write, full } = ledgerHelpers(() => dir);

/** A ledger write that must succeed: its short id. @param {string} verb @param {string} address @param {string[]} flags @param {Record<string, unknown>} content */
const written = (verb, address, flags, content) => write(verb, address, flags, content).id;

/** A question asked at `address`: its short id. @param {string} address @param {string} text */
const ask = (address, text) => written('ask', address, [], { ...MADE, text });

/** The topic's experiments, as `records` hold them, measuring `question`, each its report written where it concluded. @param {Record<string, Record<string, unknown>>} records */
function experiments(records) {
  createManifest(dir, UNIT, { work_type: 'epic', phases: { ...PHASES, experiment: { items: { [TOPIC]: { status: 'in-progress', experiments: records } } } } });
  for (const [id, { slug, status }] of Object.entries(records)) {
    if (status === 'concluded') writeState(dir, layout.experiment(UNIT, TOPIC, `${id}-${slug}`, 'report.md'), `# Report — ${id}\n`);
  }
}

/** `topic waiting` on `topic`: its answer. */
function waiting(topic = TOPIC) {
  const { ok: _ok, ...answer } = ok(dir, ['topic', 'waiting', UNIT, topic], { env: SESSION });
  return answer;
}

describe('topic waiting', () => {
  it('answers, in one read, the mail waiting, the entries held against a replaced answer, the experiments reported and not taken in or abandoned since the last entry, and Claude\'s calls no look has shown — each as its own read does — and writes nothing', () => {
    const relied = written('decide', NOTE, ['--answers', ask(NOTE, 'What is a note?')], { by: 'person', who_moved_whom: 'none', text: 'A panel.', why: 'It floats.' });
    const call = written('decide', NOTE, ['--answers', ask(NOTE, 'Does a note snap?'), '--relies-on', relied], { ...MADE, text: 'It snaps.', why: 'Tidy.' });
    written('replace', NOTE, ['--replaces', relied, '--reason', 'changed-mind'], { by: 'person', who_moved_whom: 'none', drops: ['a panel'], text: 'A window.', why: 'It has a frame.' });
    const [opens, sized] = [ask(NOTE, 'Where does a note open?'), ask(NOTE, 'How big is a note?')];
    writeState(dir, layout.cache(UNIT, 'discussion', TOPIC, 'entered.json'), JSON.stringify({ at: '2026-11-01T00:00:00.000Z', first: '2026-11-01T00:00:00.000Z' }));
    experiments({
      E1: { slug: 'open-place', status: 'concluded', question: full(opens) },
      E2: { slug: 'note-size', status: 'abandoned', reason: 'Moot.', abandoned_at: '2026-11-02T00:00:00.000Z', question: full(sized) },
      E3: { slug: 'old-size', status: 'abandoned', reason: 'Moot.', abandoned_at: '2026-10-30T00:00:00.000Z', question: full(sized) },
    });
    writeState(dir, layout.cache('scratch', 'message.md'), '# The note\'s frame\n\nA window has a frame.\n');
    ok(dir, ['topic', 'send', UNIT, TOPIC, '--from', 'space-homing', '--content', statePath(dir, layout.cache('scratch', 'message.md')), '--slug', 'frame']);
    const reads = {
      mail: ok(dir, ['topic', 'mailbox', UNIT, TOPIC]).files,
      affected: ok(dir, ['ledger', 'affected', UNIT, TOPIC]).affected,
      calls: ok(dir, ['ledger', 'since', UNIT, TOPIC]).calls,
    };
    const ledger = fs.readFileSync(statePath(dir, layout.ledger), 'utf8');

    const res = waiting();

    assert.deepStrictEqual(res, {
      unit: UNIT,
      topic: TOPIC,
      ...reads,
      experiments: [
        { id: 'E1', title: 'Open Place', status: 'concluded', report: statePath(dir, layout.experiment(UNIT, TOPIC, 'E1-open-place', 'report.md')) },
        { id: 'E2', title: 'Note Size', status: 'abandoned', report: null },
      ],
    });
    assert.deepStrictEqual([reads.mail.length, reads.affected.map((/** @type {{id: string}} */ e) => e.id), reads.calls.map((/** @type {{id: string}} */ c) => c.id)], [1, [call], [call]]);
    assert.strictEqual(fs.readFileSync(statePath(dir, layout.ledger), 'utf8'), ledger);
  });

  it('names an abandonment through the session the entry that named it opens: since the entry before the topic\'s last, since its last where none is recorded before it, and none where no entry is', () => {
    const sized = ask(NOTE, 'How big is a note?');
    experiments({
      E1: { slug: 'between', status: 'abandoned', reason: 'Moot.', abandoned_at: '2026-11-02T00:00:00.000Z', question: full(sized) },
      E2: { slug: 'within', status: 'abandoned', reason: 'Moot.', abandoned_at: '2026-11-04T00:00:00.000Z', question: full(sized) },
    });
    /** The experiments waiting with the topic's entry stamp `entry`, none where null. @param {Record<string, string>|null} entry */
    const named = (entry) => {
      const file = layout.cache(UNIT, 'discussion', TOPIC, 'entered.json');
      if (entry === null) fs.rmSync(statePath(dir, file), { force: true });
      else writeState(dir, file, JSON.stringify(entry));
      return waiting().experiments.map((/** @type {{id: string}} */ { id }) => id);
    };

    assert.deepStrictEqual([
      named({ at: '2026-11-03T00:00:00.000Z', first: '2026-11-01T00:00:00.000Z', before: '2026-11-01T00:00:00.000Z' }),
      named({ at: '2026-11-05T00:00:00.000Z', first: '2026-11-01T00:00:00.000Z', before: '2026-11-03T00:00:00.000Z' }),
      named({ at: '2026-11-03T00:00:00.000Z', first: '2026-11-03T00:00:00.000Z' }),
      named(null),
    ], [['E1', 'E2'], ['E2'], ['E2'], []]);
  });

  it('names a result reported on a question the topic has closed since, as its close waits on it, until a finding citing its report takes it in; and none whose question has moved elsewhere', () => {
    const [opens, moved] = [ask(NOTE, 'Where does a note open?'), ask(NOTE, 'Does a note sync?')];
    experiments({
      E1: { slug: 'open-place', status: 'concluded', question: full(opens) },
      E2: { slug: 'sync-cost', status: 'concluded', question: full(moved) },
    });
    written('decide', NOTE, ['--answers', opens], { by: 'person', who_moved_whom: 'none', text: 'Top left.', why: 'The person said so.' });
    written('move', NOTE, ['--question', moved, '--to', 'space-homing'], { by: 'person', who_moved_whom: 'none' });
    const report = layout.experiment(UNIT, TOPIC, 'E1-open-place', 'report.md');
    const named = () => waiting().experiments.map((/** @type {{id: string}} */ { id }) => id);

    const closed = named();
    written('find', NOTE, [], { ...MADE, text: 'Top left is found fastest.', how: 'Its report.', known: 'measured', command: 'node run.cjs', result: 'Top left.', cites: [{ path: report, section: 'Results' }] });

    assert.deepStrictEqual([closed, named()], [['E1'], []]);
  });

  it('names an abandonment by the topic its question stands on, that topic\'s entries reading since when — as a reported result is named — and not by the topic whose series holds it', () => {
    const moved = ask(NOTE, 'Does a note sync?');
    experiments({ E1: { slug: 'sync-cost', status: 'abandoned', reason: 'Moot.', abandoned_at: '2026-11-02T00:00:00.000Z', question: full(moved) } });
    written('move', NOTE, ['--question', moved, '--to', 'space-homing'], { by: 'person', who_moved_whom: 'none' });
    const entered = (/** @type {string} */ topic, /** @type {string} */ at) => writeState(dir, layout.cache(UNIT, 'discussion', topic, 'entered.json'), JSON.stringify({ at, first: at }));
    const named = (/** @type {string} */ topic) => waiting(topic).experiments.map((/** @type {{id: string}} */ { id }) => id);

    entered(TOPIC, '2026-11-01T00:00:00.000Z');
    entered('space-homing', '2026-11-03T00:00:00.000Z');
    const afterItsEntry = [named(TOPIC), named('space-homing')];
    entered('space-homing', '2026-11-01T00:00:00.000Z');

    assert.deepStrictEqual([afterItsEntry, named(TOPIC), named('space-homing')], [[[], []], [], [`${TOPIC}/E1`]]);
  });

  it('answers each part empty where nothing waits', () => {
    assert.deepStrictEqual(waiting(), { unit: UNIT, topic: TOPIC, mail: [], affected: [], experiments: [], calls: [] });
  });

  it('refuses a unit or a topic that is not there, and a call that names no topic', () => {
    assert.deepStrictEqual([
      refusedPristine(dir, ['topic', 'waiting', UNIT, 'menu-bar']).error,
      refusedPristine(dir, ['topic', 'waiting', UNIT]).error,
      refusedPristine(dir, ['topic', 'waiting', UNIT, TOPIC, SPACE]).error,
    ], [
      `topic waiting: ${UNIT} has no topic "menu-bar"`,
      'Usage: engine topic waiting <work-unit> <topic>',
      'Usage: engine topic waiting <work-unit> <topic>',
    ]);
    assert.match(refusedPristine(dir, ['topic', 'waiting', 'nowhere', TOPIC]).error, /nowhere/);
  });
});

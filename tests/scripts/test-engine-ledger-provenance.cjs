'use strict';

// ---------------------------------------------------------------------------
// What an entry says of where it came from
// (workflows-engine/scripts/domain/ledger-events.cjs, written by
// domain/ledger-write.cjs, folded by domain/ledger-fold.cjs and read by
// domain/ledger-read.cjs): who decided a decision — the person, Claude, the
// person handing it over, the builder, or carried over, who decided it
// unrecorded — how a finding is known, a measurement with the command run
// and its result, the sections each entry cites, and the files linked from
// an entry, each with its latest live status and, apart from it, its lift
// into the project.
//
// Layer: verb. World: a project with its state worktree from the fixture
// library, the work unit's manifest written there; the asset links appended
// in process, so the fold is read apart from the verb that writes them,
// which never tags a link elsewhere than its entry (test-engine-asset.cjs).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { ok, stateGit, statePath, layout, cleanupFixture } = require('./engine-harness.cjs');

const SCRIPTS = path.join(__dirname, '../../skills/workflows-engine/scripts');
const { appendEntry } = require(path.join(SCRIPTS, 'domain/ledger.cjs'));

const { UNIT, SESSION, SESSION_ID, MADE, NOTE, ids, ledgerHelpers, ledgerReadHelpers, ledgerWriteHelpers, ledgerWorld } = require('./ledger-world.cjs');
const { labelling } = require('./labels.cjs');

const PERSON = Object.freeze({ by: 'person', who_moved_whom: 'none' });
const CITES = Object.freeze([{ path: `${UNIT}/discussion/note-window.md`, section: 'Session 1 — 2026-10-30' }]);

/** @type {string} */
let dir;

beforeEach(() => {
  dir = ledgerWorld('ledger-provenance-');
});

afterEach(() => {
  cleanupFixture(dir);
});

const { write, ask, find, decide, read, rawLines, full, line, mint } = ledgerReadHelpers(() => dir);
const { refused } = ledgerWriteHelpers(() => dir);
const { carriedOver, handedOver } = ledgerHelpers(() => dir);

/** Who decided each answer on the note window's map, by its `by` and `given`. */
function answeredBy() {
  return read('map', UNIT, 'note-window').questions.map((/** @type {{answers: Record<string, unknown>[]}} */ row) => row.answers.map((a) => [a.by, a.given]));
}

describe('who decided (9.2.14–9.2.16, 21.6.5)', () => {
  it('9.S4, 9.S44: lands the person\'s decision — the scope call agreed after the opening among them — through the verb as their own, and the record shows it by its short id, decided by the person', () => {
    const scope = ask(NOTE, 'What does the note window cover?');

    const decided = write('decide', NOTE, ['--answers', scope], { ...PERSON, text: 'The window and its frame.', why: 'Where it opens is space homing\'s.' }, { ...SESSION, ...labelling('What does the note window cover?', 'scope') }).id;

    assert.ok(full(decided).startsWith(decided) && decided.length < full(decided).length, `${decided} is no short id`);
    const [shown] = read('record', UNIT, 'note-window').decisions;
    assert.deepStrictEqual([shown.id, shown.by, shown.given, shown.kind], [decided, 'person', 'own', 'scope']);
  });

  it('9.S7: reads "your call" as Claude\'s answer handed over and "don\'t care" as the builder\'s, Claude\'s calls both, as a raise\'s answer lands them, and one the migration carried over as Claude\'s line, no call — never the person\'s, whose decision given any way but their own is refused', () => {
    const handed = handedOver(NOTE, { answers: ask(NOTE, 'Does a note snap to the grid?'), text: 'Notes snap to an 8-point grid.' });
    const builders = handedOver(NOTE, { answers: ask(NOTE, 'What radius are a note\'s corners?'), text: 'Ten points.', given: 'dont-care' });
    carriedOver(NOTE, ask(NOTE, 'Does a note dim when idle?'), 'Notes dim after a minute.');
    const open = ask(NOTE, 'Is a note a window?');

    for (const given of ['your-call', 'dont-care', 'carried']) {
      refused('decide', NOTE, ['--answers', open], { ...PERSON, text: 'A panel.', why: 'Lighter.', given },
        new RegExp(`^ledger decide: the person's decision is given ${given} — the person's own is given own, and what they hand over, or what is carried over, is Claude's line, by claude$`));
    }
    assert.deepStrictEqual(answeredBy(), [[['claude', 'your-call']], [['claude', 'dont-care']], [['claude', 'carried']], []]);
    assert.deepStrictEqual(ids(read('since', UNIT, 'note-window').calls), [handed, builders]);
  });

  it('refuses Claude\'s decision given as one the person handed over, decided or replacing, appending nothing: a handover lands only through the raise they answered, which puts to them what always comes to them', () => {
    const open = ask(NOTE, 'Is a note a window?');
    const claudes = decide(NOTE, ask(NOTE, 'Does a note float?'), 'It floats.');

    for (const given of ['your-call', 'dont-care']) {
      const said = (/** @type {string} */ verb) => new RegExp(`^ledger ${verb}: the decision is given ${given} — a call the person hands over lands only through the raise they answered, raise answer --dont-care, with --handed where they handed it over unseen; Claude's own call is given own$`);
      refused('decide', NOTE, ['--answers', open], { ...MADE, text: 'A panel.', why: 'Lighter.', given }, said('decide'));
      refused('replace', NOTE, ['--replaces', claudes, '--reason', 'changed-mind'], { ...MADE, drops: [], text: 'It sinks.', why: 'Heavier.', given }, said('replace'));
    }
  });

  it('refuses Claude\'s decision carried over outside the migration, which would hide a call from the trust log, appending nothing — the migration\'s side is test-migration-directives.cjs\'s', () => {
    refused('decide', NOTE, ['--answers', ask(NOTE, 'Does a note dim when idle?')], { ...MADE, text: 'Notes dim after a minute.', why: 'Quiet.', given: 'carried' },
      /^ledger decide: the decision is given carried — a decision is carried over only by the migration, while it runs; Claude's own call is given own$/);
  });
});

describe('how a finding is known (9.2.12, 9.9.7)', () => {
  it('9.S6, 9.S62: shows a fact measured in the topic, and one measured in the conversation with no experiment, in the record\'s findings beside its decisions, each saying how it is known — its kind, in words, the command run and its result — and when', () => {
    const measured = find(NOTE, 'A panel opens in 4 ms.', [], { how: 'timed the open', known: 'measured', command: 'swift run bench open', result: 'median 4.1 ms over 50 runs' });
    const exploratory = find(NOTE, 'A sheet opens in 9 ms.', [], { how: 'timed once in the conversation', known: 'exploratory', command: 'swift run bench sheet', result: '9.3 ms' });
    const decided = decide(NOTE, ask(NOTE, 'Is a note a panel?'), 'A panel.', ['--relies-on', measured]);

    const record = read('record', UNIT, 'note-window');

    assert.deepStrictEqual(record.findings.map((/** @type {Record<string, unknown>} */ f) => [f.id, f.known, f.how, f.command, f.result, f.at]), [
      [measured, 'measured', 'timed the open', 'swift run bench open', 'median 4.1 ms over 50 runs', line(measured).at],
      [exploratory, 'exploratory', 'timed once in the conversation', 'swift run bench sheet', '9.3 ms', line(exploratory).at],
    ]);
    assert.deepStrictEqual(ids(record.decisions), [decided]);
  });

  it('refuses a finding saying no kind, a measurement — measured, or exploratory — without the command run and its result, and a command without its result or a result without its command, appending nothing', () => {
    const fact = { ...MADE, text: 'A panel opens in 4 ms.', how: 'timed the open' };

    refused('find', NOTE, [], fact, /^ledger find: the content needs known$/);
    refused('find', NOTE, [], { ...fact, known: null }, /^ledger find: the content's known is null — a finding written now says how it is known$/);
    refused('find', NOTE, [], { ...fact, known: 'measured' }, /^ledger find: a measured finding records the command run and its result — the content needs command and result$/);
    refused('find', NOTE, [], { ...fact, known: 'exploratory' }, /^ledger find: an exploratory finding records the command run and its result — the content needs command and result$/);
    refused('find', NOTE, [], { ...fact, known: 'exploratory', command: 'swift run bench open' }, /^ledger find: a finding's command comes with its result — the content gives a command and no result$/);
    refused('find', NOTE, [], { ...fact, known: 'documented', result: '4.1 ms' }, /^ledger find: a finding's command comes with its result — the content gives a result and no command$/);
  });
});

describe('what an entry cites (21.6.3, 21.6.4)', () => {
  it('carries the sections an entry of each kind cites as written — a question, a finding, a decision and a replacement — none where it cites none, and refuses a citation that is no path from the state root and a heading in it', () => {
    const spec = [...CITES, { path: `${UNIT}/specification/notes/specification.md`, section: 'Windows' }];
    const asked = write('ask', NOTE, [], { ...MADE, text: 'Is a note a window?', cites: CITES }).id;
    const found = find(NOTE, 'Panels float.', [], { cites: CITES });
    const decided = decide(NOTE, asked, 'A panel.', [], { cites: spec });
    const snapping = ask(NOTE, 'Does a note snap?');
    const plain = decide(NOTE, snapping, 'Notes snap.');
    const changed = write('replace', NOTE, ['--replaces', plain, '--reason', 'changed-mind'], { ...MADE, drops: ['snap'], text: 'Notes float free.', why: 'Free.', cites: CITES }).id;

    const record = read('record', UNIT, 'note-window');
    const cited = (/** @type {Record<string, unknown>[]} */ shown) => shown.map((e) => [e.id, e.cites]);
    assert.deepStrictEqual([...cited(record.questions), ...cited(record.findings), ...cited(record.decisions)], [
      [asked, CITES], [snapping, []], [found, CITES], [decided, spec], [changed, CITES],
    ]);
    assert.deepStrictEqual(record.decisions[1].replaced.map((/** @type {Record<string, unknown>} */ e) => [e.id, e.cites]), [[plain, []]]);
    const unplain = ['../notes.md', '/notes.md', './notes.md', 'fumi//notes.md', 'fumi/./notes.md', 'fumi/notes/'].map((at) => ({ path: at, section: 'Windows' }));
    for (const cite of [...unplain, { path: 'notes.md' }, { path: 'notes.md', section: 'Windows', line: 3 }, { path: 'notes.md', section: '' }]) {
      refused('ask', NOTE, [], { ...MADE, text: 'Is a note a sheet?', cites: [cite] }, /^ledger ask: the content's cites is not a list of a citation, \{path, section\}: a path from the state root and a heading$/);
    }
  });
});

describe('the files an entry links (9.10.5–9.10.7, 9.10.16)', () => {
  const NOTE_AT = Object.freeze({ unit: UNIT, topic: 'note-window' });

  /**
   * A link from `entry` to `file` where `at` says, giving the status and
   * the lift `gives` names.
   * @param {string} entry @param {string} file @param {{status?: string, into?: string}} gives @param {{unit: string, topic: string}} [at]
   */
  function link(entry, file, { status = null, into = null }, at = NOTE_AT) {
    return appendEntry(statePath(dir), { event: 'asset', ...at, phase: 'discussion', session: SESSION_ID, entry: full(entry), path: file, status, into }, []);
  }

  /** `link`, committed. @param {Parameters<typeof link>} args */
  function linked(...args) {
    link(...args);
    stateGit(dir, ['add', layout.ledger]);
    stateGit(dir, ['commit', '-q', '-m', 'state: a file linked']);
  }

  it('folds the links per entry and file, in the order each file was first linked: the latest live status, and apart from it the latest live lift, which a status after it never undoes; a link made in a unit since cancelled stands no more, and a link is no entry of any record or map', () => {
    mint();
    const asked = ask(NOTE, 'What does a note look like?');
    const decided = decide(NOTE, asked, 'A frameless panel.');
    const mock = `${UNIT}/assets/note-mock.png`;
    const frame = `${UNIT}/spikes/001-frame/Frame.swift`;
    linked(decided, mock, { status: 'reference' });
    linked(decided, frame, { status: 'reference' });
    linked(decided, mock, { status: 'canonical' });
    linked(decided, frame, { into: 'Sources/Note/Frame.swift' });
    linked(decided, frame, { status: 'canonical' }, { unit: 'mint', topic: 'mint' });

    const record = read('record', UNIT, 'note-window');

    assert.deepStrictEqual(record.decisions[0].assets, [{ path: mock, status: 'canonical', into: null }, { path: frame, status: 'canonical', into: 'Sources/Note/Frame.swift' }]);
    assert.deepStrictEqual([ids(record.questions), ids(record.findings), ids(record.decisions), ids(read('map', UNIT, 'note-window').questions)], [[asked], [], [decided], [asked]]);
    ok(dir, ['workunit', 'cancel', 'mint']);
    assert.deepStrictEqual(read('record', UNIT, 'note-window').decisions[0].assets, [{ path: mock, status: 'canonical', into: null }, { path: frame, status: 'reference', into: 'Sources/Note/Frame.swift' }]);
  });

  it('refuses a link that gives neither a status nor a lift, a status that is neither canonical nor reference, and a path or a lift not written plain, appending nothing', () => {
    const decided = decide(NOTE, ask(NOTE, 'What does a note look like?'), 'A frameless panel.');
    const before = rawLines();
    const unplain = ['./a.png', 'fumi//a.png', 'fumi/./a.png', 'fumi/assets/', '/fumi/a.png', 'fumi/../a.png'];

    assert.throws(() => link(decided, 'fumi/assets/a.png', {}), { message: 'an asset link gives a status, a lift into the project, or both' });
    assert.throws(() => link(decided, 'fumi/assets/a.png', { status: 'lifted' }), { message: 'its status is not one of canonical, reference, or null' });
    for (const at of unplain) {
      assert.throws(() => link(decided, at, { status: 'reference' }), { message: 'its path is not a path from the state root, written plain: no part of it empty, . or ..' }, at);
      assert.throws(() => link(decided, 'fumi/assets/a.png', { into: at }), { message: 'its into is not a path in the project from its root, written plain: no part of it empty, . or .., or null' }, at);
    }
    assert.deepStrictEqual(rawLines(), before);
  });
});

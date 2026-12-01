'use strict';

// ---------------------------------------------------------------------------
// The ledger's write verbs (ledger-engine/scripts/domain/ledger-write.cjs)
// around what each writes: `engine ledger ask|find|decide|replace|hold|move|
// merge` tagging each event with its unit, topic, phase and session, and
// committing the ledger to the state branch; its content as JSON on stdin,
// several questions asked at once as an array, several decisions too, each
// carrying its own links, an array refused whole where a later decision
// meets a question replaced while it waited on the lock, and its links as
// flags, each naming an entry by a prefix of its id that the engine
// resolves to the full id; the writer lock taken by the verb itself, a
// refusal it needs no ledger for answering while a peer holds it; a topic
// cancelled or removed while a write waited on the lock taking nothing; and a
// ledger changed outside the engine stopping the next write, showing the line
// found. Each verb's line and its refusals are test-engine-ledger-verbs.cjs's;
// two processes appending at once, test-engine-ledger-append-race.cjs's; a
// removal racing a write on its topic, test-engine-topic-map.cjs's; what the
// writes tell the trust log, test-engine-ledger-trust.cjs's.
//
// Layer: verb. World: a project with its state worktree from the fixture
// library, the work unit's manifest written there, built once and copied. A
// `git` first on PATH plays a commit git refuses.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const {
  git, lockAttempts, ok, output, refuses, head, stateGit, statePath, layout, cleanupFixture,
} = require('./engine-harness.cjs');
const { createManifest } = require('./discovery-test-utils.cjs');

const SCRIPTS = path.join(__dirname, '../../skills/ledger-engine/scripts');
const { LEDGER_VERSION, validEvent } = require(path.join(SCRIPTS, 'domain/ledger-events.cjs'));
const { newId, shortIds } = require(path.join(SCRIPTS, 'domain/ledger-ids.cjs'));
const { withStateLock, commitState } = require(path.join(SCRIPTS, 'domain/state-worktree.cjs'));
const { processStartTime } = require(path.join(SCRIPTS, 'kernel/process.cjs'));

const {
  UNIT, SESSION_ID, SESSION, MADE, NOTE, SPACE, WRITE_PHASES, ledgerWriteHelpers, writtenWorld,
} = require('./ledger-world.cjs');

const { world } = writtenWorld('ledger-write-', WRITE_PHASES, () => ({}));

/** @type {string} */
let dir;

beforeEach(() => {
  dir = world();
});

afterEach(() => {
  cleanupFixture(dir);
});

const { write, ledgerText, entries, full, assertLast, assertAnswered, refused, ask, find, decide, oneOfEach } = ledgerWriteHelpers(() => dir);

describe('tags (5.2.3)', () => {
  it('tags an entry made at the unit\'s level with its unit, phase and session, and no topic', () => {
    const res = write('ask', `${UNIT}.specification`, [], { ...MADE, text: 'Which macOS releases does the spec cover?' });

    const id = assertLast('asked', { phase: 'specification', topic: null }, { ...MADE, text: 'Which macOS releases does the spec cover?', part_of: null, relies_on: [], cites: [], task: null, from_before: null, lean: null });
    assertAnswered(res, id);
  });

  it('refuses a write with no session id, appending nothing', () => {
    ask();
    refused('ask', NOTE, [], { ...MADE, text: 'Whose session?' }, /^ledger ask: no session to tag the entry with — CLAUDE_CODE_SESSION_ID is not set$/, { CLAUDE_CODE_SESSION_ID: undefined });
    refused('ask', NOTE, [], { ...MADE, text: 'Whose session?' }, /no session to tag the entry with/, { CLAUDE_CODE_SESSION_ID: '' });
  });

  it('names where a write is made in the engine\'s dot-path, refusing a unit that does not exist, a topic with no item in the phase, a phase that is none, and a path of another shape', () => {
    const content = { ...MADE, text: 'Where?' };
    refused('ask', 'mint.discussion.note-window', [], content, /^ledger ask: there is no work unit "mint"$/);
    refused('ask', `${UNIT}.discussion.menu-bar`, [], content, /^ledger ask: fumi has no topic "menu-bar" in discussion$/);
    refused('ask', `${UNIT}.experiment.note-window`, [], content, /^ledger ask: fumi has no topic "note-window" in experiment$/);
    refused('ask', `${UNIT}.discussion.__proto__`, [], content, /^ledger ask: fumi has no topic "__proto__" in discussion$/);
    refused('ask', `${UNIT}.talk.note-window`, [], content, /^ledger ask: "talk" is no phase — one of discovery, experiment, /);
    for (const address of [UNIT, `${UNIT}.discussion.note-window.x`, `${UNIT}..note-window`, `.discussion`]) {
      refused('ask', address, [], content, /names no place to write — <work-unit>\.<phase>\.<topic>, or <work-unit>\.<phase> at the unit's level$/);
    }
  });

  it('takes a phase the unit\'s work type has, or discovery, refusing another (4.11.2)', () => {
    createManifest(dir, 'mend', { work_type: 'bugfix', phases: { investigation: { items: { mend: { status: 'in-progress' } } } } });
    const content = { ...MADE, text: 'Which phase?' };

    for (const address of [`${UNIT}.investigation`, `${UNIT}.investigation.note-window`]) {
      refused('ask', address, [], content,
        /^ledger ask: fumi has no investigation phase — its work type, epic, has discovery, experiment, discussion, specification, implementation, review$/);
    }
    refused('ask', 'mend.discussion.mend', [], content, /^ledger ask: mend has no discussion phase — its work type, bugfix, has discovery, investigation, specification, implementation, review$/);

    write('ask', 'mend.investigation.mend', [], content);
    assert.deepStrictEqual([entries().at(-1).unit, entries().at(-1).phase, entries().at(-1).topic], ['mend', 'investigation', 'mend']);
    const found = { ...MADE, text: 'Notes sync through iCloud.', how: 'read Sync.swift', known: 'read' };
    write('find', `${UNIT}.discovery.menu-bar`, [], found);
    write('find', `${UNIT}.discovery`, [], found);
    assert.deepStrictEqual(entries().slice(-2).map((e) => [e.phase, e.topic]), [['discovery', 'menu-bar'], ['discovery', null]]);
  });

  it('refuses a topic from the spec on, where everything is the unit\'s (4.11.2, 5.2.3)', () => {
    createManifest(dir, UNIT, {
      work_type: 'epic',
      phases: {
        discussion: { items: { 'note-window': { status: 'completed' } } },
        specification: { items: { 'note-window': { status: 'in-progress' } } },
        review: { items: { 'note-window': { status: 'in-progress' } } },
      },
    });
    for (const phase of ['specification', 'review']) {
      refused('ask', `${UNIT}.${phase}.note-window`, [], { ...MADE, text: 'Which topic?' },
        new RegExp(`^ledger ask: a topic exists only before the spec, and ${phase} is the unit's — write at fumi\\.${phase}$`));
    }
  });
});

describe('content and links', () => {
  it('takes the content as one JSON object on stdin: refuses none, another value, a link, what the engine gives, a field the event does not hold, a field it needs left out, and a field of the wrong type', () => {
    const question = ask().id;
    const flags = ['--answers', question];
    const decision = { ...MADE, text: 'Floating.', why: 'Furniture.' };
    refused('decide', NOTE, flags, '', /^ledger decide: the entry's content comes on stdin as a JSON object, and stdin holds no JSON — /);
    refused('decide', NOTE, flags, '{"by":', /stdin holds no JSON/);
    refused('decide', NOTE, flags, '"Floating."', /comes on stdin as a JSON object, not "Floating\."$/);
    refused('decide', NOTE, flags, { ...decision, answers: question }, /^ledger decide: the content carries answers, a link — a link is given as a flag \(--answers\), never in the content$/);
    refused('decide', NOTE, flags, { ...decision, relies_on: [] }, /the content carries relies_on, a link — a link is given as a flag \(--relies-on\)/);
    refused('ask', NOTE, [], { ...MADE, text: 'Q?', replaces: question }, /^ledger ask: the content carries replaces, a link — a link is given as a flag, never in the content$/);
    for (const assigned of ['v', 'id', 'event', 'unit', 'topic', 'phase', 'session', 'at', 'of', 'unchecked', 'kind', 'hard_to_undo']) {
      refused('decide', NOTE, flags, { ...decision, [assigned]: 'mine' }, new RegExp(`^ledger decide: the content carries ${assigned}, which the engine gives$`));
    }
    refused('decide', NOTE, flags, { ...decision, how: 'documented' }, /^ledger decide: the content has no field how — it holds by, who_moved_whom, text, why, rules_out, product_wide, sealed, alternatives, evidence, given, cites$/);
    refused('decide', NOTE, flags, { by: 'claude', who_moved_whom: 'none', text: 'Floating.' }, /^ledger decide: the content needs why$/);
    refused('decide', NOTE, flags, { who_moved_whom: 'none', text: 'Floating.', why: 'Furniture.' }, /^ledger decide: the content needs by$/);
    refused('find', NOTE, [], { ...MADE, text: 'A fact.' }, /^ledger find: the content needs how$/);
    refused('replace', NOTE, ['--replaces', question, '--reason', 'changed-mind'], { ...MADE, text: 'Q?' }, /^ledger replace: the content needs drops$/);
    refused('decide', NOTE, flags, { ...decision, rules_out: 'a title bar' }, /^ledger decide: the content's rules_out is not a list of non-empty text$/);
    refused('decide', NOTE, flags, { ...decision, by: 'review' }, /^ledger decide: the content's by is not one of person, claude$/);
    refused('replace', NOTE, ['--replaces', question, '--reason', 'changed-mind'], { ...MADE, drops: [], text: 'Q?', why: 'A question has no why.' }, /^ledger replace: the content has no field why — it holds by, who_moved_whom, drops, text, cites, from_before, lean$/);
  });

  it('reads a citation\'s path given from the project, led by the state\'s folder, from the state root, as every citation\'s path is; one left plain, or not a path at all, as given', () => {
    const log = `${UNIT}/topics/note-window/log.md`;
    write('find', NOTE, [], { ...MADE, text: 'Notes float.', how: 'by hand', known: 'read', cites: [{ path: `.ledger/${log}`, section: 'Floating' }, { path: log, section: 'Size' }] });
    refused('find', NOTE, [], { ...MADE, text: 'Notes snap.', how: 'by hand', known: 'read', cites: [{ path: '.ledger/../x.md', section: 'Snap' }] }, /^ledger find: the content's cites is not a list of /);

    assert.deepStrictEqual(entries().at(-1).cites, [{ path: log, section: 'Floating' }, { path: log, section: 'Size' }]);
  });

  it('takes the links as flags: refuses a flag the verb does not take, one with no value, one given twice that takes one, a required one left out, and anything but one dot-path', () => {
    const question = ask().id;
    const content = { ...MADE, text: 'Q?' };
    refused('ask', NOTE, ['--answers', question], content, /^ledger ask takes no --answers — Usage: engine ledger ask <work-unit>\.<phase>\[\.<topic>\] \[--part-of <id>\] \[--relies-on <id> …\]/);
    refused('ask', NOTE, ['--part-of'], content, /^ledger ask: --part-of takes <id> — Usage: /);
    refused('ask', NOTE, ['--part-of', '--relies-on', question], content, /^ledger ask: --part-of takes <id>/);
    refused('ask', NOTE, ['--part-of', question, '--part-of', question], content, /^ledger ask takes one --part-of — Usage: /);
    refused('hold', NOTE, ['--entry', question], {}, /^ledger hold needs --after <id> — Usage: engine ledger hold <work-unit>\.<phase>\[\.<topic>\] --entry <id> --after <id>/);
    refuses(dir, ['ledger', 'ask'], { env: SESSION, stdin: JSON.stringify(content) });
    refused('ask', NOTE, [SPACE], content, /^Usage: engine ledger ask /);
    assert.match(refuses(dir, ['ledger', 'note'], { env: SESSION }).error, /^Usage: engine ledger <ask\|find\|decide\|replace\|hold\|move\|merge\|state\|record\|map\|product\|affected\|since\|shown\|earlier\|late-check\|carry\|settle> …\nledger ask [^]*\nledger state [^]*\nledger record [^]*\nledger shown [^]*\nledger earlier [^]*\nledger late-check [^]*\nledger carry [^]*\nledger settle /);
  });

  it('resolves each link from any prefix of four characters or more to the full id, and shows an id by its shortest prefix no other id shares', () => {
    const question = ask();
    assert.strictEqual(question.id.length, 6);
    const finding = find().id;
    const id = full(question.id);

    decide(id.slice(0, 4), {});
    assert.strictEqual(entries().at(-1).answers, id);
    write('decide', NOTE, ['--answers', id, '--relies-on', finding.slice(0, 5), '--relies-on', full(finding)], { ...MADE, text: 'Floating.', why: 'Furniture.' });
    assert.deepStrictEqual([entries().at(-1).answers, entries().at(-1).relies_on], [id, [full(finding)]], 'two prefixes of one id name it once');
  });

  it('refuses a link the ledger\'s ids do not resolve, naming the verb and the flag, and names an entry it refuses by its short form', () => {
    const twin = 'Tw1nTw1n';
    const [a, b] = [`${twin}a${newId().slice(0, 12)}`, `${twin}b${newId().slice(0, 12)}`];
    const lines = [a, b].map((id) => JSON.stringify(validEvent({
      v: LEDGER_VERSION, id, event: 'found', unit: UNIT, topic: 'note-window', phase: 'discussion', session: SESSION_ID, at: '2026-10-27T09:00:00Z',
      ...MADE, text: `Found ${id}.`, how: 'by hand', relies_on: [], product_wide: false, known: 'read', command: null, result: null, cites: [], task: null,
    })));
    fs.writeFileSync(statePath(dir, layout.ledger), `${lines.join('\n')}\n`);
    withStateLock(statePath(dir), () => commitState(statePath(dir), [layout.ledger], 'state: two findings'));
    const content = { ...MADE, text: 'Floating.', why: 'Furniture.' };

    refused('decide', NOTE, ['--answers', 'Zz9Zz9'], content, /^ledger decide --answers: no ledger entry's id begins "Zz9Zz9"$/);
    refused('decide', NOTE, ['--answers', `${twin}a`], content, /^ledger decide --answers names Tw1nTw1na, a finding — it must name a question$/);
    refused('find', NOTE, ['--relies-on', a, '--relies-on', 'Zz9Zz9'], { ...MADE, text: 'A fact.', how: 'by hand', known: 'read' }, /^ledger find --relies-on: no ledger entry's id begins "Zz9Zz9"$/);
  });

  it('refuses a link to an entry of a kind it does not take, or to an event that is no entry', () => {
    const { q, f, d, r, m } = oneOfEach();
    const content = { ...MADE, text: 'Floating.', why: 'Furniture.' };
    refused('decide', NOTE, ['--answers', d], content, new RegExp(`^ledger decide --answers names ${d}, a decision — it must name a question$`));
    refused('ask', NOTE, ['--part-of', f], { ...MADE, text: 'Q?' }, new RegExp(`^ledger ask --part-of names ${f}, a finding — it must name a question$`));
    refused('find', NOTE, ['--relies-on', m], { ...MADE, text: 'A fact.', how: 'by hand', known: 'read' }, new RegExp(`^ledger find --relies-on names ${m}, a moved event — it must name an entry$`));
    refused('replace', NOTE, ['--replaces', m, '--reason', 'was-wrong'], { ...MADE, drops: [] }, new RegExp(`^ledger replace --replaces names ${m}, a moved event — it must name an entry$`));
    refused('replace', NOTE, ['--replaces', q, '--reason', 'was-wrong', '--cause', m], { ...MADE, drops: [], text: 'Q?' }, /--cause names \w+, a moved event — it must name an entry$/);
    refused('hold', NOTE, ['--entry', f, '--after', d], MADE, new RegExp(`^ledger hold --after names ${d}, a decision — it must name a replacement$`));
    refused('merge', NOTE, ['--question', q, '--into', q], MADE, new RegExp(`^ledger merge --into names ${q}, a question — it must name a decision$`));
    refused('merge', NOTE, ['--question', q, '--into', r, '--duplicate', f], MADE, new RegExp(`^ledger merge --duplicate names ${f}, a finding — it must name a decision$`));
  });
});

describe('several questions asked at once', () => {
  /** `ledger ask` at the note window given `points` on stdin, `flags` beside it: its response. @param {unknown} points @param {string[]} [flags] */
  const askAll = (points, flags = []) => ok(dir, ['ledger', 'ask', NOTE, ...flags], { env: SESSION, stdin: JSON.stringify(points) });

  it('takes an array of points, landing each as its own question in the order given, one commit carrying them all, the links\' flags on every one; one point alone stays one object', () => {
    const whole = ask('What is a note?').id;
    const tip = head(dir);
    const texts = ['Where does a new note open?', 'How big is a new note?', 'Does a note keep its place?'];

    const res = askAll(texts.map((text) => ({ ...MADE, text })), ['--part-of', whole]);

    const landed = entries().slice(-3);
    assert.deepStrictEqual(Object.keys(res), ['ok', 'ids', 'committed']);
    assert.deepStrictEqual(landed.map((e) => [e.event, e.text, e.part_of]), texts.map((text) => ['asked', text, full(whole)]));
    assert.deepStrictEqual(res.ids, landed.map((e) => shortIds(entries().map(({ id }) => id)).get(e.id)));
    assert.deepStrictEqual([stateGit(dir, ['rev-list', '--count', `${tip}..HEAD`]).trim(), res.committed], ['1', stateGit(dir, ['rev-parse', '--short', 'HEAD']).trim()]);
    assert.strictEqual(stateGit(dir, ['log', '-1', '--format=%s']).trim(), `ledger(fumi): asked ${landed.map((e) => e.id).join(', ')} in note-window`);
    assert.strictEqual(stateGit(dir, ['show', `HEAD:${layout.ledger}`]), ledgerText());
    assert.deepStrictEqual(Object.keys(ask('One alone?')), ['ok', 'id', 'committed']);
  });

  it('refuses, writing nothing, an empty array and an array any of whose points one alone would refuse — another verb\'s array among them, read as one object', () => {
    ask();

    refused('ask', NOTE, [], [], /^ledger ask: the points come on stdin as a JSON array, one point at least$/);
    refused('ask', NOTE, [], [{ ...MADE, text: 'Fine?' }, { ...MADE }], /^ledger ask: the content needs text$/);
    refused('ask', NOTE, [], [{ ...MADE, text: 'Fine?' }, 'Bare words?'], /^ledger ask: the entry's content comes on stdin as a JSON object, not "Bare words\?"$/);
    refused('find', NOTE, [], [{ ...MADE, text: 'A fact.', how: 'by hand', known: 'read' }], /^ledger find: the entry's content comes on stdin as a JSON object, not \[/);
  });
});

describe('several decisions at once', () => {
  /** `ledger decide` at the note window given `decisions` on stdin, `flags` beside the place: its response. @param {unknown} decisions @param {string[]} [flags] */
  const decideAll = (decisions, flags = []) => ok(dir, ['ledger', 'decide', NOTE, ...flags], { env: SESSION, stdin: JSON.stringify(decisions) });

  it('takes an array of decisions, each carrying its own links as its flags\' fields, landing each as its own decision in the order given, one commit carrying them all; one decision alone stays one object, its links its flags', () => {
    const [opens, sized] = [ask('Where does a new note open?').id, ask('How big is a new note?').id];
    const relied = find().id;
    const tip = head(dir);

    const res = decideAll([
      { ...MADE, answers: opens, relies_on: [relied], text: 'At the cursor.', why: 'Where the eye is.' },
      { ...MADE, answers: sized, text: 'A third of the screen.', why: 'Room to write.' },
    ]);

    const landed = entries().slice(-2);
    assert.deepStrictEqual(Object.keys(res), ['ok', 'ids', 'committed']);
    assert.deepStrictEqual(landed.map((e) => [e.event, e.answers, e.relies_on, e.text]), [
      ['decided', full(opens), [full(relied)], 'At the cursor.'], ['decided', full(sized), [], 'A third of the screen.'],
    ]);
    assert.deepStrictEqual(res.ids, landed.map((e) => shortIds(entries().map(({ id }) => id)).get(e.id)));
    assert.strictEqual(stateGit(dir, ['rev-list', '--count', `${tip}..HEAD`]).trim(), '1');
    assert.strictEqual(stateGit(dir, ['log', '-1', '--format=%s']).trim(), `ledger(fumi): decided ${landed.map((e) => e.id).join(', ')} in note-window`);
    assert.deepStrictEqual(Object.keys(decide(ask('One alone?').id)), ['ok', 'id', 'committed']);
  });

  it('refuses, writing nothing, an empty array, a flag beside an array, a decision that is no object or carries no answers — each naming the fields that carry a decision\'s links — and an array any of whose decisions one alone would refuse', () => {
    const question = ask().id;
    const one = { ...MADE, answers: question, text: 'Floating.', why: 'Furniture.' };
    const carries = 'each carries its own links as its fields \\(answers, and relies_on and task where it has them\\)';

    refused('decide', NOTE, [], [], /^ledger decide: the decisions come on stdin as a JSON array, one decision at least$/);
    refused('decide', NOTE, ['--answers', question], [one], new RegExp(`^ledger decide: with several decisions on stdin, ${carries}, and the command names the place alone — Usage: engine ledger decide `));
    refused('decide', NOTE, [], [one, 'Bare words.'], new RegExp(`^ledger decide: decision 2 is no JSON object — each decision on stdin is one, and ${carries}$`));
    refused('decide', NOTE, [], [one, { ...MADE, text: 'Unlinked.', why: 'None.' }], new RegExp(`^ledger decide: decision 2 carries no answers — ${carries}$`));
    refused('decide', NOTE, [], [one, { ...one, answers: 'Zz9Zz9' }], /^ledger decide --answers: no ledger entry's id begins "Zz9Zz9"$/);
    refused('decide', NOTE, [], [one, { ...one, rules_out: 'a title bar' }], /^ledger decide: the content's rules_out is not a list of non-empty text$/);
  });

  it('refuses under the lock, writing nothing, an array whose later decision answers a question a peer reworded while it waited: the decision before it lands no more than the one refused', (t) => {
    const [opens, sized] = [ask('Where does a new note open?').id, ask('How big is a new note?').id];
    const lock = statePath(dir, layout.lock);
    let reworded = '';
    // The peer rewords the second question and lets go once the write has found the lock held and tried again.
    lockAttempts(t, lock, (taken) => {
      if (taken < 2) return;
      fs.unlinkSync(lock);
      reworded = write('replace', NOTE, ['--replaces', sized, '--reason', 'was-wrong'], { ...MADE, drops: [], text: 'How big does a new note open?' }).id;
    });
    fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, pid_start: processStartTime(process.pid) }));

    const { error } = refuses(dir, ['ledger', 'decide', NOTE], { env: SESSION, stdin: JSON.stringify([
      { ...MADE, answers: opens, text: 'At the cursor.', why: 'Where the eye is.' },
      { ...MADE, answers: sized, text: 'A third of the screen.', why: 'Room to write.' },
    ]) });

    assert.match(error, new RegExp(`^ledger decide --answers names ${sized}, .*${reworded}`));
    assert.deepStrictEqual(entries().filter((e) => e.event === 'decided'), [], 'a decision of the array landed');
  });
});

describe('scenarios', () => {
  it('replaces a finding shown wrong with the reason "it was wrong", and the person\'s own decision with the same reason (5.S12)', () => {
    const finding = find().id;
    write('replace', NOTE, ['--replaces', finding, '--reason', 'was-wrong'], { ...MADE, drops: ['across restarts'], text: 'Spaces keep their ids within a login.', how: 'a second spike', known: 'spike' });
    assert.deepStrictEqual([entries().at(-1).replaces, entries().at(-1).reason, entries().at(-1).of], [full(finding), 'was-wrong', 'finding']);

    const question = ask().id;
    const persons = decide(question, { by: 'person' }).id;
    write('replace', NOTE, ['--replaces', persons, '--reason', 'was-wrong'], { by: 'person', who_moved_whom: 'none', drops: ['near-frameless'], text: 'A plain window after all.', why: 'Frameless notes got lost.' });
    assert.deepStrictEqual([entries().at(-1).replaces, entries().at(-1).reason, entries().find((e) => e.id === full(persons)).by], [full(persons), 'was-wrong', 'person']);
  });

  it('names, in a change caused by another topic\'s decision, that decision by its short id, and refuses the change naming none (5.S13)', () => {
    const theirs = write('ask', SPACE, [], { ...MADE, text: 'Does a note follow the person across Spaces?' }).id;
    const cause = write('decide', SPACE, ['--answers', theirs], { ...MADE, text: 'A note follows the person.', why: 'Furniture moves with you.' }).id;
    const ours = decide(ask().id, { text: 'A note stays on its Space.' }).id;
    const content = { ...MADE, drops: ['stays on its Space'], text: 'A note floats above every Space.', why: 'space-homing decided it follows the person.' };

    refused('replace', NOTE, ['--replaces', ours, '--reason', 'other-topic'], content,
      /^ledger replace --reason other-topic needs --cause <id>: a decision on a topic other than the replaced entry's$/);
    write('replace', NOTE, ['--replaces', ours, '--reason', 'other-topic', '--cause', cause], content);

    assert.strictEqual(cause.length, 6, 'the cause was named by its short id');
    assert.deepStrictEqual([entries().at(-1).reason, entries().at(-1).cause], ['other-topic', full(cause)]);
  });

  it('records a review\'s finding as a question the review asked, and links the later answer to it (5.S14)', () => {
    const raised = write('ask', `${UNIT}.review`, [], { by: 'review', who_moved_whom: 'none', text: 'The note window leaks its frame on hover — is that intended?' });
    assertLast('asked', { phase: 'review', topic: null }, { by: 'review', who_moved_whom: 'none', text: 'The note window leaks its frame on hover — is that intended?', part_of: null, relies_on: [], cites: [], task: null, from_before: null, lean: null });

    write('decide', `${UNIT}.review`, ['--answers', raised.id], { ...MADE, text: 'No: the frame stays hidden on hover.', why: 'The design is frameless.' });

    assert.strictEqual(entries().at(-1).answers, full(raised.id));
  });

  it('stops the next write on a line a shell command changed, showing the line found (5.S5)', () => {
    const question = ask().id;
    decide(question, { text: 'Floats above every Space.' });
    decide(question, { text: 'Its controls appear on hover.' });
    execFileSync('sh', ['-c', `sed '2s/"text":"[^"]*"/"text":"Changed by hand."/' ${layout.ledger} > .ledger.edit && mv .ledger.edit ${layout.ledger}`], { cwd: statePath(dir) });
    const tampered = ledgerText();

    const res = refuses(dir, ['ledger', 'ask', NOTE], { env: SESSION, stdin: JSON.stringify({ ...MADE, text: 'After the edit?' }) });

    assert.deepStrictEqual([res.stop, res.error], ['ledger', `${layout.ledger} changed outside the engine: line 2 is not the line committed there — the engine stops here`]);
    assert.strictEqual(ledgerText(), tampered, 'the stop appended');
    const screen = output(dir, ['render', 'ledger-stop']);
    assert.match(screen, new RegExp(`line 2 isn't the line the state branch last committed there\\. The line it found:\\n> \\s+\\{"v":${LEDGER_VERSION},"id":"`));
    assert.ok(screen.includes(`{"v":${LEDGER_VERSION},"id":"${JSON.parse(tampered.split('\n')[1]).id.slice(0, 6)}`), `the screen does not show the line found\n${screen}`);
  });
});

describe('the writer lock and the commit', () => {
  it('commits the ledger alone to the state branch in the same verb, leaving the state\'s other changes uncommitted', () => {
    fs.mkdirSync(statePath(dir, layout.assets(UNIT)), { recursive: true });
    fs.writeFileSync(statePath(dir, layout.assets(UNIT, 'shared.md')), 'a session\'s own file\n');
    const before = stateGit(dir, ['status', '--porcelain']);

    const res = ask();

    assertAnswered(res, full(res.id));
    assert.strictEqual(stateGit(dir, ['log', '-1', '--format=%s']).trim(), `ledger(fumi): asked ${full(res.id)} in note-window`);
    assert.strictEqual(stateGit(dir, ['status', '--porcelain']), before, 'the commit swept up the state\'s other changes');
  });

  it('answers a push that fails as a warning, the entry and its commit standing', () => {
    git(dir, ['remote', 'add', 'origin', path.join(dir, 'nowhere.git')]);

    const res = ask();

    assert.strictEqual(res.committed, stateGit(dir, ['rev-parse', '--short', 'HEAD']).trim());
    assert.strictEqual(res.warnings.length, 1, res.warnings.join('\n'));
    assert.strictEqual(stateGit(dir, ['show', `HEAD:${layout.ledger}`]), ledgerText());
  });

  it('answers a commit git refuses as a warning, the entry standing in the ledger, pending; the next write commits it with its own', () => {
    const real = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
    const wrapper = fs.mkdtempSync(path.join(dir, 'git-'));
    fs.writeFileSync(path.join(wrapper, 'git'), `#!/bin/sh\ncase "$*" in *commit-tree*) echo "fatal: refused here" >&2; exit 128 ;; esac\nexec "${real}" "$@"\n`, { mode: 0o755 });
    const tip = head(dir);

    const res = write('ask', NOTE, [], { ...MADE, text: 'Committed later?' }, { ...SESSION, PATH: `${wrapper}:${process.env.PATH}` });

    assert.deepStrictEqual(Object.keys(res), ['ok', 'id', 'committed', 'note', 'warnings']);
    assert.strictEqual(res.committed, null);
    assert.strictEqual(res.note, 'commit pending — the entry is in the ledger, and the next ledger write or boot commits it');
    assert.match(res.warnings[0], /^commit failed: git commit-tree failed: fatal: refused here$/);
    assert.strictEqual(head(dir), tip);
    assert.strictEqual(entries().at(-1).text, 'Committed later?');

    ask('Committed with it?');

    assert.deepStrictEqual(stateGit(dir, ['show', `HEAD:${layout.ledger}`]).split('\n').slice(0, -1).map((line) => JSON.parse(line).text), ['Committed later?', 'Committed with it?']);
  });

  it('answers what it refuses without the lock — its argv, its place, its content in the shape of the kind it writes — at once, while a live peer holds it', (t) => {
    const question = ask().id;
    const lock = statePath(dir, layout.lock);
    fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, pid_start: processStartTime(process.pid) }));
    const stdin = JSON.stringify({ ...MADE, text: 'Answered at once?' });
    const attempts = lockAttempts(t, lock, () => { throw new Error('a refusal waited on the lock'); });

    for (const [args, env, refusal] of /** @type {[string[], Record<string, string>, RegExp][]} */ ([
      [['ledger', 'ask', NOTE], { CLAUDE_CODE_SESSION_ID: '' }, /no session to tag the entry with/],
      [['ledger', 'ask', 'mint.discussion.note-window'], SESSION, /there is no work unit "mint"/],
      [['ledger', 'decide', NOTE], SESSION, /needs --answers/],
      [['ledger', 'decide', NOTE, '--answers', question], SESSION, /the content needs why/],
      [['ledger', 'replace', NOTE, '--replaces', question, '--reason', 'new-fact'], SESSION, /--reason new-fact needs --cause/],
      [['ledger', 'replace', NOTE, '--replaces', question, '--reason', 'changed-mind'], SESSION, /the content needs drops/],
    ])) {
      assert.match(refuses(dir, args, { env, stdin }).error, refusal);
    }

    assert.deepStrictEqual(attempts, []);
    assert.deepStrictEqual(entries().map((e) => e.text), ['What is a note, at its most basic?']);
  });

  it('reads the place a write is made, and a move\'s destination, live again under the lock: a topic cancelled while the write waited takes nothing', (t) => {
    const question = ask().id;
    const lock = statePath(dir, layout.lock);
    const peer = JSON.stringify({ pid: process.pid, pid_start: processStartTime(process.pid) });
    let taken = 0;
    // The peer cancels space-homing and lets go once the write has found the lock held and tried again.
    const attempts = lockAttempts(t, lock, () => {
      taken += 1;
      if (taken < 2) return;
      createManifest(dir, UNIT, { work_type: 'epic', phases: { ...WRITE_PHASES, discovery: { items: { ...WRITE_PHASES.discovery.items, 'space-homing': { cancelled: true } } } } });
      fs.unlinkSync(lock);
    });

    for (const [args, stdin, refusal] of /** @type {[string[], Record<string, unknown>, string][]} */ ([
      [['ledger', 'ask', SPACE], { ...MADE, text: 'Asked on a topic cancelled meanwhile?' }, 'ledger ask: fumi.discussion.space-homing takes no writes — its topic, space-homing, is cancelled'],
      [['ledger', 'move', NOTE, '--question', question, '--to', 'space-homing'], MADE, 'ledger move: --to names space-homing, which takes no question — its topic, space-homing, is cancelled'],
    ])) {
      createManifest(dir, UNIT, { work_type: 'epic', phases: WRITE_PHASES });
      fs.writeFileSync(lock, peer);
      taken = 0;
      assert.strictEqual(refuses(dir, args, { env: SESSION, stdin: JSON.stringify(stdin) }).error, refusal);
    }

    assert.deepStrictEqual(attempts, ['taken', 'taken', 'made', 'taken', 'taken', 'made']);
    assert.deepStrictEqual(entries().map((e) => e.event), ['asked'], 'a write landed in a topic cancelled while it waited');
  });

  it('reads again under the lock that the topic a write is made on, and a move\'s destination, is still on the map: a topic removed while the write waited takes nothing', (t) => {
    const question = ask().id;
    const lock = statePath(dir, layout.lock);
    const peer = JSON.stringify({ pid: process.pid, pid_start: processStartTime(process.pid) });
    const { 'menu-bar': _removed, ...mapped } = WRITE_PHASES.discovery.items;
    let taken = 0;
    // The peer removes menu-bar from the map, as `topic remove` leaves it, and lets go once the write has found the lock held and tried again.
    const attempts = lockAttempts(t, lock, () => {
      taken += 1;
      if (taken < 2) return;
      createManifest(dir, UNIT, { work_type: 'epic', phases: { ...WRITE_PHASES, discovery: { items: mapped, dismissed: ['menu-bar'] } } });
      fs.unlinkSync(lock);
    });

    for (const [args, stdin, refusal] of /** @type {[string[], Record<string, unknown>, string][]} */ ([
      [['ledger', 'find', `${UNIT}.discovery.menu-bar`], { ...MADE, text: 'Found on a topic removed meanwhile.', how: 'read MenuBar.swift', known: 'read' }, 'ledger find: fumi has no topic "menu-bar" in discovery'],
      [['ledger', 'move', NOTE, '--question', question, '--to', 'menu-bar'], MADE, 'ledger move: fumi has no topic "menu-bar" to move the question to'],
    ])) {
      createManifest(dir, UNIT, { work_type: 'epic', phases: WRITE_PHASES });
      fs.writeFileSync(lock, peer);
      taken = 0;
      assert.strictEqual(refuses(dir, args, { env: SESSION, stdin: JSON.stringify(stdin) }).error, refusal);
    }

    assert.deepStrictEqual(attempts, ['taken', 'taken', 'made', 'taken', 'taken', 'made']);
    assert.deepStrictEqual(entries().map((e) => e.event), ['asked'], 'a write landed on a topic removed while it waited');
  });
});

'use strict';

// ---------------------------------------------------------------------------
// The pipeline simulation's discussion: a topic's conversation in the order
// its skill's prose runs it (ledger-discussion-process). A first session:
// what is open put on the map in the entry's one ask, earlier work
// searched, no review before the shape is agreed, the first once it is —
// a perspective pair's synthesis sent before it, a message still waiting —
// and none while one is out or has findings still to raise; a review's
// findings and the synthesis's tensions taken in one break at a time, the
// message taken in at its own, a gap landed as Claude's and the calls
// since named. A later session: an agent lost with the last one closed, the
// calls since named, an experiment's report taken in and an abandoned one
// said, and each decision something changed under settled at a break of
// its own. The handover, each point raised and handed where it need not
// reach the person, each kind that always reaches them put to them, and a
// question an experiment measures left to it. Claude's offer after a run of
// agreements, said in the talk. The close sent back to the talk and come
// round again: another closing pass declined, then taken; the close refused
// for a question open and for a message waiting. And a point that belongs
// elsewhere: a new topic of the epic's on the person's yes, its question
// moved there by message, and points put on the roadmap.
//
// Layer: simulation. World: the file's own, an epic of two topics, its map
// approved, built once on the project every scenario starts from
// (pipeline-world.cjs) and copied per scenario; each replays the engine
// calls the skill prose makes, in prose order, and the oracle
// (pipeline-oracle.cjs) audits the whole state after every mutation.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const {
  Sim, worldFrom, mappedEpic, send, answerGate, shownRows, decideTopic, closingPass, payloadWritten, briefDraft,
  topicEntered, earlierWork, namedSince, paused, perspectivesSent, experimentHanded, resultTakenIn, settledEach, logged,
} = require('./pipeline-world.cjs');
const { trustLines } = require('./pipeline-oracle.cjs');
const { leaningCall } = require('./ledger-world.cjs');
const { undrawn } = require('./raise-world.cjs');
const { labelAnswers } = require('./labels.cjs');
const { DAY, history, lines } = require('./trust-world.cjs');
const { TRUST_LOG } = require('../../skills/ledger-engine/scripts/domain/trust-log.cjs');
const { newId } = require('../../skills/ledger-engine/scripts/domain/ledger-ids.cjs');

const WU = 'notes';
const TOPIC = 'note-window';
const AT = `${WU}.discussion.${TOPIC}`;
const CLAUDES = Object.freeze({ by: 'claude', who_moved_whom: 'none' });
const PERSONS = Object.freeze({ by: 'person', who_moved_whom: 'none' });
// A process that no longer runs: the conversation that dispatched an agent, gone.
const GONE = 2147483646;

/** The epic every scenario starts from, its map approved: the note window and sync, each with its brief. */
const notes = worldFrom('pipeline-discussion-', (sim) => mappedEpic(sim, WU, [TOPIC, 'sync']));

/** A labeller armed for each question worded as a key, as `kind`; every other call answered with no login. @param {Record<string, string>} kinds */
const labelling = (kinds) => ({
  CLAUDE_STUB_ANSWERS: JSON.stringify({ ...Object.fromEntries(Object.entries(kinds).map(([text, kind]) => [text, labelAnswers(/** @type {any} */ (kind))])), '': 'no-login' }),
});

describe('pipeline simulation: a topic\'s discussion', () => {
  /** @type {Sim} */
  let sim;
  beforeEach(() => { sim = new Sim(notes); });
  afterEach(() => { sim.destroy(); });

  /** One write on the topic, its content on stdin: its short id. @param {string} verb @param {string[]} flags @param {Record<string, unknown>} content */
  const ledger = (verb, flags, content) => sim.run(['ledger', verb, AT, ...flags], null, JSON.stringify(content)).id;
  /** The person's decision answering `question`. @param {string} question @param {string} text */
  const theyDecide = (question, text) => ledger('decide', ['--answers', question], { ...PERSONS, text, why: 'The person said so.' });

  it('a first session: the entry\'s one ask, earlier work searched; no review before the shape is agreed, the first once it is, a perspective pair\'s synthesis sent before it and the message still waiting, and none while it is out or has findings to raise; its findings taken one break at a time, the first reaching the person ending the break, and the synthesis\'s tensions one a break; the message taken in at a break of its own; a gap landed as Claude\'s and the calls since named; then the close', async (t) => {
    undrawn(t);
    const EDGE = 'What does a note window do when its screen is unplugged?';
    sim.env = { ...sim.env, ...labelling({ [EDGE]: 'behaviour' }) };
    const message = path.basename(send(sim, WU, TOPIC, 'sync', 'sync-asks').message_path, '.md');

    // Entering: the brief's open question, discovery's soft decision with
    // the answer it leaned to, and the waiting message's question, in one
    // ask; the product record for the opening, and earlier work searched,
    // a search read in depth sent to an agent.
    const { ids: [syncs, titled, asked] } = topicEntered(sim, WU, TOPIC, [
      { ...PERSONS, text: 'Does a note sync across devices?' },
      { ...PERSONS, text: 'Does a note have a title? Discovery leaned to none.' },
      { ...CLAUDES, text: 'Does sync change where a note window opens?' },
    ]);
    sim.read(['ledger', 'product', WU, TOPIC]);
    await earlierWork(sim, ['note window', 'sticky note'], { deep: true });

    // A pause before the shape is agreed sends no review, the first free.
    // On the person's yes, perspectives argue sync's two sides.
    sim.run(['ledger', 'state', AT, `${syncs}=exploring`]);
    assert.strictEqual(paused(sim, WU, TOPIC, { shape: false }).review, null);
    const pair = perspectivesSent(sim, WU, TOPIC, syncs, ['user-centric', 'capability-first']);
    for (const { file } of pair.agents) sim.write(file, '# The case\n');

    // The shape agreed lands as the person's: one question, each rule a
    // decision. At the pause the pair's synthesis goes out, then the first
    // review, the message still waiting in the mailbox.
    const shape = ledger('ask', [], { ...PERSONS, text: 'What does a note window cover, and how does it broadly work?' });
    for (const rule of ['A note is a window of its own.', 'A note keeps its text exactly as typed.']) theyDecide(shape, rule);
    logged(sim, WU, TOPIC, 'The shape agreed: a window of its own, its text as typed.');
    sim.render(['map', `${WU}.${TOPIC}`], { expect: 'content' });
    const { syntheses: [synthesis], review } = paused(sim, WU, TOPIC);
    assert.ok(synthesis !== undefined && review !== null, 'the pair reported, its synthesis goes out before the first review');
    sim.write(synthesis.file, '# Synthesis\n\n## T1\n\n## T2\n');

    // It reports; pending at the next pause, no other goes out.
    sim.write(review.file, '# Review\n\n## F1\n\n## F2\n\n## F3\n');
    sim.run(['ledger', 'state', AT, `${titled}=converging`]);
    assert.strictEqual(paused(sim, WU, TOPIC).review, null, 'a review pending holds the next');

    // A break carries its findings. F1 the code answers: its question
    // closed as Claude's decision on the finding. F2 a call once the shape
    // is agreed, a gap of Claude's raised in the talk: the rule puts it to
    // the person, which ends the break, F3 waiting on the row.
    sim.run(['agent', 'ack', WU, 'discussion', TOPIC, review.id, '--findings', 'F1,F2,F3']);
    const opens = ledger('ask', [], { by: 'review', who_moved_whom: 'none', text: 'Where does a new note window open?' });
    const read = ledger('find', [], { ...CLAUDES, text: 'A new window opens where the last one closed.', how: 'Read the window controller\'s open.', known: 'read' });
    ledger('decide', ['--answers', opens, '--relies-on', read], { ...CLAUDES, text: 'A new note window opens where the last one closed.', why: 'The code does so.' });
    sim.run(['agent', 'surface', WU, 'discussion', TOPIC, review.id, 'F1', '--question', opens]);
    const CORNERS = 'What radius are a note\'s corners?';
    const corners = ledger('ask', [], { by: 'review', who_moved_whom: 'none', text: CORNERS });
    const call = await sim.runAsync(['raise', AT, '--answers', corners], null, JSON.stringify({ ...leaningCall('Ten points.', 'Square.'), question: CORNERS }));
    sim.run(['agent', 'surface', WU, 'discussion', TOPIC, review.id, 'F2', '--question', corners]);
    sim.run(['raise', 'answer', call.raise, '--pick', call.lean], null, JSON.stringify({ why: 'Round reads as a note.' }));

    // The next pause: F3 still to raise, no review goes out.
    assert.strictEqual(paused(sim, WU, TOPIC).review, null, 'a review with findings still to raise holds the next');

    // A break of its own takes the message in, answered by its question on
    // the map since the entry, which the talk settles; the next drops F3,
    // made moot since, closing the row.
    sim.run(['topic', 'answered', WU, TOPIC, message, '--entry', asked]);
    theyDecide(asked, 'No: sync leaves where a window opens alone.');
    sim.run(['agent', 'surface', WU, 'discussion', TOPIC, review.id, 'F3']);

    // The synthesis's tensions are told one a break: its first recorded with
    // the report read; the second, which the person takes up, a question on
    // the map at the next pause; with none left, the report closed.
    sim.run(['agent', 'ack', WU, 'discussion', TOPIC, synthesis.id, '--findings', 'T1,T2']);
    sim.run(['agent', 'surface', WU, 'discussion', TOPIC, synthesis.id, 'T1']);
    sim.run(['agent', 'surface', WU, 'discussion', TOPIC, synthesis.id, 'T2']);
    const offline = ledger('ask', [], { ...PERSONS, text: 'Does a note open while the device is offline?' });
    sim.run(['agent', 'incorporate', WU, 'discussion', TOPIC, synthesis.id]);

    // The next carries a gap Claude noted, which the record leaves one
    // answer to: raised, it lands as Claude's. The next names the calls
    // landed since the person last looked, and marks them looked at.
    const edge = ledger('ask', [], { ...CLAUDES, text: EDGE });
    const gap = await sim.runAsync(['raise', AT, '--answers', edge], null, JSON.stringify({ ...leaningCall('It moves to the main screen.', 'It closes.'), question: EDGE, sort: 'one' }));
    assert.strictEqual(gap.decision, 'proceed', 'a gap with one answer lands as Claude\'s');
    namedSince(sim, WU, TOPIC);

    // The talk confirms discovery's soft decision and settles sync; nothing
    // waits or is open, and the topic closes.
    theyDecide(titled, 'A note has no title.');
    theyDecide(syncs, 'A note stays on the device it was made on.');
    theyDecide(offline, 'Yes: a note lives on the device.');
    decideTopic(sim, WU, TOPIC);
  });

  it('a later session: an agent lost with the last session closed quietly, the calls landed since named and marked looked at; an experiment\'s report taken in as a measured finding citing it, an abandoned one said, its question open again; and each decision something changed under settled at a break of its own — Claude\'s that holds held, Claude\'s that must change raised as its replacement, and the person\'s, left to Claude, raised as its replacement and landed on their word', async (t) => {
    undrawn(t);
    const syncAt = `${WU}.discussion.sync`;
    const { ids: [how] } = topicEntered(sim, WU, 'sync', [{ ...PERSONS, text: 'How do notes sync?' }]);
    const cloud = sim.run(['ledger', 'decide', syncAt, '--answers', how], null, JSON.stringify({ ...PERSONS, text: 'Notes sync through iCloud.', why: 'Every Mac has it.' })).id;

    // The first session: its questions, decisions resting on sync's, two
    // experiments handed over and put off for later, and a deep dive the
    // session that dispatched it takes with it.
    const PLACEMENT = 'Where does a new window open?';
    const SIZE = 'How big is a new window?';
    const { ids: [placement, size, offline, conflicts, account] } = topicEntered(sim, WU, TOPIC, [
      { ...CLAUDES, text: PLACEMENT }, { ...CLAUDES, text: SIZE },
      { ...CLAUDES, text: 'Does a note save while offline?' }, { ...CLAUDES, text: 'How are two edits of one note reconciled?' },
      { ...PERSONS, text: 'Which account does a note belong to?' },
    ]);
    const rests = ['--relies-on', cloud];
    const holds = ledger('decide', ['--answers', offline, ...rests], { ...CLAUDES, text: 'A note saves locally first.', why: 'Sync may be away.' });
    const changes = ledger('decide', ['--answers', conflicts, ...rests], { ...CLAUDES, text: 'The cloud\'s copy wins.', why: 'iCloud keeps the latest.' });
    const theirs = ledger('decide', ['--answers', account, ...rests], { ...PERSONS, text: 'The Apple ID signed in.', why: 'iCloud is per Apple ID.' });
    const [measuring, sizing] = [[placement, 'placement'], [size, 'size']].map(([question, slug]) => {
      const made = experimentHanded(sim, WU, TOPIC, question, slug);
      answerGate(sim, 'experiment spawn gate', '--pick', 'l');
      return made;
    });
    const gone = sim.session('gone', GONE);
    const dive = gone.run(['agent', 'dispatch', WU, 'discussion', TOPIC, '--kind', 'deep-dive', '--label', 'prior-art']);
    gone.run(['brief', 'deep-dive', WU, TOPIC, '--question', placement, '--agent', dive.id, '--kind', 'survey']);

    // The laboratory measures placement and reports; size is abandoned.
    // Sync's decision is replaced: the person changed their mind.
    const lab = sim.session('lab');
    lab.run(['enter', 'experiment', WU, TOPIC, '--record', measuring.id]);
    for (const step of ['advance', 'approve', 'advance']) lab.run(['experiment', step, WU, TOPIC, measuring.id]);
    lab.write(path.relative(sim.dir, path.join(measuring.dir, 'report.md')), '# Report\n\n## Results\n\nTop left is found fastest.\n');
    lab.run(['experiment', 'conclude', WU, TOPIC, measuring.id, '--verdict', 'top left']);
    lab.run(['experiment', 'abandon', WU, TOPIC, sizing.id, '--reason', 'no one will run it']);
    const replacement = sim.run(['ledger', 'replace', syncAt, '--replaces', cloud, '--reason', 'changed-mind'], null,
      JSON.stringify({ by: 'person', text: 'Notes sync through our own service.', why: 'iCloud leaves Windows out.', drops: ['iCloud'] })).id;

    // The later session: the entry reads the decisions affected and closes
    // the lost dive; its opening names the calls landed since.
    const { experiments } = topicEntered(sim, WU, TOPIC);
    const reported = Object.fromEntries(experiments.map((line) => line.split(' ')).map(([id, status, report]) => [id, { status, report }]));
    namedSince(sim, WU, TOPIC);

    // A break takes in placement's report, and the talk settles its question
    // on it; the next says size was abandoned, its question open again.
    const measured = resultTakenIn(sim, WU, TOPIC, reported[measuring.id].report);
    ledger('decide', ['--answers', placement, '--relies-on', measured], { ...PERSONS, text: 'Top left.', why: 'E1 found it fastest.' });
    assert.strictEqual(reported[sizing.id].status, 'abandoned');

    // One break each for the decisions sync's change came under.
    const affected = () => sim.run(['ledger', 'affected', WU, TOPIC]).affected.map((/** @type {{id: string}} */ { id }) => id);
    const cause = ['--reason', 'other-topic', '--cause', replacement];
    assert.deepStrictEqual(affected().sort(), [holds, changes, theirs].sort());
    sim.run(['ledger', 'hold', AT, '--entry', holds, '--after', replacement], null, JSON.stringify(CLAUDES));
    const ours = await sim.runAsync(['raise', AT, '--replaces', changes, ...cause], null, JSON.stringify({ ...leaningCall('The latest edit wins.', 'Both are kept.'), question: 'How are two edits of one note reconciled?' }));
    if (ours.decision === 'ask') sim.run(['raise', 'answer', ours.raise, '--pick', ours.lean], null, JSON.stringify({ why: 'The latest is what they meant.' }));
    const left = await sim.runAsync(['raise', AT, '--replaces', theirs, ...cause], null, JSON.stringify({ ...leaningCall('The account signed in to our service.', 'The Apple ID still.'), question: 'Which account does a note belong to?' }));
    assert.strictEqual(left.always, true, 'a replacement of the person\'s decision always reaches them');
    sim.run(['raise', 'answer', left.raise, '--dont-care']);
    assert.deepStrictEqual(affected(), [], 'each settled, none is left');

    theyDecide(size, 'Half the screen.');
    decideTopic(sim, WU, TOPIC);
  });

  it('the handover: "decide the rest" raises each open point — one that need not reach the person lands as Claude\'s, handed over and weighing nothing; a point from before, danger and a kind under their care entry always reach them and are answered there; a question an experiment still measures is left to it, and abandoned on their word before the close', async (t) => {
    undrawn(t);
    const PLAIN = 'Does a note show its date?';
    const BEFORE = 'Does a note keep its colour?';
    const DANGER = 'Does closing a note delete its text?';
    const CARED = 'What does an empty note say?';
    const MEASURED = 'How fast does a note open?';
    sim.env = { ...sim.env, ...labelling({ [PLAIN]: 'look', [DANGER]: 'danger', [CARED]: 'words' }) };

    // The person's care entry on words, added on the care screens.
    sim.render(['care'], { expect: 'content' });
    sim.render(answerGate(sim, 'care entries', '--pick', 'n').next.argv.slice(1), { expect: 'content' });
    const words = shownRows(sim).find(({ next }) => next.kind === 'engine' && next.argv.includes('words'));
    assert.ok(words, 'the care kinds offer words');
    sim.render(sim.run(answerGate(sim, 'care kind', '--pick', words.key).next.argv).next.argv.slice(1), { expect: 'content' });

    const { ids: [plain, before, danger, cared, measured] } = topicEntered(sim, WU, TOPIC, [
      { ...CLAUDES, text: PLAIN }, { ...CLAUDES, text: BEFORE, from_before: 'D3' }, { ...CLAUDES, text: DANGER }, { ...CLAUDES, text: CARED }, { ...CLAUDES, text: MEASURED },
    ]);
    const experiment = experimentHanded(sim, WU, TOPIC, measured, 'open-time');
    answerGate(sim, 'experiment spawn gate', '--pick', 'l');

    const asked = { [plain]: PLAIN, [before]: BEFORE, [danger]: DANGER, [cared]: CARED };
    const calls = Object.fromEntries(Object.entries(asked).map(([id, question]) => [id, { ...leaningCall('As Claude leans.', 'Another way.'), question }]));
    const raised = await settledEach(sim, WU, TOPIC, { handed: true, calls });
    assert.deepStrictEqual(Object.fromEntries(Object.entries(raised).map(([id, res]) => [asked[id], res.always])),
      { [PLAIN]: false, [BEFORE]: true, [DANGER]: true, [CARED]: true }, 'each point raised but the one an experiment measures, and only the plain one need not reach the person');
    const { decisions } = sim.run(['ledger', 'record', WU, TOPIC]);
    const answering = (/** @type {string} */ question) => decisions.find((/** @type {{answers: string[]}} */ d) => d.answers.includes(question));
    assert.deepStrictEqual(Object.values(asked).map((question, n) => [question, answering(Object.keys(asked)[n]).by]),
      [[PLAIN, 'claude'], [BEFORE, 'person'], [DANGER, 'person'], [CARED, 'person']], 'the plain point lands as Claude\'s; the rest are the person\'s answers');
    const handed = trustLines(sim).map((line) => JSON.parse(line)).filter(({ type, handed: h }) => type === 'raise' && h).map(({ entry }) => entry);
    assert.deepStrictEqual(handed.map((entry) => entry.startsWith(answering(plain).id)), [true], 'only the plain point is logged handed over');

    // Toward the close, the experiment still out holds it: the person
    // abandons it, its question open again, and answers it themselves.
    sim.run(['experiment', 'abandon', WU, TOPIC, experiment.id, '--reason', 'the person knows the answer']);
    theyDecide(measured, 'At once.');
    decideTopic(sim, WU, TOPIC);
  });

  it('Claude\'s offer after a run of agreements: the answer that brings it carries it, the offer read in its talk form and said, the person\'s yes recorded through the verb, each point left then raised — the one Claude may settle landing as Claude\'s, the other put to the person — and the topic gone to its close', async (t) => {
    undrawn(t);
    // The person's other projects agree with Claude on behaviour, so three
    // agreements here quieten it; look still asks.
    const kinds = ['behaviour', 'behaviour', 'behaviour', 'look', 'look', 'look', 'look', 'look', 'behaviour', 'look'];
    const texts = kinds.map((kind, n) => `Does a note keep its ${kind} setting ${n + 1}?`);
    sim.env = { ...sim.env, ...labelling(Object.fromEntries(texts.map((text, n) => [text, kinds[n]]))) };
    const elsewhere = history({ project: newId(), start: Date.now() - DAY });
    elsewhere.agree(30, 'behaviour');
    fs.writeFileSync(path.join(sim.configDir, TRUST_LOG), lines(...elsewhere.events));
    const { ids } = topicEntered(sim, WU, TOPIC, texts.map((text) => ({ ...CLAUDES, text })));
    const calls = Object.fromEntries(ids.map((id, n) => [id, { ...leaningCall('It keeps it.', 'It drops it.'), question: texts[n] }]));

    // Eight agreements running: the eighth's answer carries the offer.
    /** @type {any} */
    let answer = {};
    for (const id of ids.slice(0, 8)) {
      const call = await sim.runAsync(['raise', AT, '--answers', id], null, JSON.stringify(calls[id]));
      answer = sim.run(['raise', 'answer', call.raise, '--pick', call.lean], null, JSON.stringify({ why: 'As Claude leans.' }));
    }
    assert.ok(answer.convergence, 'the eighth agreement running brings the offer');
    sim.render(['convergence', `${WU}.${TOPIC}`, '--talk'], { expect: 'content' });
    sim.run(['convergence', 'accept', WU, TOPIC, '--talk']);
    const settled = await settledEach(sim, WU, TOPIC, { handed: false, calls });
    assert.deepStrictEqual(ids.slice(8).map((id) => settled[id].decision), ['proceed', 'ask'], 'the behaviour point Claude settles, the look point comes to the person');
    decideTopic(sim, WU, TOPIC);
  });

  it('the close sent back and come round again: the reads put a question the brief left open on the map, the person declines another pass, the close refused for that question open, which the talk settles; at the next close the pass is taken, and a message landing as it closes refuses it, taken in at a break; then the close', () => {
    const { ids: [shape] } = topicEntered(sim, WU, TOPIC, [{ ...PERSONS, text: 'What does a note window cover?' }]);
    theyDecide(shape, 'A window of its own.');

    // The first close: its reader sent, Claude's reads find the brief's
    // question never reached the map and put it there; the topic moved, the
    // person declines another pass; the close is refused for it open, and
    // the talk settles it.
    let missed = '';
    closingPass(sim, WU, TOPIC, { another: 'decline', reads: () => { missed = ledger('ask', [], { ...PERSONS, text: 'Does a note remember its place on screen?' }); } });
    payloadWritten(sim, WU, TOPIC, { lines: [], candidates: [] });
    sim.refuses(['checklist', 'close', 'decided', WU, TOPIC], /questions-closed/);
    theyDecide(missed, 'It opens where it was.');

    // The next close takes another pass; a message lands from another
    // topic's session as it closes, refusing it, and the talk takes it in.
    closingPass(sim, WU, TOPIC);
    payloadWritten(sim, WU, TOPIC, { lines: [], candidates: [] });
    const message = path.basename(send(sim, WU, TOPIC, 'sync', 'late-word').message_path, '.md');
    sim.refuses(['checklist', 'close', 'decided', WU, TOPIC], /mailbox-empty/);
    const asked = ledger('ask', [], { ...CLAUDES, text: 'Does the late word change where a note opens?' });
    sim.run(['topic', 'answered', WU, TOPIC, message, '--entry', asked]);
    theyDecide(asked, 'No.');
    decideTopic(sim, WU, TOPIC);
    assert.deepStrictEqual(sim.manifest(WU).checklists.decided[TOPIC].items['closing-pass'].declined, undefined, 'the last close took its pass');
  });

  it('points that belong elsewhere: one needing decisions no topic owns becomes a topic of the epic\'s on the person\'s yes, its question moved there by message; points put off for later go on the roadmap, a horizon picked where they named none, their questions moved there', () => {
    const { ids: [sharing, export_, print] } = topicEntered(sim, WU, TOPIC, [
      { ...PERSONS, text: 'Who may see a shared note?' }, { ...CLAUDES, text: 'Does a note export as PDF?' }, { ...CLAUDES, text: 'Does a note print?' },
    ]);

    // Sharing needs decisions of its own: on the person's yes it is added
    // with its brief, and its question goes there with a message.
    sim.run(['topic', 'add', WU, 'sharing', '--summary', 'Who sees a shared note', '--brief', briefDraft(sim, WU, 'sharing')]);
    const content = sim.write(`.ledger/.cache/${WU}/discussion/${TOPIC}/message-who-sees.md`, 'Who sees a shared note\n\nSharing needs decisions of its own.\n');
    const sent = sim.run(['topic', 'send', WU, 'sharing', '--from', TOPIC, '--content', content, '--slug', 'who-sees']);
    sim.run(['ledger', 'move', AT, '--question', sharing, '--to', 'sharing'], null, JSON.stringify(PERSONS));
    sim.render(['send-report', `${WU}.sharing`, '--sent', sent.message_path], { expect: 'content' });

    // Export goes on the roadmap for later, as they say; print they put off
    // naming no horizon, picked from the roadmap's.
    /** @param {string} item @param {string} horizon @param {string} question */
    const parked = (item, horizon, question) => {
      sim.run(['roadmap', 'add', item, '--horizon', horizon, '--summary', `${item} for a note`, '--origin', `park:${WU}`, '--source', `${WU}/topics/${TOPIC}`]);
      sim.run(['ledger', 'move', AT, '--question', question, '--to', `roadmap:${item}`], null, JSON.stringify(PERSONS));
    };
    parked('note-export', 'later', export_);
    sim.render(['horizon-pick', '--park', 'note-print'], { expect: 'content' });
    const later = shownRows(sim).find(({ head }) => head.includes('later'));
    assert.ok(later, 'the pick offers the roadmap\'s horizon');
    answerGate(sim, 'horizon pick', '--pick', later.key);
    parked('note-print', 'later', print);

    theyDecide(ledger('ask', [], { ...PERSONS, text: 'What does a note window cover?' }), 'A window of its own.');
    decideTopic(sim, WU, TOPIC);
  });
});

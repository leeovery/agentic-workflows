'use strict';

// ---------------------------------------------------------------------------
// The pipeline simulation's discussion: a topic's conversation in the order
// its skill's prose runs it (workflows-discussion-process). A first session:
// what is open put on the map in the entry's one ask, a soft decision with
// the answer discovery leaned to among it, earlier work searched, no scan
// at a pause before the shape is agreed with nothing out; a perspective
// pair's halves back one turn each, the second sending the synthesis at
// once, and a deep dive ending with no report closed as it comes; the first
// review once the shape is agreed, a message still waiting, and none while
// one is out or has findings still to raise; a review's findings taken one
// break at a time, each marked surfaced before it is recorded or raised,
// the first reaching the person ending the break, and a review the person
// asks for refused while they remain; the synthesis's tensions one a break;
// the message taken in at a break of its own; a gap landed as Claude's,
// named at a later break and changed by the person, its verdict asked at
// the close; asked to close, what waits read first; the person speaking
// while the closing reader reads, its report bringing the close round at
// once, and the close going round once more before its own reads.
// A decision resting on another of the topic's, replaced for a changed
// mind once that one is. A perspective pair the last session lost a half
// of, or both: the entry closes both halves once each, and the pair is
// offered again once. A later session: an agent lost with the last one
// closed, the calls since named, an experiment's report taken in and another's abandonment between
// the sessions said once, at the opening, and the decisions something
// changed under settled at the breaks, one reaching the person a break, the
// person's left to Claude by name. The handover, each point raised and
// handed where it need not reach the person, one heard before landing as
// their "don't care", each kind that always reaches them put to them, the
// settling carrying on once a late answer comes, and a question an
// experiment measures left to it. Claude's offer after a run of
// agreements, said in the talk, one point measured by an experiment still
// running and one whose result is in: the result read before anything is
// raised, the running one left to its experiment, which holds the close
// until it reports and a break takes it in. The close sent back and come
// round again: a question the reads put on the map talked through first,
// another closing pass declined, then taken; the close refused for a
// message waiting. A closing reader
// lost with the conversation that sent it, sent once more and ending with
// nothing, the pass skipped. A close asked in the same message as an
// answer, what waits read first and taken in before it; then a reader
// ending with no report while the person speaks, its row closed as its
// notification comes, the close round at once and one sent once more.
// And points that belong elsewhere: a new topic of the epic's on the
// person's yes, its question moved there by message, and points put off
// for later in three goes, each in one batch — two items taken together on
// one horizon named in the talk, the roadmap holding none to pick; one on a
// new horizon, the pick's new row named in the talk; one on a horizon
// picked from the roadmap's.
//
// Layer: simulation. World: an epic of two topics, its map
// approved (`worlds.notesMapped`, pipeline-world.cjs), copied per
// scenario; each replays the engine
// calls the skill prose makes, in prose order, and the oracle
// (pipeline-oracle.cjs) audits the whole state after every mutation.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const {
  Sim, worlds, send, answerGate, shownRows, gatesAnswered, decideTopic, briefDraft, aBreak, callsShown, leansTo,
  topicEntered, earlierWork, paused, perspectivesSent, experimentHanded, resultTakenIn, backlogged, raisedInTalk, settledEach, affectedSettled, logged, PERSONS, CLAUDES, askedToClose, notified, halfBack,
} = require('./pipeline-world.cjs');
const { trustLines } = require('./pipeline-oracle.cjs');
const { leaningCall } = require('./ledger-world.cjs');
const { undrawn } = require('./raise-world.cjs');
const { labelAnswers } = require('./labels.cjs');
const { DAY, history, lines } = require('./trust-world.cjs');
const { TRUST_LOG } = require('../../skills/workflows-engine/scripts/domain/trust-log.cjs');
const { newId } = require('../../skills/workflows-engine/scripts/domain/ledger-ids.cjs');

const WU = 'notes';
const TOPIC = 'note-window';
const AT = `${WU}.discussion.${TOPIC}`;
const REVIEWS = Object.freeze({ by: 'review', who_moved_whom: 'none' });
// A process that no longer runs: the conversation that dispatched an agent, gone.
const GONE = 2147483646;

/** A labeller armed for each question worded as a key, as `kind`; every other call answered with no login. @param {Record<string, string>} kinds */
const labelling = (kinds) => ({
  CLAUDE_STUB_ANSWERS: JSON.stringify({ ...Object.fromEntries(Object.entries(kinds).map(([text, kind]) => [text, labelAnswers(/** @type {any} */ (kind))])), '': 'no-login' }),
});

/** A message's name, as `topic answered` takes it, from its path. @param {string} file */
const named = (file) => path.basename(file, '.md');

describe('pipeline simulation: a topic\'s discussion', () => {
  /** @type {Sim} */
  let sim;
  beforeEach(() => { sim = new Sim(worlds.notesMapped); });
  afterEach(() => { sim.destroy(); });

  /** One write on the topic, its content on stdin: its short id. @param {string} verb @param {string[]} flags @param {Record<string, unknown>|Record<string, unknown>[]} content */
  const ledger = (verb, flags, content) => sim.run(['ledger', verb, AT, ...flags], null, JSON.stringify(content));
  /** The person's decisions landed at a pause, each answering its question, in one call. @param {[string, string][]} answers each question and its answer */
  const theyDecide = (...answers) => ledger('decide', [], answers.map(([question, text]) => ({ ...PERSONS, answers: question, text, why: 'The person said so.' })));
  /** A break past the shape: what waits, read in one call, the calls landed since named. */
  const atABreak = () => aBreak(sim, WU, TOPIC);

  it('a first session: the entry\'s one ask, a soft decision among it, earlier work searched; no scan at a pause before the shape with nothing out, the first review once it is agreed, a perspective pair\'s synthesis sent before it and the message still waiting, and none while it is out or has findings to raise; its findings taken one break at a time, each marked surfaced first, the first reaching the person ending the break, and the synthesis\'s tensions one a break; the message taken in at a break of its own; a gap landed as Claude\'s and named at a later break; then the close', async (t) => {
    undrawn(t);
    const EDGE = 'What does a note window do when its screen is unplugged?';
    sim.env = { ...sim.env, ...labelling({ [EDGE]: 'behaviour' }) };
    send(sim, WU, TOPIC, 'sync', 'sync-asks');

    // Entering: the brief's open question, discovery's soft decision with
    // the answer it leaned to, and the waiting message's question, in one
    // ask; earlier work searched, a search read in depth sent to an agent.
    const { waiting: { mail: [message] }, ids: [syncs, titled, asked] } = topicEntered(sim, WU, TOPIC, ({ mail }) => [
      { ...PERSONS, text: 'Does a note sync across devices?' },
      { ...PERSONS, text: 'Does a note have a title?', lean: 'It has none.' },
      ...mail.map(() => ({ ...CLAUDES, text: 'Does sync change where a note window opens?' })),
    ]);
    assert.ok(asked !== undefined, 'the message waiting puts its question on the map at the entry');
    await earlierWork(sim, ['note window', 'sticky note'], { deep: true });

    // A pause before the shape is agreed, nothing out: the point moves, and
    // no agent is scanned. On the person's yes, perspectives argue sync's
    // two sides.
    sim.run(['ledger', 'state', AT, `${syncs}=exploring`]);
    const pair = perspectivesSent(sim, WU, TOPIC, syncs, ['user-centric', 'capability-first']);

    // Each half's notification is a turn of its own: the first back says
    // one line, the pair still out; the second sends the synthesis at once.
    // A deep dive the person asked for ends with nothing: its row closed
    // there and then, and it is offered again.
    const [first, second] = pair.agents;
    sim.write(first.file, '# The case\n');
    assert.strictEqual(halfBack(sim, WU, TOPIC, first), null, 'one half back, the other still out: no synthesis yet');
    sim.write(second.file, '# The case\n');
    const synthesis = halfBack(sim, WU, TOPIC, second);
    assert.ok(synthesis !== null, 'the pair in, its synthesis goes out at once');
    const dive = sim.run(['agent', 'dispatch', WU, 'discussion', TOPIC, '--kind', 'deep-dive', '--label', 'prior-art']);
    sim.run(['brief', 'deep-dive', WU, TOPIC, '--question', syncs, '--agent', dive.id, '--kind', 'survey']);
    assert.strictEqual(notified(sim, WU, TOPIC, dive), false, 'the deep dive left no report');

    // The shape agreed lands as the person's at the next pause: one
    // question, its rules in one call. The first review goes out, the
    // message still waiting in the mailbox.
    const shape = ledger('ask', [], { ...PERSONS, text: 'What does a note window cover, and how does it broadly work?' }).id;
    theyDecide([shape, 'A note is a window of its own.'], [shape, 'A note keeps its text exactly as typed.']);
    logged(sim, WU, TOPIC, 'The shape agreed: a window of its own, its text as typed.');
    sim.render(['map', `${WU}.${TOPIC}`], { expect: 'content' });
    const { review } = paused(sim, WU, TOPIC, { shape: true });
    assert.ok(review !== null, 'the first review goes out once the shape is agreed');
    sim.write(synthesis.file, '# Synthesis\n\n## T1\n\n## T2\n');

    // It reports; pending at the next pause, no other goes out.
    sim.write(review.file, '# Review\n\n## F1\n\n## F2\n\n## F3\n');
    sim.run(['ledger', 'state', AT, `${titled}=converging`]);
    assert.strictEqual(paused(sim, WU, TOPIC, { shape: true }).review, null, 'a review pending holds the next');

    // A break carries its findings. F1 the code answers: marked surfaced,
    // then its question closed as Claude's decision on the finding. F2 a
    // call once the shape is agreed: its question asked, marked surfaced
    // with it, then raised as a gap of Claude's; the rule puts it to the
    // person, which ends the break, F3 waiting on the row.
    atABreak();
    sim.run(['agent', 'ack', WU, 'discussion', TOPIC, review.id, '--findings', 'F1,F2,F3']);
    sim.run(['agent', 'surface', WU, 'discussion', TOPIC, review.id, 'F1']);
    const opens = ledger('ask', [], { ...REVIEWS, text: 'Where does a new note window open?' }).id;
    const read = ledger('find', [], { ...CLAUDES, text: 'A new window opens where the last one closed.', how: 'Read the window controller\'s open.', known: 'read' }).id;
    ledger('decide', ['--answers', opens, '--relies-on', read], { ...CLAUDES, text: 'A new note window opens where the last one closed.', why: 'The code does so.' });
    const CORNERS = 'What radius are a note\'s corners?';
    const corners = ledger('ask', [], { ...REVIEWS, text: CORNERS }).id;
    sim.run(['agent', 'surface', WU, 'discussion', TOPIC, review.id, 'F2', '--question', corners]);
    await raisedInTalk(sim, AT, ['--answers', corners], { ...leaningCall('Ten points.', 'Square.'), question: CORNERS });

    // The next pause: F3 still to raise, no review goes out; one the person
    // asks for is refused while it waits, said in a line.
    assert.strictEqual(paused(sim, WU, TOPIC, { shape: true }).review, null, 'a review with findings still to raise holds the next');
    sim.refuses(['agent', 'dispatch', WU, 'discussion', TOPIC, '--kind', 'review', '--final'], /^review dispatch blocked: /);

    // A break of its own takes the message in, answered by its question on
    // the map since the entry, which the talk settles at the next pause; the
    // next break drops F3, made moot since, closing the row.
    atABreak();
    sim.run(['topic', 'answered', WU, TOPIC, named(message), '--entry', asked]);
    theyDecide([asked, 'No: sync leaves where a window opens alone.']);
    atABreak();
    sim.run(['agent', 'surface', WU, 'discussion', TOPIC, review.id, 'F3']);

    // The synthesis's tensions are told one a break: the report read and
    // its tensions recorded, the first told; at the next the second, whose
    // mark closes the row, the person taking it up, a question on the map at
    // the next pause.
    atABreak();
    sim.run(['agent', 'ack', WU, 'discussion', TOPIC, synthesis.id, '--findings', 'T1,T2']);
    sim.run(['agent', 'surface', WU, 'discussion', TOPIC, synthesis.id, 'T1']);
    atABreak();
    sim.run(['agent', 'surface', WU, 'discussion', TOPIC, synthesis.id, 'T2']);
    const offline = ledger('ask', [], { ...PERSONS, text: 'Does a note open while the device is offline?' }).id;

    // A gap Claude noticed goes on the map at a pause; a break raises it,
    // and the record leaving it one answer, it lands as Claude's. The next
    // break names it among the calls landed since, and marks it looked at;
    // the person changes it, their replacement landing at the next pause.
    const edge = ledger('ask', [], { ...CLAUDES, text: EDGE }).id;
    atABreak();
    const { landed } = await raisedInTalk(sim, AT, ['--answers', edge], { ...leaningCall('It moves to the main screen.', 'It closes.'), question: EDGE, sort: 'one' });
    assert.ok(landed !== null, 'a gap with one answer lands as Claude\'s');
    assert.deepStrictEqual(atABreak().calls.map(({ id }) => id), [landed], 'the next break names the gap landed since');
    ledger('replace', ['--replaces', /** @type {string} */ (landed), '--reason', 'changed-mind'], { by: 'person', given: 'own', text: 'It closes with the screen.', why: 'A window off any screen is lost.', drops: ['the main screen'] });

    // The talk confirms discovery's soft decision and settles sync; nothing
    // waits or is open, and the topic closes. The person asks for the map
    // while the closing reader reads; its report brings the close round, and
    // the screen asks a verdict of the call they changed before their yes.
    theyDecide([titled, 'A note has no title.'], [syncs, 'A note stays on the device it was made on.'], [offline, 'Yes: a note lives on the device.']);
    askedToClose(sim, WU, TOPIC);
    decideTopic(sim, WU, TOPIC, undefined, { reading: () => sim.render(['map', `${WU}.${TOPIC}`], { expect: 'content' }) });
    assert.deepStrictEqual(gatesAnswered(sim).slice(-2), ['verdict', 'decided'], 'the screen asks the verdict of the call the person changed, then their yes');
  });

  it('a later session: an agent lost with the last session closed quietly, the calls landed since named and marked looked at; an experiment\'s report taken in as a measured finding citing it; and each decision something changed under settled at a break of its own — Claude\'s that holds held, Claude\'s that must change raised as its replacement, and the person\'s, left to Claude by name, raised as its replacement and landed on their word', async (t) => {
    undrawn(t);
    const syncAt = `${WU}.discussion.sync`;
    const { ids: [how] } = topicEntered(sim, WU, 'sync', [{ ...PERSONS, text: 'How do notes sync?' }]);
    const cloud = sim.run(['ledger', 'decide', syncAt, '--answers', how], null, JSON.stringify({ ...PERSONS, text: 'Notes sync through iCloud.', why: 'Every Mac has it.' })).id;

    // The first session: its questions; Claude's calls resting on sync's,
    // which the person heard and left to Claude, and their own; an
    // two experiments handed over and put off for later; and a deep dive
    // the session that dispatched it takes with it.
    const { ids: [placement, size, offline, conflicts, account] } = topicEntered(sim, WU, TOPIC, [
      { ...CLAUDES, text: 'Where does a new window open?' }, { ...CLAUDES, text: 'How big is a new window?' }, { ...CLAUDES, text: 'Does a note save while offline?' },
      { ...CLAUDES, text: 'How are two edits of one note reconciled?' }, { ...PERSONS, text: 'Which account does a note belong to?' },
    ]);
    const rests = ['--relies-on', cloud];
    /** Claude's call on `question`, resting on sync's, left to Claude once heard: the decision. @param {string} question @param {string} lean @param {string} other */
    const leftToClaude = async (question, lean, other) => (await raisedInTalk(sim, AT, ['--answers', question, ...rests], leaningCall(lean, other), { handed: 'asked' })).landed;
    const holds = await leftToClaude(offline, 'A note saves locally first.', 'A note waits for sync.');
    const changes = await leftToClaude(conflicts, 'The cloud\'s copy wins.', 'Both are kept.');
    const theirs = ledger('decide', ['--answers', account, ...rests], { ...PERSONS, text: 'The Apple ID signed in.', why: 'iCloud is per Apple ID.' }).id;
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

    // The later session: the entry closes the lost dive, and reads what came
    // in since — placement's report, and size abandoned between the
    // sessions; its opening names the calls landed since.
    const { lost, waiting: { experiments: [report, dropped], calls } } = topicEntered(sim, WU, TOPIC);
    assert.deepStrictEqual(lost, [dive.id], 'the entry closes the dive lost with the session that sent it');
    assert.deepStrictEqual(dropped, { id: sizing.id, title: 'Size', status: 'abandoned', report: null }, 'what came in names size, abandoned between the sessions');
    assert.deepStrictEqual(callsShown(sim, WU, TOPIC, calls), [holds, changes], 'the opening names Claude\'s calls landed since the person last looked');

    // A break takes in placement's report, and the talk settles its question
    // on it.
    atABreak();
    const measured = resultTakenIn(sim, WU, TOPIC, /** @type {string} */ (report.report));
    ledger('decide', ['--answers', placement, '--relies-on', measured], { ...PERSONS, text: 'Top left.', why: 'E1 found it fastest.' });

    // The breaks that follow take the decisions sync's change came under,
    // one reaching the person a break: Claude's that holds held; Claude's
    // that must change raised as its replacement; and the person's, which
    // they agree must change and leave to Claude, raised as its replacement,
    // landing on their word. What waits still names size's abandonment, said
    // once at the opening, which no break says again.
    const ways = {
      [holds]: /** @type {const} */ ('holds'),
      [changes]: { call: { ...leaningCall('The latest edit wins.', 'Both are kept.'), question: 'How are two edits of one note reconciled?' } },
      [theirs]: { call: { ...leaningCall('The account signed in to our service.', 'The Apple ID still.'), question: 'Which account does a note belong to?' }, handed: /** @type {const} */ ('named') },
    };
    let { affected, experiments } = atABreak();
    assert.deepStrictEqual(experiments, [dropped], 'what waits still names the abandonment the opening said');
    assert.deepStrictEqual(affected.map(({ id }) => id).sort(), [holds, changes, theirs].sort(), 'a break reads the decisions sync\'s change came under');
    for (let breaks = 0; affected.length > 0; breaks += 1) {
      assert.ok(breaks < 3, 'each break settles at least one');
      await affectedSettled(sim, WU, TOPIC, affected, 'one', ways);
      ({ affected } = atABreak());
    }
    theyDecide([size, 'Half the screen.']);
    decideTopic(sim, WU, TOPIC);
  });

  it('a decision resting on another of the topic\'s, which the talk replaces: the next break reads it as one something changed under, and Claude\'s, which must change, is raised as its replacement for a changed mind, naming the replacement its cause', async (t) => {
    undrawn(t);
    const FOCUS = 'Does a new note take focus?';
    const { ids: [opens, focus] } = topicEntered(sim, WU, TOPIC, [{ ...PERSONS, text: 'Where does a new note open?' }, { ...CLAUDES, text: FOCUS }]);
    const under = ledger('decide', ['--answers', opens], { ...PERSONS, text: 'Under the cursor.', why: 'A note follows the person.' }).id;
    const { landed: takes } = await raisedInTalk(sim, AT, ['--answers', focus, '--relies-on', under], { ...leaningCall('It takes focus.', 'It leaves focus.'), question: FOCUS }, { handed: 'asked' });

    // The person changes where a note opens; the next break reads Claude's
    // call on focus as resting on what changed, and it must change too.
    const main = ledger('replace', ['--replaces', under, '--reason', 'changed-mind'], { ...PERSONS, given: 'own', text: 'On the main screen.', why: 'One screen is enough.', drops: ['Under the cursor.'] }).id;
    const { affected } = atABreak();
    assert.deepStrictEqual(affected.map(({ id }) => id), [takes], 'the break reads the decision resting on the one replaced');
    const { raised } = await affectedSettled(sim, WU, TOPIC, affected, 'one', { [/** @type {string} */ (takes)]: { call: { ...leaningCall('It leaves focus.', 'It follows the pointer.'), question: FOCUS } } });
    const replaced = fs.readFileSync(path.join(sim.dir, '.agentic-workflows/.ledger.jsonl'), 'utf8').trim().split('\n').map((line) => JSON.parse(line))
      .find((event) => event.event === 'replaced' && event.replaces.startsWith(/** @type {string} */ (takes)));
    assert.ok(raised[/** @type {string} */ (takes)] !== undefined && replaced !== undefined, 'Claude\'s call is replaced');
    assert.deepStrictEqual([replaced.reason, replaced.cause.startsWith(main)], ['changed-mind', true], 'for a changed mind, its cause the replacement on the topic');
    assert.deepStrictEqual(atABreak().affected, [], 'nothing is left resting on what changed');
  });

  /**
   * A perspective pair on a question of the topic sent by a conversation
   * since gone, `landing` the halves whose report landed before it went.
   * @param {number[]} landing
   */
  const pairLeft = (landing) => {
    const { ids: [syncs] } = topicEntered(sim, WU, TOPIC, [{ ...PERSONS, text: 'Does a note sync across devices?' }]);
    const gone = sim.session('gone', GONE);
    const pair = gone.run(['agent', 'dispatch', WU, 'discussion', TOPIC, '--kind', 'perspective', '--label', 'user-centric', '--label', 'capability-first']);
    for (const { id } of pair.agents) gone.run(['brief', 'perspective', WU, TOPIC, '--question', syncs, '--agent', id]);
    for (const n of landing) sim.write(pair.agents[n].file, '# The case\n');
    return pair.agents.map(({ id }) => id);
  };

  /** Whether a half of a pair still waits for a synthesis once the talk pauses. */
  const halfWaits = () => sim.run(['agent', 'scan', WU, 'discussion', TOPIC]).pending.some((/** @type {{kind: string}} */ { kind }) => kind === 'perspective');

  it('a perspective pair the last session sent, one half landed and the other lost with it: the entry closes both, each once, and the opening offers the pair again, once; no half is left for a synthesis to offer it a second time', () => {
    const [landed, lost] = pairLeft([0]);
    const entry = topicEntered(sim, WU, TOPIC);
    assert.deepStrictEqual(entry.lost, [lost], 'the entry names the half lost with the conversation that sent it');
    assert.deepStrictEqual(entry.closed, [lost, landed], 'each half closed once, the landed report unread');
    assert.deepStrictEqual(entry.offered, [[lost, landed]], 'the pair offered again, once');
    assert.strictEqual(halfWaits(), false, 'no half waits for a synthesis');
  });

  it('a perspective pair the last session sent, both halves lost with it: the first closes the pair, the second, closed already, is passed by, and the opening offers the pair again, once', () => {
    const pair = pairLeft([]);
    const entry = topicEntered(sim, WU, TOPIC);
    assert.deepStrictEqual([...entry.lost].sort(), [...pair].sort(), 'the entry names both halves lost');
    assert.deepStrictEqual(entry.closed, entry.lost, 'each half closed once, the second passed by');
    assert.deepStrictEqual(entry.offered, [entry.lost], 'the pair offered again, once');
    assert.strictEqual(halfWaits(), false, 'no half waits for a synthesis');
  });

  it('the handover: "decide the rest" raises each open point — one put to the person before lands as their "don\'t care"; one that need not reach them lands as Claude\'s, handed over and weighing nothing; a point from before, danger and a kind under their care entry always reach them, the settling stopping where they turn from one and carrying on, handed as it was, once they answer it; a question an experiment still measures is left to it; what landed named, and the experiment, holding the close, abandoned on their word', async (t) => {
    undrawn(t);
    const PLAIN = 'Does a note show its date?';
    const EARLIER = 'Does a note show its word count?';
    const BEFORE = 'Does a note keep its colour?';
    const DANGER = 'Does closing a note delete its text?';
    const CARED = 'What does an empty note say?';
    const MEASURED = 'How fast does a note open?';
    sim.env = { ...sim.env, ...labelling({ [PLAIN]: 'look', [EARLIER]: 'look', [DANGER]: 'danger', [CARED]: 'words' }) };

    // The person's care entry on words, added on the care screens.
    sim.render(['care'], { expect: 'content' });
    sim.render(answerGate(sim, 'care entries', '--pick', 'n').next.argv.slice(1), { expect: 'content' });
    const words = shownRows(sim).find(({ next }) => next.kind === 'engine' && next.argv.includes('words'));
    assert.ok(words, 'the care kinds offer words');
    sim.render(sim.run(answerGate(sim, 'care kind', '--pick', words.key).next.argv).next.argv.slice(1), { expect: 'content' });

    const { ids: [earlier, plain, before, danger, cared, measured] } = topicEntered(sim, WU, TOPIC, [
      { ...CLAUDES, text: EARLIER }, { ...CLAUDES, text: PLAIN }, { ...CLAUDES, text: BEFORE, from_before: 'D3' }, { ...CLAUDES, text: DANGER }, { ...CLAUDES, text: CARED }, { ...CLAUDES, text: MEASURED },
    ]);
    const experiment = experimentHanded(sim, WU, TOPIC, measured, 'open-time');
    answerGate(sim, 'experiment spawn gate', '--pick', 'l');
    const asked = { [earlier]: EARLIER, [plain]: PLAIN, [before]: BEFORE, [danger]: DANGER, [cared]: CARED };
    const calls = Object.fromEntries(Object.entries(asked).map(([id, question]) => [id, { ...leaningCall('As Claude leans.', 'Another way.'), question }]));

    // The word count, put to the person earlier in the talk, is left open
    // as they turn from it.
    await raisedInTalk(sim, AT, ['--answers', earlier], calls[earlier], { answer: null });

    // The handover raises each point in turn: the word count, heard before,
    // lands as their "don't care"; the date, unseen, as Claude's, handed
    // over; the point from before is put to them and answered; danger is
    // put to them and they turn from it, so the settling stops there.
    const first = await settledEach(sim, WU, TOPIC, { handed: 'all', calls, turnsFrom: danger });
    assert.deepStrictEqual(Object.keys(first.raised), [earlier, plain, before, danger], 'the settling raises each point in turn, stopping at the one the person turns from');

    // Their answer to it comes later: the settling carries on from the next
    // point, handed as it was, leaving the one an experiment measures to it.
    sim.run(['raise', 'answer', first.raised[danger].raise, '--pick', leansTo(first.raised[danger], calls[danger])], null, JSON.stringify({ why: 'Closing never deletes.' }));
    const rest = await settledEach(sim, WU, TOPIC, { handed: 'all', calls, landed: first.landed });
    assert.deepStrictEqual(Object.keys(rest.raised), [cared], 'the settling carries on from the next point, leaving the measured one to its experiment');
    const handed = trustLines(sim).map((line) => JSON.parse(line)).filter(({ type, handed: h }) => type === 'raise' && h).map(({ chain }) => asked[Object.keys(asked).find((id) => chain.startsWith(id)) ?? '']);
    assert.deepStrictEqual(handed, [PLAIN], 'the date alone lands handed over; the word count lands as their "don\'t care", the rest come to the person');

    // Toward the close, the experiment still out holds it: the person
    // abandons it, its question open again, and answers it themselves.
    sim.run(['experiment', 'abandon', WU, TOPIC, experiment.id, '--reason', 'the person knows the answer']);
    theyDecide([measured, 'At once.']);
    decideTopic(sim, WU, TOPIC);
  });

  it('Claude\'s offer after a run of agreements, one point measured by an experiment still running and another by one whose result is in: the answer that brings it carries it, the offer read and said in the talk, its yes waiting on the running experiment and the result in read first, the person\'s yes recorded through the verb; the result read, then each point left raised — the one Claude may settle landing as Claude\'s, the others put to the person — the running one left to its experiment, which holds the close; it reports, and asked to close, what waits is read first and its result taken in, the question settled, and the topic closes', async (t) => {
    undrawn(t);
    // The person's other projects agree with Claude on behaviour, so three
    // agreements here quieten it; look still asks.
    const kinds = ['behaviour', 'behaviour', 'behaviour', 'look', 'look', 'look', 'look', 'look', 'behaviour', 'look'];
    const texts = kinds.map((kind, n) => `Does a note keep its ${kind} setting ${n + 1}?`);
    sim.env = { ...sim.env, ...labelling(Object.fromEntries(texts.map((text, n) => [text, kinds[n]]))) };
    const elsewhere = history({ project: newId(), start: Date.now() - DAY });
    elsewhere.agree(30, 'behaviour');
    fs.writeFileSync(path.join(sim.configDir, TRUST_LOG), lines(...elsewhere.events));
    const { ids: [opens, fades, ...ids] } = topicEntered(sim, WU, TOPIC, [
      { ...CLAUDES, text: 'How fast does a note open?' }, { ...CLAUDES, text: 'How fast does a closed note fade?' }, ...texts.map((text) => ({ ...CLAUDES, text })),
    ]);
    const calls = Object.fromEntries(ids.map((id, n) => [id, { ...leaningCall('It keeps it.', 'It drops it.'), question: texts[n] }]));

    // Two experiments handed to the laboratory: opening time still runs;
    // fading time reports before the offer.
    const [running, reporting] = [[opens, 'open-time'], [fades, 'fade-time']].map(([question, slug]) => {
      const made = experimentHanded(sim, WU, TOPIC, question, slug);
      answerGate(sim, 'experiment spawn gate', '--pick', 'l');
      return made;
    });
    const lab = sim.session('lab');
    /** The laboratory works `made` to its report, and concludes it. @param {{id: string, dir: string}} made */
    const concluded = (made) => {
      lab.run(['enter', 'experiment', WU, TOPIC, '--record', made.id]);
      for (const step of ['advance', 'approve', 'advance']) lab.run(['experiment', step, WU, TOPIC, made.id]);
      lab.write(path.relative(sim.dir, path.join(made.dir, 'report.md')), '# Report\n\n## Results\n\nAs measured.\n');
      lab.run(['experiment', 'conclude', WU, TOPIC, made.id, '--verdict', 'as measured']);
    };
    concluded(reporting);

    // Eight agreements running: the eighth's answer carries the offer, its
    // yes waiting on the experiment still running, the result in read first.
    /** @type {any} */
    let answer = {};
    for (const id of ids.slice(0, 8)) answer = (await raisedInTalk(sim, AT, ['--answers', id], calls[id])).answered;
    assert.ok(answer.convergence, 'the eighth agreement running brings the offer');
    sim.render(['convergence', `${WU}.${TOPIC}`], { expect: 'content' });
    sim.run(['convergence', 'accept', WU, TOPIC]);
    const { raised: settled, read } = await settledEach(sim, WU, TOPIC, { handed: 'no', calls });
    assert.strictEqual(read.length, 1, 'the result in is read before anything is raised');
    assert.deepStrictEqual(ids.slice(8).map((id) => settled[id].decision), ['proceed', 'ask'], 'the behaviour point Claude settles, the look point comes to the person');
    assert.ok(settled[fades] !== undefined && settled[opens] === undefined, 'the point whose result was read is raised; the one still measured is left to its experiment');

    // The experiment still out holds the close, and the person waits on it.
    // It reports; asked to close, what waits is read first, its result
    // taken in at that break, the question settled on it in the talk; asked
    // again, nothing waits, and the topic closes.
    concluded(running);
    const { experiments: [{ report }] } = askedToClose(sim, WU, TOPIC);
    const measured = resultTakenIn(sim, WU, TOPIC, /** @type {string} */ (report));
    ledger('decide', ['--answers', opens, '--relies-on', measured], { ...PERSONS, text: 'At once.', why: 'The experiment measured it.' });
    askedToClose(sim, WU, TOPIC);
    decideTopic(sim, WU, TOPIC);
  });

  it('points that belong elsewhere: one needing decisions no topic owns becomes a topic of the epic\'s on the person\'s yes, its question moved there by message; points put off for later in three goes — two items taken together, export and print on one and the image on its own, one horizon asked for both, the roadmap holding none to pick, named in the talk; links on a new horizon, the pick\'s new row named in the talk; tags on a horizon picked from the roadmap\'s — each question moved to its item', () => {
    const { ids: [sharing, exporting, printing, imaging, linking, tagging] } = topicEntered(sim, WU, TOPIC, [
      { ...PERSONS, text: 'Who may see a shared note?' }, { ...CLAUDES, text: 'Does a note export as PDF?' }, { ...CLAUDES, text: 'Does a note print?' },
      { ...CLAUDES, text: 'Does a note share as an image?' }, { ...CLAUDES, text: 'Does a note link to another?' }, { ...CLAUDES, text: 'Does a note take tags?' },
    ]);

    // Sharing needs decisions of its own: on the person's yes it is added
    // with its brief, and its question goes there with a message.
    sim.run(['topic', 'add', WU, 'sharing', '--summary', 'Who sees a shared note', '--brief', briefDraft(sim, WU, 'sharing')]);
    const content = sim.write(`.agentic-workflows/.cache/${WU}/discussion/${TOPIC}/message-who-sees.md`, 'Who sees a shared note\n\nSharing needs decisions of its own.\n');
    const sent = sim.run(['topic', 'send', WU, 'sharing', '--from', TOPIC, '--content', content, '--slug', 'who-sees']);
    ledger('move', ['--question', sharing, '--to', 'sharing'], PERSONS);
    sim.render(['send-report', `${WU}.sharing`, '--sent', sent.message_path], { expect: 'content' });

    // Export, print and an image put off in one go: export and print belong
    // together on one item, the image on its own, one horizon asked for
    // both; the roadmap holds none to pick, so the person names it in the
    // talk. Links later, on a new horizon: the pick offers the roadmap's, and
    // its new row is named in the talk. Tags on the roadmap's horizon, picked.
    backlogged(sim, WU, TOPIC, [{ item: 'note-output', questions: [exporting, printing] }, { item: 'note-image', questions: [imaging] }], { horizon: 'later' });
    backlogged(sim, WU, TOPIC, [{ item: 'note-links', questions: [linking] }], { horizon: 'someday' });
    backlogged(sim, WU, TOPIC, [{ item: 'note-tags', questions: [tagging] }], { horizon: 'later' });

    theyDecide([ledger('ask', [], { ...PERSONS, text: 'What does a note window cover?' }).id, 'A window of its own.']);
    decideTopic(sim, WU, TOPIC);
  });
});

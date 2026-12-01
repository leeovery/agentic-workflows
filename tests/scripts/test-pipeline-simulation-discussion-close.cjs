'use strict';

// ---------------------------------------------------------------------------
// The pipeline simulation's discussion, at its close: a topic's close in
// the order its skill's prose runs it (ledger-discussion-process,
// closing.md). The close sent back and come round again: another closing
// pass declined, then taken; the close refused for a question open and for
// a message waiting. A closing reader lost with the conversation that sent
// it, sent once more and ending with nothing, the pass skipped. A close
// asked in the same message as an answer, what waits read first and taken
// in before it; then a reader ending with no report while the person
// speaks, its row closed as its notification comes, the close round at
// once and one sent once more. The conversation before the close is
// test-pipeline-simulation-discussion.cjs's.
//
// Layer: simulation. World: an epic of two topics, its map approved
// (`worlds.notesMapped`, pipeline-world.cjs), copied per scenario; each
// replays the engine calls the skill prose makes, in prose order, and the
// oracle (pipeline-oracle.cjs) audits the whole state after every mutation.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const {
  Sim, worlds, send, decideTopic, closingPass, payloadWritten, aBreak, askedToClose, leansTo, topicEntered, raisedInTalk, logged, PERSONS, CLAUDES,
} = require('./pipeline-world.cjs');
const { leaningCall } = require('./ledger-world.cjs');
const { undrawn } = require('./raise-world.cjs');
const { labelAnswers } = require('./labels.cjs');

const WU = 'notes';
const TOPIC = 'note-window';
const AT = `${WU}.discussion.${TOPIC}`;
// A process that no longer runs: the conversation that dispatched an agent, gone.
const GONE = 2147483646;

/** A labeller armed for each question worded as a key, as `kind`; every other call answered with no login. @param {Record<string, string>} kinds */
const labelling = (kinds) => ({
  CLAUDE_STUB_ANSWERS: JSON.stringify({ ...Object.fromEntries(Object.entries(kinds).map(([text, kind]) => [text, labelAnswers(/** @type {any} */ (kind))])), '': 'no-login' }),
});

/** A message's name, as `topic answered` takes it, from its path. @param {string} file */
const named = (file) => path.basename(file, '.md');

describe('pipeline simulation: a topic\'s close', () => {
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

  it('the close sent back and come round again: the reads put a question the brief left open on the map, the person declines another pass, the close refused for that question open, which the talk settles, opening another; at the next close the pass is taken, and a message landing as it closes refuses it, taken in at a break; then the close, another pass taken', () => {
    const { ids: [shape] } = topicEntered(sim, WU, TOPIC, [{ ...PERSONS, text: 'What does a note window cover?' }]);
    theyDecide([shape, 'A window of its own.']);

    // The first close: its reader sent, Claude's reads find the brief's
    // question never reached the map and put it there; the topic moved, the
    // person declines another pass; the close is refused for it open, and
    // the talk settles it, opening a question of its own, settled too.
    let missed = '';
    closingPass(sim, WU, TOPIC, { another: 'decline', reads: () => { missed = ledger('ask', [], { ...PERSONS, text: 'Does a note remember its place on screen?' }).id; } });
    payloadWritten(sim, WU, TOPIC, { lines: [], candidates: [] });
    sim.refuses(['checklist', 'close', 'decided', WU, TOPIC], /questions-closed/);
    const size = ledger('ask', [], { ...PERSONS, text: 'Does it remember its size too?' }).id;
    theyDecide([missed, 'It opens where it was.'], [size, 'It keeps its size.']);

    // The next close takes another pass; a message lands from another
    // topic's session as it closes, refusing it, and the break the talk
    // comes back to takes it in.
    closingPass(sim, WU, TOPIC);
    payloadWritten(sim, WU, TOPIC, { lines: [], candidates: [] });
    send(sim, WU, TOPIC, 'sync', 'late-word');
    sim.refuses(['checklist', 'close', 'decided', WU, TOPIC], /mailbox-empty/);
    const { mail: [message] } = atABreak();
    const asked = ledger('ask', [], { ...CLAUDES, text: 'Does the late word change where a note opens?' }).id;
    sim.run(['topic', 'answered', WU, TOPIC, named(message), '--entry', asked]);
    theyDecide([asked, 'No.']);
    decideTopic(sim, WU, TOPIC);
    assert.deepStrictEqual(sim.run(['agent', 'scan', WU, 'discussion', TOPIC]).incorporated.map((/** @type {{kind: string}} */ { kind }) => kind), ['closing-pass', 'closing-pass', 'closing-pass'],
      'the first close sent its reader, and each later one another, the person taking it');
  });

  it('a closing reader lost with the conversation that sent it: the next entry closes it, and the close sends one once more, which ends with nothing to read; two readers of this close ended, the person closes without one, the pass skipped', () => {
    const { ids: [shape] } = topicEntered(sim, WU, TOPIC, [{ ...PERSONS, text: 'What does a note window cover?' }]);
    theyDecide([shape, 'A window of its own.']);

    // Asked to close, the close sends its reader; the conversation that
    // sent it ends before it reports.
    const gone = sim.session('gone', GONE);
    gone.read(['checklist', 'show', 'decided', WU, TOPIC]);
    gone.run(['agent', 'scan', WU, 'discussion', TOPIC]);
    logged(sim, WU, TOPIC, 'The topic comes to its close.');
    const pass = gone.run(['agent', 'dispatch', WU, 'discussion', TOPIC, '--kind', 'closing-pass']);
    gone.run(['brief', 'closing-pass-reader', WU, TOPIC, '--agent', pass.id]);

    // The next conversation's entry closes it, lost. Asked to close again,
    // the close sends a reader once more, which ends with nothing to read:
    // two readers of this close have ended, and the person closes without one.
    assert.deepStrictEqual(topicEntered(sim, WU, TOPIC).lost, [pass.id], 'the entry closes the reader lost with the conversation that sent it');
    decideTopic(sim, WU, TOPIC, undefined, { lost: 1, ended: 1 });
  });

  it('a close asked in the same message as an answer: the answer taken through its raise, then what waits read first — a message waiting is taken in, one item, and the close waits on it; settled, asked again, nothing waits and the close comes; the person speaks while its reader reads, and the reader ends with no report: its row closed there and then, the close comes round at once, counts it ended and sends one once more', async (t) => {
    undrawn(t);
    const LOOK = 'What colour is a new note?';
    sim.env = { ...sim.env, ...labelling({ [LOOK]: 'look' }) };
    const { ids: [shape, colour] } = topicEntered(sim, WU, TOPIC, [{ ...PERSONS, text: 'What does a note window cover?' }, { ...CLAUDES, text: LOOK }]);
    theyDecide([shape, 'A window of its own.']);

    // A gap put to the person; a message lands from sync meanwhile. They
    // answer the gap and ask to close in one message: the answer is taken,
    // then what waits read first, and the message is the break's one item.
    const call = { ...leaningCall('Yellow.', 'White.'), question: LOOK };
    const { raised } = await raisedInTalk(sim, AT, ['--answers', colour], call, { answer: null });
    send(sim, WU, TOPIC, 'sync', 'late-word');
    sim.run(['raise', 'answer', raised.raise, '--pick', leansTo(raised, call)], null, JSON.stringify({ why: 'Yellow, as Claude said.' }));
    const { mail: [message] } = askedToClose(sim, WU, TOPIC);
    assert.ok(message !== undefined, 'the message waiting is read before the close');
    const asked = ledger('ask', [], { ...CLAUDES, text: 'Does the late word change a note\'s colour?' }).id;
    sim.run(['topic', 'answered', WU, TOPIC, named(message), '--entry', asked]);
    theyDecide([asked, 'No.']);

    // Asked again, nothing waits: the close. The person speaks while the
    // reader reads; it ends with no report, which brings the close round,
    // and one goes out once more.
    askedToClose(sim, WU, TOPIC);
    decideTopic(sim, WU, TOPIC, undefined, { ended: 1, endsReading: true, reading: () => sim.render(['map', `${WU}.${TOPIC}`], { expect: 'content' }) });
  });
});

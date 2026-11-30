'use strict';

// ---------------------------------------------------------------------------
// The pipeline simulation's discussion: a topic worked from its entry to its
// close in the order its skill's prose runs it — the brief's open question
// put on the map at the entry; the topic's shape agreed as one question,
// each of its rules a decision of the person's; where points stand in the
// talk set at a pause, several in one call; a gap Claude fills raised in the
// talk, its ways said in the order the raise gives them and the person's
// pick recorded by the way's number; then the close, its checklist seen
// first, the engine's own read of the record holding, Claude's compliance
// read marked, and the decided gate's yes. And the handover: the rest handed
// to Claude, each point still raised, a point from before still the
// person's to answer.
//
// Layer: simulation. World: the project every scenario starts from
// (pipeline-world.cjs), a copy per scenario; each replays the engine calls
// the skill prose makes, in prose order, and the oracle
// (pipeline-oracle.cjs) audits the whole state after every mutation.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const { Sim, mappedEpic, enterEntry, decideTopic } = require('./pipeline-world.cjs');
const { leaningCall } = require('./ledger-world.cjs');
const { undrawn } = require('./raise-world.cjs');

describe('pipeline simulation: a topic\'s discussion', () => {
  let sim;
  beforeEach(() => { sim = new Sim(); });
  afterEach(() => { sim.destroy(); });

  it('the brief\'s open question on the map at the entry; the shape one question answered by each of its rules, the person\'s; points moved to exploring and converging at a pause, several at once, the map showing each where the talk has it; a gap raised in the talk, said from its ways, the lean by its number, and the person\'s pick recorded by the way\'s; the close\'s checklist seen first, the record kept by the engine\'s read, then closed through the decided gate', async (t) => {
    undrawn(t);
    const wu = 'notes';
    const topic = 'note-window';
    mappedEpic(sim, wu, [topic]);
    enterEntry(sim, wu, 'discussion', topic);
    const at = `${wu}.discussion.${topic}`;
    const claudes = { by: 'claude', who_moved_whom: 'none' };
    const person = { by: 'person', who_moved_whom: 'none' };
    /** One write, its content on stdin: its short id. @param {string[]} args @param {Record<string, unknown>} content */
    const ledger = (args, content) => sim.run(['ledger', ...args], null, JSON.stringify(content)).id;

    // Entering: each question the brief leaves open goes on the map.
    const sync = ledger(['ask', at], { ...claudes, text: 'Does a note sync across devices?' });

    // The shape, agreed: one question, each rule a decision answering it.
    const shape = ledger(['ask', at], { ...person, text: 'What does a note cover, and how does it broadly work?' });
    sim.run(['ledger', 'state', at, `${shape}=exploring`]);
    for (const rule of ['A note is a window of its own.', 'A note keeps its text exactly as typed.']) {
      ledger(['decide', at, '--answers', shape], { ...person, given: 'own', text: rule, why: 'The person said so.', rules_out: [] });
    }

    // A pause: where the open points stand, set together.
    const title = ledger(['ask', at], { ...claudes, text: 'Does a note have a title?' });
    sim.run(['ledger', 'state', at, `${sync}=converging`, `${title}=exploring`]);
    const states = Object.fromEntries(JSON.parse(sim.read(['ledger', 'map', wu, topic])).questions.map((/** @type {{id: string, state: string}} */ q) => [q.id, q.state]));
    assert.deepStrictEqual([states[sync], states[title], states[shape]], ['converging', 'exploring', 'decided'], 'the map shows each where the talk has it');

    // A gap Claude fills, raised in the talk: nothing drawn, the ways in the
    // order to say them, and the person's pick recorded by the way's number.
    const raised = await sim.runAsync(['raise', at, '--answers', title], null, JSON.stringify({ ...leaningCall('A note has no title.', 'A note has a title.'), question: 'Does a note have a title?' }));
    assert.strictEqual(raised.decision, 'ask');
    assert.strictEqual(sim.sections, '', 'a raise in the talk draws nothing');
    const lean = raised.ways.find((/** @type {{pick: string}} */ way) => way.pick === raised.lean);
    assert.strictEqual(lean.text, 'A note has no title.', 'the lean is named by its way\'s number');
    sim.run(['raise', 'answer', raised.raise, '--pick', lean.pick], null, JSON.stringify({ why: 'A title is clutter on a small window.' }));
    ledger(['decide', at, '--answers', sync], { ...person, given: 'own', text: 'A note stays on the device it was made on.', why: 'Sync is its own piece of work.', rules_out: [] });

    sim.write(`.ledger/${wu}/topics/${topic}/log.md`, `# ${topic}\n\nThe shape, a title and sync talked through.\n`);
    const shown = JSON.parse(sim.read(['checklist', 'show', 'decided', wu, topic]));
    const item = (/** @type {string} */ key) => shown.items.find((/** @type {{key: string}} */ i) => i.key === key);
    assert.deepStrictEqual([item('record-kept').state, item('compliance').state], ['done', 'open'], 'the engine reads the record kept itself; compliance is Claude\'s read');
    decideTopic(sim, wu, topic);
    assert.strictEqual(sim.read(['manifest', 'get', `${wu}.discussion.${topic}`, 'status']), 'completed');
  });

  it('the handover: "decide the rest" raises each open point, so a call the rule would ask lands as Claude\'s, marked the person\'s "don\'t care", while a point from before still comes to them and is answered there; nothing left open, the topic closes', async (t) => {
    undrawn(t);
    const wu = 'notes';
    const topic = 'note-window';
    mappedEpic(sim, wu, [topic]);
    enterEntry(sim, wu, 'discussion', topic);
    const at = `${wu}.discussion.${topic}`;
    /** Claude's question `text`, a point from before where `fromBefore` names its id: its short id. @param {string} text @param {string|null} [fromBefore] */
    const ask = (text, fromBefore = null) => sim.run(['ledger', 'ask', at], null, JSON.stringify({ by: 'claude', who_moved_whom: 'none', text, ...(fromBefore === null ? {} : { from_before: fromBefore }) })).id;
    /** Claude's call on `question`, worded `text`, raised in the talk: the raise's answer. @param {string} question @param {string} text */
    const raised = (question, text) => sim.runAsync(['raise', at, '--answers', question], null, JSON.stringify({ ...leaningCall('Ten points.', 'Square.'), question: text }));
    const CORNERS = 'What radius are a note\'s corners?';
    const COLOUR = 'Does a note keep its colour?';
    const corners = ask(CORNERS);
    const colour = ask(COLOUR, 'D3');

    // Handed over: the rule asks of the person, so the call lands as the
    // person's "don't care", nothing put to them.
    const handed = await raised(corners, CORNERS);
    assert.strictEqual(handed.decision, 'ask');
    sim.run(['raise', 'answer', handed.raise, '--dont-care']);

    // A point from before always comes to the person, handed over or not.
    const before = await raised(colour, COLOUR);
    assert.strictEqual(before.decision, 'ask', 'a point from before is never landed by the handover');
    sim.run(['raise', 'answer', before.raise, '--pick', before.lean], null, JSON.stringify({ why: 'Colour is how notes are told apart.' }));

    const record = sim.run(['ledger', 'record', wu, topic]);
    const answering = (/** @type {string} */ question) => record.decisions.find((/** @type {{answers: string[]}} */ d) => d.answers.includes(question));
    assert.deepStrictEqual([answering(corners).by, answering(corners).given], ['claude', 'dont-care'], 'the handed call is Claude\'s, the person\'s "don\'t care"');
    assert.strictEqual(answering(colour).by, 'person', 'the point from before is the person\'s answer');
    assert.deepStrictEqual(sim.run(['ledger', 'map', wu, topic]).questions.filter((/** @type {{stands: string}} */ q) => q.stands === 'open'), [], 'nothing is left open');

    sim.write(`.ledger/${wu}/topics/${topic}/log.md`, `# ${topic}\n\nThe rest handed over; the colour from before put to the person.\n`);
    decideTopic(sim, wu, topic);
    assert.strictEqual(sim.read(['manifest', 'get', `${wu}.discussion.${topic}`, 'status']), 'completed');
  });
});

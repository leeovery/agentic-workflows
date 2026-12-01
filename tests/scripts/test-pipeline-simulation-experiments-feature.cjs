'use strict';

// ---------------------------------------------------------------------------
// The pipeline simulation's experiments in a feature: the spawn worked now
// or put off until the feature's Continue (24.S18), the laboratory's leave
// back into the conversation by the unit's Continue, decided over a concluded
// experiment and on to its specification; the question on the map an
// experiment measures, and its report reaching the topic as a message once
// that question closed, the close waiting on it while it is out, the
// message taken in as any report is, a measured finding citing it; a
// result reported on a question still open and not yet taken in, which the
// handover puts to the person, the talk turning to it until a break takes
// it in, or which the person settles first, the close waiting on it until
// a break takes it in; and
// the laboratory left for the menu landing on the start menu, never the
// laboratory again. Each spawn is handed over as the discussion hands it —
// its problem, the record, the log, then the spawn gate — and a result is
// taken in at the next entry, a measured finding citing the report. An
// epic's are test-pipeline-simulation-experiments.cjs's.
//
// Layer: simulation. World: the project every scenario starts from
// (pipeline-world.cjs), a copy per scenario; each replays the engine calls
// the skill prose makes, in prose order, and the oracle
// (pipeline-oracle.cjs) audits the whole state after every mutation.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const {
  Sim, sessionLog, continueUnit, startMenu, labEntry, handoffBy, follow, answerGate, decideTopic, askedOn, topicEntered, experimentHanded, resultTakenIn, settledEach, closingPass, payloadWritten, aBreak, leansTo,
} = require('./pipeline-world.cjs');
const { leaningCall } = require('./ledger-world.cjs');

/**
 * An experiment handed over on the feature's question `question`, and the
 * spawn gate it shows answered `pick`: what the create answered, and the
 * gate's next.
 * @param {Sim} sim @param {string} wu @param {string} question @param {string} slug @param {'y'|'l'} pick
 */
function spawned(sim, wu, question, slug, pick) {
  const made = experimentHanded(sim, wu, wu, question, slug);
  return { made, next: answerGate(sim, 'experiment spawn gate', '--pick', pick).next };
}

/** The laboratory's leave, an end's next once its series has nothing left to work: the unit's Continue. @param {Sim} sim @param {string} wu @param {{next: import('../../skills/ledger-engine/scripts/domain/projections/surfaces.cjs').Next}} ended */
function leaveTheLab(sim, wu, { next }) {
  assert.deepStrictEqual(next, { kind: 'engine', argv: ['handoff', 'unit', wu] });
  return handoffBy(sim, next.argv).invoked;
}

/** The feature's topic closed into its spec, and its `next` followed there. @param {Sim} sim @param {string} wu */
function intoTheSpec(sim, wu) {
  const { next } = decideTopic(sim, wu, wu);
  assert.deepStrictEqual(next, { kind: 'handoff', skill: 'ledger-specification-process', args: ['feature', wu] });
  follow(sim, next);
}

/**
 * Claude's answer to a question on the topic's map, once nothing measures it.
 * @param {Sim} sim @param {string} wu @param {string} topic @param {string} question @param {string} text
 */
function claudeDecides(sim, wu, topic, question, text) {
  sim.run(['ledger', 'decide', `${wu}.discussion.${topic}`, '--answers', question], null,
    JSON.stringify({ by: 'claude', who_moved_whom: 'none', text, why: 'The experiments settled it.' }));
}

describe('pipeline simulation: experiments, in a feature', () => {
  let sim;
  beforeEach(() => { sim = new Sim(); });
  afterEach(() => { sim.destroy(); });
  it('a single-topic leave: the laboratory picker\'s back, and the next experiment\'s gate\'s menu row, land on the start menu, never the laboratory again', () => {
    const wu = 'frame-rate';
    sim.run(['workunit', 'create', wu, 'feature', '--description', 'Frame pacing', '--session-log-file', sessionLog(sim, wu)]);
    continueUnit(sim, wu);
    topicEntered(sim, wu, wu);
    for (const slug of ['vsync-cost', 'jank-budget']) assert.deepStrictEqual(spawned(sim, wu, askedOn(sim, wu, wu, `What does ${slug} settle?`), slug, 'l').next, { kind: 'continue' });
    // 24.S18: put off for later, the laboratory is reached by the feature's
    // Continue while a record waits unrun.
    assert.strictEqual(continueUnit(sim, wu).text, `Invoke \`/ledger-experiment-process feature ${wu} ${wu}\`.`);
    sim.handOver();

    // Two live records put the entry's pick to the person; a back out of it,
    // on a unit whose Continue would hand straight back on, lands on the
    // start menu — no position, the state re-read, the unit still there.
    assert.strictEqual(sim.run(['enter', 'experiment', wu, wu]).entered, false);
    assert.strictEqual(follow(sim, answerGate(sim, 'experiment pick', '--pick', 'b').next).line, '→ Start');
    assert.ok(startMenu(sim).some(({ next }) => next?.kind === 'engine' && next.argv.join(' ') === `handoff unit ${wu}`),
      'the start menu lists the unit the laboratory was entered from');

    // One record picked and ended and the other still live, its end's gate
    // offering the next experiment leads its menu row to the same start
    // menu.
    continueUnit(sim, wu);
    sim.handOver();
    sim.run(['enter', 'experiment', wu, wu]);
    assert.strictEqual(sim.run(answerGate(sim, 'experiment pick', '--pick', 'E1').next.argv).entered, true);
    const ended = sim.run(['experiment', 'abandon', wu, wu, 'E1', '--reason', 'covered by jank-budget']);
    sim.render(ended.next.argv.slice(1), { expect: 'content' });
    assert.deepStrictEqual(answerGate(sim, 'experiment next gate', '--pick', 'm').next, { kind: 'handoff', skill: 'ledger', args: [] });
  });

  it('feature experiments: the waiting conversation routes to the laboratory and back, and decided over them goes on to its specification', () => {
    const wu = 'render-path';
    sim.run(['workunit', 'create', wu, 'feature', '--description', 'Rendering decisions', '--session-log-file', sessionLog(sim, wu)]);
    continueUnit(sim, wu);
    topicEntered(sim, wu, wu);

    // The spawn holds the conversation behind its evidence: the unit's
    // Continue goes to the laboratory until the wait releases. 24.S18:
    // worked now, the spawn gate's yes hands off to the laboratory, which
    // starts in a fresh context.
    const budget = askedOn(sim, wu, wu, 'What frame budget do we hold to?');
    const e1 = spawned(sim, wu, budget, 'frame-budget', 'y');
    follow(sim, e1.next);
    assert.strictEqual(labEntry(sim, wu, wu, e1.made.id), 'E1');
    sim.run(['experiment', 'advance', wu, wu, 'E1']);
    sim.run(['experiment', 'approve', wu, wu, 'E1']);
    sim.run(['experiment', 'advance', wu, wu, 'E1']);
    sim.run(['experiment', 'runs', wu, wu, 'E1', '--file', sim.write(`.ledger/.cache/${wu}/experiment/${wu}/E1-runs.json`,
      JSON.stringify([{ condition: 'a full scroll', of: 3, values: [16.1, 16.4, 15.9], unit: 'ms' }]))]);
    sim.write(path.relative(sim.dir, path.join(e1.made.dir, 'report.md')), '# Report — E1\n\n## Results\n\nA full scroll holds 16 ms.\n');
    const concluded = sim.run(['experiment', 'conclude', wu, wu, 'E1', '--verdict', 'budget holds at 60fps']);

    // The series has nothing left to work: the conclusion's next is the
    // laboratory's leave, the unit's Continue, back into the conversation,
    // whose entry names the report not yet taken in; taken in, it is a
    // measured finding citing the report, which the question it measured is
    // settled on.
    assert.strictEqual(leaveTheLab(sim, wu, concluded), `/ledger-discussion-process feature ${wu}`);
    const { waiting: { experiments: [{ report }] } } = topicEntered(sim, wu, wu);
    const measured = resultTakenIn(sim, wu, wu, /** @type {string} */ (report));

    // A second spawn holds the conversation again; the record's abandon, the
    // conversation's own for one no one will run, is the release — the wait
    // closes and the series settles over its terminal records — and carries
    // the conversation on, the laboratory's way out no business of its. A
    // feature's topic is its work unit, so the topic-level cancel is the
    // epic's; the work-unit cancel abandons a feature whole.
    const latency = askedOn(sim, wu, wu, 'What input latency do we hold to?');
    spawned(sim, wu, latency, 'input-latency', 'l');
    const dropped = sim.run(['experiment', 'abandon', wu, wu, 'E2', '--reason', 'settled by E1']);
    assert.deepStrictEqual([dropped.released_waits, dropped.next], [[{ phase: 'discussion', released: ['E2'], remaining: [] }], { kind: 'continue' }]);
    assert.strictEqual(sim.manifest(wu).phases.experiment.items[wu].experiments.E2.reason, 'settled by E1');
    assert.strictEqual(sim.manifest(wu).phases.experiment.items[wu].status, 'completed',
      'every record terminal — the derived status settles');
    assert.strictEqual(sim.manifest(wu).phases.discussion.items[wu].reconcile_needed, undefined, 'a release flags nothing');

    // The conversation writes what the experiments settled, then, decided
    // over them, the feature goes on to its specification — no conclusion
    // routes it back.
    sim.run(['ledger', 'decide', `${wu}.discussion.${wu}`, '--answers', budget, '--relies-on', measured], null,
      JSON.stringify({ by: 'claude', who_moved_whom: 'none', text: '60fps.', why: 'E1 measured it.' }));
    claudeDecides(sim, wu, wu, latency, 'What 60fps leaves.');
    intoTheSpec(sim, wu);
  });

  it('the question an experiment measures, closed by the person first, the rest handed over with nothing open: the close refused for the experiment still out, the talk carrying on while it runs, then its report, a message, taken in at a break, and the topic closed into its spec, another closing pass taken', async () => {
    const wu = 'cold-start';
    sim.run(['workunit', 'create', wu, 'feature', '--description', 'Launch time', '--session-log-file', sessionLog(sim, wu)]);
    continueUnit(sim, wu);
    topicEntered(sim, wu, wu);
    const at = `${wu}.discussion.${wu}`;
    const person = { by: 'person', who_moved_whom: 'none' };
    const ledger = (/** @type {string[]} */ args, /** @type {Record<string, unknown>} */ content) => sim.run(['ledger', ...args], null, JSON.stringify(content)).id;

    // The spawn names the map's question it measures, worked later in a
    // conversation of the laboratory's own; the oracle holds the map's
    // waiting mark to the record after every call.
    const budget = ledger(['ask', at], { by: 'claude', who_moved_whom: 'none', text: 'What launch time do we hold to?' });
    const e1 = spawned(sim, wu, budget, 'launch-budget', 'l');
    const lab = sim.session('lab');
    lab.run(['enter', 'experiment', wu, wu, '--record', e1.made.id]);
    for (const step of ['advance', 'approve', 'advance']) lab.run(['experiment', step, wu, wu, e1.made.id]);

    // The person closes the question themselves and hands the rest over:
    // nothing is left open to settle, so the topic goes to its close, which
    // the experiment still out refuses (11.2.1); the talk takes it, and they
    // wait on it. Once concluded, its report reaches the topic as a message,
    // taken in at a break: its question asked, the report's result a
    // measured finding citing it, and the message answered by its question,
    // which the talk settles on the finding; nothing then holds the close,
    // and the topic closes into its spec.
    ledger(['decide', at, '--answers', budget], { ...person, text: 'Under a second.', why: 'It feels instant.' });
    await settledEach(sim, wu, wu, { handed: 'all' });
    closingPass(sim, wu, wu);
    payloadWritten(sim, wu, wu, { lines: [], candidates: [] });
    sim.refuses(['checklist', 'close', 'decided', wu, wu], /experiment E1 is still out/);
    const report = path.join(e1.made.dir, 'report.md');
    lab.write(path.relative(sim.dir, report), '# Report — E1\n\n## Results\n\nCold launch lands at 0.8 s.\n');
    lab.run(['experiment', 'conclude', wu, wu, e1.made.id, '--verdict', 'under a second holds']);
    const { mail: [sent] } = aBreak(sim, wu, wu);
    const asked = ledger(['ask', at], { by: 'claude', who_moved_whom: 'none', text: 'Does the report change the budget?' });
    const measured = resultTakenIn(sim, wu, wu, report);
    sim.run(['topic', 'answered', wu, wu, path.basename(sent, '.md'), '--entry', asked]);
    ledger(['decide', at, '--answers', asked, '--relies-on', measured], { ...person, text: 'No — 0.8 s holds it.', why: 'The report measured it.' });
    intoTheSpec(sim, wu);
  });

  it('a reported result not yet taken in: the handover puts the question it measured to the person, always theirs while its result waits to be read, and they turn from it to hear it first; a break takes the result in, a measured finding citing it, they answer, the settling carries on, and the topic closes into its spec', async () => {
    const wu = 'warm-start';
    const at = `${wu}.discussion.${wu}`;
    sim.run(['workunit', 'create', wu, 'feature', '--description', 'Warm launch time', '--session-log-file', sessionLog(sim, wu)]);
    continueUnit(sim, wu);
    topicEntered(sim, wu, wu);
    const shape = askedOn(sim, wu, wu, 'What does warm launch cover?');
    sim.run(['ledger', 'decide', at, '--answers', shape], null, JSON.stringify({ by: 'person', who_moved_whom: 'none', text: 'A relaunch from memory.', why: 'The person said so.' }));

    // The experiment, worked later in the laboratory's own conversation,
    // reports on the question while it is still open.
    const budget = askedOn(sim, wu, wu, 'What warm launch time do we hold to?');
    const e1 = spawned(sim, wu, budget, 'warm-budget', 'l');
    const lab = sim.session('lab');
    lab.run(['enter', 'experiment', wu, wu, '--record', e1.made.id]);
    for (const step of ['advance', 'approve', 'advance']) lab.run(['experiment', step, wu, wu, e1.made.id]);
    lab.write(path.relative(sim.dir, path.join(e1.made.dir, 'report.md')), '# Report — E1\n\n## Results\n\nWarm launch lands at 0.3 s.\n');
    lab.run(['experiment', 'conclude', wu, wu, e1.made.id, '--verdict', 'a third of a second holds']);

    // Before a break takes the result in, the person hands the rest over:
    // the question is raised, always theirs while its result waits to be
    // read, and they turn from it to hear the result first, the settling
    // stopping there. The break takes it in; they answer, and the settling
    // carries on from the next point, none left, to the close.
    const call = { ...leaningCall('Under half a second.', 'Under a second.'), question: 'What warm launch time do we hold to?' };
    const first = await settledEach(sim, wu, wu, { handed: 'all', calls: { [budget]: call }, turnsFrom: budget });
    assert.strictEqual(first.raised[budget].always, true, 'a question whose result waits to be taken in comes to the person, the handover landing nothing');
    const { experiments: [{ report }] } = aBreak(sim, wu, wu);
    resultTakenIn(sim, wu, wu, /** @type {string} */ (report));
    sim.run(['raise', 'answer', first.raised[budget].raise, '--pick', leansTo(first.raised[budget], call)], null, JSON.stringify({ why: 'The report measured it.' }));
    await settledEach(sim, wu, wu, { handed: 'all', landed: first.landed });
    intoTheSpec(sim, wu);
  });

  it('a result reported on a question the person closes before a break takes it in: the close refused for it, the break the talk comes back to reads it from what waits and takes it in, weighed against their decision, and the topic closes into its spec', () => {
    const wu = 'cold-sync';
    const at = `${wu}.discussion.${wu}`;
    sim.run(['workunit', 'create', wu, 'feature', '--description', 'Sync on launch', '--session-log-file', sessionLog(sim, wu)]);
    continueUnit(sim, wu);
    topicEntered(sim, wu, wu);
    const budget = askedOn(sim, wu, wu, 'How long may sync hold the launch?');
    const e1 = spawned(sim, wu, budget, 'sync-hold', 'l');
    const lab = sim.session('lab');
    lab.run(['enter', 'experiment', wu, wu, '--record', e1.made.id]);
    for (const step of ['advance', 'approve', 'advance']) lab.run(['experiment', step, wu, wu, e1.made.id]);
    lab.write(path.relative(sim.dir, path.join(e1.made.dir, 'report.md')), '# Report — E1\n\n## Results\n\nSync holds the launch 0.2 s.\n');
    lab.run(['experiment', 'conclude', wu, wu, e1.made.id, '--verdict', 'a fifth of a second']);

    // The person settles the question in the talk before a break takes the
    // result in, and asks to close: the close is refused for the result. The
    // talk comes back for it; the break reads it from what waits and takes it
    // in, weighed against their decision, which it bears out; the close is
    // offered again and taken, into the spec.
    sim.run(['ledger', 'decide', at, '--answers', budget], null, JSON.stringify({ by: 'person', who_moved_whom: 'none', text: 'No more than half a second.', why: 'It must feel instant.' }));
    closingPass(sim, wu, wu);
    payloadWritten(sim, wu, wu, { lines: [], candidates: [] });
    sim.refuses(['checklist', 'close', 'decided', wu, wu], /has reported, its result not yet taken in/);
    const { experiments: [{ report }] } = aBreak(sim, wu, wu);
    resultTakenIn(sim, wu, wu, /** @type {string} */ (report));
    intoTheSpec(sim, wu);
  });
});

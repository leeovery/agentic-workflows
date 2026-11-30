'use strict';

// ---------------------------------------------------------------------------
// A raise on a replacement (ledger-engine/scripts/domain/raise.cjs, landed
// through domain/ledger-write.cjs; the keep's line domain/ledger-events.cjs,
// read by domain/ledger-fold.cjs, ledger-read.cjs, ledger-affected.cjs,
// ledger-verdicts.cjs, ledger-copies.cjs, ledger-late-check.cjs and the
// state merge's line rule, domain/state-merge-rules.cjs): `engine raise
// <place> --replaces <entry> --reason <reason> [--cause <id>]`, Claude's
// proposed answers drawn with a row of the screen's own keeping the
// decision as it stands, `ledger replace`'s checks run before anything is
// drawn or sealed, each decision's raise sealed on its own (16.5.7,
// 29.19.2); under `--always built-otherwise` (21.6.16), on a decision the
// migration brought across alone, the raise asking for the mark, its keep
// row saying the build changes the code to match, and Claude's lean
// may be keep — the person's keep then agreeing with it, a proposal picked
// standing over it; each answer — a proposal picked, the person's own
// words, `keep`, "I don't follow", "don't care" — with its ledger line,
// its raise event, who moved whom (5.3.10) and the verdict queue, read
// through this machine's trust log (domain/trust-evidence.cjs), and
// refused, recording nothing, on a raise with no such row or a decision
// replaced since the draw; a keep changing
// nothing current, so nothing relying on the decision is affected (5.6.10),
// and confirming it still holds against its cause (5.6.13), its raise event
// a departure this machine alone judges, and every reader passing it by or
// showing it beside the decision; a replacement's own cause never affected
// by it; each answer landed once across a kill;
// a call the decision point lets proceed landed as Claude's replacement;
// and Claude's own `ledger replace` of the person's decision refused.
//
// Layer: verb, and beside it process — the answer killed in a child at a
// file call on its way. World: the ledger suites' unit with a question, a
// finding, Claude's decision answering the question and a question relying
// on that decision, written once on the note window and copied for each
// test; each test keeps its conversation and the trust log in a config
// folder of its own, and a second machine's in a folder within it. The
// separate call is the stub binary, unarmed: no login, so every row is
// drawn unjudged.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const {
  ok, okSectionsAsync, refuses, refusesAsync, refusedPristine, output, killedAt, lockAttempts, statePath, layout, cleanupFixture,
} = require('./engine-harness.cjs');
const { useTempFolder } = require('./discovery-test-utils.cjs');
const { UNIT, MADE, NOTE, PHASES, NOTE_COPY, writtenWorld, ledgerHelpers, copiesHelpers } = require('./ledger-world.cjs');
const { SESSION, WHY, raiseHelpers, undrawn } = require('./raise-world.cjs');
const { auditGate, statementOf } = require('./gate-audit.cjs');
const { labelAnswers } = require('./labels.cjs');

const SCRIPTS = path.join(__dirname, '../../skills/ledger-engine/scripts');
const { TRUST_LOG } = require(path.join(SCRIPTS, 'domain/trust-log.cjs'));
const { LEDGER_VERSION } = require(path.join(SCRIPTS, 'domain/ledger-events.cjs'));
const { RAISE_SHOWN, PRESSED } = require(path.join(SCRIPTS, 'domain/gate.cjs'));
const { gateShown } = require(path.join(SCRIPTS, 'domain/projections/surfaces.cjs'));
const { linesToAdd, entryId } = require(path.join(SCRIPTS, 'domain/state-merge-rules.cjs'));
const { processStartTime } = require(path.join(SCRIPTS, 'kernel/process.cjs'));
const decisionPoint = require(path.join(SCRIPTS, 'domain/decision-point.cjs'));

const UNLABELLED = 'I couldn\'t tell what kind of question this is, so it comes to you.';
const OVER = 'person-moved-claude';

// Claude's decision as it stands, which the raise proposes to replace.
const KEPT = 'On the screen the cursor is on';
const MAIN = Object.freeze({ key: 'a', name: 'Main', text: 'On the main screen', notice: 'every note opens on the same screen' });
const LAST = Object.freeze({ key: 'b', name: 'Last', text: 'Where the last note was', notice: 'notes gather on one screen until you move one' });
const KEEP = Object.freeze({ key: 'keep', name: 'Keep it as it stands', text: KEPT, notice: 'nothing changes' });

/** Claude's call: a new note opening on the main screen, in place of the cursor's. */
const CALL = Object.freeze({
  question: 'Should a new note open somewhere other than under the cursor?',
  rows: [MAIN, LAST],
  lean: 'a',
  why: 'Most people work on one screen.',
  sort: 'one',
  mechanism: 'The main display, whatever the pointer is over.',
  product_wide: false,
});

/** Claude's call on the answer to whether a new note takes focus. */
const FOCUS_CALL = Object.freeze({
  ...CALL,
  question: 'Should a new note leave the focus where it was?',
  rows: [{ ...MAIN, text: 'The focus stays where it was' }, { ...LAST, text: 'The focus follows the pointer' }],
  lean: 'b',
});

const { world, made } = writtenWorld('raise-replace-', PHASES, (write) => {
  const where = write('ask', NOTE, [], { ...MADE, text: 'Where does a new note open?' }).id;
  const screens = write('find', NOTE, [], { ...MADE, text: 'Most people work on one screen.', how: 'seen in a study', known: 'documented' }).id;
  const opens = write('decide', NOTE, ['--answers', where], { ...MADE, text: KEPT, why: 'A note follows the person.' }).id;
  const focus = write('ask', NOTE, ['--relies-on', opens], { ...MADE, text: 'Does a new note take focus?' }).id;
  return { where, screens, opens, focus };
});

const config = useTempFolder('raise-replace-config-');

/** @type {string} */
let dir;

beforeEach(() => {
  dir = world();
});

afterEach(() => {
  cleanupFixture(dir);
});

const { ledgerText, entries, full } = ledgerHelpers(() => dir);
const { copy } = copiesHelpers(() => dir);
const { conversation, inFolder, seals, logged, project, answer, lastEntry, raiseEvent: anyRaise, quietOn, labelledAs, raised } = raiseHelpers(() => dir, config, CALL);

/** A raise event on the replacement of Claude's decision, `own` over the pick of the lean. @param {string|null} entry @param {Record<string, unknown>} [own] */
const raiseEvent = (entry, own = {}) => anyRaise(entry, { replaces: full(made.opens), replaced_by: 'claude', ...own });

// A decision the migration brought across, which the code was built otherwise than.
const CARRIED = 'On the screen it was last opened on';

/** Claude's call leaning to keep the decision carried over, its proposals the code's ways. */
const KEEP_LEAN = Object.freeze({ ...CALL, question: 'Should a new note open where the code opens it?', lean: 'keep' });

/** Claude's call on a question of its own, sorted one. */
const ONE_ANSWER = Object.freeze({ ...CALL, question: 'Does a new note take focus?' });

/** The decision carried over, answering where a new note opens: its short id. */
const carried = () => ledgerHelpers(() => dir).carriedOver(NOTE, ledgerHelpers(() => dir).write('ask', NOTE, [], { ...MADE, text: 'Where did a note open before Ledger?' }).id, CARRIED);

/** The flags raising the replacement of `decision` for the code built otherwise, the finding the cause. @param {string} decision */
const builtOtherwise = (decision) => ['--replaces', decision, '--reason', 'new-fact', '--cause', made.screens, '--always', 'built-otherwise'];

// Where a raise is drawn on a screen: the unit's specification, which may
// replace a decision its topics made.
const SPEC = `${UNIT}.specification`;

/** The argv naming Claude's decision as the one replaced, for `reason`, raised at the note window unless `at` names another place. @param {string} [reason] @param {string[]} [more] @param {string} [at] */
const replacing = (reason = 'changed-mind', more = [], at = NOTE) => [at, '--replaces', made.opens, '--reason', reason, ...more];

/**
 * A raise on a replacement drawn: its response and its screen.
 * @param {string[]} [args] @param {{call?: Record<string, unknown>, env?: Record<string, string|undefined>}} [opts]
 */
function drawn(args = replacing(), { call = CALL, env } = {}) {
  return okSectionsAsync(dir, ['raise', ...args], { env: conversation(env), stdin: JSON.stringify(call) });
}

/** A raise on a replacement drawn: its id. @param {string[]} [args] */
async function draw(args) {
  return /** @type {string} */ ((await drawn(args)).res.raise);
}

/**
 * A draw refused, drawing nothing, sealing nothing and writing nothing:
 * its error.
 * @param {string[]} args @param {unknown} [call]
 */
async function refusedDraw(args, call = CALL) {
  const ledger = ledgerText();
  const { error } = await refusesAsync(dir, ['raise', ...args], { env: conversation(), stdin: JSON.stringify(call) });
  assert.deepStrictEqual([seals(), ledgerText()], [null, ledger], `raise ${args.join(' ')} refused, yet sealed or wrote`);
  return error;
}

/**
 * The person's replacement of Claude's decision a raise lands, its line but
 * the time: `own` over the pick of the lean.
 * @param {string} id @param {Record<string, unknown>} [own]
 */
function replacementOf(id, own = {}) {
  return {
    v: LEDGER_VERSION, id, event: 'replaced', unit: UNIT, topic: 'note-window', phase: 'discussion', session: SESSION,
    by: 'person', who_moved_whom: 'none', replaces: full(made.opens), reason: 'changed-mind', cause: null, drops: [KEPT], of: 'decision',
    answers: full(made.where), text: MAIN.text, why: WHY, rules_out: [LAST.text], relies_on: [], product_wide: false, sealed: MAIN.text,
    alternatives: [], evidence: [], kind: null, hard_to_undo: null, unchecked: true, given: 'own', cites: [], task: null, ...own,
  };
}

/** The person's keep of Claude's decision a raise lands, its line but the time. @param {string} id */
function keepOf(id) {
  return {
    v: LEDGER_VERSION, id, event: 'kept', unit: UNIT, topic: 'note-window', phase: 'discussion', session: SESSION,
    by: 'person', who_moved_whom: OVER, entry: full(made.opens), reason: 'changed-mind', cause: null, why: WHY, sealed: MAIN.text, given: 'own',
  };
}

/** A second machine: a config folder of its own, the trust log in it. */
const secondMachine = () => ({ LEDGER_CONFIG_DIR: path.join(config(), 'second-machine') });

/**
 * The verdict queue read through the trust log of the machine `env` names —
 * the conversation's where it names none: each departure's full id, its
 * answer and the lean beside it.
 * @param {Record<string, string|undefined>} [env]
 */
const queue = (env = conversation()) => ok(dir, ['verdict', 'queue'], { env }).departures.map((/** @type {{id: string, text: string, lean: string}} */ d) => [full(d.id), d.text, d.lean]);

/**
 * Claude's decision that a new note takes focus, answering the question
 * relying on where it opens, and relying on `more`'s entries: its short id.
 * @param {string[]} [more]
 */
const decideFocus = (more = []) => ledgerHelpers(() => dir).write('decide', NOTE, ['--answers', made.focus, ...more], { ...MADE, text: 'It takes the focus', why: 'Typing starts at once.' }).id;

/** What a replacement affects in the unit, by full id. */
const affected = () => ok(dir, ['ledger', 'affected', UNIT]).affected.map((/** @type {{id: string}} */ e) => full(e.id));

describe('the draw (16.5.7, 29.19.2)', () => {
  it('draws Claude\'s proposals, the lean recommended, then keep — the decision\'s answer as it stands, numbered after them — and seals the replacement\'s target, reason and cause beside the call, so the answer needs nothing more', async () => {
    const { res, sections } = await drawn(replacing('new-fact', ['--cause', made.screens, '--relies-on', made.screens], SPEC), { env: { LEDGER_GATE_SURFACE: '1' } });

    const sealed = /** @type {Record<string, any>} */ (seals())[res.raise];
    assert.deepStrictEqual(sealed, {
      v: 1, id: res.raise, menu: `raise — ${res.raise}`, place: { unit: UNIT, phase: 'specification', topic: null },
      answers: null, relies_on: [full(made.screens)],
      replaces: { entry: full(made.opens), reason: 'new-fact', cause: full(made.screens), keep: KEEP },
      call: CALL, fact: false, rows_judged: [], label: null, model: null, blocks_build: false, replaced_by: 'claude', always: null, measured: null, chain: null,
      reason: UNLABELLED, by: 'rule', blind: false, at: sealed.at, raised: sealed.at, answered: null, didnt_follow: 0, parks: null, talk: false,
    });
    const gate = /** @type {Record<string, any>} */ (auditGate(sections, 'raise --replaces'));
    assert.deepStrictEqual(gate.options.map((/** @type {Record<string, any>} */ o) => [o.word ?? o.key, o.head, o.recommended]).slice(0, 3),
      [['1', MAIN.text, true], ['2', LAST.text, false], ['3', KEPT, false]]);
    const statement = statementOf(sections);
    assert.ok(statement.includes(`I lean: ${MAIN.text}`) && statement.includes('- Keep it as it stands: nothing changes'), 'the chat states no lean or no keep');
    assert.deepStrictEqual(/** @type {any} */ (gateShown()).options.find((/** @type {{key: string}} */ o) => o.key === '3').next.argv, ['raise', 'answer', res.raise, '--pick', '3']);
  });

  it('under --always built-otherwise (21.6.16), asks for the mark whatever the counts, its keep row saying keeping the decision has the build change the code to match', async () => {
    const { res, sections } = await drawn([SPEC, ...builtOtherwise(carried())], { env: { LEDGER_GATE_SURFACE: '1' } });

    const sealed = /** @type {Record<string, any>} */ (seals())[res.raise];
    assert.deepStrictEqual([res.decision, sealed.reason, sealed.always, sealed.replaces.keep], [
      'ask', 'The code was built otherwise than a decision from before Ledger, so it always comes to you.', 'built-otherwise',
      { key: 'keep', name: 'Keep it as decided', text: CARRIED, notice: 'the build changes the code to match' },
    ]);
    auditGate(sections, 'raise --always built-otherwise');
    assert.ok(statementOf(sections).includes('- Keep it as decided: the build changes the code to match'));
  });

  it('under --always built-otherwise, Claude may lean to keep: the keep row recommended and stated as the lean', async () => {
    const { res, sections } = await drawn([SPEC, ...builtOtherwise(carried())], { call: KEEP_LEAN, env: { LEDGER_GATE_SURFACE: '1' } });

    const gate = /** @type {Record<string, any>} */ (auditGate(sections, 'raise leaning keep'));
    assert.deepStrictEqual(gate.options.map((/** @type {Record<string, any>} */ o) => [o.word ?? o.key, o.recommended]).slice(0, 3), [['1', false], ['2', false], ['3', true]]);
    assert.ok(statementOf(sections).includes(`I lean: ${CARRIED}`), 'the keep is stated as the lean');
    assert.strictEqual(/** @type {Record<string, any>} */ (seals())[res.raise].call.lean, 'keep');
  });

  it('in a topic\'s discussion, put in the talk: Claude\'s proposals, then keep, numbered as a pick reads them; a lean to keep said as the keep\'s number', async () => {
    const proposing = (await drawn()).res;
    const keeping = (await drawn([NOTE, ...builtOtherwise(carried())], { call: KEEP_LEAN })).res;

    assert.deepStrictEqual([proposing.ways, proposing.lean], [
      [MAIN, LAST, KEEP].map(({ name, text, notice }, i) => ({ pick: String(i + 1), name, text, notice })),
      '1',
    ]);
    assert.deepStrictEqual([keeping.ways.at(-1), keeping.lean], [{ pick: '3', name: 'Keep it as decided', text: CARRIED, notice: 'the build changes the code to match' }, '3']);
  });

  it('labels the call from its question and Claude\'s proposals, never the keep row — the decision as it stands — and a keep lands no kind, the raise event carrying the label', async () => {
    const log = path.join(config(), 'calls.jsonl');
    const { res } = await drawn(replacing(), { call: { ...CALL, sort: 'several' }, env: { CLAUDE_STUB_ANSWERS: JSON.stringify({ 'The answer: ': 'no-login', '': labelAnswers('words') }), CLAUDE_STUB_LOG: log } });

    const [labelled] = fs.readFileSync(log, 'utf8').trim().split('\n').map((line) => JSON.parse(line)).filter(({ argv }) => argv[argv.indexOf('--model') + 1] === 'sonnet');
    assert.strictEqual(labelled.input, `${CALL.question}\n\nThe answers offered:\n${CALL.rows.map((/** @type {{text: string, notice: string}} */ row) => `- ${row.text} — ${row.notice}`).join('\n')}`);
    const { label } = /** @type {Record<string, any>} */ (seals())[res.raise];
    answer(res.raise, ['--pick', 'keep']);
    assert.deepStrictEqual([lastEntry().event, lastEntry().kind, logged().at(-1)?.kind, logged().at(-1)?.label], ['kept', undefined, 'words', label]);
  });

  it('a second raise to replace the decision in the conversation keeps the first seal, its lean unchanged', async () => {
    const first = await drawn();

    const again = await drawn(replacing(), { call: { ...CALL, lean: 'b' } });

    assert.deepStrictEqual([again.res, again.sections], [{ ...first.res, redrawn: true }, first.sections]);
  });

  it('a raise to replace another decision at the same place, the first still open, is sealed fresh beside it with its own rows and lean', async () => {
    const takes = decideFocus();
    const first = await drawn();

    const second = await drawn([NOTE, '--replaces', takes, '--reason', 'changed-mind'], { call: FOCUS_CALL });

    assert.deepStrictEqual([second.res.redrawn, second.res.raise === first.res.raise], [false, false]);
    const sealed = /** @type {Record<string, any>} */ (seals());
    assert.deepStrictEqual([first.res.raise, second.res.raise].map((id) => [sealed[id].replaces.entry, sealed[id].call]), [[full(made.opens), CALL], [full(takes), FOCUS_CALL]]);
  });
});

describe('the draw\'s refusals, drawing and sealing nothing', () => {
  it('ledger replace\'s checks, in the raise\'s words: a flag it does not take, a reason of none of the four, a reason needing a cause given none, a cause that is the entry replaced or not what the reason needs, and an entry no longer current', async () => {
    assert.match(await refusedDraw([...replacing(), '--answers', made.where]), /^raise takes no --answers — Usage: engine raise <work-unit>\.<phase>\[\.<topic>\] --replaces <id> --reason <new-fact\|other-topic\|changed-mind\|was-wrong> \[--cause <id>\] \[--relies-on <id> …\]/);
    assert.strictEqual(await refusedDraw(replacing('a-whim')), 'raise: --reason is one of new-fact, other-topic, changed-mind, was-wrong — not "a-whim"');
    assert.strictEqual(await refusedDraw(replacing('new-fact')), 'raise --reason new-fact needs --cause <id>: a finding');
    assert.strictEqual(await refusedDraw(replacing('changed-mind', ['--cause', made.opens])), `raise --cause names ${made.opens}, the entry it replaces — a cause is what made the change`);
    assert.strictEqual(await refusedDraw(replacing('new-fact', ['--cause', made.where])), `raise --cause names ${made.where}, a question on note-window — --reason new-fact needs a finding`);
    const { write } = ledgerHelpers(() => dir);
    const since = write('replace', NOTE, ['--replaces', made.opens, '--reason', 'changed-mind'], { ...MADE, drops: [KEPT], text: 'Beside the last note', why: 'Notes gather.' }).id;
    assert.match(await refusedDraw(replacing()), new RegExp(`^raise --replaces names ${made.opens}, which ${since} replaced — the current one is ${since}$`));
  });

  it('--always built-otherwise anywhere but on the replacement of a decision the migration brought across: on a question\'s answer, and on a decision made in Ledger', async () => {
    const answering = await refusedDraw([NOTE, '--answers', made.focus, '--always', 'built-otherwise']);
    const ours = await refusedDraw(replacing('new-fact', ['--cause', made.screens, '--always', 'built-otherwise']));

    assert.match(answering, /^raise: --always built-otherwise marks the replacement of a decision from before Ledger, and a raise answering a question replaces none — Usage: /);
    assert.match(ours, /^raise: --always built-otherwise marks code built otherwise than a decision the migration brought across, and \S+ was decided in Ledger, its session not the migration's$/);
  });

  it('an entry replaced that is no decision: a raise\'s rows answer a decision\'s question', async () => {
    assert.strictEqual(await refusedDraw([NOTE, '--replaces', made.focus, '--reason', 'changed-mind']),
      `raise --replaces names ${made.focus}, a question — a raise replaces a decision, the person picking its answer`);
  });

  it('a call proposing nothing, a lean of keep, a proposal keyed keep, and a proposal whose answer is the decision\'s as it stands', async () => {
    assert.strictEqual(await refusedDraw(replacing(), { ...CALL, rows: [] }),
      'raise: the call proposes no answer — a raise on a replacement proposes one at least, beside keeping the entry as it stands');
    assert.strictEqual(await refusedDraw(replacing(), { ...CALL, lean: 'keep' }),
      'raise: the call leans to keep, the entry as it stands — a raise on a replacement leans to one of its proposals, but under --always built-otherwise, where the code was built otherwise than the decision');
    assert.strictEqual(await refusedDraw(replacing(), { ...CALL, rows: [MAIN, { ...LAST, key: 'Keep' }] }),
      'raise: the call\'s rows[1] takes the key Keep, which the screen keeps for itself — t, e, technical, explain, comment, keep are its own, in any case');
    assert.strictEqual(await refusedDraw(replacing(), { ...CALL, rows: [MAIN, { ...LAST, text: KEPT }] }),
      `raise: the call's row b proposes ${made.opens}'s answer as it stands — a replacement changes it, and keeping it is the screen's own row`);
  });
});

describe('the answer\'s refusals, recording nothing', () => {
  it('keep on a raise of a question, which has no such row', async () => {
    const id = /** @type {string} */ ((await okSectionsAsync(dir, ['raise', NOTE, '--answers', made.focus], { env: conversation(), stdin: JSON.stringify(FOCUS_CALL) })).res.raise);

    const { error } = refusedPristine(dir, ['raise', 'answer', id, '--pick', 'keep'], { env: conversation(), stdin: JSON.stringify({ why: WHY }) });

    assert.strictEqual(error, 'raise answer: the raise has no row keep — its rows are numbered 1 to 2');
    assert.deepStrictEqual(logged(), []);
  });

  it('keep without its why, Claude\'s account of the person\'s reason, which every answer of theirs carries', async () => {
    const id = await draw();

    for (const given of ['', '{}', JSON.stringify({ why: WHY, who_moved_whom: 'person-moved-claude' })]) {
      assert.match(refusedPristine(dir, ['raise', 'answer', id, '--pick', 'keep'], { env: conversation(), stdin: given }).error, /^raise answer: the answer (comes on stdin as a JSON object|needs why$|has no field who_moved_whom)/);
    }
    assert.deepStrictEqual([logged(), /** @type {Record<string, any>} */ (seals())[id].answered], [[], null]);
  });

  it('a decision replaced since the draw: keep, a pick and a "don\'t care" each refused, naming the decision, what replaced it, and the way on, raising again on what is current', async () => {
    const id = await draw();
    const { write } = ledgerHelpers(() => dir);
    const since = write('replace', NOTE, ['--replaces', made.opens, '--reason', 'changed-mind'], { ...MADE, drops: [KEPT], text: 'Beside the last note', why: 'Notes gather.' }).id;
    const said = `raise answer: the raise proposes replacing ${made.opens}, which ${since} replaced — the current one is ${since} — nothing recorded: raise it again on what is current, where it still calls for a change, and the person's answer stays in the conversation`;

    for (const [how, stdin] of [[['--pick', 'keep'], JSON.stringify({ why: WHY })], [['--pick', '1'], JSON.stringify({ why: WHY })], [['--dont-care'], '']]) {
      assert.strictEqual(refusedPristine(dir, ['raise', 'answer', id, ...how], { env: conversation(), stdin }).error, said, how.join(' '));
    }
    assert.deepStrictEqual([logged(), /** @type {Record<string, any>} */ (seals())[id].answered], [[], null]);
  });
});

describe('each answer, its line, its raise event, who moved whom and the queue (5.3.10)', () => {
  it('the lean picked: the person\'s replacement at the raise\'s id, dropping the answer as it stood, the other proposals what it rules out, the lean sealed, moving no one — one raise event naming it, no reversal, nothing in the queue; the record\'s copy holds the new answer', async () => {
    const id = await draw();

    const res = answer(id, ['--pick', '1']);

    assert.strictEqual(full(res.id), id);
    assert.deepStrictEqual(lastEntry(), replacementOf(id));
    assert.deepStrictEqual(logged(), [raiseEvent(id)]);
    assert.deepStrictEqual(queue(), []);
    assert.ok(copy(NOTE_COPY)?.includes(MAIN.text), 'the record\'s copy does not hold the answer that replaced the decision');
  });

  it('the person\'s "don\'t care": Claude\'s replacement landing at the raise\'s id as the builder\'s, given dont-care, dropping the answer as it stood — its raise event a "don\'t care", an agreement, nothing in the queue', async () => {
    const id = await draw();

    answer(id, ['--dont-care'], null);

    assert.deepStrictEqual(lastEntry(), replacementOf(id, { by: 'claude', why: CALL.why, sealed: null, given: 'dont-care' }));
    assert.deepStrictEqual(logged(), [raiseEvent(id, { dont_care: true })]);
    assert.deepStrictEqual(queue(), []);
  });

  it('another proposal picked stands over the lean: a departure waiting with the lean beside it, still no reversal; what relied on the decision is affected', async () => {
    const id = await draw();

    answer(id, ['--pick', '2']);

    assert.deepStrictEqual(lastEntry(), replacementOf(id, { who_moved_whom: OVER, text: LAST.text, rules_out: [MAIN.text] }));
    assert.deepStrictEqual(logged(), [raiseEvent(id, { answer: LAST.key })]);
    assert.deepStrictEqual(queue(), [[id, LAST.text, MAIN.text]]);
    assert.deepStrictEqual(affected(), [full(made.focus)]);
  });

  it('a proposal picked for a new fact leaves its cause unaffected — the finding relying on the decision is what the replacement was made for — while what else relied on the decision is affected', async () => {
    const built = ledgerHelpers(() => dir).write('find', NOTE, ['--relies-on', made.opens], { ...MADE, text: 'New notes open on the main screen.', how: 'read in src/note.js, open', known: 'read' }).id;
    const id = await draw(replacing('new-fact', ['--cause', built]));

    answer(id, ['--pick', '1']);

    assert.deepStrictEqual([lastEntry().cause, affected()], [full(built), [full(made.focus)]]);
  });

  it('under --always built-otherwise, Claude leaning to keep: the person\'s keep agrees, moving no one, owed no verdict, and the next one-answer call of the quiet kind still goes ahead; their pick of the code\'s way stands over the keep, a departure waiting with the decision beside it', async (t) => {
    undrawn(t);
    quietOn('behaviour');
    const decided = carried();
    const keptRaise = /** @type {string} */ ((await raised(NOTE, builtOtherwise(decided), KEEP_LEAN, labelledAs(KEEP_LEAN, 'behaviour'))).res.raise);
    answer(keptRaise, ['--pick', 'keep']);

    assert.deepStrictEqual([lastEntry().who_moved_whom, lastEntry().sealed, logged().at(-1)?.sealed, logged().at(-1)?.answer, queue()], ['none', CARRIED, 'keep', 'keep', []]);
    const next = await raised(NOTE, ['--answers', made.focus], ONE_ANSWER, labelledAs(ONE_ANSWER, 'behaviour'));
    assert.strictEqual(next.res.decision, 'proceed', 'the keep is no overrule of Claude\'s');

    const picked = /** @type {string} */ ((await raised(NOTE, builtOtherwise(decided), KEEP_LEAN, labelledAs(KEEP_LEAN, 'behaviour'))).res.raise);
    answer(picked, ['--pick', '1']);

    assert.deepStrictEqual([lastEntry().who_moved_whom, lastEntry().sealed, queue()], [OVER, CARRIED, [[picked, MAIN.text, CARRIED]]]);
  });

  it('under --always built-otherwise, Claude leaning to keep: the person\'s "don\'t care" keeps the decision as the builder\'s, moving no one', async () => {
    const id = /** @type {string} */ ((await drawn([NOTE, ...builtOtherwise(carried())], { call: KEEP_LEAN })).res.raise);

    answer(id, ['--dont-care']);

    assert.deepStrictEqual([lastEntry().event, lastEntry().who_moved_whom, lastEntry().given, logged().at(-1)?.dont_care, queue()], ['kept', 'none', 'dont-care', true, []]);
  });

  it('the lean picked as the person came round to it, at Claude\'s word: claude-moved-person, nothing in the queue', async () => {
    const id = await draw();

    answer(id, ['--pick', '1'], { why: WHY, who_moved_whom: 'claude-moved-person' });

    assert.deepStrictEqual(lastEntry(), replacementOf(id, { who_moved_whom: 'claude-moved-person' }));
    assert.deepStrictEqual(queue(), []);
  });

  it('the person\'s own words stand over the lean: free text, typed, naming no row — a departure with the lean beside it', async () => {
    const id = await draw();

    answer(id, ['--own'], { text: 'Beside the note it was made from', why: WHY });

    assert.deepStrictEqual(lastEntry(), replacementOf(id, { who_moved_whom: OVER, text: 'Beside the note it was made from', rules_out: [] }));
    assert.deepStrictEqual(logged(), [raiseEvent(id, { answer: null, with_text: true })]);
    assert.deepStrictEqual(queue(), [[id, 'Beside the note it was made from', MAIN.text]]);
  });

  it('the person\'s own words are read against Claude\'s proposals alone, keep never offered: read as the lean, the replacement moves no one, owed no verdict', async () => {
    const id = await draw();
    const log = path.join(config(), 'reader-calls.jsonl');

    answer(id, ['--own'], { text: 'On the main screen, as you say', why: WHY }, { CLAUDE_STUB_LOG: log, CLAUDE_STUB_ANSWERS: JSON.stringify({ '': { row: '1' } }) });

    const [{ argv }] = fs.readFileSync(log, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    assert.deepStrictEqual(JSON.parse(argv[argv.indexOf('--json-schema') + 1]).properties.row.enum, ['1', '2', 'none of them']);
    assert.deepStrictEqual(lastEntry(), replacementOf(id, { who_moved_whom: 'none', text: 'On the main screen, as you say', rules_out: [] }));
    assert.deepStrictEqual(logged(), [raiseEvent(id, { answer: null, with_text: true, reading: MAIN.key })]);
    assert.deepStrictEqual(queue(), []);
  });

  it('keep, pressed — the mod sending its number — its why on stdin: the person\'s keep at the raise\'s id — the decision, the reason and the cause, the why, Claude\'s proposal sealed — standing over it; one raise event naming the keep; the decision current, the keep shown beside it in the record and waiting in the queue with the proposal as its lean', async () => {
    const id = await draw();
    fs.writeFileSync(inFolder(PRESSED), JSON.stringify({ gate: `raise — ${id}`, answer: '3', at: new Date(Date.now() + 1000).toISOString() }));

    const res = answer(id, ['--pick', 'keep'], { why: WHY }, { LEDGER_GATE_SURFACE: '1' });

    assert.strictEqual(full(res.id), id);
    assert.deepStrictEqual(lastEntry(), keepOf(id));
    assert.deepStrictEqual(logged(), [raiseEvent(id, { answer: 'keep', via: 'pressed' })]);
    assert.deepStrictEqual(/** @type {Record<string, any>} */ (seals())[id].answered.answer, 'keep');
    const record = ok(dir, ['ledger', 'record', UNIT, 'note-window']);
    const decision = record.decisions.find((/** @type {{id: string}} */ d) => full(d.id) === full(made.opens));
    assert.deepStrictEqual([decision?.kept.map((/** @type {Record<string, string>} */ k) => [full(k.id), k.event, full(k.entry), k.sealed]), decision?.replaced], [[[id, 'kept', full(made.opens), MAIN.text]], []]);
    const row = ok(dir, ['ledger', 'map', UNIT, 'note-window']).questions.find((/** @type {{id: string}} */ q) => full(q.id) === full(made.where));
    assert.deepStrictEqual(row.answers.map((/** @type {{id: string}} */ a) => full(a.id)), [full(made.opens)]);
    assert.deepStrictEqual(queue(), [[id, KEPT, MAIN.text]]);
  });

  it('"I don\'t follow" logs a raise event in the trust log alone and leaves the raise open, to be shown again with keep among its rows', async () => {
    const id = await draw();
    const ledger = ledgerText();

    assert.deepStrictEqual(answer(id, ['--didnt-follow'], null), { ok: true, raise: id, open: true });

    assert.strictEqual(ledgerText(), ledger);
    assert.deepStrictEqual(logged(), [raiseEvent(null, { answer: null, didnt_follow: true })]);
    assert.deepStrictEqual(queue(), []);
    assert.deepStrictEqual(ok(dir, ['raise', 'show', id], { env: conversation() }).ways[2], { pick: '3', name: KEEP.name, text: KEPT, notice: KEEP.notice });
  });
});

describe('a keep changes nothing current (5.6.10)', () => {
  it('the person keeps an entry Claude proposed to replace: its raise event stands as a departure, so the keep waits in this machine\'s queue, the answer it kept beside Claude\'s proposal as its lean, until its verdict is given; a second machine holds the keep in its ledger, none in its queue, and refuses a verdict on it; nothing that relied on the entry is affected, and no confirmation can name the keep, as none needs to', async () => {
    const kept = await draw();

    answer(kept, ['--pick', 'keep']);

    assert.deepStrictEqual(queue(), [[kept, KEPT, MAIN.text]]);
    const elsewhere = secondMachine();
    const { decisions } = ok(dir, ['ledger', 'record', UNIT, 'note-window'], { env: elsewhere });
    const decision = decisions.find((/** @type {{id: string}} */ d) => full(d.id) === full(made.opens));
    assert.deepStrictEqual([decision?.kept.map((/** @type {{id: string}} */ k) => full(k.id)), queue(elsewhere)], [[kept], []]);
    const refused = refusedPristine(dir, ['verdict', 'give', kept, 'loss', '--at', 'queue'], { env: elsewhere });
    assert.match(refused.error, /^verdict give: \w+ is no departure this machine logged — a departure's verdict is given on the machine where it was made/);
    assert.ok(!fs.existsSync(path.join(/** @type {string} */ (elsewhere.LEDGER_CONFIG_DIR), TRUST_LOG)), 'the second machine logged a verdict it refused');
    const given = ok(dir, ['verdict', 'give', kept, 'nothing', '--at', 'queue'], { env: conversation() });
    assert.deepStrictEqual([full(given.entry), given.verdict, queue()], [kept, 'nothing', []]);
    assert.deepStrictEqual(affected(), []);
    const hold = refusedPristine(dir, ['ledger', 'hold', NOTE, '--entry', made.focus, '--after', kept], { env: conversation(), stdin: JSON.stringify(MADE) });
    assert.match(hold.error, /^ledger hold --after names \w+, a kept event — it must name a replacement$/);
  });

  it('every reader passes it by: the knowledge copy is as it was but for whose the decision is, the person\'s now they kept it (16.5.7), the late check judges the decisions owed one and never the keep, and a second clone\'s merge carries its line once', async () => {
    const id = await draw();
    const [before, copied] = [ledgerText(), copy(NOTE_COPY)];
    assert.ok(copied?.includes(KEPT), 'the record\'s copy does not hold the decision');

    answer(id, ['--pick', 'keep']);

    const after = ledgerText();
    const [was, now] = [/** @type {string} */ (copied).split('\n'), /** @type {string} */ (copy(NOTE_COPY)).split('\n')];
    assert.deepStrictEqual(now.flatMap((line, at) => (line === was[at] ? [] : [[was[at], line]])), [[`Decided by Claude. Entry ${made.opens}.`, `Decided by the person. Entry ${made.opens}.`]]);
    const keptLine = /** @type {string} */ (after.split('\n').find((line) => line.includes(`"id":"${id}"`)));
    const added = (/** @type {string} */ remote, /** @type {string} */ local) => [...linesToAdd(remote.split('\n'), local.split('\n'), entryId)];
    assert.deepStrictEqual([added(before, after), added(after, after)], [[keptLine], []]);
    const checked = ok(dir, ['ledger', 'late-check'], { env: { ...conversation(), CLAUDE_STUB_ANSWERS: JSON.stringify({ '': { rules: ['One rule.'] } }) } });
    assert.deepStrictEqual([checked, entries().filter((e) => e.event === 'checked').map((e) => e.entry)], [{ ok: true, ran: true, checked: 1, several: 0, owed: 0 }, [full(made.opens)]]);
  });
});

describe('Claude\'s own replacement of the person\'s decision (16.5.7)', () => {
  /** Claude's replacement of the decision `entry` for `why`, its reason and any cause, `given` over its content: the call's argv and options. @param {string} entry @param {Record<string, unknown>} [given] @param {string[]} [why] @returns {[string[], {env: Record<string, string|undefined>, stdin: string}]} */
  const changing = (entry, given = {}, why = ['--reason', 'changed-mind']) => [
    ['ledger', 'replace', NOTE, '--replaces', entry, ...why],
    { env: conversation(), stdin: JSON.stringify({ ...MADE, drops: [], text: 'Wherever the last note was.', why: 'Notes gather.', ...given }) },
  ];

  it('is refused, writing nothing, naming the raise in full: the person\'s decision as written, at once while a peer holds the lock, and Claude\'s once the person kept it, their keep landing while the write waited on the lock; the person\'s own replacement lands, and one they hand Claude', async (t) => {
    const theirs = ledgerHelpers(() => dir).write('decide', NOTE, ['--answers', made.focus], { by: 'person', who_moved_whom: 'none', text: 'It takes the focus', why: 'Typing starts at once.' }).id;
    const kept = await draw();
    const refusal = (/** @type {string} */ entry, /** @type {string} */ why) => `ledger replace: ${entry} is the person's decision — Claude's change to it goes through a raise: raise ${NOTE} --replaces ${entry} ${why}`;
    const newFact = ['--reason', 'new-fact', '--cause', made.screens];
    const lock = statePath(dir, layout.lock);
    fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, pid_start: processStartTime(process.pid) }));
    const attempts = lockAttempts(t, lock, () => {
      fs.unlinkSync(lock);
      answer(kept, ['--pick', 'keep']);
    });
    const count = entries().length;

    const atOnce = refuses(dir, ...changing(theirs)).error;
    const unlocked = [...attempts];
    const keptMeanwhile = refuses(dir, ...changing(made.opens, {}, newFact)).error;

    assert.deepStrictEqual([atOnce, unlocked, keptMeanwhile], [refusal(theirs, '--reason changed-mind'), [], refusal(made.opens, newFact.join(' '))]);
    assert.deepStrictEqual([attempts[0], attempts.at(-1)], ['taken', 'made']);
    assert.deepStrictEqual(entries().slice(count).map((e) => [e.event, full(e.id)]), [['kept', kept]]);
    ok(dir, ...changing(theirs, { given: 'your-call' }));
    ok(dir, ...changing(made.opens, { by: 'person', who_moved_whom: 'person-moved-claude' }));
    assert.deepStrictEqual(entries().slice(-2).map((e) => [e.by, e.given, e.replaces]), [['claude', 'your-call', full(theirs)], ['person', 'own', full(made.opens)]]);
  });

  it('lets it through where the decision is not the person\'s: one the migration carried over, and one the person handed Claude, by "your call" or "don\'t care" — each landing as Claude\'s', () => {
    const { write, carriedOver } = ledgerHelpers(() => dir);
    const asked = (/** @type {string} */ text) => write('ask', NOTE, [], { ...MADE, text }).id;
    const handed = (/** @type {string} */ text, /** @type {string} */ given) => write('decide', NOTE, ['--answers', asked(text)], { ...MADE, text: 'It keeps it.', why: 'Handed over.', given }).id;
    const decisions = [
      carriedOver(NOTE, asked('Does a note keep its colour?'), 'It keeps it.'),
      handed('Does a note keep its size?', 'your-call'),
      handed('Does a note keep its font?', 'dont-care'),
    ];

    for (const entry of decisions) ok(dir, ...changing(entry));

    assert.deepStrictEqual(entries().slice(-3).map((e) => [e.by, e.given, e.replaces]), decisions.map((entry) => ['claude', 'own', full(entry)]));
  });
});

describe('a keep confirms the decision against its cause (5.6.10, 5.6.13)', () => {
  it('a decision affected by a new finding, kept for no cause, stays affected; kept for that new fact, its cause the finding, the line holds both and the decision is no longer affected — until a newer finding flags it again', async () => {
    const takes = decideFocus(['--relies-on', made.screens]);
    const { write } = ledgerHelpers(() => dir);
    const replaceScreens = (/** @type {string} */ finding, /** @type {string} */ was, /** @type {string} */ text) => write('replace', NOTE, ['--replaces', finding, '--reason', 'was-wrong'], { ...MADE, drops: [was], text, how: 'seen in a second study', known: 'documented' }).id;
    const twoScreens = replaceScreens(made.screens, 'Most people work on one screen.', 'Most people work on two screens.');
    assert.deepStrictEqual(affected(), [full(takes)]);
    const keepFor = async (/** @type {string[]} */ more) => {
      const id = /** @type {string} */ ((await drawn([NOTE, '--replaces', takes, ...more], { call: FOCUS_CALL })).res.raise);
      answer(id, ['--pick', 'keep']);
      return id;
    };

    await keepFor(['--reason', 'changed-mind']);
    assert.deepStrictEqual(affected(), [full(takes)]);

    const kept = await keepFor(['--reason', 'new-fact', '--cause', twoScreens]);
    assert.deepStrictEqual(lastEntry(), { ...keepOf(kept), entry: full(takes), reason: 'new-fact', cause: full(twoScreens), sealed: FOCUS_CALL.rows[1].text });
    assert.deepStrictEqual(affected(), []);

    replaceScreens(twoScreens, 'Most people work on two screens.', 'Most people work on three screens.');
    assert.deepStrictEqual(affected(), [full(takes)]);
  });
});

describe('once (E3)', () => {
  it('killed between the state commit and marking its seal, the keep re-answered lands one keep line and one event, saying the raise was answered already with keep', async () => {
    const id = await draw();
    killedAt({ method: 'renameSync', file: RAISE_SHOWN, when: 'before' }, dir, ['raise', 'answer', id, '--pick', 'keep'], { env: conversation(), stdin: JSON.stringify({ why: WHY }) });
    assert.strictEqual(/** @type {Record<string, any>} */ (seals())[id].answered, null);

    const res = answer(id, ['--pick', 'keep']);

    assert.deepStrictEqual([res.already, res.answer, full(res.id)], [true, 'keep', id]);
    assert.deepStrictEqual([entries().filter((e) => e.id === id).length, logged()], [1, [raiseEvent(id, { answer: 'keep' })]]);
    assert.strictEqual(/** @type {Record<string, any>} */ (seals())[id].answered.answer, 'keep');
  });

  it('killed between the state commit and marking its seal, a pick re-answered — the decision now replaced by its own line — lands one line and one event, saying the raise was answered already with that row', async () => {
    const id = await draw();
    killedAt({ method: 'renameSync', file: RAISE_SHOWN, when: 'before' }, dir, ['raise', 'answer', id, '--pick', '2'], { env: conversation(), stdin: JSON.stringify({ why: WHY }) });

    const res = answer(id, ['--pick', '2']);

    assert.deepStrictEqual([res.already, res.answer, full(res.id)], [true, LAST.key, id]);
    assert.deepStrictEqual([entries().filter((e) => e.id === id).length, logged()], [1, [raiseEvent(id, { answer: LAST.key })]]);
  });
});

describe('proceed (E7, 16.3.7)', () => {
  it('where the decision point answers proceed, the draw lands Claude\'s replacement through ledger replace\'s write — the lean, the other proposals what it rules out, the answer it replaces dropped, its why — logged as a call carrying the sort, drawing and sealing nothing', async (t) => {
    const reason = 'On where things open my calls hold: 2% overruled, under your 20%.';
    t.mock.method(decisionPoint, 'decide', () => ({ decision: 'proceed', reason, by: 'counts' }));

    const { res, sections } = await drawn();

    assert.deepStrictEqual([res.decision, res.reason, sections], ['proceed', reason, '']);
    const id = full(res.id);
    assert.deepStrictEqual(lastEntry(), replacementOf(id, { by: 'claude', why: CALL.why, sealed: null }));
    assert.deepStrictEqual(logged(), [{ v: 1, type: 'call', project: project(), model: null, session: SESSION, entry: id, kind: null, label: null, sort: 'one', blocks_build: false }]);
    assert.strictEqual(seals(), null);
  });
});

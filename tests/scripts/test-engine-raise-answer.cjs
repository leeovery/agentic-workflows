'use strict';

// ---------------------------------------------------------------------------
// The person's answer to a raise (ledger-engine/scripts/domain/raise.cjs,
// landed through domain/ledger-write.cjs, its press read as domain/gate.cjs
// reads a gate's): `engine raise answer <id> (--pick <n> | --own |
// --dont-care [--handed [--named]] | --didnt-follow)` in the conversation that drew
// the raise — a row or the person's own words landing as their decision at
// the raise's id, unchecked, and its raise event in the trust log, one
// command writing both (16.S44); their "don't care" landing Claude's lean
// as the builder's, marked so, and cueing the drop of a care entry (16.S19,
// P6), and handed over landing Claude's lean as its call, given your-call,
// marked handed — with the rest, refused on a call that always reaches the
// person; by name, landing whatever always puts it to them;
// who moved whom the engine's alone; pressed or typed (6.6.4); "I don't
// follow" logged in the trust log alone, the raise left open (F1); every
// refusal writing nothing; an answer given again, after a kill at a step
// the raise adds or once it landed, landing nothing twice (E3); the
// person's own words read by the separate call before they land, read as
// the lean an agreement owed no verdict (16.19.1); and a call the decision
// point lets proceed landed as Claude's (E7).
//
// Layer: verb, and beside it process — the answer killed in a child at a
// file call on its way. World: the ledger suites' unit with two
// questions asked on the note window, built once and copied for each test;
// each test keeps its conversation and the trust log in a config folder of
// its own. The separate call is the stub binary, unarmed: no login, so
// every row is drawn unjudged and no words are read, but where a test arms
// it.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const {
  ENGINE, ok, okSectionsAsync, output, refusedPristine, killedAt, contend, stateGit, layout, cleanupFixture, stampBooted,
} = require('./engine-harness.cjs');
const { useTempFolder, statePath, filesUnder } = require('./discovery-test-utils.cjs');
const { UNIT, MADE, NOTE, PHASES, askedWorld, ledgerHelpers } = require('./ledger-world.cjs');
const { SESSION, WHY, raiseHelpers } = require('./raise-world.cjs');
const { lines, history } = require('./trust-world.cjs');
const { labelAnswers } = require('./labels.cjs');

const SCRIPTS = path.join(__dirname, '../../skills/ledger-engine/scripts');
const { PENDING } = require(path.join(SCRIPTS, 'domain/trust-log.cjs'));
const { RAISE_SHOWN, PRESSED } = require(path.join(SCRIPTS, 'domain/gate.cjs'));
const decisionPoint = require(path.join(SCRIPTS, 'domain/decision-point.cjs'));
const { LEDGER, LEDGER_VERSION } = require(path.join(SCRIPTS, 'domain/ledger-events.cjs'));
const { ORDER } = require(path.join(SCRIPTS, 'domain/labeller.cjs'));
const { projectName } = require(path.join(SCRIPTS, 'domain/state-checks.cjs'));

const CURSOR = Object.freeze({ key: 'cursor', name: 'Cursor', text: 'On the screen the cursor is on', notice: 'the note opens where you are looking' });
const MAIN = Object.freeze({ key: 'main', name: 'Main', text: 'On the main screen', notice: 'every note opens on the same screen' });
const LAST = Object.freeze({ key: 'last', name: 'Last', text: 'Where the last note was', notice: 'notes gather on one screen until you move one' });

/** Claude's call: where a new note opens, leaning to the cursor's screen. */
const CALL = Object.freeze({
  question: 'When you make a new note, where should its window open?',
  rows: [CURSOR, MAIN, LAST],
  lean: 'cursor',
  why: 'A note follows the person.',
  sort: 'several',
  mechanism: 'The screen under the pointer when the note is made.',
  product_wide: false,
});

const { world, asked } = askedWorld('raise-answer-', PHASES, {
  where: 'Where does a new note open?',
  size: 'How big is a new note?',
});

const config = useTempFolder('raise-answer-config-');

/** @type {string} */
let dir;

beforeEach(() => {
  dir = world();
});

afterEach(() => {
  cleanupFixture(dir);
});

const { write, ledgerText, entries, full } = ledgerHelpers(() => dir);
const { conversation, inFolder, seals: sealed, logText, logged, project, answer, lastEntry, raiseEvent: anyRaise } = raiseHelpers(() => dir, config, CALL);

/** A raise event on the question where a note opens, `own` over the pick of the lean. @param {string|null} entry @param {Record<string, unknown>} [own] */
const raiseEvent = (entry, own = {}) => anyRaise(entry, { chain: full(asked.where), ...own });

/** The conversation's sealed raises, each test's drawn first. */
const seals = () => /** @type {Record<string, any>} */ (sealed());

/** What an answer writes beside the ledger, as it stands: the seals, the events waiting in the conversation, and the trust log. */
function conversationState() {
  const read = (/** @type {string} */ file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null);
  return { seals: read(inFolder(RAISE_SHOWN)), waiting: read(inFolder(PENDING)), log: logText() };
}

// Where a raise is drawn on a screen, its rows pressed: the unit's
// specification, which answers the questions its topics asked.
const SPEC = `${UNIT}.specification`;

/**
 * A raise of `call` drawn on `question`, put in the talk at the note
 * window unless `at` names another place: its id.
 * @param {string} [question] @param {{call?: Record<string, unknown>, flags?: string[], env?: Record<string, string>, at?: string}} [opts]
 */
async function draw(question = asked.where, { call = CALL, flags = [], env = {}, at = NOTE } = {}) {
  const { res } = await okSectionsAsync(dir, ['raise', at, '--answers', question, ...flags], { env: conversation(env), stdin: JSON.stringify(call) });
  return /** @type {string} */ (res.raise);
}

/** The stub labelling the call `scope`, hard to undo, and judging nothing. */
const LABELLED = Object.freeze({ CLAUDE_STUB_ANSWERS: JSON.stringify({ 'The answer: ': 'no-login', '': labelAnswers('scope', { hardToUndo: true }) }) });

/** The label `LABELLED` gives. */
const LABEL = Object.freeze({ labeller: 'claude-sonnet-stub', answers: ORDER.map((key) => key === 'scope' || key === 'hard_to_undo') });

/**
 * An answer refused, leaving the state, the conversation's folder and the
 * trust log as they were: its error.
 * @param {string[]} args @param {unknown} [given] @param {Record<string, string|undefined>} [env]
 */
function refusedAnswer(args, given = { why: WHY }, env = {}) {
  const before = conversationState();
  const { error } = refusedPristine(dir, ['raise', 'answer', ...args], { env: conversation(env), stdin: typeof given === 'string' ? given : JSON.stringify(given) });
  assert.deepStrictEqual(conversationState(), before, `raise answer ${args.join(' ')} refused, yet wrote its seal or the trust log`);
  return error;
}

/**
 * The person's decision a raise answering `question` lands as, its line but
 * the time: `own` over the pick of the lean.
 * @param {string} id @param {string} question @param {Record<string, unknown>} [own]
 */
function entryOf(id, question, own = {}) {
  return {
    v: LEDGER_VERSION, id, event: 'decided', unit: UNIT, topic: 'note-window', phase: 'discussion', session: SESSION,
    by: 'person', who_moved_whom: 'none', answers: full(question), text: CURSOR.text, why: WHY, rules_out: [MAIN.text, LAST.text],
    relies_on: [], product_wide: false, sealed: CURSOR.text, alternatives: [], evidence: [], kind: null, hard_to_undo: null, unchecked: true, given: 'own', cites: [], task: null, ...own,
  };
}

/**
 * The mod's record of its last press: `answer` sent from the menu `gate` at
 * `at`, by default after every raise was drawn.
 * @param {string} gate @param {string} answer @param {string} [at]
 */
function pressed(gate, answer, at = new Date(Date.now() + 1000).toISOString()) {
  fs.writeFileSync(inFolder(PRESSED), JSON.stringify({ gate, answer, at }));
}

/** The answer of the row `key` of Claude's call. @param {string} key */
const rowText = (key) => /** @type {{text: string}} */ (CALL.rows.find((row) => row.key === key)).text;

/** The own key of the row the screen draws under the number `n`. @param {string} n */
const drawnKey = (n) => CALL.rows[Number(n) - 1].key;

// Where an answer is killed: between keeping its event and the ledger's
// append; between the append and the landing; and between the state commit
// and marking its seal.
const KEPT = Object.freeze({ method: 'appendFileSync', file: PENDING, when: 'after' });
const APPENDED = Object.freeze({ method: 'renameSync', file: LEDGER, when: 'after' });
const COMMITTED = Object.freeze({ method: 'renameSync', file: RAISE_SHOWN, when: 'before' });

/**
 * The person's pick of `key` on the raise `id`, its command killed at `point`.
 * @param {import('./engine-harness.cjs').KillPoint} point @param {string} id @param {string} key
 */
function killedPick(point, id, key) {
  killedAt(point, dir, ['raise', 'answer', id, '--pick', key], { env: conversation(), stdin: JSON.stringify({ why: WHY }) });
}

const ANNOUNCED = Object.freeze({ LEDGER_GATE_SURFACE: '1' });

describe('the answer recorded (16.S44, 6.1.5)', () => {
  it('16.S44: a pick of the lean lands as the person\'s decision at the raise\'s id — the row\'s answer, the other rows what it rules out, the lean sealed, what it relies on and whether it is product-wide as sealed, unchecked — and the same command logs one raise event naming it, holding no word of the call or the why; the seal is marked answered', async () => {
    const id = await draw(asked.where, { call: { ...CALL, product_wide: true }, flags: ['--relies-on', asked.size] });
    assert.strictEqual(logText(), '');

    const res = answer(id, ['--pick', '1']);

    assert.deepStrictEqual(lastEntry(), entryOf(id, asked.where, { relies_on: [full(asked.size)], product_wide: true }));
    assert.deepStrictEqual(res, { ok: true, raise: id, id: res.id, committed: stateGit(dir, ['rev-parse', '--short', 'HEAD']).trim() });
    assert.strictEqual(full(res.id), id);
    assert.strictEqual(stateGit(dir, ['show', '--name-only', '--pretty=format:', 'HEAD']).trim(), layout.ledger);
    assert.deepStrictEqual(logged(), [raiseEvent(id)]);
    const words = [CALL.question, CALL.why, CALL.mechanism, WHY, ...CALL.rows.flatMap((row) => [row.name, row.text, row.notice])];
    assert.deepStrictEqual(words.filter((said) => logText().includes(said)), [], 'the trust line holds the call\'s words');
    const { at, ...answered } = seals()[id].answered;
    assert.ok(!Number.isNaN(Date.parse(at)), `when it was answered is no time: ${at}`);
    assert.deepStrictEqual(answered, { answer: 'cursor' });
  });

  it('its raise event carries when the rule decided its question, as the seal holds it, never when the answer came: a raise answered long after it was drawn logs the time it was drawn (16.15.3)', async () => {
    const id = await draw();
    const raised = '2025-12-01T09:00:00.000Z';
    fs.writeFileSync(inFolder(RAISE_SHOWN), JSON.stringify({ ...seals(), [id]: { ...seals()[id], raised } }));

    answer(id, ['--pick', '1']);

    const event = JSON.parse(/** @type {string} */ (logText().trim().split('\n').at(-1)));
    assert.deepStrictEqual([event.raised, Date.parse(event.at) > Date.parse(raised)], [raised, true]);
  });

  it('the person\'s own words land with their text and why, and what they rule out where Claude gives it, none else; the separate call unable to read them — no login serves it — standing over the lean, logged as free text, typed, naming no row, with no row read (16.19.8)', async () => {
    const plain = await draw(asked.where);
    const ruling = await draw(asked.size);

    answer(plain, ['--own'], { text: 'Beside the note it was made from', why: WHY });
    const first = lastEntry();
    answer(ruling, ['--own'], { text: 'Half the screen', why: WHY, rules_out: ['a fixed size'] });

    assert.deepStrictEqual([first, lastEntry()], [
      entryOf(plain, asked.where, { who_moved_whom: 'person-moved-claude', text: 'Beside the note it was made from', rules_out: [] }),
      entryOf(ruling, asked.size, { who_moved_whom: 'person-moved-claude', text: 'Half the screen', rules_out: ['a fixed size'] }),
    ]);
    const own = { answer: null, with_text: true };
    assert.deepStrictEqual(logged(), [raiseEvent(plain, own), raiseEvent(ruling, { ...own, chain: full(asked.size) })]);
    assert.deepStrictEqual(seals()[plain].answered.answer, null);
  });

  it('"I don\'t follow" logs a raise event in the trust log alone — no entry, no answer, no reading — and no ledger line; the seal counts it and the raise stays open, shown again and answered after (F1, 16.9.3)', async () => {
    const id = await draw(asked.where, { at: SPEC });
    const [ledger, tip] = [ledgerText(), stateGit(dir, ['rev-parse', 'HEAD'])];

    assert.deepStrictEqual(answer(id, ['--didnt-follow'], null), { ok: true, raise: id, open: true });

    assert.deepStrictEqual([ledgerText(), stateGit(dir, ['rev-parse', 'HEAD'])], [ledger, tip]);
    assert.deepStrictEqual(logged(), [raiseEvent(null, { answer: null, didnt_follow: true })]);
    assert.deepStrictEqual([seals()[id].didnt_follow, seals()[id].answered], [1, null]);
    assert.match(output(dir, ['raise', 'show', id], { env: conversation() }), new RegExp(`^\\{"ok":true,"raise":"${id}"\\}\\n=== MENU: raise — ${id} `));
    answer(id, ['--pick', '2']);
    assert.deepStrictEqual(logged().map((event) => [event.entry, event.didnt_follow]), [[null, true], [id, false]]);
  });
});

describe('the person\'s own words, read (16.19.1, 16.19.6)', () => {
  const AGREES = 'Wherever I am looking when I make it';
  const DEPARTS = 'Always on the main screen';

  it('read against Claude\'s rows, each whole as shown, by the call on Opus before the entry lands: read as the lean\'s row — the second, on a call leaning to it — an agreement, the entry moving no one and its event the row read, owed no verdict; read as another, standing over the lean, a departure waiting in the queue; the words kept in the entry and its knowledge copy alone', async () => {
    const agreeing = await draw(asked.where, { call: { ...CALL, lean: MAIN.key } });
    const departing = await draw(asked.size);
    const log = path.join(config(), 'reader-calls.jsonl');
    const env = { CLAUDE_STUB_LOG: log, CLAUDE_STUB_ANSWERS: JSON.stringify({ [AGREES]: { row: '2' }, [DEPARTS]: { row: '2' } }) };

    answer(agreeing, ['--own'], { text: AGREES, why: WHY }, env);
    const agreed = lastEntry();
    answer(departing, ['--own'], { text: DEPARTS, why: WHY }, env);

    assert.deepStrictEqual([agreed, lastEntry()], [
      entryOf(agreeing, asked.where, { text: AGREES, rules_out: [], sealed: MAIN.text }),
      entryOf(departing, asked.size, { who_moved_whom: 'person-moved-claude', text: DEPARTS, rules_out: [] }),
    ]);
    const own = { answer: null, with_text: true, reading: MAIN.key };
    assert.deepStrictEqual(logged(), [raiseEvent(agreeing, { ...own, sealed: MAIN.key }), raiseEvent(departing, { ...own, chain: full(asked.size) })]);
    const queued = ok(dir, ['verdict', 'queue'], { env: conversation() }).departures.map((/** @type {{id: string}} */ d) => full(d.id));
    assert.deepStrictEqual(queued, [departing]);
    const options = CALL.rows.map((row, i) => `- ${i + 1}: ${row.text}\n  What you'd notice — ${row.name}: ${row.notice}`).join('\n');
    const made = fs.readFileSync(log, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    assert.deepStrictEqual(made.map(({ argv, input }) => [argv[argv.indexOf('--model') + 1], input]), [AGREES, DEPARTS].map((words) => ['opus', `The question: ${CALL.question}\n\nThe options:\n${options}\n\nThe reply: ${words}`]));
    const ledger = statePath(dir, layout.ledger);
    const copies = statePath(dir, '.knowledge');
    const kept = [...filesUnder(config()), ...filesUnder(statePath(dir))].filter((file) => file !== log && file !== ledger && !file.startsWith(`${copies}${path.sep}`));
    assert.deepStrictEqual(kept.filter((file) => [AGREES, DEPARTS].some((words) => fs.readFileSync(file, 'utf8').includes(words))), [], 'the person\'s words were kept');
    assert.ok(fs.readFileSync(ledger, 'utf8').includes(AGREES), 'the entry holds no words');
  });
});

describe('the kind (5.S27, 16.11.5)', () => {
  it('5.S27: the person\'s answer to a call Claude raised holds Claude\'s sealed answer beside theirs, who moved whom, and the kind and hard-to-undo mark of the label its draw sealed; its raise event the kind and the label — no call made at the answer', async () => {
    const id = await draw(asked.where, { env: LABELLED });
    const log = path.join(config(), 'answer-calls.jsonl');

    answer(id, ['--pick', '2'], { why: WHY }, { CLAUDE_STUB_LOG: log });

    assert.deepStrictEqual(lastEntry(), entryOf(id, asked.where, { who_moved_whom: 'person-moved-claude', text: MAIN.text, rules_out: [CURSOR.text, LAST.text], kind: 'scope', hard_to_undo: true }));
    assert.deepStrictEqual(logged(), [raiseEvent(id, { answer: 'main', kind: 'scope', label: LABEL })]);
    assert.ok(!fs.existsSync(log), 'the answer put a call');
  });

  it('"I don\'t follow" logs the sealed label and its kind', async () => {
    const id = await draw(asked.where, { env: LABELLED });

    answer(id, ['--didnt-follow'], null);

    assert.deepStrictEqual(logged(), [raiseEvent(null, { answer: null, didnt_follow: true, kind: 'scope', label: LABEL })]);
  });
});

describe('"don\'t care" (16.5.4, 16.S19, P6)', () => {
  it('settles its own question alone: Claude\'s lean lands at the raise\'s id as the builder\'s — given dont-care, the lean row\'s answer, the other rows what it rules out, Claude\'s why, moving no one, unchecked — nothing on stdin; its raise event names the lean, typed, marked a "don\'t care", an agreement owed no verdict', async () => {
    const id = await draw();

    const res = answer(id, ['--dont-care'], null);

    assert.deepStrictEqual(res, { ok: true, raise: id, id: res.id, committed: stateGit(dir, ['rev-parse', '--short', 'HEAD']).trim() });
    assert.deepStrictEqual(lastEntry(), entryOf(id, asked.where, { by: 'claude', why: CALL.why, sealed: null, given: 'dont-care' }));
    assert.deepStrictEqual(entries().filter((e) => e.event === 'decided').map((e) => e.id), [id], 'it settled another question');
    assert.deepStrictEqual(logged(), [raiseEvent(id, { dont_care: true })]);
    assert.deepStrictEqual(ok(dir, ['verdict', 'queue'], { env: conversation() }).departures, []);
  });

  it('handed over with the rest of the topic, the call never seen: Claude\'s lean lands as its call, given your-call, its raise event marked handed', async () => {
    const id = await draw();

    const res = answer(id, ['--dont-care', '--handed'], null);

    assert.deepStrictEqual(res, { ok: true, raise: id, id: res.id, committed: stateGit(dir, ['rev-parse', '--short', 'HEAD']).trim() });
    assert.deepStrictEqual(lastEntry(), entryOf(id, asked.where, { by: 'claude', why: CALL.why, sealed: null, given: 'your-call' }));
    assert.deepStrictEqual(logged(), [raiseEvent(id, { dont_care: true, handed: true })]);
  });

  it('handed over with the rest, refused on a call that always reaches the person — a point from before, read from the ledger as it stands — naming why, nothing written; the person\'s own "don\'t care" on it lands', async () => {
    const point = write('ask', NOTE, [], { ...MADE, text: 'Does a gift expire?', from_before: 'D5' }).id;
    const id = await draw(point);

    const refused = refusedAnswer([id, '--dont-care', '--handed'], null);
    const res = answer(id, ['--dont-care'], null);

    assert.strictEqual(refused, 'raise answer: --handed lands my answer on a call the person never saw, and this one always comes to them — It was where you had got to before, so it comes to you once. Put it to them, or, where they named this point and handed it over, --handed --named.');
    assert.deepStrictEqual([res.ok, logged().at(-1)?.handed, logged().at(-1)?.dont_care], [true, false, true]);
  });

  it('handed over with the rest, refused once an experiment measuring its question has reported, its result not yet taken in — read as it stands, the raise drawn before it reported — naming the experiment by its title, nothing written; the person\'s own "don\'t care" on it lands (9.1.11)', async () => {
    const id = await draw();
    const problem = '.ledger/.cache/fumi/scratch/placement-problem.md';
    fs.mkdirSync(path.join(dir, path.dirname(problem)), { recursive: true });
    fs.writeFileSync(path.join(dir, problem), '# Problem — placement\n');
    ok(dir, ['experiment', 'create', UNIT, 'note-window', '--slug', 'note-placement', '--from', 'discussion', '--problem', problem, '--question', asked.where]);
    for (const step of [['advance'], ['approve'], ['advance'], ['conclude', '--verdict', 'the cursor wins']]) ok(dir, ['experiment', step[0], UNIT, 'note-window', 'E1', ...step.slice(1)]);

    const refused = refusedAnswer([id, '--dont-care', '--handed'], null);
    const res = answer(id, ['--dont-care'], null);

    assert.strictEqual(refused, 'raise answer: --handed lands my answer on a call the person never saw, and this one always comes to them — The Note Placement experiment has reported on this question and its result is in, to be read first, so it comes to you. Put it to them, or, where they named this point and handed it over, --handed --named.');
    assert.deepStrictEqual([res.ok, lastEntry().by, lastEntry().given], [true, 'claude', 'dont-care'], 'the person\'s own "don\'t care" on it lands');
  });

  it('handed over by name, the person naming this one point: it lands on a call that always reaches them, given your-call, its raise event marked handed', async () => {
    const point = write('ask', NOTE, [], { ...MADE, text: 'Does a gift expire?', from_before: 'D5' }).id;
    const id = await draw(point);

    const res = answer(id, ['--dont-care', '--handed', '--named'], null);

    assert.deepStrictEqual([res.ok, lastEntry().given, lastEntry().by], [true, 'your-call', 'claude']);
    assert.deepStrictEqual(logged(), [raiseEvent(id, { dont_care: true, handed: true, from_before: true, chain: full(point) })]);
  });
});

describe('a soft decision', () => {
  it('always comes to the person, the reason naming discovery\'s lean; handed over with the rest it is refused; their answer lands as theirs, its raise event marked soft, weighing nothing; Claude\'s own decision of it is refused, naming the raise', async () => {
    const point = write('ask', NOTE, [], { ...MADE, text: 'Does a note keep its colour?', lean: 'it keeps the colour it was made with' }).id;
    const drawn = (await okSectionsAsync(dir, ['raise', NOTE, '--answers', point], { env: conversation(), stdin: JSON.stringify(CALL) })).res;

    const handed = refusedAnswer([drawn.raise, '--dont-care', '--handed'], null);
    const own = refusedPristine(dir, ['ledger', 'decide', NOTE, '--answers', point], { env: conversation(), stdin: JSON.stringify({ by: 'claude', who_moved_whom: 'none', text: 'It keeps it.', why: 'Simple.' }) }).error;
    answer(drawn.raise, ['--pick', '1'], { why: WHY });

    const reason = 'Discovery leaned to it keeps the colour it was made with, and it\'s yours to confirm, so it always comes to you.';
    assert.deepStrictEqual([drawn.decision, drawn.reason, drawn.always], ['ask', reason, true]);
    assert.strictEqual(handed, `raise answer: --handed lands my answer on a call the person never saw, and this one always comes to them — ${reason} Put it to them, or, where they named this point and handed it over, --handed --named.`);
    assert.strictEqual(own, `ledger decide: ${point} is a soft decision, discovery leaning to it keeps the colour it was made with — Claude never closes one with a call of its own; it comes to the person: raise ${NOTE} --answers ${point}`);
    assert.deepStrictEqual([lastEntry().by, logged().at(-1)?.soft], ['person', true]);
  });

  it('the third in a row on a kind under a care entry in this project cues the drop, naming the entry by the project\'s name now, its kind and the run; the second cues nothing, nor the third given again; handed over, a call on that kind is refused, as it always reaches the person', async () => {
    const here = { project: project(), name: projectName(dir) };
    fs.writeFileSync(path.join(config(), 'person.md'), `# The record of you\n\n## Care entries\n\n- Fumi: scope · ${here.project} · 2025-12-01T00:00:00.000Z\n`);
    const first = history({ project: here.project });
    first.dontCare(1, 'scope');
    fs.writeFileSync(path.join(config(), 'trust.jsonl'), lines(...first.events));
    const second = await draw(asked.where, { env: LABELLED });
    const third = await draw(asked.size, { env: LABELLED });

    const handed = refusedAnswer([second, '--dont-care', '--handed'], null);
    const answered = [answer(second, ['--dont-care'], null), answer(third, ['--dont-care'], null)].map((res) => res.care_drop ?? null);
    const again = answer(third, ['--dont-care'], null);

    assert.strictEqual(handed, `raise answer: --handed lands my answer on a call the person never saw, and this one always comes to them — It's scope, and you've asked that scope always comes to you in ${here.name}. Put it to them, or, where they named this point and handed it over, --handed --named.`);
    assert.deepStrictEqual(answered, [null, { care: `${here.name}: scope`, kind: 'scope', dont_cares: 3 }]);
    assert.deepStrictEqual([again.already, again.care_drop], [true, undefined]);
  });

  it('care entries that do not read refuse it before anything lands, naming the file', async () => {
    const id = await draw();
    const record = path.join(config(), 'person.md');
    fs.writeFileSync(record, '# The record of you\n\n## Care entries\n\n- Fumi: look\n');

    assert.ok(refusedAnswer([id, '--dont-care'], '').startsWith(`the record of the person, ${record}, does not read at line 5: `));
  });
});

describe('a pick (16.9.2)', () => {
  it('names the row by the number the screen draws it under, or by its own key, and either lands and logs as the row\'s own key', async () => {
    const numbered = await draw(asked.where);
    const keyed = await draw(asked.size);

    answer(numbered, ['--pick', '3']);
    answer(keyed, ['--pick', 'last']);

    assert.deepStrictEqual(entries().slice(-2).map((entry) => [entry.id, entry.text]), [[numbered, LAST.text], [keyed, LAST.text]]);
    assert.deepStrictEqual(logged().map((event) => [event.entry, event.answer]), [[numbered, 'last'], [keyed, 'last']]);
    assert.deepStrictEqual([seals()[numbered].answered.answer, seals()[keyed].answered.answer], ['last', 'last']);
  });

  it('rows keyed by their places draw, and a pick of a number names the one row its place and its key both name', async () => {
    const placed = { ...CALL, rows: CALL.rows.map((row, i) => ({ ...row, key: String(i + 1) })), lean: '1' };
    const id = await draw(asked.where, { call: placed });

    answer(id, ['--pick', '2']);

    assert.deepStrictEqual([lastEntry().text, logged().map((event) => event.answer), seals()[id].answered.answer], [MAIN.text, ['2'], '2']);
  });
});

describe('who moved whom, the engine\'s alone (5.3.10)', () => {
  it('a pick against the lean stands over it, its rows not picked what it rules out; stdin naming who moved whom is refused, whatever it says', async () => {
    const id = await draw();
    for (const moved of ['none', 'claude-moved-person', 'person-moved-claude']) {
      assert.strictEqual(refusedAnswer([id, '--pick', '2'], { why: WHY, who_moved_whom: moved }),
        'raise answer: who_moved_whom is the engine\'s — row main is not the lean, cursor, so the person\'s answer stood over it: person-moved-claude');
    }

    answer(id, ['--pick', '2']);

    assert.deepStrictEqual(lastEntry(), entryOf(id, asked.where, { who_moved_whom: 'person-moved-claude', text: MAIN.text, rules_out: [CURSOR.text, LAST.text] }));
    assert.deepStrictEqual(logged(), [raiseEvent(id, { answer: 'main' })]);
  });

  it('a pick of the lean is claude-moved-person where Claude says so on stdin; any other value it names is refused', async () => {
    const id = await draw();
    for (const moved of ['none', 'person-moved-claude', 'claude']) {
      assert.strictEqual(refusedAnswer([id, '--pick', '1'], { why: WHY, who_moved_whom: moved }),
        `raise answer: on a pick of the lean who_moved_whom is none, which the engine gives, or claude-moved-person where the person came round to it — not ${JSON.stringify(moved)}`);
    }

    answer(id, ['--pick', '1'], { why: WHY, who_moved_whom: 'claude-moved-person' });

    assert.deepStrictEqual(lastEntry(), entryOf(id, asked.where, { who_moved_whom: 'claude-moved-person' }));
  });
});

describe('pressed or typed (6.6.4)', () => {
  it('a raise put in the talk is answered by the number its ways give each, typed: a pick of the second way lands that row, standing over the lean', async () => {
    const { res } = await okSectionsAsync(dir, ['raise', NOTE, '--answers', asked.where], { env: conversation(), stdin: JSON.stringify(CALL) });
    const second = res.ways.find((/** @type {{text: string}} */ way) => way.text === MAIN.text);

    answer(res.raise, ['--pick', second.pick], { why: WHY }, ANNOUNCED);

    assert.deepStrictEqual([second.pick, lastEntry()], ['2', entryOf(res.raise, asked.where, { who_moved_whom: 'person-moved-claude', text: MAIN.text, rules_out: [CURSOR.text, LAST.text] })]);
    assert.deepStrictEqual(logged(), [raiseEvent(res.raise, { answer: 'main' })]);
  });

  it('a pick is pressed where the mod announced itself and its last press sent this row from this raise\'s menu after the raise was drawn', async () => {
    const id = await draw(asked.where, { at: SPEC });
    pressed(`raise — ${id}`, '2');

    answer(id, ['--pick', '2'], { why: WHY }, ANNOUNCED);

    assert.deepStrictEqual(logged(), [raiseEvent(id, { answer: 'main', via: 'pressed' })]);
  });

  it('anything else is typed: a press from another raise\'s menu, a press of another row, a press with the mod not announced, and a press made before the raise was drawn', async () => {
    const id = await draw(asked.where, { at: SPEC });
    const other = await draw(asked.size, { at: SPEC });
    const [after, before] = [1000, -1000].map((by) => new Date(Date.parse(seals()[id].at) + by).toISOString());
    /** @type {[string, string, Record<string, string>, string][]} */
    const presses = [
      [`raise — ${id}`, 'explain', ANNOUNCED, after],
      [`raise — ${other}`, 'explain', ANNOUNCED, after],
      [`raise — ${id}`, '1', ANNOUNCED, after],
      [`raise — ${id}`, 'explain', {}, after],
      [`raise — ${id}`, 'explain', ANNOUNCED, before],
    ];

    for (const [menu, sent, env, at] of presses) {
      pressed(menu, sent, at);
      answer(id, ['--didnt-follow'], null, env);
    }

    assert.deepStrictEqual(logged().map((event) => event.via), ['pressed', 'typed', 'typed', 'typed', 'typed']);
  });
});

describe('once (E3)', () => {
  it('killed between keeping its event and the ledger\'s append: the rerun lands one entry and one event, its own, whether it picks the row the killed run picked or another — the event the killed run kept let go', async () => {
    for (const [question, first, rerun] of [[asked.where, '2', '2'], [asked.size, '2', '1']]) {
      const id = await draw(question);
      killedPick(KEPT, id, first);
      assert.deepStrictEqual(entries().filter((entry) => entry.id === id), []);

      const res = answer(id, ['--pick', rerun]);

      assert.strictEqual(res.already, undefined);
      assert.deepStrictEqual(entries().filter((entry) => entry.id === id).map((entry) => entry.text), [rowText(drawnKey(rerun))]);
      assert.deepStrictEqual(logged().filter((event) => event.entry === id), [raiseEvent(id, { answer: drawnKey(rerun), chain: full(question) })]);
    }
    assert.ok(!fs.existsSync(inFolder(PENDING)), 'an event the killed runs kept still waits');
  });

  it('killed between the ledger\'s append and the landing: the rerun appends nothing, lands the event the killed run kept and commits the ledger, saying the raise was answered already, with the row the ledger holds — not the rerun\'s — and marks the seal with it', async () => {
    const id = await draw();
    killedPick(APPENDED, id, '2');
    const lines = entries().length;
    assert.deepStrictEqual(logged(), []);

    const res = answer(id, ['--pick', '1']);

    assert.deepStrictEqual(res, { ok: true, raise: id, id: res.id, committed: stateGit(dir, ['rev-parse', '--short', 'HEAD']).trim(), already: true, answer: 'main' });
    assert.strictEqual(full(res.id), id);
    assert.strictEqual(stateGit(dir, ['show', `HEAD:${layout.ledger}`]), ledgerText());
    assert.deepStrictEqual([entries().length, logged()], [lines, [raiseEvent(id, { answer: 'main' })]]);
    assert.strictEqual(seals()[id].answered.answer, 'main');
  });

  it('killed between the state commit and marking its seal: the ledger says the raise is answered, and the rerun writes no second entry and no second event, saying the raise was answered already, with the row the ledger holds, and marks the seal with it', async () => {
    const id = await draw();

    killedPick(COMMITTED, id, '2');

    const lines = entries().length;
    assert.strictEqual(seals()[id].answered, null);
    assert.strictEqual(stateGit(dir, ['show', `HEAD:${layout.ledger}`]), ledgerText());
    const row = ok(dir, ['ledger', 'map', UNIT, 'note-window']).questions.find((/** @type {{id: string}} */ q) => q.id === asked.where);
    assert.deepStrictEqual([row.stands, row.answers.map((/** @type {{id: string}} */ a) => full(a.id))], ['answered', [id]]);
    assert.deepStrictEqual(logged(), [raiseEvent(id, { answer: 'main' })]);

    const res = answer(id, ['--pick', '1']);

    assert.deepStrictEqual(res, { ok: true, raise: id, id: row.answers[0].id, committed: null, already: true, answer: 'main' });
    assert.deepStrictEqual([entries().length, logged()], [lines, [raiseEvent(id, { answer: 'main' })]]);
    assert.strictEqual(seals()[id].answered.answer, 'main');
  });

  it('answered again — after a compaction, say — writes no second entry and no second event, saying the raise was answered already, with the row the ledger holds, null for the person\'s own words; the seal keeps the first answer', async () => {
    const id = await draw();
    const own = await draw(asked.size);
    const first = answer(id, ['--pick', '2']);
    answer(own, ['--own'], { text: 'Half the screen', why: WHY });
    const [lines, events, sealed] = [entries().length, logged(), seals()];

    const log = path.join(config(), 'reader-calls.jsonl');

    const again = answer(id, ['--pick', '1']);
    const ownAgain = answer(own, ['--pick', '1']);
    const ownWordsAgain = answer(own, ['--own'], { text: 'Half the screen', why: WHY }, { CLAUDE_STUB_LOG: log, CLAUDE_STUB_ANSWERS: JSON.stringify({ '': { row: '1' } }) });

    assert.deepStrictEqual(again, { ...first, committed: null, already: true, answer: 'main' });
    assert.deepStrictEqual([ownAgain.already, ownAgain.answer, ownWordsAgain.already, ownWordsAgain.answer], [true, null, true, null]);
    assert.deepStrictEqual([entries().length, logged(), seals()], [lines, events, sealed]);
    assert.ok(!fs.existsSync(log), 'own words given again were read, though they land nothing');
  });

  it('"I don\'t follow" on a raise the ledger holds the answer to — an old screen\'s press — logs and counts nothing, says the raise was answered already with the row the line holds, and marks the seal a kill left unmarked', async () => {
    const id = await draw();
    killedPick(COMMITTED, id, '2');
    const [lines, events] = [entries().length, logged()];

    const res = answer(id, ['--didnt-follow'], null);

    assert.deepStrictEqual(res, { ok: true, raise: id, already: true, answer: 'main' });
    assert.deepStrictEqual([entries().length, logged(), seals()[id].didnt_follow, seals()[id].answered.answer], [lines, events, 0, 'main']);
  });
});

/**
 * Raises drawn at once, each in a process of its own, its separate calls
 * held at the stub's barrier until `meet` holds `count` marks: each draw's
 * answer, by the question it answers.
 * @param {string[]} questions @param {string} meet @param {number} count
 */
function drawnAtOnce(questions, meet, count) {
  const body = [
    'const [engine, cwd, env, stdin, ...args] = process.argv.slice(1);',
    'atBarrier();',
    'require(engine).runAsync(args, { cwd, env: JSON.parse(env), stdin }).then(report);',
  ].join('\n');
  const env = conversation({ CLAUDE_STUB_MEET: `${count}:${meet}` });
  stampBooted(dir, env.CLAUDE_CODE_SESSION_ID, env.LEDGER_CONFIG_DIR);
  return contend(questions.length, body, (i) => [ENGINE, dir, JSON.stringify(env), JSON.stringify(CALL), 'raise', NOTE, '--answers', questions[i]]);
}

/** Until the folder `meet` holds `count` marks, five seconds at most. @param {string} meet @param {number} count */
async function marked(meet, count) {
  for (let waited = 0; fs.readdirSync(meet).length < count; waited += 20) {
    assert.ok(waited < 5000, `the stub's barrier at ${meet} never held ${count} marks`);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

/** The raise a child's draw drew, by its answer. @param {{stdout: string}} drawn */
const raiseOf = (drawn) => JSON.parse(drawn.stdout.split('\n')[0]).raise;

describe('raise commands at once in one conversation, each its own process: every seal and every mark kept', () => {
  it('two draws, each waiting on its rows\' checks while the other does, seal both raises, and each is answered', async () => {
    const meet = path.join(config(), 'meet');
    fs.mkdirSync(meet);

    const drawn = await drawnAtOnce([asked.where, asked.size], meet, CALL.rows.length * 2);

    const ids = drawn.map(raiseOf);
    assert.deepStrictEqual(ids.map((id) => seals()[id]?.answered), [null, null]);
    for (const id of ids) answer(id, ['--pick', '1']);
    assert.deepStrictEqual(ids.map((id) => seals()[id].answered.answer), ['cursor', 'cursor']);
  });

  it('an answer landed while another draw waits on its rows\' checks keeps its mark, and the draw its seal', async () => {
    const id = await draw();
    const meet = path.join(config(), 'meet');
    fs.mkdirSync(meet);
    const waiting = drawnAtOnce([asked.size], meet, CALL.rows.length + 1);
    await marked(meet, CALL.rows.length);

    answer(id, ['--pick', '2']);
    fs.writeFileSync(path.join(meet, 'answered'), '');

    const [drawn] = await waiting;
    assert.deepStrictEqual([seals()[id].answered.answer, seals()[raiseOf(drawn)].answered], ['main', null]);
  });
});

describe('proceed (E7, 16.3.7)', () => {
  it('where the decision point answers proceed, the draw lands Claude\'s call — the lean row\'s answer, the other rows what it rules out, its why, unchecked — logged as a call carrying the sort, drawing and sealing nothing', async (t) => {
    const reason = 'On words in Fumi my calls hold: 2% overruled, under your 20%.';
    t.mock.method(decisionPoint, 'decide', () => ({ decision: 'proceed', reason, by: 'counts' }));

    const { res, sections } = await okSectionsAsync(dir, ['raise', NOTE, '--answers', asked.where], { env: conversation(), stdin: JSON.stringify(CALL) });

    assert.deepStrictEqual([res, sections], [{ ok: true, decision: 'proceed', reason, always: false, id: res.id, committed: stateGit(dir, ['rev-parse', '--short', 'HEAD']).trim() }, '']);
    const id = full(res.id);
    assert.deepStrictEqual(lastEntry(), entryOf(id, asked.where, { by: 'claude', why: CALL.why, sealed: null }));
    assert.deepStrictEqual(logged(), [{ v: 1, type: 'call', project: project(), model: null, session: SESSION, entry: id, kind: null, label: null, sort: 'several', blocks_build: false }]);
    assert.ok(!fs.existsSync(inFolder(RAISE_SHOWN)), 'a call that proceeds was sealed');
  });

  it('lands Claude\'s call with the kind and hard-to-undo mark of the label its draw gave, its call event the kind and the label', async (t) => {
    t.mock.method(decisionPoint, 'decide', () => ({ decision: 'proceed', reason: 'Your calls on this kind land.', by: 'counts' }));

    const { res } = await okSectionsAsync(dir, ['raise', NOTE, '--answers', asked.where], { env: conversation(LABELLED), stdin: JSON.stringify(CALL) });

    const id = full(res.id);
    assert.deepStrictEqual([lastEntry().kind, lastEntry().hard_to_undo], ['scope', true]);
    assert.deepStrictEqual(logged(), [{ v: 1, type: 'call', project: project(), model: null, session: SESSION, entry: id, kind: 'scope', label: LABEL, sort: 'several', blocks_build: false }]);
  });
});

describe('the answer\'s refusals, writing nothing', () => {
  it('a raise this conversation never drew, by an id no raise of it begins or one several begin; no session; and argv of another shape', async () => {
    assert.strictEqual(refusedAnswer(['0000000000', '--pick', '1']), 'raise answer: this conversation has drawn no raise 0000000000 — a raise is answered in the conversation that drew it, so after a /clear, or a resume under a new session, raise the question again');
    const id = await draw();
    const twin = `${id.slice(0, 20)}${id.endsWith('Z') ? 'Y' : 'Z'}`;
    fs.writeFileSync(inFolder(RAISE_SHOWN), JSON.stringify({ ...seals(), [twin]: { ...seals()[id], id: twin } }));
    assert.strictEqual(refusedAnswer([id.slice(0, 8), '--pick', '1']), `raise answer: "${id.slice(0, 8)}" begins the ids of 2 raises this conversation drew — give more of the id`);
    assert.match(refusedAnswer([id, '--pick', '1'], { why: WHY }, { CLAUDE_CODE_SESSION_ID: undefined }), /^raise answer: no conversation to raise it in/);
    const usage = 'Usage: engine raise answer <id> (--pick <n> | --own | --dont-care [--handed [--named]] | --didnt-follow)   (a pick\'s or own words\' answer as JSON on stdin)';
    for (const args of [[], [id], ['--pick', '1'], [id, '--pick'], [id, '--pick', '--own'], [id, '--pick', '1', '--own'], [id, '--own', '1'], [id, '--dont-care', '1'], [id, '--dont-care', '--handed', '--handed'], [id, '--dont-care', '--named'], [id, '--dont-care', '--named', '--handed'], [id, '--dont-care', '--handed', '--named', '--named'], [id, '--handed'], [id, '--own', '--handed'], [id, '--choose', '1']]) {
      assert.strictEqual(refusedAnswer(args), usage, args.join(' '));
    }
  });

  it('a number the screen draws no row under, and a key that is no row of the raise', async () => {
    const id = await draw();

    assert.strictEqual(refusedAnswer([id, '--pick', '4']), 'raise answer: the raise draws no row 4 — its rows are numbered 1 to 3');
    assert.strictEqual(refusedAnswer([id, '--pick', '0']), 'raise answer: the raise draws no row 0 — its rows are numbered 1 to 3');
    assert.strictEqual(refusedAnswer([id, '--pick', 'first']), 'raise answer: the raise has no row first — its rows are numbered 1 to 3');
  });

  it('stdin holding no JSON object, lacking what the answer needs, or holding a field it does not take — who moved whom among them for the person\'s own words', async () => {
    const id = await draw();
    /** @type {[string[], unknown, string|RegExp][]} */
    const refusals = [
      [['--pick', '2'], 'not json', /^raise answer: the answer comes on stdin as a JSON object, and stdin holds no JSON — /],
      [['--pick', '2'], [WHY], `raise answer: the answer comes on stdin as a JSON object, not ${JSON.stringify([WHY])}`],
      [['--pick', '2'], {}, 'raise answer: the answer needs why'],
      [['--pick', '2'], { why: '' }, 'raise answer: the answer\'s why is not non-empty text'],
      [['--pick', '2'], { why: WHY, text: 'On the main screen' }, 'raise answer: the answer has no field text — it holds why, who_moved_whom'],
      [['--own'], { why: WHY }, 'raise answer: the answer needs text'],
      [['--own'], { text: 'Half the screen', why: WHY, rules_out: 'a fixed size' }, 'raise answer: the answer\'s rules_out is not a list of non-empty text'],
      [['--own'], { text: 'Half the screen', why: WHY, who_moved_whom: 'person-moved-claude' }, 'raise answer: the answer has no field who_moved_whom — it holds text, why, rules_out'],
    ];
    for (const [how, given, error] of refusals) {
      const refused = refusedAnswer([id, ...how], given);
      if (typeof error === 'string') assert.strictEqual(refused, error, JSON.stringify(given));
      else assert.match(refused, error);
    }
  });

  it('a question no longer open under the lock — answered since the raise was drawn — records nothing, saying so: the person\'s answer stays in the conversation', async () => {
    const id = await draw();
    const decided = write('decide', NOTE, ['--answers', asked.where], { ...MADE, text: 'On the main screen', why: 'Notes gather.' }).id;

    const log = path.join(config(), 'reader-calls.jsonl');
    const closed = `raise answer: the raise answers ${asked.where}, which is answered by ${decided} now — nothing recorded: a raise answers an open question, and the person's answer stays in the conversation`;

    assert.strictEqual(refusedAnswer([id, '--pick', '2']), closed);
    assert.strictEqual(refusedAnswer([id, '--own'], { text: 'Half the screen', why: WHY }, { CLAUDE_STUB_LOG: log, CLAUDE_STUB_ANSWERS: JSON.stringify({ '': { row: '1' } }) }), closed);
    assert.ok(!fs.existsSync(log), 'own words that will not land were read');
  });
});

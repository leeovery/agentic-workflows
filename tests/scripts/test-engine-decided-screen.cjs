'use strict';

// ---------------------------------------------------------------------------
// A topic's decided screen and what Claude stages on it (workflows-engine/
// scripts/domain/decided.cjs, its screens domain/projections/decided.cjs,
// the close it stands on domain/checklist.cjs): `engine render decided`,
// shown once the topic's checklist is closed — what the person decided, the
// rows carried over apart from it, Claude's calls counted by kind and
// listed on asking, the product-record lines and the candidates the payload
// stages, every skip with its reason (6.S12) — a verdict asked of each
// departure on the topic one at a time (16.S33), none where the person
// changed none (16.S34), then the decided gate (9.S21); a payload the map
// or the record refuses staging nothing; `engine decided strike|unstrike`
// and `render decided-strike` (P8); and the wait for the topic's agents
// still running (9.S63), a learned gate (9.S47), its showing held at the
// topic while an agent it waited on runs, and until no agent is left.
//
// Layer: verb. World: the decided suites' (decided-world.cjs).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const { ok, output, refusedPristine, sectionOf, readManifest, readState, statePath, layout, closingPassRead, FROZEN_MS, FROZEN_AT } = require('./engine-harness.cjs');
const { createManifest } = require('./discovery-test-utils.cjs');
const { UNIT, SESSION, MADE, NOTE, SPACE, ledgerHelpers } = require('./ledger-world.cjs');
const { SOLO, NO_PAYLOAD, NOTE_MAP, writeIn, answeredIn, markAllButTheClosingPass, useDecidedWorld, decidedHelpers } = require('./decided-world.cjs');
const decisionPoint = require('../../skills/workflows-engine/scripts/domain/decision-point.cjs');
const { showingOf, drawnBlind } = require('../../skills/workflows-engine/scripts/domain/learned-gates.cjs');
const { idFrom } = require('../../skills/workflows-engine/scripts/domain/ledger-ids.cjs');
const { DAY, lines, history, showingAnswers } = require('./trust-world.cjs');

const HOUR = 60 * 60 * 1000;

const dir = useDecidedWorld();
const { close, payload, candidate, screen, staged, answer, run, reverse } = decidedHelpers(dir);
const { carriedOver } = ledgerHelpers(dir);
/** The candidates staged for the note window, each struck or standing. */
const stagedCandidates = () => JSON.parse(fs.readFileSync(statePath(dir(), '.cache', UNIT, 'discussion', 'note-window', 'decided.json'), 'utf8')).candidates;

describe('the decided screen (9.7.3, 9.S21)', () => {
  it('9.S21: shows what the person decided, Claude\'s calls by kind with those unlabelled said so, the lines, the candidates and the skip, then the decided gate; and with --calls lists each call under its kind, one handed over marked so, drawing the gate without the calls row', () => {
    closingPassRead(dir(), UNIT, 'note-window', SESSION);
    ok(dir(), ['checklist', 'skip', 'decided', UNIT, 'note-window', 'closing-pass', '--reason', 'its third re-read reworded one line, and nothing else moved'], { env: SESSION });
    ok(dir(), ['checklist', 'close', 'decided', UNIT, 'note-window'], { env: SESSION });
    const out = staged({
      lines: [{ text: 'First run shows the product before it asks for anything.', why: 'The tour-first call holds for every first run.', widens: NOTE_MAP.shape.answer }],
      candidates: [candidate('removing-fumi', 'First run asks for a login item, and no topic decides what removing Fumi takes back.')],
    });
    assert.strictEqual(sectionOf(out, 'DISPLAY: decided'), [
      'Note Window — decided',
      '',
      'WHAT YOU DECIDED (1)',
      '  └─ How does first run open?',
      '',
      'CLAUDE\'S CALLS (5)',
      '  2 behaviour · 1 words · 2 unlabelled',
      '',
      'FOR THE PRODUCT RECORD (1 line)',
      '  · First run shows the product before it asks for anything.',
      '',
      'NEW-TOPIC CANDIDATES (1)',
      '  └─ ○ Removing Fumi',
      '        First run asks for a login item, and no topic decides',
      '        what removing Fumi takes back.',
      '',
      '  ⚑ Skipped: the closing pass run, and its last re-read changing',
      '    nothing or another declined — its third re-read reworded one',
      '    line, and nothing else moved',
      '',
    ].join('\n'));
    assert.ok(!out.includes('YOUR VERDICT'), 'the person changed no call, so no verdict is asked (16.S34)');
    const gate = sectionOf(out, 'MENU: decided');
    assert.match(gate, /^Your yes marks Note Window decided, with the product-record line and the candidate\.$/m);
    assert.deepStrictEqual([...gate.matchAll(/^\*\*`?([a-z/]+|Comment)`?\*\*/gm)].map((m) => m[1]), ['y/yes', 'c/calls', 's/strike', 'Comment']);

    const listed = screen(['--calls']);
    assert.match(sectionOf(listed, 'DISPLAY: decided'), /CLAUDE'S CALLS \(5\)\n {2}2 behaviour · 1 words · 2 unlabelled\n {2}├─ ◇ What is the screen titled\? +\[words\]\n {2}│ {5}Welcome\.\n/);
    assert.match(listed, /◇ Which corner does a note open in\? +\[unlabelled · your call\]/, 'a call handed over is Claude\'s, marked handed over');
    assert.ok(!sectionOf(listed, 'MENU: decided').includes('c/calls'), 'the calls listed, the gate draws no calls row');
  });

  it('refuses while the checklist is open, writing nothing; once the item is skipped and the checklist closed it shows the skip (6.S12)', () => {
    const shown = ['render', 'decided', `${UNIT}.note-window`, '--file', payload(NO_PAYLOAD)];
    assert.match(refusedPristine(dir(), shown, { env: SESSION }).error, /^render decided: decided\.note-window is open — its items are worked, then it is closed: checklist close decided fumi note-window$/);
    closingPassRead(dir(), UNIT, 'note-window', SESSION);
    ok(dir(), ['checklist', 'skip', 'decided', UNIT, 'note-window', 'closing-pass', '--reason', 'one reader ran'], { env: SESSION });
    ok(dir(), ['checklist', 'close', 'decided', UNIT, 'note-window'], { env: SESSION });
    assert.match(output(dir(), shown, { env: SESSION }), /⚑ Skipped: the closing pass run, and its last re-read changing\n {4}nothing or another declined — one reader ran/);
  });

  it('asks a verdict of each call the person changed on the topic, one at a time, a skip moving on, then the gate (16.S33)', () => {
    close();
    const homing = answeredIn(dir(), SPACE, 'Does a space remember its notes?', { ...MADE, text: 'Yes.' });
    const elsewhere = writeIn(dir(), 'replace', SPACE, ['--replaces', homing.answer, '--reason', 'changed-mind'], { by: 'person', drops: ['the old answer'], text: 'No.', why: 'The person wants it so.' });
    const sync = reverse(NOTE_MAP.sync.answer, 'Off until you turn it on.');
    const price = reverse(NOTE_MAP.price.answer, 'A price line at the end.');
    const first = staged(NO_PAYLOAD);
    assert.match(sectionOf(first, 'DISPLAY: decided'), /YOUR VERDICT \(1 of 2 calls you changed\)\n {2}└─ Is sync on at first run\?\n {8}My answer: On, once a folder is picked\.\n {8}Yours: Off until you turn it on\.\n$/);
    assert.ok(!first.includes('MENU: decided'), 'the gate waits on the verdicts');
    const rows = [...sectionOf(first, 'MENU: verdict').matchAll(/^\*\*`([a-z]\/[a-z]+)`\*\*/gm)].map((m) => m[1]);
    assert.deepStrictEqual(rows, ['n/nothing', 'f/fix', 'l/loss', 's/skip']);
    const given = run(answer('verdict', 'n'));
    assert.deepStrictEqual(given, { ok: true, entry: sync, verdict: 'nothing', point: 'decided' });
    assert.match(screen(), /YOUR VERDICT \(2 of 2 calls you changed\)\n {2}└─ Is pricing mentioned\?/);
    assert.strictEqual(run(answer('verdict', 's')).entry, price);
    const last = screen();
    assert.ok(!last.includes('YOUR VERDICT'), 'a skip was asked: it waits in the verdict queue, never asked here again');
    assert.match(last, /MENU: decided/);
    assert.deepStrictEqual(ok(dir(), ['verdict', 'queue']).departures.map((/** @type {{id: string}} */ d) => d.id), [elsewhere, price], 'the skipped verdict waits in the queue (16.10.6), and the departure on another topic, never asked here');
  });

  it('verdicts drawn once: after a verdict, `--alone` draws the next verdict with none of the screen, then the gate alone', () => {
    close();
    reverse(NOTE_MAP.sync.answer, 'Off until you turn it on.');
    const price = reverse(NOTE_MAP.price.answer, 'A price line at the end.');
    staged(NO_PAYLOAD);
    run(answer('verdict', 'n'));

    const next = screen(['--alone']);
    run(answer('verdict', 'n'));
    const gate = screen(['--alone']);

    assert.match(sectionOf(next, 'DISPLAY: decided'), /^YOUR VERDICT \(2 of 2 calls you changed\)\n {2}└─ Is pricing mentioned\?/);
    assert.ok(next.includes('MENU: verdict'), `the verdict on ${price} is asked`);
    assert.deepStrictEqual([gate.includes('=== DISPLAY'), gate.includes('MENU: decided')], [false, true]);
  });

  it('refuses a payload that names no decision on the map, a withdrawal of no line of the product record, a candidate the map cannot take, an epic\'s with no brief in the cache (8.S59) and a one-topic unit\'s with no horizon, and one of another shape, staging nothing', () => {
    close();
    close(SOLO, SOLO);
    const finding = writeIn(dir(), 'find', NOTE, [], { ...MADE, text: 'Fumi asks for Accessibility.', how: 'read the code', known: 'read' });
    const homing = answeredIn(dir(), SPACE, 'Does a space remember its notes?', { ...MADE, text: 'Yes.' });
    const every = writeIn(dir(), 'ask', SPACE, [], { ...MADE, text: 'Does every space remember its notes?' });
    writeIn(dir(), 'decide', SPACE, ['--answers', every, '--relies-on', homing.answer], { ...MADE, text: 'Every space does.', why: 'For the product.', product_wide: true });
    const [elsewhere] = ok(dir(), ['ledger', 'product']).decisions;
    const cases = [
      [{ lines: [{ text: 'A rule.', why: 'Why.', widens: finding }], candidates: [] }, `line 1 widens ${finding}: ${finding} is no decision`],
      [{ lines: [{ text: 'A rule.', why: 'Why.', widens: NOTE_MAP.shape.question }], candidates: [] }, `line 1 widens ${NOTE_MAP.shape.question}: ${NOTE_MAP.shape.question} is no decision`],
      [{ lines: [{ text: 'A rule.', why: 'Why.', widens: NOTE_MAP.shape.answer }, { text: 'Another.', why: 'Why.', widens: NOTE_MAP.shape.answer }], candidates: [] }, `line 2 widens ${NOTE_MAP.shape.answer}, as line 1 does — a decision takes one line`],
      [{ lines: [], candidates: [candidate('space-homing', 'R.')] }, 'the candidates: "space-homing" is already on the map — nothing was added; edit it, or pick a different name'],
      [{ lines: [], candidates: [candidate('dock-badge', 'R.')] }, 'the candidates: "dock-badge" was previously dismissed from this map — nothing was added; the person re-adds it on the map'],
      [{ lines: [], candidates: [candidate('dock.badge', 'R.')] }, 'the candidates: "dock.badge" is not a topic name — a lowercase slug of letters, digits and hyphens, since it names the topic\'s folder'],
      [{ lines: [], candidates: [candidate('a', 'R.'), candidate('a', 'S.')] }, 'the candidates: "a" appears more than once in the batch'],
      [{ lines: [], candidates: [{ name: 'removing-fumi', reason: 'R.' }] }, 'candidate 1 has no brief — a candidate lands as a topic with its brief, "brief" naming its draft under .agentic-workflows/.cache/'],
      [{ lines: [], candidates: [{ name: 'removing-fumi', reason: 'R.', brief: 'notes/brief.md' }] }, `the candidates: entry 1 ("removing-fumi") — "brief" must point inside ${statePath(dir(), '.cache')}/ — got "notes/brief.md"`],
      [{ lines: [], candidates: [{ ...candidate('removing-fumi', 'R.'), horizon: 'next' }] }, 'candidate 1 must be {name, reason, brief, from_roadmap?}'],
      [{ lines: [], withdraws: [{ line: NOTE_MAP.shape.answer, why: 'Why.' }], candidates: [] }, `withdrawal 1 withdraws ${NOTE_MAP.shape.answer}: ${NOTE_MAP.shape.answer} is no line of the product record`],
      [{ lines: [], withdraws: [{ line: elsewhere.id, why: 'Why.' }], candidates: [] }, `withdrawal 1 withdraws ${elsewhere.id}: it widens no decision of note-window standing`],
      [{ lines: [], withdraws: [{ line: NOTE_MAP.shape.answer }], candidates: [] }, 'withdrawal 1 must be {line, why}'],
      [{ lines: [] }, 'the payload must be {lines, candidates, withdraws?}'],
    ];
    for (const [given, refusal] of cases) {
      const res = refusedPristine(dir(), ['render', 'decided', `${UNIT}.note-window`, '--file', payload(/** @type {Record<string, unknown>} */ (given))], { env: SESSION });
      assert.strictEqual(res.error, `render decided: ${refusal}`);
    }
    const manifest = readManifest(dir(), SOLO);
    createManifest(dir(), SOLO, { ...manifest, phases: { ...manifest.phases, discovery: { dismissed: ['tally-widget'] } } });
    ok(dir(), ['roadmap', 'add', 'streak-freeze', '--horizon', 'later', '--summary', 'Freeze a streak.'], { env: SESSION });
    const solo = (/** @type {unknown[]} */ candidates) => refusedPristine(dir(), ['decided', 'stage', SOLO, SOLO, '--file', payload({ lines: [], candidates })], { env: SESSION }).error;
    const parked = (/** @type {string} */ name) => solo([{ name, reason: 'R.', horizon: 'next' }]);
    assert.deepStrictEqual([solo([candidate('streaks', 'R.')]), solo([{ name: 'streaks', reason: 'R.', horizon: ' ' }]), parked('tally-widget'), parked('streak-freeze')], [
      'decided stage: candidate 1 has no horizon — the horizon is the person\'s — where they named none, render horizon-pick --park <name> asks them',
      'decided stage: candidate 1\'s horizon is a non-empty string',
      'decided stage: the candidates: "tally-widget" was struck before — nothing was added; the person can roadmap it themselves',
      'decided stage: the candidates: "streak-freeze" is already on the roadmap — edit it, or pick a different name',
    ], 'a feature\'s candidate, staged as its topic closes into its spec, parks with the horizon the person named, never a brief, and never under a name the person struck or the roadmap holds (8.10.2, 8.10.11, 18.8.2)');
    assert.ok(!fs.existsSync(statePath(dir(), '.cache', UNIT, 'discussion', 'note-window', 'decided.json')));
  });

  it('shows the rows carried over apart, a block of their own, never among what the person decided or Claude\'s calls; and where nothing was the person\'s, says what every question was', () => {
    carriedOver(SPACE, writeIn(dir(), 'ask', SPACE, [], { ...MADE, text: 'Does a space keep its own notes?' }), 'Each its own.');
    answeredIn(dir(), SPACE, 'Is a space named?', { ...MADE, text: 'By its folder.' });
    writeIn(dir(), 'move', SPACE, ['--question', writeIn(dir(), 'ask', SPACE, [], { ...MADE, text: 'Where does a note open?' }), '--to', 'note-window'], MADE);
    markAllButTheClosingPass(dir(), UNIT, 'space-homing');
    close(UNIT, 'space-homing');
    assert.match(sectionOf(staged(NO_PAYLOAD, `${UNIT}.space-homing`), 'DISPLAY: decided'),
      /\nWHAT YOU DECIDED \(0\)\n {2}Nothing of yours — every question was a call of mine, carried over or moved on\n\nCARRIED OVER \(1\)\n {2}└─ Does a space keep its own notes\?\n\nCLAUDE'S CALLS \(1\)\n/);

    createManifest(dir(), 'bare', { work_type: 'epic', phases: { discussion: { items: { bare: { status: 'in-progress' } } } } });
    markAllButTheClosingPass(dir(), 'bare', 'bare');
    close('bare', 'bare');
    assert.match(staged(NO_PAYLOAD, 'bare.bare'), /\nWHAT YOU DECIDED \(0\)\n {2}Nothing of yours — no question was asked\n/);
  });
});

describe('striking a candidate (P8)', () => {
  it('strikes a lone candidate from the gate, in the staged payload alone', () => {
    close();
    staged({ lines: [], candidates: [candidate('removing-fumi', 'R.')] });
    const struck = run(answer('decided', 's'));
    assert.deepStrictEqual(struck, { ok: true, unit: UNIT, topic: 'note-window', struck: 'removing-fumi', next: { kind: 'engine', argv: ['render', 'decided', `${UNIT}.note-window`] } });
    const again = run(struck.next);
    assert.match(again, /└─ ⊘ Removing Fumi +\[struck\]/);
    assert.match(sectionOf(again, 'MENU: decided'), /^Your yes marks Note Window decided\.$/m);
    assert.ok(!sectionOf(again, 'MENU: decided').includes('s/strike'));
    assert.deepStrictEqual(stagedCandidates().map((/** @type {{name: string, struck: boolean}} */ c) => [c.name, c.struck]), [['removing-fumi', true]]);
    assert.ok(!('removing-fumi' in readManifest(dir(), UNIT).phases.discovery.items), 'a strike reaches no map');
  });

  it('picks the candidate by its number where more than one stands', () => {
    close();
    staged({ lines: [], candidates: [candidate('removing-fumi', 'R.'), candidate('dock-icon', 'S.'), candidate('menu-extra', 'T.')] });
    const pick = run(answer('decided', 's'));
    assert.deepStrictEqual([...sectionOf(pick, 'MENU: decided strike').matchAll(/^\*\*`([a-z0-9/]+)`\*\* +→ (.*)$/gm)].map((m) => [m[1], m[2]]),
      [['1', 'Removing Fumi'], ['2', 'Dock Icon'], ['3', 'Menu Extra'], ['b/back', 'Back to the decided screen — nothing struck']]);
    assert.match(run(run(answer('decided strike', '2')).next), /├─ ⊘ Dock Icon +\[struck\]/);
    assert.deepStrictEqual(stagedCandidates().map((/** @type {{struck: boolean}} */ c) => c.struck), [false, true, false]);
  });

  it('keeps the strike of every candidate a restage still names', () => {
    close();
    const candidates = [candidate('removing-fumi', 'R.'), candidate('dock-icon', 'S.')];
    staged({ lines: [], candidates });
    ok(dir(), ['decided', 'strike', UNIT, 'note-window', '1'], { env: SESSION });
    const again = staged({ lines: [{ text: 'Sync is on.', why: 'Why.', widens: NOTE_MAP.sync.answer }], candidates: [...candidates].reverse() });
    assert.match(again, /└─ ⊘ Removing Fumi +\[struck\]/);
    assert.deepStrictEqual(stagedCandidates(), [{ ...candidates[1], struck: false }, { ...candidates[0], struck: true }]);
  });

  it('undoes a strike, the candidate standing again on the screen; refuses a candidate the payload lacks, one struck already, and one not struck', () => {
    close();
    staged({ lines: [], candidates: [candidate('removing-fumi', 'R.')] });
    ok(dir(), ['decided', 'strike', UNIT, 'note-window', '1'], { env: SESSION });
    assert.strictEqual(refusedPristine(dir(), ['decided', 'strike', UNIT, 'note-window', '1'], { env: SESSION }).error, 'decided strike: "removing-fumi" is struck already');
    assert.strictEqual(refusedPristine(dir(), ['decided', 'strike', UNIT, 'note-window', '2'], { env: SESSION }).error, 'decided strike: there is no candidate 2 — the candidates are 1 to 1');
    const kept = ok(dir(), ['decided', 'unstrike', UNIT, 'note-window', '1'], { env: SESSION });
    assert.deepStrictEqual(kept, { ok: true, unit: UNIT, topic: 'note-window', unstruck: 'removing-fumi', next: { kind: 'engine', argv: ['render', 'decided', `${UNIT}.note-window`] } });
    const again = run(kept.next);
    assert.match(again, /└─ ○ Removing Fumi\n/);
    assert.match(sectionOf(again, 'MENU: decided'), /^Your yes marks Note Window decided, with the candidate\.$/m);
    assert.strictEqual(refusedPristine(dir(), ['decided', 'unstrike', UNIT, 'note-window', '1'], { env: SESSION }).error, 'decided unstrike: "removing-fumi" is not struck');
  });
});

describe('the wait for agents (9.7.8, 9.S63)', () => {
  const wait = () => output(dir(), ['render', 'wait-agents', `${UNIT}.note-window`], { env: SESSION });
  const RUNNING = { ...SESSION, CLAUDE_PID: String(process.pid) };

  it('shows only while one of the topic\'s agents is running, each by its kind — the closing pass\'s reader never among them, the close waiting for it itself — and is empty once its report lands', () => {
    assert.strictEqual(wait(), '', 'nothing runs');
    const pass = ok(dir(), ['agent', 'dispatch', UNIT, 'discussion', 'note-window', '--kind', 'closing-pass'], { env: RUNNING }).id;
    assert.strictEqual(wait(), '', 'the closing pass\'s reader alone runs');
    ok(dir(), ['agent', 'incorporate', UNIT, 'discussion', 'note-window', pass], { env: RUNNING });
    const dive = ok(dir(), ['agent', 'dispatch', UNIT, 'discussion', 'note-window', '--kind', 'deep-dive'], { env: RUNNING }).id;
    ok(dir(), ['agent', 'dispatch', UNIT, 'discussion', 'note-window', '--kind', 'review'], { env: RUNNING });
    assert.strictEqual(sectionOf(wait(), 'MENU: wait for agents'), [
      '· · · · · · · · · · · ·',
      'Still running on Note Window: 1 deep dive, 1 review.',
      '',
      '**`◆ Wait for them?`**',
      '',
      '**`w/wait`** → Wait — take in what they find first',
      '**`g/go`**   → Go on — their reports wait for the next opening',
      '',
    ].join('\n'));
    assert.deepStrictEqual(answer('wait for agents', 'w'), { kind: 'engine', argv: ['render', 'wait-agents', `${UNIT}.note-window`] }, 'the wait draws the gate again once the reports land');
    wait();
    assert.deepStrictEqual(answer('wait for agents', 'g'), { kind: 'continue' }, 'the go goes on to the close');
    fs.writeFileSync(statePath(dir(), '.cache', UNIT, 'discussion', 'note-window', `${dive}.md`), 'Found.\n');
    assert.match(wait(), /Still running on Note Window: 1 review\./);
  });

  it('refuses a topic the unit lacks', () => {
    assert.strictEqual(refusedPristine(dir(), ['render', 'wait-agents', `${UNIT}.ghost`]).error, 'render wait-agents: fumi has no topic "ghost"');
  });

  it('holds its showing at the topic while an agent it waited on runs, its wait leaving it open: drawn again once one of two lands, it shows on its hold; once none of them runs — the next batch dispatched before it is drawn again — it is a showing of its own, its answer an event of its own; and once no agent is left it lets its hold go (N1, N2)', () => {
    const place = { unit: UNIT, phase: 'discussion', topic: 'note-window' };
    const cache = (/** @type {string[]} */ ...names) => statePath(dir(), '.cache', UNIT, 'discussion', 'note-window', ...names);
    const held = () => (fs.existsSync(cache('.showings', 'wait-for-agents.json')) ? JSON.parse(fs.readFileSync(cache('.showings', 'wait-for-agents.json'), 'utf8')).showing : null);
    const dispatched = (/** @type {string} */ kind) => ok(dir(), ['agent', 'dispatch', UNIT, 'discussion', 'note-window', '--kind', kind], { env: RUNNING }).id;
    const lands = (/** @type {string} */ id) => fs.writeFileSync(cache(`${id}.md`), 'Found.\n');

    const [dive, review] = [dispatched('deep-dive'), dispatched('review')];
    wait();
    answer('wait for agents', 'w');
    lands(dive);
    wait();
    const kept = held();
    lands(review);
    const next = dispatched('deep-dive');
    wait();
    const afresh = held();
    answer('wait for agents', 'w');
    lands(next);
    const none = wait();

    assert.deepStrictEqual([kept, afresh, none, held()], [showingOf(place, null, [dive, review]), showingOf(place, null, [next]), '', null]);
    assert.deepStrictEqual(showingAnswers(/** @type {string} */ (process.env.AGENTIC_WORKFLOWS_CONFIG_DIR), 'wait for agents'), [['w', 'w'], [0, 1]]);
  });

  it('3.2.7, 16.21.3: a showing is one occurrence of the wait at the topic — drawn at a pause and drawn again within that entry, it is one step; drawn at the close once the topic is entered again, the same agent running, it is a showing of its own, its step under an id of its own and its blind draw its own', (t) => {
    const config = /** @type {string} */ (process.env.AGENTIC_WORKFLOWS_CONFIG_DIR);
    const { project_id: project } = JSON.parse(readState(dir(), layout.projectManifest));
    const went = history({ project, start: Date.now() - DAY });
    for (let i = 0; i < 13; i += 1) went.gate('wait for agents', { picked: 'g' });
    fs.writeFileSync(path.join(config, 'trust.jsonl'), lines(...went.events));
    const { id } = ok(dir(), ['agent', 'dispatch', UNIT, 'discussion', 'note-window', '--kind', 'review'], { env: RUNNING });
    /** The topic entered, the clock at `ms`: when it was entered, as recorded. @param {number} ms */
    const entered = (ms) => {
      t.mock.timers.enable({ apis: ['Date'], now: ms });
      try {
        ok(dir(), ['enter', 'discussion', UNIT, 'note-window'], { env: SESSION });
      } finally {
        t.mock.timers.reset();
      }
      return JSON.parse(fs.readFileSync(statePath(dir(), '.cache', UNIT, 'discussion', 'note-window', 'entered.json'), 'utf8')).at;
    };
    const place = { unit: UNIT, phase: 'discussion', topic: 'note-window' };
    const showing = (/** @type {string} */ at) => showingOf(place, at, [id]);

    const paused = entered(FROZEN_MS);
    const [pause, again] = [wait(), wait()];
    const reopened = entered(FROZEN_MS + HOUR);
    const closing = wait();
    const steps = fs.readFileSync(path.join(config, 'trust.jsonl'), 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)).filter(({ type }) => type === 'step');

    assert.deepStrictEqual([paused, reopened], [FROZEN_AT, new Date(FROZEN_MS + HOUR).toISOString()]);
    assert.deepStrictEqual([pause, again, closing].map((out) => /^automatic step: wait for agents$/m.test(out)), [true, true, true]);
    assert.deepStrictEqual([...new Map(steps.map((step) => [step.id, step.showing]))], [paused, reopened].map((at) => [idFrom('step', project, 'wait for agents', showing(at)), showing(at)]));
    assert.deepStrictEqual([paused, reopened].map((at) => drawnBlind('wait for agents', showing(at))), [false, false]);
  });

  it('9.S47, 3.S11: is a learned gate, stepped by the decision point at the topic\'s discussion, each showing told by the agents it waits on — run as a step on its go, its report stands in its menu\'s place and its DATA carries the go\'s next — and none is asked while nothing runs', (t) => {
    const asked = t.mock.method(decisionPoint, 'gateStep', () => ({ step: 'automatic', gate: 'wait for agents', row: 'g', showing: '47e5a17f3cac2787' }));
    wait();
    const { id } = ok(dir(), ['agent', 'dispatch', UNIT, 'discussion', 'note-window', '--kind', 'review'], { env: RUNNING });
    const out = wait();

    assert.deepStrictEqual(asked.mock.calls.map(({ arguments: [name, { place, key }] }) => [name, place, key]), [['wait for agents', { unit: UNIT, phase: 'discussion', topic: 'note-window' }, [id]]]);
    assert.strictEqual(out.slice(out.indexOf('\n') + 1), [
      'automatic step: wait for agents',
      'ran: g',
      'next: {"kind":"continue"}',
      '=== DISPLAY: automatic step (emit verbatim as a text code block (```text fence) — an automatic step: do not stop; carry on along the row it ran, as its DATA names it) ===',
      'Going on without the running agents [auto]. Their reports wait for the next opening.',
      '',
    ].join('\n'));
  });
});

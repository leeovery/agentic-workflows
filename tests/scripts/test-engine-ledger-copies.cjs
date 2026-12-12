'use strict';

// ---------------------------------------------------------------------------
// The ledger's rendered copies (workflows-engine/scripts/domain/ledger-copies.cjs
// and domain/projections/ledger-copy.cjs) and their indexing: after a ledger
// write the copies in the gitignored `.knowledge/` are rendered against the
// ledger — each record holding a current entry, a topic's or a unit's own
// level's, and the findings at the product's place, its current answers
// only — and
// indexed. Each entry says who made it — a decision who decided it — a
// finding how and when it is known, and every entry what it cites and the
// files linked from it, never a file's words. A replaced answer leaves the
// copy and the search at once; a record relying on it renders again. A place
// set aside is test-engine-ledger-copies-set-aside.cjs's, the product
// record's file and what the knowledge base reaches
// test-engine-ledger-copies-reach.cjs's.
//
// Layer: verb. World: a project with its state worktree from the fixture
// library, its knowledge set up keyword-only; the unit's manifest written
// there.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const SCRIPTS = path.join(__dirname, '../../skills/workflows-engine/scripts');
// The seams go in before the engine loads, so the copies' render binds them.
const { seams, clearSeams } = require('./ledger-copies-seams.cjs');
const { UNIT, SESSION_ID, MADE, NOTE, SPACE, NOTE_COPY, SPACE_COPY, MINT_COPY, copiesHelpers, ledgerHelpers, useCopiesWorld } = require('./ledger-world.cjs');
const { ok, callAsync, indexedFiles, statePath, stateGit, layout } = require('./engine-harness.cjs');
const { createManifest } = require('./discovery-test-utils.cjs');
const store = require(path.join(SCRIPTS, 'kernel/knowledge/store.cjs'));
const { knowledgeFiles } = require(path.join(SCRIPTS, 'kernel/knowledge/files.cjs'));
const { LEDGER } = require(path.join(SCRIPTS, 'domain/ledger-events.cjs'));
const { appendEntry } = require(path.join(SCRIPTS, 'domain/ledger.cjs'));

const dir = useCopiesWorld();
afterEach(clearSeams);

const { write, ask, decide, copy, indexedText, floatingPanel, writtenOn, change, byArea } = copiesHelpers(dir);
const { full, carriedOver, handedOver } = ledgerHelpers(dir);

/** The identities the store holds, `{unit}/{phase}/{topic}`, sorted. */
function identities() {
  const file = knowledgeFiles(statePath(dir())).store;
  return [...new Set(store.allChunks(store.loadStore(file)).map((c) => `${c.work_unit}/${c.phase}/${c.topic}`))].sort();
}

describe('a record\'s copy (5.8.12, 22.6.6, 22.6.7)', () => {
  it('is rendered and indexed once its topic\'s entries change: each question a heading with its answer, why and what it rules out, a finding and an open question beside them, outside every tracked file (4.S25, 22.S18)', () => {
    const { question, decision } = floatingPanel();
    const finding = write('find', NOTE, [], { ...MADE, text: 'Panels float above every Space.', how: 'a spike', known: 'spike' }).id;
    const open = ask(NOTE, 'Does a panel take focus?');

    assert.strictEqual(copy(NOTE_COPY), [
      '# fumi / note-window',
      '',
      '## Is a note a window?',
      '',
      `Asked by Claude. Entry ${question}.`,
      '',
      'A floating panel.',
      '',
      'Why: It follows the person.',
      '',
      'Rules out:',
      '- a document window',
      '- a sheet',
      '',
      `Decided by Claude. Entry ${decision}.`,
      '',
      '## Does a panel take focus?',
      '',
      `Asked by Claude. Entry ${open}.`,
      '',
      'Not decided yet.',
      '',
      '## Finding: Panels float above every Space.',
      '',
      'Panels float above every Space.',
      '',
      'How it is known: seen in a spike, a spike',
      '',
      `Found by Claude on ${writtenOn(finding)}. Entry ${finding}.`,
      '',
    ].join('\n'));
    assert.deepStrictEqual(indexedFiles(dir()), [NOTE_COPY]);
    assert.strictEqual(stateGit(dir(), ['status', '--porcelain', '--', '.knowledge', '.cache']), '');
    assert.strictEqual(stateGit(dir(), ['ls-tree', '-r', '--name-only', 'HEAD', '--', '.knowledge', '.cache']), '');
    assert.deepStrictEqual(fs.readdirSync(statePath(dir(), UNIT)), ['manifest.json'], 'a record file sits in the unit\'s tree');
  });

  it('says who decided each answer in its five forms, how a finding is known with the command run, its result and the day it was found, what an entry cites, the files linked from it with their status and their lift, and a question moved to the roadmap as later; a linked file\'s words reach neither the copy nor the store (9.2.2, 9.2.12, 9.2.14, 9.2.16, 9.5.4, 9.10.5, 9.10.16)', () => {
    const cites = [{ path: `${UNIT}/discussion/note-window.md`, section: 'Session 1' }];
    const window = ask(NOTE, 'Is a note a window?');
    const persons = decide(NOTE, window, 'A panel.', [], { by: 'person', cites });
    /** Claude's answer to a question of its own the person handed over as `given` says, as a raise's answer lands it: its short id. @param {string} text @param {string} answer @param {'your-call'|'dont-care'} given */
    const call = (text, answer, given) => handedOver(NOTE, { answers: ask(NOTE, text), text: answer, why: 'It follows the person.', given });
    const forms = [
      [decide(NOTE, ask(NOTE, 'Does a note float?'), 'It floats.'), 'Decided by Claude'],
      [call('Does a note snap?', 'It snaps.', 'your-call'), 'Decided by Claude, the person\'s "your call"'],
      [call('What radius are its corners?', 'Ten points.', 'dont-care'), 'Left to the builder, the person\'s "don\'t care"'],
      [carriedOver(NOTE, ask(NOTE, 'Does a note dim?'), 'It dims.'), 'Carried over, who decided it unrecorded'],
    ];
    const measured = write('find', NOTE, [], { ...MADE, text: 'A panel opens in 4 ms.', how: 'timed the open', known: 'measured', command: 'swift run bench open', result: 'median 4.1 ms', cites }).id;
    const frame = `${UNIT}/spikes/001-frame/Frame.swift`;
    fs.mkdirSync(path.dirname(statePath(dir(), frame)), { recursive: true });
    fs.writeFileSync(statePath(dir(), frame), 'Corduroy marmalade.\n');
    for (const gives of [{ status: 'canonical', into: null }, { status: null, into: 'Sources/Note/Frame.swift' }]) {
      appendEntry(statePath(dir()), { event: 'asset', unit: UNIT, topic: 'note-window', phase: 'discussion', session: SESSION_ID, entry: full(persons), path: frame, ...gives }, []);
    }
    stateGit(dir(), ['add', layout.ledger]);
    stateGit(dir(), ['commit', '-q', '-m', 'state: a file linked']);
    ok(dir(), ['roadmap', 'add', 'sync', '--horizon', 'v2', '--summary', 'Notes sync across Macs']);
    const syncing = ask(NOTE, 'Do notes sync across Macs?');
    write('move', NOTE, ['--question', syncing, '--to', 'roadmap:sync'], MADE);

    const text = /** @type {string} */ (copy(NOTE_COPY));

    for (const block of [
      ['## Is a note a window?', '', `Asked by Claude. Entry ${window}.`, '', 'A panel.', '', 'Why: It follows the person.', '', 'Cites:', '- fumi/discussion/note-window.md: Session 1', '', 'Assets:', `- ${frame}, canonical, lifted into Sources/Note/Frame.swift`, '', `Decided by the person. Entry ${persons}.`, ''],
      ...forms.map(([id, decided]) => [`${decided}. Entry ${id}.`, '']),
      ['## Do notes sync across Macs?', '', `Asked by Claude. Entry ${syncing}.`, '', 'Later: moved to the roadmap, roadmap:sync.', ''],
      ['## Finding: A panel opens in 4 ms.', '', 'A panel opens in 4 ms.', '', 'How it is known: measured, timed the open', '', 'Command: swift run bench open', 'Result: median 4.1 ms', '', 'Cites:', '- fumi/discussion/note-window.md: Session 1', '', `Found by Claude on ${writtenOn(measured)}. Entry ${measured}.`, ''],
    ]) {
      assert.ok(text.includes(block.join('\n')), `the copy does not hold:\n${block.join('\n')}\n--- it reads:\n${text}`);
    }
    assert.deepStrictEqual(indexedFiles(dir()), [NOTE_COPY]);
    assert.ok(!text.includes('Corduroy') && !indexedText().includes('Corduroy'), 'a linked file\'s words reached the copy or the store');
  });

  it('shows the answer that replaced one and drops the one replaced, from the copy and from a read by area, the ledger never indexed (5.S22, 22.S16, 5.S29)', async () => {
    const { decision } = floatingPanel();
    assert.match(await byArea('floating'), /\[record \| fumi\/note-window /);

    const framed = change(NOTE, decision, { text: 'A framed panel.', why: 'Frames read as furniture.', rules_out: [] }).id;

    const text = /** @type {string} */ (copy(NOTE_COPY));
    assert.match(text, /^## Is a note a window\?\n\nAsked by Claude\. Entry \w+\.\n\nA framed panel\.\n\nWhy: Frames read as furniture\.\n\nDecided by Claude\. Entry \w+\.$/m);
    assert.ok(text.includes(`Entry ${framed}.`));
    assert.doesNotMatch(text, /floating|document window/);
    assert.match(await byArea('floating'), /\[0 results\]/);
    assert.match(await byArea('framed'), /\[record \| fumi\/note-window /);
    assert.deepStrictEqual(indexedFiles(dir()), [NOTE_COPY]);
    assert.ok(fs.existsSync(statePath(dir(), LEDGER)));
  });

  it('renders again where a record relies on an answer that is replaced, the new answer shown from its own topic (5.8.4, 5.S20)', () => {
    const { decision } = floatingPanel();
    decide(SPACE, ask(SPACE, 'Does a note open on the active Space?'), 'Yes.', ['--relies-on', decision]);
    assert.match(/** @type {string} */ (copy(SPACE_COPY)), /^## From fumi \/ note-window: A floating panel\.$/m);

    change(NOTE, decision, { text: 'A framed panel.', why: 'Frames read as furniture.' });

    const relying = /** @type {string} */ (copy(SPACE_COPY));
    assert.match(relying, /^## From fumi \/ note-window: A framed panel\.\n\nA framed panel\.\n\nWhy: Frames read as furniture\.\n\nDecided by Claude, in fumi \/ note-window\. Entry \w+\.$/m);
    assert.doesNotMatch(relying, /floating/);
  });

  it('renders again once it lets the claim go, where a write marked the copies as it did', () => {
    const files = knowledgeFiles(statePath(dir()));
    let renders = 0;
    seams.claimed = (release) => {
      renders += 1;
      if (renders > 1) return release;
      return () => {
        const [time, pid] = fs.readFileSync(files.copiesOutdated, 'utf8').split('.');
        fs.writeFileSync(files.copiesOutdated, `${(BigInt(time) + 1n).toString().padStart(time.length, '0')}.${pid}`);
        release();
      };
    };
    ask(NOTE, 'Is a note a window?');
    assert.strictEqual(renders, 2);
  });

  it('takes over the claim from a render whose process is gone', () => {
    const files = knowledgeFiles(statePath(dir()));
    fs.writeFileSync(files.copies, JSON.stringify({ pid: 2 ** 22 + 1, pid_start: 'long gone' }));
    floatingPanel();
    assert.match(/** @type {string} */ (copy(NOTE_COPY)), /^A floating panel\.$/m);
    assert.ok(!fs.existsSync(files.copies));
  });

  it('keeps each entry inside its own section, whatever its text holds: a line that would open a heading or a fence reads as text', () => {
    const question = ask(NOTE, 'Is a note a window?');
    decide(NOTE, question, 'A panel.\n## Not a heading\n```', [], { why: 'It floats.\r# Nor this', rules_out: ['a window\n  ### nor this', 'a sheet\r\n\f\u00a0~~~'] });
    write('find', NOTE, [], { ...MADE, text: 'Panels float.\n~~~', how: 'a spike\n\v## still the finding', known: 'spike' });

    const text = /** @type {string} */ (copy(NOTE_COPY));
    // Lines as the chunker breaks them, and its own matches for a heading and a fence.
    const opening = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter((line) => /^(#{1,6})\s+(.*)$/.test(line) || /^\s*(```+|~~~+)/.test(line));
    assert.deepStrictEqual(opening, ['# fumi / note-window', '## Is a note a window?', '## Finding: Panels float. ~~~']);
    assert.match(text, /^\\## Not a heading\n\\```$/m);
    assert.match(text, /^Why: It floats\.\n\\# Nor this$/m);
    assert.match(text, /^- a window\n {2}\\### nor this$/m);
    assert.match(text, /^- a sheet\n\f\u00a0\\~~~$/m);
    assert.match(text, /^\\~~~$/m);
    assert.match(text, /^\v\\## still the finding$/m);
  });

  it('heads a decision whose question is set aside with its own words, so no words of an entry that is not current reach a copy, the product record\'s file or a search (5.8.17)', async () => {
    const question = ask(NOTE, 'Is a note a zebrawindow?');
    decide(`${UNIT}.specification`, question, 'Notes float as panels.', [], { product_wide: true });

    ok(dir(), ['topic', 'cancel', UNIT, 'discovery', 'note-window']);

    const own = /** @type {string} */ (copy('.knowledge/records/fumi.md'));
    assert.match(own, /^## Notes float as panels\.\n\nNotes float as panels\.$/m);
    assert.doesNotMatch(own, /zebrawindow/);
    assert.doesNotMatch(/** @type {string} */ (copy('.knowledge/product.md')), /zebrawindow/);
    assert.match(/** @type {string} */ (copy('.knowledge/product.md')), /^## Notes float as panels\.$/m);
    assert.match(await callAsync(dir(), ['knowledge', 'query', 'zebrawindow']).then((r) => r.stdout), /\[0 results\]/);
  });

  it('removes a temporary file a render killed before its rename left behind, and a mark\'s once it is older than any live writer\'s', () => {
    floatingPanel();
    const left = [statePath(dir(), '.knowledge/records/fumi/.note-window.md.99999.tmp'), statePath(dir(), '.knowledge/.product.md.99999.tmp')];
    for (const file of left) fs.writeFileSync(file, 'half a copy');
    const marks = ['.copies-outdated', '.copies-rendered', '.copies-live.json'].map((name) => statePath(dir(), `.knowledge/.${name}.99999.tmp`));
    for (const file of marks) fs.writeFileSync(file, 'half a mark');
    const writing = statePath(dir(), '.knowledge/..copies-outdated.99998.tmp');
    fs.writeFileSync(writing, 'a writer\'s, being written');
    for (const file of marks) fs.utimesSync(file, new Date(Date.now() - 120000), new Date(Date.now() - 120000));
    left.push(...marks);

    ask(SPACE, 'Does a note open on the active Space?');

    assert.deepStrictEqual(left.filter((file) => fs.existsSync(file)), []);
    assert.ok(fs.existsSync(writing), 'a mark a live writer may be renaming was swept');
  });

  it('gives a unit\'s own level a record of its own, apart from a topic named as the unit is (5.2.3)', () => {
    createManifest(dir(), 'mint', { work_type: 'feature', phases: { discussion: { items: { mint: { status: 'in-progress' } } } } });
    ask('mint.discussion.mint', 'Does Mint float its notes?');
    ask('mint.specification', 'Does the spec cover a second display?');

    assert.match(/** @type {string} */ (copy('.knowledge/records/mint.md')), /^# mint, at the unit's level\n\n## Does the spec cover a second display\?\n\nAsked by Claude\. Entry \w+\.\n\nNot decided yet\.\n$/);
    assert.match(/** @type {string} */ (copy(MINT_COPY)), /^# mint \/ mint\n\n## Does Mint float its notes\?\n/);
    assert.deepStrictEqual(identities(), ['mint/record/.unit', 'mint/record/mint']);
  });

  it('copies and indexes the findings at the product\'s place, under the product, and a record resting on one shows it from the product (8.12.12, 22.6.2, 9.3.12)', () => {
    const finding = write('find', 'product.discovery', [], { ...MADE, text: 'Sessions are signed JWTs.', how: 'read Auth/Session.swift', known: 'read' }).id;
    decide(NOTE, ask(NOTE, 'How long does a session last?'), 'A week.', ['--relies-on', finding]);

    assert.strictEqual(copy('.knowledge/records/product.md'), [
      '# What was found of the product',
      '',
      '## Finding: Sessions are signed JWTs.',
      '',
      'Sessions are signed JWTs.',
      '',
      'How it is known: read, read Auth/Session.swift',
      '',
      `Found by Claude on ${writtenOn(finding)}. Entry ${finding}.`,
      '',
    ].join('\n'));
    assert.ok(copy(NOTE_COPY)?.endsWith([
      '## From the product: Sessions are signed JWTs.',
      '',
      'Sessions are signed JWTs.',
      '',
      'How it is known: read, read Auth/Session.swift',
      '',
      `Found by Claude on ${writtenOn(finding)}, in the product. Entry ${finding}.`,
      '',
    ].join('\n')), copy(NOTE_COPY) ?? 'no copy');
    assert.deepStrictEqual(identities(), ['fumi/record/note-window', 'product/record/.unit']);
  });

  it('heads a decision answering a question elsewhere with the question in the wording that stands, though the wording it names is set aside (5.3.13, 5.8.17)', () => {
    createManifest(dir(), 'mint', { work_type: 'feature', phases: { discussion: { items: { mint: { status: 'in-progress' } } } } });
    const question = ask(NOTE, 'Does a note open on the active Space?');
    const reworded = write('replace', 'mint.discussion.mint', ['--replaces', question, '--reason', 'changed-mind'], { ...MADE, drops: ['active'], text: 'Does a Mint note open on the active Space?' }).id;
    decide(`${UNIT}.specification`, reworded, 'It opens where the person is.');

    ok(dir(), ['workunit', 'cancel', 'mint']);

    assert.match(/** @type {string} */ (copy('.knowledge/records/fumi.md')), /^## Does a note open on the active Space\?\n\nIt opens where the person is\.$/m);
  });

  it('shows another unit\'s replacement of an answer in both places: the current answer where the answer stands, and in the record of the topic it was made on, from there (5.8.19)', () => {
    const { decision } = floatingPanel();
    createManifest(dir(), 'mint', { work_type: 'feature', phases: { discussion: { items: { mint: { status: 'in-progress' } } } } });

    const framed = change('mint.discussion.mint', decision, { text: 'A framed panel.', why: 'Mint frames its notes.' }).id;

    assert.match(/** @type {string} */ (copy(NOTE_COPY)), new RegExp(`^A framed panel\\.\\n\\nWhy: Mint frames its notes\\.\\n\\nDecided by Claude\\. Entry ${framed}\\.$`, 'm'));
    assert.strictEqual(copy(MINT_COPY), [
      '# mint / mint',
      '',
      '## From fumi / note-window: A framed panel.',
      '',
      'A framed panel.',
      '',
      'Why: Mint frames its notes.',
      '',
      `Decided by Claude, in fumi / note-window. Entry ${framed}.`,
      '',
    ].join('\n'));
    assert.deepStrictEqual(indexedFiles(dir()), [NOTE_COPY, MINT_COPY]);
  });
});

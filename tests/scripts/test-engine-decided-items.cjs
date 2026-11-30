'use strict';

// ---------------------------------------------------------------------------
// What the engine sees of a topic's decided checklist beyond its questions
// and its mail (ledger-engine/scripts/domain/checklist.cjs):
// - the closing pass, Claude's to mark, its mark refused for what the engine
//   sees (agent-state.cjs, `closingPasses`): done or skipped only once a
//   pass has reported on the topic; done while the topic has not moved since
//   the latest pass was dispatched, or where it moved and the person
//   declined another, the mark recording `declined`; a decline refused
//   where there is nothing to decline, and on any other item; and asked
//   again at the close, so a mark gone stale since is marked again, a
//   decline kept holding once a later pass changed nothing;
// - `record-kept`, the engine's, worked out at every call and naming each
//   fault with its way on (domain/record-kept.cjs): a file outside the
//   layout; the topic's folder, or a file its log links, left uncommitted —
//   but a log, the files a changed log links and the files an entry links,
//   which ride along with the next commit, and the unit's other files; a
//   file the topic's log links no entry links — but another unit's; a commit
//   made by hand on the state branch since the topic was entered, once an
//   engine commit carries the trailer, named as a warning by its check and
//   the close, and never holding it;
// - `compliance`, the read the engine cannot make, Claude's mark alone.
// Every refusal writes and commits nothing.
//
// Layer: verb. World: the ledger suites' unit, a question asked on its note
// window and answered, the decision's and its question's short ids kept,
// and another unit with an asset of its own, everything committed through
// the engine, built once and copied. A closing pass reports as its reader
// leaves one (engine-harness.cjs, `closingPassRead`); the topic is entered
// as `enter` stamps it (place-entry.cjs).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const {
  ok, refusedPristine, writeState, readManifest, statePath, stateGit, layout, commitOnState, fixtureFrom, cleanupFixture, closingPassRead, withEnv,
} = require('./engine-harness.cjs');
const { createManifest } = require('./discovery-test-utils.cjs');
const { UNIT, SESSION, MADE, NOTE, SPACE, PHASES, ledgerHelpers } = require('./ledger-world.cjs');

const TOPIC = 'note-window';
const OTHER = 'billing';
const OTHERS = layout.assets(OTHER, 'rates.md');

/** The world's entries, by name. */
const made = { where: '', opens: '' };

const world = fixtureFrom('decided-items-', (template) => {
  createManifest(template, UNIT, { work_type: 'epic', phases: PHASES });
  createManifest(template, OTHER, {});
  const { write } = ledgerHelpers(() => template);
  made.where = write('ask', NOTE, [], { ...MADE, text: 'Where does a new note open?' }).id;
  made.opens = write('decide', NOTE, ['--answers', made.where], { ...MADE, text: 'Under the cursor.', why: 'A note follows the person.' }).id;
  const manifests = [UNIT, OTHER].map((unit) => [layout.manifest(unit), fs.readFileSync(statePath(template, layout.manifest(unit)), 'utf8')]);
  commitOnState(statePath(template), { ...Object.fromEntries(manifests), [OTHERS]: '# Rates\n' }, 'the units');
}, { kept: made });

/** @type {string} */
let dir;

beforeEach(() => {
  dir = world();
});

afterEach(() => {
  cleanupFixture(dir);
});

const { write } = ledgerHelpers(() => dir);

/** An engine call in the conversation: its response. @param {string[]} argv */
const run = (argv) => ok(dir, argv, { env: SESSION });

/** The decided checklist's item `item` marked as `verb` gives, with `flags`. @param {string} item @param {string[]} [flags] @param {'done'|'skip'} [verb] */
const mark = (item, flags = [], verb = 'done') => run(['checklist', verb, 'decided', UNIT, TOPIC, item, ...flags]);

/** A mark refused, writing and committing nothing: its error. @param {string} item @param {string[]} [flags] @param {'done'|'skip'} [verb] */
const refused = (item, flags = [], verb = 'done') => refusedPristine(dir, ['checklist', verb, 'decided', UNIT, TOPIC, item, ...flags], { env: SESSION }).error;

/** The item's mark as the unit's manifest keeps it, but the time. @param {string} item */
function markOf(item) {
  const { at, ...kept } = readManifest(dir, UNIT).checklists.decided[TOPIC].items[item];
  assert.strictEqual(typeof at, 'string');
  return kept;
}

/** A question asked on `at` by Claude: its short id. @param {string} at @param {string} text */
const asked = (at, text) => write('ask', at, [], { ...MADE, text }).id;

/** A call of Claude's own on the topic: a question asked and answered by it, one move. @param {string} text */
const ownCall = (text) => write('decide', NOTE, ['--answers', asked(NOTE, text)], { ...MADE, text: 'Yes.', why: 'It reads well.' });

/** Claude's items but the closing pass marked done. */
function markTheRest() {
  for (const item of ['decisions-entered', 'conflicts-read', 'findings-rerun', 'compliance', 'product-lines-shown']) mark(item);
}

/** The engine's `record-kept` as `checklist show` answers it. */
const recordKept = () => run(['checklist', 'show', 'decided', UNIT, TOPIC]).items.find((/** @type {{key: string}} */ item) => item.key === 'record-kept');

/** The topic first entered at `first`, and last at `at`, as `enter` stamps it. @param {string} first @param {string} [at] */
const enteredAt = (first, at = first) => writeState(dir, layout.cache(UNIT, 'discussion', TOPIC, 'entered.json'), JSON.stringify({ at, first }));

/** The topic's entry stamp as kept. */
const entry = () => JSON.parse(fs.readFileSync(statePath(dir, layout.cache(UNIT, 'discussion', TOPIC, 'entered.json')), 'utf8'));

/** The warnings `checklist show` answers. */
const shownWarnings = () => run(['checklist', 'show', 'decided', UNIT, TOPIC]).warnings;

/** The topic's log, written. @param {string} text */
const logged = (text) => writeState(dir, layout.doc(UNIT, 'discussion', TOPIC), `# Note window\n\n${text}\n`);

const NO_PASS = 'no closing pass has reported on note-window, and the first is owed — dispatch the closing-pass reader, and mark it once its report is read';
const MOVED = 'note-window has moved since its latest closing pass was dispatched — offer the person another: mark it once a pass changes nothing, or with --declined where they decline one';

describe('the closing pass: offered again, never run unasked', () => {
  it('is refused, done, declined or skipped, until a pass has reported on the topic — one dispatched with no report counts for nothing — and skipped once one has', () => {
    run(['agent', 'dispatch', UNIT, 'discussion', TOPIC, '--kind', 'closing-pass']);

    assert.deepStrictEqual([refused('closing-pass'), refused('closing-pass', ['--declined']), refused('closing-pass', ['--reason', 'One reader ran.'], 'skip')], [
      `checklist done: closing-pass is not done: ${NO_PASS}`, `checklist done: closing-pass is not done: ${NO_PASS}`, `checklist skip: closing-pass is not skipped: ${NO_PASS}`,
    ]);
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass', ['--reason', 'One reader ran.'], 'skip');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'skipped', reason: 'One reader ran.' });
  });

  it('is done once a pass reported and the topic has not moved since it was dispatched: a finding, a question asked on another topic, and a question\'s state moving nothing; a decline there is refused, there being nothing to decline', () => {
    const snaps = asked(NOTE, 'Does a note snap to the grid?');
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    write('find', NOTE, [], { ...MADE, text: 'Most people work on one screen.', how: 'seen in a study', known: 'documented' });
    asked(SPACE, 'Does a note follow its space?');
    run(['ledger', 'state', NOTE, `${snaps}=converging`]);

    assert.strictEqual(refused('closing-pass', ['--declined']), 'checklist done: closing-pass is not done: note-window has not moved since its latest closing pass was dispatched, so there is no further pass to decline — mark it done without --declined');
    mark('closing-pass');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done' });
  });

  it('once the topic moved since the latest pass was dispatched, is refused, offering another; the person\'s decline marks it, the mark saying so; a further pass that changes nothing marks it plainly', () => {
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    asked(NOTE, 'Does a note snap to the grid?');

    assert.strictEqual(refused('closing-pass'), `checklist done: closing-pass is not done: ${MOVED}`);
    mark('closing-pass', ['--declined']);
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done', declined: true });

    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    assert.deepStrictEqual(markOf('closing-pass'), { state: 'done' });
  });

  it('a mark gone stale is caught at the close: the topic moved after it, the close is refused, naming why, until it is marked again', () => {
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    markTheRest();
    ownCall('Does a note keep its colour?');

    assert.strictEqual(refusedPristine(dir, ['checklist', 'close', 'decided', UNIT, TOPIC], { env: SESSION }).error,
      `checklist close: decided.note-window's closing-pass no longer holds as marked: ${MOVED} — it is marked again once it does`);
    mark('closing-pass', ['--declined']);
    assert.strictEqual(typeof run(['checklist', 'close', 'decided', UNIT, TOPIC]).closed, 'string');
  });

  it('a decline kept holds at the close once a pass run after it changed nothing, the topic standing still since', () => {
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    ownCall('Does a note snap to the grid?');
    mark('closing-pass', ['--declined']);
    markTheRest();
    closingPassRead(dir, UNIT, TOPIC, SESSION);

    assert.strictEqual(typeof run(['checklist', 'close', 'decided', UNIT, TOPIC]).closed, 'string');
  });

  it('a decline is the closing pass\'s alone: on any other item it is refused', () => {
    assert.strictEqual(refused('decisions-entered', ['--declined']), 'checklist done: decisions-entered takes no --declined — only a pass the person may decline does');
  });
});

describe('record-kept: the record as the doors keep it', () => {
  it('is done on the record as the doors left it, the topic\'s log uncommitted counting for nothing — the next commit takes it — and compliance is Claude\'s to mark', () => {
    logged('Where a note opens.');

    mark('compliance');

    assert.deepStrictEqual([recordKept().state, markOf('compliance')], ['done', { state: 'done' }]);
  });

  it('is open while the state holds a file outside the layout, the topic\'s record is left uncommitted, or a file its log links no entry links — each named with its way on — and holds the close', () => {
    writeState(dir, layout.assets(UNIT, 'sketch.md'), '# Sketch\n');
    logged('See [the sketch](../../assets/sketch.md).');
    run(['commit', UNIT, '-m', 'the sketch']);
    writeState(dir, 'notes.md', 'a stray\n');
    writeState(dir, layout.assets(UNIT, 'sketch.md'), '# Sketch, changed\n');
    writeState(dir, layout.brief(UNIT, TOPIC), '# Note window, rewritten by hand\n');

    assert.deepStrictEqual(recordKept(), {
      key: 'record-kept',
      text: 'the record kept as the doors keep it: no file outside the layout, nothing of the topic\'s left uncommitted, every file its log links linked from an entry',
      by: 'engine',
      state: 'open',
      way: [
        'the state holds notes.md, outside Ledger\'s layout — remove it, or move it into the layout',
        `${layout.brief(UNIT, TOPIC)} left uncommitted — commit it: engine commit ${UNIT} --state -m "<message>"`,
        `${TOPIC}'s log links ${layout.assets(UNIT, 'sketch.md')}, which no entry links — link it from the entry it informs: asset add ${UNIT} <path> --entry <id> --status <canonical|reference>`,
      ].join('; '),
    });
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    markTheRest();
    assert.strictEqual(refusedPristine(dir, ['checklist', 'close', 'decided', UNIT, TOPIC], { env: SESSION }).error, 'checklist close: decided.note-window has items open: record-kept');
  });

  it('names each uncommitted file of the topic\'s with the door that commits it and nothing of the unit\'s beyond: following the way on leaves an asset and a spike nothing links, and a peer topic\'s mail, as they were', () => {
    const mail = `${UNIT}/topics/${TOPIC}/mail/001-hello.md`;
    const report = `${UNIT}/topics/${TOPIC}/experiments/E1-timing/report.md`;
    const peer = `${UNIT}/topics/space-homing/mail/001-hi.md`;
    for (const file of [mail, report, peer, layout.assets(UNIT, 'loose.md'), layout.spike(UNIT, '007-dock', 'dock.md')]) writeState(dir, file, '# A file\n');

    assert.strictEqual(recordKept().way, [
      `${report} left uncommitted — commit it: engine commit ${UNIT} --topic experiment/${TOPIC} -m "<message>"`,
      `${mail} left uncommitted — commit it: engine commit ${UNIT} --topic discussion/${TOPIC} -m "<message>"`,
    ].join('; '));
    run(['commit', UNIT, '--topic', `discussion/${TOPIC}`, '-m', 'the mail']);
    run(['commit', UNIT, '--topic', `experiment/${TOPIC}`, '-m', 'the experiment']);
    assert.strictEqual(recordKept().state, 'done');
    assert.deepStrictEqual(stateGit(dir, ['status', '--porcelain', '--untracked-files=all']).trim().split('\n').map((line) => line.slice(3)).sort(),
      [layout.assets(UNIT, 'loose.md'), peer, layout.spike(UNIT, '007-dock', 'dock.md')].sort());
  });

  it('a changed log linking an uncommitted spike, which rides along with the next commit, finds only that no entry links it; linked from the entry it informs, and edited since, it rides along with the entry\'s next commit, and nothing is found', () => {
    const spike = layout.spike(UNIT, '001-frames', 'board.html');
    writeState(dir, spike, '<p>frames</p>\n');
    logged(`See [the board](../../spikes/001-frames/board.html).`);

    assert.strictEqual(recordKept().way, `${TOPIC}'s log links ${spike}, which no entry links — link it from the entry it informs: asset add ${UNIT} <path> --entry <id> --status <canonical|reference>`);
    run(['asset', 'add', UNIT, spike, '--entry', made.opens, '--status', 'reference']);
    writeState(dir, spike, '<p>frames, edited</p>\n');
    assert.strictEqual(recordKept().state, 'done');
  });

  it('counts a link from an entry replaced since: the log linking a file the replaced decision linked finds nothing', () => {
    writeState(dir, layout.assets(UNIT, 'sketch.md'), '# Sketch\n');
    run(['asset', 'add', UNIT, layout.assets(UNIT, 'sketch.md'), '--entry', made.opens, '--status', 'reference']);
    logged('See [the sketch](../../assets/sketch.md).');
    write('replace', NOTE, ['--replaces', made.opens, '--reason', 'changed-mind'], { by: 'person', who_moved_whom: 'person-moved-claude', drops: ['Under the cursor.'], text: 'At the pointer.', why: 'The person wants it so.' });

    assert.strictEqual(recordKept().state, 'done');
  });

  it('finds nothing of what is not the topic\'s: an asset nothing links, kept off the branch on purpose; a peer topic\'s log linking a spike no entry links; and the topic\'s log linking another unit\'s file, which no entry here can link', () => {
    writeState(dir, layout.assets(UNIT, 'loose.md'), '# Loose\n');
    writeState(dir, layout.spike(UNIT, '002-dock', 'dock.md'), '# Dock\n');
    writeState(dir, layout.doc(UNIT, 'discussion', 'space-homing'), '# Space homing\n\nSee [the dock](../../spikes/002-dock/dock.md).\n');
    logged(`See [the rates](${OTHERS}).`);

    assert.strictEqual(recordKept().state, 'done');
  });

  it('a commit made by hand since the topic was first entered warns, naming each, where the check and the close report what they found — never holding the item or the close', () => {
    ownCall('Does a note keep its colour?');
    enteredAt(stateGit(dir, ['log', '-1', '--format=%cI']).trim());
    stateGit(dir, ['commit', '--allow-empty', '-q', '-m', 'by hand']);
    stateGit(dir, ['commit', '--allow-empty', '-q', '-m', 'by hand again']);
    const [second, first] = stateGit(dir, ['log', '-2', '--format=%h']).trim().split('\n');
    const warning = `${first} "by hand", ${second} "by hand again" committed on the state branch by hand since ${TOPIC} was entered, not through a door — tell the person, and check in compliance that what each changed went through the door that writes it`;

    const shown = run(['checklist', 'show', 'decided', UNIT, TOPIC]);
    assert.deepStrictEqual([shown.items.find((/** @type {{key: string}} */ item) => item.key === 'record-kept').state, shown.warnings], ['done', [warning]]);
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    markTheRest();
    assert.deepStrictEqual(run(['checklist', 'close', 'decided', UNIT, TOPIC]).warnings, [warning]);
  });

  it('the window opens at the topic\'s first entry, kept as each entry stamps the last: a hand commit made before a second session enters still warns', () => {
    run(['enter', 'discussion', UNIT, TOPIC]);
    const firstEntry = entry();
    ownCall('Does a note keep its colour?');
    stateGit(dir, ['commit', '--allow-empty', '-q', '-m', 'by hand']);
    run(['enter', 'discussion', UNIT, TOPIC, '--take']);

    assert.deepStrictEqual([entry().first, entry().at > firstEntry.at], [firstEntry.at, true]);
    enteredAt(firstEntry.at, new Date(Date.now() + 60_000).toISOString());
    assert.match(shownWarnings()[0], /^[0-9a-f]+ "by hand" committed on the state branch by hand since note-window was entered/);
  });

  it('the window opens at the topic\'s last close where that is later than its first entry: a hand commit the close already reported is not named again', () => {
    enteredAt('2000-01-01T00:00:00.000Z');
    withEnv({ GIT_COMMITTER_DATE: '2020-01-01T00:00:00Z' }, () => stateGit(dir, ['commit', '--allow-empty', '-q', '-m', 'by hand, before the close']));
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    markTheRest();
    run(['checklist', 'close', 'decided', UNIT, TOPIC]);
    stateGit(dir, ['commit', '--allow-empty', '-q', '-m', 'by hand, after the close']);

    assert.deepStrictEqual(shownWarnings().map((warning) => warning.replace(/^[0-9a-f]+ /, '')), [
      '"by hand, after the close" committed on the state branch by hand since note-window was entered, not through a door — tell the person, and check in compliance that what it changed went through the door that writes it',
    ]);
  });

  it('where the entry keeps no first, the window opens at its last entry, and an entry keeps that as its first; with no entry at all, at the topic\'s last close', () => {
    ownCall('Does a note keep its colour?');
    writeState(dir, layout.cache(UNIT, 'discussion', TOPIC, 'entered.json'), JSON.stringify({ at: '2000-01-01T00:00:00.000Z' }));
    withEnv({ GIT_COMMITTER_DATE: '2010-01-01T00:00:00Z' }, () => stateGit(dir, ['commit', '--allow-empty', '-q', '-m', 'by hand']));
    assert.match(shownWarnings()[0], /^[0-9a-f]+ "by hand" committed on the state branch by hand since note-window was entered/);
    run(['enter', 'discussion', UNIT, TOPIC]);
    assert.strictEqual(entry().first, '2000-01-01T00:00:00.000Z');

    fs.rmSync(statePath(dir, layout.cache(UNIT, 'discussion', TOPIC, 'entered.json')));
    closingPassRead(dir, UNIT, TOPIC, SESSION);
    mark('closing-pass');
    markTheRest();
    run(['checklist', 'close', 'decided', UNIT, TOPIC]);
    stateGit(dir, ['commit', '--allow-empty', '-q', '-m', 'by hand after the close']);
    assert.deepStrictEqual(shownWarnings().map((warning) => warning.replace(/^[0-9a-f]+ /, '').split(' committed')[0]), ['"by hand after the close"']);
  });

  it('judges no commit made before the topic was entered, nor any before the first carrying the engine\'s trailer: the history from before it is never read as made by hand, and one made by hand after it is', () => {
    stateGit(dir, ['commit', '--allow-empty', '-q', '-m', 'before the entry']);
    enteredAt(new Date(Date.now() + 5000).toISOString());
    assert.strictEqual(shownWarnings(), undefined);

    const tree = stateGit(dir, ['rev-parse', 'HEAD^{tree}']).trim();
    const old = stateGit(dir, ['commit-tree', tree, '-m', 'from before the trailer']).trim();
    stateGit(dir, ['update-ref', 'refs/heads/ledger-state', stateGit(dir, ['commit-tree', tree, '-p', old, '-m', 'by hand, before the trailer']).trim()]);
    enteredAt('2000-01-01T00:00:00.000Z');
    assert.strictEqual(shownWarnings(), undefined);

    ownCall('Does a note keep its colour?');
    stateGit(dir, ['commit', '--allow-empty', '-q', '-m', 'by hand, after it']);
    assert.match(shownWarnings()[0], /^[0-9a-f]+ "by hand, after it" committed on the state branch by hand since note-window was entered/);
  });

});

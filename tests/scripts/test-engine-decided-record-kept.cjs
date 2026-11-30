'use strict';

// ---------------------------------------------------------------------------
// `record-kept`, the engine's item of a topic's decided checklist, worked
// out at every call and naming each fault with its way on (ledger-engine/
// scripts/domain/record-kept.cjs, through checklist.cjs): a file outside
// the layout; a file of the topic's folder left uncommitted, named with the
// door that commits it — but a log, the files a changed log links and the
// files an entry links, which ride along, and the unit's other files; a
// file the topic's log links no entry made in the unit links — a replaced
// one's link counting, another unit's file passed over; and a commit made
// by hand on the state branch since the topic was first entered, or its
// last close, once an engine commit carries the trailer, named as a warning
// by its check and the close, and never holding it. `compliance`, the read
// the engine cannot make, is Claude's mark alone.
//
// Layer: verb. World: the decided items suites' (decided-items-world.cjs),
// copied for each test. A closing pass reports as its reader leaves one
// (engine-harness.cjs, `closingPassRead`); the topic is entered as `enter`
// stamps it (place-entry.cjs).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const { refusedPristine, writeState, statePath, stateGit, layout, cleanupFixture, closingPassRead, withEnv } = require('./engine-harness.cjs');
const { UNIT, SESSION, NOTE } = require('./ledger-world.cjs');
const { TOPIC, OTHERS, made, world, itemsHelpers } = require('./decided-items-world.cjs');

/** @type {string} */
let dir;

beforeEach(() => {
  dir = world();
});

afterEach(() => {
  cleanupFixture(dir);
});

const { write, run, mark, markOf, ownCall, markTheRest, recordKept, enteredAt, entry, shownWarnings, logged } = itemsHelpers(() => dir);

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

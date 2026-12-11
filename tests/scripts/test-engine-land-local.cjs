'use strict';

// ---------------------------------------------------------------------------
// The local landing driver's stacks (workflows-engine/scripts/drivers/landing/
// local/driver.cjs), beyond what every driver does — the landing conformance
// suite's: each phase's stack read off its branch, and merged by one rule,
// the one read of what has landed (task-landed.cjs); the work a task is
// built on — a branch it holds while that branch stands, never a tree
// alike, and the work the default branch has counting for nothing; how a
// phase stacks on another and replays onto a default branch that moved on,
// naming every path a replay conflicts at, however long git's answer; a
// task whose change the default branch gained by hand past where its branch
// was cut, duplicate work, landed there, so it and its phase answer already
// and a phase stacked on it lands its own change alone; and what finish
// says where it stops, a phase it merged offered again among them, so it
// never loops.
// Work landed by hand, and the review's change of it, are
// test-engine-land-local-by-hand.cjs's; what it records, and the shapes of
// landing it reads, test-engine-land-reads.cjs's. Each refusal's way on is
// the remedy table's (landing-remedies.cjs, followed by the
// test-engine-land-remedies-* suites); the person's checkouts,
// test-engine-land-checkout.cjs's and test-engine-land-worktrees.cjs's.
// Git layer: the landing world (landing-world.cjs), built once and copied
// for each test.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it } = require('node:test');
const assert = require('node:assert');

const { ok, refuses, git, tip } = require('./engine-harness.cjs');
const { TASKS, openArgs, own, cutTask, commitFiles, mergeBack, landedOn, useLandingWorld, refusedMoving, alreadyMoving, way, rebaseSteps, finishReady } = require('./landing-world.cjs');

const localDriver = require('../../skills/workflows-engine/scripts/drivers/landing/local/driver.cjs');

const { card, rounding, currency } = TASKS;
const project = useLandingWorld('engine-land-local-');

describe('land: what the local driver reads off its stacks', () => {
  it('refuses a phase with nothing opened, a task not open, and the chain of a phase merged, nothing of it waiting, saying so — and answers a phase merged as merged already', () => {
    const dir = project();
    assert.deepStrictEqual([['land', 'phase', 'pay', '1'], ['land', 'chain', 'pay', '1.1']].map((args) => refusedMoving(dir, args)), [
      'land: phase 1 of pay has no task opened — open its tasks first',
      'land: task 1.1 is not open — open it first',
    ]);
    ok(dir, openArgs(rounding));
    ok(dir, ['land', 'phase', 'pay', '2']);
    assert.deepStrictEqual(alreadyMoving(dir, ['land', 'phase', 'pay', '2']), { ok: true, phase: 2, already: true, repos: [], driver: 'local' });
    assert.strictEqual(refusedMoving(dir, ['land', 'chain', 'pay', '2.1']), 'land: phase 2 is merged into main — its stack is landed');
  });

  it('counts a phase merged once the default branch holds its tasks\' trailers, its branch kept or deleted — so a task built on one of them opens', () => {
    const replayed = project();
    git(replayed, ['checkout', '-q', '-b', 'wip']);
    ok(replayed, openArgs(card));
    ok(replayed, openArgs(rounding));
    ok(replayed, ['land', 'phase', 'pay', '1']);
    ok(replayed, ['land', 'phase', 'pay', '2']);
    const more = cutTask(replayed, '4.1', 'fix', 'Round more', rounding.branch, { 'more.txt': 'more\n' });
    mergeBack(replayed, more.branch, 'main');
    assert.strictEqual(own(ok(replayed, openArgs(more))).base, 'main');

    const deleted = project();
    ok(deleted, openArgs(rounding));
    ok(deleted, ['land', 'phase', 'pay', '2']);
    git(deleted, ['branch', '-D', 'feat/pay-phase-2']);
    mergeBack(deleted, currency.branch, 'main');
    assert.strictEqual(own(ok(deleted, openArgs(currency))).base, 'main');
  });

  it('ties a task to another by the branch it holds while that branch stands, never by a tree alike — and, the branch deleted, by its tree, within the task\'s chain', () => {
    const alike = project();
    ok(alike, openArgs(card));
    const share = cutTask(alike, '2.4', 'fix', 'Share the card', 'main', card.files);
    commitFiles(alike, share.branch, share.branch, { 'share.txt': 'share\n' });
    assert.strictEqual(own(ok(alike, openArgs(share))).base, 'main');

    const stacked = project();
    ok(stacked, openArgs(rounding));
    ok(stacked, openArgs(currency));
    git(stacked, ['branch', '-D', rounding.branch]);
    const more = cutTask(stacked, '3.2', 'fix', 'More currency', currency.branch, { 'more.txt': 'more\n' });
    assert.strictEqual(own(ok(stacked, openArgs(more))).base, currency.branch);
  });

  it('finish: a phase whose change conflicts with the default branch stops it, saying which merged before, if any', () => {
    const dir = project();
    const word = cutTask(dir, '4.1', 'fix', 'Word the card', 'main', { 'card.txt': 'a card\n' });
    ok(dir, openArgs(card));
    ok(dir, openArgs(word));
    const phase = tip(dir, 'feat/pay-phase-4');
    const conflict = 'land: task 4.1 conflicts with main at card.txt, so nothing moved — '
      + way(dir, null, 'feat/pay-phase-4', rebaseSteps(dir, 'feat/pay-phase-4', 'main', 'bring feat/pay-phase-4 up to date with main'));
    finishReady(dir);
    assert.strictEqual(refuses(dir, ['land', 'finish', 'pay']).error, `${conflict} (finish merged phase 1 before it)`);
    assert.deepStrictEqual([tip(dir, 'main'), tip(dir, 'feat/pay-phase-4')], [tip(dir, 'feat/pay-phase-1'), phase]);
    assert.strictEqual(refusedMoving(dir, ['land', 'finish', 'pay']), conflict);
  });

  it('finish: a phase it merged offered again, what merged never reaching the default branch, stops it rather than merging it again, naming what is left to land', (t) => {
    const dir = project();
    ok(dir, openArgs(card));
    t.mock.method(localDriver, 'nextMerge', () => ({ phase: 1, merge: () => ({ merged: [card.shown] }) }));

    finishReady(dir);
    assert.strictEqual(refuses(dir, ['land', 'finish', 'pay']).error,
      `land: phase 1 merged, and still has ${card.shown} to land on main — what merged never reached it, so land it by hand there and finish again (finish merged phase 1 before it)`);
  });
});

describe('land: how the local driver stacks and replays', () => {
  it('stacks a phase on the latest unmerged phase its first task was built on, and finish merges each phase after the one it stacks on', () => {
    const dir = project();
    ok(dir, openArgs(rounding));
    ok(dir, openArgs(currency));
    const lower = cutTask(dir, '1.4', 'feat', 'Lower', currency.branch, { 'lower.txt': 'lower\n' });
    assert.strictEqual(own(ok(dir, openArgs(lower))).base, currency.branch);
    finishReady(dir);
    assert.deepStrictEqual(own(ok(dir, ['land', 'finish', 'pay'])).phases.map((/** @type {{phase: number}} */ merged) => merged.phase), [2, 3, 1]);
    assert.deepStrictEqual(landedOn(dir, 'main').map(({ paths }) => paths), [['round.txt'], ['currency.txt'], ['lower.txt']]);
  });

  it('merges a stacked phase once the default branch holds every task of the phase below, that phase\'s branch deleted once merged', () => {
    const dir = project();
    ok(dir, openArgs(rounding));
    ok(dir, openArgs(currency));
    ok(dir, openArgs(card));
    ok(dir, ['land', 'phase', 'pay', '1']);
    ok(dir, ['land', 'phase', 'pay', '2']);
    git(dir, ['branch', '-d', 'feat/pay-phase-2']);
    assert.deepStrictEqual(own(ok(dir, ['land', 'phase', 'pay', '3'])).merged, ['3.1']);
    assert.deepStrictEqual(landedOn(dir, 'main').map(({ paths }) => paths), [['card.txt'], ['round.txt'], ['currency.txt']]);
  });

  it('replays each task\'s own change onto a default branch that moved on, a later task\'s undoing part of an earlier one\'s', () => {
    const dir = project();
    const add = cutTask(dir, '1.4', 'feat', 'Add flag', 'main', { 'flag.txt': 'a\nb\n' });
    const trim = cutTask(dir, '1.5', 'feat', 'Trim flag', add.branch, { 'flag.txt': 'a\n' });
    ok(dir, openArgs(add));
    ok(dir, openArgs(trim));
    ok(dir, openArgs(rounding));
    ok(dir, ['land', 'phase', 'pay', '2']);
    ok(dir, ['land', 'phase', 'pay', '1']);
    assert.deepStrictEqual(
      [git(dir, ['show', 'main:flag.txt']), landedOn(dir, 'main').map(({ subject }) => subject)],
      ['a\n', ['fix(pay): Round totals', 'feat(pay): Add flag', 'feat(pay): Trim flag']],
    );
  });

  it('names every path a replay conflicts at, though git\'s answer runs past a megabyte', () => {
    const dir = project();
    git(dir, ['checkout', '-q', '-b', 'wip']);
    const deep = Array.from({ length: 160 }, (_, i) => `${String(i).padStart(3, '0')}${'d'.repeat(247)}`).join('/');
    const files = Array.from({ length: 30 }, (_, i) => `${deep}/f${i}.txt`);
    const each = (/** @type {string} */ text) => Object.fromEntries(files.map((file) => [file, text]));
    commitFiles(dir, 'main', 'main', each('a\n'));
    ok(dir, openArgs(cutTask(dir, '4.1', 'fix', 'Deep', 'main', each('task\n'))));
    commitFiles(dir, 'main', 'main', each('main\n'));
    const refusal = refusedMoving(dir, ['land', 'phase', 'pay', '4']);
    const opening = 'land: task 4.1 conflicts with main at ';
    const closing = `, so nothing moved — ${way(dir, null, 'feat/pay-phase-4', rebaseSteps(dir, 'feat/pay-phase-4', 'main', 'bring feat/pay-phase-4 up to date with main'))}`;
    assert.deepStrictEqual([refusal.startsWith(opening), refusal.endsWith(closing)], [true, true]);
    const leaf = (/** @type {string} */ file) => file.replace(`${deep}/`, '…/');
    assert.deepStrictEqual(refusal.slice(opening.length, -closing.length).split(', ').map(leaf), files.map(leaf).sort());
  });

  it('answers already, moving nothing, for a task whose change the default branch gained by hand past where its branch was cut, duplicate work, and for its phase — the task landed there — and lands a phase stacked on it, its own change alone', () => {
    const dir = project();
    git(dir, ['checkout', '-q', '-b', 'wip']);
    for (const task of [rounding, currency]) ok(dir, openArgs(task));
    commitFiles(dir, 'main', 'main', rounding.files, { message: 'round the totals, by hand' });
    const already = [openArgs(rounding), ['land', 'phase', 'pay', '2']].map((args) => alreadyMoving(dir, args).already);

    assert.deepStrictEqual([already, own(ok(dir, ['land', 'phase', 'pay', '3'])).merged, landedOn(dir, 'main').map(({ subject, paths }) => [subject, paths])], [
      [true, true], ['3.1'], [['round the totals, by hand', ['round.txt']], ['fix(pay): Name the currency', ['currency.txt']]],
    ]);
  });
});

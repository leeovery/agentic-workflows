'use strict';

// ---------------------------------------------------------------------------
// What boot reads of the project for the start menu
// (workflows-engine/scripts/domain/boot.cjs): the brownfield offer's answer —
// the one the reshape's move (078) carried from a project's baseline among
// them — the walkthrough's recorded answer, and the brownfield signal — the
// code history from before Agentic Workflows arrived; and no worktree include
// written.
//
// Layer: verb. World: the project fixture (boot-world.cjs), a git repository
// with its state worktree and Agentic Workflows' hooks, made once per run and
// copied; boot runs from a copy of the engine beside a stand-in migration
// runner whose behaviour the test picks through the environment. The move
// runs in a scratch repository beside it, the user-level folders its own.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const harness = require('./engine-harness.cjs');
const { git, statePath, layout, WORKFLOWS_HOOKS, hooked } = harness;
const REAL_SCRIPTS = path.dirname(harness.ENGINE);
const { createState } = require(path.join(REAL_SCRIPTS, 'domain/state-worktree.cjs'));
const { datedAt, createFile, withEnv } = require('./discovery-test-utils.cjs');
const MOVE = require('../../skills/workflows-migrate/scripts/migrations/078-reshape-move.cjs');

const { stubbed, bootProject, runEngine } = require('./boot-world.cjs');

/**
 * The project manifest the reshape's move (078) writes for a project on
 * today's layout whose baseline records each of `statuses`, in turn: moved
 * in a scratch repository under `root`, the user-level folders its own,
 * never the pinned ones.
 * @param {string} root @param {string[]} statuses @returns {string[]}
 */
function movedWithBaselines(root, statuses) {
  const old = harness.initRepo(path.join(root, 'moved'));
  createFile(old, '.workflows/manifest.json', '{}\n');
  harness.commitAll(old, 'today\'s layout');
  return withEnv({ WORKFLOWS_CONFIG_DIR: path.join(root, 'workflows'), AGENTIC_WORKFLOWS_CONFIG_DIR: path.join(root, 'agentic-workflows') }, () => statuses.map((status) => {
    fs.writeFileSync(path.join(old, '.workflows/manifest.json'), JSON.stringify({ work_units: {}, baseline: { status } }));
    MOVE.run({ projectDir: old, reportUpdate: () => {}, reportSkip: () => {} });
    return fs.readFileSync(statePath(old, layout.projectManifest), 'utf8');
  }));
}

describe('engine boot', () => {
  let fix;
  beforeEach(() => { fix = bootProject(); });
  afterEach(() => { fs.rmSync(fix.root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });

  it('21.S50, 8.S61: brownfield_offer — a project moved with its baseline native, skipped or completed reads that answer, so boot hands over no signal and the judgment and the offer are not made again, no brownfield gate due; accepted stands for the research owed (8.S78, 8.12.11)', () => {
    const projManifest = statePath(fix.project, layout.projectManifest);
    const manifests = [...movedWithBaselines(fix.root, ['native', 'skipped', 'completed']), JSON.stringify({ work_units: {}, brownfield_offer: 'accepted' })];

    assert.deepStrictEqual(manifests.map((manifest) => {
      fs.writeFileSync(projManifest, manifest);
      const res = runEngine(stubbed, fix.project, ['boot']);
      return [res.brownfield_offer, 'brownfield_signal' in res, res.gates.includes('brownfield')];
    }), [['native', false, false], ['skipped', false, false], ['completed', false, false], ['accepted', false, false]]);
  });

  it('brownfield_offer: nothing recorded — no field, an unrecognised value, a malformed one, no project manifest — reads none, the signal attached and the brownfield gate due on the bare command', () => {
    const projManifest = statePath(fix.project, layout.projectManifest);
    for (const project of [{ work_units: {} }, { work_units: {}, brownfield_offer: 'in-progress' }, { work_units: {}, brownfield_offer: { status: 'native' } }, null]) {
      if (project === null) fs.rmSync(projManifest);
      else fs.writeFileSync(projManifest, JSON.stringify(project));
      const res = runEngine(stubbed, fix.project, ['boot']);
      assert.deepStrictEqual([res.brownfield_offer, res.brownfield_signal?.commits_total, res.gates.includes('brownfield')], ['none', 2, true], JSON.stringify(project));
    }
  });

  it('walkthrough: reports the recorded answer; unrecognised or malformed values read none', () => {
    const projManifest = statePath(fix.project, layout.projectManifest);

    for (const status of ['walked', 'skipped']) {
      fs.writeFileSync(projManifest, JSON.stringify({ work_units: {}, walkthrough: { status } }));
      assert.strictEqual(runEngine(stubbed, fix.project, ['boot']).walkthrough, status);
    }

    for (const walkthrough of [{ status: 'weird' }, {}, 'walked']) {
      fs.writeFileSync(projManifest, JSON.stringify({ work_units: {}, walkthrough }));
      assert.strictEqual(runEngine(stubbed, fix.project, ['boot']).walkthrough, 'none', JSON.stringify(walkthrough));
    }

    // The two one-time records are independent: a recorded brownfield answer
    // says nothing about the walkthrough's offer, and vice versa.
    fs.writeFileSync(projManifest, JSON.stringify({ work_units: {}, brownfield_offer: 'native', walkthrough: { status: 'skipped' } }));
    const both = runEngine(stubbed, fix.project, ['boot']);
    assert.strictEqual(both.brownfield_offer, 'native');
    assert.strictEqual(both.walkthrough, 'skipped');

    fs.rmSync(projManifest);
    assert.strictEqual(runEngine(stubbed, fix.project, ['boot']).walkthrough, 'none');
  });

  /**
   * A scratch repo beside the fixture, hermetic like it, with dated
   * commits and the state arriving on a date of the test's choosing. From
   * the first commit on, its settings carry Agentic Workflows' own hooks, like
   * the fixture's; its `.gitignore` names the state, as boot keeps it, held
   * out of the history by its own exclude: the history under test is the
   * project's own.
   */
  function scratchRepo(name) {
    const project = harness.initRepo(path.join(fix.root, name));
    fs.appendFileSync(path.join(project, '.git/info/exclude'), '.gitignore\n');
    createFile(project, '.gitignore', '.agentic-workflows/\n');
    createFile(project, '.claude/settings.json', hooked(WORKFLOWS_HOOKS));
    const at = (date) => (date.includes('T') ? date : `${date}T12:00:00Z`);
    const commit = (msg, date) => {
      execFileSync('git', ['add', '-A'], { cwd: project });
      execFileSync('git', ['commit', '-q', '--allow-empty', '-m', msg], { cwd: project, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_DATE: at(date), GIT_COMMITTER_DATE: at(date) } });
    };
    const arrive = (date) => datedAt(at(date), () => createState(statePath(project)));
    return { project, commit, arrive };
  }

  it('brownfield_signal: a codebase committed before `.agentic-workflows/` arrived reads as history that predates Agentic Workflows — as commits and a tree, not a count', () => {
    // A brownfield repo: two commits of code (the skills install beside it,
    // which never counts as project code), then Agentic Workflows lands.
    const { project, commit, arrive } = scratchRepo('brownfield');
    createFile(project, 'src/app.js', 'export default 1;\n');
    createFile(project, 'README.md', '# App\n');
    commit('initial', '2025-03-01');
    createFile(project, 'src/lib.js', 'export const x = 2;\n');
    commit('more code', '2025-06-15');

    // No state yet — Agentic Workflows arriving now: the whole history predates
    // them, and the tree is HEAD's.
    const { brownfieldSignal } = require(path.join(REAL_SCRIPTS, 'domain/brownfield.cjs'));
    assert.deepStrictEqual(brownfieldSignal(project), {
      root_date: '2025-03-01', workflows_date: null, commits_total: 2, commits_before: 2,
      history_before: ['2025-03-01  initial', '2025-06-15  more code'],
      files_at_arrival: 3, tree_at_arrival: ['src/ (2)', 'README.md'],
    });

    // The state lands, and the code goes on: the two commits before its first
    // commit are the history, and the tree is the one it arrived into.
    arrive('2025-09-01');
    createFile(project, 'src/later.js', 'export const y = 3;\n');
    commit('after Agentic Workflows', '2025-10-01');
    const res = runEngine(stubbed, project, ['boot']);
    assert.strictEqual(res.brownfield_offer, 'none');
    assert.deepStrictEqual(res.brownfield_signal, {
      root_date: '2025-03-01', workflows_date: '2025-09-01', commits_total: 3, commits_before: 2,
      history_before: ['2025-03-01  initial', '2025-06-15  more code'],
      files_at_arrival: 3, tree_at_arrival: ['src/ (2)', 'README.md'],
    });
  });

  it('brownfield_signal: Agentic Workflows arriving with the codebase\'s first commit reports the tree it arrived into — a legacy codebase put under git at install is not a fresh start', () => {
    const { project, commit, arrive } = scratchRepo('legacy');
    for (const f of ['app/models/user.rb', 'app/models/order.rb', 'app/controllers/orders.rb', 'config/routes.rb', 'Gemfile']) createFile(project, f, '# code\n');
    commit('import', '2025-01-01');
    arrive('2025-01-01T12:00:01Z');
    const res = runEngine(stubbed, project, ['boot']);
    assert.deepStrictEqual(res.brownfield_signal, {
      root_date: '2025-01-01', workflows_date: '2025-01-01', commits_total: 1, commits_before: 1, history_before: ['2025-01-01  import'],
      files_at_arrival: 5, tree_at_arrival: ['app/ (3)', 'config/ (1)', 'Gemfile'],
    });
  });

  it('brownfield_signal: the code before the arrival is the default branch\'s as it stood, never a side branch merged after', () => {
    // main: root(Jan) → c2(Feb), the state arriving in Apr, then a merge(May)
    // of a side branch cut from root in Mar. Its commit is older than the
    // arrival, but main never held it until the merge.
    const { project, commit, arrive } = scratchRepo('branched');
    createFile(project, 'src/a.js', 'a\n');
    commit('root', '2025-01-01');
    createFile(project, 'src/b.js', 'b\n');
    createFile(project, 'src/c.js', 'c\n');
    commit('main work', '2025-02-01');
    git(project, ['checkout', '-q', '-b', 'side', 'HEAD~1']);
    createFile(project, 'docs/side.md', 'side\n');
    commit('side work', '2025-03-01');
    git(project, ['checkout', '-q', 'main']);
    arrive('2025-04-01');
    execFileSync('git', ['merge', '-q', '--no-edit', 'side'], { cwd: project, env: { ...process.env, GIT_AUTHOR_DATE: '2025-05-01T12:00:00Z', GIT_COMMITTER_DATE: '2025-05-01T12:00:00Z' } });
    const res = runEngine(stubbed, project, ['boot']);
    assert.deepStrictEqual(res.brownfield_signal, {
      root_date: '2025-01-01', workflows_date: '2025-04-01', commits_total: 4, commits_before: 2,
      history_before: ['2025-01-01  root', '2025-02-01  main work'],
      files_at_arrival: 3, tree_at_arrival: ['src/ (3)'],
    });
  });

  it('brownfield_signal: a long run keeps its head and tail around one elision line, and the tree its largest dozen entries', () => {
    const { project, commit, arrive } = scratchRepo('long');
    for (let i = 1; i <= 15; i += 1) {
      createFile(project, `dir${String(i).padStart(2, '0')}/f.js`, `${i}\n`);
      commit(`commit ${i}`, `2025-01-${String(i).padStart(2, '0')}`);
    }
    arrive('2025-02-01');
    const sig = runEngine(stubbed, project, ['boot']).brownfield_signal;
    assert.strictEqual(sig.commits_before, 15);
    assert.strictEqual(sig.history_before.length, 8 + 1 + 4);
    assert.strictEqual(sig.history_before[8], '… 3 more …');
    assert.strictEqual(sig.history_before[0], '2025-01-01  commit 1');
    assert.strictEqual(sig.history_before[12], '2025-01-15  commit 15');
    assert.strictEqual(sig.files_at_arrival, 15);
    assert.strictEqual(sig.tree_at_arrival.length, 12 + 1);
    assert.strictEqual(sig.tree_at_arrival[12], '… 3 more …');
  });

  it('brownfield_signal: reads the same through a signing user\'s `log.showSignature`', () => {
    const { project, commit, arrive } = scratchRepo('signed');
    createFile(project, 'src/a.js', 'a\n');
    commit('root', '2025-01-01');
    arrive('2025-02-01');
    const plain = runEngine(stubbed, project, ['boot']).brownfield_signal;
    git(project, ['config', 'log.showSignature', 'true']);
    const signed = runEngine(stubbed, project, ['boot']).brownfield_signal;
    assert.deepStrictEqual(signed, plain);
    assert.strictEqual(plain.commits_before, 1);
  });

  it('brownfield_signal: a `.worktreeinclude` in the tree is the project\'s own file, counted as any other — boot writes none', () => {
    const { project, commit, arrive } = scratchRepo('included');
    createFile(project, 'src/a.js', 'a\n');
    createFile(project, '.worktreeinclude', '.env\n');
    commit('root', '2025-01-01');
    arrive('2025-02-01');

    const sig = runEngine(stubbed, project, ['boot']).brownfield_signal;

    assert.deepStrictEqual([sig.files_at_arrival, sig.tree_at_arrival], [2, ['.worktreeinclude', 'src/ (1)']]);
  });

  it('brownfield_signal: a boot from inside the state worktree reads the code history, never the state branch\'s', () => {
    const { project, commit, arrive } = scratchRepo('inside');
    createFile(project, 'src/a.js', 'a\n');
    commit('root', '2025-01-01');
    arrive('2025-02-01');
    const fromRoot = runEngine(stubbed, project, ['boot']).brownfield_signal;
    const fromState = runEngine(stubbed, statePath(project), ['boot']).brownfield_signal;

    assert.deepStrictEqual(fromState, fromRoot);
    assert.deepStrictEqual(fromState.history_before, ['2025-01-01  root']);
  });

  it('brownfield_signal: no honest history to read — no commits, no repository, a shallow clone — is null, never a failure and never a fresh-start signal', () => {
    const empty = harness.initRepo(path.join(fix.root, 'empty'));
    createState(statePath(empty));
    // A hook refusing every code commit: boot's plumbing would otherwise
    // make the root commit — the history this test needs absent.
    createFile(empty, '.git/hooks/pre-commit', '#!/bin/sh\nexit 1\n');
    fs.chmodSync(path.join(empty, '.git/hooks/pre-commit'), 0o755);
    const res = runEngine(stubbed, empty, ['boot']);
    assert.strictEqual(res.brownfield_offer, 'none');
    assert.strictEqual(res.brownfield_signal, null);

    const { brownfieldSignal } = require(path.join(REAL_SCRIPTS, 'domain/brownfield.cjs'));
    const plain = path.join(fix.root, 'plain');
    fs.mkdirSync(plain, { recursive: true });
    assert.strictEqual(brownfieldSignal(plain), null);

    // A shallow clone of a brownfield history looks like a root-commit
    // arrival; it is truncated, not fresh, so the signal says so.
    const { project, commit, arrive } = scratchRepo('deep');
    createFile(project, 'src/a.js', 'a\n');
    commit('root', '2025-01-01');
    createFile(project, 'src/b.js', 'b\n');
    commit('more', '2025-02-01');
    arrive('2025-03-01');
    const shallow = path.join(fix.root, 'shallow');
    execFileSync('git', ['clone', '-q', '--depth', '1', `file://${project}`, shallow]);
    assert.strictEqual(brownfieldSignal(shallow), null);
  });
});

describe('engine boot: no worktree include', () => {
  let fix;
  beforeEach(() => { fix = bootProject(); });
  afterEach(() => { fs.rmSync(fix.root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });

  it('writes none — a project without one stays without one, and the user\'s own is left as it was', () => {
    const include = path.join(fix.project, '.worktreeinclude');
    const head = git(fix.project, ['rev-parse', 'HEAD']).trim();

    const res = runEngine(stubbed, fix.project, ['boot']);

    assert.strictEqual('worktree_include_installed' in res, false);
    assert.strictEqual(fs.existsSync(include), false);
    createFile(fix.project, '.worktreeinclude', '# local env\n.env\n');
    runEngine(stubbed, fix.project, ['boot']);
    assert.strictEqual(fs.readFileSync(include, 'utf8'), '# local env\n.env\n');
    assert.strictEqual(git(fix.project, ['rev-parse', 'HEAD']).trim(), head, 'and commits nothing on the code branch');
  });
});

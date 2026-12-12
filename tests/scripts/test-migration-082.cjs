'use strict';

//
// Tests for migration 082: rename-from-ledger (.cjs)
//
// The move off Ledger's names, driven in process against a project on
// them (ledger-names-world.cjs), each thing 0.9.8 left laid down in that
// version's own format.
//
// The move: the state worktree moved whole from `.ledger/` to
// `.agentic-workflows/`, what git ignores in it with it, its branch renamed
// `agentic-workflows-state` with no upstream, locked with today's reason,
// the record carried as it stood; the project manifest's GitHub rule gone,
// its step from before named as the reshape names it, its commands'
// `$LEDGER_` variables named `$AGENTIC_WORKFLOWS_`; the project's scripts
// reading `LEDGER_` named in the review's check; `.gitignore`'s line named
// today's in place, both settings files' hooks and permission rules taken
// to today's names, nothing staged, a settings file that does not parse
// left with a check; the git directories' exclude lines named today's,
// setup markers renamed, transient files and locks whose holder is gone
// cleared; the notices, a remote's old branch named only where it holds
// nothing the new one lacks, and the branches made before the update
// always; a clone holding the remote's branch alone
// carried; a broken link relinked; a run cut short finished by the next,
// and one cut short past the branch's rename reporting the review it is
// owed, by its mark or by the branch checked out; and a project with
// nothing of those names left alone.
//
// The branch against the remote's: fetched and moved on to where this
// clone's is behind, refused where each has moved on, stopped before any
// write where the remote names a tip it cannot send. What stands in the
// way stops it with a plain error before anything is written. The old
// state's lock is waited on while its holder runs, and broken under the
// engine's guard where its holder is gone or its pid reused since; a lock
// reads as the engine reads it.
//
// This Mac's config copied, never moved: what the new folder lacks copied
// file by file, a link as a link, never a lock or a staged file; a
// conversation's folder merged; each log given the finished lines it lacks
// as the engine writes it — the trust log under its lock, the one-decision
// check's log with none and nothing cut — a log linked from elsewhere
// through its link; of a conversation's waiting trust events only this
// project's taken, waiting on its new root, each once however many
// projects move in turn; the person's record's version line rewritten
// where it was copied; the old folder kept and named.
//
// Work in flight: refused, writing nothing, only where the move cannot
// carry it — a unit in progress with a task committed under the old
// names, the reshape part-way. Everything else carried by renaming: the
// units, a cancelled one with such commits named; refs; layouts, a unit's
// renamed and a kind's taken apart, a gitlink-nested repository's checkout
// in one among them, which git will not move; a stopped merge of the
// state; what a remedy keeps in the git directory, a registration whose
// folder is gone unregistered.
//
// Then boot, the repo's real scripts: a project on those names goes to the
// migrations, the move run first — never the lost stop, never a fresh
// state — and ends at the migrations' review, whose yes commits the state
// and the project's own files, and the next boot pushes the new branch and
// boots clean, with nothing left to commit, and a clone made since boots;
// the same from a linked worktree of the code, the review's commit landing
// in the main checkout's project folder; a clone whose remote-tracking
// branches predate the old branch goes to the move; a moved clone's state
// branch lost under its folder restored, and a moved clone caught up with
// a state started again, the remote's old branch, by its exact name, read
// as the state's own line, never as code; its refusal stops boot, nothing
// written but the exclude line, its screen saying what puts each right and
// refusing facts that are not the refusal's; and a move cut short finishes
// at the next boot, or comes to its review there.
//
// Every config folder a run reads is the test's own, never the machine's.
//
// Layer: migration. World: a project on Ledger's names beside its bare
// remote, made once per run and copied for each test.
// Budget: 20 s — boot is driven end to end through the real runner, a
// child process per boot, and the old state's lock is waited on.
//

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const {
  git, initRepo, createFile, commitCode, cloneOf, withEnv, codeProject, ok, output, refuses, cleanupFixture, lockAttempts, contend, failingPs, childLimits,
} = require('./engine-harness.cjs');
const {
  RAN_UNDER_LEDGER, LEDGER_SETTINGS, LEDGER_MANIFEST, PAYMENTS, IGNORED, LEDGER_STATE_MERGE,
  ledgerProject, commitLedgerTask, commitLockOf, claimOf, startOf, sleeper, holdLedgerMerge, ledgerLayout,
} = require('./ledger-names-world.cjs');
const MIGRATION = require('../../skills/workflows-migrate/scripts/migrations/082-rename-from-ledger.cjs');
const { renameIgnoreLine } = require('../../skills/workflows-migrate/scripts/migrations/rename/code-files.cjs');
const { copyConfig } = require('../../skills/workflows-migrate/scripts/migrations/rename/config.cjs');
const { repositoriesOf, carryRemedies } = require('../../skills/workflows-migrate/scripts/migrations/rename/carried.cjs');
const IO_PATH = path.join(__dirname, '../../skills/workflows-migrate/scripts/migrations/rename/io.cjs');
const io = require(IO_PATH);
const { isLedgerStateRef } = require('../../skills/workflows-migrate/scripts/old-layout.cjs');
const { codeBranchSharing } = require('../../skills/workflows-engine/scripts/domain/state-worktree.cjs');

const STATE = '.agentic-workflows';
const RECORD = `${STATE}/.state/migrations`;
const LOCK_REASON = 'Agentic Workflows state, do not remove';
const TODAYS_ENGINE = 'node "$CLAUDE_PROJECT_DIR/.claude/skills/workflows-engine/scripts/engine.cjs"';

/** @type {string} */
let world;
/** @type {string} */
let main;
/** @type {string} */
let bare;
/** The config folders a run reads, the old and the new: the test's own. @type {{LEDGER_CONFIG_DIR: string, AGENTIC_WORKFLOWS_CONFIG_DIR: string}} */
let config;
beforeEach(() => {
  world = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'migration-082-')));
  ({ main, bare } = ledgerProject(world));
  config = { LEDGER_CONFIG_DIR: path.join(world, 'ledger-config'), AGENTIC_WORKFLOWS_CONFIG_DIR: path.join(world, 'config') };
});
afterEach(() => cleanupFixture(world));

/**
 * The move run in process over `dir`: what it reported and handed back, or
 * the facts of its refusal.
 * @param {string} dir @param {Record<string, string|undefined>} [env]
 * @returns {{updates: number, skips: number, handed: any}|{refused: any}}
 */
function move(dir, env = config) {
  const reported = { updates: 0, skips: 0 };
  let handed;
  try {
    handed = withEnv(env, () => MIGRATION.run({ projectDir: dir, reportUpdate: () => { reported.updates += 1; }, reportSkip: () => { reported.skips += 1; } }));
  } catch (err) {
    if (!(err instanceof Error) || !('refused' in err)) throw err;
    return { refused: err.refused };
  }
  return { ...reported, handed };
}

/** A move that ran, as it ran. @param {ReturnType<typeof move>} res */
function ran(res) {
  assert.ok(!('refused' in res), `the move refused: ${JSON.stringify(res)}`);
  return res;
}

/** What a run reported. @param {{updates: number, skips: number}} res */
const pick = ({ updates, skips }) => ({ updates, skips });

/** Every file under `dir`, by its path from there, with its text. @param {string} dir @returns {Record<string, string>} */
function filesOf(dir) {
  if (!fs.existsSync(dir)) return {};
  return Object.fromEntries(fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).sort()
    .filter((rel) => fs.lstatSync(path.join(dir, rel)).isFile())
    .map((rel) => [rel, fs.readFileSync(path.join(dir, rel), 'utf8')]));
}

/** What a run that writes nothing leaves as it was: every file of the world's, the project's git directory and each config folder among them. */
function asItStands() {
  return filesOf(world);
}

/** The state worktree as git registers it. @param {string} dir */
function stateWorktree(dir) {
  const entry = git(dir, ['worktree', 'list', '--porcelain']).split('\n\n').find((block) => block.startsWith(`worktree ${path.join(dir, STATE)}\n`)) ?? '';
  return entry.split('\n').filter((line) => line !== '' && !line.startsWith('HEAD '));
}

/** The repository's local branches, and the config that names any. @param {string} dir */
function branches(dir) {
  return {
    local: git(dir, ['for-each-ref', '--format=%(refname:short)', 'refs/heads']).trim().split('\n'),
    config: spawnSync('git', ['config', '--get-regexp', '^branch\\.'], { cwd: dir, encoding: 'utf8' }).stdout.trim(),
  };
}

/** The worktrees a repository registers, each by its folder from the main checkout's. @param {string} dir */
function worktreesOf(dir) {
  return git(dir, ['worktree', 'list', '--porcelain']).split('\n').filter((line) => line.startsWith('worktree '))
    .map((line) => path.relative(main, line.slice('worktree '.length))).sort();
}

/** @param {string} dir @param {string} rel */
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
/** @param {string} dir @param {string} rel */
const readJson = (dir, rel) => JSON.parse(read(dir, rel));
/** Write `content` at `rel` in the main checkout, an object as JSON. @param {string} rel @param {unknown} content */
const put = (rel, content) => createFile(main, rel, typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`);
/** A process that has ended. */
const gonePid = () => /** @type {number} */ (spawnSync('true').pid);
/** The file at `file` aged `ms` and a minute more. @param {string} file @param {number} ms */
function agedPast(file, ms) {
  const past = new Date(Date.now() - ms - 60000);
  fs.utimesSync(file, past, past);
}

/** A repository nested in the project at `rel`, with a commit. @param {string} rel */
function nested(rel) {
  const dir = initRepo(path.join(main, rel));
  createFile(dir, 'README.md', `# ${rel}\n`);
  commitCode(dir, rel);
  return dir;
}

/** A repository nested in the project as a gitlink, its checkout populated, as `git submodule add` leaves one. @param {string} rel */
function gitlinked(rel) {
  const source = initRepo(path.join(world, `${rel}-source`));
  createFile(source, 'README.md', `# ${rel}\n`);
  commitCode(source, rel);
  git(main, ['-c', 'protocol.file.allow=always', 'submodule', 'add', '-q', source, rel]);
  commitCode(main, `${rel}, nested`);
  return path.join(main, rel);
}

/** The settings with today's names: the hooks run today's engine, and the rules name today's state and engine. */
const TODAYS_SETTINGS = JSON.parse(JSON.stringify(LEDGER_SETTINGS).split('.claude/skills/ledger-engine/').join('.claude/skills/workflows-engine/'));
TODAYS_SETTINGS.permissions = {
  allow: ['Bash(node .claude/skills/workflows-engine/scripts/engine.cjs:*)', 'Read(.agentic-workflows/**)', 'Read(docs/ledger-notes.md)', 'Read(vendor.ledger/**)'],
  deny: ['Edit(./.agentic-workflows/manifest.json)'],
};

/** The person's own settings, as 0.9.8 left them, and with today's names. */
const LOCAL_SETTINGS = {
  hooks: { SessionStart: [{ hooks: [{ type: 'command', command: 'node "$CLAUDE_PROJECT_DIR/.claude/skills/ledger-engine/scripts/engine.cjs" session resume' }] }] },
  permissions: { allow: ['Read(.ledger/**)', 'Bash(git -C .ledger log:*)'], ask: ['Bash(node .claude/skills/ledger-engine/scripts/engine.cjs boot)'] },
};
const TODAYS_LOCAL = {
  hooks: { SessionStart: [{ hooks: [{ type: 'command', command: `${TODAYS_ENGINE} session resume` }] }] },
  permissions: { allow: ['Read(.agentic-workflows/**)', 'Bash(git -C .ledger log:*)'], ask: ['Bash(node .claude/skills/workflows-engine/scripts/engine.cjs boot)'] },
};

/** The rename stop's screen, naming each thing the move cannot carry. @param {string[]} found */
const renameScreen = (found) => [
  '=== DISPLAY: migration rename stop (emit verbatim as a properties code block (```properties fence)) ===',
  '⚑ The migration can\'t move this project onto the new names yet',
  '',
  '=== DISPLAY: migration rename account (emit verbatim as markdown (not a code block)) ===',
  '> This version keeps the state in `.agentic-workflows/` on `agentic-workflows-state`, and the migration moves it there from `.ledger/` on `ledger-state`. It can\'t carry what\'s below, so nothing has been changed. Each is put right on version 0.9.8, the last under the old names:',
  '>',
  ...found.map((line) => `> - ${line}`),
  '>',
  '> To go back to version 0.9.8, run `npx agntc add leeovery/agentic-workflows@v0.9.8`; its command is `/ledger`. Once each is put right, run `npx agntc add leeovery/agentic-workflows` again, then `/workflows` here.',
  '',
].join('\n');

/** The notice of the remote's old branch, and the GitHub rule protecting it. */
const REMOTE_NOTICE = "origin still holds ledger-state, the state's branch under its old name, and the GitHub rule protecting it: remove both once every clone of this project has moved across.";
/** The notice of the branches made before the update, which still carry 0.9.x's install. */
const BRANCHES_NOTICE = 'Branches made before this update still carry version 0.9.x, so take the update there before working on them.';
/** A move's notice: `sentences`, then the branches made before the update. @param {string[]} sentences */
const noticeOf = (...sentences) => [...sentences, BRANCHES_NOTICE].join(' ');

describe('migration 082 — the move', () => {
  it('moves the state whole, what git ignores in it with it, to .agentic-workflows/ on agentic-workflows-state — its upstream dropped, locked with today\'s reason, the record carried as it stood', () => {
    const tip = git(main, ['rev-parse', 'ledger-state']).trim();

    const res = ran(move(main));

    assert.strictEqual(res.skips, 0);
    assert.ok(!fs.existsSync(path.join(main, '.ledger')), 'nothing left at the old folder');
    assert.deepStrictEqual(stateWorktree(main), [`worktree ${path.join(main, STATE)}`, 'branch refs/heads/agentic-workflows-state', `locked ${LOCK_REASON}`]);
    assert.deepStrictEqual(branches(main), { local: ['agentic-workflows-state', 'main'], config: '' });
    assert.strictEqual(git(main, ['rev-parse', 'agentic-workflows-state']).trim(), tip, 'the branch renamed, its history as it was');
    for (const [rel, content] of Object.entries(IGNORED)) assert.strictEqual(read(main, `${STATE}/${rel}`), content, `${rel} moved with it`);
    assert.strictEqual(read(main, RECORD), RAN_UNDER_LEDGER.map((id) => `${id}\n`).join(''));
    assert.deepStrictEqual(readJson(main, `${STATE}/payments/manifest.json`), PAYMENTS);
    assert.strictEqual(git(path.join(main, STATE), ['status', '--porcelain']), ' M manifest.json\n', 'the manifest\'s edit alone, uncommitted');
  });

  it('takes the project manifest to today\'s names: the GitHub rule gone, the step from before named as the reshape names it, each $LEDGER_ variable in the environment\'s commands named $AGENTIC_WORKFLOWS_, every other field as it was', () => {
    move(main);

    const { github_rule: _rule, ...kept } = LEDGER_MANIFEST;
    assert.deepStrictEqual(readJson(main, `${STATE}/manifest.json`), {
      ...kept,
      environment: {
        ...LEDGER_MANIFEST.environment,
        prepare: [
          { name: 'From before the reshape', when: 'first', note: 'Start the database first.' },
          { name: 'deps', when: 'worktree', command: 'npm ci --cache "$AGENTIC_WORKFLOWS_CACHE" --prefix ${AGENTIC_WORKFLOWS_ROOT}' },
        ],
        verify: { ...LEDGER_MANIFEST.environment.verify, launch: 'npm start -- --data "$AGENTIC_WORKFLOWS_DATA"', evidence: 'cp -r "${AGENTIC_WORKFLOWS_EVIDENCE}" verify/out' },
      },
    });
  });

  it('names in the review\'s check each of the project\'s files a recorded command runs, or in the verify setup\'s place, that reads a LEDGER_ variable, the move leaving them as they are', () => {
    put('verify/drive.sh', '#!/bin/sh\ncurl "$LEDGER_BASE_URL/health"\n');
    put('verify/features.md', '# Features\n');
    put('verify/fixtures/seed.sh', 'echo "${LEDGER_ROOT}"\n');
    put('scripts/unrelated.sh', 'echo $LEDGER_ROOT\n');

    const res = ran(move(main));

    assert.strictEqual(res.handed.verify, 'These files of the project read variables named LEDGER_…, which this version names AGENTIC_WORKFLOWS_…, as the recorded commands now do: verify/drive.sh, verify/fixtures/seed.sh. Rename each variable they read.');
    assert.strictEqual(read(main, 'verify/drive.sh'), '#!/bin/sh\ncurl "$LEDGER_BASE_URL/health"\n');
  });

  it('takes the project\'s own files to today\'s names in place, staging nothing: .gitignore\'s .ledger/ line naming .agentic-workflows/, and both settings files\' hooks and permission rules naming today\'s engine and state, every other rule and key as it was', () => {
    put('.claude/settings.local.json', LOCAL_SETTINGS);

    move(main);

    assert.strictEqual(read(main, '.gitignore'), 'node_modules/\n.agentic-workflows/\n');
    assert.deepStrictEqual(readJson(main, '.claude/settings.json'), TODAYS_SETTINGS);
    assert.ok(TODAYS_SETTINGS.hooks.PreToolUse[0].hooks[0].command.startsWith(TODAYS_ENGINE));
    assert.deepStrictEqual(readJson(main, '.claude/settings.local.json'), TODAYS_LOCAL);
    assert.strictEqual(git(main, ['status', '--porcelain', '--', '.claude/settings.json', '.gitignore']), ' M .claude/settings.json\n M .gitignore\n');
    assert.strictEqual(git(main, ['diff', '--cached', '--name-only']), '');
  });

  it('names .gitignore\'s line ignoring .ledger whole in its own form, or drops it where a line ignores the new folder already; a line that does not ignore it whole stays', () => {
    const cases = [['/.ledger\n\n', '/.agentic-workflows\n\n'], ['.agentic-workflows/\nnode_modules/\n.ledger/\n', '.agentic-workflows/\nnode_modules/\n'], ['.ledger/cache\n!.ledger/\n', '.ledger/cache\n!.ledger/\n']];

    const named = cases.map(([before], i) => {
      const dir = path.join(world, `ignore-${i}`);
      createFile(dir, '.gitignore', before);
      renameIgnoreLine(dir);
      return read(dir, '.gitignore');
    });

    assert.deepStrictEqual(named, cases.map(([, after]) => after));
  });

  it('leaves a settings file that does not parse as it was, its check handed to the review', () => {
    createFile(main, '.claude/settings.json', '{ "hooks": ');
    commitCode(main, 'settings broken');

    const res = ran(move(main));

    assert.strictEqual(read(main, '.claude/settings.json'), '{ "hooks": ');
    assert.strictEqual(res.handed.verify, `${path.join(main, '.claude/settings.json')} does not parse, so it was left naming the engine at .claude/skills/ledger-engine/ and the state at .ledger/: once it parses, name .claude/skills/workflows-engine/ in each hook, and .agentic-workflows/ and workflows-engine in each permission rule.`);
  });

  it('takes the git directories to today\'s names, the repository\'s and a nested one\'s, each worktree\'s among them: exclude lines named today\'s in place, setup markers renamed, transient files gone, and each lock broken as the engine breaks it — a boot lock\'s claim whose holder is gone, a commit lock once five minutes old whatever its pid, a guard or a staged claim beside one once stale — what still stands kept', () => {
    const api = nested('api');
    fs.appendFileSync(path.join(api, '.git/info/exclude'), '/.claude/worktrees/ledger-*/\n');
    const gone = gonePid();
    const files = {
      '.git/ledger-prepared': 'done\n',
      '.git/worktrees/-ledger/ledger-trace-read': 'read\n',
      '.git/ledger-commit.index': 'index',
      '.git/ledger-aside-123.index': 'index',
      '.git/ledger-diff-123.index': 'index',
      '.git/ledger-commit.lock.breaking': '123',
      '.git/ledger-boot.lock.123.tmp': claimOf(123),
      '.git/ledger-boot.lock': claimOf(gone),
      '.git/ledger-commit.lock': commitLockOf(process.pid),
      '.git/worktrees/-ledger/ledger-commit.lock': commitLockOf(gone),
      'api/.git/ledger-preparing': 'part\n',
      'api/.git/ledger-commit.lock': commitLockOf(process.pid),
    };
    for (const [rel, content] of Object.entries(files)) put(rel, content);
    agedPast(path.join(main, '.git/ledger-boot.lock.123.tmp'), io.LOCK_STALE_MS);
    agedPast(path.join(api, '.git/ledger-commit.lock'), 300000);

    move(main);

    const left = (/** @type {string} */ dir) => fs.readdirSync(dir).filter((name) => /^(?:ledger|workflows)-/.test(name)).sort();
    assert.deepStrictEqual(left(path.join(main, '.git')), ['ledger-commit.lock', 'ledger-commit.lock.breaking', 'workflows-prepared']);
    assert.deepStrictEqual(left(path.join(main, '.git/worktrees/-ledger')), ['ledger-commit.lock']);
    assert.deepStrictEqual(left(path.join(api, '.git')), ['workflows-preparing']);
    assert.strictEqual(read(main, '.git/ledger-commit.lock'), files['.git/ledger-commit.lock']);
    assert.match(read(main, '.git/info/exclude'), /^# git ls-files[^]*\n\/\.agentic-workflows\/\n\/\.claude\/worktrees\/workflows-\*\/\n$/);
    assert.match(read(api, '.git/info/exclude'), /^# git ls-files[^]*\n\/\.claude\/worktrees\/workflows-\*\/\n$/);
    for (const dir of [main, api]) assert.ok(!/ledger/.test(read(dir, '.git/info/exclude')), `${dir}'s exclude names nothing of the old names`);
  });

  it('hands back a notice of each remote\'s old branch holding nothing the new one lacks, and the GitHub rule protecting it — none where no remote holds one — and, every time, that branches made before the update still carry 0.9.x', () => {
    const tip = git(main, ['rev-parse', 'ledger-state']).trim();
    const theirs = git(main, ['commit-tree', '-p', tip, '-m', 'theirs', `${tip}^{tree}`]).trim();
    git(main, ['remote', 'add', 'up', bare]);
    git(main, ['update-ref', 'refs/remotes/up/ledger-state', theirs]);

    assert.strictEqual(ran(move(main)).handed.notice, noticeOf(REMOTE_NOTICE));

    const unpushed = ledgerProject(path.join(world, 'unpushed'));
    git(unpushed.bare, ['update-ref', '-d', 'refs/heads/ledger-state']);
    git(unpushed.main, ['update-ref', '-d', 'refs/remotes/origin/ledger-state']);
    assert.deepStrictEqual(ran(move(unpushed.main)).handed, { notice: BRANCHES_NOTICE });
  });

  it('carries a clone holding only the remote\'s ledger-state: its branch made from origin\'s, checked out at .agentic-workflows/, with no upstream', () => {
    const clone = cloneOf(bare, path.join(world, 'clone'));

    const res = ran(move(clone));

    assert.strictEqual(res.skips, 0);
    assert.deepStrictEqual(stateWorktree(clone), [`worktree ${path.join(clone, STATE)}`, 'branch refs/heads/agentic-workflows-state', `locked ${LOCK_REASON}`]);
    assert.deepStrictEqual(branches(clone), { local: ['agentic-workflows-state', 'main'], config: 'branch.main.remote origin\nbranch.main.merge refs/heads/main' });
    assert.strictEqual(git(clone, ['rev-parse', 'agentic-workflows-state']).trim(), git(clone, ['rev-parse', 'origin/ledger-state']).trim());
    assert.deepStrictEqual(readJson(clone, `${STATE}/payments/manifest.json`), PAYMENTS);
  });

  it('relinks a worktree whose link broke — the project folder moved since — before moving it', () => {
    const moved = path.join(world, 'moved');
    fs.renameSync(main, moved);
    git(moved, ['config', 'remote.origin.url', bare]);

    move(moved);

    assert.deepStrictEqual(stateWorktree(moved), [`worktree ${path.join(moved, STATE)}`, 'branch refs/heads/agentic-workflows-state', `locked ${LOCK_REASON}`]);
    assert.strictEqual(git(path.join(moved, STATE), ['rev-parse', '--abbrev-ref', 'HEAD']).trim(), 'agentic-workflows-state');
  });

  it('a run cut short finishes at the next: the worktree moved and nothing else, or everything but the branch\'s rename', () => {
    git(main, ['worktree', 'unlock', '.ledger']);
    git(main, ['worktree', 'move', '.ledger', STATE]);
    const { main: renamedLast } = ledgerProject(path.join(world, 'renamed-last'));
    const lastConfig = { LEDGER_CONFIG_DIR: path.join(world, 'last-ledger-config'), AGENTIC_WORKFLOWS_CONFIG_DIR: path.join(world, 'last-config') };
    move(renamedLast, lastConfig);
    git(renamedLast, ['branch', '-m', 'agentic-workflows-state', 'ledger-state']);

    const finished = [ran(move(main)), ran(move(renamedLast, lastConfig))];

    for (const [dir, res] of /** @type {const} */ ([[main, finished[0]], [renamedLast, finished[1]]])) {
      assert.strictEqual(res.skips, 0);
      assert.deepStrictEqual(stateWorktree(dir), [`worktree ${path.join(dir, STATE)}`, 'branch refs/heads/agentic-workflows-state', `locked ${LOCK_REASON}`]);
      assert.strictEqual(readJson(dir, `${STATE}/manifest.json`).github_rule, undefined);
      assert.deepStrictEqual(readJson(dir, '.claude/settings.json'), TODAYS_SETTINGS);
    }
    assert.strictEqual(finished[1].handed.notice, noticeOf(REMOTE_NOTICE), 'the rule still named, read from the branch');
  });

  it('a run cut short past the branch\'s rename, before the record took it, reports the move its review is owed, marking the code side\'s commit for the main checkout — and once the review\'s commit takes it, nothing', () => {
    move(main);

    assert.deepStrictEqual(pick(ran(move(main))), { updates: 1, skips: 0 });
    assert.ok(fs.existsSync(path.join(main, STATE, '.cache/migrate/code-in-main.json')));

    git(main, ['commit', '-q', '-am', 'chore: the review\'s commit']);
    fs.rmSync(path.join(main, STATE, '.cache/migrate/code-in-main.json'));
    assert.deepStrictEqual(pick(ran(move(main))), { updates: 0, skips: 1 });
  });

  it('reads its own mark as the move awaiting its review where the branch checked out never named the old state or engine, and nothing once the mark is gone', () => {
    createFile(main, '.gitignore', 'node_modules/\n');
    fs.rmSync(path.join(main, '.claude/settings.json'));
    commitCode(main, 'nothing of the old names');
    move(main);

    assert.deepStrictEqual(pick(ran(move(main))), { updates: 1, skips: 0 });

    fs.rmSync(path.join(main, STATE, '.cache/migrate/code-in-main.json'));
    assert.deepStrictEqual(pick(ran(move(main))), { updates: 0, skips: 1 });
  });

  it('leaves a project with nothing of the old names alone: today\'s, and a clone of a remote another clone has moved', () => {
    const { main: todays } = codeProject(path.join(world, 'todays'), { remote: true, state: true });
    git(main, ['branch', '-m', 'ledger-state', 'agentic-workflows-state']);
    git(main, ['push', '-q', 'origin', 'agentic-workflows-state']);
    const clone = cloneOf(bare, path.join(world, 'clone'));
    const before = [todays, clone].map((dir) => ({ files: filesOf(dir), refs: git(dir, ['for-each-ref']) }));

    assert.deepStrictEqual([move(todays), move(clone)].map((res) => pick(ran(res))), [{ updates: 0, skips: 1 }, { updates: 0, skips: 1 }]);
    assert.deepStrictEqual([todays, clone].map((dir) => ({ files: filesOf(dir), refs: git(dir, ['for-each-ref']) })), before);
  });
});

describe('migration 082 — the branch against the remote\'s', () => {
  /** A unit another clone started on the remote's ledger-state. */
  const AUTH = { name: 'auth', work_type: 'feature', status: 'in-progress', created: '2026-12-01' };

  /** A commit on the remote's ledger-state this clone lacks, pushed from another clone; this clone's remote-tracking branch as it was. @returns {string} the remote's tip */
  function pushedElsewhere() {
    const other = cloneOf(bare, path.join(world, 'other'));
    git(other, ['checkout', '-q', 'ledger-state']);
    createFile(other, 'auth/manifest.json', `${JSON.stringify(AUTH, null, 2)}\n`);
    commitCode(other, 'ledger(auth): start');
    git(other, ['push', '-q', 'origin', 'ledger-state']);
    return git(other, ['rev-parse', 'HEAD']).trim();
  }

  it('fetches the remote\'s ledger-state where this clone\'s is behind it, its own remote-tracking branch last fetched before, and moves the state on to it', () => {
    const tip = pushedElsewhere();

    move(main);

    assert.strictEqual(git(main, ['rev-parse', 'agentic-workflows-state']).trim(), tip);
    assert.deepStrictEqual(readJson(main, `${STATE}/auth/manifest.json`), AUTH);
    assert.strictEqual(git(path.join(main, STATE), ['status', '--porcelain']), ' M manifest.json\n');
  });

  it('stops before anything is written where the remote names a tip it cannot send', () => {
    const tip = pushedElsewhere();
    fs.rmSync(path.join(bare, 'objects', tip.slice(0, 2), tip.slice(2)));
    const before = asItStands();

    assert.throws(() => move(main), { message: /^ledger-state could not be fetched from origin, which holds commits this clone lacks, so the state was not moved — start again once it can be fetched: / });
    assert.deepStrictEqual(asItStands(), before);
  });

  /** @type {[string, () => void][]} */
  const diverging = [
    ['each has moved on', () => {
      put('.ledger/notes.md', 'mine\n');
      commitCode(path.join(main, '.ledger'), 'ledger: mine');
    }],
    ['this clone\'s is behind with changes not committed', () => put('.ledger/payments/manifest.json', { ...PAYMENTS, status: 'completed' })],
  ];

  for (const [what, make] of diverging) {
    it(`refuses where ${what}, writing nothing`, () => {
      pushedElsewhere();
      git(main, ['fetch', '-q', 'origin']);
      make();
      const before = asItStands();

      assert.deepStrictEqual(move(main), { refused: { units: [], stopped: ['diverged'] } });
      assert.deepStrictEqual(asItStands(), before);
    });
  }
});

describe('migration 082 — what stands in the way', () => {
  /** @type {[string, () => void, () => string][]} */
  const cases = [
    ['a folder at .agentic-workflows/ that is not the state', () => put(`${STATE}/notes.md`, 'mine\n'),
      () => `${path.join(main, STATE)} is there already, so the state on ledger-state was not moved onto it — move it aside, keeping what it holds, and start again`],
    ['ledger-state checked out in another worktree', () => {
      git(main, ['worktree', 'remove', '--force', '--force', '.ledger']);
      git(main, ['worktree', 'add', '-q', path.join(world, 'peek'), 'ledger-state']);
    }, () => `${path.join(world, 'peek')} has ledger-state checked out, so the state was not moved — remove that worktree, or check out another branch there, and start again`],
  ];

  for (const [what, make, message] of cases) {
    it(`stops with a plain error, before anything is written, where ${what}`, () => {
      make();
      const before = asItStands();

      assert.throws(() => move(main), { message: message() });
      assert.deepStrictEqual(asItStands(), before);
    });
  }
});

describe('migration 082 — the old state\'s lock', () => {
  it('waits out a process of the old version holding the state\'s lock, and leaves no lock behind', () => {
    const holder = sleeper(0.5);
    put('.ledger/.lock', claimOf(holder, startOf(holder)));

    ran(move(main));

    assert.throws(() => process.kill(holder, 0), { code: 'ESRCH' }, 'the move went on once the holder had gone');
    assert.ok(!fs.existsSync(path.join(main, STATE, '.lock')));
  });

  it('takes over a lock whose holder is gone, and leaves no lock behind', () => {
    put('.ledger/.lock', claimOf(gonePid()));

    ran(move(main));

    assert.ok(!fs.existsSync(path.join(main, STATE, '.lock')));
  });

  it('breaks a gone holder\'s lock under the engine\'s guard, healing a guard its breaker left stale', () => {
    put('.ledger/.lock', claimOf(gonePid()));
    put('.ledger/.lock.breaking', '123');
    const stale = new Date(Date.now() - 60000);
    fs.utimesSync(path.join(main, '.ledger/.lock.breaking'), stale, stale);

    ran(move(main));

    assert.deepStrictEqual(fs.readdirSync(path.join(main, STATE)).filter((name) => name.startsWith('.lock')), []);
  });

  it('reads where a claim stands as the engine does: held while its owner runs — a start recorded matching, or none, an empty one read as none — abandoned once its owner is gone or its pid reused; one whose owner cannot be read, a bare pid among them, held until stale; and gone', () => {
    const lock = path.join(world, 'x.lock');
    const state = (/** @type {string} */ record, stale = false) => {
      fs.writeFileSync(lock, record);
      if (stale) agedPast(lock, io.LOCK_STALE_MS);
      return io.claimState(lock, io.LOCK_STALE_MS);
    };

    assert.deepStrictEqual(
      [
        state(claimOf(process.pid, startOf(process.pid))), state(claimOf(process.pid, '')), state(JSON.stringify({ pid: process.pid })),
        state(claimOf(gonePid())), state(claimOf(process.pid, 'Thu Jan  1 00:00:00 2026')),
        state(commitLockOf(gonePid())), state(commitLockOf(gonePid()), true), state(''), state('', true),
      ],
      ['held', 'held', 'held', 'abandoned', 'abandoned', 'held', 'abandoned', 'held', 'abandoned'],
    );
    fs.rmSync(lock);
    assert.strictEqual(io.claimState(lock, io.LOCK_STALE_MS), 'gone');
  });

  it('takes over at once a lock whose pid runs but started after the lock was claimed — a pid reused since', () => {
    const other = sleeper(5);
    put('.ledger/.lock', claimOf(other, 'Thu Jan  1 00:00:00 2026'));

    try {
      ran(move(main));

      assert.doesNotThrow(() => process.kill(other, 0), 'the move went on without waiting');
    } finally {
      process.kill(other);
    }
  });
});

describe('migration 082 — the lock, claimed as the engine claims one', () => {
  /** A claim whose holder no longer runs. */
  const DEAD = JSON.stringify({ pid: 2147483646, pid_start: null });
  /** A claim this test's own process holds. */
  const live = () => claimOf(process.pid, startOf(process.pid));
  /** A claim another live process holds: the one running this suite. */
  const peer = () => claimOf(process.ppid, startOf(process.ppid));
  /** The port, loaded in a contender. */
  const IO = `const io = require(${JSON.stringify(IO_PATH)});`;
  /** The port loaded afresh in this process, its own start time not yet read. @returns {typeof io} */
  function freshIo() {
    const id = require.resolve(IO_PATH);
    const loaded = require.cache[id];
    delete require.cache[id];
    try {
      return require(id);
    } finally {
      require.cache[id] = loaded;
    }
  }
  /** @type {string} */
  let claim;
  beforeEach(() => { claim = path.join(world, '.fill'); });

  it('claims for this process, refuses a second while it holds, and its release frees it', () => {
    const release = io.tryClaimFile(claim);
    assert.ok(release);
    assert.strictEqual(fs.readFileSync(claim, 'utf8'), live());
    assert.strictEqual(io.tryClaimFile(claim), null, 'a live owner holds it');
    release();
    assert.ok(!fs.existsSync(claim));
    assert.deepStrictEqual(fs.readdirSync(world).filter((name) => name.startsWith('.fill')), [], 'no temporary file left beside it');
  });

  it('takes over the claim of an owner that no longer runs', () => {
    fs.writeFileSync(claim, DEAD);
    const release = io.tryClaimFile(claim);
    assert.ok(release);
    assert.strictEqual(fs.readFileSync(claim, 'utf8'), live());
    release();
  });

  it('a claim whose owner cannot be read stands until it is stale', () => {
    fs.writeFileSync(claim, '');
    assert.strictEqual(io.tryClaimFile(claim), null, 'an owner mid-write may be alive');
    agedPast(claim, io.LOCK_STALE_MS);
    const release = io.tryClaimFile(claim);
    assert.ok(release, 'a stale unreadable claim is broken');
    release();
  });

  it('never takes over while another breaker holds the guard', () => {
    fs.writeFileSync(claim, DEAD);
    fs.writeFileSync(`${claim}.breaking`, '1');
    assert.strictEqual(io.tryClaimFile(claim), null);
    assert.strictEqual(fs.readFileSync(claim, 'utf8'), DEAD, 'the dead owner\'s claim is left to the breaker');
  });

  it('a release removes only this process\'s own claim', () => {
    const release = /** @type {() => void} */ (io.tryClaimFile(claim));
    fs.writeFileSync(claim, JSON.stringify({ pid: 1, pid_start: 'another' }));
    release();
    assert.ok(fs.existsSync(claim), 'a claim another took is theirs to release');
  });

  it('gives `ps` PS_TIMEOUT_MS to answer an owner\'s start time, never longer', (t) => {
    const limits = childLimits(t, IO_PATH, (/** @type {typeof io} */ fresh) => {
      fs.writeFileSync(claim, claimOf(process.pid, 'a process before this one'));
      fresh.claimState(claim, fresh.LOCK_STALE_MS);
    });

    assert.deepStrictEqual(limits, [io.PS_TIMEOUT_MS]);
  });

  it('while `ps` fails, a live owner\'s claim stands and a gone owner\'s is still taken over', () => {
    const ps = failingPs(world);
    const theirs = peer();
    fs.writeFileSync(claim, theirs);
    assert.strictEqual(withEnv({ PATH: ps.path }, () => io.tryClaimFile(claim)), null, 'a start time that cannot be read proves nothing');
    assert.strictEqual(fs.readFileSync(claim, 'utf8'), theirs);

    fs.writeFileSync(claim, JSON.stringify({ pid: 2147483646, pid_start: 'gone' }));
    const release = withEnv({ PATH: ps.path }, () => io.tryClaimFile(claim));
    assert.ok(release, 'a pid that is gone needs no start time');
    assert.strictEqual(JSON.parse(fs.readFileSync(claim, 'utf8')).pid, process.pid);
    release();
  });

  it('reads its own start time once: a later claim asks `ps` nothing, and still names it', () => {
    /** @type {() => void} */ (io.tryClaimFile(claim))();
    const ps = failingPs(world);
    const release = /** @type {() => void} */ (withEnv({ PATH: ps.path }, () => io.tryClaimFile(claim)));
    assert.strictEqual(fs.readFileSync(claim, 'utf8'), live());
    release();
    assert.deepStrictEqual(ps.runs(), []);
  });

  it('lets go of a claim made while `ps` failed once `ps` answers again, where it still is and where it was moved, never another\'s: the release compares the claim it made, never a start time read since', () => {
    const real = spawnSync('sh', ['-c', 'command -v ps'], { encoding: 'utf8' }).stdout.trim();
    const bin = fs.mkdtempSync(path.join(world, 'ps-'));
    const failed = path.join(bin, 'failed');
    fs.writeFileSync(path.join(bin, 'ps'), `#!/bin/sh\nif [ ! -e "${failed}" ]; then : > "${failed}"; exit 1; fi\nexec "${real}" "$@"\n`, { mode: 0o755 });
    const fresh = freshIo();
    const moved = path.join(world, 'moved.fill');
    const theirs = peer();

    withEnv({ PATH: `${bin}:${process.env.PATH}` }, () => {
      const release = fresh.claimStateLock(claim, 'the lock');
      assert.strictEqual(JSON.parse(fs.readFileSync(claim, 'utf8')).pid_start, null, 'the claim made while `ps` failed');
      fs.renameSync(claim, moved);
      fs.writeFileSync(claim, theirs);
      release(claim);
      release(moved);
    });

    assert.ok(fs.existsSync(failed), '`ps` failed once');
    assert.deepStrictEqual([fs.existsSync(moved), fs.readFileSync(claim, 'utf8')], [false, theirs], 'the moved claim let go, and another\'s where it was kept');
  });

  it('a claim found gone is made again, never broken: a claim another makes meanwhile is never removed', (t) => {
    const theirs = peer();
    fs.writeFileSync(claim, theirs);
    const unlink = fs.unlinkSync;
    // The owner lets go just as this contender finds the claim taken…
    lockAttempts(t, claim, () => unlink(claim));
    // …and a peer claims in the instant before this contender removes one.
    /** @type {string[]} */
    const removed = [];
    t.mock.method(fs, 'unlinkSync', (/** @type {string} */ file) => {
      if (file === claim) {
        fs.writeFileSync(claim, theirs);
        removed.push(theirs);
      }
      return unlink(file);
    });

    const release = io.tryClaimFile(claim);

    assert.ok(release, 'the claim made again');
    assert.deepStrictEqual(removed, [], 'a claim removed after it was found gone');
    assert.strictEqual(fs.readFileSync(claim, 'utf8'), live());
  });

  it('a claim this contender could not make, though none is there, is made again at once, never broken: a claim another makes in the instant before a removal is kept', (t) => {
    const theirs = peer();
    const link = /** @type {(...args: any[]) => void} */ (fs.linkSync);
    let forced = false;
    t.mock.method(fs, 'linkSync', (/** @type {any[]} */ ...args) => {
      if (args[1] !== claim || forced) return link(...args);
      forced = true;
      throw Object.assign(new Error(`EEXIST: file already exists, link '${args[0]}' -> '${claim}'`), { code: 'EEXIST' });
    });
    /** @type {string[]} */
    const removed = [];
    const unlink = fs.unlinkSync;
    t.mock.method(fs, 'unlinkSync', (/** @type {string} */ file) => {
      if (file === claim) {
        fs.writeFileSync(claim, theirs);
        removed.push(theirs);
      }
      return unlink(file);
    });

    const release = io.tryClaimFile(claim);

    assert.ok(forced && release, 'the claim made again');
    assert.deepStrictEqual(removed, [], 'a claim removed after it was found gone');
    assert.strictEqual(fs.readFileSync(claim, 'utf8'), live());
  });

  it('a claim made by another the moment after this contender found none keeps its claim: never removed, and waited on', (t) => {
    const theirs = peer();
    const link = /** @type {(...args: any[]) => void} */ (fs.linkSync);
    let forced = false;
    // A claim this contender could not make, though none is there…
    t.mock.method(fs, 'linkSync', (/** @type {any[]} */ ...args) => {
      if (args[1] !== claim || forced) return link(...args);
      forced = true;
      throw Object.assign(new Error(`EEXIST: file already exists, link '${args[0]}' -> '${claim}'`), { code: 'EEXIST' });
    });
    // …and another's made just after this contender looked and found it gone.
    const open = /** @type {(...args: any[]) => number} */ (fs.openSync);
    t.mock.method(fs, 'openSync', (/** @type {any[]} */ ...args) => {
      if (args[0] !== claim || args[1] !== 'r' || fs.existsSync(claim)) return open(...args);
      try {
        return open(...args);
      } finally {
        fs.writeFileSync(claim, theirs);
      }
    });
    /** @type {string[]} */
    const removed = [];
    const unlink = fs.unlinkSync;
    t.mock.method(fs, 'unlinkSync', (/** @type {string} */ file) => {
      if (file === claim) removed.push(file);
      return unlink(file);
    });

    assert.strictEqual(io.tryClaimFile(claim), null, 'the other\'s claim waited on');
    assert.ok(forced);
    assert.deepStrictEqual(removed, [], 'a claim removed that was found gone');
    assert.strictEqual(fs.readFileSync(claim, 'utf8'), theirs);
  });

  it('a claim or a lock broken and taken again after a contender judged it abandoned is never broken by that contender: inside the guard it asks again', (t) => {
    const commitLock = path.join(world, 'commit.lock');
    fs.writeFileSync(claim, DEAD);
    fs.writeFileSync(commitLock, String(gonePid()));
    agedPast(commitLock, 300000);
    const theirs = { [claim]: peer(), [commitLock]: String(process.ppid) };
    const open = /** @type {(...args: any[]) => number} */ (fs.openSync);
    /** @type {string[]} */
    const guarded = [];
    // Between the contender's judgment and its guard, a peer breaks the lock and takes it, fresh.
    t.mock.method(fs, 'openSync', (/** @type {any[]} */ ...args) => {
      const lock = String(args[0]).replace(/\.breaking$/, '');
      if (args[0] === `${lock}.breaking` && Object.hasOwn(theirs, lock) && !guarded.includes(lock)) {
        guarded.push(lock);
        fs.unlinkSync(lock);
        fs.writeFileSync(lock, theirs[lock]);
      }
      return open(...args);
    });

    assert.strictEqual(io.tryClaimFile(claim), null);
    assert.strictEqual(io.breakStaleLockFile(commitLock, 300000), false);
    assert.deepStrictEqual(guarded, [claim, commitLock], 'the contender went on to break each lock it judged abandoned, once');
    assert.deepStrictEqual([claim, commitLock].map((lock) => fs.readFileSync(lock, 'utf8')), [theirs[claim], theirs[commitLock]], 'the peer\'s fresh lock broken');
    assert.deepStrictEqual(fs.readdirSync(world).filter((name) => name.endsWith('.breaking')), [], 'a breaker\'s guard left beside the lock');
  });

  it('an abandoned claim another breaker is breaking is waited on as a live one is: a try a retry interval, given up at the deadline', (t) => {
    fs.writeFileSync(claim, DEAD);
    fs.writeFileSync(`${claim}.breaking`, '1');
    const timeoutMs = 4 * io.LOCK_RETRY_MS;
    const most = 2 * (timeoutMs / io.LOCK_RETRY_MS + 1);
    const attempts = lockAttempts(t, claim, (taken) => {
      if (taken > most) throw new Error(`${taken} attempts in ${timeoutMs}ms — a busy wait`);
    });

    assert.throws(() => io.claimStateLock(claim, 'the state\'s lock', timeoutMs), /^Error: timed out waiting for the state's lock at /);
    assert.deepStrictEqual([...new Set(attempts)], ['taken'], 'every attempt found the claim taken');
    assert.deepStrictEqual([fs.readFileSync(claim, 'utf8'), fs.existsSync(`${claim}.breaking`)], [DEAD, true], 'the claim and the breaker\'s guard left as they were');
  });

  it('contenders that each found a dead owner\'s claim race to take it over: exactly one does', async () => {
    fs.writeFileSync(claim, DEAD);
    const reports = await contend(6, [
      IO,
      'const [claim, dead] = process.argv.slice(1);',
      "const sawDead = fs.readFileSync(claim, 'utf8') === dead;",
      'atBarrier();',
      'report({ sawDead, won: io.tryClaimFile(claim) !== null });',
      'untilAllReported();',
    ].join('\n'), [claim, DEAD]);

    assert.deepStrictEqual(reports.map((report) => report.sawDead), reports.map(() => true), 'every contender found the dead owner\'s claim before any took it over');
    assert.strictEqual(reports.filter((report) => report.won).length, 1, `exactly one holder:\n${JSON.stringify(reports)}`);
  });

  it('contenders × holds: never two holders at once, and no holder\'s claim removed from under it', async () => {
    // The race made dense, as the engine's own suite makes it: `ps` off the
    // contenders' PATH, and each removal of the claim slowed.
    const reports = await contend(8, [
      IO,
      'const [claim, holds] = process.argv.slice(1);',
      "const inside = claim + '.inside';",
      'const unlink = fs.unlinkSync;',
      'fs.unlinkSync = (file) => { if (file === claim) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2); return unlink(file); };',
      'let twice = 0; let lost = 0; let taken = 0;',
      'atBarrier();',
      'for (let i = 0; i < Number(holds); i++) {',
      '  let release;',
      '  for (let tries = 1; (release = io.tryClaimFile(claim)) === null; tries++) {',
      '    taken += 1;',
      "    if (tries === 10000) throw new Error('the claim never came free in 10000 tries');",
      '  }',
      "  let alone = true; try { fs.closeSync(fs.openSync(inside, 'wx')); } catch { alone = false; twice += 1; }",
      "  let owner = null; try { owner = JSON.parse(fs.readFileSync(claim, 'utf8')).pid; } catch { /* removed */ }",
      '  if (owner !== process.pid) lost += 1;',
      '  if (alone) unlink(inside);',
      '  release();',
      '}',
      'report({ twice, lost, taken });',
    ].join('\n'), [claim, '40'], { ...process.env, PATH: world });

    const total = (/** @type {string} */ key) => reports.reduce((sum, report) => sum + report[key], 0);
    assert.ok(total('taken') > 0, 'no contender ever found the claim held');
    assert.deepStrictEqual({ twice: total('twice'), lost: total('lost') }, { twice: 0, lost: 0 },
      'holds that found another inside, and holds whose claim was gone or another\'s by their end');
  });
});

describe('migration 082 — this Mac\'s config', () => {
  /**
   * A line kept ahead of the entry `id` in the ledger at `root`, as 0.9.8
   * keeps one, its event of the project `project`.
   * @param {string} id @param {string} root @param {string} [project]
   */
  const keptLine = (id, root, project = LEDGER_MANIFEST.project_id) => `${JSON.stringify({ v: 1, awaits: { ledger: root, entry: id }, event: { id, type: 'call', project } })}\n`;
  /** An event of the project `project` whose append failed, as 0.9.8 keeps one. @param {string} id @param {string|null} [project] */
  const failedLine = (id, project = LEDGER_MANIFEST.project_id) => `${JSON.stringify({ id, type: 'call', project, project_name: 'project' })}\n`;
  /** A waiting trust event in a conversation's folder, on the ledger at `root`. @param {string} folder @param {string} id @param {string} root @param {string} [project] */
  const waiting = (folder, id, root, project) => createFile(folder, `conversations/${id}/trust-pending.jsonl`, keptLine(`e-${id}`, root, project));
  /**
   * The engine landing each event waiting in the new folder `to` at
   * `pending` that it can: a failed one as it is, and one kept ahead of an
   * entry in a ledger `landing` names, as its event; the rest left waiting.
   * @param {string} to @param {string} pending @param {string[]} landing
   */
  const land = (to, pending, landing) => {
    const lines = read(to, pending).split('\n').slice(0, -1).map((line) => [line, JSON.parse(line)]);
    const lands = (/** @type {any} */ value) => !value.awaits || landing.includes(value.awaits.ledger);
    fs.appendFileSync(path.join(to, 'trust.jsonl'), lines.filter(([, value]) => lands(value)).map(([, value]) => `${JSON.stringify(value.event ?? value)}\n`).join(''));
    fs.writeFileSync(path.join(to, pending), lines.filter(([, value]) => !lands(value)).map(([line]) => `${line}\n`).join(''));
  };
  const awaited = (/** @type {string} */ folder, /** @type {string} */ id) => JSON.parse(read(folder, `conversations/${id}/trust-pending.jsonl`)).awaits.ledger;
  /** The notice of the old folder kept. @param {string} from @param {string} to */
  const kept = (from, to) => `This Mac's config was copied from ${from} into ${to}, and ${from} is kept for projects still on version 0.9.x: delete it once none is.`;

  it('copies what the new folder lacks, file by file — a conversation\'s folder merged, each log given the lines it lacks — never changing the old folder; takes each trust event waiting on this project\'s ledger, waiting on its new root, and none of another\'s; gives the record of the person copied today\'s version line; and never touches the released migrations\' folder', () => {
    const from = config.LEDGER_CONFIG_DIR;
    const to = config.AGENTIC_WORKFLOWS_CONFIG_DIR;
    const old = path.join(main, '.ledger');
    createFile(from, 'trust.jsonl', '{"n":1}\n{"n":2}\n{"n":3}\n');
    createFile(from, 'decision-checks.jsonl', '{"d":1}\n');
    createFile(from, 'person.md', '<!-- Ledger: the record of you, version 4 -->\n# Lee\n');
    createFile(from, 'state/x.json', '{}\n');
    createFile(from, 'conversations/shared/booted.json', '{"old":true}\n');
    createFile(from, 'conversations/shared/briefs/b1.md', 'brief\n');
    waiting(from, 'copied', old);
    waiting(from, 'theirs', path.join(world, 'elsewhere/.ledger'), 'Elsewhere');
    createFile(to, 'trust.jsonl', '{"n":1}\n{"mine":1}\n');
    createFile(to, 'decision-checks.jsonl', '{"d":1}\n');
    createFile(to, 'conversations/shared/booted.json', '{"new":true}\n');
    waiting(to, 'elsewhere', path.join(world, 'elsewhere/.agentic-workflows'));
    const source = filesOf(from);

    const res = ran(move(main));

    assert.deepStrictEqual(filesOf(from), source, 'the old folder as it was');
    assert.strictEqual(read(to, 'trust.jsonl'), '{"n":1}\n{"mine":1}\n{"n":2}\n{"n":3}\n');
    assert.strictEqual(read(to, 'decision-checks.jsonl'), '{"d":1}\n');
    assert.strictEqual(read(to, 'person.md'), '<!-- Agentic Workflows: the record of you, version 4 -->\n# Lee\n');
    assert.strictEqual(read(to, 'state/x.json'), '{}\n');
    assert.deepStrictEqual([read(to, 'conversations/shared/booted.json'), read(to, 'conversations/shared/briefs/b1.md')], ['{"new":true}\n', 'brief\n']);
    assert.deepStrictEqual(['copied', 'elsewhere'].map((id) => awaited(to, id)), [path.join(main, STATE), path.join(world, 'elsewhere/.agentic-workflows')]);
    assert.ok(!fs.existsSync(path.join(to, 'conversations/theirs')), 'another project\'s waiting events left to the old engine');
    assert.strictEqual(res.handed.notice, noticeOf(REMOTE_NOTICE, kept(from, to), 'This version reads AGENTIC_WORKFLOWS_CONFIG_DIR, never LEDGER_CONFIG_DIR: set it to keep this version\'s config somewhere else.'));
    assert.deepStrictEqual(fs.readdirSync(/** @type {string} */ (process.env.WORKFLOWS_CONFIG_DIR)), []);
  });

  it('takes the trust log\'s finished lines alone, under the copy\'s lock, waited on while its holder runs, a line its writer left unfinished cut first; merges this project\'s waiting trust events into a conversation\'s held in both, never twice; copies a link as the link it is; and never copies a lock, its guard or a file staged beside its target', () => {
    const from = config.LEDGER_CONFIG_DIR;
    const to = config.AGENTIC_WORKFLOWS_CONFIG_DIR;
    const [old, now] = [path.join(main, '.ledger'), path.join(main, STATE)];
    const event = (/** @type {string} */ id, /** @type {string} */ root) => keptLine(id, root).trimEnd();
    createFile(from, 'trust.jsonl', '{"n":1}\n{"n":2}\n{"n":3');
    createFile(to, 'trust.jsonl', '{"n":1}\n{"mi');
    createFile(from, 'conversations/c1/trust-pending.jsonl', `${event('e1', old)}\n${event('e2', old)}\n`);
    createFile(to, 'conversations/c1/trust-pending.jsonl', `${event('e1', now)}\n${event('e3', path.join(world, 'other/.agentic-workflows'))}\n`);
    for (const rel of ['trust.jsonl.lock', 'x.lock.breaking', '.person.md.123.tmp', 'conversations/c1/trust-pending.jsonl.lock']) createFile(from, rel, '1');
    fs.symlinkSync('/nowhere/at/all', path.join(from, 'credentials.json'));
    const holder = sleeper(0.5);
    createFile(to, 'trust.jsonl.lock', claimOf(holder, startOf(holder)));

    ran(move(main));

    assert.throws(() => process.kill(holder, 0), { code: 'ESRCH' }, 'the copy waited on the log\'s lock');
    assert.strictEqual(read(to, 'trust.jsonl'), '{"n":1}\n{"n":2}\n');
    assert.strictEqual(read(to, 'conversations/c1/trust-pending.jsonl'), `${event('e1', now)}\n${event('e3', path.join(world, 'other/.agentic-workflows'))}\n${event('e2', now)}\n`);
    assert.strictEqual(fs.readlinkSync(path.join(to, 'credentials.json')), '/nowhere/at/all');
    assert.deepStrictEqual(fs.readdirSync(to, { recursive: true }).sort(), ['conversations', 'conversations/c1', 'conversations/c1/trust-pending.jsonl', 'credentials.json', 'trust.jsonl']);
  });

  it('takes from a conversation\'s waiting trust events only this project\'s, each once, however many projects move in turn — one kept ahead of its entry in the project\'s ledger, waiting on its new root, and one whose append failed, stamped with the project\'s id, as it is — never bringing back one another project\'s move took and the engine has since landed', () => {
    const from = config.LEDGER_CONFIG_DIR;
    const to = config.AGENTIC_WORKFLOWS_CONFIG_DIR;
    const pending = 'conversations/c1/trust-pending.jsonl';
    const [a, b, c] = ['a', 'b', 'c'].map((name) => {
      const dir = ledgerProject(path.join(world, name)).main;
      fs.writeFileSync(path.join(dir, '.ledger/manifest.json'), `${JSON.stringify({ ...LEDGER_MANIFEST, project_id: `Project${name}` }, null, 2)}\n`);
      return dir;
    });
    const old = (/** @type {string} */ dir) => path.join(dir, '.ledger');
    const now = (/** @type {string} */ dir) => path.join(dir, STATE);
    const idOf = (/** @type {string} */ dir) => `Project${path.basename(path.dirname(dir))}`;
    const kept = (/** @type {string} */ id, /** @type {string} */ dir) => keptLine(id, old(dir), idOf(dir));
    const repointed = (/** @type {string} */ id, /** @type {string} */ dir) => keptLine(id, now(dir), idOf(dir));
    const waiting = [
      kept('ka', a), failedLine('fa', 'Projecta'), kept('kb', b), failedLine('fb', 'Projectb'), kept('kc', c), failedLine('fc', 'Projectc'),
      keptLine('kz', path.join(world, 'z/.ledger'), 'Projectz'), failedLine('fz', 'Projectz'), failedLine('fn', null),
    ].join('');
    createFile(from, pending, waiting);

    move(a);
    assert.strictEqual(read(to, pending), repointed('ka', a) + failedLine('fa', 'Projecta'));
    land(to, pending, [now(a)]);

    move(b);
    assert.strictEqual(read(to, pending), repointed('kb', b) + failedLine('fb', 'Projectb'), 'a\'s events, landed, never brought back');
    land(to, pending, [now(b)]);

    fs.appendFileSync(path.join(from, pending), kept('kc2', c) + failedLine('fc2', 'Projectc'));
    move(c);
    withEnv(config, () => copyConfig({ oldRoot: old(c), root: now(c), project: 'Projectc' }));
    assert.strictEqual(read(to, pending), repointed('kc', c) + failedLine('fc', 'Projectc') + repointed('kc2', c) + failedLine('fc2', 'Projectc'), 'c\'s events alone, each once');
    assert.strictEqual(read(from, pending), waiting + kept('kc2', c) + failedLine('fc2', 'Projectc'), 'the old folder as it was, a project not moved and none\'s left to the old engine');
  });

  it('takes this project\'s waiting trust events however its clones on this Mac move: one kept ahead of an entry in another clone\'s ledger, or in this one\'s before its folder moved, as it is; and never an event the new trust log holds, landed there since another clone\'s move took it', () => {
    const from = config.LEDGER_CONFIG_DIR;
    const to = config.AGENTIC_WORKFLOWS_CONFIG_DIR;
    const pending = 'conversations/c1/trust-pending.jsonl';
    const second = ledgerProject(path.join(world, 'second')).main;
    const [old, now] = [(/** @type {string} */ dir) => path.join(dir, '.ledger'), (/** @type {string} */ dir) => path.join(dir, STATE)];
    const before = path.join(world, 'before-it-moved/.ledger');
    const waiting = [
      failedLine('f1'), keptLine('k1', old(main)), keptLine('k2', old(second)), keptLine('k3', before), keptLine('kx', old(second), 'Another'),
    ].join('');
    createFile(from, pending, waiting);

    move(main);
    assert.strictEqual(read(to, pending), failedLine('f1') + keptLine('k1', now(main)) + keptLine('k2', old(second)) + keptLine('k3', before));
    land(to, pending, [now(main)]);
    assert.strictEqual(read(to, pending), keptLine('k2', old(second)) + keptLine('k3', before), 'the first clone\'s landed, the rest waiting');

    move(second);
    assert.strictEqual(read(to, pending), keptLine('k2', old(second)) + keptLine('k3', before) + keptLine('k2', now(second)), 'nothing landed taken again, the second clone\'s own waiting on its new root');
    assert.strictEqual(read(from, pending), waiting, 'the old folder as it was');
  });

  it('takes nothing into a conversation\'s folder tidied away before its waiting events\' lock is claimed, going on with the rest', (t) => {
    const from = config.LEDGER_CONFIG_DIR;
    const to = config.AGENTIC_WORKFLOWS_CONFIG_DIR;
    createFile(from, 'conversations/c1/trust-pending.jsonl', failedLine('f1'));
    createFile(from, 'trust.jsonl', '{"n":1}\n');
    const folder = path.join(to, 'conversations/c1');
    const write = /** @type {(...args: any[]) => void} */ (fs.writeFileSync);
    t.mock.method(fs, 'writeFileSync', (/** @type {any[]} */ ...args) => {
      if (String(args[0]).startsWith(path.join(folder, 'trust-pending.jsonl.lock.'))) fs.rmSync(folder, { recursive: true });
      return write(...args);
    });

    withEnv(config, () => copyConfig({ oldRoot: path.join(main, '.ledger'), root: path.join(main, STATE), project: LEDGER_MANIFEST.project_id }));

    assert.deepStrictEqual(fs.readdirSync(to, { recursive: true }).sort(), ['conversations', 'trust.jsonl']);
    assert.strictEqual(read(to, 'trust.jsonl'), '{"n":1}\n');
  });

  it('appends the one-decision check\'s log as the engine does, a whole line at a time, with no lock waited on and nothing cut; and merges a log linked from elsewhere through its link, on either side', () => {
    const from = config.LEDGER_CONFIG_DIR;
    const to = config.AGENTIC_WORKFLOWS_CONFIG_DIR;
    const dotfiles = path.join(world, 'dotfiles');
    createFile(dotfiles, 'ledger-trust.jsonl', '{"n":1}\n{"n":2}\n');
    createFile(dotfiles, 'trust.jsonl', '{"n":1}\n');
    for (const [folder, target] of [[from, 'ledger-trust.jsonl'], [to, 'trust.jsonl']]) {
      fs.mkdirSync(folder, { recursive: true });
      fs.symlinkSync(path.join(dotfiles, target), path.join(folder, 'trust.jsonl'));
    }
    createFile(from, 'decision-checks.jsonl', '{"d":1}\n{"d":2}\n');
    createFile(to, 'decision-checks.jsonl', '{"d":1}\n{"d":');
    const holder = sleeper(5);
    createFile(to, 'decision-checks.jsonl.lock', claimOf(holder, startOf(holder)));

    try {
      ran(move(main));

      assert.doesNotThrow(() => process.kill(holder, 0), 'no lock waited on');
    } finally {
      process.kill(holder);
    }
    assert.strictEqual(read(to, 'decision-checks.jsonl'), '{"d":1}\n{"d":\n{"d":2}\n');
    assert.strictEqual(read(dotfiles, 'trust.jsonl'), '{"n":1}\n{"n":2}\n');
    assert.ok(fs.lstatSync(path.join(to, 'trust.jsonl')).isSymbolicLink(), 'the link kept');
  });

  it('passes a file or a link gone from the old folder after the walk reached it, before it was read, making no folder for it', (t) => {
    const from = config.LEDGER_CONFIG_DIR;
    const to = config.AGENTIC_WORKFLOWS_CONFIG_DIR;
    createFile(from, 'conversations/c9/booted.json', '{}\n');
    fs.mkdirSync(path.join(from, 'conversations/c8'), { recursive: true });
    fs.symlinkSync('/nowhere/at/all', path.join(from, 'conversations/c8/credentials.json'));
    createFile(from, 'state/x.json', '{}\n');
    const vanishing = [path.join(from, 'conversations/c9/booted.json'), path.join(from, 'conversations/c8/credentials.json')];
    for (const name of /** @type {const} */ (['readFileSync', 'readlinkSync'])) {
      const real = /** @type {(...args: any[]) => any} */ (fs[name]);
      t.mock.method(fs, name, (/** @type {any[]} */ ...args) => {
        if (vanishing.includes(args[0])) fs.rmSync(args[0]);
        return real(...args);
      });
    }

    withEnv(config, () => copyConfig({ oldRoot: path.join(main, '.ledger'), root: path.join(main, STATE), project: null }));

    assert.deepStrictEqual(fs.readdirSync(to, { recursive: true }).sort(), ['state', 'state/x.json']);
  });

  it('with no variable naming either folder, copies ~/.config/ledger/ into ~/.config/agentic-workflows/ in the home folder, the old folder kept and the record of the person there already kept as it is; a second copy adds nothing', () => {
    const home = path.join(world, 'home');
    const from = path.join(home, '.config/ledger');
    const to = path.join(home, '.config/agentic-workflows');
    const own = '<!-- Agentic Workflows: the record of you, version 5 -->\n# Lee\n';
    createFile(from, 'person.md', '<!-- Ledger: the record of you, version 4 -->\n# Lee\n');
    createFile(from, 'trust.jsonl', '{"n":1}\n');
    createFile(to, 'person.md', own);
    const env = { HOME: home, LEDGER_CONFIG_DIR: undefined, AGENTIC_WORKFLOWS_CONFIG_DIR: undefined };

    const res = ran(move(main, env));
    withEnv(env, () => copyConfig({ oldRoot: path.join(main, '.ledger'), root: path.join(main, STATE), project: LEDGER_MANIFEST.project_id }));

    assert.deepStrictEqual(Object.keys(filesOf(from)), ['person.md', 'trust.jsonl']);
    assert.deepStrictEqual([read(to, 'person.md'), read(to, 'trust.jsonl')], [own, '{"n":1}\n']);
    assert.strictEqual(res.handed.notice, noticeOf(REMOTE_NOTICE, kept(from, to)));
  });
});

describe('migration 082 — work in flight', () => {
  it('refuses each unit in progress with a task committed under the old names, in any repository of the project and on any branch, writing nothing', () => {
    put('.ledger/payments/manifest.json', { ...PAYMENTS, build: { phase: 1 } });
    put('.ledger/typo/manifest.json', { name: 'typo', work_type: 'quick-fix', status: 'in-progress' });
    commitLedgerTask(main, 'payments-1-2');
    const api = nested('api');
    git(api, ['checkout', '-q', '-b', 'fix/typo']);
    commitLedgerTask(api, 'typo-1-1', 0);
    git(api, ['checkout', '-q', 'main']);
    const before = asItStands();

    assert.deepStrictEqual(move(main), { refused: { units: ['payments', 'typo'], stopped: [] } });
    assert.deepStrictEqual(asItStands(), before);
  });

  it('refuses the reshape part-way under the old names, whatever a remote holds, writing nothing', () => {
    git(main, ['worktree', 'remove', '--force', '--force', '.ledger']);
    git(main, ['branch', '-D', 'ledger-state']);
    git(main, ['worktree', 'add', '-q', '--detach', '.ledger']);
    git(path.join(main, '.ledger'), ['checkout', '-q', '--orphan', 'ledger-state']);
    const before = asItStands();

    assert.deepStrictEqual(move(main), { refused: { units: [], stopped: ['reshape'] } });
    assert.deepStrictEqual(asItStands(), before);
  });

  it('carries every other unit — one approved to build, one building with only tasks from before the reshape, one completed and one cancelled with tasks committed under the old names — the notice naming the cancelled one', () => {
    put('.ledger/payments/manifest.json', { ...PAYMENTS, build: { phase: 1 } });
    put('.ledger/billing/manifest.json', { name: 'billing', work_type: 'feature', status: 'in-progress', build: { position: 'step', done_before: ['billing-1-1', 'billing-1-2'] } });
    put('.ledger/search/manifest.json', { name: 'search', work_type: 'feature', status: 'completed' });
    put('.ledger/typo/manifest.json', { name: 'typo', work_type: 'quick-fix', status: 'cancelled' });
    commitLedgerTask(main, 'search-1-1');
    commitLedgerTask(main, 'typo-1-1');

    const res = ran(move(main));

    assert.strictEqual(res.handed.notice, noticeOf(REMOTE_NOTICE, 'typo was cancelled with tasks committed under the old names: reactivated, it would not find those tasks.'));
    assert.deepStrictEqual(['billing', 'payments', 'search', 'typo'].map((unit) => readJson(main, `${STATE}/${unit}/manifest.json`).status), ['in-progress', 'in-progress', 'completed', 'cancelled']);
  });

  it('carries the refs of the old names, in the repository and a nested one — a cancelled unit\'s and a cancelled quick-fix\'s — each named today\'s at its commit, the old gone', () => {
    put('.ledger/payments/manifest.json', { ...PAYMENTS, status: 'cancelled' });
    put('.ledger/typo/manifest.json', { name: 'typo', work_type: 'quick-fix', status: 'cancelled' });
    const head = git(main, ['rev-parse', 'HEAD']).trim();
    git(main, ['update-ref', 'refs/ledger/aside/typo/typo-1-1', head]);
    const api = nested('api');
    const apiHead = git(api, ['rev-parse', 'HEAD']).trim();
    git(api, ['update-ref', 'refs/ledger/aside/payments/payments-1-1', apiHead]);

    move(main);

    const refs = (/** @type {string} */ dir) => git(dir, ['for-each-ref', '--format=%(refname) %(objectname)', 'refs/ledger/', 'refs/workflows/']);
    assert.deepStrictEqual([refs(main), refs(api)], [`refs/workflows/aside/typo/typo-1-1 ${head}\n`, `refs/workflows/aside/payments/payments-1-1 ${apiHead}\n`]);
  });

  it('carries the layouts: a quick-fix\'s and a one-line task\'s moved to today\'s names, a nested repository\'s worktree in one relinked; a kind\'s taken apart; any other left as it is', () => {
    put('.ledger/typo/manifest.json', { name: 'typo', work_type: 'quick-fix', status: 'in-progress' });
    const api = nested('api');
    const fix = ledgerLayout(main, 'typo', 'fix/typo');
    git(api, ['worktree', 'add', '-q', '-b', 'fix/typo', path.join(fix, 'api')]);
    ledgerLayout(main, 'payments-1.2', 'payments-1-2');
    const scratch = ledgerLayout(main, 'scratch.rebase');
    git(api, ['worktree', 'add', '-q', '--detach', path.join(scratch, 'api')]);
    ledgerLayout(main, 'mine');
    git(main, ['worktree', 'add', '-q', '--detach', path.join(main, '.claude/worktrees/feature-x')]);

    move(main);

    assert.deepStrictEqual(worktreesOf(main), ['', '.agentic-workflows', '.claude/worktrees/feature-x', '.claude/worktrees/ledger-mine', '.claude/worktrees/workflows-payments-1.2', '.claude/worktrees/workflows-typo']);
    assert.deepStrictEqual(worktreesOf(api), ['.claude/worktrees/workflows-typo/api', 'api']);
    assert.ok(!fs.existsSync(scratch));
    const moved = path.join(main, '.claude/worktrees/workflows-typo');
    assert.deepStrictEqual([moved, path.join(moved, 'api')].map((dir) => git(dir, ['rev-parse', '--abbrev-ref', 'HEAD']).trim()), ['fix/typo', 'fix/typo']);
  });

  it('carries layouts holding a nested repository\'s checkout the project holds as a gitlink, which git will not move or remove: a quick-fix\'s renamed on disk, it and the nested worktree in it relinked; a kind\'s taken apart; a held merge\'s the same as a layout; and one a run cut short renamed, relinked at the next, its registration naming it through a linked folder', () => {
    put('.ledger/typo/manifest.json', { name: 'typo', work_type: 'quick-fix', status: 'in-progress' });
    const api = gitlinked('api');
    const fix = ledgerLayout(main, 'typo', 'fix/typo');
    git(api, ['worktree', 'add', '-q', '-b', 'fix/typo', path.join(fix, 'api')]);
    const scratch = ledgerLayout(main, 'scratch.rebase');
    git(api, ['worktree', 'add', '-q', '--detach', path.join(scratch, 'api')]);
    git(main, ['branch', 'feature/payments']);
    const held = holdLedgerMerge(main, 'feature/payments');
    git(api, ['worktree', 'add', '-q', '--detach', path.join(held, 'api')]);
    fs.renameSync(ledgerLayout(main, 'payments-1.3', 'payments-1-3'), path.join(main, '.claude/worktrees/workflows-payments-1.3'));
    fs.symlinkSync(main, path.join(world, 'alias'));
    const registration = path.join(main, '.git/worktrees/ledger-payments-1.3/gitdir');
    fs.writeFileSync(registration, fs.readFileSync(registration, 'utf8').split(main).join(path.join(world, 'alias')));
    assert.throws(() => git(main, ['worktree', 'move', fix, path.join(world, 'elsewhere')]), /submodules/, 'git refuses to move such a layout');

    move(main);

    assert.deepStrictEqual(worktreesOf(main), ['', '.agentic-workflows', '.claude/worktrees/workflows-payments-1.3', '.claude/worktrees/workflows-typo', '.git/workflows/feature-payments.merging']);
    assert.deepStrictEqual(worktreesOf(api), ['.claude/worktrees/workflows-typo/api', '.git/modules/api', '.git/workflows/feature-payments.merging/api']);
    assert.ok(!fs.existsSync(scratch) && !fs.existsSync(path.join(main, '.git/ledger')));
    const moved = path.join(main, '.claude/worktrees/workflows-typo');
    assert.deepStrictEqual([moved, path.join(moved, 'api')].map((dir) => git(dir, ['rev-parse', '--abbrev-ref', 'HEAD']).trim()), ['fix/typo', 'fix/typo']);
    assert.strictEqual(git(path.join(main, '.claude/worktrees/workflows-payments-1.3'), ['rev-parse', '--abbrev-ref', 'HEAD']).trim(), 'payments-1-3');
  });

  it('carries the merges stopped part-way: the state\'s, each of its files named today\'s with what it holds; and what a remedy keeps in the git directory — a merge into a unit\'s own branch held for its conflicts moved from ledger/ to workflows/ and its record named today\'s, a registration whose folder is gone unregistered, anything else there moved whole — reporting nothing once nothing is left', () => {
    for (const [name, content] of Object.entries(LEDGER_STATE_MERGE)) put(`.git/worktrees/-ledger/${name}`, content);
    git(main, ['branch', 'feature/payments']);
    holdLedgerMerge(main, 'feature/payments');
    git(main, ['branch', 'feature/gone']);
    fs.rmSync(holdLedgerMerge(main, 'feature/gone'), { recursive: true, force: true });
    put('.git/ledger/notes/left.txt', 'left\n');

    move(main);

    const merging = Object.entries(filesOf(path.join(main, '.git/worktrees/-ledger'))).filter(([rel]) => /merg/.test(rel));
    assert.deepStrictEqual(Object.fromEntries(merging), Object.fromEntries(Object.entries(LEDGER_STATE_MERGE).map(([name, content]) => [name.replace(/^ledger-/, 'workflows-'), content])));
    const held = path.join(main, '.git/workflows/feature-payments.merging');
    assert.ok(!fs.existsSync(path.join(main, '.git/ledger')));
    assert.strictEqual(git(held, ['rev-parse', 'HEAD']).trim(), git(main, ['rev-parse', 'feature/payments']).trim());
    const own = path.resolve(held, git(held, ['rev-parse', '--git-dir']).trim());
    assert.deepStrictEqual(readJson(own, 'workflows-merging.json'), { branch: 'feature/payments', then: 'land' });
    assert.ok(!fs.existsSync(path.join(own, 'ledger-merging.json')));
    assert.deepStrictEqual(worktreesOf(main).filter((at) => at.startsWith('.git')), ['.git/workflows/feature-payments.merging']);
    assert.strictEqual(read(main, '.git/workflows/notes/left.txt'), 'left\n');
    assert.strictEqual(carryRemedies(repositoriesOf(main)), false, 'nothing left to carry');
  });
});

describe('migration 082 — boot (real scripts)', () => {
  /** Boot's environment: the test's config folders, in a conversation of its own. */
  const env = () => ({ ...config, CLAUDE_CODE_SESSION_ID: 'renaming' });
  const MESSAGE = "chore: apply Agentic Workflows' migrations";

  it('goes to the migrations, the move run first — no lost stop, no fresh state — and ends at the review, whose yes commits the state and the project\'s own files; the next boot boots clean, nothing left to commit; and a clone made since boots onto the new branch, the remote\'s old one read as the state\'s own line, never as code', () => {
    const first = ok(main, ['boot'], { env: env() });

    assert.strictEqual(first.state, 'ready');
    assert.ok(first.gates.includes('migration-review'));
    assert.deepStrictEqual([first.migrations.changed, first.migrations.ran, first.migrations.notices.map((/** @type {{id: string}} */ told) => told.id)], [true, 1, ['082']]);
    assert.strictEqual(readJson(main, `${STATE}/manifest.json`).project_id, LEDGER_MANIFEST.project_id, 'the state carried, never made afresh');
    assert.strictEqual(read(main, RECORD), [...RAN_UNDER_LEDGER, '082'].map((id) => `${id}\n`).join(''));
    assert.strictEqual(git(main, ['diff', '--cached', '--name-only']), '', 'nothing staged');
    assert.match(read(main, '.git/info/exclude'), /# git ls-files[^]*\n\/\.claude\/worktrees\/workflows-\*\/\n\/\.agentic-workflows\/\n$/, 'the exclude file\'s lines named today\'s, none twice');

    const committed = ok(main, ['commit', '--migrations', '-m', MESSAGE], { env: env() });

    assert.strictEqual(typeof committed.committed, 'string');
    assert.strictEqual(git(main, ['show', '--name-only', '--format=', 'HEAD']), '.claude/settings.json\n.gitignore\n');
    assert.strictEqual(git(path.join(main, STATE), ['status', '--porcelain']), '');

    const next = ok(main, ['boot'], { env: env() });

    assert.deepStrictEqual([next.state, next.migrations.changed, next.migrations.ran, next.warnings], ['ready', false, 0, []]);
    assert.ok(!next.gates.includes('migration-review'));
    assert.strictEqual(git(bare, ['rev-parse', 'agentic-workflows-state']), git(main, ['rev-parse', 'agentic-workflows-state']), 'the remote holds the new branch');
    assert.strictEqual(git(bare, ['rev-parse', 'ledger-state']), git(main, ['rev-parse', 'origin/ledger-state']), 'and the old, for the person to remove');
    assert.strictEqual(read(main, '.gitignore'), 'node_modules/\n.agentic-workflows/\n');
    assert.strictEqual(git(main, ['status', '--porcelain', '--', '.gitignore', '.claude']), '', 'nothing of the code side left to commit');

    const fresh = cloneOf(bare, path.join(world, 'fresh'));
    const cloned = ok(fresh, ['boot'], { env: env() });

    assert.deepStrictEqual([cloned.state, cloned.migrations.ran], ['ready', 0]);
    assert.strictEqual(readJson(fresh, `${STATE}/manifest.json`).project_id, LEDGER_MANIFEST.project_id);
  });

  it('booted from a linked worktree of the code, moves the main checkout\'s project folder, and the review — read and answered there — commits the main checkout\'s own files', () => {
    const linked = path.join(world, 'linked');
    git(main, ['worktree', 'add', '-q', '-b', 'feature', linked]);

    const first = ok(linked, ['boot'], { env: env() });

    assert.ok(first.gates.includes('migration-review'));
    assert.strictEqual(ok(linked, ['migrate', 'review'], { env: env() }).code, main);

    ok(linked, ['commit', '--migrations', '-m', MESSAGE], { env: env() });

    assert.strictEqual(git(main, ['log', '-1', '--format=%s']).trim(), MESSAGE);
    assert.strictEqual(git(main, ['show', '--name-only', '--format=', 'HEAD']), '.claude/settings.json\n.gitignore\n');
    assert.strictEqual(git(main, ['status', '--porcelain', '--', '.gitignore', '.claude']), '');
    assert.ok(!fs.existsSync(path.join(main, STATE, '.cache/migrate/code-in-main.json')), 'the mark gone once the commit landed');
  });

  it('a clone whose remote-tracking branches predate the old state\'s branch goes to the move, never a state set up afresh', () => {
    const stale = cloneOf(bare, path.join(world, 'stale'));
    git(stale, ['update-ref', '-d', 'refs/remotes/origin/ledger-state']);

    const res = ok(stale, ['boot'], { env: env() });

    assert.deepStrictEqual([res.state, res.migrations.ran], ['ready', 1]);
    assert.ok(res.gates.includes('migration-review'));
    assert.strictEqual(readJson(stale, `${STATE}/manifest.json`).project_id, LEDGER_MANIFEST.project_id);
    assert.strictEqual(git(stale, ['rev-parse', 'agentic-workflows-state']), git(bare, ['rev-parse', 'ledger-state']));
  });

  it('stops at the rename stop where the move cannot carry what is in flight, writing nothing but the exclude line, the conversation unstamped; the stop\'s screen says what puts it right', () => {
    put('.ledger/payments/manifest.json', `${JSON.stringify({ ...PAYMENTS, build: { phase: 1 } })}\n`);
    commitLedgerTask(main, 'payments-1-1');
    const before = asItStands();
    const exclude = path.relative(world, path.join(main, '.git/info/exclude'));

    const res = ok(main, ['boot'], { env: env() });

    assert.deepStrictEqual(res, {
      ok: true, state: 'rename', units: ['payments'], stopped: [],
      stop: { marker: 'Migration', surface: 'migration-rename-stop', args: ['--unit', 'payments'], next: null },
      warnings: [],
    });
    assert.deepStrictEqual(asItStands(), { ...before, [exclude]: `${before[exclude]}/.agentic-workflows/\n` });
    assert.ok(!fs.existsSync(path.join(config.AGENTIC_WORKFLOWS_CONFIG_DIR, 'conversations/renaming/booted.json')));

    assert.strictEqual(output(main, ['render', res.stop.surface, ...res.stop.args], { env: env() }), renameScreen([
      'Payments has tasks committed under the old names and isn\'t finished: finish it, or cancel it, there.',
    ]));
  });

  it('the rename stop\'s screen says what puts each thing right, by the facts boot hands it — refusing facts that are not the refusal\'s', () => {
    assert.strictEqual(output(main, ['render', 'migration-rename-stop', '--unit', 'auth-flow', '--stopped', 'reshape', '--stopped', 'diverged']), renameScreen([
      'Auth Flow has tasks committed under the old names and isn\'t finished: finish it, or cancel it, there.',
      'The move onto `ledger-state` stopped part-way: run `/ledger` there to finish it.',
      '`ledger-state` has moved on here and on the remote both: run `/ledger` there to bring them together.',
    ]));
    assert.deepStrictEqual([[], ['--stopped', 'merge'], ['--unit', '']].map((facts) => refuses(main, ['render', 'migration-rename-stop', ...facts]).error), [
      'render migration-rename-stop: names what the move cannot carry, each by a --unit or --stopped of its own',
      'render migration-rename-stop: --stopped is reshape, diverged, as boot\'s rename stop answers it, got "merge"',
      'render migration-rename-stop: each --unit names a unit in progress',
    ]);
  });

  it('finishes a move cut short at the next boot: the worktree moved, nothing else', () => {
    git(main, ['worktree', 'unlock', '.ledger']);
    git(main, ['worktree', 'move', '.ledger', STATE]);

    const res = ok(main, ['boot'], { env: env() });

    assert.deepStrictEqual([res.state, res.migrations.ran], ['ready', 1]);
    assert.deepStrictEqual(stateWorktree(main), [`worktree ${path.join(main, STATE)}`, 'branch refs/heads/agentic-workflows-state', `locked ${LOCK_REASON}`]);
    assert.deepStrictEqual(readJson(main, '.claude/settings.json').permissions, TODAYS_SETTINGS.permissions);
  });

  /** The project moved, the review answered yes, the new branch pushed. */
  function moved() {
    ok(main, ['boot'], { env: env() });
    ok(main, ['commit', '--migrations', '-m', MESSAGE], { env: env() });
  }

  it('restores a moved clone\'s state branch lost under its folder from the remote, never taking it for the reshape under way — the remote\'s old branch read as the state\'s own line', () => {
    moved();
    const tip = git(main, ['rev-parse', 'agentic-workflows-state']).trim();
    git(main, ['update-ref', '-d', 'refs/heads/agentic-workflows-state']);

    const res = ok(main, ['boot'], { env: env() });

    assert.deepStrictEqual([res.state, res.migrations.ran], ['ready', 0]);
    assert.strictEqual(git(main, ['rev-parse', 'agentic-workflows-state']).trim(), tip);
  });

  it('catches a moved clone up with a state another clone started again on the remote — the remote\'s old branch read as the state\'s own line, never as code', () => {
    moved();
    const other = cloneOf(bare, path.join(world, 'other'));
    git(other, ['checkout', '-q', 'agentic-workflows-state']);
    git(other, ['checkout', '-q', '--orphan', 'again']);
    git(other, ['rm', '-rqf', '.']);
    createFile(other, 'notes.md', '# Started again\n');
    commitCode(other, 'ledger: start again');
    git(other, ['checkout', '-q', 'agentic-workflows-state']);
    git(other, ['merge', '-q', '--allow-unrelated-histories', '-m', 'ledger: merge the line started again', 'again']);
    git(other, ['push', '-q', 'origin', 'agentic-workflows-state']);
    const theirs = git(other, ['rev-parse', 'HEAD']).trim();

    const res = ok(main, ['boot'], { env: env() });

    assert.strictEqual(res.state, 'ready');
    assert.doesNotThrow(() => git(main, ['merge-base', '--is-ancestor', theirs, 'agentic-workflows-state']), 'the remote\'s line taken in');
  });

  it('reads only a state\'s branch by its exact name, today\'s or Ledger\'s, as the state\'s own line, a remote\'s by the remote\'s own name, never a code branch whose name ends in it', () => {
    const refsOf = (/** @type {string} */ branch) => [
      `refs/heads/${branch}`, `refs/remotes/origin/${branch}`, `refs/remotes/up/stream/${branch}`,
      `refs/heads/fix/${branch}`, `refs/remotes/origin/feat/${branch}`, `refs/remotes/origin/my-${branch}`, `refs/remotes/gone/${branch}`,
    ];
    const repo = initRepo(path.join(world, 'refs'));
    createFile(repo, 'README.md', '# refs\n');
    commitCode(repo, 'code');
    for (const remote of ['origin', 'up/stream']) git(repo, ['remote', 'add', remote, bare]);
    const orphan = git(repo, ['commit-tree', '4b825dc642cb6eb9a060e54bf8d69288fbee4904', '-m', 'state']).trim();
    /** The code branch a line held only at `ref` shares a commit with, as the engine reads it. @param {string} ref */
    const sharing = (ref) => {
      git(repo, ['update-ref', ref, orphan]);
      try {
        return codeBranchSharing(path.join(repo, STATE), orphan);
      } finally {
        git(repo, ['update-ref', '-d', ref]);
      }
    };
    const asCode = (/** @type {string} */ branch) => [null, null, null, `fix/${branch}`, `origin/feat/${branch}`, `origin/my-${branch}`, `gone/${branch}`];

    assert.deepStrictEqual(refsOf('ledger-state').map((ref) => isLedgerStateRef(ref, ['origin', 'up/stream'])), [true, true, true, false, false, false, false]);
    for (const branch of ['agentic-workflows-state', 'ledger-state']) assert.deepStrictEqual(refsOf(branch).map(sharing), asCode(branch), branch);
  });

  it('brings a move cut short past the branch\'s rename, the record without it, to its review at the next boot', () => {
    move(main);

    const res = ok(main, ['boot'], { env: env() });

    assert.deepStrictEqual([res.state, res.migrations.changed, res.migrations.ran], ['ready', true, 1]);
    assert.ok(res.gates.includes('migration-review'));
  });
});

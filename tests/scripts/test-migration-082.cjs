'use strict';

//
// Tests for migration 082: rename-from-ledger (.cjs)
//
// The move off Ledger's names, driven in process against a project on
// them (ledger-names-world.cjs): the state worktree moved whole from
// `.ledger/` to `.agentic-workflows/`, what git ignores in it with it, its
// branch renamed `agentic-workflows-state` with no upstream, locked with
// today's reason, the record carried as it stood; the project manifest's
// GitHub rule gone, its step from before named as the reshape names it, its
// commands' `$LEDGER_` variables named `$AGENTIC_WORKFLOWS_`; the code
// tree's `.gitignore` line and its settings' hooks and permission rules
// taken to today's names, nothing staged, a settings file that does not
// parse left with a check for the review; the git directories' exclude
// lines, setup markers and transient files, the repository's and a nested
// one's; this Mac's config moved entry by entry, the old folder gone once
// empty, waiting trust events repointed and the person's record's version
// line rewritten; the notices; a clone holding the remote's branch alone
// carried; a broken link relinked; a run cut short finished by the next;
// and a project with nothing of those names left alone. It refuses,
// writing nothing, while work under them is in flight, each kind by its
// fact.
//
// Then boot, the repo's real scripts: a project on those names goes to the
// migrations, the move run first — never the lost stop, never a fresh
// state — and ends at the migrations' review, whose yes commits the state
// and the project's own files, and the next boot pushes the new branch and
// boots clean; its refusal stops boot with what is in flight, nothing
// written but the exclude line, its screen naming each, and refusing facts
// that are not the refusal's; and a move cut short finishes at the next
// boot.
//
// Every config folder a run reads is the test's own, never the machine's.
//
// Layer: migration. World: a project on Ledger's names beside its bare
// remote, made once per run and copied for each test.
// Budget: 8 s — boot is driven end to end through the real runner, a child
// process per boot.
//

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const { git, initRepo, createFile, commitCode, cloneOf, withEnv, codeProject, ok, output, refuses, cleanupFixture } = require('./engine-harness.cjs');
const { RAN_UNDER_LEDGER, LEDGER_SETTINGS, LEDGER_MANIFEST, PAYMENTS, IGNORED, ledgerProject } = require('./ledger-names-world.cjs');
const MIGRATION = require('../../skills/workflows-migrate/scripts/migrations/082-rename-from-ledger.cjs');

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

/** Every file under `dir`, by its path from there, with its text. @param {string} dir @returns {Record<string, string>} */
function filesOf(dir) {
  if (!fs.existsSync(dir)) return {};
  return Object.fromEntries(fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).sort()
    .filter((rel) => fs.statSync(path.join(dir, rel)).isFile())
    .map((rel) => [rel, fs.readFileSync(path.join(dir, rel), 'utf8')]));
}

/** What a run that writes nothing leaves as it was: every file of the project's, its git directory's among them, and of each config folder. */
function asItStands() {
  return { project: filesOf(main), ...Object.fromEntries(Object.values(config).map((folder) => [folder, filesOf(folder)])) };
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

/** @param {string} dir @param {string} rel */
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
/** @param {string} dir @param {string} rel */
const readJson = (dir, rel) => JSON.parse(read(dir, rel));

/** The settings with today's names: the hooks run today's engine, and the rules name today's state and engine. */
const TODAYS_SETTINGS = JSON.parse(JSON.stringify(LEDGER_SETTINGS).split('.claude/skills/ledger-engine/').join('.claude/skills/workflows-engine/'));
TODAYS_SETTINGS.permissions = {
  allow: ['Bash(node .claude/skills/workflows-engine/scripts/engine.cjs:*)', 'Read(.agentic-workflows/**)', 'Read(docs/ledger-notes.md)', 'Read(vendor.ledger/**)'],
  deny: ['Edit(./.agentic-workflows/manifest.json)'],
};

/** The rename stop's screen, naming each line in flight. @param {string[]} inFlight */
const renameScreen = (inFlight) => [
  '=== DISPLAY: migration rename stop (emit verbatim as a properties code block (```properties fence)) ===',
  '⚑ The migration can\'t run while work under the old names is in flight',
  '',
  '=== DISPLAY: migration rename account (emit verbatim as markdown (not a code block)) ===',
  '> This version keeps the state in `.agentic-workflows/` on `agentic-workflows-state`, and the migration moves it there from `.ledger/` on `ledger-state`. Work part-way through can\'t be moved, so nothing has been changed. In flight:',
  '>',
  ...inFlight.map((line) => `> - ${line}`),
  '>',
  '> Finish that work on version 0.9.8, which still has the old names, then update and run `/workflows` here again.',
  '',
].join('\n');

/** The notice of the remote's old branch, and the GitHub rule protecting it. */
const REMOTE_NOTICE = "origin still holds ledger-state, the state's branch under its old name, and the GitHub rule protecting it: remove both once every clone of this project has moved across.";

describe('migration 082 — the move', () => {
  it('moves the state whole, what git ignores in it with it, to .agentic-workflows/ on agentic-workflows-state — its upstream dropped, locked with today\'s reason, the record carried as it stood', () => {
    const tip = git(main, ['rev-parse', 'ledger-state']).trim();

    const res = move(main);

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

  it('takes the project\'s own files to today\'s names, staging nothing: .gitignore without its .ledger/ line, the settings\' hooks and permission rules naming today\'s engine and state, every other rule and key as it was; a .gitignore holding nothing else goes', () => {
    move(main);

    assert.strictEqual(read(main, '.gitignore'), 'node_modules/\n');
    assert.deepStrictEqual(readJson(main, '.claude/settings.json'), TODAYS_SETTINGS);
    assert.ok(TODAYS_SETTINGS.hooks.PreToolUse[0].hooks[0].command.startsWith(TODAYS_ENGINE));
    assert.strictEqual(git(main, ['status', '--porcelain', '--', '.claude', '.gitignore']), ' M .claude/settings.json\n M .gitignore\n');
    assert.strictEqual(git(main, ['diff', '--cached', '--name-only']), '');

    const { main: alone } = ledgerProject(path.join(world, 'alone'));
    createFile(alone, '.gitignore', '/.ledger\n\n');
    commitCode(alone, 'the state ignored alone');
    move(alone, { ...config, AGENTIC_WORKFLOWS_CONFIG_DIR: path.join(world, 'alone-config') });
    assert.ok(!fs.existsSync(path.join(alone, '.gitignore')));
  });

  it('leaves a settings file that does not parse as it was, its check handed to the review', () => {
    createFile(main, '.claude/settings.json', '{ "hooks": ');
    commitCode(main, 'settings broken');

    const res = move(main);

    assert.strictEqual(read(main, '.claude/settings.json'), '{ "hooks": ');
    assert.strictEqual(res.handed?.verify, `${path.join(main, '.claude/settings.json')} does not parse, so it was left naming the engine at .claude/skills/ledger-engine/ and the state at .ledger/: once it parses, name .claude/skills/workflows-engine/ in each hook, and .agentic-workflows/ and workflows-engine in each permission rule.`);
  });

  it('clears the git directories of the old names, the repository\'s and a nested one\'s: exclude lines gone, setup markers named today\'s, transient files gone, and a lock whose holder still runs kept', () => {
    const api = initRepo(path.join(main, 'api'));
    createFile(api, 'README.md', '# API\n');
    commitCode(api, 'api');
    fs.appendFileSync(path.join(api, '.git/info/exclude'), '/.claude/worktrees/ledger-*/\n');
    const gone = spawnSync('true').pid;
    const files = {
      '.git/ledger-prepared': 'done\n',
      '.git/worktrees/-ledger/ledger-trace-read': 'read\n',
      '.git/ledger-commit.index': 'index',
      '.git/ledger-aside-123.index': 'index',
      '.git/ledger-boot.lock': JSON.stringify({ pid: gone, pid_start: 'Thu Jan  1 00:00:00 2026' }),
      '.git/ledger-commit.lock': JSON.stringify({ pid: process.pid, pid_start: 'now' }),
      'api/.git/ledger-preparing': 'part\n',
    };
    for (const [rel, content] of Object.entries(files)) createFile(main, rel, content);

    move(main);

    const left = (/** @type {string} */ dir) => fs.readdirSync(dir).filter((name) => /^(?:ledger|workflows)-/.test(name)).sort();
    assert.deepStrictEqual(left(path.join(main, '.git')), ['ledger-commit.lock', 'workflows-prepared']);
    assert.deepStrictEqual(left(path.join(main, '.git/worktrees/-ledger')), []);
    assert.deepStrictEqual(left(path.join(api, '.git')), ['workflows-preparing']);
    assert.strictEqual(read(main, '.git/ledger-commit.lock'), files['.git/ledger-commit.lock']);
    for (const dir of [main, api]) assert.ok(!/ledger/.test(read(dir, '.git/info/exclude')), `${dir}'s exclude names nothing of the old names`);
    assert.match(read(main, '.git/info/exclude'), /^# git ls-files/, 'the rest of the file as it was');
  });

  it('hands back a notice of what is left for the person: the remote\'s old branch and the GitHub rule protecting it, and LEDGER_CONFIG_DIR, which this version no longer reads — none where neither is so', () => {
    assert.strictEqual(move(main).handed?.notice, `${REMOTE_NOTICE} LEDGER_CONFIG_DIR is set, which this version no longer reads: this Mac's config was moved to ${config.AGENTIC_WORKFLOWS_CONFIG_DIR}; to keep it elsewhere, move it there and set AGENTIC_WORKFLOWS_CONFIG_DIR to that folder.`);

    const { main: unpushed } = ledgerProject(path.join(world, 'unpushed'));
    git(unpushed, ['update-ref', '-d', 'refs/remotes/origin/ledger-state']);
    const home = path.join(world, 'home');
    assert.deepStrictEqual(move(unpushed, { HOME: home, LEDGER_CONFIG_DIR: undefined, AGENTIC_WORKFLOWS_CONFIG_DIR: undefined }).handed, {});
  });

  it('carries a clone holding only the remote\'s ledger-state: its branch made from origin\'s, checked out at .agentic-workflows/, with no upstream', () => {
    const clone = cloneOf(bare, path.join(world, 'clone'));

    const res = move(clone);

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

    const finished = [move(main), move(renamedLast, lastConfig)];

    for (const [dir, res] of [[main, finished[0]], [renamedLast, finished[1]]]) {
      assert.strictEqual(/** @type {{skips: number}} */ (res).skips, 0);
      assert.deepStrictEqual(stateWorktree(dir), [`worktree ${path.join(dir, STATE)}`, 'branch refs/heads/agentic-workflows-state', `locked ${LOCK_REASON}`]);
      assert.strictEqual(readJson(dir, `${STATE}/manifest.json`).github_rule, undefined);
      assert.deepStrictEqual(readJson(dir, '.claude/settings.json'), TODAYS_SETTINGS);
    }
    assert.ok(/** @type {{handed: {notice: string}}} */ (finished[1]).handed.notice.startsWith(REMOTE_NOTICE), 'the rule still named, read from the branch');
  });

  it('leaves a project with nothing of the old names alone: today\'s, and a clone of a remote another clone has moved', () => {
    const { main: todays } = codeProject(path.join(world, 'todays'), { remote: true, state: true });
    const remote = path.join(world, 'project.git');
    git(main, ['branch', '-m', 'ledger-state', 'agentic-workflows-state']);
    git(main, ['push', '-q', 'origin', 'agentic-workflows-state']);
    const clone = cloneOf(remote, path.join(world, 'clone'));
    const before = [todays, clone].map((dir) => ({ files: filesOf(dir), refs: git(dir, ['for-each-ref']) }));

    assert.deepStrictEqual([move(todays), move(clone)].map(({ updates, skips }) => ({ updates, skips })), [{ updates: 0, skips: 1 }, { updates: 0, skips: 1 }]);
    assert.deepStrictEqual([todays, clone].map((dir) => ({ files: filesOf(dir), refs: git(dir, ['for-each-ref']) })), before);
  });
});

describe('migration 082 — this Mac\'s config', () => {
  /** A waiting trust event in a conversation's folder, on the ledger at `root`. @param {string} folder @param {string} id @param {string} root */
  const waiting = (folder, id, root) => createFile(folder, `conversations/${id}/trust-pending.jsonl`, `${JSON.stringify({ v: 1, awaits: { ledger: root, entry: `e-${id}` }, event: { kind: 'call' } })}\n`);
  const awaited = (/** @type {string} */ folder, /** @type {string} */ id) => JSON.parse(read(folder, `conversations/${id}/trust-pending.jsonl`)).awaits.ledger;

  it('moves each entry the new folder lacks, leaving those it has, the old folder kept while it holds any; repoints each waiting trust event to the new root; gives the record of the person today\'s version line; and never touches the released migrations\' folder', () => {
    const from = config.LEDGER_CONFIG_DIR;
    const to = config.AGENTIC_WORKFLOWS_CONFIG_DIR;
    const old = path.join(main, '.ledger');
    createFile(from, 'trust.jsonl', '{"theirs":1}\n');
    createFile(from, 'person.md', '<!-- Ledger: the record of you, version 4 -->\n# Lee\n');
    createFile(from, 'state/x.json', '{}\n');
    waiting(from, 'moved', old);
    waiting(from, 'kept', old);
    waiting(to, 'kept', path.join(world, 'elsewhere/.ledger'));
    waiting(to, 'own', old);
    createFile(to, 'trust.jsonl', '{"mine":1}\n');

    move(main);

    assert.deepStrictEqual(filesOf(from), { 'conversations/kept/trust-pending.jsonl': read(from, 'conversations/kept/trust-pending.jsonl'), 'trust.jsonl': '{"theirs":1}\n' });
    assert.strictEqual(read(to, 'trust.jsonl'), '{"mine":1}\n');
    assert.strictEqual(read(to, 'person.md'), '<!-- Agentic Workflows: the record of you, version 4 -->\n# Lee\n');
    assert.strictEqual(read(to, 'state/x.json'), '{}\n');
    assert.deepStrictEqual(['moved', 'kept', 'own'].map((id) => awaited(to, id)), [path.join(main, STATE), path.join(world, 'elsewhere/.ledger'), path.join(main, STATE)]);
    assert.deepStrictEqual(fs.readdirSync(/** @type {string} */ (process.env.WORKFLOWS_CONFIG_DIR)), []);
  });

  it('with no variable naming either folder, moves ~/.config/ledger/ to ~/.config/agentic-workflows/ in the home folder, the old folder gone once empty', () => {
    const home = path.join(world, 'home');
    createFile(home, '.config/ledger/person.md', '# Lee\n');
    waiting(path.join(home, '.config/ledger'), 'c1', path.join(main, '.ledger'));

    move(main, { HOME: home, LEDGER_CONFIG_DIR: undefined, AGENTIC_WORKFLOWS_CONFIG_DIR: undefined });

    assert.ok(!fs.existsSync(path.join(home, '.config/ledger')));
    assert.strictEqual(read(home, '.config/agentic-workflows/person.md'), '# Lee\n');
    assert.strictEqual(awaited(path.join(home, '.config/agentic-workflows'), 'c1'), path.join(main, STATE));
  });
});

describe('migration 082 — work in flight', () => {
  /** Write `content` at `rel` in the main checkout. @param {string} rel @param {unknown} content */
  const put = (rel, content) => createFile(main, rel, typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`);
  const none = { units: [], stopped: [], refs: [], layouts: [] };

  /** @type {[string, () => void, object][]} */
  const cases = [
    ['a unit building', () => put('.ledger/payments/manifest.json', { ...PAYMENTS, build: { phase: 1 } }), { units: ['payments'] }],
    ['a quick-fix fixing', () => put('.ledger/typo/manifest.json', { name: 'typo', work_type: 'quick-fix', status: 'in-progress', fixes: {} }), { units: ['typo'] }],
    ['the reshape part-way under the old names, whatever a remote holds', () => {
      git(main, ['worktree', 'remove', '--force', '--force', '.ledger']);
      git(main, ['branch', '-D', 'ledger-state']);
      git(main, ['worktree', 'add', '-q', '--detach', '.ledger']);
      git(path.join(main, '.ledger'), ['checkout', '-q', '--orphan', 'ledger-state']);
    }, { stopped: ['reshape'] }],
    ['a merge of the state stopped', () => put('.git/worktrees/-ledger/ledger-merge-landing.json', {}), { stopped: ['merge'] }],
    ['a merge into a unit\'s branch held', () => put('.git/worktrees/payments.merging/ledger-merging.json', {}), { stopped: ['remedy'] }],
    ['a ref of the old names, in the repository and a nested one', () => {
      git(main, ['update-ref', 'refs/ledger/aside/payments/t1', 'HEAD']);
      const api = initRepo(path.join(main, 'api'));
      createFile(api, 'README.md', '# API\n');
      commitCode(api, 'api');
      git(api, ['update-ref', 'refs/ledger/opened/payments', 'HEAD']);
    }, { refs: ['refs/ledger/aside/payments/t1', 'api: refs/ledger/opened/payments'] }],
    ['a layout of the old names', () => put('.claude/worktrees/ledger-payments-t1/README.md', '# Project\n'), { layouts: ['.claude/worktrees/ledger-payments-t1'] }],
  ];

  for (const [what, make, found] of cases) {
    it(`refuses over ${what}, naming it, and writes nothing`, () => {
      make();
      const before = asItStands();

      assert.deepStrictEqual(move(main), { refused: { ...none, ...found } });
      assert.deepStrictEqual(asItStands(), before);
    });
  }

  it('a unit whose build is done refuses nothing', () => {
    put('.ledger/payments/manifest.json', { ...PAYMENTS, status: 'completed', build: { phase: 1 } });

    assert.strictEqual(move(main).skips, 0);
  });
});

describe('migration 082 — boot (real scripts)', () => {
  /** Boot's environment: the test's config folders, in a conversation of its own. */
  const env = () => ({ ...config, CLAUDE_CODE_SESSION_ID: 'renaming' });

  it('goes to the migrations, the move run first — no lost stop, no fresh state — and ends at the review, whose yes commits the state and the project\'s own files; the next boot pushes the new branch and boots clean', () => {
    const first = ok(main, ['boot'], { env: env() });

    assert.strictEqual(first.state, 'ready');
    assert.ok(first.gates.includes('migration-review'));
    assert.deepStrictEqual([first.migrations.changed, first.migrations.ran, first.migrations.notices.map((/** @type {{id: string}} */ told) => told.id)], [true, 1, ['082']]);
    assert.strictEqual(readJson(main, `${STATE}/manifest.json`).project_id, LEDGER_MANIFEST.project_id, 'the state carried, never made afresh');
    assert.strictEqual(read(main, RECORD), [...RAN_UNDER_LEDGER, '082'].map((id) => `${id}\n`).join(''));
    assert.strictEqual(git(main, ['diff', '--cached', '--name-only']), '', 'nothing staged');

    const committed = ok(main, ['commit', '--migrations', '-m', "chore: apply Agentic Workflows' migrations"], { env: env() });

    assert.strictEqual(typeof committed.committed, 'string');
    assert.strictEqual(git(main, ['show', '--name-only', '--format=', 'HEAD']), '.claude/settings.json\n.gitignore\n');
    assert.strictEqual(git(path.join(main, STATE), ['status', '--porcelain']), '');

    const next = ok(main, ['boot'], { env: env() });

    assert.deepStrictEqual([next.state, next.migrations.changed, next.migrations.ran, next.warnings], ['ready', false, 0, []]);
    assert.ok(!next.gates.includes('migration-review'));
    assert.strictEqual(git(bare, ['rev-parse', 'agentic-workflows-state']), git(main, ['rev-parse', 'agentic-workflows-state']), 'the remote holds the new branch');
    assert.strictEqual(git(bare, ['rev-parse', 'ledger-state']), git(main, ['rev-parse', 'origin/ledger-state']), 'and the old, for the person to remove');
    assert.strictEqual(read(main, '.gitignore'), 'node_modules/\n.agentic-workflows/\n');
  });

  it('stops at the rename stop while work under the old names is in flight, writing nothing but the exclude line, the conversation unstamped; the stop\'s screen names each thing in flight', () => {
    createFile(main, '.ledger/payments/manifest.json', `${JSON.stringify({ ...PAYMENTS, build: { phase: 1 } })}\n`);
    git(main, ['update-ref', 'refs/ledger/aside/payments/t1', 'HEAD']);
    createFile(main, '.git/worktrees/-ledger/ledger-merge.json', '{}\n');
    const before = asItStands();
    const exclude = before.project['.git/info/exclude'];

    const res = ok(main, ['boot'], { env: env() });

    assert.deepStrictEqual(res, {
      ok: true, state: 'rename', units: ['payments'], stopped: ['merge'], refs: ['refs/ledger/aside/payments/t1'], layouts: [],
      stop: { marker: 'Migration', surface: 'migration-rename-stop', args: ['--unit', 'payments', '--stopped', 'merge', '--ref', 'refs/ledger/aside/payments/t1'], next: null },
      warnings: [],
    });
    assert.deepStrictEqual(asItStands(), { ...before, project: { ...before.project, '.git/info/exclude': `${exclude}/.agentic-workflows/\n` } });
    assert.ok(!fs.existsSync(path.join(config.AGENTIC_WORKFLOWS_CONFIG_DIR, 'conversations/renaming/booted.json')));

    assert.strictEqual(output(main, ['render', res.stop.surface, ...res.stop.args], { env: env() }), renameScreen([
      'Payments, part-way through its build or review',
      'a merge of the state with the remote\'s, stopped for a pick',
      'the ref `refs/ledger/aside/payments/t1`',
    ]));
  });

  it('the rename stop\'s screen names each thing in flight, by the facts boot hands it — refusing facts that are not the refusal\'s', () => {
    assert.strictEqual(output(main, ['render', 'migration-rename-stop', '--unit', 'auth-flow', '--stopped', 'reshape', '--stopped', 'remedy', '--layout', '.claude/worktrees/ledger-auth-flow-t2']), renameScreen([
      'Auth Flow, part-way through its build or review',
      'the move onto the state branch, stopped part-way',
      'a merge into a unit\'s own branch, held for its conflicts',
      'the worktree `.claude/worktrees/ledger-auth-flow-t2`',
    ]));
    assert.deepStrictEqual([[], ['--stopped', 'busy'], ['--ref', '']].map((facts) => refuses(main, ['render', 'migration-rename-stop', ...facts]).error), [
      'render migration-rename-stop: names what is in flight, each by a --unit, --stopped, --ref or --layout of its own',
      'render migration-rename-stop: --stopped is reshape, merge, remedy, as boot\'s rename stop answers it, got "busy"',
      'render migration-rename-stop: each --unit, --ref and --layout names what is in flight',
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
});

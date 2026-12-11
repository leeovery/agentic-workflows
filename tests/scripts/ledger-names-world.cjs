'use strict';

// A project on Ledger's names, the names 0.9.x shipped under, as 0.9.8
// left one, for the move off them (migration 082) to take across, each
// name spelled as that version spelled it: its state in `.ledger/`, a
// worktree locked with that version's reason on `ledger-state`, pushed to a
// bare remote beside it and tracking it there, the record holding every
// migration to 081, a unit, the project manifest's GitHub rule, its
// environment's step from before the reshape and its commands reading
// `$LEDGER_` variables, and what the state ignores — its cache and the
// checkout's knowledge setup; the code tree's `.gitignore` ignoring
// `.ledger/`, its settings' hooks running the engine at
// `.claude/skills/ledger-engine/` and permission rules naming `.ledger/`
// and `ledger-engine`; and the repository's exclude file keeping `.ledger/`
// and the layouts at `.claude/worktrees/ledger-*` out. Made once per run
// and copied.
//
// Beside it, the formats 0.9.8 wrote as it wrote them, for a test to lay
// down what that version left in flight: a task's commit and its trailers;
// the commit lock's record, a bare pid, and the other locks', `{pid,
// pid_start}`; a stopped merge of the state's files, kept in the state
// worktree's own git directory; a merge into a unit's own branch held in a
// worktree under `ledger/` in the git directory; and the layouts in
// `.claude/worktrees/`.

require('./hermetic-env.cjs');

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { git, initRepo, bareRepo, createFile, commitCode, folderFrom } = require('./engine-harness.cjs');

const MIGRATIONS = path.join(__dirname, '../../skills/workflows-migrate/scripts/migrations');

/** The migrations a project on Ledger's names had run: each up to 081. */
const RAN_UNDER_LEDGER = [...new Set(fs.readdirSync(MIGRATIONS)
  .filter((name) => /^[0-9]+-/.test(name) && !name.endsWith('.check.cjs'))
  .map((name) => name.slice(0, name.indexOf('-'))))].filter((id) => Number(id) <= 81).sort();

const LEDGER_ENGINE = 'node "$CLAUDE_PROJECT_DIR/.claude/skills/ledger-engine/scripts/engine.cjs"';
/** A hook running a verb of the engine at Ledger's path. @param {string} verb */
const ledgerHook = (verb) => ({ type: 'command', command: `${LEDGER_ENGINE} ${verb}` });

/** The project's settings as 0.9.8 left them: its hooks, its permission rules, and a key of the person's own. */
const LEDGER_SETTINGS = Object.freeze({
  hooks: {
    SessionEnd: [{ hooks: [{ ...ledgerHook('presence cleanup'), timeout: 10 }, { ...ledgerHook('conversation end'), timeout: 10 }] }],
    SessionStart: [{ matcher: 'resume', hooks: [ledgerHook('session resume')] }],
    PreToolUse: [
      { matcher: 'Write|Edit|NotebookEdit', hooks: [ledgerHook('layout guard')] },
      { matcher: 'Agent|SendMessage', hooks: [ledgerHook('brief guard')] },
      { matcher: 'Bash', hooks: [ledgerHook('shell guard')] },
    ],
  },
  permissions: {
    allow: ['Bash(node .claude/skills/ledger-engine/scripts/engine.cjs:*)', 'Read(.ledger/**)', 'Read(docs/ledger-notes.md)', 'Read(vendor.ledger/**)'],
    deny: ['Edit(./.ledger/manifest.json)'],
  },
  model: 'opus',
});

/** The project manifest as 0.9.8 left it. */
const LEDGER_MANIFEST = Object.freeze({
  project_id: 'LedgerProjectId000001',
  work_units: { payments: { work_type: 'feature' } },
  github_rule: { status: 'set' },
  environment: {
    run: { tests: 'npm test' },
    prepare: [
      { name: 'From before Ledger', when: 'first', note: 'Start the database first.' },
      { name: 'deps', when: 'worktree', command: 'npm ci --cache "$LEDGER_CACHE" --prefix ${LEDGER_ROOT}' },
    ],
    verify: {
      place: 'verify', feature_map: 'verify/features.md', launch: 'npm start -- --data "$LEDGER_DATA"', health: 'curl -s localhost:3000/health',
      drive: 'verify/drive.sh', evidence: 'cp -r "${LEDGER_EVIDENCE}" verify/out', cleanup: 'npm stop',
      ran: { unit: 'payments', scenario: '1.S1', verdict: 'proven', commits: [{ repo: '.', commit: 'a'.repeat(40) }], at: '2026-11-01T00:00:00.000Z' },
    },
    confirmed: '2026-11-01T00:00:00.000Z',
  },
});

/** A unit of the project's, at the discussion. */
const PAYMENTS = Object.freeze({ name: 'payments', work_type: 'feature', status: 'in-progress', created: '2026-01-01', phases: { discussion: { items: { payments: { status: 'in-progress' } } } } });

/** What 0.9.8's state ignored, as its `.gitignore` says. */
const LEDGER_STATE_GITIGNORE = '/.knowledge/\n/.cache/\n/.lock\n/.lock.*\n.manifest.json.*.tmp\n/.ledger.jsonl.*.tmp\n';

/** What the state holds that git ignores: the checkout's knowledge setup and the cache. */
const IGNORED = Object.freeze({
  '.knowledge/config.json': '{ "knowledge": { "provider": null } }\n',
  '.cache/payments/discussion/payments/entered.json': '{"at":"2026-11-01T00:00:00.000Z","before":null}\n',
});

/**
 * The project on Ledger's names, built into `folder`: `project/`, and its
 * remote beside it, `project.git`.
 * @param {string} folder
 */
function buildLedgerProject(folder) {
  const bare = bareRepo(path.join(folder, 'project.git'));
  git(bare, ['symbolic-ref', 'HEAD', 'refs/heads/main']);
  const main = initRepo(path.join(folder, 'project'));
  createFile(main, 'README.md', '# Project\n');
  createFile(main, '.gitignore', 'node_modules/\n.ledger/\n');
  createFile(main, '.claude/settings.json', JSON.stringify(LEDGER_SETTINGS, null, 2) + '\n');
  commitCode(main, 'code');
  git(main, ['remote', 'add', 'origin', bare]);
  git(main, ['push', '-q', 'origin', 'main']);

  const state = path.join(main, '.ledger');
  git(main, ['worktree', 'add', '-q', '--detach', state]);
  git(state, ['checkout', '-q', '--orphan', 'ledger-state']);
  git(state, ['rm', '-rq', '--cached', '.']);
  for (const name of fs.readdirSync(state).filter((held) => held !== '.git')) fs.rmSync(path.join(state, name), { recursive: true });
  createFile(state, '.gitignore', LEDGER_STATE_GITIGNORE);
  createFile(state, 'manifest.json', JSON.stringify(LEDGER_MANIFEST, null, 2) + '\n');
  createFile(state, 'payments/manifest.json', JSON.stringify(PAYMENTS, null, 2) + '\n');
  createFile(state, '.state/migrations', RAN_UNDER_LEDGER.map((id) => `${id}\n`).join(''));
  git(state, ['add', '-A']);
  git(state, ['commit', '-q', '-m', 'chore: begin ledger-state']);
  git(main, ['push', '-q', '-u', 'origin', 'ledger-state']);
  git(main, ['worktree', 'lock', '--reason', 'Ledger state, do not remove', state]);
  for (const [rel, content] of Object.entries(IGNORED)) createFile(state, rel, content);
  fs.appendFileSync(path.join(main, '.git/info/exclude'), '/.ledger/\n/.claude/worktrees/ledger-*/\n');
}

const ledgerWorld = folderFrom('ledger-names-', buildLedgerProject);

/**
 * A task's commit as 0.9.8 made it, in the repository at `dir`: its
 * trailer naming the task, `{unit}-{phase}-{n}`, and a one-line task's
 * additions beside it.
 * @param {string} dir @param {string} id @param {number} [additions]
 */
function commitLedgerTask(dir, id, additions) {
  createFile(dir, `${id}.txt`, `${id}\n`);
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-q', '-m', `feat: build ${id}\n\nLedger-Task: ${id}${additions === undefined ? '' : `\nLedger-Additions: ${additions}`}`]);
}

/** The commit lock's record as 0.9.8 wrote it: the holder's pid alone. @param {number} pid */
const commitLockOf = (pid) => String(pid);

/**
 * The writer lock's and the boot lock's record as 0.9.8 claimed them: the
 * holder's pid, and when it started, as `ps` prints it in UTC and the C
 * locale.
 * @param {number} pid @param {string} [pidStart]
 */
const claimOf = (pid, pidStart = 'Thu Dec 10 09:00:00 2026') => JSON.stringify({ pid, pid_start: pidStart });

/** When the process `pid` started, as a claim records it. @param {number} pid */
const startOf = (pid) => spawnSync('ps', ['-p', String(pid), '-o', 'lstart='], { encoding: 'utf8', env: { ...process.env, TZ: 'UTC', LC_ALL: 'C' } }).stdout.trim();

/** A process of its own, running for `seconds`, whose end no test process waits on: its pid. @param {number} seconds */
const sleeper = (seconds) => Number(spawnSync('sh', ['-c', `sleep ${seconds} >/dev/null 2>&1 & echo $!`], { encoding: 'utf8' }).stdout.trim());

/**
 * The files a merge of the state stopped for a pick keeps in the state
 * worktree's own git directory, by name, as 0.9.8 named them.
 */
const LEDGER_STATE_MERGE = Object.freeze({
  'ledger-merge.json': '{"ours":"a","theirs":"b","files":[]}\n',
  'ledger-merge-notes.json': '{"notes":[]}\n',
  'ledger-merge-landing.json': '{"files":["manifest.json"]}\n',
  'ledger-merge.index': 'DIRC',
  'ledger-merge-staged': 'manifest.json\n',
  'ledger-merge-files/manifest.json': '{}\n',
});

/**
 * A merge of the default branch into `branch` held for its conflicts as
 * 0.9.8 held one: a worktree at `ledger/{branch}.merging` in the git
 * directory of the repository at `dir`, detached at the branch, its record
 * in the worktree's own git directory.
 * @param {string} dir @param {string} branch
 * @returns {string} the worktree's folder
 */
function holdLedgerMerge(dir, branch) {
  const common = path.resolve(dir, git(dir, ['rev-parse', '--git-common-dir']).trim());
  const tree = path.join(common, 'ledger', `${branch.replace(/\//g, '-')}.merging`);
  git(dir, ['worktree', 'add', '-q', '--detach', tree, branch]);
  const own = path.resolve(tree, git(tree, ['rev-parse', '--git-dir']).trim());
  fs.writeFileSync(path.join(own, 'ledger-merging.json'), JSON.stringify({ branch, then: 'land' }));
  return tree;
}

/**
 * A layout as 0.9.8 laid one out in the main checkout `main`,
 * `.claude/worktrees/ledger-{name}`: the repository's worktree on `branch`,
 * made from HEAD, or detached where none is named.
 * @param {string} main @param {string} name @param {string} [branch]
 * @returns {string} the layout's folder
 */
function ledgerLayout(main, name, branch) {
  const at = path.join(main, '.claude/worktrees', `ledger-${name}`);
  git(main, ['worktree', 'add', '-q', ...(branch === undefined ? ['--detach', at] : ['-b', branch, at])]);
  return at;
}

/**
 * A copy of the project on Ledger's names in `folder`: its main checkout,
 * and its remote.
 * @param {string} folder
 * @returns {{main: string, bare: string}}
 */
function ledgerProject(folder) {
  const at = ledgerWorld(folder);
  return { main: path.join(at, 'project'), bare: path.join(at, 'project.git') };
}

module.exports = {
  RAN_UNDER_LEDGER, LEDGER_SETTINGS, LEDGER_MANIFEST, PAYMENTS, IGNORED, LEDGER_STATE_MERGE,
  ledgerProject, commitLedgerTask, commitLockOf, claimOf, startOf, sleeper, holdLedgerMerge, ledgerLayout,
};

'use strict';

//
// The move off Ledger's names (082): Ledger's state — where it stands,
// what stands in the way of moving it, its branch against the remote's,
// the worktree put in today's place under the old state's lock, and the
// branch renamed, last.
//
// Ledger's state is there to move where the main checkout holds a local
// `ledger-state` and no local `agentic-workflows-state`; where a folder,
// `.ledger/` or — a move cut short — `.agentic-workflows/`, holds a
// worktree on a `ledger-state` with no commit here, the reshape part-way
// under those names; and where the main checkout holds neither branch,
// and a remote as last fetched holds `ledger-state` and none holds
// `agentic-workflows-state` — a clone of a project no clone has moved yet,
// carried from that remote's, `origin`'s where it holds one.
//
// The branch is held against the state remote's — `origin`, else the one
// remote, else the one the main checkout's branch tracks, as the engine
// chooses it — asked of the remote, fetched where this clone lacks its tip,
// and as last fetched where it cannot be reached: this clone's is ahead or
// the same, behind, its worktree moved on to the remote's tip, or each has
// moved on, its own commits or its worktree's changes not yet committed,
// which the move refuses.
//

const fs = require('fs');
const path = require('path');
const { git, networkGit } = require('../reshape/shared.cjs');
const { isObject, textOf, writeWhole, namesIn, mustGit, lockHolder, runs, pause } = require('./io.cjs');

const OLD_DIR = '.ledger';
const NEW_DIR = '.agentic-workflows';
const OLD_BRANCH = 'ledger-state';
const NEW_BRANCH = 'agentic-workflows-state';
const OLD_REF = `refs/heads/${OLD_BRANCH}`;
const NEW_REF = `refs/heads/${NEW_BRANCH}`;
const LOCK_REASON = 'Agentic Workflows state, do not remove';
const PREFERRED_REMOTE = 'origin';

// The writer lock's file in the state's folder, `{pid}` its record as 0.9.8
// claimed it, held while the move runs and waited on as long as that
// version's engine waits: a holder that is gone is taken over at once, and
// one whose record does not read stands until it is stale.
const WRITER_LOCK = '.lock';
const LOCK_TIMEOUT_MS = 60000;
const LOCK_STALE_MS = 30000;
const LOCK_RETRY_MS = 50;

/**
 * Where Ledger's state stands: the folder holding its worktree, with its
 * registration in the repository's git directory, or null where no folder
 * holds it; the remote's ref the branch is carried from where only a remote
 * holds it; and whether the branch has a commit.
 * @typedef {{held: {folder: string, admin: string}|null, carried: string|null, born: boolean}} LedgerState
 */

/** How this clone's `ledger-state` stands against the remote's: no remote's to hold it against, or no local branch; the same or ahead; behind; or each moved on. @typedef {'none'|'ahead'|'behind'|'diverged'} Standing */

/** The refs of `patterns` the repository holds. @param {string} main @param {string[]} patterns */
function refsIn(main, patterns) {
  return mustGit(main, ['for-each-ref', '--format=%(refname)', ...patterns]).split('\n').filter(Boolean);
}

/** The remotes whose `branch`, as last fetched, `refs` holds. @param {string[]} refs @param {string} branch */
function remotesHolding(refs, branch) {
  return refs.flatMap((ref) => {
    const held = /^refs\/remotes\/([^/]+)\/(.+)$/.exec(ref);
    return held !== null && held[2] === branch ? [held[1]] : [];
  });
}

/** Whether a git directory has `ledger-state` checked out. @param {string} dir */
const onOldBranch = (dir) => (textOf(path.join(dir, 'HEAD')) ?? '').trim() === `ref: ${OLD_REF}`;

/** The registration `folder`'s link names in the repository at `main`, where it keeps one by that name. @param {string} main @param {string} folder */
function registrationOf(main, folder) {
  const named = /^gitdir: (.+)$/m.exec(textOf(path.join(folder, '.git')) ?? '')?.[1];
  if (named === undefined) return null;
  const admin = path.join(main, '.git', 'worktrees', path.basename(named.trim()));
  return fs.existsSync(admin) ? admin : null;
}

/** The folder of the main checkout's holding the worktree on `ledger-state`, read from git's own files, so a link broken since reads too. @param {string} main */
function heldFolder(main) {
  for (const name of [OLD_DIR, NEW_DIR]) {
    const folder = path.join(main, name);
    const admin = registrationOf(main, folder);
    if (admin !== null && onOldBranch(admin)) return { folder, admin };
  }
  return null;
}

/**
 * Where Ledger's state stands in the repository whose main checkout is
 * `main`, or null where nothing of it is there to move (the header's).
 * @param {string} main @returns {LedgerState|null}
 */
function ledgerState(main) {
  const refs = refsIn(main, [OLD_REF, NEW_REF, `refs/remotes/*/${OLD_BRANCH}`, `refs/remotes/*/${NEW_BRANCH}`]);
  if (refs.includes(NEW_REF)) return null;
  const held = heldFolder(main);
  if (refs.includes(OLD_REF)) return { held, carried: null, born: true };
  if (held !== null) return { held, carried: null, born: false };
  const remotes = remotesHolding(refs, OLD_BRANCH);
  if (remotes.length === 0 || remotesHolding(refs, NEW_BRANCH).length > 0) return null;
  return { held: null, carried: `refs/remotes/${remotes.includes(PREFERRED_REMOTE) ? PREFERRED_REMOTE : remotes[0]}/${OLD_BRANCH}`, born: true };
}

/**
 * What stands in the way of the move, which nothing written would get
 * past, or null: a folder at `.agentic-workflows/` that is not Ledger's
 * worktree; and `ledger-state` checked out somewhere else.
 * @param {string} main @param {LedgerState} ledger @returns {string|null}
 */
function obstacle(main, { held }) {
  const root = path.join(main, NEW_DIR);
  if (fs.existsSync(root) && held?.folder !== root) {
    return `${root} is there already, so the state on ${OLD_BRANCH} was not moved onto it — move it aside, keeping what it holds, and start again`;
  }
  if (onOldBranch(path.join(main, '.git'))) return `${main} has ${OLD_BRANCH} checked out, so the state was not moved — check out the code's own branch there, and start again`;
  const elsewhere = namesIn(path.join(main, '.git', 'worktrees')).map((name) => path.join(main, '.git', 'worktrees', name))
    .filter((admin) => admin !== held?.admin && onOldBranch(admin))
    .map((admin) => path.dirname((textOf(path.join(admin, 'gitdir')) ?? '').trim()))
    .find((folder) => folder !== '.' && fs.existsSync(folder));
  return elsewhere === undefined ? null : `${elsewhere} has ${OLD_BRANCH} checked out, so the state was not moved — remove that worktree, or check out another branch there, and start again`;
}

/** The remote the state goes to, as the engine chooses it (the header's), or null. @param {string} main */
function stateRemoteOf(main) {
  const remotes = git(main, ['remote']).stdout.split('\n').filter(Boolean);
  if (remotes.includes(PREFERRED_REMOTE)) return PREFERRED_REMOTE;
  if (remotes.length < 2) return remotes[0] ?? null;
  const branch = git(main, ['symbolic-ref', '--quiet', '--short', 'HEAD']).stdout.trim();
  const tracked = branch === '' ? '' : git(main, ['config', '--get', `branch.${branch}.remote`]).stdout.trim();
  return remotes.includes(tracked) ? tracked : null;
}

/** A ref's commit, or null where there is none. @param {string} main @param {string} ref */
function commitOf(main, ref) {
  const res = git(main, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);
  return res.ok ? res.stdout.trim() : null;
}

/**
 * The state remote's `ledger-state` brought into its remote-tracking
 * branch (the header's): its tip, or null where the remote holds none, or
 * none is chosen.
 * @param {string} main @returns {string|null}
 */
function remoteTip(main) {
  const remote = stateRemoteOf(main);
  if (remote === null) return null;
  const tracking = `refs/remotes/${remote}/${OLD_BRANCH}`;
  const listed = networkGit(main, ['ls-remote', remote, OLD_REF]);
  if (!listed.ok) return commitOf(main, tracking);
  const tip = listed.stdout.split('\n').map((line) => line.split('\t')).find(([, ref]) => ref === OLD_REF)?.[0];
  if (tip === undefined) return null;
  const held = () => git(main, ['cat-file', '-e', `${tip}^{commit}`]).ok;
  if (!held()) networkGit(main, ['fetch', '--quiet', '--no-tags', '--no-write-fetch-head', remote, `+${OLD_REF}:${tracking}`]);
  if (held() && commitOf(main, tracking) !== tip) mustGit(main, ['update-ref', tracking, tip]);
  return commitOf(main, tracking);
}

/** Whether the worktree on `ledger-state` holds a change not yet committed, read without writing its index. @param {string} main @param {{folder: string, admin: string}} held */
function uncommitted(main, { folder, admin }) {
  const res = git(main, ['--no-optional-locks', `--git-dir=${admin}`, `--work-tree=${folder}`, 'status', '--porcelain', '--untracked-files=no']);
  return !res.ok || res.stdout.trim() !== '';
}

/**
 * How this clone's `ledger-state` stands against the remote's tip `tip`
 * (the header's).
 * @param {string} main @param {LedgerState} ledger @param {string|null} tip @returns {Standing}
 */
function standing(main, { held }, tip) {
  const local = commitOf(main, OLD_REF);
  if (local === null || tip === null) return 'none';
  const contains = (/** @type {string} */ of, /** @type {string} */ ancestor) => git(main, ['merge-base', '--is-ancestor', ancestor, of]).ok;
  if (contains(local, tip)) return 'ahead';
  if (!contains(tip, local)) return 'diverged';
  return held !== null && uncommitted(main, held) ? 'diverged' : 'behind';
}

/**
 * Run `fn` holding the writer lock of the state's folder `.ledger/` (the
 * header's), where Ledger's worktree is still there; its file, moved with
 * the worktree, let go from wherever it is.
 * @template T
 * @param {string} main @param {LedgerState} ledger @param {() => T} fn @returns {T}
 */
function withOldLock(main, { held }, fn) {
  const root = path.join(main, NEW_DIR);
  if (held === null || held.folder === root) return fn();
  const lock = path.join(held.folder, WRITER_LOCK);
  claim(lock);
  try {
    return fn();
  } finally {
    for (const file of [lock, path.join(root, WRITER_LOCK)]) if (lockHolder(file) === process.pid) fs.rmSync(file, { force: true });
  }
}

/** The lock at `file` claimed for this process, waiting on a holder that runs. @param {string} file */
function claim(file) {
  const deadline = Date.now() + LOCK_TIMEOUT_MS;
  while (!created(file)) {
    const holder = lockHolder(file);
    const age = fs.existsSync(file) ? Date.now() - fs.statSync(file).mtimeMs : 0;
    const stands = holder === null ? age <= LOCK_STALE_MS : runs(holder);
    if (!stands) {
      fs.rmSync(file, { force: true });
      continue;
    }
    if (Date.now() >= deadline) throw new Error(`timed out waiting for the state's lock at ${file}, which process ${holder ?? 'unknown'} holds — the state was not moved`);
    pause(LOCK_RETRY_MS);
  }
}

/** Whether `file` was made, holding this process's record, where nothing held its name. @param {string} file */
function created(file) {
  const staged = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(staged, JSON.stringify({ pid: process.pid }));
  try {
    fs.linkSync(staged, file);
    return true;
  } catch (err) {
    if (!(isObject(err) && err.code === 'EEXIST')) throw err;
    return false;
  } finally {
    fs.rmSync(staged, { force: true });
  }
}

/**
 * Relink the worktree in `folder` to its registration `admin`, where the
 * project folder moved since its link was written: both links, inside this
 * repository, written where they name another place.
 * @param {{folder: string, admin: string}} held
 */
function relink({ folder, admin }) {
  const dotgit = path.join(folder, '.git');
  if ((textOf(dotgit) ?? '').trim() !== `gitdir: ${admin}`) writeWhole(dotgit, `gitdir: ${admin}\n`);
  if ((textOf(path.join(admin, 'gitdir')) ?? '').trim() !== dotgit) writeWhole(path.join(admin, 'gitdir'), `${dotgit}\n`);
}

/** Clear each registration of the branch a removed folder left. @param {string} main */
function clearRemoved(main) {
  for (const name of namesIn(path.join(main, '.git', 'worktrees'))) {
    const admin = path.join(main, '.git', 'worktrees', name);
    const dotgit = (textOf(path.join(admin, 'gitdir')) ?? '').trim();
    if (onOldBranch(admin) && dotgit !== '' && !fs.existsSync(dotgit)) mustGit(main, ['worktree', 'remove', '--force', '--force', path.dirname(dotgit)]);
  }
}

/**
 * The worktree on `ledger-state` put at `.agentic-workflows/`, locked with
 * today's reason, and moved on to the remote's tip where this clone's is
 * behind (the header's).
 * @param {string} main @param {LedgerState} ledger @param {string|null} behindTo
 * @returns {string} the state's root
 */
function placeState(main, { held, carried }, behindTo) {
  const root = path.join(main, NEW_DIR);
  if (carried !== null) mustGit(main, ['update-ref', OLD_REF, /** @type {string} */ (commitOf(main, carried)), '']);
  if (held === null) {
    clearRemoved(main);
    mustGit(main, ['worktree', 'add', '--quiet', root, OLD_BRANCH]);
  } else {
    relink(held);
    if (held.folder !== root) {
      git(main, ['worktree', 'unlock', held.folder]);
      mustGit(main, ['worktree', 'move', held.folder, root]);
    }
  }
  git(main, ['worktree', 'unlock', root]);
  mustGit(main, ['worktree', 'lock', '--reason', LOCK_REASON, root]);
  if (behindTo !== null) mustGit(root, ['merge', '--ff-only', '--quiet', behindTo]);
  return root;
}

/**
 * Whether the project manifest on `ledger-state` records the GitHub rule
 * set — the branch's, so a move cut short past the manifest's edit reads it
 * still.
 * @param {string} main
 */
function ruleWasSet(main) {
  const shown = git(main, ['show', `${OLD_REF}:manifest.json`]);
  try {
    const manifest = JSON.parse(shown.stdout);
    return shown.ok && isObject(manifest) && isObject(manifest.github_rule) && manifest.github_rule.status === 'set';
  } catch {
    return false;
  }
}

/**
 * The notice of each remote still holding `ledger-state` with nothing on
 * it this clone's lacks, to remove once every clone has moved — the GitHub
 * rule protecting it beside it where the manifest records one set — or
 * null where none does.
 * @param {string} main @returns {string|null}
 */
function oldBranchNotice(main) {
  const remotes = remotesHolding(refsIn(main, [`refs/remotes/*/${OLD_BRANCH}`]), OLD_BRANCH)
    .filter((remote) => git(main, ['merge-base', '--is-ancestor', `refs/remotes/${remote}/${OLD_BRANCH}`, OLD_REF]).ok);
  if (remotes.length === 0) return null;
  const where = `${remotes.join(' and ')} still ${remotes.length === 1 ? 'holds' : 'hold'} ${OLD_BRANCH}, the state's branch under its old name`;
  return ruleWasSet(main)
    ? `${where}, and the GitHub rule protecting it: remove both once every clone of this project has moved across.`
    : `${where}: remove it once every clone of this project has moved across.`;
}

/** The branch's upstream dropped, and the branch renamed. @param {string} main */
function renameBranch(main) {
  for (const key of ['remote', 'merge']) git(main, ['config', '--unset-all', `branch.${OLD_BRANCH}.${key}`]);
  mustGit(main, ['branch', '-m', OLD_BRANCH, NEW_BRANCH]);
}

module.exports = { OLD_DIR, NEW_DIR, OLD_REF, ledgerState, obstacle, remoteTip, standing, withOldLock, placeState, oldBranchNotice, renameBranch };

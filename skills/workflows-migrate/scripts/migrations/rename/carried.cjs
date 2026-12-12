'use strict';

//
// The move off Ledger's names (082): the work in flight it carries by
// renaming, in the project's repository and each nested in it.
//
// - Refs: each `refs/ledger/{kind}/…` named `refs/workflows/{kind}/…`, the
//   new made before the old goes, so a run cut short between finishes it.
// - Layouts, in `.claude/worktrees/` of the main checkout: a unit's —
//   `ledger-{unit}`, or a one-line task's `ledger-{unit}-{phase}.{n}`, the
//   unit one the state holds — named `workflows-…`; a kind's —
//   `ledger-scratch.*`, `ledger-unfixed.*`, `ledger-mutants.*` — taken
//   apart; any other worktree there, the person's own, left as it is.
// - What a remedy keeps under `ledger/` in a repository's git directory —
//   a merge into a unit's own branch held for its conflicts, the worktrees
//   it rebases in — named `workflows/`, each entry whole.
// - The git directories, the repository's and each worktree's: each exclude
//   file's lines keeping the state and the layouts out named today's; the
//   setup markers, a held merge's record and a stopped merge of the state's
//   files named `workflows-…` (a merge of the state stopped against the
//   remote's in practice refuses first, the branches diverged); the
//   transient files gone — the private indexes and the trace read; the
//   boot and commit locks broken as the engine breaks them (rename/io.cjs),
//   the boot lock's claim where abandoned and the commit lock once stale;
//   and a breaker's guard or a claim staged beside either lock gone once
//   stale, as the engine heals a guard.
//
// A folder carried is renamed or removed on disk, never through `git
// worktree move` or `remove`, which refuse a tree holding a nested
// repository's checkout: each worktree registered in a folder renamed is
// relinked where it went, from inside it, and each registered in a folder
// removed is unregistered. Each is found where a run cut short left it: a
// registration whose folder went is relinked or unregistered at the next.
//

const fs = require('fs');
const path = require('path');
const { git } = require('../reshape/shared.cjs');
const { LOCK_STALE_MS, textOf, writeWhole, namesIn, mustGit, realOf, olderThan, breakAbandoned, breakStaleLockFile } = require('./io.cjs');

const OLD_REFS = 'refs/ledger/';
const NEW_REFS = 'refs/workflows/';
const LAYOUTS = '.claude/worktrees';
const OLD_PREFIX = 'ledger-';
const NEW_PREFIX = 'workflows-';
const LAYOUT_KINDS = ['scratch', 'unfixed', 'mutants'];
// A one-line task's layout's name, its unit's name before `-{phase}.{n}`.
const ONE_LINE = /^(.+)-[1-9][0-9]*\.[1-9][0-9]*$/;
const OLD_REMEDY = 'ledger';
const NEW_REMEDY = 'workflows';
const EXCLUDE_LINES = [['/.ledger/', '/.agentic-workflows/'], ['/.claude/worktrees/ledger-*/', '/.claude/worktrees/workflows-*/']];
const RENAMED = /^ledger-(prepared|preparing|merge\.json|merge-notes\.json|merge-landing\.json|merge\.index|merge-files|merge-staged|merging\.json)$/;
const TRANSIENT = /^ledger-(?:commit\.index|trace-read|(?:aside|diff)-.+\.index)$/;
const COMMIT_LOCK_STALE_MS = 300000;
/**
 * Each lock of the old names as the engine keeps it: how long it takes to
 * go stale, and its break — the boot lock's a claim's, the commit lock's
 * by its age alone.
 * @type {Record<string, {staleMs: number, broken: (at: string) => boolean}>}
 */
const LOCKS = {
  'ledger-boot.lock': { staleMs: LOCK_STALE_MS, broken: (at) => breakAbandoned(at, LOCK_STALE_MS) },
  'ledger-commit.lock': { staleMs: COMMIT_LOCK_STALE_MS, broken: (at) => olderThan(at, COMMIT_LOCK_STALE_MS) && breakStaleLockFile(at, COMMIT_LOCK_STALE_MS) },
};
/** A guard or a claim staged beside a lock of the old names, by its lock. */
const BESIDE_LOCK = /^(ledger-(?:boot|commit)\.lock)\.(?:breaking|[0-9]+\.tmp)$/;

/** A repository of the project: its folder from the project's, `''` for its own, its top, and its git directory. @typedef {{dir: string, top: string, common: string}} Repo */

/** A worktree one of the project's repositories registers: the repository, and the folder git has it at. @typedef {{repo: Repo, at: string}} Registered */

/** A folder carried: renamed to its second, or taken apart where that is null. @typedef {[string, string|null]} Move */

/** The repository's git directory, absolute, symbolic links resolved. @param {string} top */
function commonDir(top) {
  return fs.realpathSync(path.resolve(top, mustGit(top, ['rev-parse', '--git-common-dir']).trim()));
}

/**
 * The project's repositories: its own, from the project's folder in the
 * main checkout, then each nested in it at any depth — a clone untracked,
 * staged as a gitlink, or in an ignored folder — each the top of its own
 * checkout.
 * @param {string} top @param {string} [dir] @returns {Repo[]}
 */
function repositoriesOf(top, dir = '') {
  const common = commonDir(top);
  const listed = (/** @type {string[]} */ args) => mustGit(top, args).split('\0').filter(Boolean);
  const folder = (/** @type {string} */ rel) => (rel.endsWith('/') ? [rel.slice(0, -1)] : []);
  const folders = [
    ...listed(['ls-files', '--others', '--exclude-standard', '-z']).flatMap(folder),
    ...listed(['ls-files', '--stage', '-z']).filter((entry) => entry.startsWith('160000 ')).map((entry) => entry.slice(entry.indexOf('\t') + 1)),
    ...listed(['ls-files', '--others', '--ignored', '--exclude-standard', '--directory', '-z']).flatMap(folder),
  ];
  const nested = [...new Set(folders)].filter((rel) => fs.existsSync(path.join(top, rel, '.git')) && git(path.join(top, rel), ['rev-parse', '--git-common-dir']).ok)
    .filter((rel) => commonDir(path.join(top, rel)) !== common);
  return [{ dir, top, common }, ...nested.flatMap((rel) => repositoriesOf(path.join(top, rel), dir === '' ? rel : `${dir}/${rel}`))];
}

/** A repository's git directories: its own, and each of its worktrees'. @param {Repo} repo */
function gitDirsOf({ common }) {
  return [common, ...namesIn(path.join(common, 'worktrees')).map((name) => path.join(common, 'worktrees', name))];
}

/** The worktrees a repository has registered, by their folders, symbolic links resolved. @param {Repo} repo */
function worktreesOf({ top }) {
  return git(top, ['worktree', 'list', '--porcelain']).stdout.split('\n')
    .filter((line) => line.startsWith('worktree ')).map((line) => realOf(line.slice('worktree '.length)));
}

/** Whether `at` is `folder` or lies in it. @param {string} at @param {string} folder */
const within = (at, folder) => at === folder || at.startsWith(folder + path.sep);

/** Each ref of the old names named today's, the new made before the old goes; whether any was. @param {Repo} repo */
function renameRefs({ top }) {
  const refs = git(top, ['for-each-ref', '--format=%(objectname) %(refname)', OLD_REFS]).stdout.split('\n').filter(Boolean);
  for (const line of refs) {
    const [oid, ref] = line.split(' ');
    mustGit(top, ['update-ref', `${NEW_REFS}${ref.slice(OLD_REFS.length)}`, oid]);
    mustGit(top, ['update-ref', '-d', ref, oid]);
  }
  return refs.length > 0;
}

/** Every worktree the project's repositories register. @param {Repo[]} repos @returns {Registered[]} */
function registered(repos) {
  return repos.flatMap((repo) => worktreesOf(repo).map((at) => ({ repo, at })));
}

/** The names of the folders in `dir`, and of those a worktree of `trees` is registered in there, gone or not. @param {string} dir @param {Registered[]} trees */
function namesBelow(dir, trees) {
  const below = trees.map(({ at }) => path.relative(dir, at)).filter((rel) => rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel));
  return [...new Set([...namesIn(dir), ...below.map((rel) => rel.split(path.sep)[0])])].sort();
}

/**
 * Each folder of `moves` carried (the header's): renamed or removed on
 * disk, then each worktree of `trees` registered in it relinked where it
 * went, or unregistered where it went nowhere; whether anything changed.
 * @param {Registered[]} trees @param {Move[]} moves
 */
function carry(trees, moves) {
  let changed = false;
  for (const [from, to] of moves) {
    if (!fs.existsSync(from) || (to !== null && fs.existsSync(to))) continue;
    if (to === null) {
      fs.rmSync(from, { recursive: true, force: true });
    } else {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.renameSync(from, to);
    }
    changed = true;
  }
  for (const { repo, at } of trees) {
    const move = moves.find(([from]) => within(at, from));
    if (move === undefined || fs.existsSync(at)) continue;
    const [from, to] = move;
    const went = to === null ? null : path.join(to, path.relative(from, at));
    if (went !== null && fs.existsSync(went)) mustGit(went, ['worktree', 'repair']);
    else mustGit(repo.top, ['worktree', 'remove', '--force', '--force', at]);
    changed = true;
  }
  return changed;
}

/**
 * The layouts of the old names in the main checkout carried (the header's):
 * whether any changed.
 * @param {string} main @param {Repo[]} repos @param {Set<string>} units the units the state holds
 */
function carryLayouts(main, repos, units) {
  const layouts = realOf(path.join(main, LAYOUTS));
  const trees = registered(repos);
  /** @type {Move[]} */
  const moves = namesBelow(layouts, trees).filter((name) => name.startsWith(OLD_PREFIX)).flatMap((name) => {
    const rest = name.slice(OLD_PREFIX.length);
    const from = path.join(layouts, name);
    const dot = rest.indexOf('.');
    if (dot > 0 && LAYOUT_KINDS.includes(rest.slice(0, dot))) return [/** @type {Move} */ ([from, null])];
    return units.has(ONE_LINE.exec(rest)?.[1] ?? rest) ? [/** @type {Move} */ ([from, path.join(layouts, `${NEW_PREFIX}${rest}`)])] : [];
  });
  return carry(trees, moves);
}

/** What a remedy keeps under the old names' folder in each repository's git directory carried to today's (the header's), the folder gone once empty; whether anything changed. @param {Repo[]} repos */
function carryRemedies(repos) {
  const trees = registered(repos);
  return repos.map(({ common }) => {
    const from = path.join(common, OLD_REMEDY);
    const moves = namesBelow(from, trees).map((name) => /** @type {Move} */ ([path.join(from, name), path.join(common, NEW_REMEDY, name)]));
    const changed = carry(trees, moves);
    if (!fs.existsSync(from) || namesIn(from).length > 0) return changed;
    fs.rmdirSync(from);
    return true;
  }).some(Boolean);
}

/**
 * The exclude file of the git directory `common` with each line of the old
 * names named today's, in place — or gone where the file holds today's
 * already; whether it changed.
 * @param {string} common
 */
function renameExcludeLines(common) {
  const file = path.join(common, 'info', 'exclude');
  const text = textOf(file);
  if (text === null) return false;
  let lines = text.split('\n');
  for (const [old, now] of EXCLUDE_LINES) {
    if (!lines.includes(old)) continue;
    const kept = lines.includes(now);
    lines = lines.flatMap((line) => (line !== old ? [line] : kept ? [] : [now]));
  }
  const next = lines.join('\n');
  if (next === text) return false;
  writeWhole(file, next);
  return true;
}

/** The leftover of the old names `name` in the git directory `dir` cleared (the header's): whether it was. @param {string} dir @param {string} name */
function cleared(dir, name) {
  const at = path.join(dir, name);
  const renamed = RENAMED.exec(name);
  if (renamed !== null) {
    const to = path.join(dir, `${NEW_PREFIX}${renamed[1]}`);
    if (fs.existsSync(to)) fs.rmSync(at, { recursive: true, force: true });
    else fs.renameSync(at, to);
    return true;
  }
  if (Object.hasOwn(LOCKS, name)) return LOCKS[name].broken(at);
  const beside = BESIDE_LOCK.exec(name)?.[1];
  const gone = TRANSIENT.test(name) || (beside !== undefined && olderThan(at, LOCKS[beside].staleMs));
  if (gone) fs.rmSync(at, { recursive: true, force: true });
  return gone;
}

/** The leftovers of the old names in one git directory (the header's); whether any was there. @param {string} dir */
function clearGitDir(dir) {
  return namesIn(dir).map((name) => cleared(dir, name)).some(Boolean);
}

module.exports = { repositoriesOf, gitDirsOf, renameRefs, carryLayouts, carryRemedies, renameExcludeLines, clearGitDir };

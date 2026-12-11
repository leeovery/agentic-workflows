'use strict';

//
// The move off Ledger's names (082): the work in flight it carries by
// renaming, in the project's repository and each nested in it.
//
// - Refs: each `refs/ledger/{kind}/…` named `refs/workflows/{kind}/…`, the
//   new made before the old goes, so a run cut short between finishes it.
// - Layouts, in `.claude/worktrees/` of the main checkout: a unit's —
//   `ledger-{unit}`, or a one-line task's `ledger-{unit}-{phase}.{n}`, the
//   unit one the state holds — moved to `workflows-…`, each nested
//   repository's worktree in it relinked; a kind's — `ledger-scratch.*`,
//   `ledger-unfixed.*`, `ledger-mutants.*` — taken apart, deepest first; any
//   other worktree there, the person's own, left as it is.
// - A merge into a unit's own branch held for its conflicts: its
//   worktrees, under `ledger/` in the git directory, moved to `workflows/`.
// - The git directories, the repository's and each worktree's: each exclude
//   file's lines keeping the state and the layouts out named today's; the
//   setup markers, a stopped merge of the state's files and a held merge's
//   record named `workflows-…`; the transient files gone — the private
//   indexes, the trace read, a lock's breaking guard and staged claim — and
//   the boot and commit locks where the process they name is gone.
//

const fs = require('fs');
const path = require('path');
const { git } = require('../reshape/shared.cjs');
const { textOf, writeWhole, namesIn, mustGit, realOf, lockHolder, runs } = require('./io.cjs');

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
const TRANSIENT = /^ledger-(?:commit\.index|trace-read|(?:aside|diff)-.+\.index|(?:boot|commit)\.lock\.(?:breaking|[0-9]+\.tmp))$/;
const LOCKS = ['ledger-boot.lock', 'ledger-commit.lock'];

/** A repository of the project: its folder from the project's, `''` for its own, its top, and its git directory. @typedef {{dir: string, top: string, common: string}} Repo */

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

/**
 * The layout at `from` moved to `to`, each nested repository's worktree in
 * it relinked to where it went.
 * @param {string} main @param {Repo[]} repos @param {string} from @param {string} to
 */
function moveLayout(main, repos, from, to) {
  const nested = repos.slice(1).flatMap(worktreesOf).filter((at) => within(at, from)).map((at) => path.join(to, path.relative(from, at)));
  mustGit(main, ['worktree', 'move', from, to]);
  for (const at of nested) mustGit(at, ['worktree', 'repair']);
}

/** The layout at `folder` taken apart, each repository's worktree in it removed, deepest first. @param {Repo[]} repos @param {string} folder */
function takeApart(repos, folder) {
  const trees = repos.flatMap((repo) => worktreesOf(repo).filter((at) => within(at, folder)).map((at) => ({ repo, at })));
  for (const { repo, at } of trees.sort((a, b) => b.at.length - a.at.length)) mustGit(repo.top, ['worktree', 'remove', '--force', '--force', at]);
  fs.rmSync(folder, { recursive: true, force: true });
}

/**
 * The layouts of the old names in the main checkout carried (the header's):
 * whether each changed.
 * @param {string} main @param {Repo[]} repos @param {Set<string>} units the units the state holds
 * @returns {boolean[]}
 */
function carryLayouts(main, repos, units) {
  const layouts = path.join(main, LAYOUTS);
  return namesIn(layouts).filter((name) => name.startsWith(OLD_PREFIX)).map((name) => {
    const rest = name.slice(OLD_PREFIX.length);
    const from = realOf(path.join(layouts, name));
    const dot = rest.indexOf('.');
    if (dot > 0 && LAYOUT_KINDS.includes(rest.slice(0, dot))) {
      takeApart(repos, from);
      return true;
    }
    if (!units.has(ONE_LINE.exec(rest)?.[1] ?? rest)) return false;
    moveLayout(main, repos, from, path.join(path.dirname(from), `${NEW_PREFIX}${rest}`));
    return true;
  });
}

/** A held merge's worktrees moved from the old names' folder in the git directory to today's, the folder gone once empty; whether any moved. @param {Repo} repo */
function carryRemedy(repo) {
  const from = path.join(repo.common, OLD_REMEDY);
  if (!fs.existsSync(from)) return false;
  for (const at of worktreesOf(repo).filter((tree) => within(tree, from))) {
    const to = path.join(repo.common, NEW_REMEDY, path.relative(from, at));
    fs.mkdirSync(path.dirname(to), { recursive: true });
    mustGit(repo.top, ['worktree', 'move', at, to]);
  }
  if (namesIn(from).length === 0) fs.rmdirSync(from);
  return true;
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

/** The leftovers of the old names in one git directory (the header's); whether any was there. @param {string} dir */
function clearGitDir(dir) {
  let changed = false;
  for (const name of namesIn(dir)) {
    const at = path.join(dir, name);
    const renamed = RENAMED.exec(name);
    if (renamed !== null) {
      const to = path.join(dir, `${NEW_PREFIX}${renamed[1]}`);
      if (fs.existsSync(to)) fs.rmSync(at, { recursive: true, force: true });
      else fs.renameSync(at, to);
    } else if (TRANSIENT.test(name) || (LOCKS.includes(name) && !holderRuns(at))) {
      fs.rmSync(at, { recursive: true, force: true });
    } else {
      continue;
    }
    changed = true;
  }
  return changed;
}

/** Whether the process a lock names still runs. @param {string} file */
function holderRuns(file) {
  const holder = lockHolder(file);
  return holder !== null && runs(holder);
}

module.exports = { repositoriesOf, gitDirsOf, renameRefs, carryLayouts, carryRemedy, renameExcludeLines, clearGitDir };

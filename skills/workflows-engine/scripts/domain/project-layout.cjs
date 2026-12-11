'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the project laid out at given tips in a worktree of its own
// repository, by one routine for a task's worktree (task-worktree.cjs), the
// mutation run's scratch worktree (verify.cjs) and a reviewer's
// (scratch.cjs) alike (12.7.10, 15.6.3, 7.2.17):
//
// - Where each repository starts, where no commit is given for it as a
//   reviewer's brief gives each (`layOutCommits`): at the tip of the
//   branch given for it, where one is; else at the tip of the branch it
//   lands on, as the landing driver reads it (landing.cjs, `landingTips`)
//   (`startsAt`).
// - Where each sits: the project's folder in the worktree — a project
//   nested in a larger repository is that folder of it, never the
//   repository's top (kernel/code-root.cjs) — and each child repository at
//   its folder from there, laid out after the repository it is nested in.
// - How each takes its place (`layOut`): a worktree added there — the own
//   repository's at the top its project's folder lies in — on the branch,
//   made at its start or checked out as it stands, or detached at its
//   start; or the worktree there already, the branch made in place or
//   switched to. The engine's own layouts are kept out of every checkout
//   of the project's repository by a line of its exclude file, in the git
//   directory they share, which the layout writes where it is not
//   (`keepLayoutsOut`): never committed, never named by git status, never
//   taken by `git add`. Each worktree the layout adds is prepared as Claude Code
//   prepares an isolation worktree (worktree-prep.cjs); the root of a
//   task's worktree is Claude Code's own isolation's, prepared already. A
//   worktree laid afresh to run the project's tests in — a reader's
//   scratch, the mutation run's, the run on the unfixed code
//   (`layOutCommits`) — then runs the environment setup's steps for each
//   worktree in its project's folder, as a task's worktree does.
// - A scratch worktree sits beside the builders' isolation worktrees, in
//   `.claude/worktrees/` of the project's main checkout, by its name
//   (`scratchTop`), and is taken apart deepest first (`takeApart`). A
//   unit's own layout is named for the unit — a quick-fix's worktree
//   `workflows-{unit}`, a one-line task's `workflows-{unit}-{task}` — and every
//   other for its kind and a dot (`kindName`), `workflows-scratch.`,
//   `workflows-unfixed.`, `workflows-mutants.` (kernel/code-root.cjs,
//   `LAYOUT_KINDS`): no unit's name holds a dot, so the two never meet, and
//   no kind's sweep takes a unit's layout apart.
// ---------------------------------------------------------------------------

const fs = require('fs');
const path = require('path');
const { git, tryGit } = require('../kernel/git.cjs');
const { repoOf, repoPath, checkoutTop, folderUnder } = require('../kernel/repos.cjs');
const { repoFacts } = require('../kernel/isolated-git.cjs');
const { LAYOUTS, LAYOUT } = require('../kernel/code-root.cjs');
const lg = require('./landing-git.cjs');
const { prepareWorktree, prepareWorktreeSteps } = require('./worktree-prep.cjs');

// Where a repository lands, loaded at its call: the landing reads the
// tracker, whose verbs lay a task out through this module.
const landing = () => require('./landing.cjs');

/** @typedef {import('../kernel/repos.cjs').Repo} Repo */

/**
 * How a repository takes its place: in the worktree at its folder already —
 * the branch made there at `start`, or, `start` null, switched to — or by a
 * worktree added there, on the branch made at `start` or, `start` null,
 * checked out as it stands; with no branch, detached at `start`.
 * @typedef {{inPlace: boolean, start: string|null}} Make
 */

/**
 * One repository's part of the layout: the repository, as the project's own
 * checkout has it; its folder in the worktree; and how it takes its place,
 * or null where it has it already.
 * @typedef {{repo: Repo, at: string, make: Make|null}} Part
 */

/** A commit a repository names, in full. @param {string} root @param {string} rev */
const commitOf = (root, rev) => git(root, ['rev-parse', '--verify', `${rev}^{commit}`]).trim();

/**
 * The repository a child repository is nested in, and its folder from
 * there.
 * @param {Repo[]} repos @param {Repo} repo
 */
function heldIn(repos, repo) {
  const holder = repoOf(repos.filter((other) => other !== repo), repo.dir);
  return { holder, folder: repoPath(holder, repo.dir) };
}

/**
 * Where each repository starts, by folder (the header's):
 * at the tip of the branch `tips` names for it, else at the tip of the
 * branch it lands on.
 * @param {string} project the project's folder in its own checkout @param {string} unit @param {Repo[]} repos @param {Map<string, string>} tips branches, by folder
 * @returns {Map<string, string>}
 */
function startsAt(project, unit, repos, tips) {
  const landsOn = repos.filter((repo) => !tips.has(repo.dir));
  const landed = landing().landingTips(project, unit, repos, landsOn);
  return new Map(repos.flatMap((repo) => {
    const tip = tips.get(repo.dir);
    if (tip !== undefined) return [[repo.dir, commitOf(repo.path, `refs/heads/${tip}`)]];
    return landed.has(repo.dir) ? [[repo.dir, /** @type {string} */ (landed.get(repo.dir))]] : [];
  }));
}

/** A part laid out as its plan says. @param {Part} part @param {string|null} branch */
function layOutPart(part, branch) {
  const { at, make } = part;
  if (make === null) return;
  if (!make.inPlace) lg.addWorktree(part.repo.path, checkoutTop(part.repo, at), branch, make.start);
  else if (make.start === null) lg.switchTo(at, /** @type {string} */ (branch));
  else lg.branchInPlace(at, /** @type {string} */ (branch), make.start);
}

/**
 * The parts laid out in order, on `branch` or, null, detached, then each
 * worktree the layout added prepared (the header's).
 * @param {Part[]} parts holders before the repositories nested in them @param {string|null} branch @param {string} project the project's folder in its own checkout, whose settings name what is linked
 */
function layOut(parts, branch, project) {
  keepLayoutsOut(parts[0].repo.path);
  for (const part of parts) layOutPart(part, branch);
  const added = parts.filter(({ make }) => make !== null && !make.inPlace);
  prepareWorktree(added.map(({ repo }) => repo), added.map(({ repo, at }) => ({ dir: repo.dir, path: at })), project);
}

/**
 * The project laid out afresh at `tips` in a worktree whose top is `top`,
 * each repository detached where it starts (the header's): each, by
 * `repos`' order, as laid out there.
 * @param {string} project the project's folder in its own checkout @param {string} unit @param {Repo[]} repos @param {Map<string, string>} tips branches, by folder @param {string} top
 * @returns {Repo[]}
 */
function layOutAt(project, unit, repos, tips, top) {
  return layOutCommits(project, repos, startsAt(project, unit, repos, tips), top);
}

/**
 * The project laid out afresh in a worktree whose top is `top`, each
 * repository detached at the commit `commits` names for its folder, and
 * prepared, its steps for each worktree run (the header's): each, by
 * `repos`' order, as laid out there.
 * @param {string} project the project's folder in its own checkout @param {Repo[]} repos @param {Map<string, string>} commits by folder @param {string} top
 * @returns {Repo[]}
 */
function layOutCommits(project, repos, commits, top) {
  const folder = folderUnder(repos[0], top);
  const parts = repos.map((repo) => ({ repo, at: path.join(folder, repo.dir), make: { inPlace: false, start: /** @type {string} */ (commits.get(repo.dir)) } }));
  layOut(parts, null, project);
  prepareWorktreeSteps(project, parts[0].at, top, 'the worktree laid out to run the tests in is not ready');
  return parts.map(({ repo, at }) => ({ ...repo, path: at }));
}

/** Whether `root` is its repository's main checkout, read with no git: its `.git` a folder, not a linked worktree's file. @param {string} root */
const isMainCheckout = (root) => fs.statSync(path.join(root, '.git'), { throwIfNoEntry: false })?.isDirectory() === true;

/** The folder the engine's own layouts sit in, beside the builders' isolation worktrees: the main checkout's (kernel/code-root.cjs, `LAYOUTS`). @param {string} root a checkout of the project's own repository */
const layoutsFolder = (root) => path.join(isMainCheckout(root) ? root : lg.mainCheckoutOf(root), ...LAYOUTS.split('/'));

/** A layout's folder name, by its name. @param {string} name */
const layoutFolderName = (name) => `${LAYOUT}${name}`;

/** The name of a layout of the engine's own other than a unit's, by its kind and its own name (the header's). @param {import('../kernel/code-root.cjs').LayoutKind} kind @param {string} name */
const kindName = (kind, name) => `${kind}.${name}`;

/** The line of a repository's exclude file that keeps the engine's own layouts out of its checkouts. */
const LAYOUTS_EXCLUDED = `/${LAYOUTS}/${LAYOUT}*/`;

/**
 * The engine's own layouts kept out of every checkout of the repository at
 * `root` (the header's): the line in its exclude file, written where it is
 * not.
 * @param {string} root
 */
function keepLayoutsOut(root) {
  const file = path.join(/** @type {NonNullable<ReturnType<typeof repoFacts>>} */ (repoFacts(root)).commonDir, 'info', 'exclude');
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (text.split('\n').includes(LAYOUTS_EXCLUDED)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, `${text === '' || text.endsWith('\n') ? '' : '\n'}${LAYOUTS_EXCLUDED}\n`);
}

/**
 * A scratch worktree's top: beside the builders' isolation worktrees, in
 * `.claude/worktrees/` of the project's main checkout, by its name.
 * @param {Repo} own the project's own repository @param {string} name
 */
const scratchTop = (own, name) => path.join(layoutsFolder(own.path), layoutFolderName(name));

/**
 * A scratch worktree at `top` taken apart, deepest first, each
 * repository's registration of it with it; one not there passed over.
 * @param {Repo[]} repos the project's @param {string} top
 */
function takeApart(repos, top) {
  const folder = folderUnder(repos[0], top);
  for (let at = repos.length - 1; at >= 0; at -= 1) {
    const { dir, path: root } = repos[at];
    tryGit(root, ['worktree', 'remove', '--force', '--force', dir === '' ? top : path.join(folder, dir)]);
    tryGit(root, ['worktree', 'prune']);
  }
}

module.exports = { commitOf, heldIn, startsAt, layOut, layOutAt, layOutCommits, layoutsFolder, layoutFolderName, kindName, scratchTop, takeApart };

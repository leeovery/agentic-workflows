'use strict';

// ---------------------------------------------------------------------------
// Kernel: where Agentic Workflows' state lives — the one module that decides it.
//
// The state is `.agentic-workflows/` in the repository's main checkout, found through
// git's common directory from any folder in the repository or any of its
// worktrees, so every session writes the one copy and no code worktree holds
// one. The answer is memoised per folder for the life of the process. The
// folder is a worktree of the state's own branch, `agentic-workflows-state`
// (domain/state-worktree).
//
// A path into the state takes one of two forms, by what it is for:
// - absolute (`statePath`), for reading and writing a file and for every
//   path the engine hands out in a response;
// - state-relative (`stateSpec`), named from the state root with no prefix,
//   for a git pathspec in the state worktree and for an identity the
//   knowledge base stores, which must not move when the checkout does.
//
// One world is read with no repository to find it through: the walkthrough's
// sample worlds, shipped inside the skills, whose own state is pinned to
// their folder (`pinStateRoot`).
// ---------------------------------------------------------------------------

const fs = require('fs');
const path = require('path');
const { NotARepository, mainCheckout } = require('./isolated-git.cjs');

const STATE_DIR_NAME = '.agentic-workflows';
const STATE_BRANCH = 'agentic-workflows-state';
const BRANCH_REF = `refs/heads/${STATE_BRANCH}`;

/** @type {Map<string, string>} */
const roots = new Map();

/**
 * The state root for a folder: `.agentic-workflows/` in the main checkout of the
 * repository the folder is in — absolute, symbolic links resolved — whether
 * or not the state worktree exists there yet. Throws where there is no state
 * to find: the folder in no git repository, git not runnable, or a
 * repository with no main checkout. A read meets a missing state worktree as
 * no state; a write meets it at the writer lock, which refuses.
 * @param {string} cwd
 * @returns {string}
 */
function stateRoot(cwd) {
  const from = path.resolve(cwd);
  const known = roots.get(from);
  if (known !== undefined) return known;
  let main;
  try {
    main = mainCheckout(from);
  } catch (err) {
    throw new Error(`no Agentic Workflows state for ${from}: ${err instanceof Error ? err.message : String(err)}`, { cause: err });
  }
  const root = path.join(main, STATE_DIR_NAME);
  roots.set(from, root);
  return root;
}

/**
 * Whether the folder is in no git repository at all — boot's `repo` stop.
 * A repository the state cannot sit in — bare, or a copied worktree — is
 * still one, and `stateRoot` names why.
 * @param {string} cwd
 * @returns {boolean}
 */
function outsideRepository(cwd) {
  try {
    stateRoot(cwd);
    return false;
  } catch (err) {
    return err instanceof Error && err.cause instanceof NotARepository;
  }
}

/**
 * Answer `root` as the state root for the folder `cwd` for the life of the
 * process — a world shipped as files, read where no repository holds it.
 * @param {string} cwd @param {string} root absolute
 */
function pinStateRoot(cwd, root) {
  roots.set(path.resolve(cwd), root);
}

/**
 * The state root where the state worktree is in place, else null — never
 * throwing: the folder in no repository, or a repository whose state does
 * not exist yet, has none.
 * @param {string} cwd
 * @returns {string|null}
 */
function findStateRoot(cwd) {
  try {
    const root = stateRoot(cwd);
    return fs.existsSync(root) ? root : null;
  } catch {
    return null;
  }
}

/**
 * An absolute path in the state: the state root joined with the segments.
 * No segments names the root itself.
 * @param {string} cwd @param {...string} segments
 * @returns {string}
 */
function statePath(cwd, ...segments) {
  return path.join(stateRoot(cwd), ...segments);
}

/**
 * A state-relative path: the segments joined with `/`, as given, never
 * normalised — the form a state commit's pathspec and a stored identity
 * take. No segments names the root, `.`.
 * @param {...string} segments
 * @returns {string}
 */
function stateSpec(...segments) {
  return segments.length === 0 ? '.' : segments.join('/');
}

/** The links one walk follows before it stops, as the system's own limit does. */
const MAX_LINKS = 40;

/**
 * A path with every symbolic link in it followed, one name at a time from the
 * top — a dangling one to where it points, which a write through it creates.
 * A link's own target is read from the folder the link sits in, as the system
 * reads it.
 * @param {string} abs @param {{followed: number}} links
 * @returns {string}
 */
function walkedPath(abs, links) {
  let at = path.parse(abs).root;
  for (const name of abs.slice(at.length).split(path.sep)) {
    if (name === '' || name === '.') continue;
    at = name === '..' ? path.dirname(at) : followedLink(path.join(at, name), links);
  }
  return at;
}

/**
 * A name in a walked folder, its link followed where it is one.
 * @param {string} file @param {{followed: number}} links
 * @returns {string}
 */
function followedLink(file, links) {
  let target;
  try {
    target = fs.readlinkSync(file);
  } catch {
    return file;
  }
  if (++links.followed > MAX_LINKS) return file;
  return walkedPath(path.isAbsolute(target) ? target : `${path.dirname(file)}${path.sep}${target}`, links);
}

/**
 * An absolute path spelled as the disk spells it: the part that exists in
 * the case its names were made in, the rest as given.
 * @param {string} abs
 * @returns {string}
 */
function onDiskPath(abs) {
  /** @type {string[]} */
  const missing = [];
  let at = abs;
  while (!fs.existsSync(at)) {
    const parent = path.dirname(at);
    if (parent === at) return abs;
    missing.unshift(path.basename(at));
    at = parent;
  }
  return path.join(fs.realpathSync.native(at), ...missing);
}

/**
 * Where a path given to the engine — absolute, or read from `cwd` — lands:
 * its `..` read from the text, as Claude Code's own tools read it before
 * they write, then every link followed (`walkedPath`), spelled as the disk
 * spells it (`onDiskPath`).
 * @param {string} cwd @param {string} given
 * @returns {string}
 */
function resolvedPath(cwd, given) {
  return onDiskPath(walkedPath(path.resolve(cwd, given), { followed: 0 }));
}

/**
 * Whether the filesystem an existing folder is on ignores case: the nearest
 * folder at or above it on that filesystem whose name has a letter, reached
 * again under its name with the case of each letter turned. A name with no
 * letters tells nothing, so a folder named by digits asks the one above;
 * with none to ask, the answer is no.
 * @param {string} folder absolute
 * @returns {boolean}
 */
function ignoresCase(folder) {
  try {
    const { dev } = fs.statSync(folder);
    for (let at = folder; path.dirname(at) !== at && fs.statSync(at).dev === dev; at = path.dirname(at)) {
      const name = path.basename(at);
      const turned = [...name].map((c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase())).join('');
      if (turned === name) continue;
      const [own, other] = [fs.statSync(at), fs.statSync(path.join(path.dirname(at), turned))];
      return own.dev === other.dev && own.ino === other.ino;
    }
  } catch { /* a folder unread tells nothing */ }
  return false;
}

/**
 * A path given to the engine — absolute, or read from `cwd` — as the
 * state-relative path it names, `.` for the root; null where it lies outside
 * the state, a sibling whose name only begins with the state directory's
 * among them.
 * @param {string} cwd @param {string} given
 * @returns {string|null}
 */
function stateRelative(cwd, given) {
  const rel = path.relative(onDiskPath(stateRoot(cwd)), resolvedPath(cwd, given));
  if (rel === '') return '.';
  if (rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) return null;
  return rel.split(path.sep).join('/');
}

/**
 * Whether a path given to the engine is the state root — or, with segments,
 * that folder in the state — or lies inside it.
 * @param {string} cwd @param {string} given @param {...string} segments
 * @returns {boolean}
 */
function insideState(cwd, given, ...segments) {
  const rel = stateRelative(cwd, given);
  if (rel === null) return false;
  const folder = stateSpec(...segments);
  return folder === '.' || rel === folder || rel.startsWith(`${folder}/`);
}

/**
 * A scratch file Claude wrote for the engine to consume, absolute — refused,
 * naming the flag that gave it, anywhere but under the cache: what is
 * consumed is deleted, so a mis-passed path never reaches a live file.
 * @param {string} cwd @param {string} given @param {string} flag
 * @returns {string}
 */
function cacheScratch(cwd, given, flag) {
  if (!insideState(cwd, given, '.cache')) throw new Error(`${flag} must point inside ${statePath(cwd, '.cache')}/ — got "${given}"`);
  return path.resolve(cwd, given);
}

module.exports = {
  STATE_DIR_NAME, STATE_BRANCH, BRANCH_REF, stateRoot, outsideRepository, pinStateRoot, findStateRoot, statePath, stateSpec, stateRelative, insideState,
  cacheScratch, resolvedPath, ignoresCase,
};

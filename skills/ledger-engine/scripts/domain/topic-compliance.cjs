'use strict';

// ---------------------------------------------------------------------------
// Domain ring: what the engine sees of a topic's state as its close is
// checked (6.4.6) — the compliance item of decided's checklist
// (checklist.cjs), whose mark is refused while any of it is found, worked
// out at the mark and never kept.
//
// - A file in the state the layout has no place for, whatever folder it is
//   in: no door writes one, the layout hook refuses Claude's own write of
//   one, and every state commit refuses while one is there (state-worktree,
//   `straysOf`). Its way on: remove each, or move it into the layout.
// - The unit's state left uncommitted: a file in the unit's folder that
//   differs from the branch — changed, added or gone — but a log, and the
//   files a changed log links, which the next state commit takes along with
//   it. Its way on is the unit's commit.
// - A file the topic's log links, in a spike or the assets (log-links.cjs),
//   that no current entry of the unit links: what the log tells of is
//   linked from the entry it informs once the topic is decided (9.10.11).
//   Its way on is the link.
//
// A commit on the state branch made by hand, not by a door, is no part of
// it: the doors' commits carry no mark of their own a hand commit lacks, so
// that is left to Claude's read.
// ---------------------------------------------------------------------------

const path = require('path');
const { stateRoot } = require('../kernel/state-root.cjs');
const { openWorktree, placedChanges, straysOf } = require('./state-worktree.cjs');
const { linkedAssets } = require('./ledger-read.cjs');
const { logLinks } = require('./log-links.cjs');

/** @typedef {import('./state-worktree.cjs').PlacedChange} PlacedChange */

/** Whether the file or folder `linked` covers `file`, or `file` covers it. @param {string} linked @param {string} file */
const covers = (linked, file) => linked === file || file.startsWith(`${linked}/`) || linked.startsWith(`${file}/`);

/**
 * The files in the unit's folder left uncommitted: every change there but a
 * log's and the files a changed log links.
 * @param {string} root @param {string} unit @param {PlacedChange[]} changes
 */
function uncommittedOf(root, unit, changes) {
  const mine = changes.filter(({ rel, at }) => at !== null && rel.startsWith(`${unit}/`));
  const logs = mine.filter(({ at }) => at?.kind === 'log').map(({ rel }) => rel);
  const riding = logLinks(root, logs);
  return mine.filter(({ rel, at }) => at?.kind !== 'log' && !riding.some((linked) => covers(linked, rel))).map(({ rel }) => rel);
}

/**
 * The files the topic's log links that no current entry of the unit links.
 * @param {string} root @param {string} unit @param {string} topic @param {string[]} warnings
 */
function unlinkedOf(root, unit, topic, warnings) {
  const told = logLinks(root, [path.posix.join(unit, 'topics', topic, 'log.md')]);
  if (told.length === 0) return [];
  const linked = linkedAssets(root, unit, warnings);
  return told.filter((file) => !linked.some((asset) => covers(asset, file)));
}

/**
 * What the engine finds wrong with the state as the topic closes, each
 * with its way on; none where it finds nothing.
 * @param {string} cwd @param {string} unit @param {string} topic @param {string[]} warnings
 * @returns {string[]}
 */
function complianceFaults(cwd, unit, topic, warnings) {
  const root = stateRoot(cwd);
  const worktree = openWorktree(root);
  if (!worktree.opened) return [`git cannot open the state worktree at ${root}: ${worktree.why}`];
  const changes = placedChanges(worktree);
  /** @type {[string[], (files: string, it: string) => string][]} */
  const found = [
    [straysOf(changes), (files, it) => `the state holds ${files}, outside Ledger's layout — remove ${it}, or move ${it} into the layout`],
    [uncommittedOf(root, unit, changes), (files) => `${files} left uncommitted — commit the unit: engine commit ${unit} -m "<message>"`],
    [unlinkedOf(root, unit, topic, warnings), (files, it) => `${topic}'s log links ${files}, which no entry links — link ${it} from the entry it informs: asset add ${unit} <path> --entry <id> --status <canonical|reference>`],
  ];
  return found.filter(([files]) => files.length > 0).map(([files, say]) => say(files.join(', '), files.length === 1 ? 'it' : 'each'));
}

module.exports = { complianceFaults };

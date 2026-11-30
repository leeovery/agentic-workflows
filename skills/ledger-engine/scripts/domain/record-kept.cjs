'use strict';

// ---------------------------------------------------------------------------
// Domain ring: whether a topic's record is kept as the doors keep it, as its
// close is checked (6.4.6) — the engine's `record-kept` item of decided's
// checklist (checklist.cjs), worked out at every call and never kept, as
// `assets-linked` is. Each fault names what it found and its way on, and
// any of them holds the item open:
//
// - A file in the state the layout has no place for, whatever folder it is
//   in: no door writes one, the layout hook refuses Claude's own write of
//   one, and every state commit refuses while one is there (state-worktree,
//   `straysOf`).
// - The topic's record left uncommitted: a file in the topic's folder that
//   differs from the branch — changed, added or gone — but a log, and what
//   rides along: the files a changed log links, with the next commit
//   (log-links.cjs), and the files any entry of the unit links, with the
//   ledger's next commit (ledger.cjs). Each is named with the door that
//   commits it: the topic's experiments their own, its mail the
//   discussion's, an engine file the unit's engine files' — each taking
//   nothing of the unit's beyond — and what a move set aside, which no
//   scoped door takes, the unit's whole door, which takes the unit's loose
//   assets and spikes with it; that is rare, as a move commits what it sets
//   aside itself. The unit's other files are no part of it: an asset or a
//   spike's file nothing links is kept off the branch on purpose until a
//   link names it (asset.cjs), and one the topic's log links is the next
//   fault's.
// - A file the topic's log links, in one of the unit's spikes or its assets,
//   that no entry made in the unit links — a replaced or merged one's link
//   counting, as the ledger keeps it: what the log tells of is linked from
//   the entry it informs once the topic is decided (9.10.11). A link to
//   another unit's file, which no entry of this one can link (asset.cjs,
//   `homeOf`), is passed over.
//
// A commit on the state branch made by hand since the topic was first entered
// (place-entry.cjs) — or last, where the entry kept no first — or since its
// last close where that is later, is a
// warning, never a fault: it is made, and holding the close undoes nothing,
// so it is named for Claude to tell the person and to weigh in its own
// `compliance` read. It is one that lacks the trailer every engine commit
// carries (state-worktree, `doorMessage`), once one carrying it is on the
// branch — the history from before the trailer is never judged.
//
// The item is asked at the close alone: what changes in the state after it,
// anywhere, never takes back a close made clean (checklist.cjs, `atClose`).
// ---------------------------------------------------------------------------

const { stateRoot } = require('../kernel/state-root.cjs');
const { openWorktree, placedChanges, straysOf, BRANCH_REF, DOOR_KEY } = require('./state-worktree.cjs');
const { everLinkedAssets } = require('./ledger-read.cjs');
const { logLinks } = require('./log-links.cjs');
const { homeOf } = require('./asset.cjs');
const { enteredAt, firstEnteredAt } = require('./place-entry.cjs');

/** @typedef {import('./state-worktree.cjs').PlacedChange} PlacedChange */
/** @typedef {import('./state-worktree.cjs').OpenWorktree} OpenWorktree */

/** Whether the file or folder `linked` covers `file`, or `file` covers it. @param {string} linked @param {string} file */
const covers = (linked, file) => linked === file || file.startsWith(`${linked}/`) || linked.startsWith(`${file}/`);

/** Whether any of `links` covers `file`. @param {string[]} links @param {string} file */
const coveredBy = (links, file) => links.some((linked) => covers(linked, file));

/** The topic's log, from the state root. @param {string} unit @param {string} topic */
const topicLog = (unit, topic) => `${unit}/topics/${topic}/log.md`;

/**
 * The door that commits `change`, a file of the topic's, and nothing of the
 * unit's beyond what rides along with every commit.
 * @param {string} unit @param {string} topic @param {PlacedChange} change
 */
function doorOf(unit, topic, { rel, at }) {
  if (rel.startsWith(`${unit}/topics/${topic}/experiments/`)) return `engine commit ${unit} --topic experiment/${topic}`;
  if (at?.kind === 'engine') return `engine commit ${unit} --state`;
  if (rel.startsWith(`${unit}/topics/${topic}/earlier/`)) return `engine commit ${unit}`;
  return `engine commit ${unit} --topic discussion/${topic}`;
}

/**
 * The topic's record left uncommitted, by the door that commits it: each
 * change in the topic's folder but a log's and what rides along.
 * @param {string} root @param {string} unit @param {string} topic @param {PlacedChange[]} changes @param {string[]} linked
 * @returns {Map<string, string[]>}
 */
function uncommittedOf(root, unit, topic, changes, linked) {
  const changedLogs = changes.filter(({ at }) => at?.kind === 'log').map(({ rel }) => rel);
  const riding = [...logLinks(root, changedLogs), ...linked];
  /** @type {Map<string, string[]>} */
  const byDoor = new Map();
  for (const change of changes) {
    if (change.at === null || change.at.kind === 'log' || !change.rel.startsWith(`${unit}/topics/${topic}/`) || coveredBy(riding, change.rel)) continue;
    const door = doorOf(unit, topic, change);
    byDoor.set(door, [...(byDoor.get(door) ?? []), change.rel]);
  }
  return byDoor;
}

/**
 * The commits on the state branch since `since` made by hand: lacking the
 * engine's trailer, after one carrying it — each by its short id and
 * subject, oldest first.
 * @param {OpenWorktree} worktree @param {string} since
 */
function handCommitsSince({ git }, since) {
  const before = git.run(['log', '--no-show-signature', '-1', '--format=%h', `--until=${since}`, `--grep=^${DOOR_KEY}: `, BRANCH_REF, '--']).trim();
  const logged = git.run(['log', '--no-show-signature', '-z', '--reverse', `--since=${since}`, `--format=%h%x1f%s%x1f%(trailers:key=${DOOR_KEY},valueonly)`, BRANCH_REF, '--']);
  /** @type {string[]} */
  const hand = [];
  let trailed = before !== '';
  for (const [commit, subject, door] of logged.split('\0').filter((entry) => entry.trim() !== '').map((entry) => entry.trim().split('\x1f'))) {
    if ((door ?? '').trim() !== '') trailed = true;
    else if (trailed) hand.push(`${commit} "${subject}"`);
  }
  return hand;
}

/**
 * What stands between the topic's record and its being kept as the doors
 * keep it, each with its way on; none where nothing does. The commits made
 * by hand since the topic was first entered (else last), or since `closed`,
 * its last close, where that is later, are pushed to `warnings`.
 * @param {string} cwd @param {string} unit @param {string} topic @param {string|undefined} closed @param {string[]} warnings
 * @returns {string[]}
 */
function recordFaults(cwd, unit, topic, closed, warnings) {
  const root = stateRoot(cwd);
  const worktree = openWorktree(root);
  if (!worktree.opened) return [`git cannot open the state worktree at ${root}: ${worktree.why}`];
  const changes = placedChanges(worktree);
  const told = logLinks(root, [topicLog(unit, topic)]).filter((file) => homeOf(unit, file) !== null);
  const linked = everLinkedAssets(root, unit, warnings);
  const place = { unit, phase: 'discussion', topic };
  const opened = [firstEnteredAt(cwd, place) ?? enteredAt(cwd, place), closed ?? null].filter((at) => at !== null).sort();
  const since = opened.at(-1) ?? null;
  /** @type {[string[], (files: string, it: string) => string][]} */
  const found = [
    [straysOf(changes), (files, it) => `the state holds ${files}, outside Ledger's layout — remove ${it}, or move ${it} into the layout`],
    ...[...uncommittedOf(root, unit, topic, changes, linked)].map(([door, files]) => /** @type {[string[], (files: string, it: string) => string]} */ ([
      files, (named, it) => `${named} left uncommitted — commit ${it === 'it' ? 'it' : 'them'}: ${door} -m "<message>"`,
    ])),
    [told.filter((file) => !coveredBy(linked, file)), (files, it) => `${topic}'s log links ${files}, which no entry links — link ${it} from the entry it informs: asset add ${unit} <path> --entry <id> --status <canonical|reference>`],
  ];
  const hand = since === null ? [] : handCommitsSince(worktree, since);
  if (hand.length > 0) {
    warnings.push(`${hand.join(', ')} committed on the state branch by hand since ${topic} was entered, not through a door — tell the person, and check in compliance that what ${hand.length === 1 ? 'it' : 'each'} changed went through the door that writes it`);
  }
  return found.filter(([files]) => files.length > 0).map(([files, say]) => say(files.join(', '), files.length === 1 ? 'it' : 'each'));
}

module.exports = { recordFaults };

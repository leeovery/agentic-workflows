'use strict';

//
// The move off Ledger's names (082): this Mac's config, from
// `LEDGER_CONFIG_DIR`, else `~/.config/ledger/`, copied to
// `AGENTIC_WORKFLOWS_CONFIG_DIR`, else `~/.config/agentic-workflows/`. The
// old folder is never changed: another project on the Mac may still be on
// 0.9.x, reading it, and a notice says to delete it once none is.
//
// - What the new folder lacks is copied, file by file at any depth, a link
//   copied as the link it is: a conversation's folder the new one holds
//   too is merged, each file the new one lacks copied in, and each it has
//   left as it is. A lock, a lock's breaking guard and a file staged to be
//   renamed into place are never copied: each is a moment of a process's,
//   never the config. An entry gone before the walk reaches it, or before
//   it is copied — a conversation's folder the old engine tidied away
//   meanwhile — is passed, and a folder is made only for what is copied
//   into it.
// - The logs kept a line at a time each take the finished lines the new
//   folder's copy lacks — a last line its writer has not finished is never
//   taken — appended in their order, as the engine writes each: the trust
//   log, `trust.jsonl`, under its lock (`{file}.lock`), a last line its
//   writer left unfinished cut away first; and the one-decision check's
//   log, `decision-checks.jsonl`, which the engine appends a whole line at
//   a time with no lock, with neither. A log linked from elsewhere is read
//   and written through its link.
// - A conversation's waiting trust events, `trust-pending.jsonl`, hold two
//   kinds of line: an event kept ahead of its entry in a project's ledger,
//   `{v, awaits, event}`, its ledger named by its state's root; and an event
//   whose append to the trust log failed, as it is. Each event names its
//   project by the project manifest's `project_id`, which the move keeps.
//   Only this project's are taken: a kept one waiting on its ledger at the
//   old root waits on it at the new root, and any other is taken as it is —
//   one kept by another clone of the project, or before the project's
//   folder moved, still counts wherever the state's ledger holds its entry.
//   Each is appended under the copy's lock where the copy lacks it and the
//   new trust log does not already hold the event, landed there by an
//   earlier move from another clone. Another project's stay with the old
//   engine, which lands them in the trust log while that project is on
//   0.9.x, and that project's own move takes those still waiting — so no
//   move brings back an event another has taken and the engine has since
//   landed, nor takes one twice. A conversation's folder tidied away before
//   its lock is claimed has nothing taken into it.
// - The record of the person copied in carries today's version line.
// - `~/.config/workflows/`, which a project from before the reshape reads,
//   is never touched.
//

const fs = require('fs');
const os = require('os');
const path = require('path');
const { isObject, textOf, writeWhole, namesIn, withLock } = require('./io.cjs');

const OLD_CONFIG = { variable: 'LEDGER_CONFIG_DIR', home: ['.config', 'ledger'] };
const NEW_CONFIG = { variable: 'AGENTIC_WORKFLOWS_CONFIG_DIR', home: ['.config', 'agentic-workflows'] };
const TRUST_LOG = 'trust.jsonl';
const DECISION_CHECKS = 'decision-checks.jsonl';
const CONVERSATIONS = 'conversations';
const WAITING = 'trust-pending.jsonl';
const PERSON = 'person.md';
const OLD_VERSION_LINE = /^<!-- Ledger: the record of you, version (\d+) -->$/m;
// A lock, its breaking guard, and a file staged beside its target — `x.tmp`
// or `.x.{pid}.tmp` — by name.
const PASSING = /\.(?:lock|breaking|tmp)$/;

/** How a log's finished lines are taken across: which, and as what. @typedef {(lines: string[]) => string[]} Taken */

/**
 * How a log is merged: its lines as taken across; whether it is held under
 * its lock with an unfinished last line cut away, as the engine writes it;
 * and, for a conversation's waiting events, the trust log whose events are
 * never taken again.
 * @typedef {{taken: Taken, locked: boolean, landedIn?: string}} LogWay
 */

/** A config folder, as its variable names it, else its place in the home folder. @param {{variable: string, home: string[]}} config */
function configFolder({ variable, home }) {
  return path.resolve(process.env[variable] || path.join(os.homedir(), ...home));
}

/** What is at `at`, a link read as a link, or null where nothing is. @param {string} at */
function entryAt(at) {
  try {
    return fs.lstatSync(at);
  } catch {
    return null;
  }
}

/** Whether `at` is a file, or a link to one. @param {fs.Stats} entry @param {string} at */
function fileLike(entry, at) {
  if (entry.isFile()) return true;
  try {
    return entry.isSymbolicLink() && fs.statSync(at).isFile();
  } catch {
    return false;
  }
}

/** The finished lines of a log's text, those a newline ends, blank ones passed. @param {string} text */
const finishedLines = (text) => text.split('\n').slice(0, -1).filter((line) => line !== '');

/** The log at `file` with a last line a writer left unfinished cut away: its finished text. @param {string} file */
function cutUnfinished(file) {
  const text = textOf(file) ?? '';
  const finished = text.slice(0, text.lastIndexOf('\n') + 1);
  if (finished !== text) fs.truncateSync(file, Buffer.byteLength(finished));
  return finished;
}

/** A line's value, or null where it is no JSON. @param {string} line @returns {unknown} */
function parsed(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}

/** The event a waiting line holds: a kept line's, or the line's own; null where it holds none. @param {unknown} waiting */
function eventIn(waiting) {
  if (!isObject(waiting)) return null;
  const event = Object.hasOwn(waiting, 'event') ? waiting.event : waiting;
  return isObject(event) ? event : null;
}

/** The ids of the events the trust log at `file` holds, its finished lines'. @param {string} file */
function eventIds(file) {
  return new Set(finishedLines(textOf(file) ?? '').map((line) => eventIn(parsed(line))?.id));
}

/**
 * The lines of the log `from` taken across (`way`), those the log `to`
 * lacks appended to it in their order; whether any were — none where a
 * locked log's folder went before its lock was claimed.
 * @param {string} from @param {string} to @param {LogWay} way
 */
function appendMissing(from, to, { taken, locked, landedIn }) {
  const lines = taken(finishedLines(textOf(from) ?? ''));
  if (lines.length === 0) return false;
  const append = () => {
    const held = locked ? cutUnfinished(to) : textOf(to) ?? '';
    const known = new Set(held.split('\n'));
    const landed = landedIn === undefined ? new Set() : eventIds(landedIn);
    const missing = lines.filter((line) => !known.has(line) && !landed.has(eventIn(parsed(line))?.id));
    if (missing.length === 0) return false;
    fs.appendFileSync(to, `${held === '' || held.endsWith('\n') ? '' : '\n'}${missing.join('\n')}\n`);
    return true;
  };
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (!locked) return append();
  try {
    return withLock(`${to}.lock`, `the lock on ${to}`, append);
  } catch (err) {
    if (isObject(err) && err.code === 'ENOENT' && !fs.existsSync(path.dirname(to))) return false;
    throw err;
  }
}

/**
 * This project's waiting trust events of `lines` (the header's), those
 * whose event is of the project `project`: each kept ahead of its entry in
 * the ledger at `old` waiting on the one at `now`, any other as it is.
 * @param {string} old @param {string} now @param {string|null} project @returns {Taken}
 */
const waitingHere = (old, now, project) => (lines) => lines.flatMap((line) => {
  const waiting = parsed(line);
  if (project === null || !isObject(waiting) || eventIn(waiting)?.project !== project) return [];
  const { awaits } = waiting;
  const repointed = Object.hasOwn(waiting, 'event') && isObject(awaits) && awaits.ledger === old;
  return [repointed ? JSON.stringify({ ...waiting, awaits: { ...awaits, ledger: now } }) : line];
});

/**
 * How the log at the path `rel` from the config folder is merged (the
 * header's), or null where it is no log.
 * @param {string} rel @param {LogWay} waiting how a conversation's waiting trust events are
 * @returns {LogWay|null}
 */
function logWay(rel, waiting) {
  const parts = rel.split(path.sep);
  if (rel === TRUST_LOG) return { taken: (lines) => lines, locked: true };
  if (rel === DECISION_CHECKS) return { taken: (lines) => lines, locked: false };
  return parts.length === 3 && parts[0] === CONVERSATIONS && parts[2] === WAITING ? waiting : null;
}

/**
 * What the folder `to` lacks of `from` copied into it (the header's): each
 * entry copied or log added to, by its path from the config folder.
 * @param {string} from @param {string} to @param {LogWay} waiting how a conversation's waiting trust events are merged @param {string} [rel]
 * @returns {string[]}
 */
function copyMissing(from, to, waiting, rel = '') {
  return namesIn(from).filter((name) => !PASSING.test(name)).flatMap((name) => {
    const at = path.join(from, name);
    const dest = path.join(to, name);
    const inside = rel === '' ? name : path.join(rel, name);
    const entry = entryAt(at);
    if (entry === null) return [];
    if (entry.isDirectory()) return copyMissing(at, dest, waiting, inside);
    const way = fileLike(entry, at) ? logWay(inside, waiting) : null;
    if (way !== null) return appendMissing(at, dest, way) ? [inside] : [];
    if (entryAt(dest) !== null) return [];
    return copied(at, dest, entry) ? [inside] : [];
  });
}

/**
 * The file or link at `at`, its `entry`, read: what writes it, never over
 * anything there.
 * @param {string} at @param {fs.Stats} entry @returns {(dest: string) => void}
 */
function readOut(at, entry) {
  if (entry.isSymbolicLink()) {
    const link = fs.readlinkSync(at);
    return (dest) => fs.symlinkSync(link, dest);
  }
  const bytes = fs.readFileSync(at);
  return (dest) => fs.writeFileSync(dest, bytes, { mode: entry.mode & 0o777, flag: 'wx' });
}

/**
 * The file or link at `at` copied to `dest`, its folder made once it has
 * been read: whether it was — not where it went before it was read, or
 * `dest` was made meanwhile.
 * @param {string} at @param {string} dest @param {fs.Stats} entry
 */
function copied(at, dest, entry) {
  try {
    const write = readOut(at, entry);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    write(dest);
    return true;
  } catch (err) {
    if (isObject(err) && (err.code === 'ENOENT' || err.code === 'EEXIST')) return false;
    throw err;
  }
}

/** The record of the person at `file` with today's version line where it carries Ledger's; whether it did. @param {string} file */
function renameVersionLine(file) {
  const text = textOf(file);
  if (text === null || !OLD_VERSION_LINE.test(text)) return false;
  writeWhole(file, text.replace(OLD_VERSION_LINE, (_, version) => `<!-- Agentic Workflows: the record of you, version ${version} -->`));
  return true;
}

/** The notice of the old folder kept, and of the variable that named it, which this version does not read. @param {string} from @param {string} to */
function keptNotice(from, to) {
  const kept = `This Mac's config was copied from ${from} into ${to}, and ${from} is kept for projects still on version 0.9.x: delete it once none is.`;
  return process.env[OLD_CONFIG.variable]
    ? `${kept} This version reads ${NEW_CONFIG.variable}, never ${OLD_CONFIG.variable}: set it to keep this version's config somewhere else.`
    : kept;
}

/**
 * This Mac's config copied to today's folder (the header's): what changed —
 * anything copied, and the person's record's version line — and the
 * notice, where the old folder is there.
 * @param {{oldRoot: string, root: string, project: string|null}} at the project's state as its ledger was named under the old names, as it is named now, and the project's id
 * @returns {{changed: boolean[], notice: string|null}}
 */
function copyConfig({ oldRoot, root, project }) {
  const from = configFolder(OLD_CONFIG);
  const to = configFolder(NEW_CONFIG);
  if (from === to || !fs.existsSync(from)) return { changed: [], notice: null };
  const took = copyMissing(from, to, { taken: waitingHere(oldRoot, root, project), locked: true, landedIn: path.join(to, TRUST_LOG) });
  const person = took.includes(PERSON) && renameVersionLine(path.join(to, PERSON));
  return { changed: [took.length > 0, person], notice: keptNotice(from, to) };
}

module.exports = { copyConfig };

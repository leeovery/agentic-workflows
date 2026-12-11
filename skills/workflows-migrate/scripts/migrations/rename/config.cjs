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
//   never the config.
// - The logs kept a line at a time — `trust.jsonl` and
//   `decision-checks.jsonl`, and each conversation's waiting trust events,
//   `trust-pending.jsonl` — each take the lines the new folder's copy
//   lacks, appended in their order under the copy's lock as the engine
//   holds it (`{file}.lock`). A last line a writer has not finished is
//   never taken, and one left unfinished in the new copy is cut away first,
//   as the engine cuts it.
// - Each trust event waiting on this project's ledger names its new root:
//   those copied, as they are compared and appended, and those the new
//   folder held already, rewritten under the same lock.
// - The record of the person copied in carries today's version line.
// - `~/.config/workflows/`, which a project from before the reshape reads,
//   is never touched.
//

const fs = require('fs');
const os = require('os');
const path = require('path');
const { isObject, textOf, writeWhole, withLock } = require('./io.cjs');

const OLD_CONFIG = { variable: 'LEDGER_CONFIG_DIR', home: ['.config', 'ledger'] };
const NEW_CONFIG = { variable: 'AGENTIC_WORKFLOWS_CONFIG_DIR', home: ['.config', 'agentic-workflows'] };
const LOGS = ['trust.jsonl', 'decision-checks.jsonl'];
const CONVERSATIONS = 'conversations';
const WAITING = 'trust-pending.jsonl';
const PERSON = 'person.md';
const OLD_VERSION_LINE = /^<!-- Ledger: the record of you, version (\d+) -->$/m;
// A lock, its breaking guard, and a file staged beside its target — `x.tmp`
// or `.x.{pid}.tmp` — by name.
const PASSING = /\.(?:lock|breaking|tmp)$/;

/** How a log's line is taken across: as it is, or, a waiting trust event, repointed. @typedef {(line: string) => string} LineOf */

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

/** Whether the log at the path `rel` from the config folder is kept a line at a time (the header's). @param {string} rel */
function isLog(rel) {
  const parts = rel.split(path.sep);
  return (parts.length === 1 && LOGS.includes(rel)) || (parts.length === 3 && parts[0] === CONVERSATIONS && parts[2] === WAITING);
}

/** The finished lines of a log's text: those a newline ends. @param {string} text */
const finishedLines = (text) => text.split('\n').slice(0, -1);

/**
 * The log at `file` with a last line a writer left unfinished cut away:
 * its finished text.
 * @param {string} file
 */
function cutUnfinished(file) {
  const text = textOf(file) ?? '';
  const finished = text.slice(0, text.lastIndexOf('\n') + 1);
  if (finished !== text) fs.truncateSync(file, Buffer.byteLength(finished));
  return finished;
}

/**
 * The finished lines of the log `from`, each taken as `lineOf` takes it,
 * that the log `to` lacks, appended to it in their order under its lock;
 * whether any were.
 * @param {string} from @param {string} to @param {LineOf} lineOf
 */
function appendMissing(from, to, lineOf) {
  const lines = finishedLines(textOf(from) ?? '').filter((line) => line !== '').map(lineOf);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  return withLock(`${to}.lock`, `the lock on ${to}`, () => {
    const known = new Set(finishedLines(cutUnfinished(to)));
    const missing = lines.filter((line) => !known.has(line));
    if (missing.length === 0) return false;
    fs.appendFileSync(to, `${missing.join('\n')}\n`);
    return true;
  });
}

/**
 * What the folder `to` lacks of `from` copied into it (the header's): each
 * entry copied or log added to, by its path from the config folder.
 * @param {string} from @param {string} to @param {LineOf} waiting how a waiting trust event is taken across @param {string} [rel]
 * @returns {string[]}
 */
function copyMissing(from, to, waiting, rel = '') {
  return fs.readdirSync(from).sort().filter((name) => !PASSING.test(name)).flatMap((name) => {
    const at = path.join(from, name);
    const dest = path.join(to, name);
    const inside = rel === '' ? name : path.join(rel, name);
    const entry = /** @type {fs.Stats} */ (entryAt(at));
    if (entry.isDirectory()) return copyMissing(at, dest, waiting, inside);
    if (entry.isFile() && isLog(inside)) return appendMissing(at, dest, name === WAITING ? waiting : (line) => line) ? [inside] : [];
    if (entryAt(dest) !== null) return [];
    fs.mkdirSync(to, { recursive: true });
    if (entry.isSymbolicLink()) fs.symlinkSync(fs.readlinkSync(at), dest);
    else fs.copyFileSync(at, dest);
    return [inside];
  });
}

/** A waiting trust event's line, waiting on the ledger at `now` where it waited on the one at `old`. @param {string} old @param {string} now @returns {LineOf} */
const repointed = (old, now) => (line) => {
  let kept;
  try {
    kept = JSON.parse(line);
  } catch {
    return line;
  }
  return isObject(kept) && isObject(kept.awaits) && kept.awaits.ledger === old ? JSON.stringify({ ...kept, awaits: { ...kept.awaits, ledger: now } }) : line;
};

/** Each trust event waiting in `file` taken as `lineOf` takes it, under the file's lock; whether any changed. @param {string} file @param {LineOf} lineOf */
function repointWaiting(file, lineOf) {
  if (!fs.existsSync(file)) return false;
  return withLock(`${file}.lock`, `the lock on ${file}`, () => {
    const text = textOf(file) ?? '';
    const next = text.split('\n').map((line) => (line === '' ? line : lineOf(line))).join('\n');
    if (next === text) return false;
    writeWhole(file, next);
    return true;
  });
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
 * anything copied, trust events repointed, the person's record's version
 * line — and the notice, where the old folder is there.
 * @param {string} oldRoot the project's state as its ledger was named under the old names @param {string} root as it is named now
 * @returns {{changed: boolean[], notice: string|null}}
 */
function copyConfig(oldRoot, root) {
  const from = configFolder(OLD_CONFIG);
  const to = configFolder(NEW_CONFIG);
  const there = from !== to && fs.existsSync(from);
  const waiting = repointed(oldRoot, root);
  const copied = there ? copyMissing(from, to, waiting) : [];
  const conversations = path.join(to, CONVERSATIONS);
  const ids = fs.existsSync(conversations) ? fs.readdirSync(conversations).sort() : [];
  const moved = ids.map((id) => repointWaiting(path.join(conversations, id, WAITING), waiting));
  const person = copied.includes(PERSON) && renameVersionLine(path.join(to, PERSON));
  return { changed: [copied.length > 0, moved.some(Boolean), person], notice: there ? keptNotice(from, to) : null };
}

module.exports = { copyConfig };

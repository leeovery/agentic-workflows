'use strict';

//
// The move off Ledger's names (082): this Mac's config, from
// `LEDGER_CONFIG_DIR`, else `~/.config/ledger/`, copied to
// `AGENTIC_WORKFLOWS_CONFIG_DIR`, else `~/.config/agentic-workflows/`. The
// old folder is never changed: another project on the Mac may still be on
// 0.9.x, reading it, and a notice says to delete it once none is.
//
// - What the new folder lacks is copied, file by file at any depth: a
//   conversation's folder the new one holds too is merged, each file the
//   new one lacks copied in, and each it has left as it is. The two logs
//   kept a line at a time, `trust.jsonl` and `decision-checks.jsonl`, each
//   take the lines the new folder's copy lacks, appended in their order.
// - In every conversation's folder there, each trust event kept waiting on
//   this project's ledger names its new root.
// - The record of the person copied in carries today's version line.
// - `~/.config/workflows/`, which a project from before the reshape reads,
//   is never touched.
//

const fs = require('fs');
const os = require('os');
const path = require('path');
const { isObject, textOf, writeWhole, namesIn } = require('./io.cjs');

const OLD_CONFIG = { variable: 'LEDGER_CONFIG_DIR', home: ['.config', 'ledger'] };
const NEW_CONFIG = { variable: 'AGENTIC_WORKFLOWS_CONFIG_DIR', home: ['.config', 'agentic-workflows'] };
const LOGS = ['trust.jsonl', 'decision-checks.jsonl'];
const CONVERSATIONS = 'conversations';
const WAITING = 'trust-pending.jsonl';
const PERSON = 'person.md';
const OLD_VERSION_LINE = /^<!-- Ledger: the record of you, version (\d+) -->$/m;

/** A config folder, as its variable names it, else its place in the home folder. @param {{variable: string, home: string[]}} config */
function configFolder({ variable, home }) {
  return path.resolve(process.env[variable] || path.join(os.homedir(), ...home));
}

/** The lines of the log `from` the log `to` lacks appended to it, in their order; whether any were. @param {string} from @param {string} to */
function appendMissing(from, to) {
  const held = textOf(to) ?? '';
  const known = new Set(held.split('\n'));
  const missing = (textOf(from) ?? '').split('\n').filter((line) => line !== '' && !known.has(line));
  if (missing.length === 0) return false;
  fs.appendFileSync(to, `${held === '' || held.endsWith('\n') ? '' : '\n'}${missing.join('\n')}\n`);
  return true;
}

/**
 * What the folder `to` lacks of `from` copied into it (the header's): each
 * file copied or log added to, named from `from`.
 * @param {string} from @param {string} to @param {boolean} top whether these are the config folders themselves, where the logs are
 * @returns {string[]}
 */
function copyMissing(from, to, top) {
  return namesIn(from).flatMap((name) => {
    const at = path.join(from, name);
    const dest = path.join(to, name);
    if (fs.statSync(at).isDirectory()) return copyMissing(at, dest, false).map((rel) => path.join(name, rel));
    if (top && LOGS.includes(name) && fs.existsSync(dest)) return appendMissing(at, dest) ? [name] : [];
    if (fs.existsSync(dest)) return [];
    fs.mkdirSync(to, { recursive: true });
    fs.copyFileSync(at, dest);
    return [name];
  });
}

/** Each trust event waiting in `file` on the ledger at `old` waiting on the one at `now`; whether any was. @param {string} file @param {string} old @param {string} now */
function repointWaiting(file, old, now) {
  const text = textOf(file);
  if (text === null) return false;
  let changed = false;
  const lines = text.split('\n').map((line) => {
    let kept;
    try {
      kept = JSON.parse(line);
    } catch {
      return line;
    }
    if (!isObject(kept) || !isObject(kept.awaits) || kept.awaits.ledger !== old) return line;
    changed = true;
    return JSON.stringify({ ...kept, awaits: { ...kept.awaits, ledger: now } });
  });
  if (changed) writeWhole(file, lines.join('\n'));
  return changed;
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
  const copied = there ? copyMissing(from, to, true) : [];
  const conversations = path.join(to, CONVERSATIONS);
  const repointed = namesIn(conversations).map((id) => repointWaiting(path.join(conversations, id, WAITING), oldRoot, root));
  const person = copied.includes(PERSON) && renameVersionLine(path.join(to, PERSON));
  return { changed: [copied.length > 0, repointed.some(Boolean), person], notice: there ? keptNotice(from, to) : null };
}

module.exports = { copyConfig };

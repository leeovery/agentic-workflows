'use strict';

//
// The move off Ledger's names (082): the file, git and lock helpers its
// parts share. Every git call runs as the reshape's do, with hooks off and
// the caller's repository environment cleared (reshape/shared.cjs).
//

const fs = require('fs');
const { git } = require('../reshape/shared.cjs');

/** @param {unknown} v @returns {v is Record<string, any>} */
function isObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/** A file's text, or null where it cannot be read. @param {string} file */
function textOf(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
}

/** `file` written whole: beside it, then renamed in, its mode kept. @param {string} file @param {string} content */
function writeWhole(file, content) {
  const staged = `${file}.${process.pid}.tmp`;
  const mode = fs.existsSync(file) ? fs.statSync(file).mode & 0o777 : undefined;
  fs.writeFileSync(staged, content, mode === undefined ? {} : { mode });
  fs.renameSync(staged, file);
}

/** The names a folder holds, sorted; none where it cannot be read. @param {string} dir */
function namesIn(dir) {
  try {
    return fs.readdirSync(dir).sort();
  } catch {
    return [];
  }
}

/** @param {unknown} data */
function jsonText(data) {
  return JSON.stringify(data, null, 2) + '\n';
}

/** What a git call printed; a git that fails throws, naming it. @param {string} cwd @param {string[]} args */
function mustGit(cwd, args) {
  const res = git(cwd, args);
  if (!res.ok) throw new Error(`git ${args.join(' ')} failed in ${cwd}: ${res.stderr.trim()}`);
  return res.stdout;
}

/** A path that resolves symbolic links where it is there, as given where it is not. @param {string} at */
function realOf(at) {
  try {
    return fs.realpathSync(at);
  } catch {
    return at;
  }
}

/**
 * The process a lock file names as its holder: a bare pid, as the commit
 * lock records it, or `{pid}`, as the state's locks do; null where it names
 * none.
 * @param {string} file @returns {number|null}
 */
function lockHolder(file) {
  const text = (textOf(file) ?? '').trim();
  let pid;
  try {
    const record = JSON.parse(text);
    pid = isObject(record) ? record.pid : record;
  } catch {
    return null;
  }
  return Number.isInteger(pid) && pid > 0 ? pid : null;
}

/** Whether the process `pid` runs. @param {number} pid */
function runs(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return isObject(err) && err.code === 'EPERM';
  }
}

/** This process paused for `ms`. @param {number} ms */
function pause(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

module.exports = { isObject, textOf, writeWhole, namesIn, jsonText, mustGit, realOf, lockHolder, runs, pause };

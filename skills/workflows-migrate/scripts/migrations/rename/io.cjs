'use strict';

//
// The move off Ledger's names (082): the file, git and lock helpers its
// parts share. Every git call runs as the reshape's do, with hooks off and
// the caller's repository environment cleared (reshape/shared.cjs). A lock
// reads as the engine wrote it, and is claimed as the engine claims one, so
// a process of either version waits on the other.
//

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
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

/**
 * A path with its symbolic links resolved: its nearest folder that is
 * there resolved, and the rest, gone, joined back — so a path whose folder
 * went reads in the same form as one still there.
 * @param {string} at
 */
function realOf(at) {
  const whole = path.resolve(at);
  for (let there = whole; ; there = path.dirname(there)) {
    try {
      return path.join(fs.realpathSync(there), path.relative(there, whole));
    } catch {
      if (there === path.dirname(there)) return whole;
    }
  }
}

// A lock as the engine keeps one: claimed exclusively, its record written
// beside it and linked into place; waited on while its holder runs, up to
// as long as the engine waits on its state's lock; taken over from a
// holder that is gone, and from one whose record does not read once it is
// stale. A lock is broken as the engine breaks one: under a guard,
// `{lock}.breaking`, made exclusively, the lock judged again inside it
// before it goes, so two processes judging the same dead lock never both
// take it — a guard its breaker left healing once it is stale.
const LOCK_TIMEOUT_MS = 60000;
const LOCK_STALE_MS = 30000;
const LOCK_RETRY_MS = 50;
const PS_TIMEOUT_MS = 5000;

/**
 * The process a lock file names as its holder, with its start where the
 * record keeps it: a bare pid, as the commit lock records it, or `{pid,
 * pid_start}`, as a claim is made; null where it names none.
 * @param {string} file @returns {{pid: number, start: string|null}|null}
 */
function lockRecord(file) {
  let record;
  try {
    record = JSON.parse((textOf(file) ?? '').trim());
  } catch {
    return null;
  }
  const pid = isObject(record) ? record.pid : record;
  if (!Number.isInteger(pid) || pid <= 0) return null;
  return { pid, start: isObject(record) && typeof record.pid_start === 'string' && record.pid_start !== '' ? record.pid_start : null };
}

/** When the process `pid` started, as the engine records it — `ps`'s `lstart`, in UTC and the C locale — or null where it cannot be read. @param {number} pid */
function startOf(pid) {
  const res = spawnSync('ps', ['-p', String(pid), '-o', 'lstart='], { encoding: 'utf8', env: { ...process.env, TZ: 'UTC', LC_ALL: 'C' }, timeout: PS_TIMEOUT_MS });
  return res.status === 0 ? res.stdout.trim() || null : null;
}

/** Whether the process `pid` runs. @param {number} pid */
function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return isObject(err) && err.code === 'EPERM';
  }
}

/**
 * Whether the lock at `file` stands: its holder runs — started when the
 * record says, where it says, so a pid reused since is not taken for it —
 * or its record does not read and it is not yet stale.
 * @param {string} file
 */
function lockStands(file) {
  const record = lockRecord(file);
  if (record === null) {
    try {
      return Date.now() - fs.lstatSync(file).mtimeMs <= LOCK_STALE_MS;
    } catch {
      return false;
    }
  }
  if (!alive(record.pid)) return false;
  const start = record.start === null ? null : startOf(record.pid);
  return start === null || start === record.start;
}

/** This process's own record, as a claim holds it. @type {string|null} */
let ownRecord = null;

/** Whether `file` was made, holding this process's record, where nothing held its name. @param {string} file */
function created(file) {
  ownRecord ??= JSON.stringify({ pid: process.pid, pid_start: startOf(process.pid) });
  const staged = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(staged, ownRecord);
  try {
    fs.linkSync(staged, file);
    return true;
  } catch (err) {
    if (!(isObject(err) && err.code === 'EEXIST')) throw err;
    return false;
  } finally {
    fs.rmSync(staged, { force: true });
  }
}

/** The lock at `file` claimed for this process, waiting on a holder that stands; `name` names it where the wait runs out. @param {string} file @param {string} name */
function claim(file, name) {
  const deadline = Date.now() + LOCK_TIMEOUT_MS;
  while (!created(file)) {
    if (!lockStands(file) && broken(file)) continue;
    if (Date.now() >= deadline) throw new Error(`timed out waiting for ${name} at ${file}, which process ${lockRecord(file)?.pid ?? 'unknown'} holds, so the move stopped — start again once it lets go`);
    pause(LOCK_RETRY_MS);
  }
}

/**
 * Whether this process broke the lock at `file` (the header's): false
 * where another breaker holds the guard, or the lock stands once judged
 * inside it.
 * @param {string} file
 */
function broken(file) {
  const guard = `${file}.breaking`;
  let fd;
  try {
    fd = fs.openSync(guard, 'wx');
  } catch {
    try {
      if (Date.now() - fs.lstatSync(guard).mtimeMs > LOCK_STALE_MS) fs.unlinkSync(guard);
    } catch {
      // the guard went meanwhile
    }
    return false;
  }
  try {
    fs.writeSync(fd, String(process.pid));
    if (lockStands(file)) return false;
    fs.unlinkSync(file);
    return true;
  } catch {
    return false;
  } finally {
    fs.closeSync(fd);
    fs.rmSync(guard, { force: true });
  }
}

/** The lock at `file` let go, where it is still this process's. @param {string} file */
function release(file) {
  if (lockRecord(file)?.pid === process.pid) fs.rmSync(file, { force: true });
}

/**
 * Run `fn` holding the lock at `file` (`claim`).
 * @template T
 * @param {string} file @param {string} name @param {() => T} fn @returns {T}
 */
function withLock(file, name, fn) {
  claim(file, name);
  try {
    return fn();
  } finally {
    release(file);
  }
}

/** This process paused for `ms`. @param {number} ms */
function pause(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

module.exports = { isObject, textOf, writeWhole, namesIn, jsonText, mustGit, realOf, lockStands, claim, release, withLock };

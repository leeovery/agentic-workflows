'use strict';

//
// The move off Ledger's names (082): the file, git and lock helpers its
// parts share. Every git call runs as the reshape's do, with hooks off and
// the caller's repository environment cleared (reshape/shared.cjs). A lock
// is claimed, held and broken as the engine does it, so a process of either
// version waits on the other.
//

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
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

// A lock as the engine keeps one, ported from its kernel (manifest-io.cjs
// and process.cjs, unchanged since 0.9.8), which a migration may not load:
// a claim is made exclusively, its record — `{pid, pid_start}` — written
// beside it and linked into place; it is held while its owner runs, or,
// where no owner can be read, while it is younger than it takes to go
// stale; a claim abandoned is broken under a guard, `{lock}.breaking`,
// made exclusively, the claim judged again inside it before it goes, and a
// guard its breaker left heals once stale; a claim found gone is made
// again at once, never broken. A lock the engine makes as a bare file — the
// commit lock — is broken the same way once it is stale by its age alone.
const LOCK_STALE_MS = 30000;
const LOCK_RETRY_MS = 50;
const LOCK_TIMEOUT_MS = 60000;
const PS_TIMEOUT_MS = 10000;

/** @param {number} ms */
function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** When the process `pid` started, as `ps` prints it in UTC and the C locale, or null where it cannot be read. @param {number} pid */
function processStartTime(pid) {
  try {
    const out = execFileSync('ps', ['-p', String(pid), '-o', 'lstart='], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, TZ: 'UTC', LC_ALL: 'C' }, timeout: PS_TIMEOUT_MS,
    });
    return out.trim() || null;
  } catch { return null; }
}

/** @type {string|null} */
let ownStart = null;

/** This process's own start time, read once. */
function ownStartTime() {
  ownStart ??= processStartTime(process.pid);
  return ownStart;
}

/** Whether the process `pid` runs. @param {number} pid */
function processAlive(pid) {
  try { process.kill(pid, 0); return true; }
  catch (err) { return /** @type {NodeJS.ErrnoException} */ (err).code === 'EPERM'; }
}

/**
 * Whether a record's owner still runs: its pid alive, and started when the
 * record says, where it says — a start that cannot be read proving nothing.
 * @param {{pid?: number|null, pid_start?: string|null}} record
 */
function ownerAlive(record) {
  if (!record.pid || !processAlive(record.pid)) return false;
  if (!record.pid_start) return true;
  const start = processStartTime(record.pid);
  return start == null || start === record.pid_start;
}

/** The owner a claim's record names — null where it names none. @param {string} record @returns {{pid?: number, pid_start?: string|null}|null} */
function ownerIn(record) {
  try {
    const owner = JSON.parse(record);
    return owner && typeof owner === 'object' ? owner : null;
  } catch {
    return null;
  }
}

/** The owner a claim file records — null where it cannot be read. @param {string} claimFile */
function claimOwner(claimFile) {
  try {
    return ownerIn(fs.readFileSync(claimFile, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Where a claim stands: `gone`; `held` while its owner still runs — or,
 * where no owner can be read, while it is younger than `staleMs`; and
 * `abandoned` after. Its record and its age are read through one open, so
 * both are the same claim's.
 * @param {string} claimFile @param {number} staleMs
 * @returns {'gone'|'held'|'abandoned'}
 */
function claimState(claimFile, staleMs) {
  let fd;
  try {
    fd = fs.openSync(claimFile, 'r');
  } catch (e) {
    if (!(e && typeof e === 'object' && 'code' in e) || e.code !== 'ENOENT') throw e;
    return 'gone';
  }
  try {
    const owner = ownerIn(fs.readFileSync(fd, 'utf8'));
    const stands = owner ? ownerAlive(owner) : Date.now() - fs.fstatSync(fd).mtimeMs <= staleMs;
    return stands ? 'held' : 'abandoned';
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * Create `claimFile` holding `record`, exclusively: written whole beside it
 * and linked into place, so no reader ever meets an empty claim.
 * @param {string} claimFile @param {string} record
 * @returns {boolean} whether this process created it
 */
function createClaim(claimFile, record) {
  const tmp = `${claimFile}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, record);
  try {
    fs.linkSync(tmp, claimFile);
    return true;
  } catch (e) {
    if (!(e && typeof e === 'object' && 'code' in e) || e.code !== 'EEXIST') throw e;
    return false;
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

/**
 * Break a lock, at most one contender at a time, where `breakable` says so,
 * asked again inside the guard before the unlink; a dead breaker's guard
 * heals once older than `staleMs`.
 * @param {string} lockFile @param {() => boolean} breakable @param {number} staleMs
 * @returns {boolean} true when this process performed the break
 */
function breakGuarded(lockFile, breakable, staleMs) {
  const guard = `${lockFile}.breaking`;
  let fd;
  try {
    fd = fs.openSync(guard, 'wx');
  } catch {
    try {
      if (Date.now() - fs.statSync(guard).mtimeMs > staleMs) fs.unlinkSync(guard);
    } catch { /* guard already gone */ }
    return false;
  }
  try {
    fs.writeSync(fd, String(process.pid));
    if (breakable()) {
      fs.unlinkSync(lockFile);
      return true;
    }
    return false;
  } catch {
    return false; // lock vanished — already broken, not yet re-acquired
  } finally {
    fs.closeSync(fd);
    try { fs.unlinkSync(guard); } catch { /* healed from under us */ }
  }
}

/** Break a lock older than `staleMs` (`breakGuarded`), by its age alone. @param {string} lockFile @param {number} staleMs */
function breakStaleLockFile(lockFile, staleMs) {
  return breakGuarded(lockFile, () => Date.now() - fs.statSync(lockFile).mtimeMs > staleMs, staleMs);
}

/** Whether the file at `file` is older than `staleMs`; false where it is gone. @param {string} file @param {number} staleMs */
function olderThan(file, staleMs) {
  try {
    return Date.now() - fs.lstatSync(file).mtimeMs > staleMs;
  } catch {
    return false;
  }
}

/**
 * Break the claim at `claimFile` where it is abandoned, as a claim's
 * contender does (`tryClaimFile`): whether this process broke it.
 * @param {string} claimFile @param {number} staleMs
 */
function breakAbandoned(claimFile, staleMs) {
  const abandoned = () => claimState(claimFile, staleMs) === 'abandoned';
  return abandoned() && breakGuarded(claimFile, abandoned, staleMs);
}

/** @param {string} lockFile */
function releaseLockFile(lockFile) {
  try { fs.unlinkSync(lockFile); } catch { /* already gone */ }
}

/**
 * Claim `claimFile` for this process without waiting: created exclusively
 * with this process's identity, or taken over, guarded, from an owner
 * abandoned; a claim found gone is created again, never broken. Its
 * release lets go of the claim where it still records what was written
 * — at `claimFile`, or where it was moved since.
 * @param {string} claimFile @param {number} [staleMs]
 * @returns {((at?: string) => void)|null} the release, or null while another holds it
 */
function tryClaimFile(claimFile, staleMs = LOCK_STALE_MS) {
  const own = { pid: process.pid, pid_start: ownStartTime() };
  const release = (at = claimFile) => {
    const owner = claimOwner(at);
    if (owner && owner.pid === own.pid && owner.pid_start === own.pid_start) releaseLockFile(at);
  };
  const abandoned = () => claimState(claimFile, staleMs) === 'abandoned';
  for (let attempt = 0; attempt < 2; attempt++) {
    if (createClaim(claimFile, JSON.stringify(own))) return release;
    const state = claimState(claimFile, staleMs);
    if (state === 'held') return null;
    if (state === 'abandoned') breakGuarded(claimFile, abandoned, staleMs);
  }
  return null;
}

/**
 * Claim the lock at `lockFile`, waiting up to `timeoutMs` for a live
 * holder; `name` names it where the wait runs out.
 * @param {string} lockFile @param {string} name @param {number} [timeoutMs]
 * @returns {(at?: string) => void} the release (`tryClaimFile`)
 */
function claimStateLock(lockFile, name, timeoutMs = LOCK_TIMEOUT_MS) {
  const deadline = Date.now() + timeoutMs;
  let release = tryClaimFile(lockFile);
  while (release === null) {
    if (Date.now() >= deadline) {
      throw new Error(`timed out waiting for ${name} at ${lockFile}, which process ${claimOwner(lockFile)?.pid ?? 'unknown'} holds, so the move stopped — start again once it lets go`);
    }
    sleepSync(LOCK_RETRY_MS);
    release = tryClaimFile(lockFile);
  }
  return release;
}

/**
 * Run `fn` holding the lock at `file` (`claimStateLock`).
 * @template T
 * @param {string} file @param {string} name @param {() => T} fn @returns {T}
 */
function withLock(file, name, fn) {
  const release = claimStateLock(file, name);
  try {
    return fn();
  } finally {
    release();
  }
}

module.exports = {
  LOCK_STALE_MS, LOCK_RETRY_MS, PS_TIMEOUT_MS, isObject, textOf, writeWhole, namesIn, jsonText, mustGit, realOf,
  claimState, breakGuarded, breakStaleLockFile, olderThan, breakAbandoned, tryClaimFile, claimStateLock, withLock,
};

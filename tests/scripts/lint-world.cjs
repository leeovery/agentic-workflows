'use strict';

// What the lint's suites share (test-conventions-lint.cjs and the suites of
// its check modules): temp skills, a folder made for each test and removed
// after it, and a file written in one.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

/**
 * The calling suite's temp skills, each folder named from `prefix` so a
 * leftover names its suite: `withTemp(fn)`, `fn` given a fresh folder and
 * its answer returned, the folder removed after it; and `write(dir,
 * relPath, content)`, a file written there, its folders made, its path
 * answered — `content` given as text or as its lines.
 * @param {string} prefix
 */
function tempSkills(prefix) {
  /** @template T @param {(dir: string) => T} fn @returns {T} */
  function withTemp(fn) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
    try {
      return fn(dir);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }

  /** @param {string} dir @param {string} relPath @param {string|string[]} content */
  function write(dir, relPath, content) {
    const p = path.join(dir, relPath);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, Array.isArray(content) ? content.join('\n') : content);
    return p;
  }

  return { withTemp, write };
}

module.exports = { tempSkills };

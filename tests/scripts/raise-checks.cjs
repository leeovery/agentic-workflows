'use strict';

// The raise: lint check 40 (CONVENTIONS' The Framework Load), a pure function
// `(files) => violations[]` the conventions lint registers and runs over the
// corpus (test-conventions-lint.cjs). A call is raised one way: by loading
// raising-a-call.md at the point it comes up, with its parameters — `with`
// its values, or entering one of its sections `from **…**` — in a phase that
// raises a call, or a shared reference that raises one. So in a skill's
// prose:
// - no raw `raise` is named outside raising-a-call.md, in a code span or an
//   engine call, but the queue's own verbs, `raise waiting`, `raise draw`
//   and `raise aside`, which the build's waiting questions take;
// - a load of it carries its parameters: one with none raises nothing;
// - it loads only in the phases that raise, or a shared reference;
// - and never under a skill's `## Instructions`, which holds the framework
//   load alone.
// A skill's scripts and content are no prose it loads, and the start skill's
// migration directive is out of scope: a live migration answers the raises
// its directive draws with no load of the file. Its suite is
// test-raise-checks.cjs.

const path = require('node:path');
const { readLines, parseFences } = require('./route-graph.cjs');
const { loadsOf } = require('./load-checks.cjs');

// The phases that raise a call, as CONVENTIONS' The Framework Load names them.
const RAISING_SKILLS = new Set([
  'workflows-discussion-process',
  'workflows-investigation-process',
  'workflows-specification-process',
  'workflows-implementation-process',
  'workflows-quick-fix-process',
  'workflows-review-process',
]);
const SHARED_SKILL = 'workflows-shared';

const RAISING_A_CALL = /\/skills\/workflows-shared\/references\/raising-a-call\.md$/;
const MIGRATION_DIRECTIVE = /\/skills\/workflows\/references\/migration-directive\.md$/;
const INSTRUCTIONS = /^##\s+Instructions\s*$/;
// A raise named in a code span or an engine call, but the queue's own verbs.
const QUEUE = '(?!(?:waiting|draw|aside)\\b)';
const RAW_RAISE = new RegExp(`\`raise(?:\`| ${QUEUE}[^\`]*\`)|engine\\.cjs raise ${QUEUE}`);
// A load of it with its parameters, or entering one of its sections.
const WITH_PARAMETERS = /raising-a-call\.md\)\*\*\s+(?:with\s|from\s\*\*)/;

/** @param {string} file */
const posix = (file) => file.split(path.sep).join('/');

/** Whether a file is prose a skill loads: its backbone, or one of its references. @param {string} file */
function isSkillProse(file) {
  return /\/skills\/[^/]+\/(?:SKILL\.md|references\/.+\.md)$/.test(posix(file));
}

/** The skill a file under `skills/` belongs to, by its folder. @param {string} file */
function skillOf(file) {
  const parts = posix(file).split('/');
  return parts[parts.lastIndexOf('skills') + 1] ?? null;
}

/** Whether a file's line sits under its `## Instructions` heading. @param {string[]} lines @param {boolean[]} inFence @param {number} at zero-based */
function underInstructions(lines, inFence, at) {
  for (let i = at - 1; i >= 0; i--) {
    if (!inFence[i] && /^#{1,6}\s/.test(lines[i])) return INSTRUCTIONS.test(lines[i]);
  }
  return false;
}

/**
 * Lint check 40.
 * @param {string[]} files
 * @param {Set<string>} [raising] the skills that raise
 * @returns {{file: string, line: number, message: string}[]}
 */
function checkRaisingLoads(files, raising = RAISING_SKILLS) {
  const out = [];
  for (const file of files) {
    if (!isSkillProse(file) || RAISING_A_CALL.test(posix(file)) || MIGRATION_DIRECTIVE.test(posix(file))) continue;
    const lines = readLines(file);
    const { inFence } = parseFences(lines);
    lines.forEach((line, i) => {
      if (RAW_RAISE.test(line)) out.push({ file, line: i + 1, message: 'a raw raise — a call is raised by loading raising-a-call.md at its point, with its parameters; only the queue\'s verbs, `raise waiting`, `draw` and `aside`, are named outside it' });
    });
    const skill = skillOf(file);
    for (const { target, line } of loadsOf(file)) {
      if (!RAISING_A_CALL.test(posix(target))) continue;
      if (skill !== SHARED_SKILL && !raising.has(/** @type {string} */ (skill))) {
        out.push({ file, line, message: 'raising-a-call.md loads only in a phase that raises a call, or a shared reference that raises one' });
      } else if (underInstructions(lines, inFence, line - 1)) {
        out.push({ file, line, message: 'raising-a-call.md loads at the point a call comes up, never under `## Instructions`' });
      } else if (!WITH_PARAMETERS.test(lines[line - 1])) {
        out.push({ file, line, message: 'raising-a-call.md loads with its parameters, at the point a call is raised — a load with none raises nothing' });
      }
    }
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

module.exports = { RAISING_SKILLS, checkRaisingLoads };

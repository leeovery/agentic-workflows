'use strict';

// The loads: the lint checks on a load directive (CONVENTIONS' References,
// The Skeleton and Routes, and The Design System's Chrome), each a pure
// function `(files) => violations[]` the conventions lint registers and runs
// over the corpus (test-conventions-lint.cjs):
// - `checkLoadLines` (lint check 7b): a load is its own line;
// - `checkLoadFooters` (lint check 11): the route beneath a load states its
//   return;
// - `checkInertLoadChrome` (lint check 12): a marker is earned, never on a
//   step that only loads a reference showing the person nothing.
// It also holds what the lint's other checks share with them: a load's
// target (`LOAD_TARGET`), each load a file makes (`loadsOf`) and a skill's
// step heading (`STEP_HEADING`). Its suite is test-load-checks.cjs.

const fs = require('node:fs');
const path = require('node:path');
const { readLines, parseFences, lastContentLine } = require('./route-graph.cjs');

const LOAD_TARGET = /[Ll]oad \*\*\[[^\]]+\]\(([^)]+)\)\*\*/g;
const STEP_HEADING = /^##\s+Step\s+(\S+?):?\s/;

/** Each file a load outside a fence names, resolved, with its line, one-based. @param {string} file */
function loadsOf(file) {
  const lines = readLines(file);
  const { inFence } = parseFences(lines);
  return lines.flatMap((line, i) => (inFence[i] ? [] : [...line.matchAll(LOAD_TARGET)].map(([, target]) => ({ target: path.resolve(path.dirname(file), target), line: i + 1 }))));
}

// ---------------------------------------------------------------------------
// Check 7b — a load is its own line (CONVENTIONS: References, loaded by one
// line): a load directive, `Load **[…](…)**` or `load **[…](…)**`, opens its
// line — bare, after an arrow, a list marker or a bold label — or follows
// its moment, one clause closing on the line's one colon: `{moment}: load
// …`. It never follows a sentence on its line ("… first. Load …", "…; then
// record it: load …" after another), nor is carried mid-sentence ("…, else
// load …"). A code span, a link and a bold label are read as one word, so
// their own dots and colons count for nothing. Loads inside fences are
// exempt.
// ---------------------------------------------------------------------------

/** What may open a line before its load or its moment: an arrow or a list marker, then a bold label. */
const LINE_OPENING = /^\s*(?:(?:→|[-*]|\d+\.)\s+)?(?:\*\*[^*]+\*\*\s+)?/;
/** A moment: one clause, with no sentence's end in it, closing on its one colon. */
const MOMENT = /^[^:]*:\s+$/;
const SENTENCE_END = /[.?!]\s/;

/** Whether what stands before a load on its line lets the load open it. @param {string} before */
function loadOpens(before) {
  const words = before
    .replace(LINE_OPENING, '')
    .replace(/`[^`]*`/g, 'x')
    .replace(/\*\*\[[^\]]*\]\([^)]*\)\*\*/g, 'x')
    .replace(/\*\*([^*]+)\*\*/g, '$1');
  return words === '' || (MOMENT.test(words) && !SENTENCE_END.test(words));
}

function checkLoadLines(files) {
  const out = [];
  for (const file of files) {
    const lines = readLines(file);
    const { inFence } = parseFences(lines);
    lines.forEach((line, i) => {
      if (inFence[i]) return;
      for (const at of [...line.matchAll(/\bload \*\*\[/gi)].map(({ index }) => index)) {
        if (!loadOpens(line.slice(0, at))) out.push({ file, line: i + 1, message: 'a load after a sentence on its line, or carried mid-sentence — give the load its own line, standing alone or opened by its moment (`{moment}: load …`)' });
      }
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Check 11 — the route beneath a load states its return (CONVENTIONS' The
// Skeleton and Routes). Any route directly beneath a load — nothing but blank
// lines between them — opens on `On return,`: `→ On return, proceed to
// **…**` or `→ On return, return to caller.`. A bare route reads as the next
// action, and Claude moves on before the reference has run. A route below a
// stop or a bold conditional is keyed to the person's answer or its branch,
// and stands bare. Fenced content is out of scope.
// ---------------------------------------------------------------------------

const LOAD_DIRECTIVE = /\b[Ll]oad \*\*\[/;
const BARE_ROUTE = /^(?:[-*]\s+|\d+\.\s+)?→ (?:Proceed|Return) to\b/;

function checkLoadFooters(files) {
  const out = [];
  for (const file of files) {
    const lines = readLines(file);
    const { inFence } = parseFences(lines);
    lines.forEach((line, i) => {
      if (inFence[i] || !BARE_ROUTE.test(line.trim())) return;
      const above = lastContentLine(lines, 0, i);
      if (above !== -1 && !inFence[above] && LOAD_DIRECTIVE.test(lines[above])) {
        out.push({ file, line: i + 1, message: 'a bare route beneath a load — it opens on `On return,` (`→ On return, proceed to …`, `→ On return, return to caller.`), so the reference runs before the route is taken' });
      }
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Check 12 — a marker is earned (CONVENTIONS' The Design System, Chrome). A
// step of a skill whose only work is one load carries no marker where the
// reference it loads shows the person nothing: no stop, no fence (no engine
// call, nothing drawn), no invoke, no word of the person or to them, and
// every reference it loads the same. A step with conditionals or other
// work, and a load whose target is parameterised or resolves to no file,
// are left to judgment.
// ---------------------------------------------------------------------------

const MARKER = /`[□▪] [^`]+`/;
const SHOWS_THE_PERSON = /\*\*STOP\.\*\*|^\s*(?:\d+\.\s+)?```|\bInvoke `\/|\bthe person\b|\b(?:say|tell|ask)\b/im;

/** Whether a reference, and every reference it loads, shows the person nothing. @param {string} file @param {Set<string>} visited */
function isInertRef(file, visited) {
  if (visited.has(file)) return true;
  visited.add(file);
  if (!fs.existsSync(file)) return false;
  const text = fs.readFileSync(file, 'utf8');
  if (SHOWS_THE_PERSON.test(text)) return false;
  return [...text.matchAll(LOAD_TARGET)].every(([, target]) => !target.includes('{') && isInertRef(path.resolve(path.dirname(file), target.split('#')[0]), visited));
}

function checkInertLoadChrome(files) {
  const out = [];
  for (const file of files.filter((f) => path.basename(f) === 'SKILL.md')) {
    const lines = readLines(file);
    const { inFence } = parseFences(lines);
    const steps = lines.flatMap((line, i) => (!inFence[i] && STEP_HEADING.test(line) ? [i] : []));
    for (const start of steps) {
      const next = lines.findIndex((line, j) => j > start && !inFence[j] && /^#{1,2}\s/.test(line));
      const body = lines.slice(start + 1, next === -1 ? lines.length : next).map((text, k) => ({ text: text.trim(), n: start + 1 + k }));
      const marker = body.find(({ text }) => MARKER.test(text));
      if (!marker) continue;
      const work = body.filter(({ text, n }) => text !== '' && text !== '---' && !/^`{3,}/.test(text) && !(inFence[n] && MARKER.test(text)) && n !== marker.n && !/^→ /.test(text));
      const load = work.length === 1 && /^Load \*\*\[[^\]]+\]\(([^)]+)\)\*\*/.exec(work[0].text);
      if (!load || load[1].includes('{')) continue;
      const target = path.resolve(path.dirname(file), load[1].split('#')[0]);
      if (fs.existsSync(target) && isInertRef(target, new Set())) {
        out.push({ file, line: marker.n + 1, message: `a marker on a step that only loads ${load[1]}, which shows the person nothing — a marker is earned, never on plumbing` });
      }
    }
  }
  return out;
}

module.exports = {
  LOAD_TARGET,
  STEP_HEADING,
  loadsOf,
  checkLoadLines,
  checkLoadFooters,
  checkInertLoadChrome,
};

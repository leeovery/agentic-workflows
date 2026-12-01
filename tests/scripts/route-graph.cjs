'use strict';

// The route graph: a skill's prose read as the flow it describes
// (CONVENTIONS' Routes, Conditional Routing and References), so its logic is
// complete: no broken path and no dead end. Headings and bold conditionals
// mark its nodes: each step of a SKILL.md, each request under its `## At Any
// Point`, each section of a reference and each branch. Routes and loads mark
// its edges: `→ Proceed to`, `→ On return, proceed to` and `→ Return to`
// within a file, the route to a step of the skill, a load into a file or into
// one of its sections, and `→ Return to caller for **X**` into every file
// that loads this one. A stop, a handoff's fence, an invoke and the line
// handing the work to an engine call's `next` (``Its `next` takes the work
// on.``) end a path.
//
// From the one parse come two lint checks, each a pure function
// `(files) => violations[]` the conventions lint registers:
// - `checkEndings` (lint check 20): every branch, in any file; every step
//   but the last, which is terminal; and every section of a reference that
//   must end — a lettered one, a named one a route or a load enters alone,
//   and the file's last — ends on a route, a stop, a handoff, an invoke or
//   its `next` taking the work on. A load never ends one: the reference
//   returns to the line after it, and silence there reads as the end of the
//   step, the next heading as what comes next. A request under `## At Any
//   Point` is held to none: once it is taken, the work carries on where it
//   was.
// - `checkRouteGraph` (lint check 46): every section is reached, by a route,
//   a load, or as a place the work starts (a skill's first step, its frame
//   and requests, a section of a skill with no steps, a reference the engine
//   names); and each target the graph resolves that checks 6 and 15 do not —
//   a load entering a named section, a return to a section of the caller —
//   is a heading where it lands, in every file that loads it.
//
// It also holds the parse the lint's other checks share: fences and flow
// marks. Its suite is test-route-graph.cjs.

const fs = require('node:fs');
const path = require('node:path');

// ---------------------------------------------------------------------------
// The markdown a skill is written in
// ---------------------------------------------------------------------------

const FENCE_RUN = /^\s*(?:\d+\.\s+)?(`{3,})(.*)$/; // a fence delimiter's backtick run and what follows, a numbered list item's included

/** A file's lines, carriage returns dropped. @param {string} file */
function readLines(file) {
  return fs.readFileSync(file, 'utf8').split('\n').map((l) => l.replace(/\r$/, ''));
}

/**
 * Fenced code blocks: `blocks`, each { open, close, lines: [{ n, text }] },
 * and `inFence`, true for each line inside a fence, its delimiters aside. A
 * fence closes on a bare run of at least as many backticks as opened it, so
 * a ```` fence holds ``` lines as content.
 * @param {string[]} lines
 */
function parseFences(lines) {
  /** @type {{open: number, close: number, lines: {n: number, text: string}[]}[]} */
  const blocks = [];
  const inFence = new Array(lines.length).fill(false);
  let open = -1;
  let run = 0;
  /** @type {{n: number, text: string}[]} */
  let content = [];
  for (let i = 0; i < lines.length; i++) {
    const fence = FENCE_RUN.exec(lines[i]);
    if (fence && open === -1) {
      open = i;
      run = fence[1].length;
      content = [];
      continue;
    }
    if (fence && fence[1].length >= run && fence[2].trim() === '') {
      blocks.push({ open, close: i, lines: content });
      open = -1;
      continue;
    }
    if (open !== -1) {
      inFence[i] = true;
      content.push({ n: i, text: lines[i] });
    }
  }
  return { blocks, inFence };
}

// ---------------------------------------------------------------------------
// Flow marks: headings and bold conditionals
// ---------------------------------------------------------------------------

const HEADING = /^(#{1,6})\s+(.+?)\s*$/;
const H4_BRANCH = /^If\s+\S|^Otherwise$/;
// `**If {condition}:**`, and the form with a gloss after the bold,
// `**If {condition}** ({gloss}):`, which check 43 refuses.
const BOLD_BRANCH = /^\*\*(If\s.+|Otherwise)(?::\*\*|\*\*:|\*\* \([^)]*\):)$/;
const GLOSSED_BRANCH = /^\*\*(?:If\s.+|Otherwise)\*\* \([^)]*\):$/;
const ROUTE_LINE = /^(?:[-*]\s+|\d+\.\s+)?→ (?:Proceed to|On return, proceed to|Return to|On return, return to)\b/;
const TERMINAL_STOP = /\*\*STOP\.\*\* Do not proceed — terminal condition\.$/;
const WAIT_STOP = /\*\*STOP\.\*\* Wait for the person's answer\.$/;
const INVOKE = /\bInvoke `\/[^`]+`/;
// Where an engine call's `next` carries the work on — a handoff, an invoke
// or the conversation going on — the path ends handing it over, in one form.
const NEXT_ENDING = /^Its `next` takes the work on\.$/;
const LOAD_LINE = /\b[Ll]oad \*\*\[/;
const LOAD = /\b[Ll]oad \*\*\[[^\]]+\]\(([^)]+)\)\*\*(?:\s+from\s+\*\*([^*]+)\*\*)?/g;
const LETTERED = /^[A-Z]\.\s/;

/**
 * A file's headings and bold conditionals, outside fences, in order.
 * @param {string[]} lines
 * @param {boolean[]} inFence
 * @returns {{i: number, level: number, text: string}[]} level 0 for a bold conditional
 */
function flowMarks(lines, inFence) {
  /** @type {{i: number, level: number, text: string}[]} */
  const marks = [];
  lines.forEach((line, i) => {
    if (inFence[i]) return;
    const hm = HEADING.exec(line);
    if (hm) marks.push({ i, level: hm[1].length, text: hm[2] });
    else if (BOLD_BRANCH.test(line.trimEnd())) marks.push({ i, level: 0, text: line.trimEnd() });
  });
  return marks;
}

/** Whether a mark opens a branch: an H4 conditional or a bold one. @param {{level: number, text: string}} mark */
function isBranch(mark) {
  return mark.level === 0 || (mark.level === 4 && H4_BRANCH.test(mark.text));
}

/** The last line of lines[from..to) that is neither blank nor a rule, or -1. @param {string[]} lines @param {number} from @param {number} to */
function lastContentLine(lines, from, to) {
  for (let i = to - 1; i >= from; i--) {
    const t = lines[i].trim();
    if (t !== '' && t !== '---') return i;
  }
  return -1;
}

/**
 * How line i ends what holds it: on a route, a stop of either form, a
 * handoff's fence closing there, an invoke, an engine call's `next` taking
 * the work on, a load, or none of them.
 * @param {string[]} lines @param {ReturnType<typeof parseFences>['blocks']} blocks @param {number} i
 * @returns {Ending}
 */
function endingAt(lines, blocks, i) {
  const t = lines[i].trim();
  const block = blocks.find((b) => b.close === i);
  if (block) return block.lines.some(({ text }) => /engine\.cjs handoff\b/.test(text)) ? 'handoff' : 'none';
  if (ROUTE_LINE.test(t)) return 'route';
  if (TERMINAL_STOP.test(t)) return 'terminal';
  if (WAIT_STOP.test(t)) return 'wait';
  if (INVOKE.test(t)) return 'invoke';
  if (NEXT_ENDING.test(t)) return 'next';
  if (LOAD_LINE.test(t)) return 'load';
  return 'none';
}

/**
 * How lines[from..to) ends, and on which line.
 * @param {Doc} doc @param {number} from @param {number} to
 * @returns {{kind: Ending, line: number}}
 */
function endingOf(doc, from, to) {
  const last = lastContentLine(doc.lines, from, to);
  return last === -1 ? { kind: 'none', line: from } : { kind: endingAt(doc.lines, doc.blocks, last), line: last };
}

/**
 * Whether lines[from..to) holds an end of any kind outside fences: a bold
 * branch that has met one is the sibling of the bold conditional after it,
 * one that has met none holds it nested.
 * @param {string[]} lines @param {boolean[]} inFence @param {ReturnType<typeof parseFences>['blocks']} blocks @param {number} from @param {number} to
 */
function holdsAnEnd(lines, inFence, blocks, from, to) {
  for (let i = from; i < to; i++) if (!inFence[i] && endingAt(lines, blocks, i) !== 'none') return true;
  return false;
}

// ---------------------------------------------------------------------------
// A file parsed: its sections and branches
// ---------------------------------------------------------------------------

/**
 * @typedef {{title: string, i: number, from: number, end: number, kind: 'prelude'|'step'|'request'|'frame'|'field'|'lettered'|'named'}} Section
 * @typedef {'route'|'terminal'|'wait'|'handoff'|'invoke'|'next'|'load'|'none'} Ending
 * @typedef {{i: number, from: number, end: number, level: number, boldFollows: boolean}} Branch
 * @typedef {{file: string, lines: string[], inFence: boolean[], blocks: ReturnType<typeof parseFences>['blocks'], skill: boolean, ordered: boolean, sections: Section[], branches: Branch[], engineNamed: boolean}} Doc
 */

/** Whether a file is a skill's prose: its SKILL.md or one of its references. @param {string} file */
function isSkillProse(file) {
  const p = file.split(path.sep).join('/');
  return /\/skills\/[^/]+\/SKILL\.md$/.test(p) || /\/skills\/[^/]+\/references\//.test(p);
}

/** Where a file's body starts: past its frontmatter, or past a reference's header rule. @param {string[]} lines */
function bodyStart(lines) {
  if (lines[0] !== undefined && lines[0].trim() === '---') {
    const close = lines.indexOf('---', 1);
    return close === -1 ? 0 : close + 1;
  }
  const rule = lines.findIndex((l, i) => i < 6 && l.trim() === '---');
  return rule === -1 ? 0 : rule + 1;
}

/** @param {string} file @returns {Doc} */
function parseDoc(file) {
  const lines = readLines(file);
  const { blocks, inFence } = parseFences(lines);
  const skill = path.basename(file) === 'SKILL.md';
  const marks = flowMarks(lines, inFence);
  const h2 = marks.filter((m) => m.level === 2);
  const ordered = !skill && h2.some((m) => LETTERED.test(m.text));
  const stepped = skill && h2.some((m) => /^Step\s/.test(m.text));
  /** @type {Section[]} */
  const sections = [];
  const firstLettered = h2.find((m) => LETTERED.test(m.text));
  const preludeEnd = (ordered ? firstLettered : h2[0])?.i ?? lines.length;
  sections.push({ title: '', i: bodyStart(lines), from: bodyStart(lines), end: preludeEnd, kind: 'prelude' });
  const boundedAt = (/** @type {number} */ k, /** @type {number} */ depth) => (marks.slice(k + 1).find((n) => n.level >= 1 && n.level <= depth) ?? { i: lines.length }).i;
  let inRequests = false;
  marks.forEach((m, k) => {
    if (m.i < preludeEnd || m.level < 2 || m.level > 3) return;
    if (m.level === 2) inRequests = skill && m.text === 'At Any Point';
    else if (!inRequests) return;
    /** @type {Section['kind']} */
    let kind;
    if (m.level === 3) kind = 'request';
    else if (inRequests) kind = 'frame';
    else if (skill) kind = /^Step\s/.test(m.text) ? 'step' : stepped ? 'frame' : 'field';
    else kind = LETTERED.test(m.text) ? 'lettered' : 'named';
    sections.push({ title: m.text, i: m.i, from: m.i + 1, end: boundedAt(k, inRequests ? 3 : 2), kind });
  });
  /** @type {Branch[]} */
  const branches = [];
  marks.forEach((m, k) => {
    if (!isBranch(m)) return;
    const next = marks.slice(k + 1).find((n) => n.level > 0 || m.level === 0);
    branches.push({ i: m.i, from: m.i + 1, end: next ? next.i : lines.length, level: m.level, boldFollows: Boolean(next && next.level === 0) });
  });
  const engineNamed = lines.slice(0, 6).some((l) => /^\*Shared reference\. Loaded where an entry's DATA names it\.\*$/.test(l.trim()));
  return { file, lines, inFence, blocks, skill, ordered, sections, branches, engineNamed };
}

/** The section of a doc holding line i. @param {Doc} doc @param {number} i */
function sectionAt(doc, i) {
  return doc.sections.filter((s) => s.i <= i).pop() ?? doc.sections[0];
}

/** Whether a target names a heading: `Step N` by its number, any other word for word. @param {string} target @param {string[]} headings */
function namesHeading(target, headings) {
  const step = /^Step\s+(\S+)$/.exec(target.trim());
  if (!step) return headings.includes(target);
  const nre = new RegExp('^Step ' + step[1].replace(/\./g, '\\.') + '(?=[:\\s]|$)');
  return headings.some((h) => nre.test(h));
}

/** The section a target names in a doc, or null. @param {Doc} doc @param {string} target */
function sectionNamed(doc, target) {
  return doc.sections.find((s) => s.kind !== 'prelude' && namesHeading(target, [s.title])) ?? null;
}

// ---------------------------------------------------------------------------
// The graph
// ---------------------------------------------------------------------------

/**
 * @typedef {{doc: Doc, section: Section}} Node
 * @typedef {'route'|'skill'|'enter'|'load'|'caller'|'case'|'through'} EdgeKind
 * @typedef {{from: Node, to: Node, kind: EdgeKind, line: number}} Edge
 * @typedef {{file: string, line: number, message: string}} Violation
 * @typedef {{docs: Map<string, Doc>, edges: Edge[], entries: Node[], faults: Violation[]}} Graph
 */

/** @param {Doc} doc @param {Section} section @returns {Node} */
const node = (doc, section) => ({ doc, section });
const keyOf = (/** @type {Node} */ n) => `${n.doc.file}#${n.section.i}`;

const ROUTE = /→ (?:Proceed to|On return, proceed to|Return to|On return, return to) \*\*([^*]+)\*\*(?: for \*\*([^*]+)\*\*)?/;
const CALLER_FOR = /→ (?:Return to|On return, return to) caller for \*\*([^*]+)\*\*/;
const ENDS = new Set(['route', 'terminal', 'wait', 'handoff', 'invoke', 'next']);

/** Where the work starts in a doc: a skill's first step, its requests and frame, every section of a skill with no steps, a reference the engine names. @param {Doc} doc @returns {Node[]} */
function startsIn(doc) {
  if (!doc.skill) return doc.engineNamed ? [node(doc, doc.sections[0])] : [];
  const first = doc.sections.find((s) => s.kind === 'step');
  return doc.sections.filter((s) => s.kind !== 'step' || s === first).map((s) => node(doc, s));
}

/**
 * The edges a doc's own shape draws: a set of cases is read whole from its
 * prelude, and in a skill's steps or a reference's ordered sections, one
 * ending on no route reads on into the next (check 20 holds the ending).
 * @param {Doc} doc @returns {Edge[]}
 */
function shapeEdges(doc) {
  const [prelude, ...rest] = doc.sections;
  if (!doc.skill && !doc.ordered) return rest.map((s) => ({ from: node(doc, prelude), to: node(doc, s), kind: /** @type {EdgeKind} */ ('case'), line: s.i }));
  const flow = doc.sections.filter((s) => (doc.skill ? s.kind === 'step' : s.kind !== 'named'));
  return flow.slice(0, -1).flatMap((s, k) => (ENDS.has(endingOf(doc, s.from, s.end).kind) ? [] : [{ from: node(doc, s), to: node(doc, flow[k + 1]), kind: /** @type {EdgeKind} */ ('through'), line: s.end - 1 }]));
}

/**
 * The edges one line draws, and any target it names that is not there.
 * @param {Map<string, Doc>} docs @param {Doc} doc @param {number} i
 * @returns {{edges: Edge[], faults: Violation[], loads: Doc[], callerFor: string | null}}
 */
function lineEdges(docs, doc, i) {
  const t = doc.lines[i].trim();
  const from = node(doc, sectionAt(doc, i));
  /** @type {Edge[]} */
  const edges = [];
  /** @type {Violation[]} */
  const faults = [];
  /** @type {Doc[]} */
  const loads = [];
  const callerFor = CALLER_FOR.exec(t)?.[1] ?? null;
  const route = !callerFor && ROUTE.exec(t);
  if (route) {
    const [, target, onward] = route;
    const link = /^\[.*\]\((.*)\)$/.exec(target);
    const into = link ? docs.get(path.resolve(path.dirname(doc.file), link[1].split('#')[0])) : doc;
    const to = into && (link ? onward && sectionNamed(into, onward) : sectionNamed(into, target));
    if (into && to) edges.push({ from, to: node(into, to), kind: link ? 'skill' : 'route', line: i });
  }
  for (const [, href, section] of t.matchAll(LOAD)) {
    const target = href.includes('{') ? undefined : docs.get(path.resolve(path.dirname(doc.file), href.split('#')[0]));
    if (!target) continue;
    loads.push(target);
    const to = section && sectionNamed(target, section);
    // A load entering a section its file lacks still loads the file: the missing heading is the one finding.
    edges.push(to ? { from, to: node(target, to), kind: 'load', line: i } : { from, to: node(target, target.sections[0]), kind: 'enter', line: i });
    if (section && !to && !LETTERED.test(section)) faults.push({ file: doc.file, line: i + 1, message: `a load entering **${section}**, which ${path.basename(target.file)} has no heading for` });
  }
  return { edges, faults, loads, callerFor };
}

/**
 * The graph over a corpus's skill prose: its docs, its edges, where the work
 * starts, and the targets it names that are not there.
 * @param {string[]} files
 * @returns {Graph}
 */
function buildGraph(files) {
  /** @type {Map<string, Doc>} */
  const docs = new Map();
  for (const file of files) if (isSkillProse(file)) docs.set(path.resolve(file), parseDoc(path.resolve(file)));
  /** @type {Edge[]} */
  const edges = [];
  /** @type {Violation[]} */
  const faults = [];
  /** @type {Map<string, Set<Doc>>} */
  const loaders = new Map();
  /** @type {{from: Node, target: string, line: number}[]} */
  const callerReturns = [];
  for (const doc of docs.values()) {
    edges.push(...shapeEdges(doc));
    doc.lines.forEach((_, i) => {
      if (doc.inFence[i]) return;
      const drawn = lineEdges(docs, doc, i);
      edges.push(...drawn.edges);
      faults.push(...drawn.faults);
      for (const target of drawn.loads) loaders.set(target.file, (loaders.get(target.file) ?? new Set()).add(doc));
      if (drawn.callerFor) callerReturns.push({ from: node(doc, sectionAt(doc, i)), target: drawn.callerFor, line: i });
    });
  }
  for (const { from, target, line } of callerReturns) {
    for (const loader of loaders.get(from.doc.file) ?? []) {
      const to = sectionNamed(loader, target);
      if (to) edges.push({ from, to: node(loader, to), kind: 'caller', line });
      else faults.push({ file: from.doc.file, line: line + 1, message: `\`→ Return to caller for **${target}**\` — ${path.relative(path.dirname(from.doc.file), loader.file)} loads this file and has no **${target}**` });
    }
  }
  return { docs, edges, entries: [...docs.values()].flatMap(startsIn), faults };
}

/** Every node reached from the entries. @param {Graph} graph */
function reached(graph) {
  const seen = new Set(graph.entries.map(keyOf));
  const queue = [...graph.entries];
  /** @type {Map<string, Node[]>} */
  const next = new Map();
  for (const e of graph.edges) next.set(keyOf(e.from), [...(next.get(keyOf(e.from)) ?? []), e.to]);
  for (const n of queue) {
    for (const to of next.get(keyOf(n)) ?? []) {
      if (seen.has(keyOf(to))) continue;
      seen.add(keyOf(to));
      queue.push(to);
    }
  }
  return seen;
}

// ---------------------------------------------------------------------------
// Check 20 — every step, section and branch ends on its route
// ---------------------------------------------------------------------------

/** @param {string} what @param {'load'|'none'|string} kind */
function endingFault(what, kind) {
  return kind === 'load'
    ? `a ${what} that ends on a load — follow the load with its route, \`→ On return, proceed to …\`, a stop, a handoff, an invoke or its \`next\` taking the work on: the reference returns to the line after its load`
    : `a ${what} that ends on no route — end it on \`→ Proceed to\` or \`→ Return to\`, a stop, a handoff, an invoke or its \`next\` taking the work on`;
}

/**
 * The branches of a doc that must end on their route: every one but a bold
 * branch holding the bold conditional after it nested, which is check 44's.
 * @param {Doc} doc
 */
function routedBranches(doc) {
  return doc.branches.filter((b) => !(b.level === 0 && b.boldFollows && !holdsAnEnd(doc.lines, doc.inFence, doc.blocks, b.from, b.end)));
}

/**
 * What must end in a doc, by what it is: every step of a skill but the
 * last; and in a reference, every lettered section, a named one a route or
 * a load enters alone, and its end — its last section, or its body where it
 * has none.
 * @param {Doc} doc @param {Set<string>} enteredAlone
 * @returns {{section: Section, what: string}[]}
 */
function endingSections(doc, enteredAlone) {
  if (doc.skill) return doc.sections.filter((s) => s.kind === 'step').slice(0, -1).map((section) => ({ section, what: 'step' }));
  const last = doc.sections[doc.sections.length - 1];
  return doc.sections
    .filter((s) => s === last || s.kind === 'lettered' || (s.kind === 'named' && enteredAlone.has(keyOf(node(doc, s)))))
    .map((section) => ({ section, what: section.kind === 'prelude' ? 'reference' : 'section' }));
}

/**
 * Lint check 20.
 * @param {string[]} files
 * @returns {Violation[]}
 */
function checkEndings(files) {
  const graph = buildGraph(files);
  const enteredAlone = new Set(graph.edges.filter((e) => ['route', 'skill', 'load', 'caller'].includes(e.kind)).map((e) => keyOf(e.to)));
  /** @type {Violation[]} */
  const out = [];
  for (const file of files) {
    const doc = graph.docs.get(path.resolve(file)) ?? parseDoc(path.resolve(file));
    const ends = [
      ...routedBranches(doc).map((b) => ({ at: b.i, from: b.from, end: b.end, what: 'branch' })),
      ...(graph.docs.has(doc.file) ? endingSections(doc, enteredAlone).map(({ section, what }) => ({ at: section.i, from: section.from, end: section.end, what })) : []),
    ];
    // Where several end on one line — a section in its last branch, an H4 in
    // its last bold branch — the innermost holds the finding alone.
    const faulted = new Set();
    for (const { at, from, end, what } of ends.sort((a, b) => b.at - a.at)) {
      const { kind, line } = endingOf(doc, from, end);
      if (ENDS.has(kind) || faulted.has(line)) continue;
      faulted.add(line);
      out.push({ file, line: (what === 'reference' ? line : at) + 1, message: endingFault(what, kind) });
    }
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

// ---------------------------------------------------------------------------
// Check 46 — every section is reached, and every target resolves
// ---------------------------------------------------------------------------

/**
 * Lint check 46.
 * @param {string[]} files
 * @returns {Violation[]}
 */
function checkRouteGraph(files) {
  const graph = buildGraph(files);
  const seen = reached(graph);
  const out = [...graph.faults];
  for (const doc of graph.docs.values()) {
    const unreached = doc.sections.filter((s) => !seen.has(keyOf(node(doc, s))));
    if (unreached.length === doc.sections.length) {
      out.push({ file: doc.file, line: 1, message: 'a reference no load reaches — load it at its moment, or delete it' });
      continue;
    }
    for (const s of unreached) {
      if (s.kind !== 'prelude') out.push({ file: doc.file, line: s.i + 1, message: `a ${s.kind === 'step' ? 'step' : 'section'} no route or load reaches` });
    }
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

module.exports = {
  readLines,
  parseFences,
  flowMarks,
  isBranch,
  lastContentLine,
  holdsAnEnd,
  HEADING,
  H4_BRANCH,
  BOLD_BRANCH,
  GLOSSED_BRANCH,
  buildGraph,
  checkEndings,
  checkRouteGraph,
};

'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the review phase as the person sees it (14.4), drawn from its
// rounds' records (review-phase.cjs) and the ledger.
//
// - A round's report (14.4.1) is short and product first: what the person
//   can now do; what was proven by running it, and what was not, in the
//   standing's own words (15.3.3, 15.3.5); the fix tasks the round made —
//   what was fixed, the findings whose fix tasks are done, and, plainly,
//   those whose fix task was closed, nothing built; those not yet built, as
//   the build phase they make; what went to the inbox, never what was
//   dropped (14.3.6); how Claude settled a failing round, where it did
//   (14.6.3); what put back set aside, where it holds anything, kept until
//   the person removes it (review-tree.cjs); and one line counting the calls
//   decided for the person, by the kind each carries, the unlabelled last,
//   saying they are listed when the person asks — never a command (14.4.1,
//   14.5.3).
//   Its detailed checks are in a file, never shown (14.4.2). `review round`
//   writes it as `round-{N}.md`, what the round decided — its fix tasks as
//   filed, no standing claimed, the calls as the round was recorded, and no
//   set-aside; the screen draws each fix's standing, the calls and the
//   set-aside as they are.
// - The report closing the review phase (14.4.3), the certificate: whether
//   it passed or Claude settled it, and in which round; every round, broken
//   up by round; then every call decided for the person across the unit,
//   with the build's share. The round that ends the review phase is written
//   as it.
// - The calls, when the person asks (14.4.4): every one decided for them,
//   grouped by the kind each carries, in the ledger's order of kinds
//   (16.11.3), those that change what the product does first, then process
//   and internals, those the labeller gave no label last, as unlabelled
//   (P11).
// - The working tree changed under a round (14.1.5, 14.S13, review-tree.cjs):
//   each change outside `.agentic-workflows/` since the round began, one the engine
//   does not put back named so; then the gate, put back what can be, or keep
//   it as it is — keep alone where no snapshot of the round's is held; and
//   what put back set aside, where it holds anything.
// ---------------------------------------------------------------------------

const {
  section, clipped, menu, cmdOption, promptOption, CONTINUE_INSTRUCTION, MENU_INSTRUCTION,
} = require('./surfaces.cjs');
const { renderTree } = require('../../kernel/render.cjs');
const { TREE_WIDTH } = require('../conventions.cjs');
const { counted, ROW_MAX } = require('./map.cjs');
const { block, kindCounts } = require('./closing.cjs');
const { KINDS } = require('../event-fields.cjs');

/** @typedef {import('../review-phase.cjs').UnitCall} UnitCall */

/**
 * A round as its report draws it: its number and verdict; how Claude
 * settled it, or null; what the person can now do; each scenario of the
 * cut by id with its wording and standing; how many fix tasks it made, and
 * each by its task with the finding it answers and where it stands — fixed,
 * not built, to fix, or null where none is claimed; the phase they make;
 * and what it filed to the inbox, each item by its title and kind.
 * @typedef {{
 *   round: number, passed: boolean, settled: string|null, can_now: string[],
 *   scenarios: {scenario: string, wording: string, standing: string}[],
 *   made: number, fixes: Fix[], phase: number, filed: {title: string, kind: string}[],
 * }} RoundView
 */
/** A fix task of a round's, with the finding it answers and where it stands. @typedef {{task: string, text: string, standing: 'fixed'|'unbuilt'|'fixing'|null}} Fix */
/**
 * The calls decided for the person across the unit, by the kind each
 * carries, null where it has none; how many of them were made in the build;
 * and the round whose record they were counted at, null where they were
 * counted as the screen is drawn.
 * @typedef {{kinds: (string|null)[], build: number, recorded: number|null}} CallsCount
 */

/** Items drawn as a list beneath a block's heading. @param {string[]} items */
const listed = (items) => renderTree(items.map((title) => ({ title })), { width: TREE_WIDTH, wrapTitles: true });

/** A round's verdict, as its heading says it. @param {RoundView} view */
function verdictWords({ passed, settled, made, phase }) {
  const fixes = made === 0 ? '' : ` — ${counted(made, 'fix task')}, phase ${phase}`;
  if (passed) return `passed${fixes}`;
  return settled === null ? `failed${fixes}` : `failed, settled${fixes}`;
}

/** A fix's block by its standing: its heading, of how many and the phase, and each fix's line. */
const FIX_BLOCKS = [
  { standing: 'fixed', heading: (/** @type {number} */ n) => `FIXED (${n})`, line: (/** @type {Fix} */ { text }) => text },
  { standing: 'unbuilt', heading: (/** @type {number} */ n) => `NOT BUILT (${n})`, line: (/** @type {Fix} */ { text }) => `${text} — its fix task was closed` },
  { standing: 'fixing', heading: (/** @type {number} */ n, /** @type {number} */ phase) => `TO FIX, PHASE ${phase} (${counted(n, 'task')})`, line: (/** @type {Fix} */ { task, text }) => `${task} ${text}` },
  { standing: null, heading: (/** @type {number} */ n, /** @type {number} */ phase) => `FIX TASKS, PHASE ${phase} (${counted(n, 'task')})`, line: (/** @type {Fix} */ { task, text }) => `${task} ${text}` },
];

/** A round's fix tasks, a block for each standing any holds. @param {RoundView} view @returns {string[]} */
function fixBlocks({ fixes, phase }) {
  return FIX_BLOCKS.flatMap(({ standing, heading, line }) => {
    const of = fixes.filter((fix) => fix.standing === standing);
    return of.length === 0 ? [] : [block(heading(of.length, phase), listed(of.map(line)))];
  });
}

/**
 * What went to the inbox, each item by its title and kind, as a round's
 * report and a quick-fix's close list it (14.3.6, 19.5.13); nothing where
 * nothing went.
 * @param {{title: string, kind: string}[]} filed @returns {string[]}
 */
const filedBlock = (filed) => (filed.length === 0 ? [] : [block(`WENT TO THE INBOX (${filed.length})`, listed(filed.map(({ title, kind }) => `${title} (${kind})`)))]);

/** A round's blocks, each that has something to show (the header's). @param {RoundView} view @returns {string[]} */
function roundBlocks(view) {
  const proven = view.scenarios.filter(({ standing }) => standing === 'proven');
  const unproven = view.scenarios.filter(({ standing }) => standing !== 'proven');
  return [
    ...(view.can_now.length === 0 ? [] : [block('WHAT YOU CAN NOW DO', listed(view.can_now))]),
    ...(proven.length === 0 ? [] : [block(`PROVEN BY RUNNING IT (${proven.length} of ${view.scenarios.length})`, listed(proven.map(({ scenario, wording }) => `${scenario} ${wording}`)))]),
    ...(unproven.length === 0 ? [] : [block(`NOT PROVEN (${unproven.length})`, listed(unproven.map(({ scenario, wording, standing }) => `${scenario} ${wording} — ${standing}`)))]),
    ...fixBlocks(view),
    ...filedBlock(view.filed),
    ...(view.settled === null ? [] : [block('SETTLED', listed([view.settled]))]),
  ];
}

/** The line counting the calls decided for the person, by kind, and how to see them. @param {CallsCount} calls @param {boolean} share whether to say the build's share */
function callsLine({ kinds, build, recorded }, share) {
  const of = share ? `${counted(kinds.length, 'call')} across the work unit, ${build} of them in the build` : counted(kinds.length, 'call');
  const when = recorded === null ? '' : `, when round ${recorded} was recorded`;
  const byKind = kinds.length === 0 ? '' : `: ${kindCounts(kinds)}`;
  return block('CALLS DECIDED FOR YOU', `  ${of}${when}${byKind} — ask me to list them`);
}

/** @typedef {import('../review-phase.cjs').SetAside} SetAside */

/**
 * What put back set aside, its folder and each copy from there, kept until
 * the person removes it; nothing where it holds nothing. Its lines are never
 * wrapped, so a path reads whole.
 * @param {SetAside|null} aside @returns {string[]}
 */
const asideBlock = (aside) => (aside === null ? [] : [
  block(`SET ASIDE BY PUT BACK (${aside.paths.length}) — kept there until you remove them`, [`  ${aside.folder}`, ...aside.paths.map((rel) => `    ${rel}`)].join('\n')),
]);

/** A round's report as text (the header's). @param {string} title @param {RoundView} view @param {CallsCount} calls @param {SetAside|null} aside */
function roundReport(title, view, calls, aside) {
  return [`${title} — review, round ${view.round}: ${verdictWords(view)}`, ...roundBlocks(view), ...asideBlock(aside), callsLine(calls, false)].join('\n\n');
}

/** The report closing the review phase as text (the header's). @param {string} title @param {RoundView[]} views @param {CallsCount} calls @param {SetAside|null} aside */
function closingReport(title, views, calls, aside) {
  const rounds = views.map((view) => [`ROUND ${view.round} — ${verdictWords(view)}`, ...roundBlocks(view)].join('\n\n'));
  const ended = views.at(-1)?.passed ? 'passed' : 'settled';
  return [`${title} — review ${ended} in round ${views.length}, the certificate of the work`, ...rounds, ...asideBlock(aside), callsLine(calls, true)].join('\n\n');
}

/** A report drawn as a screen. @param {string} text */
const reportScreen = (text) => section('DISPLAY: review report', CONTINUE_INSTRUCTION, text);

/** The kinds that never change what the product does. */
const INNER_KINDS = Object.freeze(['process', 'internals']);
/** The groups' order: the ledger's kinds that change what the product does, then the others. */
const KIND_ORDER = Object.freeze([...KINDS.filter((kind) => !INNER_KINDS.includes(kind)), ...INNER_KINDS]);

/** A kind's place among the groups, the unlabelled last. @param {string|null} kind */
const kindRank = (kind) => (kind === null ? KIND_ORDER.length : KIND_ORDER.indexOf(kind));

/** Two kinds in the groups' order. @param {[string|null, unknown]} a @param {[string|null, unknown]} b */
const byKind = ([a], [b]) => kindRank(a) - kindRank(b);

/**
 * The calls decided for the person, grouped by kind (the header's), each
 * its question cut to keep its tag on the line — where it was made, and how
 * the person handed it over where they did — its answer beneath.
 * @param {string} unit @param {string} title @param {UnitCall[]} calls
 */
function reviewCallsScreen(unit, title, calls) {
  /** @type {Map<string|null, UnitCall[]>} */
  const groups = new Map();
  for (const call of calls) groups.set(call.kind, [...(groups.get(call.kind) ?? []), call]);
  const ordered = [...groups].sort(byKind);
  const blocks = ordered.map(([kind, of]) => block(`${(kind ?? 'unlabelled').toUpperCase()} (${of.length})`, renderTree(of.map(({ question, answer, phase, handed }) => ({
    title: `◇ ${clipped(question ?? answer, ROW_MAX)}`,
    tag: [phase, ...(handed === null ? [] : [handed])].join(' · '),
    body: question === null ? [] : [answer],
  })), { width: TREE_WIDTH })));
  const head = `${title} — ${counted(calls.length, 'call')} decided for you`;
  return section('DISPLAY: review calls', CONTINUE_INSTRUCTION, [head, ...(blocks.length === 0 ? ['  None — every call in this work unit was yours.'] : blocks)].join('\n\n'));
}

/**
 * The gate over the working tree changed under round `round` (the header's):
 * each change listed, one not put back here marked with why; put it back,
 * `review restore-tree` with the fingerprint of what it lists, where `print`
 * is given — at least one change can be — its consequence said; keep it as
 * it is, `review accept-tree`; and the person's own word. Where `lost` says
 * no snapshot of the round's is held, nothing is listed and keep is the
 * only row. Where put back set aside anything, `aside`, it is said.
 * @param {string} unit @param {string} title @param {number} round
 * @param {{lost: string|null, changes: import('../review-tree.cjs').ListedChange[], print: string|null, aside: SetAside|null}} tree
 */
function reviewTreeScreen(unit, title, round, {
  lost, changes, print, aside,
}) {
  const marked = changes.some(({ kept: why }) => why !== null);
  const display = [
    ...(lost !== null ? [`${title} — round ${round}'s working tree`, `  ${lost}: nothing can be put back here.`] : [
      `${title} — the working tree changed under round ${round}`,
      block(`CHANGED OUTSIDE .agentic-workflows/ (${changes.length})`, listed(changes.map(({ line, kept: why }) => (why === null ? line : `${line} — ${why}`)))),
    ]),
    ...asideBlock(aside),
  ].join('\n\n');
  let lead = 'The review leaves the working tree as it found it: put back what changed, or keep it as it is.';
  if (lost !== null) lead = 'Nothing can be put back here: keep the tree as it is, or tell me what to do with it.';
  else if (print === null) lead = 'The review leaves the working tree as it found it. Nothing here can be put back by the engine: put it back by hand, or keep it as it is.';
  else if (marked) lead = 'The review leaves the working tree as it found it: put back what can be, the marked left for you, or keep it as it is.';
  return section('DISPLAY: review tree', CONTINUE_INSTRUCTION, display) + section('MENU: review tree', MENU_INSTRUCTION, menu(lead, [
    ...(print === null ? [] : [cmdOption('p', 'put', { head: 'Put it back as the round found it', tail: 'what it changes is set aside under .agentic-workflows/, nothing deleted' }, { next: { kind: 'engine', argv: ['review', 'restore-tree', unit, '--listed', print] } })]),
    cmdOption('k', 'keep', 'Keep it as it is, the round taking the tree as it stands', { next: { kind: 'engine', argv: ['review', 'accept-tree', unit] } }),
    promptOption('Comment', 'Tell me what to do with it instead'),
  ], { question: print === null ? 'Keep the working tree as it is?' : 'Put the working tree back?' }));
}

module.exports = {
  roundReport, closingReport, reportScreen, reviewCallsScreen, reviewTreeScreen, asideBlock, filedBlock,
};

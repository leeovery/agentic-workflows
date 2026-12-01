'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the convergence offer (16.8.2), said in the talk — DATA
// alone, for Claude to put in its own words, from what `render
// convergence` read (convergence.cjs): the counts — how many points are
// open, how many Claude would settle, which still come to the person by
// the rule, by kind, the most first, kinds tied in the order the labeller
// composes them and a question of no kind last, how many wait on an
// experiment still running, and how many have their experiment's result
// in, read first; what yes does — settling the rest: the results in read
// first, Claude's in the ledger, the person's one at a time, then the
// close: an epic's topic's decided screen, a feature's close into its
// spec, the topic waiting before it on any experiment still running — and
// what no does, each with the verb that records it; the run it comes
// after; that the forecast is the rule's as the counts stand now, so at
// settle time a point may still be asked blind and come to the person, its
// reveal saying why; and each open question by its short id, with what
// the rule forecasts for it and its kind, the experiment it waits on, or
// the one whose result is in. Where Claude would settle none,
// `nothing_to_settle: true` with the counts and the forecast; where nothing
// is open, `nothing_open: true`.
// ---------------------------------------------------------------------------

const { dataSection } = require('./surfaces.cjs');
const { KINDS } = require('../event-fields.cjs');

/** @typedef {import('../event-fields.cjs').Kind} Kind */
/** @typedef {import('../convergence.cjs').Forecast} Forecast */

// The kinds a count of questions names in the plural; the rest read as they are.
/** @type {Readonly<Partial<Record<Kind, string>>>} */
const PLURAL = Object.freeze({ contract: 'contracts', look: 'looks' });

const NO_KIND = 'of a kind I couldn\'t tell';

/** `one` or `many`, as a count of `n` takes. @param {number} n @param {string} one @param {string} many */
const agreeing = (n, one, many) => (n === 1 ? one : many);

/** `n` questions of `kind` as the forecast names them. @param {Kind|null} kind @param {number} n */
function ofKind(kind, n) {
  if (kind === null) return `${n} ${NO_KIND}`;
  return `${n} ${n === 1 ? kind : PLURAL[kind] ?? kind}`;
}

/** The order the forecast names kinds in, a question of no kind last. @param {Kind|null} kind */
const kindOrder = (kind) => (kind === null ? KINDS.length : KINDS.indexOf(kind));

/** The questions coming to the person, by kind, the most first. @param {Forecast[]} yours */
function byKind(yours) {
  /** @type {Map<Kind|null, number>} */
  const tally = new Map();
  for (const { kind } of yours) tally.set(kind, (tally.get(kind) ?? 0) + 1);
  return [...tally].sort(([a, m], [b, n]) => n - m || kindOrder(a) - kindOrder(b)).map(([kind, n]) => ofKind(kind, n)).join(', ');
}

/**
 * The offer's questions split: how many Claude would settle, those that
 * come to the person, how many wait on an experiment still running, and how
 * many have their experiment's result in, read first.
 * @typedef {{mine: number, yours: Forecast[], waits: number, read: number}} Split
 */

/**
 * The forecast's line: how many are open, how many Claude would settle,
 * which come to the person, by kind, how many wait on an experiment, and
 * how many have its result in — a part that holds every open question said
 * as all of them.
 * @param {number} open @param {Split} split
 */
function forecastLine(open, { mine, yours, waits, read }) {
  const all = open === 1 ? 'it' : `all ${open}`;
  const counted = (/** @type {number} */ n) => (n === open ? all : `${n}`);
  const parts = [
    ...(mine === 0 ? [] : [`I'd settle ${counted(mine)}`]),
    ...(yours.length === 0 ? [] : [`${counted(yours.length)} ${agreeing(yours.length, 'comes', 'come')} to you — ${byKind(yours)}`]),
    ...(waits === 0 ? [] : [`${counted(waits)} ${agreeing(waits, 'waits', 'wait')} on ${agreeing(waits, 'its experiment', 'their experiments')}`]),
    ...(read === 0 ? [] : [`${counted(read)} ${agreeing(read, 'has its experiment\'s result', 'have their experiments\' results')} in, read first`]),
  ];
  return `${open} open: ${parts.join('; ')}.`;
}

/**
 * The close settling the rest comes to: `intoSpec`, a feature's topic
 * closing into its spec, else the decided screen — the topic waiting first
 * on any experiment still running.
 * @param {number} waits @param {boolean} intoSpec
 */
function closeOf(waits, intoSpec) {
  if (waits === 0) return intoSpec ? 'then the topic closes into its spec' : 'then the decided screen';
  const close = intoSpec ? 'closes into its spec' : 'comes to the decided screen';
  return `then the topic waits on ${agreeing(waits, 'its experiment', 'their experiments')} before it ${close}`;
}

/**
 * What settling the rest does, as the yes says it: the results in read
 * first, Claude's in the ledger, the person's one at a time, then the
 * close.
 * @param {Split} split @param {boolean} intoSpec
 */
function settled({ mine, yours, waits, read }, intoSpec) {
  const parts = [
    ...(read === 0 ? [] : [`${agreeing(read, 'the result', `the ${read} results`)} in read first`]),
    ...(mine === 0 ? [] : [`my ${mine} ${agreeing(mine, 'goes', 'go')} in the ledger`]),
    ...(yours.length === 0 ? [] : [`your ${yours.length} ${agreeing(yours.length, 'comes', 'come')} one at a time`]),
    closeOf(waits, intoSpec),
  ];
  return `Settle the rest — ${parts.join(', ')}`;
}

const NOT_YET = 'Not yet — keep going point by point; I\'ll offer again after the next run';

/**
 * The offer's DATA lines (the header's): why it comes, what the forecast
 * is, each open question's forecast, and what the reads said.
 * @param {number} run @param {Forecast[]} forecast @param {string[]} warnings
 */
function offerLines(run, forecast, warnings) {
  return [
    `offer: after ${run} agreements in a row`,
    'forecast: the ask rule\'s as the counts stand now, never binding — settling raises each open question as any call, and the rule decides each; at settle time a point may still be asked blind and come to the person, its reveal saying why',
    ...forecast.map(openLine),
    ...warnings.map((warning) => `warning: ${warning}`),
  ];
}

/** An open question's forecast line: Claude's or the person's, and its kind; or, by its title, waiting on its experiment or its experiment's result in. @param {Forecast} forecast */
function openLine({ short, kind, goes, experiment }) {
  if (goes === 'waits') return `open ${short}: waits on the ${experiment} experiment`;
  if (goes === 'read') return `open ${short}: the ${experiment} experiment's result is in — read first`;
  return `open ${short}: ${goes}, ${kind ?? 'no kind'}`;
}

/**
 * The convergence offer as `render convergence` read it: the unit and the
 * topic's key, the run it comes after, each open question's forecast,
 * whether the topic closes into its spec, and what the reads said.
 * @typedef {{unit: string, topic: string, run: number, forecast: Forecast[], intoSpec: boolean, warnings: string[]}} Offer
 */

/** The offer's questions split (`Split`). @param {Forecast[]} forecast @returns {Split} */
function splitOf(forecast) {
  const count = (/** @type {Forecast['goes']} */ goes) => forecast.filter((at) => at.goes === goes).length;
  return { mine: count('mine'), yours: forecast.filter(({ goes }) => goes === 'yours'), waits: count('waits'), read: count('read') };
}

/**
 * The convergence offer (the header's): DATA alone.
 * @param {Offer} offer
 * @returns {string}
 */
function offerTalk({ unit, topic, run, forecast, intoSpec, warnings }) {
  const split = splitOf(forecast);
  return dataSection([
    `counts: ${forecastLine(forecast.length, split)}`,
    `yes: ${settled(split, intoSpec)} — convergence accept ${unit} ${topic}`,
    `no: ${NOT_YET} — convergence decline ${unit} ${topic}`,
    ...offerLines(run, forecast, warnings),
  ]);
}

/**
 * In the offer's place, where Claude would settle none of the topic's
 * open questions: that nothing is Claude's to settle, with the counts and
 * the forecast.
 * @param {Forecast[]} forecast @param {string[]} warnings
 * @returns {string}
 */
function nothingToSettleTalk(forecast, warnings) {
  return dataSection([
    'nothing_to_settle: true',
    `counts: ${forecastLine(forecast.length, splitOf(forecast))}`,
    ...forecast.map(openLine),
    ...warnings.map((warning) => `warning: ${warning}`),
  ]);
}

/** In the offer's place, where nothing is open on the topic. */
const NOTHING_OPEN_TALK = dataSection(['nothing_open: true']);

module.exports = { offerTalk, nothingToSettleTalk, NOTHING_OPEN_TALK };

'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the convergence offer (16.8.2) — one MENU, under the gate
// `convergence offer`, from what `render convergence` read
// (convergence.cjs): the run it comes after, "8 agreements in a row on
// {Topic}.", or the person's word that brought it; how many points are
// open, how many Claude would settle and which still come to the person by
// the rule, by kind, the most first, kinds tied in the order the labeller
// composes them and a question of no kind last; then `y/yes`, settling the
// rest — Claude's in the ledger, the person's one at a time, then the
// close: an epic's topic's decided screen, a feature's close into its spec
// — `convergence accept`, and `n/no`, not yet — `convergence decline`. Its
// DATA, for Claude alone: that the forecast is the rule's as the counts
// stand now, so at settle time a point may still be asked blind and come to
// the person, its reveal saying why; and each open question by its short
// id, with what the rule forecasts for it and its kind. Where Claude would
// settle none, on the person's word, a line says so in its place, its
// forecast with it.
//
// Said in the talk (`--talk`), the offer is DATA alone, for Claude to put
// in its own words: the counts, what yes and no each do and the verbs that
// record the person's answer said in the talk, then the DATA above; where
// Claude would settle none, `nothing_to_settle: true` with the counts and
// the forecast; where nothing is open, `nothing_open: true`.
// ---------------------------------------------------------------------------

const { section, dataSection, menu, cmdOption, MENU_INSTRUCTION, CONTINUE_INSTRUCTION } = require('./surfaces.cjs');
const { KINDS } = require('../event-fields.cjs');

/** @typedef {import('../event-fields.cjs').Kind} Kind */
/** @typedef {import('../convergence.cjs').Forecast} Forecast */
/** @typedef {import('./surfaces.cjs').Next} Next */

const OFFER_GATE = 'convergence offer';

// The kinds a count of questions names in the plural; the rest read as they are.
/** @type {Readonly<Partial<Record<Kind, string>>>} */
const PLURAL = Object.freeze({ contract: 'contracts', look: 'looks' });

const NO_KIND = 'of a kind I couldn\'t tell';

/** An engine command a row leads to. @param {...string} argv @returns {Next} */
const engine = (...argv) => ({ kind: 'engine', argv });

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
 * The forecast's line: how many are open, how many Claude would settle, and
 * which come to the person, by kind.
 * @param {number} open @param {number} mine @param {Forecast[]} yours
 */
function forecastLine(open, mine, yours) {
  const all = open === 1 ? 'it' : `all ${open}`;
  if (yours.length === 0) return `${open} open: I'd settle ${all}.`;
  const come = `${agreeing(yours.length, 'comes', 'come')} to you — ${byKind(yours)}`;
  return mine === 0 ? `${open} open: ${all} ${come}.` : `${open} open: I'd settle ${mine}; ${yours.length} ${come}.`;
}

/**
 * What settling the rest does, as its row says, the close it comes to:
 * `intoSpec`, a feature's topic closing into its spec, else the decided
 * screen.
 * @param {number} mine @param {number} yours @param {boolean} intoSpec
 */
function settled(mine, yours, intoSpec) {
  const parts = [
    ...(mine === 0 ? [] : [`my ${mine} ${agreeing(mine, 'goes', 'go')} in the ledger`]),
    ...(yours === 0 ? [] : [`your ${yours} ${agreeing(yours, 'comes', 'come')} one at a time`]),
    intoSpec ? 'then the topic closes into its spec' : 'then the decided screen',
  ];
  return `Settle the rest — ${parts.join(', ')}`;
}

const NOT_YET = 'Not yet — keep going point by point; I\'ll offer again after the next run';

/**
 * The offer's DATA lines (the header's): why it comes, what the forecast
 * is, each open question's forecast, and what the reads said.
 * @param {number|null} run @param {Forecast[]} forecast @param {string[]} warnings
 */
function offerLines(run, forecast, warnings) {
  return [
    `offer: ${run === null ? 'on the person\'s word' : `after ${run} agreements in a row`}`,
    'forecast: the ask rule\'s as the counts stand now, never binding — settling raises each open question as any call, and the rule decides each; at settle time a point may still be asked blind and come to the person, its reveal saying why',
    ...forecast.map(({ short, kind, mine }) => `open ${short}: ${mine ? 'mine' : 'yours'}, ${kind ?? 'no kind'}`),
    ...warnings.map((warning) => `warning: ${warning}`),
  ];
}

/**
 * The convergence offer as `render convergence` read it: the topic by its
 * title, the unit and the topic's key, the run it comes after — null on the
 * person's word — each open question's forecast, whether the topic closes
 * into its spec, and what the reads said.
 * @typedef {{title: string, unit: string, topic: string, run: number|null, forecast: Forecast[], intoSpec: boolean, warnings: string[]}} Offer
 */

/** The offer's questions split: how many Claude would settle, and those that come to the person. @param {Forecast[]} forecast */
function splitOf(forecast) {
  const yours = forecast.filter(({ mine }) => !mine);
  return { mine: forecast.length - yours.length, yours };
}

/**
 * The convergence offer (the header's).
 * @param {Offer} offer
 * @returns {string}
 */
function offerScreen({ title, unit, topic, run, forecast, intoSpec, warnings }) {
  const { mine, yours } = splitOf(forecast);
  const why = run === null ? `You've asked me to settle the rest of ${title}.` : `${run} agreements in a row on ${title}.`;
  const rows = [
    cmdOption('y', 'yes', settled(mine, yours.length, intoSpec), { next: engine('convergence', 'accept', unit, topic) }),
    cmdOption('n', 'no', NOT_YET, { next: engine('convergence', 'decline', unit, topic) }),
  ];
  return dataSection(offerLines(run, forecast, warnings))
    + section(`MENU: ${OFFER_GATE}`, MENU_INSTRUCTION, menu([why, '', forecastLine(forecast.length, mine, yours)].join('\n'), rows, { question: 'Settle the rest?' }));
}

/**
 * The convergence offer said in the talk (the header's): DATA alone.
 * @param {Offer} offer
 * @returns {string}
 */
function offerTalk({ unit, topic, run, forecast, intoSpec, warnings }) {
  const { mine, yours } = splitOf(forecast);
  return dataSection([
    `counts: ${forecastLine(forecast.length, mine, yours)}`,
    `yes: ${settled(mine, yours.length, intoSpec)} — convergence accept ${unit} ${topic} --talk`,
    `no: ${NOT_YET} — convergence decline ${unit} ${topic} --talk`,
    ...offerLines(run, forecast, warnings),
  ]);
}

/**
 * In the talk offer's place, where Claude would settle none of the topic's
 * open questions: that nothing is Claude's to settle, with the counts and
 * the forecast.
 * @param {Forecast[]} forecast @param {string[]} warnings
 * @returns {string}
 */
function nothingToSettleTalk(forecast, warnings) {
  return dataSection([
    'nothing_to_settle: true',
    `counts: ${forecastLine(forecast.length, 0, forecast)}`,
    ...forecast.map(({ short, kind }) => `open ${short}: yours, ${kind ?? 'no kind'}`),
    ...warnings.map((warning) => `warning: ${warning}`),
  ]);
}

/** In the talk offer's place, where nothing is open on the topic. */
const NOTHING_OPEN_TALK = dataSection(['nothing_open: true']);

/** The topic's open questions as one line names them, by how many. @param {number} open */
const openQuestions = (open) => (open === 1 ? 'The one open question' : `${open === 2 ? 'Both' : `All ${open}`} open questions`);

/**
 * In the offer's place, on the person's word, where Claude would settle
 * none of the topic's open questions: that each comes to the person, so
 * nothing is Claude's to settle.
 * @param {string} title @param {Forecast[]} forecast
 * @returns {string}
 */
function nothingToSettle(title, forecast) {
  const come = forecast.length === 1 ? 'comes' : 'come';
  return section('DISPLAY: convergence', CONTINUE_INSTRUCTION, `${openQuestions(forecast.length)} on ${title} ${come} to you by the rule, so nothing there is mine to settle.`);
}

module.exports = { OFFER_GATE, offerScreen, offerTalk, nothingToSettle, nothingToSettleTalk, NOTHING_OPEN_TALK };

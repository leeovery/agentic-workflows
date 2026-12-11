'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the ask rule (16.1, 16.3–16.7) — whether a call Claude has a
// lean on goes to the person, computed over the person's own answers, never
// decided by Claude (16.1.1) nor by the separate call (16.19.2). Pure: the
// call's sort, where it is made, its label, the counts (trust-counts.cjs),
// the person's settings (trust-settings.cjs) and their care entries are its
// only inputs, so the same inputs always give the same decision (16.1.3).
// Claude's stated confidence, its why, is never read (16.1.4).
//
// It decides, in this order:
// - Always ask, whatever the counts (16.5), where no label is needed to
//   tell: replacing an entry the person decided, or kept since (16.5.7) —
//   never one standing from before Agentic Workflows, which the raise gives as
//   `carried`, whoever its line says made it (raise.cjs); a
//   question an experiment still running measures, which only the person
//   may close meanwhile (9.1.11), or one whose experiment has reported and
//   whose result is not yet taken in, read first, the experiment named by
//   its title; a
//   question that is a point of the record the person brought from before,
//   as the question says (`from_before`, raise.cjs), so it comes to them
//   once; a soft decision, a question discovery leaned on, as the question
//   says (`lean`, raise.cjs), the lean the person's to confirm; and a
//   question Claude marks as a design problem (19.4.22), testing against a
//   live server (19.4.20), or code built otherwise than a decision from
//   before Agentic Workflows (21.6.16), a mark that can only make it ask.
// - Always ask where the label tells: a danger question, read from the
//   label's ninth answer whatever kind it composes (16.5.1); its kind under a
//   care entry in this project (16.5.2).
// - With no label — the labeller's call failed, or no login serves it —
//   ask (16.19.8).
// - A question Claude could find the answer to (the label's second answer):
//   check, drawing nothing; raised again once sent to check, ask (16.3.1,
//   16.11.7). A check settles a fact, never the person's consent, so it
//   comes after every ask above.
// - A call Claude sorts as having one defensible answer, as the count of
//   such calls stands (16.4.10, 16.3.7): it proceeds until overrules lift
//   that count's bound past the threshold — a whole overrule counted at
//   least.
// - Else as its kind's count stands (16.4.1, 16.6.1): asking until its bound
//   falls below the threshold, then quiet, proceeding, until the bound rises
//   a quarter above it.
// The threshold a question takes is the person's (16.4.6), their raise of it
// mid-build once they pick one where the question blocks build work — the
// build's mark, never Claude's word (16.4.7), and never below the threshold
// itself (trust-settings.cjs) — and half of either where a
// later change would reach beyond the piece, the label's tenth answer
// (16.4.8). Where in the cone the work is enters nowhere (16.7.2).
//
// The reason is in the person's words, from numbers and the names of the
// kind and the project alone, never text from the trust log (16.9.2,
// 16.1.3); the check's alone is Claude's, saying what to do. A raise's face
// says why it asks only where a rule always asks it — every reason above
// the counts — its counts' reason kept behind its toggle: each answer says
// which of the two gave it, `by`, for the raise's seal to keep.
//
// A call always reaches the person (`alwaysReason`) by the first two rules
// alone: an entry of the person's replaced, an experiment still measuring
// its question or its result in and not yet taken in, a point from before,
// a soft decision, Claude's mark, danger, a care entry.
// No label, or a check that could not settle it, asks too, for want of a
// judgement, not because the call is the person's: they may hand it to
// Claude.
// ---------------------------------------------------------------------------

const { kindOf, hardToUndo, checkable, danger } = require('./labeller.cjs');
const { stateOf } = require('./trust-counts.cjs');
const { HARD_TO_UNDO, ASK_AGAIN, buildRaised, midBuild } = require('./trust-settings.cjs');

/** @typedef {import('./labeller.cjs').Label} Label */
/** @typedef {import('./event-fields.cjs').Kind} Kind */
/** @typedef {import('./trust-counts.cjs').Counts} Counts */
/** @typedef {import('./trust-counts.cjs').State} State */
/** @typedef {import('./trust-settings.cjs').Settings} Settings */
/** @typedef {import('./ledger-events.cjs').DecidedBy} DecidedBy */
/** @typedef {import('./event-fields.cjs').Always} Always */
/** What the rule answers: ask the person, Claude's call proceeding, or Claude sent to check. @typedef {'ask'|'proceed'|'check'} Ruling */
/** Which part of the rule decided: a rule that always asks or sends to check, or the counts. @typedef {'rule'|'counts'} By */
/** The rule's answer, why, and which part of it decided. @typedef {{decision: Ruling, reason: string, by: By}} Answer */
/** A care entry (16.5.2): a kind that always asks in one project, known by the project's id. @typedef {{project: string, kind: Kind}} CareEntry */
/**
 * What the rule decides a call from beside its sort.
 * @typedef {object} Context
 * @property {Label|null} label the labeller's, null where it gave none
 * @property {{unit: string, phase: string, topic: string|null}} place where the call is made
 * @property {boolean} blocks_build made in the build for a task, which a question asked parks
 * @property {DecidedBy|null} replaced_by whose the entry the call would replace is — `carried` where it stands from before Agentic Workflows, else who decided it, or as the person's keep of it since was given, theirs or their "don't care" — null where it replaces none
 * @property {Measured|null} measured the experiment holding the question the call answers, null for none
 * @property {Always|null} always the mark it always asks by, null for none
 * @property {boolean} from_before whether its question is a point of the record the person brought from before
 * @property {string|null} lean discovery's lean on its question, a soft decision, null for none
 * @property {boolean} checked sent to check once already
 * @property {{id: string, name: string}} project the project the call is made in
 * @property {Counts} counts the counts on the project, for the session's model, as of now
 * @property {Settings} settings the person's
 * @property {CareEntry[]} care the person's care entries
 */
/** The threshold a question takes, and how the person is told it. @typedef {{limit: number, said: string}} Line */
/**
 * The experiment holding a question (experiment-question.cjs, `holding`):
 * by its title, and how it stands — still running, or reported, its result
 * in and not yet taken in.
 * @typedef {{title: string, stands: 'running'|'reported'}} Measured
 */

/** Why each mark always asks. @type {Readonly<Record<Always, string>>} */
const ALWAYS = Object.freeze({
  'design-problem': 'The root cause is a design problem, so it always comes to you.',
  'live-server': 'It means testing against a live server, so it always comes to you.',
  'built-otherwise': 'The code was built otherwise than a decision from before Agentic Workflows, so it always comes to you.',
});

const FROM_BEFORE = 'It was where you had got to before, so it comes to you once.';

/** Why a soft decision always asks: discovery leaned to `lean`, and it is the person's to confirm. @param {string} lean */
const soft = (lean) => `Discovery leaned to ${lean}, and it's yours to confirm, so it always comes to you.`;

const UNLABELLED = 'I couldn\'t tell what kind of question this is, so it comes to you.';
const CHECK_IT = 'You can find this out: check it — read the code or the record, or run something — and raise it again only if checking can\'t settle it.';
const CHECKED = 'Checking couldn\'t settle it, so it comes to you.';
const DANGER = 'An answer here could lose data or weaken security, so it always comes to you.';
const YOURS = 'You decided this yourself, so changing it always comes to you.';

/** @param {string} reason @returns {Answer} */
const ruled = (reason) => ({ decision: 'ask', reason, by: 'rule' });

/** @param {string} reason @returns {Answer} */
const asks = (reason) => ({ decision: 'ask', reason, by: 'counts' });

/** @param {string} reason @returns {Answer} */
const proceeds = (reason) => ({ decision: 'proceed', reason, by: 'counts' });

// The most places a percent is shown to: past them a bound and a line read
// alike only where the bound is the line, to the bisection's precision.
const MOST_PLACES = 10;

/** A rate in percent, to `places`. @param {number} rate @param {number} places */
const shown = (rate, places) => Number((rate * 100).toFixed(places));

/** A line, as a percent, to as many places as it holds. @param {number} rate */
const percent = (rate) => `${shown(rate, MOST_PLACES)}%`;

/**
 * A bound as a percent, to as few places as tell it from `line`'s, so it
 * never reads as the line itself.
 * @param {number} bound @param {number} line
 */
function against(bound, line) {
  let places = 0;
  while (places < MOST_PLACES && shown(bound, places) === shown(line, places)) places += 1;
  return `${shown(bound, places)}%`;
}

/**
 * The threshold the question takes: the person's — mid-build where it
 * blocks build work — halved where it would be hard to undo.
 * @param {Context} context @param {boolean} hard
 * @returns {Line}
 */
function lineOf({ settings, blocks_build: blocks }, hard) {
  const raised = blocks && buildRaised(settings);
  const base = blocks ? midBuild(settings) : settings.threshold;
  const limit = hard ? base * HARD_TO_UNDO : base;
  const where = raised ? ' mid-build' : '';
  return { limit, said: hard ? `the ${percent(limit)} for what's hard to undo${where}` : `your ${percent(limit)}${where}` };
}

/**
 * What `alwaysReason` reads of a call.
 * @typedef {Pick<Context, 'replaced_by'|'measured'|'from_before'|'lean'|'always'|'label'|'care'> & {project: Pick<Context['project'], 'id'|'name'>}} AlwaysContext
 */

/** Why a question an experiment holds always asks, by how it stands. @param {Measured} measured */
function heldBy({ title, stands }) {
  return stands === 'running'
    ? `The ${title} experiment, still running, measures this question, so it comes to you.`
    : `The ${title} experiment has reported on this question and its result is in, to be read first, so it comes to you.`;
}

/**
 * Why the call asks before its label is read — replacing an entry of the
 * person's, on a question an experiment holds, on a point from before, on
 * a soft decision, or under Claude's mark — or null.
 * @param {AlwaysContext} context
 * @returns {string|null}
 */
function asksUnread({ replaced_by: by, measured, from_before: fromBefore, lean, always }) {
  if (by === 'person') return YOURS;
  if (measured !== null) return heldBy(measured);
  if (fromBefore) return FROM_BEFORE;
  if (lean !== null) return soft(lean);
  return always === null ? null : ALWAYS[always];
}

/**
 * Why the label makes the question always ask — danger, or a care entry on
 * its kind in this project — or null; none with no label.
 * @param {AlwaysContext} context
 * @returns {string|null}
 */
function asksByLabel({ label, care, project }) {
  if (label === null) return null;
  if (danger(label)) return DANGER;
  const kind = kindOf(label);
  return care.some((entry) => entry.project === project.id && entry.kind === kind) ? `It's ${kind}, and you've asked that ${kind} always comes to you in ${project.name}.` : null;
}

/**
 * Why the call always reaches the person, whatever the counts and whatever
 * they hand Claude (the header's), or null.
 * @param {AlwaysContext} context
 * @returns {string|null}
 */
function alwaysReason(context) {
  return asksUnread(context) ?? asksByLabel(context);
}

/**
 * How a count gone quiet under `line` stands, not yet a quarter over it
 * (16.6.1): the bound against the line it would ask again over.
 * @param {number} bound @param {Line} line
 */
function quietSince(bound, { limit, said }) {
  const again = limit * ASK_AGAIN;
  return `went under ${said} and haven't risen over ${percent(again)} since: ${against(bound, again)}.`;
}

/**
 * As the count of Claude's one-answer calls stands at `line`: quiet over it
 * where the overrules weigh less than one whole overrule, or where they went
 * under it and have not risen a quarter over it since.
 * @param {Context} context @param {Line} line
 */
function oneAnswer({ counts, project }, { limit, said }) {
  const { asks: asking, bound, losses } = stateOf(counts.one, limit);
  const lead = `It has one sensible answer, ${asking ? 'but' : 'and'}`;
  const calls = `my one-answer calls in ${project.name}`;
  if (asking) return asks(`${lead} you've overruled ${calls} more often than you allow: ${against(bound, limit)}, over ${said}.`);
  if (losses === 0) return proceeds(`${lead} you haven't overruled ${calls}.`);
  if (bound < limit) return proceeds(`${lead} you've overruled ${calls} less often than you allow: ${against(bound, limit)}, under ${said}.`);
  if (losses < 1) return proceeds(`${lead} your overrules of ${calls} weigh less than one whole overrule here, so they don't come to you yet: ${against(bound, limit)}, over ${said}.`);
  return proceeds(`${lead} ${calls} ${quietSince(bound, { limit, said })}`);
}

/**
 * As the count of `kind` stands at `line`.
 * @param {Context} context @param {Kind} kind @param {Line} line
 */
function byKind({ counts, project }, kind, { limit, said }) {
  const { asks: asking, bound, losses, clean } = stateOf(counts.kinds[kind], limit);
  const on = `It's ${kind}, and on ${kind} in ${project.name} my calls`;
  if (asking && losses + clean === 0) return asks(`It's ${kind}, and you haven't answered any ${kind} questions in ${project.name} yet, so it comes to you.`);
  if (asking) return asks(`${on} still miss more often than you allow: ${against(bound, limit)}, over ${said}.`);
  if (bound < limit) return proceeds(`${on} miss less often than you allow: ${against(bound, limit)}, under ${said}.`);
  return proceeds(`${on} ${quietSince(bound, { limit, said })}`);
}

/**
 * Whether the call goes to the person, and why: where it always reaches
 * them (`alwaysReason`), ask; with no label, ask; a question Claude could
 * find out, check, and ask once sent to check; else as the count of
 * one-answer calls stands for a call sorted `one`, and as its kind's count
 * stands for any other.
 * @param {{sort: 'one'|'several'}} call @param {Context} context
 * @returns {Answer}
 */
function rule({ sort }, context) {
  const always = alwaysReason(context);
  if (always !== null) return ruled(always);
  if (context.label === null) return ruled(UNLABELLED);
  const { label } = context;
  const kind = /** @type {Kind} */ (kindOf(label));
  if (checkable(label)) return context.checked ? ruled(CHECKED) : { decision: 'check', reason: CHECK_IT, by: 'rule' };
  const line = lineOf(context, /** @type {boolean} */ (hardToUndo(label)));
  return sort === 'one' ? oneAnswer(context, line) : byKind(context, kind, line);
}

module.exports = { rule, alwaysReason, percent, against };

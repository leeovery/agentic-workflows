'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the ledger's read verbs (5.8.3, 6.1.4) — a record, a topic's
// map, the product record, what a replacement affects (ledger-affected.cjs)
// and Claude's calls since the person last looked (ledger-since.cjs) — each
// a projection of the ledger worked out when read, never kept (5.8.2),
// answered as JSON; what the person sees of them is drawn later. The
// verdict queue is read the same way (verdict.cjs), and so are the files a
// unit's current entries link as canonical, which its spec links (11.6.3).
//
// - Each read folds the ledger in one streamed pass (ledger-fold.cjs) and
//   reads again the lines of the entries it shows alone, from the file the
//   pass opened, so its cost in memory is the fold's plus what it shows.
// - Current entries only, by the one rule (5.8.17), so a session in any unit
//   reads any unit's entries directly (5.1.5, 5.8.11): `ledger record` reads
//   the entries standing in a unit, or one topic — each where the earliest
//   entry of its chain in a live place was made, a question's wording on
//   the topic its unit's last live move took it to — each current entry
//   with the live entries it replaced folded beneath it, newest first, the
//   live confirmations that it still holds (5.6.5), the person's live
//   keeps of it against a replacement Claude proposed, and the files
//   linked from it, each with its latest live status and lift
//   (9.10.5–9.10.7, 9.10.16); its findings in a section of their own, each
//   saying how and when it is known (9.2.12), and its decisions who decided
//   them, by `by` and `given` (9.2.14); the moves made there, as history,
//   which the map can differ from; the merges made there, each with the
//   duplicate it named and whether it holds; and, read from their own
//   current entries, never copied, the entries standing elsewhere that were
//   made there, that it relies on, that its merges that hold went into, or
//   that answer its questions (5.8.4, 5.8.19). `ledger product` reads the
//   product record (5.8.6); named with no unit, the product's questions —
//   those standing at its place that discovery did not ask, a retired
//   unit's (21.7.5), open or answered — which the product's conversation
//   alone opens on; under a heading of its own, what discovery found
//   (9.3.12): the findings at the product's place (8.12.9), given a unit
//   those at the unit's own level, which no topic's record shows, and given
//   a topic too, what discovery left on it, which a topic's first opening
//   reads here, reading no record; and beside them the product's views,
//   directions not taken and spikes, as its logs list them (8.9.15,
//   discovery-log.cjs), so every opening that reads the product record
//   reads them. The one exception to the rule
//   is `ledger earlier`, the record a topic set aside left: its entries as
//   they stood, read as `ledger record` reads a live topic's, for a later
//   topic it was pulled into to read as input (18.8.17, 21.8.9) — marked
//   earlier, and never current, so no other read, copy or check takes them.
//   `ledger map` reads a topic's questions as they stand now, each answered
//   as its record shows it, those standing elsewhere that it shows for what
//   was made on it, and each current answer placed on it that no current
//   question answers, a row headed by the answer as a row shows one; an
//   open question one of the unit's experiments measures is marked with it
//   as it stands — running, reported until a finding cites its report, or
//   abandoned, from its abandonment through the session the next entry of
//   the topic it stands on, which names it, opens (experiment-question.cjs,
//   `experimentMarks`;
//   9.1.11). A unit or topic
//   that is not live has no current entry to show.
// - Every id is shown in its short form (5.2.1), and an entry shows its line
//   as written but its schema version, a decision decided as it stands —
//   whose and how given, through the person's latest keep of it
//   (ledger-fold.cjs, `decidedNow`); a decision the late one-decision check
//   judged shows beside it what the check found, `late_check`, one rule or
//   several — several is the flag (16.19.8).
// - A read takes no lock of its own, but for `ledger shown`, which takes
//   the last-looked mark's lock once its fold is done (ledger-since.cjs).
//   What a landing its check finished said rides the answer, and a refusal,
//   as warnings.
// ---------------------------------------------------------------------------

const { stateRoot } = require('../kernel/state-root.cjs');
const { carrying } = require('./ledger.cjs');
const { linkFields } = require('./ledger-events.cjs');
const { shortIds } = require('./ledger-ids.cjs');

// The flag `ledger shown` names each call it marks by.
const CALL = '--call';
const { ID_FACTS, readFolded, readOnce, holding, factsOf, isLive, mergeHolds, holdsOf, keptOf, decidedNow, assetsOf, foldedBeneath, mapOf, recordOf, productOf, discoveredOf, productQuestionsOf } = require('./ledger-fold.cjs');
const { hasTopic, manifestOf, liveness } = require('./ledger-units.cjs');
const { experimentMarks } = require('./experiment-question.cjs');
const { answerAffected } = require('./ledger-affected.cjs');
const { answerSince, answerShown } = require('./ledger-since.cjs');

/** @typedef {import('./ledger-fold.cjs').Folded} Folded */
/** @typedef {import('./ledger-fold.cjs').MapRow} MapRow */
/** @typedef {Record<string, unknown>} Shown */

/**
 * A read's place: the unit, or none for the product record, and the topic,
 * or none for every entry of the unit.
 * @typedef {{unit: string|null, topic: string|null}} Place
 */

/**
 * A file linked from an entry as a read shows it: its path, the status its
 * latest live status link gives it, and where its latest live lift took it
 * into the project — each null where none gives one.
 * @typedef {{path: string, status: string|null, into: string|null}} AssetRow
 */

/**
 * The folded ledger as a read shows it: the fold read against liveness, an
 * entry's line shown, the files linked from an entry, an id in its short
 * form, and the line at a place read again.
 * @typedef {{folded: Folded, show: (id: string) => Shown, assets: (id: string) => AssetRow[], short: (id: string) => string, entryAt: (place: import('./ledger.cjs').EntryPlace) => Record<string, unknown>}} Shower
 */

/**
 * A read verb: its usage, how many places it names, whether it takes the
 * calls it marks by `--call`, and its answer, given the project's state
 * root, what it says on the way pushed to `warnings`, and the calls named,
 * null where none are.
 * @typedef {{
 *   usage: string,
 *   names: number[],
 *   calls?: true,
 *   answer: (shower: Shower, place: Place, root: string, warnings: string[], named: string[]|null) => Record<string, unknown>,
 * }} Read
 */

/**
 * An entry's line as a read shows it: as written, but its schema version,
 * each id it holds in its short form.
 * @param {Record<string, unknown>} event @param {(id: string) => string} short
 * @returns {Shown}
 */
function shownLine(event, short) {
  const links = new Map(linkFields(event).map((f) => [f.name, f.type.names]));
  /** @type {Shown} */
  const shown = {};
  for (const [field, value] of Object.entries(event)) {
    if (field === 'v') continue;
    const names = links.get(field);
    if (names === 'many') shown[field] = /** @type {string[]} */ (value).map(short);
    else if (names === 'one' && value !== null) shown[field] = short(/** @type {string} */ (value));
    else shown[field] = value;
  }
  return shown;
}

/**
 * The shower over a folded ledger, the entry at a place read again from it,
 * with what the late one-decision check found of it, where it found
 * anything, and a decision decided as it stands (ledger-fold.cjs,
 * `decidedNow`).
 * @param {Folded} folded @param {(place: import('./ledger.cjs').EntryPlace) => Record<string, unknown>} entryAt
 * @returns {Shower}
 */
function showerOf(folded, entryAt) {
  const shorts = shortIds(folded.facts.keys());
  const short = (/** @type {string} */ id) => /** @type {string} */ (shorts.get(id));
  const show = (/** @type {string} */ id) => {
    const facts = factsOf(folded, id);
    /** @type {Shown} */
    const shown = { ...shownLine(entryAt(facts.place), short), ...(facts.kind === 'decision' ? decidedNow(folded, id) : {}) };
    return facts.late_check === null ? shown : { ...shown, late_check: facts.late_check };
  };
  const assets = (/** @type {string} */ id) => assetsOf(folded, id).map(({ path, status, lift }) => ({
    path,
    status: status === null ? null : /** @type {string} */ (show(status).status),
    into: lift === null ? null : /** @type {string} */ (show(lift).into),
  }));
  return { folded, show, assets, short, entryAt };
}

/**
 * An entry with the live confirmations that it still holds, the person's
 * live keeps of it against a replacement Claude proposed, and the files
 * linked from it.
 * @param {Shower} shower @param {string} id @returns {Shown}
 */
function held(shower, id) {
  const { folded, show, assets } = shower;
  return { ...show(id), holds: holdsOf(folded, id).map(show), kept: keptOf(folded, id).map(show), assets: assets(id) };
}

/** A current entry with its chain folded beneath it, newest first (5.6.5). @param {Shower} shower @param {string} id @returns {Shown} */
function chained(shower, id) {
  return { ...held(shower, id), replaced: foldedBeneath(shower.folded, id).map((old) => held(shower, old)) };
}

/** A move, with the text of the question it moved. @param {Shower} shower @param {string} id @returns {Shown} */
function movedRow({ folded, show }, id) {
  const question = /** @type {string} */ (factsOf(folded, id).question);
  return { ...show(id), text: show(question).text };
}

/**
 * A merge, with the line of the duplicate it named, or null for none or one
 * that is not live, and whether it holds.
 * @param {Shower} shower @param {string} id @returns {Shown}
 */
function mergedRow({ folded, show }, id) {
  const { duplicate } = factsOf(folded, id);
  return { ...show(id), duplicate_entry: duplicate === null || !isLive(folded, duplicate) ? null : show(duplicate), holds: mergeHolds(folded, id) };
}

/**
 * `ledger record`: a unit's or a topic's current entries by kind, each with
 * its chain, its confirmations and its keeps; its moves, and its merges
 * each with its duplicate and whether it holds; and the current entries
 * standing elsewhere it relies on, merged into by a merge that holds, or
 * that answer its questions.
 * @param {Shower} shower @param {Place} place
 */
function answerRecord(shower, { unit, topic }) {
  const ids = recordOf(shower.folded, /** @type {string} */ (unit), topic);
  return {
    unit,
    topic,
    live: shower.folded.live(/** @type {string} */ (unit), topic) === null,
    questions: ids.questions.map((id) => chained(shower, id)),
    findings: ids.findings.map((id) => chained(shower, id)),
    decisions: ids.decisions.map((id) => chained(shower, id)),
    moved: ids.moved.map((id) => movedRow(shower, id)),
    merged: ids.merged.map((id) => mergedRow(shower, id)),
    other_topics: ids.other_topics.map(({ id, named }) => ({ ...shower.show(id), named: named.map(shower.short) })),
  };
}

/**
 * `ledger earlier`: the record a topic set aside left, its entries as they
 * stood — the read `ledger record` makes with the topic read as live for it
 * alone, every other place as it stands — its liveness as it is, and marked
 * earlier: input a later topic reads, never current.
 * @param {Shower} shower @param {Place} place
 */
function answerEarlier(shower, place) {
  const { facts, live } = shower.folded;
  /** @type {import('./ledger-fold.cjs').Liveness} */
  const stood = (unit, topic) => (unit === place.unit && topic === place.topic ? null : live(unit, topic));
  const record = answerRecord(showerOf({ facts, live: stood }, shower.entryAt), place);
  return { ...record, live: live(/** @type {string} */ (place.unit), place.topic) === null, earlier: true };
}

/**
 * A question's answer as its map row shows it: whose and how given, where,
 * and what, and what the late one-decision check found of it, where it
 * found anything.
 * @param {Shower} shower @param {string} answer
 */
function rowAnswer({ show }, answer) {
  const { id, unit, topic, by, given, text, late_check: lateCheck } = show(answer);
  return { id, unit, topic, by, given, text, ...(lateCheck === undefined ? {} : { late_check: lateCheck }) };
}

/**
 * A map row's head: its question's id, text, whose and when; on the row of
 * an answer no current question answers, the answer as a row shows one,
 * and when.
 * @param {Shower} shower @param {MapRow} row
 */
function rowHead(shower, row) {
  const { id, text, by, at } = shower.show(row.id);
  return row.stands === 'question-set-aside' ? { ...rowAnswer(shower, row.id), at } : { id, text, by, at };
}

/** Which mark a question shows where several experiments mark it: the first of these. */
const MARK_ORDER = Object.freeze(['running', 'reported', 'abandoned']);

/**
 * The marks the unit's experiments make on the questions they measure, by
 * the first entry of each question's chain, with the experiment's id and
 * how it stands; where several mark one question, the one running first,
 * then one reported.
 * @param {Shower} shower @param {string} root @param {string} unit
 * @returns {Map<string, {experiment: string, stands: import('./experiment-question.cjs').Stands}>}
 */
function waitingOn({ folded, entryAt }, root, unit) {
  const manifest = /** @type {Record<string, any>} */ (manifestOf(root, unit));
  const marks = experimentMarks(root, unit, manifest, folded, entryAt)
    .sort((a, b) => MARK_ORDER.indexOf(b.stands) - MARK_ORDER.indexOf(a.stands));
  return new Map(marks.map(({ experiment, question, stands }) => [factsOf(folded, question).root, { experiment, stands }]));
}

/**
 * `ledger map`: a topic's questions, each with where it stands, its current
 * answers and where it stands in the talk, and an open one an experiment
 * measures marked with it.
 * @param {Shower} shower @param {Place} place @param {string} root
 */
function answerMap(shower, { unit, topic }, root) {
  const rows = mapOf(shower.folded, /** @type {string} */ (unit), /** @type {string} */ (topic));
  const waiting = waitingOn(shower, root, /** @type {string} */ (unit));
  return {
    unit,
    topic,
    live: shower.folded.live(/** @type {string} */ (unit), topic) === null,
    questions: rows.map((row) => ({
      ...rowHead(shower, row),
      stands: row.stands,
      moved_from: row.moved_from,
      moved_to: row.moved_to,
      stands_in: row.stands_in,
      part_of: row.part_of === null ? null : shower.short(row.part_of),
      parts: row.parts.map(shower.short),
      answers: row.answers.map((answer) => rowAnswer(shower, answer)),
      waiting_on: row.stands === 'open' ? waiting.get(factsOf(shower.folded, row.id).root) ?? null : null,
      state: row.state,
    })),
  };
}

/**
 * `ledger product`: the product record; at the product's own place, named
 * with no unit, the product's questions, which its conversation opens on;
 * apart from them what discovery found of the product and, given a unit,
 * of the unit, and given a topic too, of the topic — each entry with its
 * chain, its confirmations and its keeps; and the lists the product's logs
 * keep.
 * @param {Shower} shower @param {Place} place @param {string} root @param {string[]} warnings
 */
function answerProduct(shower, { unit, topic }, root, warnings) {
  // Required here: discovery-log.cjs reaches this module through asset.cjs.
  const { productHeard } = require('./discovery-log.cjs');
  const ids = productOf(shower.folded);
  const asked = unit === null ? { questions: productQuestionsOf(shower.folded).map((id) => chained(shower, id)) } : {};
  return {
    findings: ids.findings.map((id) => chained(shower, id)),
    decisions: ids.decisions.map((id) => chained(shower, id)),
    ...asked,
    discovery: discoveredOf(shower.folded, unit, topic).map((id) => chained(shower, id)),
    ...productHeard(root, warnings),
  };
}

/** @type {Readonly<Record<string, Read>>} */
const READS = Object.freeze({
  record: { usage: 'ledger record <work-unit> [<topic>]', names: [1, 2], answer: answerRecord },
  map: { usage: 'ledger map <work-unit> <topic>', names: [2], answer: answerMap },
  product: { usage: 'ledger product [<work-unit> [<topic>]]', names: [0, 1, 2], answer: answerProduct },
  affected: { usage: 'ledger affected <work-unit> [<topic>]', names: [1, 2], answer: answerAffected },
  since: { usage: 'ledger since <work-unit> [<topic>]', names: [1, 2], answer: answerSince },
  shown: { usage: `ledger shown <work-unit> [<topic>] [${CALL} <id> …]`, names: [1, 2], calls: true, answer: answerShown },
  earlier: { usage: 'ledger earlier <work-unit> <topic>', names: [2], answer: answerEarlier },
});

/** The read verbs' usage, a line each. */
const LEDGER_READ_USAGE = Object.values(READS).map((read) => read.usage).join('\n');

/**
 * A read's argv split: the place it names, and the calls it names by
 * `--call`, each once its id, null where it names none — refused as a usage
 * error by a read that takes none, or a `--call` with no id.
 * @param {Read} read @param {string[]} args
 * @returns {{named: string[], calls: string[]|null}}
 */
function callsNamed(read, args) {
  const at = args.indexOf(CALL);
  if (at === -1) return { named: args, calls: null };
  const flags = args.slice(at);
  const pairs = flags.length % 2 === 0 && flags.every((arg, i) => (i % 2 === 0 ? arg === CALL : arg !== '' && !arg.startsWith('-')));
  if (read.calls !== true || !pairs) throw new Error(`Usage: engine ${read.usage}`);
  return { named: args.slice(0, at), calls: flags.filter((_, i) => i % 2 === 1) };
}

/**
 * The place a read names, checked: the unit exists and, named, the topic is
 * one of the unit's.
 * @param {string} root @param {string} verb @param {string[]} args
 * @returns {Place}
 */
function namedPlace(root, verb, args) {
  const read = READS[verb];
  if (!read.names.includes(args.length) || args.some((arg) => arg.startsWith('-'))) throw new Error(`Usage: engine ${read.usage}`);
  const [unit = null, topic = null] = args;
  if (unit === null) return { unit, topic };
  const manifest = manifestOf(root, unit);
  if (manifest === null) throw new Error(`ledger ${verb}: there is no work unit "${unit}"`);
  if (topic !== null && !hasTopic(manifest, topic)) throw new Error(`ledger ${verb}: ${unit} has no topic "${topic}"`);
  return { unit, topic };
}

/**
 * `answer`, given the shower over the ledger at `root`, folded in one
 * streamed pass and read against liveness; what a landing its check
 * finished said pushed to `warnings`.
 * @template T
 * @param {string} root @param {string[]} warnings @param {(shower: Shower) => T} answer
 * @returns {T}
 */
function readShown(root, warnings, answer) {
  const live = liveness(root);
  return readFolded(root, ID_FACTS, warnings, (facts, entryAt) => answer(showerOf({ facts, live }, entryAt)));
}

/**
 * `readShown`'s answer for a call that writes nothing, its reads taken as
 * one (ledger-fold.cjs, `readOnce`): every read of the folded ledger
 * `answer` makes, however deep, meets this one.
 * @template T
 * @param {string} root @param {string[]} warnings @param {(shower: Shower) => T} answer
 * @returns {T}
 */
function readShownOnce(root, warnings, answer) {
  const live = liveness(root);
  return readOnce(root, warnings, (facts, entryAt) => answer(showerOf({ facts, live }, entryAt)));
}

/**
 * `fn` under a shower its caller read already, every read of the folded
 * ledger it makes meeting that one (ledger-fold.cjs, `holding`).
 * @template T @param {string} root @param {Shower} shower @param {() => T} fn @returns {T}
 */
const holdingShown = (root, shower, fn) => holding(root, shower.folded.facts, shower.entryAt, fn);

/**
 * The files the unit's current entries link as canonical (9.10.5), each
 * once, as its record lists the entries linking them; what a landing the
 * read's check finished said pushed to `warnings`.
 * @param {string} root @param {string} unit @param {string[]} warnings
 * @returns {string[]}
 */
function canonicalAssets(root, unit, warnings) {
  return readShown(root, warnings, (shower) => {
    const { questions, findings, decisions } = recordOf(shower.folded, unit, null);
    const linked = [...questions, ...findings, ...decisions].flatMap((id) => shower.assets(id));
    return [...new Set(linked.filter(({ status }) => status === 'canonical').map(({ path }) => path))];
  });
}

/**
 * The files any entry made in the unit links, whatever its status, each
 * once — one replaced or merged since among them, whose link the ledger
 * keeps; what a landing the read's check finished said pushed to
 * `warnings`.
 * @param {string} root @param {string} unit @param {string[]} warnings
 * @returns {string[]}
 */
function everLinkedAssets(root, unit, warnings) {
  return readShown(root, warnings, (shower) => {
    const made = [...shower.folded.facts].filter(([, { kind, unit: madeIn }]) => kind !== null && madeIn === unit).map(([id]) => id);
    return [...new Set(made.flatMap((id) => shower.assets(id)).map(({ path }) => path))];
  });
}

/**
 * `ledger <record|map|product|affected|since|shown|earlier>`: the projection read,
 * as JSON, and as warnings what a landing its check finished said, and what
 * the read said on the way.
 * @param {string} cwd @param {string} verb @param {string[]} args
 * @returns {Record<string, unknown>}
 */
function readLedgerVerb(cwd, verb, args) {
  /** @type {string[]} */
  const warnings = [];
  try {
    const root = stateRoot(cwd);
    const { named, calls } = callsNamed(READS[verb], args);
    const place = namedPlace(root, verb, named);
    const answer = readShown(root, warnings, (shower) => READS[verb].answer(shower, place, root, warnings, calls));
    return warnings.length > 0 ? { ...answer, warnings } : answer;
  } catch (err) {
    throw carrying(err, warnings);
  }
}

module.exports = { LEDGER_READ_USAGE, READ_VERBS: Object.keys(READS), readLedgerVerb, readShown, readShownOnce, holdingShown, answerMap, canonicalAssets, everLinkedAssets };

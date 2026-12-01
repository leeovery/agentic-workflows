'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the question on a topic's map an experiment measures (9.1.11),
// read from the ledger.
//
// - A spawn names it by a prefix of its id, resolved as the ledger resolves a
//   link (5.3.5): a current question standing open on the map of the topic
//   that spawns the experiment. The record keeps its full id, where the map
//   projection reads it (ledger-units.cjs, ledger-read.cjs).
// - At the experiment's conclusion, whether the question still stands open
//   on the spawning topic's map decides where the report goes: open, the
//   discussion reads the report and writes the result; otherwise the report
//   reaches as a message the topic the question stands on now — the one it
//   was moved to, or the spawning topic where it was closed there or moved
//   to the roadmap as later.
// - A question matches across its wordings, by the first entry of its
//   chain, as the map matches it.
// - How an experiment stands on its question, the one test the map and the
//   entry share: running until it concludes or is abandoned; concluded,
//   reported until its result is taken in — a finding of the unit citing a
//   file in its record's folder, as taking a result in is a measured
//   finding citing its report; abandoned, marked from its `abandoned_at`
//   through the session the topic's next entry opens, which names it, to
//   the entry after: marked since the entry before the topic's last
//   (`markedSince`), since its last where none is recorded before it, and
//   with no entry recorded there, never.
// - The marks on the map (ledger-read.cjs): each experiment of the unit
//   whose question the ledger holds, as it stands, while it marks it.
// - What has reported and is not yet taken in, for a discussion's entry to
//   name (enter.cjs), and `topic waiting` (topic-waiting.cjs): each
//   top-level experiment of the topic's series reported while its question
//   still stands open on the topic's map, with its report's path; and each
//   abandoned while it marks its question, open again — the entry, read
//   before it stamps its own, marking since the topic's last entry, the one
//   `markedSince` reads once it has.
// ---------------------------------------------------------------------------

const { messageOf } = require('../kernel/call.cjs');
const { stateRoot } = require('../kernel/state-root.cjs');
const { isParentExperimentId, EXPERIMENT_TERMINAL_STATUSES } = require('../kernel/manifest-schema.cjs');
const { recordDir } = require('./experiment-paths.cjs');
const { resolveId, shortId } = require('./ledger-ids.cjs');
const { ID_FACTS, readFolded, factsOf, isCurrent, mapOf, standingOf } = require('./ledger-fold.cjs');
const { liveness } = require('./ledger-units.cjs');
const { enteredAt, enteredBefore } = require('./place-entry.cjs');

/** @typedef {import('./ledger-fold.cjs').Folded} Folded */
/** @typedef {import('./ledger-fold.cjs').MapRow} MapRow */

/**
 * `answer` given the ledger folded against liveness, the topic's map and
 * each entry's line by its place; what a landing the read's check finished
 * said pushed to `warnings`.
 * @template T
 * @param {string} cwd @param {string} unit @param {string} topic @param {string[]} warnings
 * @param {(folded: Folded, rows: MapRow[], entryAt: (place: import('./ledger.cjs').EntryPlace) => Record<string, unknown>) => T} answer
 * @returns {T}
 */
function withMap(cwd, unit, topic, warnings, answer) {
  const root = stateRoot(cwd);
  const live = liveness(root);
  return readFolded(root, ID_FACTS, warnings, (facts, entryAt) => {
    const folded = { facts, live };
    return answer(folded, mapOf(folded, unit, topic), entryAt);
  });
}

/** Whether a row standing open on the map is `id`'s question, in any of its wordings. @param {Folded} folded @param {MapRow[]} rows @param {string} id */
function standsOpen(folded, rows, id) {
  const { root } = factsOf(folded, id);
  return rows.some((row) => row.stands === 'open' && factsOf(folded, row.id).root === root);
}

/**
 * The question `prefix` names, by its full id and its short one: refused
 * unless it is a current question standing open on `topic`'s map.
 * @param {string} cwd @param {string} unit @param {string} topic @param {string} prefix @param {string[]} warnings
 * @returns {{id: string, short: string}}
 */
function measuredQuestion(cwd, unit, topic, prefix, warnings) {
  return withMap(cwd, unit, topic, warnings, (folded, rows) => {
    let id;
    try {
      id = resolveId(prefix, folded.facts.keys());
    } catch (err) {
      throw new Error(`--question: ${messageOf(err)}`);
    }
    const short = shortId(id, folded.facts.keys());
    if (factsOf(folded, id).kind !== 'question') throw new Error(`--question names ${short}, which is no question — an experiment measures a question on the map`);
    if (!isCurrent(folded, id) || !standsOpen(folded, rows, id)) {
      throw new Error(`--question names ${short}, which stands open on no row of "${topic}"'s map — an experiment measures an open question of the topic that spawns it`);
    }
    return { id, short };
  });
}

/**
 * The topic the report of an experiment `topic` spawned, measuring the
 * question `id`, reaches as a message: none while the question stands open
 * on `topic`'s map; else the live topic of the unit it stands on now, or
 * `topic` itself.
 * @param {string} cwd @param {string} unit @param {string} topic @param {string} id @param {string[]} warnings
 * @returns {string|null}
 */
function reportRoute(cwd, unit, topic, id, warnings) {
  return withMap(cwd, unit, topic, warnings, (folded, rows) => {
    if (!folded.facts.has(id)) return topic;
    if (standsOpen(folded, rows, id)) return null;
    const now = standingOf(folded, id);
    return now.topic !== null && folded.live(unit, now.topic) === null ? now.topic : topic;
  });
}

/**
 * How an experiment stands on the question it measures (the header's):
 * still running; reported, its result not yet taken in; or abandoned while
 * it still marks its question.
 * @typedef {'running'|'reported'|'abandoned'} Stands
 */
/**
 * An experiment's mark on the question it measures: its id, the question by
 * its full id, and how it stands.
 * @typedef {{experiment: string, question: string, stands: Stands}} Mark
 */
/** An experiment that has reported and is not yet taken in: its id, how it ended, and its report's path, state-relative, null where abandoned. @typedef {{id: string, status: 'concluded'|'abandoned', report: string|null}} Reported */

/**
 * Whether a record's result is taken in (the header's): a finding of the
 * unit cites a file in its folder — every finding it ever recorded read.
 * @param {Folded} folded @param {(place: import('./ledger.cjs').EntryPlace) => Record<string, unknown>} entryAt @param {string} unit
 * @returns {(folder: string) => boolean}
 */
function takenInBy({ facts }, entryAt, unit) {
  const cited = [...facts.values()].filter((fact) => fact.kind === 'finding' && fact.unit === unit)
    .flatMap(({ place }) => /** @type {{path: string}[]} */ (entryAt(place).cites ?? []).map(({ path }) => path));
  return (folder) => cited.some((path) => path.startsWith(`${folder}/`));
}

/**
 * Since when the topic's abandoned experiments mark their questions (the
 * header's): the entry before its last, its last where none is recorded
 * before it; null where no entry is recorded there.
 * @param {string} cwd @param {string} unit @param {string} topic @returns {string|null}
 */
function markedSince(cwd, unit, topic) {
  const place = { unit, phase: 'discussion', topic };
  return enteredBefore(cwd, place) ?? enteredAt(cwd, place);
}

/**
 * How a record stands on its question (`Stands`), or null where it marks it
 * no longer: concluded and taken in, its folder `folder`; or abandoned
 * before `since`, or with no entry of its topic recorded.
 * @param {Record<string, any>} record @param {string} folder @param {(folder: string) => boolean} takenIn @param {string|null} since
 * @returns {Stands|null}
 */
function standsOf({ status, abandoned_at: at }, folder, takenIn, since) {
  if (!EXPERIMENT_TERMINAL_STATUSES.includes(status)) return 'running';
  if (status === 'concluded') return takenIn(folder) ? null : 'reported';
  return since !== null && at > since ? 'abandoned' : null;
}

/**
 * Every mark the unit's experiments make on the questions the ledger holds
 * they measure (the header's), each series' topic read for since when its
 * abandonments mark (`markedSince`).
 * @param {string} cwd @param {string} unit @param {Record<string, any>} manifest the unit's
 * @param {Folded} folded @param {(place: import('./ledger.cjs').EntryPlace) => Record<string, unknown>} entryAt
 * @returns {Mark[]}
 */
function experimentMarks(cwd, unit, manifest, folded, entryAt) {
  /** @type {Record<string, Record<string, any>>} */
  const items = manifest.phases?.experiment?.items ?? {};
  const takenIn = takenInBy(folded, entryAt, unit);
  return Object.entries(items).flatMap(([topic, item]) => {
    /** @type {Record<string, Record<string, any>>} */
    const experiments = item?.experiments ?? {};
    const since = markedSince(cwd, unit, topic);
    return Object.entries(experiments).flatMap(([experiment, record]) => {
      if (typeof record.question !== 'string' || !folded.facts.has(record.question)) return [];
      const stands = standsOf(record, recordDir(unit, topic, experiment, /** @type {Record<string, {slug: string}>} */ (experiments)), takenIn, since);
      return stands === null ? [] : [{ experiment, question: record.question, stands }];
    });
  });
}

/**
 * What of the topic's series has reported and is not yet taken in (the
 * header's), in the series' order, its top-level records alone: concluded,
 * its question still open on the topic's map; or abandoned since `since`.
 * @param {string} cwd @param {string} unit @param {string} topic @param {Record<string, any>} manifest @param {string|null} since since when abandonments are named
 * @param {string[]} warnings
 * @returns {Reported[]}
 */
function reportsToTakeIn(cwd, unit, topic, manifest, since, warnings) {
  /** @type {Record<string, Record<string, any>>} */
  const experiments = manifest.phases?.experiment?.items?.[topic]?.experiments ?? {};
  const records = Object.entries(experiments).filter(([id]) => isParentExperimentId(id));
  if (records.length === 0) return [];
  return withMap(cwd, unit, topic, warnings, (folded, rows, entryAt) => {
    const takenIn = takenInBy(folded, entryAt, unit);
    const open = (/** @type {Record<string, any>} */ { question }) => folded.facts.has(question) && standsOpen(folded, rows, question);
    return records.flatMap(([id, record]) => {
      const folder = recordDir(unit, topic, id, /** @type {Record<string, {slug: string}>} */ (experiments));
      const stands = standsOf(record, folder, takenIn, since);
      /** @type {Reported[]} */
      const reported = [];
      if (stands === 'reported' && open(record)) reported.push({ id, status: 'concluded', report: `${folder}/report.md` });
      if (stands === 'abandoned') reported.push({ id, status: 'abandoned', report: null });
      return reported;
    });
  });
}

module.exports = { measuredQuestion, reportRoute, experimentMarks, reportsToTakeIn, markedSince };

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
// - How an experiment stands on its question, the one test the map, the
//   ask rule and the close share: running until it concludes or is
//   abandoned; concluded, reported until its result is taken in — a finding
//   of the unit citing a file in its record's folder, as taking a result in
//   is a measured finding citing its report; abandoned, marked from its
//   `abandoned_at` through the session the topic's next entry opens, which
//   names it, to the entry after: marked since the entry before the topic's
//   last (`markedSince`), since its last where none is recorded before it,
//   and with no entry recorded there, never. An experiment is said by its
//   title, its slug's words.
// - The marks on the map (ledger-read.cjs): each experiment of the unit
//   whose question the ledger holds, as it stands, while it marks it.
// - What holds a question from Claude's call (`holding`), in any of its
//   wordings: an experiment of the unit measuring it still running, or
//   reported with its result not yet taken in — the ask rule always puts
//   it to the person (ask-rule.cjs), Claude's own close of it is refused
//   (ledger-write.cjs), and the convergence forecast has it wait
//   (convergence.cjs).
// - A result waiting to be taken in on a topic (`reportedOn`), the one rule
//   `topic waiting` and the close share: each experiment of the unit
//   concluded, its result not yet taken in, whose question, in any of its
//   wordings, stands on the topic, open or closed there — so a question
//   the person closed before a break took its result in still names it.
// - What has reported and is not yet taken in, for `topic waiting`
//   (topic-waiting.cjs, `reportsToTakeIn`): each result waiting on the
//   topic, with its report's path; and each top-level experiment of the
//   topic's series abandoned while it marks its question, open again,
//   since `markedSince`.
// - What a topic's close waits on (`resultsWaiting`, checklist.cjs): each
//   result waiting on the topic. Both name a record of another topic's
//   series `{topic}/{id}`.
// ---------------------------------------------------------------------------

const { messageOf } = require('../kernel/call.cjs');
const { isObject } = require('../kernel/manifest-io.cjs');
const { stateRoot } = require('../kernel/state-root.cjs');
const { isParentExperimentId, EXPERIMENT_TERMINAL_STATUSES } = require('../kernel/manifest-schema.cjs');
const { recordDir } = require('./experiment-paths.cjs');
const { resolveId, shortId } = require('./ledger-ids.cjs');
const { ID_FACTS, readFolded, factsOf, isCurrent, mapOf, standingOf } = require('./ledger-fold.cjs');
const { liveness, manifestOf } = require('./ledger-units.cjs');
const { enteredAt, enteredBefore } = require('./place-entry.cjs');
const { titlecase } = require('./conventions.cjs');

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
/** An experiment that has reported and is not yet taken in: its id, `{topic}/{id}` where another topic's series holds it, its title, how it ended, and its report's path, state-relative, null where abandoned. @typedef {{id: string, title: string, status: 'concluded'|'abandoned', report: string|null}} Reported */
/**
 * An experiment holding a question from Claude's call: its id, its title,
 * and how it stands — running, or reported with its result not yet taken
 * in.
 * @typedef {{experiment: string, title: string, stands: 'running'|'reported'}} Holding
 */
/**
 * A record of the unit's experiments, wherever its series is: the topic
 * whose series holds it, its id, the record, and the series' records.
 * @typedef {{topic: string, id: string, record: Record<string, any>, series: Record<string, {slug: string}>}} SeriesRecord
 */

/** An experiment by its title, its slug's words. @param {Record<string, any>} record */
const titleOf = (record) => titlecase(String(record.slug));

/** Every record of the unit's experiments, series by series, in each series' order. @param {Record<string, any>} manifest the unit's @returns {SeriesRecord[]} */
function seriesRecords(manifest) {
  const items = manifest.phases?.experiment?.items;
  if (!isObject(items)) return [];
  return Object.entries(items).flatMap(([topic, item]) => {
    if (!isObject(item) || !isObject(item.experiments)) return [];
    const series = /** @type {Record<string, {slug: string}>} */ (item.experiments);
    return Object.entries(item.experiments).filter(([, record]) => isObject(record)).map(([id, record]) => ({ topic, id, record, series }));
  });
}

/** The folder of a series record. @param {string} unit @param {SeriesRecord} at */
const folderOf = (unit, { topic, id, series }) => recordDir(unit, topic, id, series);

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
 * Whether a record's result is taken in (`takenInBy`), the ledger at `root`
 * read for it.
 * @param {string} root @param {string} unit @param {string[]} warnings
 * @returns {(folder: string) => boolean}
 */
function takenInAt(root, unit, warnings) {
  return readFolded(root, ID_FACTS, warnings, (facts, entryAt) => takenInBy({ facts, live: liveness(root) }, entryAt, unit));
}

/**
 * The experiment holding `question` from Claude's call, in any of its
 * wordings (the header's): one measuring it still running, else one
 * concluded whose result is not yet taken in — `takenIn` read only where
 * one has concluded; null where none holds it.
 * @param {string} unit @param {Record<string, any>} manifest the unit's @param {Map<string, {root: string}>} facts the folded ledger's @param {string} question
 * @param {() => (folder: string) => boolean} takenIn
 * @returns {Holding|null}
 */
function holdingIn(unit, manifest, facts, question, takenIn) {
  const root = facts.get(question)?.root;
  if (root === undefined) return null;
  const measuring = seriesRecords(manifest).filter(({ record }) => typeof record.question === 'string' && facts.get(record.question)?.root === root);
  const running = measuring.find(({ record }) => !EXPERIMENT_TERMINAL_STATUSES.includes(record.status));
  if (running !== undefined) return { experiment: running.id, title: titleOf(running.record), stands: 'running' };
  const concluded = measuring.filter(({ record }) => record.status === 'concluded');
  if (concluded.length === 0) return null;
  const isTakenIn = takenIn();
  const reported = concluded.find((at) => !isTakenIn(folderOf(unit, at)));
  return reported === undefined ? null : { experiment: reported.id, title: titleOf(reported.record), stands: 'reported' };
}

/**
 * The experiment holding `question` of `unit` from Claude's call
 * (`holdingIn`), the ledger as it stands.
 * @param {string} cwd @param {string} unit @param {string} question @param {string[]} warnings
 * @returns {Holding|null}
 */
function holding(cwd, unit, question, warnings) {
  const root = stateRoot(cwd);
  const manifest = /** @type {Record<string, any>} */ (manifestOf(root, unit));
  return readFolded(root, ID_FACTS, warnings, (facts, entryAt) => holdingIn(unit, manifest, facts, question, () => takenInBy({ facts, live: liveness(root) }, entryAt, unit)));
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
  const takenIn = takenInBy(folded, entryAt, unit);
  /** @type {Map<string, string|null>} */
  const since = new Map();
  const sinceOf = (/** @type {string} */ topic) => {
    if (!since.has(topic)) since.set(topic, markedSince(cwd, unit, topic));
    return /** @type {string|null} */ (since.get(topic));
  };
  return seriesRecords(manifest).flatMap((at) => {
    const { id, record, topic } = at;
    if (typeof record.question !== 'string' || !folded.facts.has(record.question)) return [];
    const stands = standsOf(record, folderOf(unit, at), takenIn, sinceOf(topic));
    return stands === null ? [] : [{ experiment: id, question: record.question, stands }];
  });
}

/** How a map's row stands where its question stands off the map's topic, or it is an answer whose question was set aside. */
const STANDING_ELSEWHERE = Object.freeze(['moved-away', 'elsewhere', 'question-set-aside']);

/**
 * The records of `records` whose result waits to be taken in on the topic
 * whose map is `rows` (the header's): concluded, no finding of the unit
 * citing a file in its folder, and its question, in any of its wordings,
 * standing on the topic, open or closed there — the one rule `topic
 * waiting` and the close share.
 * @param {string} unit @param {SeriesRecord[]} records @param {Folded} folded @param {MapRow[]} rows
 * @param {(place: import('./ledger.cjs').EntryPlace) => Record<string, unknown>} entryAt
 * @returns {SeriesRecord[]}
 */
function reportedOn(unit, records, folded, rows, entryAt) {
  const here = new Set(rows.filter(({ stands }) => !STANDING_ELSEWHERE.includes(stands)).map(({ id }) => factsOf(folded, id).root));
  const takenIn = takenInBy(folded, entryAt, unit);
  return records.filter(({ record }) => record.status === 'concluded' && typeof record.question === 'string')
    .filter((at) => folded.facts.has(at.record.question) && here.has(factsOf(folded, at.record.question).root) && !takenIn(folderOf(unit, at)));
}

/** A record named from `topic`: by its id, `{topic}/{id}` where another topic's series holds it. @param {string} topic @param {SeriesRecord} at */
const namedFrom = (topic, at) => (at.topic === topic ? at.id : `${at.topic}/${at.id}`);

/**
 * What has reported and is not yet taken in on the topic (the header's), in
 * the series' order: each record whose result waits (`reportedOn`), with its
 * report; and each top-level record of the topic's series abandoned since
 * `markedSince`.
 * @param {string} cwd @param {string} unit @param {string} topic @param {Record<string, any>} manifest
 * @param {string[]} warnings
 * @returns {Reported[]}
 */
function reportsToTakeIn(cwd, unit, topic, manifest, warnings) {
  const records = seriesRecords(manifest);
  if (records.length === 0) return [];
  const since = markedSince(cwd, unit, topic);
  return withMap(cwd, unit, topic, warnings, (folded, rows, entryAt) => {
    const waiting = new Set(reportedOn(unit, records, folded, rows, entryAt));
    const abandoned = (/** @type {SeriesRecord} */ at) => at.topic === topic && isParentExperimentId(at.id) && standsOf(at.record, folderOf(unit, at), () => false, since) === 'abandoned';
    /** @type {(at: SeriesRecord) => Reported[]} */
    const reported = (at) => {
      const head = { id: namedFrom(topic, at), title: titleOf(at.record) };
      if (waiting.has(at)) return [{ ...head, status: 'concluded', report: `${folderOf(unit, at)}/report.md` }];
      return abandoned(at) ? [{ ...head, status: 'abandoned', report: null }] : [];
    };
    return records.flatMap(reported);
  });
}

/**
 * What the topic's close waits on (the header's): each record whose result
 * waits to be taken in on the topic (`reportedOn`), named from the topic, in
 * the series' order.
 * @param {string} cwd @param {string} unit @param {string} topic @param {Record<string, any>} manifest @param {string[]} warnings
 * @returns {string[]}
 */
function resultsWaiting(cwd, unit, topic, manifest, warnings) {
  const records = seriesRecords(manifest);
  if (records.length === 0) return [];
  return withMap(cwd, unit, topic, warnings, (folded, rows, entryAt) => reportedOn(unit, records, folded, rows, entryAt).map((at) => namedFrom(topic, at)));
}

module.exports = {
  measuredQuestion, reportRoute, experimentMarks, reportsToTakeIn, resultsWaiting, holding, holdingIn, takenInBy, takenInAt, markedSince,
};

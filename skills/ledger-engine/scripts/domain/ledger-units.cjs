'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the work units and topics the ledger's entries are tagged
// with, as today's manifests say them. The ledger, and the checklists'
// engine items (checklist.cjs), read a unit's topics and status here alone,
// so a later phase that reshapes the manifests changes them in this one
// place.
//
// - A topic exists only before the spec (4.11.2): it is an item of its unit
//   in one of the phases before it.
// - Liveness (5.8.17): an entry is current only while its topic and unit are
//   live. A unit is live while its manifest is there and its status is not
//   cancelled. A topic is live while its lifecycle reads neither cancelled
//   nor postponed: the map row's own mark, which a cancel or a postpone sets
//   and a reactivate, or the pull back into its own epic, clears. An entry
//   made at the unit's level carries no topic, and its unit alone decides.
//   The product's place (8.12.9) has no manifest, nothing cancels it and it
//   has no topic to set aside, so it is always live.
// - A unit is finished once its status reads completed; until then it is
//   still under way.
// - A unit's live topics: those it names that are live.
// - A roadmap item, which a question moves to as later (9.5.4): an item of
//   the project's roadmap, by its name.
// - Which experiment still running — neither concluded nor abandoned —
//   measures a question (9.1.11): the one whose record's `question` names
//   it by its full id, in any wording. How every experiment marks the map
//   is experiment-question.cjs's. An experiment is said by its title, its
//   slug's words.
// - What is live, marked unit by unit: a value two reads of a unit's
//   manifest answer alike exactly when they set the same of its topics, or
//   the unit, aside, so a change to what is live is seen however it was
//   made. Which units a command may have changed is told by their
//   manifests' stamps — a stat each, no read — so the marks are worked out
//   for those alone.
// ---------------------------------------------------------------------------

const fs = require('fs');
const { isObject, workUnitManifestPath, readWorkUnitManifest, readProjectManifest, workUnitNames, listWorkUnitManifests } = require('../kernel/manifest-io.cjs');
const { EXPERIMENT_TERMINAL_STATUSES, TOPIC_PHASES } = require('../kernel/manifest-schema.cjs');
const { PRODUCT } = require('./ledger-events.cjs');
const { computeTopicLifecycle } = require('./derivations.cjs');
const { titlecase } = require('./conventions.cjs');

/** The topic lifecycles that are not live. */
const SET_ASIDE = Object.freeze(['cancelled', 'postponed']);

/**
 * Whether a unit's manifest holds an item named `topic` in `phase`.
 * @param {Record<string, any>} manifest @param {string} phase @param {string} topic
 */
function hasItem(manifest, phase, topic) {
  const items = manifest.phases?.[phase]?.items;
  return isObject(items) && Object.hasOwn(items, topic) && isObject(items[topic]);
}

/** Whether a unit's manifest holds a topic of that name. @param {Record<string, any>} manifest @param {string} topic */
function hasTopic(manifest, topic) {
  return TOPIC_PHASES.some((phase) => hasItem(manifest, phase, topic));
}

/** A unit's manifest, or null where the unit has none. @param {string} root @param {string} unit @returns {Record<string, any>|null} */
function manifestOf(root, unit) {
  return fs.existsSync(workUnitManifestPath(root, unit)) ? readWorkUnitManifest(root, unit) : null;
}

/**
 * The project's roadmap item named `item`, or null where it holds none.
 * @param {string} root @param {string} item @returns {Record<string, any>|null}
 */
function roadmapItemNamed(root, item) {
  const items = readProjectManifest(root).roadmap?.items;
  return isObject(items) && Object.hasOwn(items, item) && isObject(items[item]) ? items[item] : null;
}

/**
 * The experiment of the unit still running that measures `question`, by
 * any wording of it — the first entry of its chain, as the map matches it
 * — null where none does.
 * @param {Record<string, any>} manifest the unit's @param {Map<string, {root: string}>} facts the folded ledger's @param {string} question
 * @returns {string|null}
 */
function measuredBy(manifest, facts, question) {
  const root = facts.get(question)?.root;
  const items = manifest.phases?.experiment?.items;
  if (root === undefined || !isObject(items)) return null;
  const records = Object.values(items).flatMap((item) => (isObject(item) && isObject(item.experiments) ? Object.entries(item.experiments) : []));
  return records.find(([, record]) => isObject(record) && typeof record.question === 'string' && !EXPERIMENT_TERMINAL_STATUSES.includes(record.status)
    && facts.get(record.question)?.root === root)?.[0] ?? null;
}

/**
 * The unit's experiment `id` by its title, its slug's words, whichever
 * topic's series holds it; its id where none does.
 * @param {Record<string, any>} manifest the unit's @param {string} id
 * @returns {string}
 */
function experimentTitle(manifest, id) {
  const items = manifest.phases?.experiment?.items;
  const records = isObject(items) ? Object.values(items).map((item) => (isObject(item) && isObject(item.experiments) ? item.experiments[id] : undefined)) : [];
  const slug = records.find(isObject)?.slug;
  return typeof slug === 'string' ? titlecase(slug) : id;
}

/**
 * Why an entry of `unit` on `topic` — null at the unit's level — is not
 * live, or null where it is.
 * @param {string} unit @param {string|null} topic @param {Record<string, any>|null} manifest the unit's
 * @returns {string|null}
 */
function deadReason(unit, topic, manifest) {
  if (unit === PRODUCT) return null;
  if (manifest === null) return `there is no work unit "${unit}"`;
  if (manifest.status === 'cancelled') return `${unit} is cancelled`;
  if (topic === null) return null;
  const { lifecycle } = computeTopicLifecycle(manifest, topic);
  return SET_ASIDE.includes(lifecycle) ? `its topic, ${topic}, is ${lifecycle}` : null;
}

/**
 * Liveness as the project's manifests say it now (5.8.17): a reader of why
 * an entry of a unit and topic is not live — null where it is — each
 * manifest read once, however many entries ask.
 * @param {string} root the project's state root
 * @returns {(unit: string, topic: string|null) => string|null}
 */
function liveness(root) {
  /** @type {Map<string, Record<string, any>|null>} */
  const manifests = new Map();
  /** @type {Map<string, string|null>} */
  const reasons = new Map();
  return (unit, topic) => {
    const key = `${unit}\0${topic ?? ''}`;
    if (!reasons.has(key)) {
      if (!manifests.has(unit)) manifests.set(unit, manifestOf(root, unit));
      reasons.set(key, deadReason(unit, topic, /** @type {Record<string, any>|null} */ (manifests.get(unit))));
    }
    return /** @type {string|null} */ (reasons.get(key));
  };
}

/**
 * Whether a unit is finished as the project's manifests say it now: a reader
 * of a unit's name, each manifest read once, however many entries ask.
 * @param {string} root the project's state root
 * @returns {(unit: string) => boolean}
 */
function finishedUnits(root) {
  /** @type {Map<string, boolean>} */
  const finished = new Map();
  return (unit) => {
    if (!finished.has(unit)) finished.set(unit, manifestOf(root, unit)?.status === 'completed');
    return /** @type {boolean} */ (finished.get(unit));
  };
}

/** The topics a unit's manifest names, once each, sorted. @param {Record<string, any>} manifest @returns {string[]} */
function topicsOf(manifest) {
  return [...new Set(TOPIC_PHASES.flatMap((phase) => {
    const items = manifest.phases?.[phase]?.items;
    return isObject(items) ? Object.keys(items) : [];
  }))].sort();
}

/** The topics a unit's manifest names that are live, sorted. @param {string} unit @param {Record<string, any>} manifest @returns {string[]} */
function liveTopics(unit, manifest) {
  return topicsOf(manifest).filter((topic) => deadReason(unit, topic, manifest) === null);
}

/**
 * What is live of a unit, marked: why it and each topic it names is not
 * live where one is not; null where it has no manifest.
 * @param {string} unit @param {Record<string, any>|null} manifest
 * @returns {string|null}
 */
function unitMark(unit, manifest) {
  if (manifest === null) return null;
  return JSON.stringify([deadReason(unit, null, manifest), topicsOf(manifest).map((topic) => [topic, deadReason(unit, topic, manifest)])]);
}

/**
 * What is live across the project, marked unit by unit: each unit whose
 * manifest reads, by its name.
 * @param {string} root the project's state root
 * @returns {Record<string, string>}
 */
function livenessMarks(root) {
  /** @type {Record<string, string>} */
  const marks = {};
  for (const manifest of listWorkUnitManifests(root)) {
    if (typeof manifest.name === 'string') marks[manifest.name] = /** @type {string} */ (unitMark(manifest.name, manifest));
  }
  return marks;
}

/**
 * Each unit's manifest as it stands on disk, by a stat alone: its file's
 * identity, size and time, empty where there is none. Units are the
 * registered ones, or the state's folders where the project manifest does
 * not read — never a throw, as a command runs between two stampings.
 * @param {string} root the project's state root
 * @returns {Map<string, string>}
 */
function manifestStamps(root) {
  /** @type {string[]} */
  let units;
  try {
    units = workUnitNames(root);
  } catch {
    units = workUnitNames(root, {});
  }
  /** @type {Map<string, string>} */
  const stamps = new Map();
  for (const unit of units) {
    const stat = fs.statSync(workUnitManifestPath(root, unit), { bigint: true, throwIfNoEntry: false });
    stamps.set(unit, stat ? `${stat.ino}:${stat.size}:${stat.mtimeNs}` : '');
  }
  return stamps;
}

/**
 * The units whose manifests differ from `before`'s stamps — one added,
 * removed or rewritten.
 * @param {string} root @param {Map<string, string>} before
 * @returns {string[]}
 */
function changedUnits(root, before) {
  const after = manifestStamps(root);
  return [...new Set([...before.keys(), ...after.keys()])].filter((unit) => (before.get(unit) ?? '') !== (after.get(unit) ?? ''));
}

module.exports = {
  TOPIC_PHASES, hasItem, hasTopic, manifestOf, roadmapItemNamed, measuredBy, experimentTitle, liveness, finishedUnits, liveTopics, unitMark, livenessMarks, manifestStamps, changedUnits,
  topicsOf,
};

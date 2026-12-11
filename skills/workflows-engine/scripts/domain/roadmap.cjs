'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the product roadmap — the project-level layer above the work
// unit, stored on the project manifest's `roadmap` node: an ordered
// `horizons` list (user-named release labels; position carries the
// semantics) and an `items` record — ideas at capability grain, a bug or a
// quick-fix one fix each — every one
// `{horizon, summary, kind, origin[, sources][, pulled_to][, postponed_from]}`,
// never a status field, and with no `horizon` where it waits on none, put
// back after its horizon was removed (18.8.20). Item lifecycle is computed
// at render time by joining `pulled_to` against the named work unit, the
// same trick the discovery map uses one level down. "Waiting" is the
// absence of a join and of the archive mark, and `postponed_from` names the
// epic a waiting item left, so the archive and the return can each find the
// row that waits for it.
//
// An archived item (18.8.13) stays on the manifest, its name taken
// (18.8.21), marked `archived: {at, horizon[, postponed_from]}` — when, the
// horizon it left, and the topic whose postpone the archive ended — in place
// of its `horizon`, its sources and its note kept: off the roadmap's home
// until `move` brings it back onto a horizon, or that topic's next postpone
// does.
//
// Authority splits at the pull (design/product-roadmap.md, decision 25):
// left of it the map is loose — un-pulled items take every edit; right of it
// the work unit is authoritative — re-bucketing or archiving a pulled item is
// refused here (the delivery decision is the work's: an idea bound to an epic
// topic goes back to waiting when that topic is cancelled or postponed, any
// other join only when its whole work unit is cancelled; the cancel records
// the joins it deleted, and a reactivate takes back each item still waiting,
// 18.8.20). Horizon-level restructuring (rename/reorder/merge/split) stays
// open at any join state: it relabels the release, it never un-commits work
// (decision 28). A horizon removed while an item from it is in flight leaves
// that item to come back on no horizon, for the person to place (18.8.20).
//
// Every mutation is one transaction under the project-manifest lock plus its
// own pathspec-confined tail commit of the project manifest: no
// work-unit commit cadence covers the project manifest, and a park fired
// from the middle of any session must be durable immediately. The node and
// any named horizon are created just-in-time — the roadmap has no genesis
// ceremony (decision 10).
//
// An item moved off the inbox brings its note: the file moves to the
// product's notes (`.product/notes/{file}`, the inbox's file name kept) and
// is the item's source, there for good.
//
// Known edge: a postponed topic whose name another roadmap item holds,
// waiting or archived, is refused the postpone, naming both (18.8.17); the
// topic's own item, archived since its earlier postpone, comes back with it
// instead.
// ---------------------------------------------------------------------------

const fs = require('fs');
const path = require('path');
const {
  readProjectManifest,
  writeProjectManifestAtomic,
  withProjectLock,
  loadWorkUnitManifest,
  ensureContainer,
} = require('../kernel/manifest.cjs');
const { commitStateTail, noteCommitOutcome, PROJECT_MANIFEST_SPEC } = require('./commit.cjs');
const { sessionLogs } = require('./discovery-session.cjs');
const { PRODUCT_SESSIONS, PRODUCT_NOTES } = require('./layout.cjs');
const {
  roadmapItems, itemJoin, itemArchived, itemWaiting, bringBack, itemPostponedFrom, postponeTarget, postponeClashPhrase,
} = require('./derivations.cjs');
const { assertLegalName } = require('../kernel/manifest-schema.cjs');
const { earlierReads } = require('./earlier-record.cjs');
const { messageOf } = require('../kernel/call.cjs');
const { parseInboxPath, parseInboxPaths, refuseTakenDestinations, moveFiles, FOLDER_KIND } = require('./inbox.cjs');
const { STATE_DIR_NAME, statePath } = require('../kernel/state-root.cjs');
const { assertBeforeSpec } = require('./spec-standing.cjs');
const { isoNow } = require('./dates.cjs');
const { titlecase } = require('./conventions.cjs');

/** @typedef {import('./inbox.cjs').ItemKind} RoadmapKind */

const KINDS = /** @type {RoadmapKind[]} */ (Object.values(FOLDER_KIND));

/** The kind an item takes where nothing names one. */
const DEFAULT_KIND = /** @type {RoadmapKind} */ ('idea');

/**
 * Whether an item becomes a topic when it meets an epic — an idea alone; a
 * bug or a quick-fix rides with its unit as material, never a topic. The one
 * predicate behind pull-forward, absorb's re-aim, the map's binds and
 * discovery's seeds.
 * @param {{kind?: unknown}} item
 * @returns {boolean}
 */
function becomesTopic(item) {
  return item.kind === 'idea';
}

/**
 * Where an inbox note lives once its item is on the roadmap, state-relative
 * — the inbox's file name kept (4.11.16) — and so the source that names it.
 * @param {string} file
 * @returns {string}
 */
function notePath(file) {
  return `${PRODUCT_NOTES}/${file}`;
}

/**
 * Whether a source names a roadmap note: a file directly in the product's
 * notes.
 * @param {unknown} source
 * @returns {source is string}
 */
function isNote(source) {
  const prefix = `${PRODUCT_NOTES}/`;
  if (typeof source !== 'string' || !source.startsWith(prefix)) return false;
  const file = source.slice(prefix.length);
  return !file.includes('/') && file.length > '.md'.length && file.endsWith('.md');
}

/**
 * Why an item named `name` can't be put on the roadmap, or null where the
 * name is free: an item holds it — `live`, the caller's refusal — or an
 * archived one, whose name stays taken (18.8.21).
 * @param {Record<string, any>} items @param {string} name @param {string} live
 * @returns {string|null}
 */
function nameTakenRefusal(items, name, live) {
  if (!Object.hasOwn(items, name)) return null;
  return itemArchived(items[name]) === null ? live : `"${name}" is archived on the roadmap, and its name stays taken — ${bringBack(name)}, or name the new one apart`;
}

/**
 * Why an add can't put an item named `name` on the roadmap, or null — the
 * one refusal the add, the batch and the park's screen share.
 * @param {Record<string, any>} items @param {string} name
 * @returns {string|null}
 */
function addNameRefusal(items, name) {
  return nameTakenRefusal(items, name, `"${name}" is already on the roadmap — edit it, or pick a different name`);
}

// Item provenance vocabulary (design decision 19): how the item landed.
// `harvest` (a product/epic harvest sort), `park:{origin}` (the mid-flow
// valve, origin = the session's container), `inbox:{file stem}` (moved off
// the inbox with its note), `postpone:{work_unit}` (a topic that left an epic
// for the roadmap), `topic:{work_unit}/{topic}` (a candidate the person took
// at a one-topic unit's decided gate, 8.10.2), `roadmap` (added on the
// roadmap's own menu, 18.8.6).
/** @param {*} origin */
function validateOrigin(origin) {
  if (typeof origin !== 'string' || !/^(harvest|roadmap|park:[^\s]+|inbox:[^\s]+|postpone:[^\s]+|topic:[^\s/]+\/[^\s/]+)$/.test(origin)) {
    throw new Error(`unknown origin ${JSON.stringify(origin ?? null)} — one of: harvest, roadmap, park:{origin}, inbox:{file stem}, postpone:{work_unit}, topic:{work_unit}/{topic}`);
  }
}

// Source pointers are provenance indexes into session logs — state-relative
// paths, never absolute, never traversing, and never carrying the `.agentic-workflows/`
// they are relative to.
/** @param {*} sources */
function validateSources(sources) {
  if (!Array.isArray(sources) || sources.some((s) => typeof s !== 'string')) {
    throw new Error(`invalid sources ${JSON.stringify(sources)} — must be an array of relative path strings`);
  }
  for (const s of sources) {
    if (s === '' || s.startsWith('/') || s.split('/').includes('..')) {
      throw new Error(`invalid sources entry ${JSON.stringify(s)} — paths are relative to the state, never absolute or traversing`);
    }
    if (s.startsWith(`${STATE_DIR_NAME}/`)) {
      throw new Error(`invalid sources entry ${JSON.stringify(s)} — paths are relative to the state, so drop the leading "${STATE_DIR_NAME}/" (${JSON.stringify(s.slice(`${STATE_DIR_NAME}/`.length))})`);
    }
  }
}

// Every pointer names a file already on disk: an item never records a
// session log its session has not opened yet.
/** @param {string} cwd @param {string[]} sources */
function requireSourcesOnDisk(cwd, sources) {
  const missing = [...new Set(sources)].filter((s) => !fs.existsSync(statePath(cwd, s)));
  if (missing.length === 0) return;
  const named = missing.map((s) => JSON.stringify(s)).join(', ');
  const [what, verb] = missing.length === 1 ? ['source', 'does'] : ['sources', 'do'];
  throw new Error(`${what} ${named} ${verb} not exist under ${statePath(cwd)}/ — a source must exist before an item records it; enter the conversation that writes it first (engine enter discovery product)`);
}

/** @param {*} kind */
function validateKind(kind) {
  if (!KINDS.includes(kind)) {
    throw new Error(`unknown kind ${JSON.stringify(kind ?? null)} — one of: ${KINDS.join(', ')}`);
  }
}

/** @param {*} summary */
function validateSummary(summary) {
  if (typeof summary !== 'string' || summary.trim() === '') {
    throw new Error('summary must be a non-empty one-liner');
  }
}

// 1-based position in the horizons list; length+1 appends.
/** @param {*} position @param {number} max */
function validatePosition(position, max) {
  if (!Number.isInteger(position) || position < 1 || position > max) {
    throw new Error(`position must be an integer between 1 and ${max} (got ${JSON.stringify(position)})`);
  }
}

/**
 * Whether the project manifest already carries a roadmap node — the reading
 * every consumer shares, so "the roadmap is created with it" can never
 * disagree with what the JIT birth does.
 * @param {Record<string, any>|null|undefined} manifest
 * @returns {boolean}
 */
function hasRoadmapNode(manifest) {
  const roadmap = manifest && manifest.roadmap;
  return Boolean(roadmap) && typeof roadmap === 'object' && !Array.isArray(roadmap);
}

/**
 * The roadmap node, created just-in-time. Malformed shapes are refused loud —
 * a scalar `roadmap`, an object `horizons`, an array `items` all name their
 * corruption instead of being silently rebuilt.
 * @param {Record<string, any>} manifest
 * @returns {{horizons: string[], items: Record<string, any>}}
 */
function ensureRoadmap(manifest) {
  const roadmap = ensureContainer(manifest, 'roadmap', 'roadmap');
  if (roadmap.horizons === undefined) roadmap.horizons = [];
  if (!Array.isArray(roadmap.horizons) || roadmap.horizons.some((h) => typeof h !== 'string')) {
    throw new Error('roadmap.horizons is malformed — expected an array of horizon names');
  }
  ensureContainer(roadmap, 'items', 'roadmap.items');
  return /** @type {{horizons: string[], items: Record<string, any>}} */ (roadmap);
}

/**
 * The roadmap node for ops that require it to exist — a loud miss otherwise.
 * @param {Record<string, any>} manifest
 * @returns {{horizons: string[], items: Record<string, any>}}
 */
function requireRoadmap(manifest) {
  if (!hasRoadmapNode(manifest)) {
    throw new Error('no roadmap on the project manifest — nothing to operate on');
  }
  return ensureRoadmap(manifest);
}

/**
 * The item for `name`, or a loud error.
 * @param {{items: Record<string, any>}} roadmap @param {string} name
 * @returns {Record<string, any>}
 */
function roadmapItem(roadmap, name) {
  const item = roadmap.items[name];
  if (!item || typeof item !== 'object') {
    throw new Error(`no roadmap item "${name}"`);
  }
  return item;
}

/**
 * Refuse a delivery-falsifying op on a pulled item — the cancel-revert hop's
 * mirror. The error names the join and the way the item goes back to waiting
 * from where it stands (see joinedRefusal).
 * @param {string} cwd @param {Record<string, any>} item @param {string} name @param {string} verbPhrase
 */
function refuseJoined(cwd, item, name, verbPhrase) {
  const joined = joinState(cwd, item);
  if (joined.state !== 'waiting') throw new Error(`"${name}" ${joinedRefusal(joined, verbPhrase)}`);
}

/**
 * What a refusal over a joined item says. A topic's join reverts when the
 * topic is cancelled or postponed; any other join — a bug or a quick-fix
 * riding with an epic, an idea not yet bound, anything pulled into a unit of
 * another type — only when its whole work unit is (revertJoins' callers). A
 * shipped item is its release's record, and an orphaned join has no revert
 * left to run.
 * @param {ReturnType<typeof joinState>} joined @param {string} verbPhrase
 * @returns {string}
 */
function joinedRefusal({ state, work_unit: wu, topic, work_type: workType }, verbPhrase) {
  if (state === 'orphaned') return `is joined to work unit "${wu}", which is missing or cancelled — the join is orphaned`;
  if (state === 'shipped') return `shipped with work unit "${wu}" — it stays on the roadmap as the record of what its release was`;
  const lead = `is joined to work unit "${wu}" — ${verbPhrase} a pulled item is a delivery decision;`;
  if (topic !== undefined) return `${lead} cancel or postpone its topic "${topic}" in "${wu}" and it goes back to waiting`;
  return `${lead} it ${workType === 'epic' ? 'rides with' : 'is part of'} "${wu}", and it goes back to waiting only if that work is cancelled`;
}

/**
 * One item's state: `archived` where it carries the archive mark, else its
 * join's (joinState).
 * @param {string} cwd
 * @param {Record<string, any>} item
 * @returns {{state: 'archived'} | ReturnType<typeof joinState>}
 */
function deriveItemState(cwd, item) {
  return itemArchived(item) === null ? joinState(cwd, item) : { state: 'archived' };
}

/**
 * Derive one item's display state from its join — asked at read time, never
 * stored. `waiting` is the absence of a join; a join names a work unit whose
 * status answers the rest. `orphaned` is the honest fallback for a join the
 * revert should have cleared (a missing or cancelled unit) — surfaced, never
 * papered over. `pulled_to.topic` rides along for display, and the unit's
 * work type for the add gate (only an epic takes a topic) and the
 * joined-item refusal; lifecycle derives from the unit alone.
 * @param {string} cwd
 * @param {Record<string, any>} item
 * @returns {{state: 'waiting'|'in-flight'|'shipped'|'orphaned', work_unit?: string, topic?: string, work_type?: string}}
 */
function joinState(cwd, item) {
  const join = itemJoin(item);
  if (!join) return { state: 'waiting' };
  /** @type {{state: 'in-flight'|'shipped'|'orphaned', work_unit: string, topic?: string, work_type?: string}} */
  const base = { state: 'in-flight', work_unit: join.work_unit };
  if (typeof join.topic === 'string' && join.topic !== '') base.topic = join.topic;
  /** @type {any} */
  let unit;
  try {
    unit = loadWorkUnitManifest(cwd, join.work_unit);
  } catch {
    return { ...base, state: 'orphaned' };
  }
  if (typeof unit.work_type === 'string') base.work_type = unit.work_type;
  if (unit.status === 'completed') return { ...base, state: 'shipped' };
  if (unit.status === 'cancelled') return { ...base, state: 'orphaned' };
  return base;
}

/**
 * @typedef {object} RoadmapItemRow
 * @property {string} name
 * @property {string|null} horizon  null where it waits on none (18.8.20)
 * @property {string} summary
 * @property {RoadmapKind} kind
 * @property {string} origin
 * @property {string[]} sources
 * @property {'waiting'|'in-flight'|'shipped'|'orphaned'} state
 * @property {string} [work_unit]  the join's unit, when joined
 * @property {string} [topic]      the join's topic, when a pull-forward set one
 * @property {string} [work_type]  the joined unit's work type, when its manifest reads
 * @property {import('./earlier-record.cjs').EarlierReads} [earlier]  the record a topic left where an epic postponed it
 */

/**
 * @typedef {object} ArchivedRow  an archived item as `state` lists it apart
 * @property {string} name
 * @property {string} summary
 * @property {RoadmapKind} kind
 * @property {string} origin
 * @property {string[]} sources
 * @property {{at: string, horizon: string|null}} archived  when, and the horizon it left
 */

/**
 * @typedef {object} RoadmapOpResult  one mutation's response — `op` always;
 *   the rest per-op, plus the shared commit stamp.
 * @property {string} op
 * @property {string} [name]
 * @property {string|null} [horizon]  archive: the horizon it left, none where it stood on none
 * @property {RoadmapKind} [kind]
 * @property {string} [origin]
 * @property {string} [state]
 * @property {string[]} [horizons]
 * @property {number} [item_total]
 * @property {boolean} [horizon_created]
 * @property {string} [said]  add: the line that reports the item put on its horizon
 * @property {{name: string, horizon: string, kind: RoadmapKind, said: string}[]} [added]  add-batch: each item put on its horizon, with the line that reports it
 * @property {{from: string, to: string}[]} [notes_moved]  add-batch: the notes off the inbox
 * @property {string[]} [horizons_created]
 * @property {string} [summary]
 * @property {string} [renamed_from]
 * @property {string[]} [preserved_fields]
 * @property {string|null} [moved_from]  move: the horizon it left — none where it stood on none
 * @property {{at: string, horizon: string|null, postponed_from?: unknown}} [from_archive]  move: the archive mark it came back from
 * @property {number} [items_updated]
 * @property {string} [merged]
 * @property {string} [into]
 * @property {number} [items_moved]
 * @property {string} [new_horizon]
 * @property {string} [work_unit]
 * @property {string} [topic]
 * @property {{work_unit: string, topic: string}} [prior]  pull-forward: the epic the topic's prior record sits in
 * @property {{work_unit: string, topic: string}} [epic_row_cancelled]  archive: the postponed row this archive cancelled
 * @property {string[]} [inbox]  archive: each message that waited for the cancelled row's topic, an idea in the inbox now, absolute
 * @property {{phase: string, status: string|null}[]} [restored]  pull-forward: the postponed items the return brought back
 * @property {string|null} [committed]  short sha, or null when nothing staged
 * @property {string} [note]            set when committed is null
 * @property {string[]} [warnings]      commit-tail failures
 */

/**
 * The whole roadmap, derived — the read every consumer shares (render
 * surfaces, verbs, tests). Absent or malformed state reads as no roadmap:
 * `{exists: false}` with empty collections, the never-born state the JIT
 * birth keys on; a product session's log alone gives a roadmap that exists
 * and holds nothing yet. Items come back horizon-ordered (list order, then insertion
 * order within a horizon; items on no horizon of the list trail last). An
 * archived item is listed apart, in `archived`, never among the items or
 * their totals. The product's conversation's
 * session logs ride along (number + path, ascending, from disk) — a session
 * can exist before any item does, so they are read even when the node itself
 * is absent.
 * @param {string} cwd
 * @returns {{exists: boolean, horizons: string[], items: RoadmapItemRow[], archived: ArchivedRow[], totals: {items: number, waiting: number, in_flight: number, shipped: number, orphaned: number}, session_logs: {number: number, path: string}[]}}
 */
function roadmapState(cwd) {
  const sessionsDir = statePath(cwd, PRODUCT_SESSIONS);
  const logs = sessionLogs(sessionsDir).map(({ number, file }) => ({ number, path: path.join(sessionsDir, file) }));
  const empty = {
    exists: false,
    horizons: /** @type {string[]} */ ([]),
    items: /** @type {RoadmapItemRow[]} */ ([]),
    archived: /** @type {ArchivedRow[]} */ ([]),
    totals: { items: 0, waiting: 0, in_flight: 0, shipped: 0, orphaned: 0 },
    session_logs: logs,
  };
  /** @type {Record<string, any>} */
  let manifest = {};
  try {
    manifest = readProjectManifest(cwd);
  } catch {
    return empty;
  }
  if (!hasRoadmapNode(manifest)) return { ...empty, exists: logs.length > 0 };
  const roadmap = manifest.roadmap;
  const horizons = Array.isArray(roadmap.horizons) ? roadmap.horizons.filter((/** @type {*} */ h) => typeof h === 'string') : [];
  const itemsObj = roadmap.items && typeof roadmap.items === 'object' && !Array.isArray(roadmap.items) ? roadmap.items : {};

  /** @type {RoadmapItemRow[]} */
  const items = [];
  /** @type {ArchivedRow[]} */
  const archived = [];
  for (const [name, raw] of Object.entries(itemsObj)) {
    if (!raw || typeof raw !== 'object') continue;
    const item = /** @type {Record<string, any>} */ (raw);
    const described = {
      name,
      summary: typeof item.summary === 'string' ? item.summary : '',
      kind: item.kind,
      origin: typeof item.origin === 'string' ? item.origin : '',
      sources: Array.isArray(item.sources) ? item.sources.filter((/** @type {*} */ s) => typeof s === 'string') : [],
    };
    const mark = itemArchived(item);
    if (mark !== null) {
      archived.push({ ...described, archived: { at: mark.at, horizon: typeof mark.horizon === 'string' ? mark.horizon : null } });
      continue;
    }
    const derived = joinState(cwd, item);
    /** @type {RoadmapItemRow} */
    const row = { ...described, horizon: typeof item.horizon === 'string' ? item.horizon : null, state: derived.state };
    if (derived.work_unit !== undefined) row.work_unit = derived.work_unit;
    if (derived.topic !== undefined) row.topic = derived.topic;
    if (derived.work_type !== undefined) row.work_type = derived.work_type;
    const from = itemPostponedFrom(item);
    if (from !== null) row.earlier = earlierReads(cwd, from);
    items.push(row);
  }
  const rank = (/** @type {RoadmapItemRow} */ row) => {
    const i = horizons.indexOf(row.horizon);
    return i === -1 ? horizons.length : i;
  };
  items.sort((a, b) => rank(a) - rank(b)); // stable: insertion order within a horizon holds

  const totals = { items: items.length, waiting: 0, in_flight: 0, shipped: 0, orphaned: 0 };
  for (const row of items) {
    if (row.state === 'waiting') totals.waiting++;
    else if (row.state === 'in-flight') totals.in_flight++;
    else if (row.state === 'shipped') totals.shipped++;
    else totals.orphaned++;
  }
  return { exists: true, horizons, items, archived, totals, session_logs: logs };
}

/**
 * One transaction under the project lock: read, mutate via `fn`, write
 * atomically. `fn` throws to refuse — nothing is written on any refusal.
 * @template T
 * @param {string} cwd @param {(manifest: Record<string, any>) => T} fn
 * @returns {T}
 */
function transactProject(cwd, fn) {
  return withProjectLock(cwd, () => {
    const manifest = readProjectManifest(cwd);
    const out = fn(manifest);
    writeProjectManifestAtomic(cwd, manifest);
    return out;
  });
}

/**
 * A transaction that moves notes onto the roadmap: `fn` mutates the manifest
 * and names its moves. A note is always somewhere it can be seen — named by
 * an item, or in the inbox — so it moves after the manifest names it: an
 * interruption between the two leaves an item naming a note still in the
 * inbox, never a note nothing names. A move that throws puts back every file
 * and restores the manifest as it was read, and the move's error is the one
 * rethrown, a restore that failed named on it.
 * @template T
 * @param {string} cwd
 * @param {(manifest: Record<string, any>) => {out: T, moves: {from: string, to: string}[]}} fn
 * @returns {T}
 */
function transactProjectAndMove(cwd, fn) {
  return withProjectLock(cwd, () => {
    const manifest = readProjectManifest(cwd);
    const before = JSON.parse(JSON.stringify(manifest));
    const { out, moves } = fn(manifest);
    writeProjectManifestAtomic(cwd, manifest);
    try {
      moveFiles(cwd, moves);
    } catch (err) {
      throw withUndoFailure(err, restoreProjectManifest(cwd, before));
    }
    return out;
  });
}

/**
 * Write the project manifest back as it was read. Answers what could not be
 * undone, or null.
 * @param {string} cwd @param {Record<string, any>} before
 * @returns {string|null}
 */
function restoreProjectManifest(cwd, before) {
  try {
    writeProjectManifestAtomic(cwd, before);
    return null;
  } catch (err) {
    return `the project manifest could not be restored: ${messageOf(err)}`;
  }
}

/**
 * The error a rollback rethrows: the failure that started it, with any
 * reversal that failed named after it, never in its place.
 * @param {unknown} err @param {string|null} failure
 * @returns {unknown}
 */
function withUndoFailure(err, failure) {
  if (failure !== null && err instanceof Error) err.message += ` — and ${failure}`;
  return err;
}

/**
 * The notes a transaction moved, as its response names them: absolute.
 * @param {string} cwd @param {{from: string, to: string}[]} moves state-relative
 * @returns {{from: string, to: string}[]}
 */
function movedPaths(cwd, moves) {
  return moves.map((m) => ({ from: statePath(cwd, m.from), to: statePath(cwd, m.to) }));
}

/**
 * Tail-commit the project manifest — and a work unit's alongside it, for the
 * mutations that reach across the boundary, and both ends of every file a
 * mutation moved — and stamp the result: the shared close of every mutation.
 * The state write has landed; a git failure degrades to a warning and a
 * pending note, never a failed verb. `warnings` seeds the array where the
 * mutation already gathered some (a knowledge sync).
 * @param {string} cwd @param {RoadmapOpResult} result @param {string} message
 * @param {{workUnit?: string, moves?: {from: string, to: string}[], warnings?: string[]}} [opts]
 * @returns {RoadmapOpResult}
 */
function commitRoadmap(cwd, result, message, { workUnit, moves = [], warnings = [] } = {}) {
  const spec = [
    PROJECT_MANIFEST_SPEC,
    ...(workUnit ? [`${workUnit}/manifest.json`] : []),
    ...moves.flatMap((m) => [m.from, m.to]),
  ];
  const outcome = commitStateTail(cwd, spec, message, warnings);
  result.committed = outcome.committed;
  if (warnings.length > 0) result.warnings = warnings;
  noteCommitOutcome(result, outcome);
  return result;
}

/**
 * JIT-append (or insert) a horizon when the named one is missing. Returns
 * whether it was created.
 * @param {{horizons: string[]}} roadmap @param {string} horizon @param {number} [position]
 * @returns {boolean}
 */
function ensureHorizon(roadmap, horizon, position) {
  if (roadmap.horizons.includes(horizon)) return false;
  assertLegalName('horizon', horizon);
  if (position !== undefined) {
    validatePosition(position, roadmap.horizons.length + 1);
    roadmap.horizons.splice(position - 1, 0, horizon);
  } else {
    roadmap.horizons.push(horizon);
  }
  return true;
}

/** The line that reports an item put on its horizon (18.8.11). @param {string} name @param {string} horizon */
const putOn = (name, horizon) => `On the roadmap: "${titlecase(name)}" → ${horizon}.`;

/**
 * Add one item — the JIT birth path: the node and the named horizon are
 * created when missing. Refuses a duplicate name; never touches existing
 * items. Self-commits, answering the line that reports it (18.8.11).
 * @param {string} cwd
 * @param {string} name
 * @param {{horizon?: string, summary?: string, kind?: string, origin?: string, sources?: string[]}} [fields]
 * @returns {RoadmapOpResult}
 */
function addRoadmapItem(cwd, name, { horizon, summary, kind = DEFAULT_KIND, origin = 'harvest', sources = [] } = {}) {
  assertLegalName('item', name);
  if (typeof horizon !== 'string' || horizon === '') throw new Error('--horizon is required');
  assertLegalName('horizon', horizon);
  validateSummary(summary);
  validateKind(kind);
  validateOrigin(origin);
  validateSources(sources);
  requireSourcesOnDisk(cwd, sources);

  const result = transactProject(cwd, (manifest) => {
    const roadmap = ensureRoadmap(manifest);
    const taken = addNameRefusal(roadmap.items, name);
    if (taken !== null) throw new Error(taken);
    const horizonCreated = ensureHorizon(roadmap, horizon);
    /** @type {Record<string, unknown>} */
    const item = { horizon, summary, kind, origin };
    if (sources.length > 0) item.sources = sources;
    roadmap.items[name] = item;
    /** @type {RoadmapOpResult} */
    const out = { op: 'add', name, horizon, kind: /** @type {RoadmapKind} */ (kind), origin, state: 'waiting', horizons: [...roadmap.horizons], item_total: Object.keys(roadmap.items).length, said: putOn(name, horizon) };
    if (horizonCreated) out.horizon_created = true;
    return out;
  });
  return commitRoadmap(cwd, result, `roadmap: add ${name} (${result.horizon})`);
}

/**
 * @typedef {object} BatchEntry  one add-batch entry, validated and resolved
 * @property {string} name
 * @property {string} horizon
 * @property {string} summary
 * @property {RoadmapKind} kind
 * @property {string} origin
 * @property {string[]} sources
 * @property {{from: string, to: string}} [move]  the note's move off the inbox, state-relative
 */

/**
 * Validate one add-batch entry and resolve what it lands. A `note` — a live
 * inbox path — sets the rest: the kind is its folder's (a contradicting
 * `kind` refused), the origin `inbox:{file stem}`, and the one source the
 * note's home on the roadmap, so an `origin` or `sources` beside it is
 * refused too.
 * @param {string} cwd @param {*} e
 * @returns {BatchEntry}
 */
function resolveBatchEntry(cwd, e) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) throw new Error('must be an object');
  assertLegalName('item', e.name);
  if (typeof e.horizon !== 'string' || e.horizon === '') throw new Error('"horizon" is required');
  assertLegalName('horizon', e.horizon);
  validateSummary(e.summary);
  if (e.kind !== undefined) validateKind(e.kind);
  const base = { name: e.name, horizon: e.horizon, summary: e.summary };
  if (e.note === undefined) {
    if (e.origin !== undefined) validateOrigin(e.origin);
    if (e.sources !== undefined) validateSources(e.sources);
    return { ...base, kind: e.kind ?? DEFAULT_KIND, origin: e.origin ?? 'harvest', sources: e.sources ?? [] };
  }
  if (typeof e.note !== 'string') throw new Error('"note" must be a live inbox path');
  const note = parseInboxPath(cwd, e.note, { archived: false });
  const kind = FOLDER_KIND[note.folder];
  if (e.kind !== undefined && e.kind !== kind) {
    throw new Error(`"kind" is ${e.kind}, but the note "${e.note}" is a ${kind} — a note's kind is its inbox folder's`);
  }
  if (e.origin !== undefined || e.sources !== undefined) {
    throw new Error('a note sets the entry\'s origin and source — drop "origin" and "sources"');
  }
  if (/\s/.test(note.file)) {
    throw new Error(`the note "${e.note}" has a space in its file name — a note's name can't carry spaces; rename the file`);
  }
  const home = notePath(note.file);
  return {
    ...base,
    kind,
    origin: `inbox:${note.file.replace(/\.md$/, '')}`,
    sources: [home],
    move: { from: note.rel, to: home },
  };
}

/**
 * Validate a whole add-batch payload against the roadmap's items and the
 * disk, and resolve what it lands — the one validator the verb and the
 * inbox's confirm gate share: every entry (see resolveBatchEntry), no name
 * twice in the set or taken on the roadmap, an archived item's among them,
 * every note a live inbox file named once with its home in the product's
 * notes free and no other note's, every other source on disk. Refuses
 * naming what failed; writes nothing.
 * @param {string} cwd @param {*} entries @param {Record<string, any>} items  the roadmap's items now
 * @returns {{resolved: BatchEntry[], moves: {from: string, to: string}[]}}
 */
function planBatch(cwd, entries, items) {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error('entries must be a non-empty array of {name, horizon, summary, kind?, origin?, sources?, note?}');
  }
  const resolved = entries.map((e, i) => {
    try {
      return resolveBatchEntry(cwd, e);
    } catch (err) {
      throw new Error(`entry ${i + 1} — ${messageOf(err)}`);
    }
  });
  const names = resolved.map((e) => e.name);
  const dupe = names.find((n, i) => names.indexOf(n) !== i);
  if (dupe) throw new Error(`"${dupe}" appears more than once in the batch`);
  const taken = names.map((n) => addNameRefusal(items, n)).find((refusal) => refusal !== null);
  if (taken !== undefined) throw new Error(taken);
  const moves = resolved.flatMap((e) => (e.move ? [e.move] : []));
  parseInboxPaths(cwd, moves.map((m) => statePath(cwd, m.from)), { archived: false });
  refuseSharedHomes(cwd, moves);
  refuseTakenDestinations(cwd, moves);
  requireSourcesOnDisk(cwd, resolved.flatMap((e) => (e.move ? [] : e.sources)));
  return { resolved, moves };
}

/**
 * Refuses two notes bound for one home: the product's notes are one folder,
 * so a note of one name in two kinds' folders would land on the other.
 * @param {string} cwd @param {{from: string, to: string}[]} moves state-relative
 */
function refuseSharedHomes(cwd, moves) {
  const homes = moves.map((m) => m.to);
  const at = homes.findIndex((home, i) => homes.indexOf(home) !== i);
  if (at === -1) return;
  const first = moves[homes.indexOf(homes[at])];
  throw new Error(`the notes "${statePath(cwd, first.from)}" and "${statePath(cwd, moves[at].from)}" share the name ${path.posix.basename(homes[at])}, which the product's notes hold once — rename one in the inbox`);
}

/**
 * The add-batch plan as a dry run against the roadmap as it stands — what
 * the inbox's confirm gate shows, refused exactly where the verb would be —
 * with the roadmap's existence and horizons, read from the same manifest.
 * @param {string} cwd @param {*} entries
 * @returns {{entries: BatchEntry[], exists: boolean, horizons: string[]}}
 */
function planRoadmapBatch(cwd, entries) {
  const manifest = readProjectManifest(cwd);
  const exists = hasRoadmapNode(manifest);
  const horizons = exists && Array.isArray(manifest.roadmap.horizons) ? manifest.roadmap.horizons : [];
  return { entries: planBatch(cwd, entries, roadmapItems(manifest)).resolved, exists, horizons };
}

/**
 * Add a whole item set in one transaction — the harvest's batch form, and
 * the inbox's way onto the roadmap. The plan (planBatch) runs under the
 * project lock, so a refusal moves and persists nothing; then the items land
 * — horizons JIT-created in entry order — and every note moves off the
 * inbox, the manifest written first (transactProjectAndMove), the whole
 * batch under one commit naming the notes at both ends.
 * @param {string} cwd
 * @param {Record<string, any>[]} entries  `{name, horizon, summary, kind?, origin?, sources?, note?}`
 * @returns {RoadmapOpResult}
 */
function addRoadmapItemsBatch(cwd, entries) {
  const result = transactProjectAndMove(cwd, (manifest) => applyBatch(cwd, manifest, entries, 'add-batch'));
  return commitRoadmap(cwd, result, `roadmap: add ${entries.length} item${entries.length === 1 ? '' : 's'}`, { moves: result.notes_moved ?? [] });
}

/**
 * An item set planned (planBatch) and put on the loaded manifest's roadmap,
 * horizons JIT-created in entry order — refused, in the words of `said`, as
 * the plan refuses it. Answers the result and the notes to move.
 * @param {string} cwd @param {Record<string, any>} manifest @param {*} entries @param {string} said
 * @returns {{out: RoadmapOpResult, moves: {from: string, to: string}[]}}
 */
function applyBatch(cwd, manifest, entries, said) {
  let plan;
  try {
    plan = planBatch(cwd, entries, roadmapItems(manifest));
  } catch (err) {
    throw new Error(`${said}: ${messageOf(err)}`);
  }
  const { resolved, moves } = plan;
  const roadmap = ensureRoadmap(manifest);
  /** @type {string[]} */
  const horizonsCreated = [];
  for (const e of resolved) {
    if (ensureHorizon(roadmap, e.horizon)) horizonsCreated.push(e.horizon);
    /** @type {Record<string, unknown>} */
    const item = { horizon: e.horizon, summary: e.summary, kind: e.kind, origin: e.origin };
    if (e.sources.length > 0) item.sources = e.sources;
    roadmap.items[e.name] = item;
  }
  /** @type {RoadmapOpResult} */
  const out = {
    op: 'add-batch',
    added: resolved.map((e) => ({ name: e.name, horizon: e.horizon, kind: e.kind, said: putOn(e.name, e.horizon) })),
    horizons_created: horizonsCreated,
    horizons: [...roadmap.horizons],
    item_total: Object.keys(roadmap.items).length,
  };
  if (moves.length > 0) out.notes_moved = movedPaths(cwd, moves);
  return { out, moves };
}

/**
 * Items parked on the roadmap inside a transaction of the caller's — a
 * one-topic unit's decided gate (8.10.2) — each `{name, horizon, summary,
 * origin, sources}`, as add-batch lands them and refused as it refuses
 * them, in the words of `said`; committing nothing.
 * @param {string} cwd @param {Record<string, any>[]} entries @param {string} said
 * @returns {RoadmapOpResult}
 */
function parkItems(cwd, entries, said) {
  return transactProject(cwd, (manifest) => applyBatch(cwd, manifest, entries, said).out);
}

/**
 * Set an item's summary — allowed at any join state (on a pulled item the
 * row is a window; the edit is cosmetic). Self-commits.
 * @param {string} cwd @param {string} name @param {{summary?: string}} [fields]
 * @returns {RoadmapOpResult}
 */
function editRoadmapItem(cwd, name, { summary } = {}) {
  validateSummary(summary);
  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    const item = roadmapItem(roadmap, name);
    item.summary = summary;
    return { op: 'edit', name, summary, state: deriveItemState(cwd, item).state, item_total: Object.keys(roadmap.items).length };
  });
  return commitRoadmap(cwd, result, `roadmap: edit ${name}`);
}

/**
 * Rename an item, carrying every field across — the join included (a rename
 * relabels the capability, it never touches delivery). Keeps the item's
 * insertion position. Self-commits.
 * @param {string} cwd @param {string} oldName @param {string} newName
 * @returns {RoadmapOpResult}
 */
function renameRoadmapItem(cwd, oldName, newName) {
  assertLegalName('item', newName);
  if (newName === oldName) throw new Error(`new name must differ from "${oldName}"`);
  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    const item = roadmapItem(roadmap, oldName);
    const taken = nameTakenRefusal(roadmap.items, newName, `"${newName}" is already on the roadmap — pick a different name`);
    if (taken !== null) throw new Error(taken);
    /** @type {Record<string, any>} */
    const rebuilt = {};
    for (const [key, value] of Object.entries(roadmap.items)) {
      rebuilt[key === oldName ? newName : key] = value;
    }
    roadmap.items = rebuilt;
    return {
      op: 'rename',
      name: newName,
      renamed_from: oldName,
      preserved_fields: Object.keys(item),
      state: deriveItemState(cwd, item).state,
      item_total: Object.keys(rebuilt).length,
    };
  });
  return commitRoadmap(cwd, result, `roadmap: rename ${oldName} to ${newName}`);
}

/**
 * Put an item on a horizon the person names (JIT-created when missing): a
 * waiting item re-bucketed, or an archived one brought back with its sources
 * and its note, the mark gone (18.8.13). Refused on a pulled item — that is
 * "stop building this", the work's decision. Self-commits.
 * @param {string} cwd @param {string} name @param {string} horizon
 * @returns {RoadmapOpResult}
 */
function moveRoadmapItem(cwd, name, horizon) {
  if (typeof horizon !== 'string' || horizon === '') throw new Error('--horizon is required');
  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    const item = roadmapItem(roadmap, name);
    const mark = itemArchived(item);
    if (mark === null) {
      refuseJoined(cwd, item, name, 're-bucketing');
      if (item.horizon === horizon) throw new Error(`"${name}" is already in "${horizon}"`);
    }
    const horizonCreated = ensureHorizon(roadmap, horizon);
    const from = mark === null && typeof item.horizon === 'string' ? item.horizon : null;
    item.horizon = horizon;
    delete item.archived;
    /** @type {RoadmapOpResult} */
    const out = { op: 'move', name, horizon, moved_from: from, state: 'waiting', horizons: [...roadmap.horizons], item_total: Object.keys(roadmap.items).length };
    if (mark !== null) out.from_archive = mark;
    if (horizonCreated) out.horizon_created = true;
    return out;
  });
  return commitRoadmap(cwd, result, `roadmap: move ${name} to ${horizon}${result.from_archive ? ', back from the archive' : ''}`);
}

/**
 * Refuse archiving `item`: one archived already, or one pulled, naming the
 * way it goes back to waiting (refuseJoined).
 * @param {string} cwd @param {Record<string, any>} item @param {string} name
 */
function refuseArchive(cwd, item, name) {
  if (itemArchived(item) !== null) throw new Error(`"${name}" is archived already`);
  refuseJoined(cwd, item, name, 'archiving');
}

/**
 * Archive a waiting item (18.8.13): it stays on the project manifest, its
 * name taken, marked `archived` with when and the horizon it left, off that
 * horizon, its sources and its note kept. Refused on a pulled item, naming
 * the way it goes back to waiting (refuseJoined), and on one archived
 * already. An item a postpone put here takes the epic's row with it at any
 * stage of the epic (18.8.17) — "actually never" has one door — so the
 * marker and every stashed item flip to cancelled, the topic's waiting mail
 * goes to the inbox as a cancel's does (10.1.6), the item's `postponed_from`
 * moves onto its archive mark — the hold over, the topic's next postpone
 * still finding its own item — and one commit covers both manifests and the
 * mail. Self-commits.
 * @param {string} cwd @param {string} name
 * @returns {RoadmapOpResult}
 */
function archiveRoadmapItem(cwd, name) {
  const preflight = roadmapItem(requireRoadmap(readProjectManifest(cwd)), name);
  refuseArchive(cwd, preflight, name);
  const postponed = itemPostponedFrom(preflight);
  // The epic's row is cancelled before the item is archived: a crash between
  // leaves a cancelled row and an item still waiting, never a live postponed
  // row whose item is archived.
  /** @type {import('./transitions.cjs').MailMoved[]} */
  let mail = [];
  if (postponed) {
    const { cancelPostponedUnit } = require('./transitions.cjs');
    ({ mail } = cancelPostponedUnit(cwd, postponed.work_unit, postponed.topic, name));
  }
  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    const item = roadmapItem(roadmap, name);
    refuseArchive(cwd, item, name);
    const left = typeof item.horizon === 'string' ? item.horizon : null;
    item.archived = { at: isoNow(), horizon: left };
    if (postponed) item.archived.postponed_from = { work_unit: postponed.work_unit, topic: postponed.topic };
    delete item.horizon;
    delete item.postponed_from;
    /** @type {RoadmapOpResult} */
    const out = { op: 'archive', name, horizon: left, state: 'archived' };
    if (postponed) {
      out.epic_row_cancelled = { work_unit: postponed.work_unit, topic: postponed.topic };
      out.inbox = mail.map(({ idea }) => statePath(cwd, idea));
    }
    return out;
  });
  return postponed
    ? commitRoadmap(cwd, result, `roadmap: archive ${name} — ${postponed.topic} cancelled in ${postponed.work_unit}`, {
      workUnit: postponed.work_unit, moves: mail.map(({ message, idea }) => ({ from: message, to: idea })),
    })
    : commitRoadmap(cwd, result, `roadmap: archive ${name}`);
}

/**
 * Add a horizon at a position (1-based; default appends). Self-commits.
 * @param {string} cwd @param {string} name @param {{position?: number}} [opts]
 * @returns {RoadmapOpResult}
 */
function addHorizon(cwd, name, { position } = {}) {
  assertLegalName('horizon', name);
  const result = transactProject(cwd, (manifest) => {
    const roadmap = ensureRoadmap(manifest);
    if (roadmap.horizons.includes(name)) {
      throw new Error(`horizon "${name}" already exists`);
    }
    ensureHorizon(roadmap, name, position);
    return { op: 'horizon-add', name, horizons: [...roadmap.horizons] };
  });
  return commitRoadmap(cwd, result, `roadmap: horizon add ${name}`);
}

/**
 * Rename a horizon in place, cascading to every member item's `horizon`
 * field — pulled members included: relabeling the release is presentational,
 * it never un-commits work. Self-commits.
 * @param {string} cwd @param {string} oldName @param {string} newName
 * @returns {RoadmapOpResult}
 */
function renameHorizon(cwd, oldName, newName) {
  assertLegalName('horizon', newName);
  if (newName === oldName) throw new Error(`new name must differ from "${oldName}"`);
  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    const idx = roadmap.horizons.indexOf(oldName);
    if (idx === -1) throw new Error(`no horizon "${oldName}"`);
    if (roadmap.horizons.includes(newName)) throw new Error(`horizon "${newName}" already exists`);
    roadmap.horizons[idx] = newName;
    let itemsUpdated = 0;
    for (const item of Object.values(roadmap.items)) {
      if (item && typeof item === 'object' && item.horizon === oldName) {
        item.horizon = newName;
        itemsUpdated++;
      }
    }
    return { op: 'horizon-rename', name: newName, renamed_from: oldName, items_updated: itemsUpdated, horizons: [...roadmap.horizons] };
  });
  return commitRoadmap(cwd, result, `roadmap: horizon rename ${oldName} to ${newName}`);
}

/**
 * Reorder the horizons — the argument must be a complete permutation of the
 * current list (position carries the semantics, so a partial order is
 * ambiguous and refused). Self-commits.
 * @param {string} cwd @param {string[]} order
 * @returns {RoadmapOpResult}
 */
function reorderHorizons(cwd, order) {
  if (!Array.isArray(order) || order.length === 0) {
    throw new Error('reorder: a complete horizon order is required');
  }
  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    const current = [...roadmap.horizons].sort();
    const proposed = [...order].sort();
    if (current.length !== proposed.length || current.some((h, i) => h !== proposed[i])) {
      throw new Error(`reorder: the order must name every existing horizon exactly once (current: ${roadmap.horizons.join(', ')})`);
    }
    roadmap.horizons = [...order];
    return { op: 'horizon-reorder', horizons: [...roadmap.horizons] };
  });
  return commitRoadmap(cwd, result, 'roadmap: horizon reorder');
}

/**
 * Merge one horizon into another: every member moves (pulled members
 * included — horizon restructuring is presentational for joins), the source
 * label is dropped. Self-commits.
 * @param {string} cwd @param {string} from @param {string} into
 * @returns {RoadmapOpResult}
 */
function mergeHorizons(cwd, from, into) {
  if (from === into) throw new Error('merge: the two horizons must differ');
  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    if (!roadmap.horizons.includes(from)) throw new Error(`no horizon "${from}"`);
    if (!roadmap.horizons.includes(into)) throw new Error(`no horizon "${into}"`);
    let moved = 0;
    for (const item of Object.values(roadmap.items)) {
      if (item && typeof item === 'object' && item.horizon === from) {
        item.horizon = into;
        moved++;
      }
    }
    roadmap.horizons = roadmap.horizons.filter((h) => h !== from);
    return { op: 'horizon-merge', merged: from, into, items_moved: moved, horizons: [...roadmap.horizons] };
  });
  return commitRoadmap(cwd, result, `roadmap: horizon merge ${from} into ${into}`);
}

/**
 * Split a horizon: create a new one (default position: right after the
 * source) and move the named members into it. Every named item must belong
 * to the source horizon — a split relabels part of one release, it never
 * gathers strays. Pulled members move too (presentational). Self-commits.
 * @param {string} cwd @param {string} name
 * @param {{newName?: string, items?: string[], position?: number}} [opts]
 * @returns {RoadmapOpResult}
 */
function splitHorizon(cwd, name, { newName, items, position } = {}) {
  if (typeof newName !== 'string' || newName === '') throw new Error('--new is required');
  assertLegalName('horizon', newName);
  if (newName === name) throw new Error('split: the new horizon must differ from the source');
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('--items is required — the members moving to the new horizon');
  }
  const dupe = items.find((n, i) => items.indexOf(n) !== i);
  if (dupe) throw new Error(`split: "${dupe}" appears more than once in --items`);

  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    if (!roadmap.horizons.includes(name)) throw new Error(`no horizon "${name}"`);
    if (roadmap.horizons.includes(newName)) throw new Error(`horizon "${newName}" already exists`);
    for (const itemName of items) {
      const item = roadmapItem(roadmap, itemName);
      if (item.horizon !== name) {
        throw new Error(`split: "${itemName}" is ${whereItIs(item)}, not in "${name}" — a split moves members of the source horizon only`);
      }
    }
    if (position !== undefined) {
      validatePosition(position, roadmap.horizons.length + 1);
      roadmap.horizons.splice(position - 1, 0, newName);
    } else {
      roadmap.horizons.splice(roadmap.horizons.indexOf(name) + 1, 0, newName);
    }
    for (const itemName of items) {
      roadmap.items[itemName].horizon = newName;
    }
    return { op: 'horizon-split', name, new_horizon: newName, items_moved: items.length, horizons: [...roadmap.horizons] };
  });
  return commitRoadmap(cwd, result, `roadmap: horizon split ${name} — ${newName}`);
}

/**
 * Where an item stands, as a refusal names it: in its horizon, archived, or
 * on none.
 * @param {Record<string, any>} item
 * @returns {string}
 */
function whereItIs(item) {
  if (itemArchived(item) !== null) return 'archived';
  return typeof item.horizon === 'string' ? `in "${item.horizon}"` : 'on no horizon';
}

/**
 * Remove a horizon no waiting item is on — one with waiting members refuses
 * and points at merge/move. An item from it in flight has left the roadmap
 * (18.8.20), so it never holds the horizon: put back, it lands on none.
 * Self-commits.
 * @param {string} cwd @param {string} name
 * @returns {RoadmapOpResult}
 */
function removeHorizon(cwd, name) {
  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    if (!roadmap.horizons.includes(name)) throw new Error(`no horizon "${name}"`);
    const members = Object.entries(roadmap.items)
      .filter(([, item]) => item && typeof item === 'object' && item.horizon === name && itemWaiting(item))
      .map(([n]) => n);
    if (members.length > 0) {
      throw new Error(`horizon "${name}" holds ${members.length} item${members.length === 1 ? '' : 's'} (${members.join(', ')}) — merge it or move them first`);
    }
    roadmap.horizons = roadmap.horizons.filter((h) => h !== name);
    return { op: 'horizon-remove', name, horizons: [...roadmap.horizons] };
  });
  return commitRoadmap(cwd, result, `roadmap: horizon remove ${name}`);
}

/**
 * The pull's return leg over a topic this epic postponed: the Discovery unit
 * restored, the join re-recorded, and `postponed_from` dropped — the topic is
 * in flight again, and a later postpone sets it afresh. One commit stages
 * both manifests, as the creating branch's does. The roadmap side goes first,
 * the postpone's order mirrored: a refusal there leaves the unit postponed
 * rather than restored into an epic the item never rejoined.
 * @param {string} cwd @param {string} name @param {string} into @param {string} topic
 * @returns {RoadmapOpResult}
 */
function returnPostponed(cwd, name, into, topic) {
  const { restorePostponedUnit } = require('./transitions.cjs');
  /** @type {RoadmapOpResult} */
  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    const item = roadmapItem(roadmap, name);
    item.pulled_to = { work_unit: into, topic };
    delete item.postponed_from;
    return { op: 'pull-forward', name, into, topic, state: 'in-flight' };
  });
  result.restored = restorePostponedUnit(cwd, into, topic);
  return commitRoadmap(cwd, result, `roadmap: pull-forward ${name} into ${into}`, { workUnit: into });
}

/**
 * Pull-forward: bring a waiting idea into an in-flight epic as a map topic —
 * the mid-epic expansion move (design decision 15, post-harvest form), one
 * confirm in prose, one composed transaction here. Creates the discovery-map
 * item (topic = item name, source `roadmap`, summary carried from the item)
 * via the discovery-map domain's own add (its lock, its gates — the dismissed
 * list included; `forceDismissed` passes the user's confirmed re-add
 * through), then writes the join, then one commit staging both manifests.
 * Map item first, join second: a crash between leaves a visible, repairable
 * topic (approve the map's bind recovers it), never a dangling join.
 *
 * An item this very epic postponed takes the **return** branch instead: the
 * epic's own row is restored rather than a second one created — the marker
 * cleared, every stash returned, each restored `completed` artifact
 * re-indexed. A postponed item landing in any other epic creates as usual,
 * the new row carrying `prior` so its conversation reads the earlier record
 * in full. Either is refused, before anything is written, into an epic past
 * its spec, whose map is closed (18.4.19).
 * @param {string} cwd @param {string} name
 * @param {{into?: string, forceDismissed?: boolean}} [opts]
 * @returns {RoadmapOpResult}
 */
function pullForwardItem(cwd, name, { into, forceDismissed = false } = {}) {
  if (typeof into !== 'string' || into === '') throw new Error('--into is required');

  // Validate the roadmap side before touching the epic's map.
  const preItem = roadmapItems(readProjectManifest(cwd))[name];
  if (!preItem || typeof preItem !== 'object') throw new Error(`no roadmap item "${name}"`);
  const preJoin = itemJoin(preItem);
  if (preJoin) throw new Error(`"${name}" is already joined to work unit "${preJoin.work_unit}" — pull-forward takes a waiting item`);
  if (itemArchived(preItem) !== null) throw new Error(`"${name}" is archived — pull-forward takes a waiting item; ${bringBack(name)} first`);
  if (!becomesTopic(preItem)) {
    throw new Error(`"${name}" is a ${preItem.kind} — an epic grows by topics, and pull-forward takes ideas only; pull it from the roadmap's menu, which hands it into discovery as work of its own`);
  }

  /** @type {any} */
  let unit;
  try {
    unit = loadWorkUnitManifest(cwd, into);
  } catch {
    throw new Error(`no work unit "${into}"`);
  }
  if (unit.work_type !== 'epic') {
    throw new Error(`"${into}" is a ${unit.work_type} — pull-forward lands a topic on an epic's discovery map`);
  }
  if (unit.status !== 'in-progress') {
    throw new Error(`work unit "${into}" is ${unit.status} — items pull into active work only`);
  }
  assertBeforeSpec(cwd, unit, 'pull');

  const from = itemPostponedFrom(preItem);
  const mapItems = (unit.phases && unit.phases.discovery && unit.phases.discovery.items) || {};
  const returning = from && from.work_unit === into && mapItems[from.topic]
    && mapItems[from.topic].postponed === true ? from.topic : null;
  if (returning) return returnPostponed(cwd, name, into, returning);

  // The discovery-map domain owns the map write: its lock, its name gates,
  // its dismissed-list discipline.
  const { addItem: addMapItem } = require('./discovery-map.cjs');
  addMapItem(cwd, into, name, {
    source: 'roadmap',
    summary: typeof preItem.summary === 'string' ? preItem.summary : '',
    reAdd: forceDismissed,
    ...(from ? { prior: { work_unit: from.work_unit, topic: from.topic } } : {}),
  });

  /** @type {RoadmapOpResult} */
  const result = transactProject(cwd, (manifest) => {
    const roadmap = requireRoadmap(manifest);
    const item = roadmapItem(roadmap, name);
    item.pulled_to = { work_unit: into, topic: name };
    /** @type {RoadmapOpResult} */
    const out = { op: 'pull-forward', name, into, topic: name, state: 'in-flight' };
    if (from) out.prior = { work_unit: from.work_unit, topic: from.topic };
    return out;
  });
  return commitRoadmap(cwd, result, `roadmap: pull-forward ${name} into ${into}`, { workUnit: into });
}

/**
 * Why a roadmap item can't be taken in by a topic landing on `unit`'s map
 * (8.1.6), or null where it can: the roadmap holds no such item, it is
 * joined to work already, it is archived, it never becomes a topic, or this
 * very epic postponed it, its own row waiting there for the pull forward.
 * @param {Record<string, any>} project @param {string} unit @param {string} name
 * @returns {string|null}
 */
function takeInRefusal(project, unit, name) {
  const item = roadmapItems(project)[name];
  if (!item || typeof item !== 'object') return `the roadmap has no item "${name}"`;
  const join = itemJoin(item);
  if (join) return `the roadmap's "${name}" is joined to work unit "${join.work_unit}" already`;
  if (itemArchived(item) !== null) return `the roadmap's "${name}" is archived — ${bringBack(name)} first`;
  if (!becomesTopic(item)) return `the roadmap's "${name}" is a ${item.kind} — it rides with work as material, never a topic`;
  const from = itemPostponedFrom(item);
  if (from && from.work_unit === unit) return `the roadmap's "${name}" waits for ${unit}'s own postponed topic "${from.topic}" — pull it forward instead`;
  return null;
}

/**
 * The waiting roadmap item a topic named `name` would stand beside as a
 * twin (8.1.6) — the waiting idea of that name — or null. A bug or a
 * quick-fix of the name is no twin: it never becomes a topic.
 * @param {Record<string, any>} project @param {string} name
 * @returns {string|null}
 */
function waitingTwin(project, name) {
  const item = roadmapItems(project)[name];
  return item && typeof item === 'object' && itemWaiting(item) && becomesTopic(item) ? name : null;
}

/**
 * Join the roadmap item `name` to `unit`'s `topic` on the project manifest
 * given, its horizon kept for a return (18.8.20). Answers the earlier epic's
 * record an item postponed from another epic carries, or null — a return to
 * the epic that postponed it needs none.
 * @param {Record<string, any>} project @param {string} unit @param {string} name @param {string} topic
 * @returns {{work_unit: string, topic: string}|null}
 */
function joinToTopic(project, unit, name, topic) {
  const item = roadmapItems(project)[name];
  const from = itemPostponedFrom(item);
  item.pulled_to = { work_unit: unit, topic };
  return from && from.work_unit !== unit ? { work_unit: from.work_unit, topic: from.topic } : null;
}

/**
 * Join each roadmap item taken in to the topic of `unit` that took it,
 * under the project lock, as a pull forward joins one: the item leaves the
 * waiting roadmap, its horizon kept for a return (18.8.20). Each is checked
 * again under the lock; no commit — the calling transaction stages the
 * project manifest. Answers, by topic, the earlier epic's record an item
 * postponed from another epic carries.
 * @param {string} cwd @param {string} unit @param {{item: string, topic: string}[]} takes
 * @returns {Record<string, {work_unit: string, topic: string}>}
 */
function joinTakenIn(cwd, unit, takes) {
  return transactProject(cwd, (manifest) => {
    /** @type {Record<string, {work_unit: string, topic: string}>} */
    const priors = {};
    for (const { item: name, topic } of takes) {
      const refusal = takeInRefusal(manifest, unit, name);
      if (refusal !== null) throw new Error(refusal);
      const prior = joinToTopic(manifest, unit, name, topic);
      if (prior !== null) priors[topic] = prior;
    }
    return priors;
  });
}

/**
 * Re-aim each join naming `from` on `unit` at `to` — a topic renamed before
 * it started, its folder and key moved with it. Under the project lock, no
 * commit. Answers the items re-aimed.
 * @param {string} cwd @param {string} unit @param {string} from @param {string} to
 * @returns {string[]}
 */
function reaimJoins(cwd, unit, from, to) {
  return withProjectLock(cwd, () => {
    const manifest = readProjectManifest(cwd);
    const reaimed = Object.entries(roadmapItems(manifest))
      .filter(([, item]) => item && typeof item === 'object' && itemJoin(item)?.work_unit === unit && itemJoin(item)?.topic === from)
      .map(([name, item]) => {
        item.pulled_to = { work_unit: unit, topic: to };
        return name;
      });
    if (reaimed.length > 0) writeProjectManifestAtomic(cwd, manifest);
    return reaimed;
  });
}

/**
 * @typedef {object} HorizonGone  an item put back on no horizon, its own
 *   removed meanwhile: the person names one (18.8.2, 18.8.20)
 * @property {string} name
 * @property {string|null} horizon  the horizon it came from
 */

/**
 * @typedef {object} PutBack  a join the cancel-revert hop deleted, as the
 *   cancel records it for a reactivate to take back (18.8.20): the item, and
 *   the topic it was joined to, where it was joined to one
 * @property {string} item
 * @property {string} [topic]
 */

/**
 * @typedef {object} Reverted  what the cancel-revert hop put back
 * @property {string[]} reverted  every item back to waiting
 * @property {PutBack[]} joins  the joins it deleted
 * @property {HorizonGone[]} horizon_gone  those whose horizon was removed meanwhile
 */

/**
 * Revert every join into a work unit — the cancel-revert hop's project-side
 * write (design decision 25c): deletes `pulled_to` where it names the unit
 * (and the topic, when given), returning the items to waiting with their
 * `sources`/`origin` intact, on the horizon they came from as renamed or
 * merged since. One whose horizon was removed meanwhile is left on none.
 * Runs under the project lock, **no commit** — the calling transaction
 * (topic cancel, topic remove, work-unit cancel) stages the project manifest
 * alongside its own write. A no-op writes nothing.
 * @param {string} cwd @param {string} workUnit @param {{topic?: string}} [opts]
 * @returns {Reverted}
 */
function revertJoins(cwd, workUnit, { topic } = {}) {
  return withProjectLock(cwd, () => {
    const manifest = readProjectManifest(cwd);
    /** @type {Reverted} */
    const out = { reverted: [], joins: [], horizon_gone: [] };
    if (!hasRoadmapNode(manifest)) return out;
    const rm = manifest.roadmap;
    const horizons = Array.isArray(rm.horizons) ? rm.horizons : [];
    for (const [name, raw] of Object.entries(roadmapItems(manifest))) {
      if (!raw || typeof raw !== 'object') continue;
      const item = /** @type {Record<string, any>} */ (raw);
      const join = itemJoin(item);
      if (!join || join.work_unit !== workUnit) continue;
      if (topic !== undefined && join.topic !== topic) continue;
      delete item.pulled_to;
      out.reverted.push(name);
      out.joins.push(typeof join.topic === 'string' ? { item: name, topic: join.topic } : { item: name });
      if (!horizons.includes(item.horizon)) {
        out.horizon_gone.push({ name, horizon: typeof item.horizon === 'string' ? item.horizon : null });
        delete item.horizon;
      }
    }
    if (out.reverted.length > 0) writeProjectManifestAtomic(cwd, manifest);
    return out;
  });
}

/**
 * @typedef {object} Retaken  what a reactivate took back of its cancel's put-back
 * @property {string[]} rejoined  the items joined to the work again
 * @property {string[]} stayed    those another piece of work took meanwhile, or archived, or renamed away
 */

/**
 * Record on `holder` — the unit cancelled, or the map row of the topic
 * cancelled — the joins its cancel deleted, as `roadmap_put_back`, for its
 * reactivate to take back; none where it deleted none. Mutates the loaded
 * manifest.
 * @param {Record<string, any>} holder @param {PutBack[]} joins
 */
function recordPutBack(holder, joins) {
  if (joins.length > 0) holder.roadmap_put_back = joins;
  else delete holder.roadmap_put_back;
}

/**
 * Take back what a cancel put back (18.8.20), the reactivate's project-side
 * write: the joins its cancel recorded on `holder` taken off it, and each
 * item still waiting on the roadmap joined to `workUnit` again as it was,
 * as a pull forward joins one; any other stays where it is. Under the
 * project lock, **no commit** — the reactivate stages the project manifest
 * alongside its own write, and saves `holder`'s. Nothing taken back writes
 * nothing.
 * @param {string} cwd @param {string} workUnit @param {Record<string, any>} holder
 * @returns {Retaken}
 */
function retakeJoins(cwd, workUnit, holder) {
  /** @type {PutBack[]} */
  const joins = holder.roadmap_put_back ?? [];
  delete holder.roadmap_put_back;
  if (joins.length === 0) return { rejoined: [], stayed: [] };
  return withProjectLock(cwd, () => {
    const manifest = readProjectManifest(cwd);
    const items = roadmapItems(manifest);
    /** @type {Retaken} */
    const out = { rejoined: [], stayed: [] };
    for (const { item: name, topic } of joins) {
      const item = items[name];
      if (!item || typeof item !== 'object' || !itemWaiting(item)) {
        out.stayed.push(name);
        continue;
      }
      item.pulled_to = topic === undefined ? { work_unit: workUnit } : { work_unit: workUnit, topic };
      out.rejoined.push(name);
    }
    if (out.rejoined.length > 0) writeProjectManifestAtomic(cwd, manifest);
    return out;
  });
}

/**
 * @typedef {object} PostponeLanding
 * @property {string} name          the item that now waits for the topic
 * @property {string} horizon
 * @property {boolean} born_map     the roadmap node was created with it
 * @property {boolean} born_horizon the horizon was created with it
 * @property {boolean} reverted_join  an item already joined to the topic was re-waited rather than born
 * @property {boolean} from_archive  the item an earlier postpone of this epic left, archived since, was brought back rather than born
 */

/**
 * The postpone's roadmap half: the item that waits for the topic. An item
 * joined to `{workUnit, topic}` **re-waits** — the join deleted, the chosen
 * horizon taken, its own name and origin left as they were; otherwise one is
 * **born** under the name the topic goes by with origin `postpone:{workUnit}` — or
 * refuses, when that name is taken: nothing on the roadmap is ever
 * overwritten, and the plan's clash lock is read again here because the plan
 * ran before the project lock was taken. Either way the item records
 * `postponed_from` and gains the topic's files as sources, and the node and
 * the horizon are created just-in-time. Runs under the project lock — nested
 * inside the work unit's, the one place the two are held together, and the
 * order every other cross-boundary verb keeps — and **no commit**: the
 * postpone transaction stages the project manifest alongside the epic's.
 * @param {string} cwd @param {string} workUnit @param {string} topic
 * @param {{goes: string, horizon: string, summary: string, sources: string[]}} opts  `goes` the name the topic goes by
 * @returns {PostponeLanding}
 */
function postponeToRoadmap(cwd, workUnit, topic, { goes, horizon, summary, sources }) {
  assertLegalName('horizon', horizon);
  validateSummary(summary);
  validateSources(sources);
  return transactProject(cwd, (manifest) => {
    const bornMap = !hasRoadmapNode(manifest);
    const roadmap = ensureRoadmap(manifest);
    const target = postponeTarget(manifest, workUnit, topic, goes);
    // Read again under the project lock: the plan's clash check ran before
    // the epic write, and a name a peer took since must refuse, never overwrite.
    if (target.clash) throw new Error(postponeClashPhrase(topic, target.name, /** @type {Record<string, any>} */ (target.item)));
    const born = target.item === undefined;
    if (born) assertLegalName('item', target.name);
    const bornHorizon = ensureHorizon(roadmap, horizon);
    if (born) roadmap.items[target.name] = { horizon, summary, kind: DEFAULT_KIND, origin: `postpone:${workUnit}` };
    const item = roadmap.items[target.name];
    delete item.pulled_to;
    delete item.archived;
    item.horizon = horizon;
    item.postponed_from = { work_unit: workUnit, topic };
    const kept = Array.isArray(item.sources) ? item.sources.filter((/** @type {*} */ s) => typeof s === 'string') : [];
    const merged = [...kept, ...sources.filter((s) => !kept.includes(s))];
    if (merged.length > 0) item.sources = merged;
    return { name: target.name, horizon, born_map: bornMap, born_horizon: bornHorizon, reverted_join: target.joined, from_archive: target.archived };
  });
}

/**
 * @typedef {object} CarriedSources
 * @property {{item: string, from: string, to: string}[]} rewritten  sources that followed a moved file
 * @property {{item: string, source: string}[]} dropped  sources whose file went with a deleted unit
 */

/**
 * Where `file` lands across a transaction's moves — `relocations`,
 * state-relative `[from, to]` pairs, the first that takes it: a file at a
 * moved path takes its landing, and one beneath a moved directory keeps its
 * place beneath the landing; null where none moved it.
 * @param {string} file @param {[string, string][]} relocations
 * @returns {string|null}
 */
function landingOf(file, relocations) {
  for (const [from, to] of relocations) {
    if (file === from) return to;
    if (file.startsWith(`${from}/`)) return to + file.slice(from.length);
  }
  return null;
}

/**
 * Carry the roadmap's sources across a transaction's moves — `relocations`,
 * state-relative `[from, to]` pairs: a source at a moved path takes
 * its landing, and one beneath a moved directory keeps its place beneath the
 * landing; a source under `deleted/` that nothing moved goes with that unit,
 * the item's `sources` field with the last of them; every other source
 * stays. Mutates `items` — the caller holds the project lock and writes.
 * @param {Record<string, unknown>} items
 * @param {[string, string][]} relocations
 * @param {{deleted?: string}} [opts]
 * @returns {CarriedSources}
 */
function carrySources(items, relocations, { deleted } = {}) {
  /** @type {CarriedSources} */
  const out = { rewritten: [], dropped: [] };
  for (const [name, raw] of Object.entries(items)) {
    if (!raw || typeof raw !== 'object') continue;
    const item = /** @type {Record<string, any>} */ (raw);
    if (!Array.isArray(item.sources)) continue;
    /** @type {unknown[]} */
    const kept = [];
    let carried = false;
    for (const source of item.sources) {
      const to = typeof source === 'string' ? landingOf(source, relocations) : null;
      if (to !== null) {
        kept.push(to);
        out.rewritten.push({ item: name, from: source, to });
        carried = true;
      } else if (deleted !== undefined && typeof source === 'string' && source.startsWith(`${deleted}/`)) {
        out.dropped.push({ item: name, source });
        carried = true;
      } else {
        kept.push(source);
      }
    }
    if (!carried) continue;
    if (kept.length > 0) item.sources = kept;
    else delete item.sources;
  }
  return out;
}

/**
 * @typedef {object} AbsorbedRoadmap
 * @property {string[]} reaimed  items whose joins now name the epic (an idea's, its topic too)
 * @property {{item: string, from: string, to: string}[]} rewritten  sources that followed the material
 * @property {{item: string, source: string}[]} dropped  sources deleted with the feature
 */

/**
 * Absorb's hop: an absorbed feature's material continues as an epic topic,
 * so the roadmap follows it there. Every join naming `fromUnit` is re-aimed
 * at the epic — an idea's at `{work_unit: into, topic}`, a bug's or a
 * quick-fix's at `{work_unit: into}` alone, riding with the unit as material
 * as it rode with the feature (the un-pull is cancel's move, never
 * absorb's — the work did not stop, it moved), and every source is carried
 * across the absorb's `relocations` — one under `fromUnit/` that nothing
 * moved going with the feature. Runs under the project lock, **no commit** —
 * the calling transaction stages the project manifest alongside its own
 * write. A no-op writes nothing.
 * @param {string} cwd @param {string} fromUnit
 * @param {{into: string, topic: string, relocations: [string, string][]}} opts
 * @returns {AbsorbedRoadmap}
 */
function reaimAbsorbed(cwd, fromUnit, { into, topic, relocations }) {
  return withProjectLock(cwd, () => {
    const manifest = readProjectManifest(cwd);
    const rm = manifest.roadmap;
    if (!rm || typeof rm !== 'object' || Array.isArray(rm) || !rm.items || typeof rm.items !== 'object') {
      return { reaimed: [], rewritten: [], dropped: [] };
    }
    /** @type {string[]} */
    const reaimed = [];
    for (const [name, raw] of Object.entries(rm.items)) {
      if (!raw || typeof raw !== 'object') continue;
      const item = /** @type {Record<string, any>} */ (raw);
      const join = itemJoin(item);
      if (join && join.work_unit === fromUnit) {
        item.pulled_to = becomesTopic(item) ? { work_unit: into, topic } : { work_unit: into };
        reaimed.push(name);
      }
    }
    /** @type {AbsorbedRoadmap} */
    const out = { reaimed, ...carrySources(rm.items, relocations, { deleted: fromUnit }) };
    if (out.reaimed.length + out.rewritten.length + out.dropped.length > 0) {
      writeProjectManifestAtomic(cwd, manifest);
    }
    return out;
  });
}

module.exports = {
  DEFAULT_KIND,
  becomesTopic,
  validateKind,
  planRoadmapBatch,
  roadmapState,
  hasRoadmapNode,
  ensureRoadmap,
  postponeToRoadmap,
  addRoadmapItem,
  addRoadmapItemsBatch,
  parkItems,
  editRoadmapItem,
  renameRoadmapItem,
  moveRoadmapItem,
  archiveRoadmapItem,
  addHorizon,
  renameHorizon,
  reorderHorizons,
  mergeHorizons,
  splitHorizon,
  removeHorizon,
  pullForwardItem,
  takeInRefusal,
  waitingTwin,
  joinToTopic,
  joinTakenIn,
  reaimJoins,
  revertJoins,
  recordPutBack,
  retakeJoins,
  carrySources,
  landingOf,
  reaimAbsorbed,
  ensureHorizon,
  validateSummary,
  validateSources,
  requireSourcesOnDisk,
  isNote,
  nameTakenRefusal,
};

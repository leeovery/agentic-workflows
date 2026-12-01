'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the checklists (6.4) — one per closing point, held by the
// engine and worked by `checklist show|done|skip|close`. The six points sit
// in one table (`POINTS`), each item's key kept for good — never renamed or
// reused, a stored mark under a key its point does not hold left unread —
// and its text the spec's words, as a gate shows them to the person:
// - decided, a topic's close (6.4.6), on the unit's manifest under
//   `checklists.decided.{topic}`;
// - ready to build (6.4.7), `checklists.ready-to-build`;
// - a phase's start and its close (6.4.8, 6.4.9), for a phase the unit's
//   cut holds, `checklists.phase-{N}-start` and `checklists.phase-{N}-close`;
// - finish (6.4.10), `checklists.finish`;
// - a directive (6.4.11), on the project manifest under
//   `checklists.directive.{id}`, its id the directive's file's name.
//
// A record is `{items: {key: {state: 'done'|'skipped', reason?, at}},
// closed?: at}` (6.4.12): Claude's marks alone, each skip with its reason,
// and the close. Ready to build's also keeps what the spec and the cut held
// as it closed. Decided's keeps `ledger_at`, the ledger's last line
// as it closed; `voided?: at`, when the topic's discussion went on since
// while the close stood — a message or an experiment's report delivered
// (mail.cjs), a feature's discussion entered again (enter.cjs), a question
// asked or moved onto it (ledger-write.cjs), each through derivations.cjs's
// `voidTopicClose` — so the manifest alone says whether a close stands;
// and `taken?: at`, when the decided gate's yes took its close
// (decided.cjs). What the engine checks is worked out at every call and
// never kept (6.4.3), so it never goes stale: the person's questions open on
// the topic's map (the ledger's fold); mail waiting in the topic's
// `topics/{topic}/mail/`; the unit's topics settled, one live at least and
// every live one decided (spec-standing.cjs); the sweep between topics run,
// its report taken and the record of it committed (sweep.cjs); each phase
// of the cut naming its scenarios and its sections, what it relies on maybe nothing; every
// statement and screen of `spec.md` traced to the ledger (spec-trace.cjs), a
// spec its grammar cannot read failing it; every part of `spec.md` drawn on
// by a phase, directly or through its area, an area with no parts whole;
// the review's last pass reported on `spec.md`'s print as it stands, no pass
// in flight, no gap it found waiting on the person and nothing it left
// waiting, for the writer or to be surfaced (spec-passes.cjs); every file the
// unit's current entries link as canonical linked from `spec.md` (11.6.3,
// log-links.cjs); the project's environment setup recorded, the person's
// yes at its screen asked once at the project's first ready to build
// (22.5.3, environment-verbs.cjs), the item naming that screen as its way
// on while it is not; a build phase's, every item of its start and close but
// the shared design settled (phase-checks.cjs) — its tasks written, what it
// relies on done, its tasks passed, its phase review passed with its fixes
// landed, its scenarios proven or reported, its notes consolidated and its
// stack merged; finish's, the review phase over, no question waiting on
// the person, no item the build's log claims resolved left live in the
// inbox, and the unit's records indexed (finish-checks.cjs); a directive's
// check passing (directives.cjs); and a topic's record kept as the doors keep
// it (record-kept.cjs), a commit made by hand since the topic was entered
// named as a warning — what the engine cannot see of that, a call made
// without a raise or a file written by hand where a door writes it, and what
// a hand commit changed, left to Claude's own `compliance` item. One of
// Claude's items the engine sees part of, and refuses its mark while it finds
// it wanting: decided's closing pass, done or skipped only once a pass has
// reported on the topic, or skipped or declined once two readers went out
// since the topic's last close and were lost and the person closes without
// one; done while the topic has opened nothing since the
// latest pass's mark — no question asked or moved to it, no answer replaced
// (agent-state.cjs, `closingPasses`) — or where it has and the person
// declined another, the mark recording `declined`, a decline refused while
// there is nothing to decline; and the close asks it again of the mark,
// so one gone stale since is marked again. What a call reads for them is read
// once (`reads`). Whether every engine item of a checklist holds is read
// beside the verbs too, as the build's stop asks it of a phase's start
// (`engineItemsHold`). An open engine item may name its way on: the phase
// review's, what stands in the way of it, its settlement among them
// (phase-settlement.cjs). Phase 1's close is refused beyond its items until
// the verify setup is recorded (12.3.3). The first phase start's close of a
// build decides whether the unit has a branch of its own and makes it, once
// nothing refuses the close and before it records itself, recording it as
// `build.branch` beside its close and answering it as `branch`; each later
// one brings the default branch into that branch, readied first where this
// clone lacks it (unit-branch.cjs, 6.4.13, 7.2.36) — a refusal of either
// writing nothing, a conflict's leaving the merge begun in a worktree it
// names. A phase's close commits, beside the manifest, every record its
// folder holds — the reports its items read, its consolidation report, its
// settlement (round-report.cjs, `phaseRecords`) — so a second clone reads the
// phase as this one did.
// An item applies only where the unit has its step: the sweep between topics
// where it has more than one live topic; the review passed where it has a
// review phase; the records indexed where the checkout's knowledge base is
// set up. No phase starts before ready to build's yes begins the build
// (11.8.3), so a phase's start has no checklist until then.
//
// A mark counts only once made after the record's last close, so a point
// closed again — a decided topic a message set back in progress (10.2.7,
// mail.cjs) — is worked afresh. The decided gate stands on a close nothing
// new has come to since (`decidedClose`): a message delivered to the topic,
// a feature's discussion entered again, or a question opened on it — asked
// there, or moved to it — after the close voids it, as the yes taking it
// does, so the topic is worked afresh and closed again before its gate shows
// again, every engine item holding still. A decision changed since voids
// nothing. A topic is refused its close while an experiment of its own is
// still out, and while a question standing on it, open or closed there, has
// an experiment's result not yet taken in (experiment-question.cjs,
// `resultsWaiting`). Ready to build stands on the landed spec alone
// (spec-landed.cjs): its close is refused while `spec.md` holds changes that
// have not landed, and keeps `spec_hash` and `cut_hash`, what the landed spec
// and the cut held as it closed; its gate stands on a close neither has
// changed since (`readyClose`): a land or a cut after it voids it (E12), and
// so does any engine item failing now, so the checklist is worked afresh and
// closed again before the gate shows again. A skip shows on the screen
// of the authority gate that closes its work (6.4.5): decided's and ready
// to build's each their own; finish draws none, a phase's start's and
// finish's own kept with their reasons on the manifest alone. An engine item is never marked or
// skipped, so a directive's check must pass (6.4.5); the directive's close
// records the directive in the migrations record, the one way it is
// recorded.
//
// `show` reads and takes no lock. `done`, `skip` and `close` write under the
// writer lock (engine.cjs) and commit the manifest they wrote alone, pushed;
// `close` refuses while any item is open (6.4.4).
// ---------------------------------------------------------------------------

const { loadWorkUnitManifest, saveWorkUnitManifest, withWorkUnitLock, readProjectManifest, writeProjectManifestAtomic, withProjectLock } = require('../kernel/manifest.cjs');
const { workUnitNameRefusal, EXPERIMENT_TERMINAL_STATUSES, isParentExperimentId } = require('../kernel/manifest-schema.cjs');
const { stateRoot } = require('../kernel/state-root.cjs');
const { hasTopic, manifestOf, liveness, liveTopics } = require('./ledger-units.cjs');
const { ID_FACTS, foldLedger, heldFacts, mapOf } = require('./ledger-fold.cjs');
const { SPEC_FILE, readSpec, specSections, specStatements } = require('./spec-sections.cjs');
const { topicsSettled } = require('./spec-standing.cjs');
const { inventedLines } = require('./spec-trace.cjs');
const { readLandedSpec } = require('./spec-landed.cjs');
const { sweepTaken, candidatesWaiting } = require('./sweep.cjs');
const { reviewSettled, cutRequests } = require('./spec-passes.cjs');
const { mailboxDepth, buildBegun, phaseKey, phaseBuilt, cutPhases, cutLength } = require('./derivations.cjs');
const checks = require('./phase-checks.cjs');
const finishChecks = require('./finish-checks.cjs');
const { phaseRecords } = require('./round-report.cjs');
const { cutHolds } = require('./cut.cjs');
const { canonicalAssets } = require('./ledger-read.cjs');
const { logLinks } = require('./log-links.cjs');
const { directiveOf, checkDirective, recordDirective } = require('./directives.cjs');
const { confirmedAt } = require('./environment.cjs');
const { closingPasses } = require('./agent-state.cjs');
const { recordFaults } = require('./record-kept.cjs');
const { resultsWaiting } = require('./experiment-question.cjs');
const { commitStateTail, noteCommitOutcome, PROJECT_MANIFEST_SPEC } = require('./commit.cjs');
const { messageOf } = require('../kernel/call.cjs');
const { fingerprint } = require('../kernel/fingerprint.cjs');
const unitBranch = require('./unit-branch.cjs');

/** @typedef {import('./phase-checks.cjs').Reading} PhaseReading */
/** @typedef {{state: 'done'|'skipped', reason?: string, declined?: true, at: string}} Mark */
/** @typedef {{items: Record<string, Mark>, closed?: string, ledger_at?: number, voided?: string, taken?: string, spec_hash?: string, cut_hash?: string}} Checklist */

/**
 * A checklist named: its point; where its record sits under the manifest's
 * `checklists`; the work it closes; that work's manifest as read, the
 * unit's or, for a directive, the project's; and what the call has read for
 * its checks, kept for its others (phase-checks.cjs).
 * @typedef {{
 *   point: string, path: string[], cwd: string,
 *   unit: string|null, topic: string|null, phase: number|null,
 *   manifest: Record<string, any>, warnings: string[], reads: Map<string, any>,
 * }} Named
 */

/** A mark of Claude's as given, or as kept and asked again at the close (`kept`): done or skipped, and whether the person declined a further pass. @typedef {{state: Mark['state'], declined: boolean, kept?: boolean}} Marking */

/**
 * An item of a point: its key and text; how the engine checks it, where it
 * does, the way on it names while open, where it names one, and whether it
 * is asked at the close alone, a close made never taken back by it; where it
 * applies, where not everywhere; and of Claude's, why the engine refuses a
 * mark of it, where it sees part of it, and whether a mark may say the
 * person declined a further pass.
 * @typedef {{
 *   key: string, text: string, check?: (named: Named) => boolean, way?: (named: Named) => string, atClose?: true, applies?: (named: Named) => boolean,
 *   refuses?: (named: Named, marking: Marking) => string|null, declinable?: true,
 * }} Item
 */

/** @typedef {{checklist: string, item: string, text: string, reason: string, at: string}} Skip */

/** Where a checklist sits, named by what follows its point. @typedef {Omit<Named, 'point'|'cwd'|'warnings'|'reads'>} Place */

/**
 * A point: what names its checklist after the point, and where that places
 * it; its items; the skips its gate shows, given its own; what its close
 * keeps beside the time, where it keeps more; why its close is refused
 * beyond its items, where it can be; what its close does outside the state
 * before it records itself, once nothing refuses it, where it does more,
 * answering what the close then records on the manifest beside its record
 * and answers (`prepares`, `records`); what its close commits beside the
 * manifest, where it commits more; and what its close does beyond
 * recording itself, where it does more.
 * @typedef {{
 *   takes: string[],
 *   place: (cwd: string, args: string[]) => Place,
 *   items: Item[],
 *   shows: (named: Named, own: Skip[]) => Skip[],
 *   seals?: (named: Named) => Record<string, unknown>,
 *   refuses?: (named: Named) => string|null,
 *   prepares?: (named: Named) => Record<string, unknown>,
 *   records?: (manifest: Record<string, any>, prepared: Record<string, unknown>) => void,
 *   commits?: (named: Named) => string[],
 *   closes?: (named: Named) => void,
 * }} Point
 */

/** A checklist's record on a manifest, where it has one. @param {Record<string, any>} manifest @param {string[]} path @returns {Checklist|undefined} */
const recordAt = (manifest, path) => path.reduce((node, key) => node?.[key], manifest.checklists);

/** No question of the person's open on the topic's map (5.8.5, 9.5.3). @param {Named} named */
function questionsClosed({ cwd, unit, topic, warnings }) {
  const root = stateRoot(cwd);
  const folded = { facts: foldLedger(root, ID_FACTS, warnings), live: liveness(root) };
  return mapOf(folded, /** @type {string} */ (unit), /** @type {string} */ (topic)).every((row) => row.stands !== 'open');
}

/**
 * The ledger's last line, and whether a line past `after` opened a question
 * on the topic: one asked there, or moved to it — from the ledger the call
 * holds folded once, where it holds one (ledger-fold.cjs), else a scan of
 * its own.
 * @param {string} root @param {string} unit @param {string} topic @param {number} after @param {string[]} warnings
 * @returns {{last: number, opened: boolean}}
 */
function ledgerPast(root, unit, topic, after, warnings) {
  /** @param {{unit?: unknown, event?: unknown, topic?: unknown, to?: unknown}} line @param {number} number */
  const opens = (line, number) => number > after && line.unit === unit && ((line.event === 'asked' && line.topic === topic) || (line.event === 'moved' && line.to === topic));
  const held = heldFacts(root);
  if (held !== null) {
    return [...held.values()].reduce((state, facts) => ({ last: Math.max(state.last, facts.place.number), opened: state.opened || opens(facts, facts.place.number) }), { last: 0, opened: false });
  }
  return foldLedger(root, {
    start: () => /** @type {{last: number, opened: boolean}} */ ({ last: 0, opened: false }),
    step: (state, event, place) => {
      state.last = place.number;
      if (opens(event, place.number)) state.opened = true;
    },
  }, warnings);
}

/**
 * Why a topic cannot close yet: an experiment of its own still out —
 * conceived, designed, approved or running — its report owed, so something
 * of the person's is open (11.2.1), naming the abandon that frees one no
 * one will run; or null where none is.
 * @param {Named} named
 */
function experimentsOut({ unit, manifest, topic }) {
  const records = manifest.phases?.experiment?.items?.[/** @type {string} */ (topic)]?.experiments ?? {};
  const out = Object.entries(records).filter(([id, record]) => isParentExperimentId(id) && !EXPERIMENT_TERMINAL_STATUSES.includes(record.status)).map(([id]) => id);
  if (out.length === 0) return null;
  const abandons = out.map((id) => `engine experiment abandon ${unit} ${topic} ${id} --reason "<one line>"`).join(', ');
  return `${topic}'s experiment ${out.join(', ')} is still out — the topic closes once each has concluded or been abandoned, and its report is read; one no one will run is abandoned: ${abandons}`;
}

/**
 * Why a topic cannot close yet: a question standing on it whose experiment
 * has reported and its result is not yet taken in, so the measured result
 * would be lost (experiment-question.cjs, `resultsWaiting`); or null where
 * none is.
 * @param {Named} named
 */
function resultsUntaken({ cwd, unit, manifest, topic, warnings }) {
  const waiting = resultsWaiting(cwd, /** @type {string} */ (unit), /** @type {string} */ (topic), manifest, warnings);
  if (waiting.length === 0) return null;
  return `${topic}'s experiment ${waiting.join(', ')} has reported, its result not yet taken in — the topic closes once each report is read and its result taken in, a measured finding citing it`;
}

/**
 * Why a mark of the closing pass is refused: no pass has reported on the
 * topic, the first being owed whatever the mark (`firstOwed`); or, done,
 * the topic opened something since the latest pass was dispatched — a
 * question asked or moved to it, an answer replaced — and the person has
 * not declined another; or, given, it opened nothing, so there is no
 * further pass to decline. A decline kept holds once the topic opens
 * nothing: a pass run after it found nothing to open.
 * @param {Named} named @param {Marking} marking
 */
function passRefusal({ cwd, unit, topic, manifest }, { state, declined, kept = false }) {
  const since = recordAt(manifest, ['decided', /** @type {string} */ (topic)])?.closed ?? null;
  const { run, lost, opened } = closingPasses(cwd, /** @type {string} */ (unit), /** @type {string} */ (topic), since);
  if (run === 0) return firstOwed(/** @type {string} */ (topic), lost, state === 'skipped' || declined);
  const moved = /** @type {number} */ (opened) > 0;
  if (state === 'skipped' || moved === declined || (declined && kept)) return null;
  return declined
    ? `${topic} has opened nothing since its latest closing pass was dispatched — no question asked or moved to it, no answer replaced — so there is no further pass to decline — mark it done without --declined`
    : `${topic} has opened a question or replaced an answer since its latest closing pass was dispatched — offer the person another: mark it once a pass opens nothing, or with --declined where they decline one`;
}

/**
 * Why a closing pass mark is refused while none has reported, or null,
 * counting the readers `lost` since the topic's last close: none lost, the
 * first is owed; one lost, it is dispatched once more; two or more, the
 * person may close without one, a mark closing without one, `without`,
 * holding.
 * @param {string} topic @param {number} lost @param {boolean} without
 * @returns {string|null}
 */
function firstOwed(topic, lost, without) {
  if (lost === 0) return `no closing pass has reported on ${topic}, and the first is owed — dispatch the closing-pass reader, and mark it once its report is read`;
  if (lost === 1) return `no closing pass has reported on ${topic}: its reader was lost — dispatch it once more, and mark it once its report is read`;
  if (without) return null;
  return `no closing pass has reported on ${topic}: ${lost} of its readers were lost — the person may close without one: skip it, or mark it --declined; or dispatch it once more, and mark it once its report is read`;
}

/**
 * What stands between the topic's record and its being kept as the doors
 * keep it, as record-kept.cjs finds it, read once a call.
 * @param {Named} named
 * @returns {string[]}
 */
function recordFaultsOf({ cwd, unit, topic, manifest, warnings, reads }) {
  const key = `record-kept ${unit} ${topic}`;
  const closed = recordAt(manifest, ['decided', /** @type {string} */ (topic)])?.closed;
  if (!reads.has(key)) reads.set(key, recordFaults(cwd, /** @type {string} */ (unit), /** @type {string} */ (topic), closed, warnings));
  return reads.get(key);
}

/** No message waiting in the topic's mail (10.2.7). @param {Named} named */
function mailboxEmpty({ cwd, unit, topic }) {
  return mailboxDepth(stateRoot(cwd), /** @type {string} */ (unit), /** @type {string} */ (topic)) === 0;
}

/** The unit's topics settled, as its spec's entry reads them (11.2.1). @param {Named} named */
const settled = ({ manifest }) => topicsSettled(manifest);

/**
 * The sweep between topics run: its report taken, one sweep for the spec
 * (8.10.3), and none of its candidates waiting on approve the map (8.10.9).
 * @param {Named} named
 */
const sweepRun = ({ cwd, unit, manifest }) => sweepTaken(cwd, /** @type {string} */ (unit)) && candidatesWaiting(cwd, manifest).length === 0;

/**
 * Each phase of the cut names a scenario and a section, what it relies on
 * maybe nothing (11.5.4); the cut holds against the spec as it stands, as
 * `cut` checks it (11.5.9); and no decision made at the spec since the
 * cut's brief waits for it (spec-passes.cjs).
 * @param {Named} named
 */
function phasesComplete({ cwd, unit, manifest, warnings }) {
  const phases = cutPhases(manifest);
  const at = /** @type {string} */ (unit);
  return phases.length > 0 && phases.every(({ scenarios, sections }) => scenarios.length > 0 && sections.length > 0) && cutHolds(cwd, at, phases)
    && cutRequests(cwd, at, warnings).length === 0;
}

/** Every part of the spec drawn on by a phase of the cut, directly or through its area; an area with no parts, whole. @param {Named} named */
function sectionsDrawn({ cwd, unit, manifest }) {
  const phases = cutPhases(manifest);
  if (phases.length === 0) return false;
  const drawn = new Set(phases.flatMap(({ sections }) => sections));
  const addresses = [...specSections(readSpec(cwd, /** @type {string} */ (unit))).keys()];
  return addresses
    .filter((address) => !addresses.some((part) => part.startsWith(`${address}.`)))
    .every((address) => drawn.has(address) || drawn.has(address.split('.')[0]));
}

/**
 * Every statement and screen of the unit's spec traced to the ledger
 * (11.4.1); a spec the grammar cannot read, or none, fails it (11.4.5).
 * @param {Named} named
 */
function statementsTraced({ cwd, unit, warnings }) {
  let lines;
  try {
    lines = specStatements(readSpec(cwd, /** @type {string} */ (unit)));
  } catch {
    return false;
  }
  return inventedLines(cwd, /** @type {string} */ (unit), lines, warnings).length === 0;
}

/** The review's last pass changed nothing (11.7.6): as spec-passes.cjs settles it. @param {Named} named */
const reviewed = ({ cwd, unit, warnings }) => reviewSettled(cwd, /** @type {string} */ (unit), warnings);

/** Every file or folder the unit's current entries link as canonical linked from its spec, a folder by a link to it or to what it holds (11.6.3). @param {Named} named */
function assetsLinked({ cwd, unit, warnings }) {
  const root = stateRoot(cwd);
  const links = logLinks(root, [`${unit}/${SPEC_FILE}`]);
  return canonicalAssets(root, /** @type {string} */ (unit), warnings).every((asset) => links.some((link) => link === asset || link.startsWith(`${asset}/`)));
}

/** The project's environment setup asked, the person's yes recording it (22.5.3). @param {Named} named */
const environmentRecorded = ({ cwd }) => confirmedAt(cwd) !== null;

/** What `landed`, the unit's landed spec, and its cut hold, as ready to build's close keeps them. @param {string} landed @param {Record<string, any>} manifest */
const sealOf = (landed, manifest) => ({ spec_hash: fingerprint(landed), cut_hash: fingerprint(JSON.stringify(manifest.cut ?? null)) });

/** What the unit's landed spec and its cut hold now, as ready to build's close keeps them, refused while the spec on disk is not the landed one. @param {string} cwd @param {string} unit @param {Record<string, any>} manifest */
const specAndCut = (cwd, unit, manifest) => sealOf(readLandedSpec(cwd, unit), manifest);

/**
 * A check of the phase a checklist closes, as phase-checks.cjs makes it,
 * reading the unit as the call has read it.
 * @template T @param {(at: PhaseReading, phase: number) => T} check @returns {(named: Named) => T}
 */
const ofPhase = (check) => (named) => check(/** @type {PhaseReading} */ (named), /** @type {number} */ (named.phase));

/** A check of the unit a checklist closes, reading it as the call has read it. @template T @param {(at: PhaseReading) => T} check @returns {(named: Named) => T} */
const ofUnit = (check) => (named) => check(/** @type {PhaseReading} */ (named));

/** What stands between the phase and its review passed, each fault saying its way on. @param {Named} named */
const reviewFaults = (named) => checks.phaseReviewFaults(/** @type {PhaseReading} */ (named), /** @type {number} */ (named.phase));

/** The directive's check passes. @param {Named} named */
const directivePasses = ({ cwd, path }) => checkDirective(cwd, path[1]).passed;

/** The unit has more than one live topic. @param {Named} named */
const moreThanOneTopic = ({ unit, manifest }) => liveTopics(/** @type {string} */ (unit), manifest).length > 1;

/** A work unit's manifest, refused where the project has no such unit. @param {string} cwd @param {string} unit */
function unitManifest(cwd, unit) {
  const manifest = workUnitNameRefusal(unit) === null ? manifestOf(stateRoot(cwd), unit) : null;
  if (manifest === null) throw new Error(`there is no work unit "${unit}"`);
  return manifest;
}

/**
 * A unit's checklist, placed by `where` from the unit's manifest and what
 * follows the unit's name.
 * @param {(manifest: Record<string, any>, given: string, unit: string) => {path: string[], topic?: string, phase?: number}} where
 * @returns {Point['place']}
 */
const onUnit = (where) => (cwd, [unit, given]) => {
  const manifest = unitManifest(cwd, unit);
  return { unit, topic: null, phase: null, manifest, ...where(manifest, given, unit) };
};

/** A phase's start or close, refused where the cut has no phase of that number. @param {'start'|'close'} end */
const onPhase = (end) => onUnit((manifest, given, unit) => {
  const phases = cutLength(manifest);
  if (phases === 0) throw new Error(`${unit} has no cut — its phases come from engine cut`);
  if (!/^[1-9][0-9]*$/.test(given) || Number(given) > phases) throw new Error(`${unit}'s cut has no phase ${given} — its phases are 1 to ${phases}`);
  const phase = Number(given);
  if (phaseBuilt(manifest, phase)) throw new Error(`${unit}'s phase ${phase} was built before the migration cut it, so it has no checklist to ${end} it`);
  if (end === 'start' && !buildBegun(manifest)) throw new Error(`${unit}'s build has not begun, so no phase starts — ready to build's yes begins it: render ready-to-build ${unit}`);
  return { path: [phaseKey(phase, end)], phase };
});

/** The skips a gate shows of its own checklist alone. @type {Point['shows']} */
const ownSkips = (_, own) => own;

/** A gate that shows no skips. @type {Point['shows']} */
const noSkips = () => [];

/** @type {Readonly<Record<string, Point>>} */
const POINTS = Object.freeze({
  decided: {
    takes: ['<work-unit>', '<topic>'],
    place: onUnit((manifest, topic, unit) => {
      if (!hasTopic(manifest, topic)) throw new Error(`${unit} has no topic "${topic}"`);
      return { path: ['decided', topic], topic };
    }),
    items: [
      { key: 'questions-closed', text: 'every question of the person\'s closed', check: questionsClosed },
      {
        key: 'closing-pass', text: 'the closing pass run, and its last re-read changing nothing or another declined', refuses: passRefusal, declinable: true,
      },
      { key: 'decisions-entered', text: 'the record read against the conversation and the log, both ways' },
      { key: 'conflicts-read', text: 'the read for conflicting answers run within the topic' },
      { key: 'findings-rerun', text: 'each measured finding the topic\'s decisions rest on re-run' },
      { key: 'mailbox-empty', text: 'the topic\'s mailbox empty: every message taken in and answered', check: mailboxEmpty },
      {
        key: 'record-kept',
        text: 'the record kept as the doors keep it: no file outside the layout, nothing of the topic\'s left uncommitted, every file its log links linked from an entry',
        check: (named) => recordFaultsOf(named).length === 0,
        way: (named) => recordFaultsOf(named).join('; '),
        atClose: true,
      },
      { key: 'compliance', text: 'what the engine cannot see kept as the doors keep it: every call of the topic\'s raised, nothing written or committed by hand where a door does it' },
      { key: 'product-lines-shown', text: 'the product-record lines and any candidates written for the screen that shows the close' },
    ],
    shows: ownSkips,
    refuses: (named) => experimentsOut(named) ?? resultsUntaken(named),
    seals: ({ cwd, unit, topic, warnings }) => ({ ledger_at: ledgerPast(stateRoot(cwd), /** @type {string} */ (unit), /** @type {string} */ (topic), Infinity, warnings).last }),
  },
  'ready-to-build': {
    takes: ['<work-unit>'],
    place: onUnit(() => ({ path: ['ready-to-build'] })),
    items: [
      { key: 'topics-settled', text: 'every topic decided, cancelled or postponed, a feature\'s one topic being decided by this same screen', check: settled },
      { key: 'sweep-run', text: 'the sweep between topics run, where the unit has more than one topic', check: sweepRun, applies: moreThanOneTopic },
      { key: 'replacements-checked', text: 'the spec has checked each replacement against what it replaced' },
      { key: 'statements-traced', text: 'every statement traced', check: statementsTraced },
      { key: 'review-settled', text: 'the review\'s last pass changed nothing', check: reviewed },
      { key: 'phases-complete', text: 'each phase in the cut has its scenarios, sections and relies-on', check: phasesComplete },
      { key: 'invariants-checked', text: 'every invariant names a check or says none can' },
      { key: 'sections-drawn', text: 'every section of the spec drawn on by at least one phase in the cut', check: sectionsDrawn },
      { key: 'assets-linked', text: 'canonical assets linked from spec.md — one gone or no longer needed set to reference: asset status <work-unit> <path> reference', check: assetsLinked },
      {
        key: 'environment-recorded',
        text: 'the environment setup recorded — asked once for the project, at its first ready to build',
        check: environmentRecorded,
        way: () => 'the project\'s environment setup has never been asked: draw it, render environment-setup, its yes recording it',
      },
    ],
    shows: ownSkips,
    seals: ({ cwd, unit, manifest }) => specAndCut(cwd, /** @type {string} */ (unit), manifest),
  },
  'phase-start': {
    takes: ['<work-unit>', '<N>'],
    place: onPhase('start'),
    items: [
      {
        key: 'tasks-written', text: 'tasks written with their links', check: ofPhase(checks.tasksWritten), way: ofPhase(checks.tasksWrittenWay),
      },
      { key: 'design-settled', text: 'shared design settled' },
      { key: 'relies-on-done', text: 'what the phase relies on is done: closed, and its stack merged', check: ofPhase(checks.reliedOnDone) },
    ],
    shows: noSkips,
    prepares: ({ cwd, unit, manifest, phase }) => {
      const branch = unitBranch.atPhaseStart(cwd, /** @type {string} */ (unit), manifest, /** @type {number} */ (phase));
      return branch === null ? {} : { branch };
    },
    records: (manifest, { branch }) => {
      if (typeof branch === 'string') manifest.build = { ...manifest.build, branch };
    },
  },
  'phase-close': {
    takes: ['<work-unit>', '<N>'],
    place: onPhase('close'),
    items: [
      { key: 'tasks-passed', text: 'every task passed each of its reviewers, or was a one-line task built', check: ofPhase(checks.tasksPassed) },
      {
        key: 'phase-review-passed', text: 'the phase review passed and its fixes landed', check: (named) => reviewFaults(named).length === 0, way: (named) => reviewFaults(named).join('; '),
      },
      {
        key: 'scenarios-reported', text: 'each scenario proven or reported not proven', check: ofPhase(checks.scenariosReported), way: ofPhase(checks.scenariosWay),
      },
      { key: 'notes-consolidated', text: 'the notes for later read by the consolidation agent, then made into tasks or dropped with a reason', check: ofPhase(checks.notesConsolidated) },
      { key: 'stack-merged', text: 'the stack merged, or waiting at its gate in step', check: ofPhase(checks.stackMerged) },
    ],
    shows: noSkips,
    refuses: (named) => checks.closeRefusal(/** @type {PhaseReading} */ (named), /** @type {number} */ (named.phase)),
    commits: ({ cwd, unit, phase }) => phaseRecords(cwd, /** @type {string} */ (unit), /** @type {number} */ (phase)),
  },
  finish: {
    takes: ['<work-unit>'],
    place: onUnit(() => ({ path: ['finish'] })),
    items: [
      {
        key: 'review-passed',
        text: 'the review phase passed and its report is written, where the unit has a review phase (a quick-fix\'s only when the person asks)',
        check: ofUnit(finishChecks.reviewPassed),
        way: ofUnit(finishChecks.reviewWay),
        applies: ofUnit(finishChecks.hasReviewPhase),
      },
      {
        key: 'questions-answered', text: 'no question waiting on the person', check: ofUnit(finishChecks.questionsAnswered), way: ofUnit(finishChecks.questionsWay),
      },
      {
        key: 'notes-answered',
        text: 'every note for later filed or dropped, where a quick-fix\'s close answers them',
        check: ofUnit(finishChecks.notesAnswered),
        way: ofUnit(finishChecks.notesWay),
        applies: ofUnit(finishChecks.answersNotes),
      },
      {
        key: 'inbox-closed', text: 'resolved inbox items closed', check: ofUnit(finishChecks.inboxClosed), way: ofUnit(finishChecks.inboxWay),
      },
      { key: 'build-log-closed', text: 'the build log closed' },
      {
        key: 'records-indexed', text: 'the records indexed', check: ofUnit(finishChecks.recordsIndexed), way: ofUnit(finishChecks.recordsWay), applies: ofUnit(finishChecks.knowledgeSetUp),
      },
    ],
    shows: noSkips,
  },
  directive: {
    takes: ['<id>'],
    place: (cwd, [id]) => {
      directiveOf(id);
      return { unit: null, topic: null, phase: null, path: ['directive', id], manifest: readProjectManifest(cwd) };
    },
    items: [{ key: 'check', text: 'its check', check: directivePasses }],
    shows: noSkips,
    closes: ({ cwd, path }) => recordDirective(cwd, directiveOf(path[1])),
  },
});

/** A checklist's name as its record's path reads. @param {Named} named */
const nameOf = ({ path }) => path.join('.');

/** The items of a named checklist that apply to its work. @param {Named} named */
const itemsOf = (named) => POINTS[named.point].items.filter((item) => item.applies === undefined || item.applies(named));

/**
 * Where each item of a named checklist stands: the engine's as it checks
 * them now, an open one with the way on it names, and Claude's by the marks
 * made since the last close.
 * @param {Named} named
 * @returns {Array<{key: string, text: string, by: 'engine'|'claude', state: 'done'|'skipped'|'open', reason?: string, declined?: true, at?: string, way?: string}>}
 */
function itemStates(named) {
  const record = recordAt(named.manifest, named.path);
  return itemsOf(named).map(({ key, text, check, way }) => {
    if (check !== undefined) {
      if (check(named)) return { key, text, by: 'engine', state: 'done' };
      return { key, text, by: 'engine', state: 'open', ...(way === undefined ? {} : { way: way(named) }) };
    }
    const mark = record?.items[key];
    if (mark === undefined || (record?.closed !== undefined && mark.at <= record.closed)) return { key, text, by: 'claude', state: 'open' };
    return { key, text, by: 'claude', ...mark };
  });
}

/** An item skipped, as a gate shows it. @param {string} checklist @param {{key: string, text: string}} item @param {{reason?: string, at?: string}} mark @returns {Skip} */
const skipOf = (checklist, { key, text }, { reason, at }) => ({ checklist, item: key, text, reason: /** @type {string} */ (reason), at: /** @type {string} */ (at) });

const CHECKLISTS = Object.entries(POINTS).map(([point, { takes }]) => [point, ...takes].join(' ')).join(' | ');

const CHECKLIST_USAGE = [
  'checklist show <checklist>',
  'checklist done <checklist> <item> [--declined]',
  'checklist skip <checklist> <item> --reason "<text>"',
  'checklist close <checklist>',
  `  <checklist>: ${CHECKLISTS}`,
].join('\n');

/** The flags of `checklist` that take no value. */
const CHECKLIST_BOOLEANS = ['declined'];

/** What each verb takes after its checklist: an item or none, its flags, joined, and those of `CHECKLIST_BOOLEANS` it may take. */
const VERBS = /** @type {Readonly<Record<string, {item: boolean, flags: string, booleans: string[]}>>} */ (Object.freeze({
  show: { item: false, flags: '', booleans: [] },
  done: { item: true, flags: '', booleans: ['declined'] },
  skip: { item: true, flags: 'reason', booleans: [] },
  close: { item: false, flags: '', booleans: [] },
}));

/** @returns {never} */
function usage() {
  const lines = CHECKLIST_USAGE.split('\n').map((line) => line.trim());
  throw new Error(`Usage: ${lines.map((line) => (line.startsWith('checklist ') ? `engine ${line}` : line)).join(' | ')}`);
}

/**
 * Whether every item the engine checks of the checklist `args` name after
 * its point holds, so only Claude's own items stand before its close —
 * refused as `checklist show` refuses it; its checks read first what the
 * call has read already, `reads`, where given.
 * @param {string} cwd @param {string} point @param {string[]} args @param {Map<string, any>} [reads]
 */
function engineItemsHold(cwd, point, args, reads = new Map()) {
  return itemStates(named(cwd, point, args, reads)).every(({ by, state }) => by !== 'engine' || state === 'done');
}

/**
 * The checklist `args` name after its point, its work's manifest read.
 * Refuses a point it does not know, a unit, topic or phase the project
 * lacks, and a directive the migrations lack. Its checks keep what they
 * read in `reads`.
 * @param {string} cwd @param {string} point @param {string[]} args @param {Map<string, any>} [reads]
 * @returns {Named}
 */
function named(cwd, point, args, reads = new Map()) {
  if (!Object.hasOwn(POINTS, point) || args.length !== POINTS[point].takes.length) usage();
  return { point, cwd, warnings: [], reads, ...POINTS[point].place(cwd, args) };
}

/**
 * The commit that takes what a checklist's change wrote, where its own
 * failed: the project's files only the engine writes, or the unit's; the
 * unit's whole scope where records Claude writes ride beside the manifest.
 * @param {string|null} unit @param {string[]} beside
 */
function retryOf(unit, beside) {
  if (unit === null) return '--state';
  return beside.length > 0 ? unit : `${unit} --state`;
}

/**
 * Change a named checklist's record, its work's manifest read again and
 * saved under that manifest's lock — the change seeing the checklist as
 * read there, and throwing to write nothing — then commit the manifest,
 * with the files given beside it. Answers the commit's outcome on `result`.
 * @param {Named} checklist @param {string} done what the commit message says was done
 * @param {(record: Checklist, fresh: Named) => void} change
 * @param {Record<string, unknown>} result @param {string[]} [beside] state-relative
 */
function changeRecord(checklist, done, change, result, beside = []) {
  const { cwd, unit, path } = checklist;
  const write = (/** @type {Record<string, any>} */ manifest) => {
    const parent = path.slice(0, -1).reduce((node, key) => (node[key] ??= {}), manifest.checklists ??= {});
    change(parent[path[path.length - 1]] ??= { items: {} }, { ...checklist, manifest });
    return manifest;
  };
  if (unit === null) {
    withProjectLock(cwd, () => writeProjectManifestAtomic(cwd, write(readProjectManifest(cwd))));
  } else {
    withWorkUnitLock(cwd, unit, () => saveWorkUnitManifest(cwd, unit, write(loadWorkUnitManifest(cwd, unit))));
  }
  const { warnings } = checklist;
  const scope = unit === null ? 'checklist' : `checklist(${unit})`;
  const outcome = commitStateTail(cwd, [unit === null ? PROJECT_MANIFEST_SPEC : `${unit}/manifest.json`, ...beside], `${scope}: ${nameOf(checklist)} ${done}`, warnings);
  result.committed = outcome.committed;
  if (warnings.length > 0) result.warnings = warnings;
  noteCommitOutcome(result, outcome, retryOf(unit, beside));
  return result;
}

/** The checklist's own fields of an answer: its unit, where it has one, and its name. @param {Named} checklist */
const answering = (checklist) => ({ ...(checklist.unit === null ? {} : { unit: checklist.unit }), checklist: nameOf(checklist) });

/**
 * `checklist show`: each item done, skipped or open, and who checks it; the
 * checklist's close, null where it was never closed; and the skips its gate
 * shows.
 * @param {Named} checklist
 */
function show(checklist) {
  const items = itemStates(checklist);
  const own = items.filter((item) => item.state === 'skipped').map((item) => skipOf(nameOf(checklist), item, item));
  const answer = {
    ...answering(checklist),
    closed: recordAt(checklist.manifest, checklist.path)?.closed ?? null,
    items,
    skips: POINTS[checklist.point].shows(checklist, own),
  };
  return checklist.warnings.length > 0 ? { ...answer, warnings: checklist.warnings } : answer;
}

/**
 * Claude's mark of an item: done, saying where it may that the person
 * declined a further pass, or skipped with its reason. Refuses an item the
 * checklist lacks, one the engine checks, a decline on one that takes none,
 * and a mark the engine refuses for what it sees of the item.
 * @param {Named} checklist @param {string} key @param {Mark['state']} state @param {{reason?: string, declined?: boolean}} [given]
 */
function mark(checklist, key, state, { reason, declined = false } = {}) {
  const items = itemsOf(checklist);
  const item = items.find((candidate) => candidate.key === key);
  if (item === undefined) throw new Error(`${nameOf(checklist)} has no item "${key}" — its items are ${items.map((each) => each.key).join(', ')}`);
  if (item.check !== undefined) throw new Error(`${key} is the engine's to check, never marked — it reads done once it holds`);
  if (declined && item.declinable !== true) throw new Error(`${key} takes no --declined — only a pass the person may decline does`);
  const refused = item.refuses?.(checklist, { state, declined }) ?? null;
  if (refused !== null) throw new Error(`${key} is not ${state}: ${refused}`);
  const at = new Date().toISOString();
  /** @type {Mark} */
  const made = state === 'done' ? { state, ...(declined ? { declined: true } : {}), at } : { state, reason: /** @type {string} */ (reason), at };
  return changeRecord(checklist, `${key} ${state}`, (record) => { record.items[key] = made; }, { ...answering(checklist), item: key, ...made });
}

/**
 * Refuse a checklist's close while any item is open (6.4.4), or a mark of
 * Claude's the engine sees part of no longer holds as made, naming why; then
 * as its point refuses it beyond them.
 * @param {Named} checklist
 */
function refuseClose(checklist) {
  const states = itemStates(checklist);
  const open = states.filter((item) => item.state === 'open').map((item) => item.key);
  if (open.length > 0) throw new Error(`${nameOf(checklist)} has items open: ${open.join(', ')}`);
  for (const item of itemsOf(checklist)) {
    const marked = states.find((each) => each.key === item.key);
    const stale = marked === undefined || marked.by !== 'claude' ? null : item.refuses?.(checklist, { state: /** @type {Mark['state']} */ (marked.state), declined: marked.declined === true, kept: true }) ?? null;
    if (stale !== null) throw new Error(`${nameOf(checklist)}'s ${item.key} no longer holds as marked: ${stale} — it is marked again once it does`);
  }
  const refused = POINTS[checklist.point].refuses?.(checklist) ?? null;
  if (refused !== null) throw new Error(refused);
}

/**
 * Record the checklist's close, refused where what its point keeps cannot be
 * read, then as `refuseClose` refuses it — first, where its point prepares
 * what it records, before that is done, so nothing is done outside the state
 * for a close refused — recording what was prepared beside it and
 * committing what its point's close commits beside the manifest; then do
 * what its point's close does beyond.
 * @param {Named} checklist
 */
function close(checklist) {
  const at = new Date().toISOString();
  const point = POINTS[checklist.point];
  if (point.prepares !== undefined) refuseClose(checklist);
  const prepared = point.prepares?.(checklist) ?? {};
  const answer = changeRecord(checklist, 'closed', (record, fresh) => {
    const sealed = point.seals?.(fresh);
    refuseClose(fresh);
    record.closed = at;
    Object.assign(record, sealed);
    point.records?.(fresh.manifest, prepared);
  }, { ...answering(checklist), closed: at, ...prepared }, point.commits?.(checklist));
  point.closes?.(checklist);
  return answer;
}

/**
 * `checklist <show|done|skip|close> <checklist> …`: the verb's answer.
 * Refuses arguments of another shape with the usage, and every refusal of
 * the checklist named or its item, opening `checklist {verb}: `.
 * @param {string} cwd @param {string|undefined} verb @param {string[]} positional @param {Record<string, string>} opts @param {Set<string>} [flags] those given of `CHECKLIST_BOOLEANS`
 * @returns {Record<string, unknown>}
 */
function runChecklistVerb(cwd, verb, positional, opts, flags = new Set()) {
  const takes = verb !== undefined && Object.hasOwn(VERBS, verb) ? VERBS[verb] : null;
  if (takes === null || Object.keys(opts).join() !== takes.flags || [...flags].some((flag) => !takes.booleans.includes(flag))) usage();
  const [point, ...args] = takes.item ? positional.slice(0, -1) : positional;
  const key = positional[positional.length - 1];
  try {
    const checklist = named(cwd, point, args);
    if (verb === 'show') return show(checklist);
    if (verb === 'close') return close(checklist);
    if (verb === 'done') return mark(checklist, key, 'done', { declined: flags.has('declined') });
    if ((opts.reason ?? '').trim() === '') throw new Error('a skip records its reason — --reason "<text>"');
    return mark(checklist, key, 'skipped', { reason: opts.reason });
  } catch (err) {
    const message = messageOf(err);
    throw new Error(message.startsWith('Usage: ') ? message : `checklist ${verb}: ${message}`);
  }
}

/**
 * The close the decided gate stands on (9.7.3, 10.2.7): the record's close,
 * and the skips it shows (6.4.5), each marked before it. Refused while the
 * checklist is open: closed never; its close taken by the gate's yes
 * already, the topic set back in progress since; a question opened on the
 * topic, or its discussion gone on otherwise, since the close — each worked
 * afresh and closed again; or an item the engine checks failing now, as mail
 * waiting fails the mailbox's.
 * @param {string} cwd @param {string} unit @param {string} topic
 * @returns {{closed: string, skips: Skip[], warnings: string[]}}
 */
function decidedClose(cwd, unit, topic) {
  const checklist = named(cwd, 'decided', [unit, topic]);
  const name = nameOf(checklist);
  const record = recordAt(checklist.manifest, checklist.path);
  const closedAt = record?.closed;
  if (record === undefined || closedAt === undefined) throw new Error(`${name} is open — its items are worked, then it is closed: checklist close decided ${unit} ${topic}`);
  if (record.taken !== undefined && record.taken >= closedAt) {
    throw new Error(`${name}'s close was taken by the decided gate's yes, and the topic was set back in progress since — its items are worked afresh and it is closed again`);
  }
  if (ledgerPast(stateRoot(cwd), unit, topic, /** @type {number} */ (record.ledger_at), checklist.warnings).opened) {
    throw new Error(`${name} was closed before a question opened on ${topic} — its items are worked afresh and it is closed again`);
  }
  if (record.voided !== undefined && record.voided >= closedAt) {
    const ways = checklist.manifest.work_type === 'feature'
      ? 'a message delivered to it, a question opened on it, or the discussion entered again'
      : 'a message delivered to it, or a question opened on it';
    throw new Error(`${name} was closed before ${topic}'s discussion went on — ${ways} — its items are worked afresh and it is closed again`);
  }
  return standingClose(checklist, record, closedAt);
}

/**
 * The close ready to build's gate stands on (E12): the record's close, the
 * skips it shows (6.4.5), each marked before it, and the landed spec it
 * seals. Refused while `spec.md` holds changes that have not landed, and
 * while the checklist is open: closed never; the landed spec or the cut
 * changed since the close — a land or a cut after it — each worked afresh
 * and closed again; or an item the engine checks failing now.
 * @param {string} cwd @param {string} unit
 * @returns {{closed: string, skips: Skip[], warnings: string[], landed: string}}
 */
function readyClose(cwd, unit) {
  const checklist = named(cwd, 'ready-to-build', [unit]);
  const name = nameOf(checklist);
  const record = recordAt(checklist.manifest, checklist.path);
  const landed = readLandedSpec(cwd, unit);
  const now = sealOf(landed, checklist.manifest);
  const closedAt = record?.closed;
  if (record === undefined || closedAt === undefined) throw new Error(`${name} is open — its items are worked, then it is closed: checklist close ready-to-build ${unit}`);
  if (record.spec_hash !== now.spec_hash) throw new Error(`${name} was closed before ${unit}'s spec changed — a land after the close voids it, so its items are worked afresh and it is closed again`);
  if (record.cut_hash !== now.cut_hash) throw new Error(`${name} was closed before ${unit}'s spec was cut again — a cut after the close voids it, so its items are worked afresh and it is closed again`);
  return { ...standingClose(checklist, record, closedAt), landed };
}

/**
 * The close finish's gate stands on (14.5.1): the record's close, its
 * skips kept on the manifest and drawn on no screen (6.4.5). Refused while
 * the checklist is open: closed never, or an item the engine checks failing
 * now.
 * @param {string} cwd @param {string} unit @param {Map<string, any>} [reads] what the call has read of the unit already
 * @returns {{closed: string, warnings: string[]}}
 */
function finishClose(cwd, unit, reads) {
  const checklist = named(cwd, 'finish', [unit], reads);
  const record = recordAt(checklist.manifest, checklist.path);
  const closedAt = record?.closed;
  if (record === undefined || closedAt === undefined) throw new Error(`finish is open — its items are worked, then it is closed: checklist close finish ${unit}`);
  const { closed, warnings } = standingClose(checklist, record, closedAt);
  return { closed, warnings };
}

/**
 * A close standing as its gate shows it: refused while an item the engine
 * checks fails now, but one asked at the close alone; else the close and the
 * skips marked before it.
 * @param {Named} checklist @param {Checklist} record @param {string} closedAt
 * @returns {{closed: string, skips: Skip[], warnings: string[]}}
 */
function standingClose(checklist, record, closedAt) {
  const name = nameOf(checklist);
  const items = itemsOf(checklist);
  const failing = items.filter((item) => item.check !== undefined && item.atClose !== true && !item.check(checklist)).map((item) => item.key);
  if (failing.length > 0) throw new Error(`${name} has items open since its close: ${failing.join(', ')} — they are worked, and it is closed again`);
  const skips = items.flatMap((item) => {
    const made = record.items[item.key];
    return made?.state === 'skipped' && made.at <= closedAt ? [skipOf(name, item, made)] : [];
  });
  return { closed: closedAt, skips, warnings: checklist.warnings };
}

/**
 * Record on the unit's manifest, as it is saved, that the decided gate's
 * yes took the topic's close.
 * @param {Record<string, any>} manifest @param {string} topic @param {string} at
 */
function takeDecidedClose(manifest, topic, at) {
  /** @type {Checklist} */ (recordAt(manifest, ['decided', topic])).taken = at;
}

module.exports = { CHECKLIST_USAGE, CHECKLIST_BOOLEANS, runChecklistVerb, engineItemsHold, decidedClose, readyClose, finishClose, takeDecidedClose };

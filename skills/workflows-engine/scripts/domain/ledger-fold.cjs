'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the ledger's folds (5.8.1, 5.8.2). What is read from the
// ledger is worked out from it in one streamed pass: the ledger checked and
// read a line at a time (ledger.cjs), never held whole (5.7.6, 5.7.8), each
// event folded in order into a state that answers what its reader asks.
//
// The fold keeps, of each id the ledger holds, what the reads decide by and
// never what they show: the event that wrote it; the kind of entry it is, a
// replacement taking the kind it stands for, or none for an event that is no
// entry; who made it, how a decision was given, and who moved whom; whether
// Claude leaned on its chain — it, or an entry down its chain, Claude's own
// call or carrying Claude's sealed answer (ledger-verdicts.cjs); the unit,
// topic and phase it was written in; the first entry of its chain; its
// links, an asset link's path and whether it gives a status or a lift among
// them; the task it was made for, in the build, and a parked question's
// number; every entry linking back to it — the replacements naming it, the
// merges that took it as a duplicate, the confirmations that it still holds,
// the person's keeps of it against Claude's proposed replacement, which
// change nothing current, the asset links giving a file a status or a lift
// beside it, the closes that took a park's task off it, and on the first
// entry of a question's chain, the answers to, the parts of (5.3.11), the
// merges of, the moves of and the lines stating where it stands of any
// wording, a state line's state among its own facts; and where its line
// sits, so a read shows an entry by reading that one line again.
// It keeps one thing a read shows that the entry's line never holds: what
// the late one-decision check last found of a decision that landed
// unchecked (16.19.8).
//
// Every fold, and every line a read shows, takes a line a carry lists
// (`rehomed`) as made in the unit and on the topic the carry is made at,
// each file it names where the move took it (ledger-rehomed.cjs). An
// absorbed feature's lines are the epic topic's, each at its own phase,
// live while it is (5.8.18, 18.3.5), and a unit made later under the
// feature's name holds none of them; a moved unit's are its new topic's at
// the new type's first phase (19.5.9), and a line carried twice is read
// where the latest carry took it. A unit gives up places holding one topic
// at most, so a move among the lines it carries went to the roadmap, never
// to a topic its `to` would name in the unit given up.
//
// Read against liveness, the state answers:
// - Whether an event is live: the unit and topic it was made on are
//   (ledger-units.cjs). A move, made on the topic it moved from, is live
//   while its unit is: it hands the question to the topic it moved to, and
//   setting aside the topic it came from never takes that back. A
//   question's wording is made on the topic the last live move its unit
//   made of the question to a topic took it to (5.3.3), or where none is,
//   the topic it was written on. A move to the roadmap hands it to no
//   topic: it stays where it stands, closed there as later (9.5.4) while
//   the last live move its unit made of it is that one.
// - A question's line (5.8.20): the live wordings of its chain, in the
//   ledger's order, read as one line. A wording set aside drops out of it;
//   one whose own predecessor is set aside reads as rewording the nearest
//   live wording before it; of two live rewordings of one wording, the
//   later replaces the earlier. The last is the question's wording, every
//   other live one an earlier wording of it, so a question is one entry
//   however its rewordings forked or were set aside. A wording set aside
//   reads as the nearest live wording it grew from, down its own chain.
// - Where an entry stands: in the unit and on the topic the earliest entry
//   of its chain made in a live place was made on — a question's, the
//   first wording of its line. Normally that is the first entry, however
//   and wherever a later entry of the chain was written; while the first
//   entry's place is set aside, the earliest live replacement stands where
//   it was made, so a current entry is always one a live record shows.
// - Where an entry is placed (5.8.19): where it stands, and where it was
//   made where that differs, so a later unit's replacement of an earlier
//   unit's decision shows in both. Every map, record and copy places an
//   entry by this one rule: its own where it stands, whole with its chain,
//   and another place's current answer where it was made. An answer shows
//   besides on the map of every question it answers; every place an entry
//   shows in is `showsIn`'s, which "since you last looked" reads.
// - Whether an entry is current, by one rule (5.8.17, 5.3.13): it is live,
//   no live entry replaces it — a question's wording read along its line,
//   so its last live wording alone is current — and no merge that holds
//   took it as a duplicate. A merge holds while it is live and the entry
//   it went into, followed down its chain, has a current form (5.5.4,
//   5.5.5). So a replacement or a merge whose topic or unit is set aside
//   counts for nothing while it is, and what it replaced or merged away
//   stands again; the ledger keeps every line. A write's link that must be
//   current and every read decide by this rule alone.
// - Which merges hold, worked out once for the whole ledger, so the answer
//   never turns on which entry is read first. From none holding, the latest
//   live merge that would still lead to a current entry once it held is
//   taken, again and again, until no other would; a merge that sets nothing
//   aside — it names no duplicate, or a live replacement sets its duplicate
//   aside already — then holds where it leads to a current entry. Merges
//   crossing each other, each duplicate the entry another went into, cannot
//   all hold: the later is taken first and holds, as a later replacement
//   wins — it was written while the earlier did not hold, and a reactivate
//   of the earlier never undoes it. Taking a merge never leaves one taken
//   before it leading nowhere.
// - The current form of an entry: the current entries its chain leads to,
//   down every live replacement, and through each merge that holds to the
//   entry the duplicate was merged into; and the live replacements met on
//   the way, which are what changed it, the latest last. A question's
//   wording's, along its line: the question's wording, and the live
//   wordings after the nearest live one it grew from — every live wording
//   where none is.
// - A question's current answer: every current entry naming any wording of
//   it, earlier or later, standing or set aside, so a replaced sibling never
//   touches the others, a rewording keeps its answers (5.3.13), and an
//   answer to a wording set aside answers the one that stands again
//   (5.8.17). What a question's merges resolve to answers it too, a merge
//   of any wording alike.
// - The chain (5.6.5): the entries a current one replaced, newest first,
//   down to the first that is not live, as though it were not there; a
//   question's, the earlier wordings of its line.
// - A topic's map (5.8.5): its questions, where each stands, and the
//   answers to each, its current answer and what its merges resolve to —
//   which the topic's record shows too. A question standing on it is
//   merged, answered, later — moved to the roadmap — or open, in that
//   order, so an answer closes it whatever moved it before. A map shows
//   where a question stands now: one moved in, the topic it came from
//   while that is live; one moved away, in its current wording, the topic
//   it stands on now — each only by a live move to a topic the map's unit
//   made, while the question is current and stands in that unit. Any other
//   question standing elsewhere that was made on the topic, or that an
//   answer placed on the topic answers, shows as standing elsewhere. A row
//   of a question standing off the topic shows the answers placed on the
//   topic that no question standing on it shows.
//   A current answer placed on the topic that no current question answers
//   — every wording of its question set aside, and no merge that holds
//   leading another question to it — is a row of its own, headed by itself,
//   as the record shows it, saying where it stands where that is another
//   place; so a map shows every current answer placed on its topic, and a
//   question that stands is never shown open while an answer to any of its
//   wordings is current.
//   Each row says where its question stands in the talk (9.5.6): an open
//   one, as the latest live line stating it on the topic it stands on since
//   the latest live move that brought it there says, exploring or
//   converging, else pending — a state stated on another topic, or before
//   it was moved away and back, counts for nothing there, so a question
//   moved in starts pending, and a rewording keeps its question's; a
//   decided one, answered, merged or an answer whose question is set aside,
//   decided; one gone on, none.
// - A record: the current entries standing in a unit or a topic, the moves
//   and merges made there while live, and the current entries standing
//   elsewhere that were made there, that its entries rely on, that its
//   merges that hold went into, or that answer its questions (5.8.4); of an
//   entry's confirmations and keeps, the live ones. Its moves are history,
//   each as it was made, so they can differ from what its map shows: the
//   question may stand elsewhere now, or not be current.
//   A unit's own level has a record of its own: the entries standing in the
//   unit on no topic. Every place's record is built in one pass, each id's
//   places worked out once.
// - The product record: the current entries marked product-wide (5.8.6).
// - What discovery found (9.3.12): the current entries standing at the
//   product's place (8.12.9), for a unit at the unit's own level, and for a
//   topic on the topic, their chain begun in discovery — none product-wide,
//   which the product record holds. Those at the product's place and a
//   unit's level belong to no topic, so no topic's record shows them; a
//   topic's reach its first opening here, which reads no record.
// - An entry's assets (9.10.5–9.10.7, 9.10.16): for each file linked from
//   it, the latest live link giving a status, and apart from it the latest
//   live lift, which no status after it undoes; a link made where it is set
//   aside counts for nothing, as a replacement made there does (5.8.17).
// - Whether the ledger names a topic: an event written on it, or a move to
//   it, live or not. The ledger keeps every line (5.3.4), so a topic it
//   names keeps its name for good.
//
// A call that writes nothing and asks many reads of the ledger — what waits
// on the person in each unit — takes them as one (`readOnce`): the ledger
// checked and folded once, the file held open, and every read of the same
// fold made under it, however deep, meeting that one; a caller's fold
// already read is held the same way (`holding`).
// ---------------------------------------------------------------------------

const { AsyncLocalStorage } = require('async_hooks');
const { withLedger } = require('./ledger.cjs');
const { rehomedPlaces, asRehomed } = require('./ledger-rehomed.cjs');
const { PRODUCT, entryKind, decidedBy, claudesCall, roadmapItemOf } = require('./ledger-events.cjs');

/** @typedef {import('./ledger.cjs').EntryPlace} EntryPlace */
/** @typedef {import('./ledger-events.cjs').EntryKind} EntryKind */

/**
 * A fold over the ledger: the state it starts from, and how each event, in
 * the ledger's order, moves it on, given where its line sits.
 * @template S @typedef {{start: () => S, step: (state: S, event: Record<string, unknown>, place: EntryPlace) => void}} Fold
 */

/**
 * What the ledger says of one id.
 * @typedef {{
 *   event: string,
 *   kind: EntryKind|null,
 *   by: string|null,
 *   given: string|null,
 *   who_moved_whom: string|null,
 *   leaned: boolean,
 *   unit: string,
 *   topic: string|null,
 *   phase: string,
 *   root: string,
 *   place: EntryPlace,
 *   answers: string|null,
 *   part_of: string|null,
 *   relies_on: readonly string[],
 *   replaces: string|null,
 *   product_wide: boolean|null,
 *   from_before: string|null,
 *   lean: string|null,
 *   question: string|null,
 *   to: string|null,
 *   into: string|null,
 *   duplicate: string|null,
 *   entry: string|null,
 *   after: string|null,
 *   cause: string|null,
 *   path: string|null,
 *   gives_status: boolean,
 *   lifts: boolean,
 *   task: string|null,
 *   number: number|null,
 *   state: string|null,
 *   replaced_by: readonly string[],
 *   merged_by: readonly string[],
 *   answered_by: readonly string[],
 *   merges: readonly string[],
 *   moves: readonly string[],
 *   parts: readonly string[],
 *   holds: readonly string[],
 *   kept: readonly string[],
 *   assets: readonly string[],
 *   unparked_by: readonly string[],
 *   stated: readonly string[],
 *   late_check: 'one'|'several'|null,
 * }} IdFacts
 */

/** A list of the ids linking back to an id. @typedef {'replaced_by'|'merged_by'|'answered_by'|'merges'|'moves'|'parts'|'holds'|'kept'|'assets'|'unparked_by'|'stated'} BackLinks */

/** Why an entry of a unit and topic is not live, null where it is (ledger-units.cjs). @typedef {(unit: string, topic: string|null) => string|null} Liveness */

/** The folded ledger read against liveness. @typedef {{facts: Map<string, IdFacts>, live: Liveness}} Folded */

/** Where an entry stands, or was made: a unit, and a topic or none at the unit's level. @typedef {{unit: string, topic: string|null}} Standing */

/**
 * Why an entry is not current: a live replacement naming it, a merge that
 * holds and took it as a duplicate, or why its topic or unit is not live.
 * @typedef {{replaced_by: string}|{merged_by: string}|{dead: string}} NotCurrent
 */

/** The section of a record each kind of entry is shown in. @type {Readonly<Record<EntryKind, 'questions'|'findings'|'decisions'>>} */
const SECTIONS = Object.freeze({ question: 'questions', finding: 'findings', decision: 'decisions' });

/** No ids: the one list every id's links start from, since most stay empty. @type {readonly string[]} */
const NONE = Object.freeze([]);

/** @param {unknown} value @returns {string|null} */
function idOrNull(value) {
  return typeof value === 'string' ? value : null;
}

/** @param {Map<string, IdFacts>} facts @param {unknown} id @returns {IdFacts} */
function named(facts, id) {
  return /** @type {IdFacts} */ (facts.get(/** @type {string} */ (id)));
}

/**
 * The first entry of the chain of the entry `id` names: a question's, the
 * question every wording of it is, standing or set aside.
 * @param {Map<string, IdFacts>} facts @param {unknown} id @returns {string}
 */
function chainRoot(facts, id) {
  return named(facts, id).root;
}

/**
 * `id` linked back from the id `to` names, appended to its list `back`; a
 * list still the shared empty one taking a list of its own.
 * @param {Map<string, IdFacts>} facts @param {unknown} to @param {BackLinks} back @param {string} id
 */
function linkBack(facts, to, back, id) {
  const linked = named(facts, to);
  if (linked[back] === NONE) linked[back] = [id];
  else /** @type {string[]} */ (linked[back]).push(id);
}

/**
 * The id from before of the point a question is, null for none: a
 * rewording's its own, or else the wording's it replaces, so every wording
 * of the point keeps it.
 * @param {Map<string, IdFacts>} facts @param {Record<string, unknown>} event @returns {string|null}
 */
function fromBeforeOf(facts, event) {
  const own = idOrNull(event.from_before);
  return own ?? (event.event === 'replaced' ? named(facts, event.replaces).from_before : null);
}

/**
 * Discovery's lean on the soft decision a question is, null for none: a
 * rewording's its own, or else the wording's it replaces, so every wording
 * of the point keeps it.
 * @param {Map<string, IdFacts>} facts @param {Record<string, unknown>} event @returns {string|null}
 */
function leanOf(facts, event) {
  if (typeof event.lean === 'string') return event.lean;
  return event.event === 'replaced' ? named(facts, event.replaces).lean : null;
}

/** The facts of every id, by id, in the ledger's order. @type {Fold<Map<string, IdFacts>>} */
const ID_FACTS = {
  start: () => new Map(),
  step: (facts, event, place) => {
    const id = /** @type {string} */ (event.id);
    const kind = entryKind(event);
    facts.set(id, {
      event: /** @type {string} */ (event.event),
      kind,
      by: typeof event.by === 'string' ? event.by : null,
      given: typeof event.given === 'string' ? event.given : null,
      who_moved_whom: typeof event.who_moved_whom === 'string' ? event.who_moved_whom : null,
      leaned: claudesCall({ by: event.by, given: event.given }) || typeof event.sealed === 'string' || (event.event === 'replaced' && named(facts, event.replaces).leaned),
      unit: /** @type {string} */ (event.unit),
      topic: idOrNull(event.topic),
      phase: /** @type {string} */ (event.phase),
      root: event.event === 'replaced' ? named(facts, event.replaces).root : id,
      place,
      answers: idOrNull(event.answers),
      part_of: idOrNull(event.part_of),
      relies_on: Array.isArray(event.relies_on) && event.relies_on.length > 0 ? event.relies_on : NONE,
      replaces: idOrNull(event.replaces),
      product_wide: typeof event.product_wide === 'boolean' ? event.product_wide : null,
      from_before: fromBeforeOf(facts, event),
      lean: leanOf(facts, event),
      question: idOrNull(event.question),
      to: idOrNull(event.to),
      into: event.event === 'merged' ? idOrNull(event.into) : null,
      duplicate: idOrNull(event.duplicate),
      entry: idOrNull(event.entry),
      after: idOrNull(event.after),
      cause: idOrNull(event.cause),
      path: event.event === 'asset' ? idOrNull(event.path) : null,
      gives_status: event.event === 'asset' && event.status !== null,
      lifts: event.event === 'asset' && event.into !== null,
      task: typeof event.task === 'string' ? event.task : null,
      number: event.event === 'parked' ? /** @type {number} */ (event.number) : null,
      state: event.event === 'stated' ? /** @type {string} */ (event.state) : null,
      replaced_by: NONE,
      merged_by: NONE,
      answered_by: NONE,
      merges: NONE,
      moves: NONE,
      parts: NONE,
      holds: NONE,
      kept: NONE,
      assets: NONE,
      unparked_by: NONE,
      stated: NONE,
      late_check: null,
    });
    if (kind === 'decision') linkBack(facts, chainRoot(facts, event.answers), 'answered_by', id);
    if (kind === 'question' && event.part_of !== null) linkBack(facts, chainRoot(facts, event.part_of), 'parts', id);
    if (event.event === 'replaced') linkBack(facts, event.replaces, 'replaced_by', id);
    if (event.event === 'still-holds') linkBack(facts, event.entry, 'holds', id);
    if (event.event === 'kept') linkBack(facts, event.entry, 'kept', id);
    if (event.event === 'asset') linkBack(facts, event.entry, 'assets', id);
    if (event.event === 'unparked') for (const park of /** @type {string[]} */ (event.parks)) linkBack(facts, park, 'unparked_by', id);
    if (event.event === 'moved') linkBack(facts, chainRoot(facts, event.question), 'moves', id);
    if (event.event === 'stated') linkBack(facts, chainRoot(facts, event.question), 'stated', id);
    if (event.event === 'merged') {
      linkBack(facts, chainRoot(facts, event.question), 'merges', id);
      if (event.duplicate !== null) linkBack(facts, event.duplicate, 'merged_by', id);
    }
    if (event.event === 'checked') named(facts, event.entry).late_check = /** @type {'one'|'several'} */ (event.rules);
  },
};

/**
 * `answer` given the ledger folded by `fold` in one streamed pass, and the
 * entry at any place read again, the file held open between — each line a
 * carry lists, folded and read again, where the carry took it
 * (ledger-rehomed.cjs): the carries are gathered first.
 * @template S, T
 * @param {string} root @param {Fold<S>} fold
 * @param {string[]} notes what a landing the read's check finished said, pushed to
 * @param {(state: S, entryAt: (place: EntryPlace) => Record<string, unknown>) => T} answer
 * @returns {T}
 */
function readFolded(root, fold, notes, answer) {
  const read = held.getStore();
  if (read !== undefined && read.root === root && fold === ID_FACTS) return answer(/** @type {S} */ (/** @type {unknown} */ (read.facts)), read.entryAt);
  return withLedger(root, notes, (ledger) => {
    const carried = rehomedPlaces([...ledger.named('rehomed')].map(({ event }) => event));
    const state = fold.start();
    for (const { event, place } of ledger.entries()) fold.step(state, asRehomed(carried, event), place);
    return answer(state, (place) => asRehomed(carried, ledger.entryAt(place)));
  });
}

/**
 * The ledger folded by `fold`, in one streamed pass.
 * @template S
 * @param {string} root @param {Fold<S>} fold
 * @param {string[]} notes what a landing the read's check finished said, pushed to
 * @returns {S}
 */
function foldLedger(root, fold, notes) {
  return readFolded(root, fold, notes, (state) => state);
}

/**
 * The ledger a call reads as one: its state root, the ids' facts, and the
 * entry at any place, the file held open.
 * @typedef {{root: string, facts: Map<string, IdFacts>, entryAt: (place: EntryPlace) => Record<string, unknown>}} Held
 */
/** The read each call taking its reads as one holds (the header's). @type {AsyncLocalStorage<Held>} */
const held = new AsyncLocalStorage();

/**
 * `fn` with `facts` and `entryAt` held for `root` (the header's): every read
 * of the ids' facts under it meets them.
 * @template T @param {string} root @param {Map<string, IdFacts>} facts @param {Held['entryAt']} entryAt @param {() => T} fn @returns {T}
 */
const holding = (root, facts, entryAt, fn) => held.run({ root, facts, entryAt }, fn);

/**
 * `answer`, for a call that writes nothing, given the ledger checked and
 * folded once, every read of the ids' facts it makes meeting that one (the
 * header's).
 * @template T
 * @param {string} root @param {string[]} notes what a landing the read's check finished said, pushed to
 * @param {(facts: Map<string, IdFacts>, entryAt: Held['entryAt']) => T} answer
 * @returns {T}
 */
function readOnce(root, notes, answer) {
  return readFolded(root, ID_FACTS, notes, (facts, entryAt) => holding(root, facts, entryAt, () => answer(facts, entryAt)));
}

/** The ids' facts a call holds for `root`, read once (`readOnce`, `holding`), or null where it holds none. @param {string} root @returns {Map<string, IdFacts>|null} */
function heldFacts(root) {
  const read = held.getStore();
  return read !== undefined && read.root === root ? read.facts : null;
}

/**
 * Whether a move carried lines to `topic` of `unit` (ledger-rehomed.cjs): a
 * carry there of a line the unit made itself at another topic or phase. An
 * absorb's or a split's brings another unit's lines, which become the
 * topic's own record, never an earlier one; and a carry to the place a line
 * was made at, which a moved file's makes, carries it nowhere.
 * @param {string} root @param {string} unit @param {string} topic
 * @param {string[]} notes what a landing the read's check finished said, pushed to
 * @returns {boolean}
 */
function carriedTo(root, unit, topic, notes) {
  return withLedger(root, notes, (ledger) => {
    /** @type {Map<string, Set<string>>} */
    const phases = new Map();
    for (const { event } of ledger.named('rehomed')) {
      if (event.unit !== unit || event.topic !== topic) continue;
      for (const id of /** @type {string[]} */ (event.lines)) phases.set(id, (phases.get(id) ?? new Set()).add(/** @type {string} */ (event.phase)));
    }
    if (phases.size === 0) return false;
    for (const { event } of ledger.entries()) {
      const to = phases.get(/** @type {string} */ (event.id));
      if (to !== undefined && event.unit === unit && (event.topic !== topic || [...to].some((phase) => phase !== event.phase))) return true;
    }
    return false;
  });
}

/**
 * Whether an event of the ledger names `topic` of `unit`: one written on
 * it, or a move to it.
 * @param {string} root @param {string} unit @param {string} topic
 * @param {string[]} notes what a landing the read's check finished said, pushed to
 */
function namesTopic(root, unit, topic, notes) {
  return foldLedger(root, {
    start: () => ({ named: false }),
    step: (state, event) => {
      state.named ||= event.unit === unit && (event.topic === topic || event.to === topic);
    },
  }, notes).named;
}

/** What the folded ledger says of an id it holds. @param {Folded} folded @param {string} id @returns {IdFacts} */
function factsOf({ facts }, id) {
  return named(facts, id);
}

/**
 * The live moves `unit` made of the question whose chain starts at `root`,
 * in the ledger's order.
 * @param {Folded} folded @param {string} root @param {string} unit
 */
function liveMovesBy(folded, root, unit) {
  return factsOf(folded, root).moves.filter((move) => factsOf(folded, move).unit === unit && isLive(folded, move));
}

/** The topic a move took a question to, or null for a move to the roadmap. @param {Folded} folded @param {string} move */
function movedTo(folded, move) {
  const to = /** @type {string} */ (factsOf(folded, move).to);
  return roadmapItemOf(to) === null ? to : null;
}

/**
 * The topics the live moves `unit` made of the question `id` is a wording
 * of took it to, in the ledger's order — a move to the roadmap none.
 * @param {Folded} folded @param {string} id @param {string} unit
 * @returns {string[]}
 */
function movedToBy(folded, id, unit) {
  return liveMovesBy(folded, factsOf(folded, id).root, unit).map((move) => movedTo(folded, move)).filter((to) => to !== null);
}

/**
 * The unit and topic `id` was made on: the ones it was written on, but a
 * question's wording, made on the topic the last live move its unit made of
 * the question to a topic took it to, where there is one (5.3.3).
 * @param {Folded} folded @param {string} id
 * @returns {Standing}
 */
function madeOn(folded, id) {
  const { unit, topic } = factsOf(folded, id);
  return { unit, topic: movedToBy(folded, id, unit).at(-1) ?? topic };
}

/**
 * Why `id` is not live — the unit or topic it was made on set aside, of a
 * move its unit alone — or null where it is.
 * @param {Folded} folded @param {string} id
 */
function whyDead(folded, id) {
  const facts = factsOf(folded, id);
  if (facts.event === 'moved') return folded.live(facts.unit, null);
  const { unit, topic } = madeOn(folded, id);
  return folded.live(unit, topic);
}

/** Whether `id` is live. @param {Folded} folded @param {string} id */
function isLive(folded, id) {
  return whyDead(folded, id) === null;
}

/** Whether `id` is a question's wording, read along its line. @param {Folded} folded @param {string} id */
function isWording(folded, id) {
  return factsOf(folded, id).kind === 'question';
}

/**
 * Each question's line, by the first wording of its chain, as worked out
 * for one folded ledger.
 * @type {WeakMap<Folded, Map<string, string[]>>}
 */
const LINES = new WeakMap();

/**
 * The line of the question `id` is a wording of (5.8.20): the live
 * wordings of its chain, in the ledger's order — none where every one is
 * set aside. Every read of a question's wordings goes by it.
 * @param {Folded} folded @param {string} id
 * @returns {readonly string[]}
 */
function lineOf(folded, id) {
  let known = LINES.get(folded);
  if (known === undefined) {
    known = new Map();
    for (const [entry, facts] of folded.facts) {
      if (facts.kind !== 'question' || !isLive(folded, entry)) continue;
      const line = known.get(facts.root);
      if (line === undefined) known.set(facts.root, [entry]);
      else line.push(entry);
    }
    LINES.set(folded, known);
  }
  return known.get(factsOf(folded, id).root) ?? NONE;
}

/**
 * A question's wording: the last live wording of its line, or null where
 * every one is set aside.
 * @param {Folded} folded @param {string} id any wording of it
 * @returns {string|null}
 */
function wordingOf(folded, id) {
  return lineOf(folded, id).at(-1) ?? null;
}

/**
 * The live wordings of `id`'s line after the nearest live wording it grew
 * from, down its own chain — itself while live — in the ledger's order;
 * every live wording where none is.
 * @param {Folded} folded @param {string} id
 * @returns {string[]}
 */
function wordingsAfter(folded, id) {
  let from = /** @type {string|null} */ (id);
  while (from !== null && !isLive(folded, from)) from = factsOf(folded, from).replaces;
  const line = lineOf(folded, id);
  if (from === null) return [...line];
  const at = factsOf(folded, from).place.number;
  return line.filter((wording) => factsOf(folded, wording).place.number > at);
}

/**
 * Where each id stands, as worked out for one folded ledger.
 * @type {WeakMap<Folded, Map<string, Standing>>}
 */
const STANDINGS = new WeakMap();

/**
 * The earliest entry of `id`'s chain made in a live place — a question's,
 * the first wording of its line — or, where none is, its first.
 * @param {Folded} folded @param {string} id
 * @returns {string}
 */
function earliestLive(folded, id) {
  const { root } = factsOf(folded, id);
  if (isWording(folded, id)) return lineOf(folded, id)[0] ?? root;
  let earliest = root;
  for (let at = /** @type {string|null} */ (id); at !== null; at = factsOf(folded, at).replaces) if (isLive(folded, at)) earliest = at;
  return earliest;
}

/**
 * Where `id` stands: where the earliest entry of its chain made in a live
 * place was made; where none is, where the first was.
 * @param {Folded} folded @param {string} id
 * @returns {Standing}
 */
function standingOf(folded, id) {
  let known = STANDINGS.get(folded);
  if (known === undefined) STANDINGS.set(folded, known = new Map());
  let standing = known.get(id);
  if (standing === undefined) known.set(id, standing = madeOn(folded, earliestLive(folded, id)));
  return standing;
}

/** @param {Standing} a @param {Standing} b */
function samePlace(a, b) {
  return a.unit === b.unit && a.topic === b.topic;
}

/**
 * The places an entry is placed in (5.8.19): where it stands, and where it
 * was made where that differs.
 * @param {Folded} folded @param {string} id
 * @returns {Standing[]}
 */
function placesOf(folded, id) {
  const standing = standingOf(folded, id);
  const made = madeOn(folded, id);
  return samePlace(standing, made) ? [standing] : [standing, made];
}

/**
 * Whether a place is in a unit and, given one, on a topic: a read naming
 * no topic reads the whole unit.
 * @param {Standing} place @param {string} unit @param {string|null} topic
 */
function inPlace(place, unit, topic) {
  return place.unit === unit && (topic === null || place.topic === topic);
}

/** The live replacements naming `id`. @param {Folded} folded @param {string} id */
function liveReplacers(folded, id) {
  return factsOf(folded, id).replaced_by.filter((r) => isLive(folded, r));
}

/** The entry a merge went into. @param {Folded} folded @param {string} merge */
function intoOf(folded, merge) {
  return /** @type {string} */ (factsOf(folded, merge).into);
}

/**
 * Where `id`'s chain goes one step on while the merges `holding` hold: every
 * live replacement naming it, or, while none does, the entry each holding
 * merge that took it as a duplicate went into.
 * @param {Folded} folded @param {ReadonlySet<string>} holding @param {string} id
 * @returns {string[]}
 */
function nextOf(folded, holding, id) {
  const replacers = liveReplacers(folded, id);
  return replacers.length > 0 ? replacers : factsOf(folded, id).merged_by.filter((m) => holding.has(m)).map((m) => intoOf(folded, m));
}

/**
 * The current entries `id` leads to while the merges `holding` hold: itself
 * where it is a live entry nothing sets aside; else those of every live
 * replacement naming it, or, while none does, of the entry each holding
 * merge that took it as a duplicate went into; none where it leads nowhere
 * current. An entry met twice adds nothing, so a cycle leads nowhere.
 * @param {Folded} folded @param {ReadonlySet<string>} holding @param {string} id @param {Set<string>} seen
 * @returns {string[]}
 */
function leadsTo(folded, holding, id, seen) {
  if (seen.has(id)) return [];
  seen.add(id);
  const next = nextOf(folded, holding, id);
  if (next.length === 0) return factsOf(folded, id).kind !== null && isLive(folded, id) ? [id] : [];
  return [...new Set(next.flatMap((n) => leadsTo(folded, holding, n, seen)))];
}

/** Whether the entry `merge` went into leads to a current one while `holding` hold. @param {Folded} folded @param {ReadonlySet<string>} holding @param {string} merge */
function leadsSomewhere(folded, holding, merge) {
  return leadsTo(folded, holding, intoOf(folded, merge), new Set()).length > 0;
}

/**
 * The merges that hold, as worked out for one folded ledger, all at once.
 * @type {WeakMap<Folded, ReadonlySet<string>>}
 */
const HOLDING = new WeakMap();

/**
 * The merges that hold. Of the live merges whose duplicate nothing else sets
 * aside, one is taken at a time — the latest that leads to a current entry
 * once it holds — until no other would; each other live merge then holds
 * where it leads to a current entry.
 * @param {Folded} folded
 * @returns {ReadonlySet<string>}
 */
function holdingMerges(folded) {
  const known = HOLDING.get(folded);
  if (known !== undefined) return known;
  /** @type {string[]} */
  const live = [];
  for (const [id, facts] of folded.facts) if (facts.event === 'merged' && isLive(folded, id)) live.push(id);
  live.reverse();
  const settingAside = new Set(live.filter((m) => {
    const duplicate = factsOf(folded, m).duplicate;
    return duplicate !== null && liveReplacers(folded, duplicate).length === 0;
  }));
  /** @type {Set<string>} */
  const holding = new Set();
  const takes = (/** @type {string} */ m) => {
    holding.add(m);
    if (leadsSomewhere(folded, holding, m)) return true;
    holding.delete(m);
    return false;
  };
  let tookOne = true;
  while (tookOne) tookOne = [...settingAside].some((m) => !holding.has(m) && takes(m));
  for (const m of live) if (!settingAside.has(m) && leadsSomewhere(folded, holding, m)) holding.add(m);
  HOLDING.set(folded, holding);
  return holding;
}

/** Whether a merge holds. @param {Folded} folded @param {string} merge */
function mergeHolds(folded, merge) {
  return holdingMerges(folded).has(merge);
}

/**
 * Why the entry `id` is not current, or null where it is (5.8.17, 5.3.13):
 * a question's wording replaced by the next on its line.
 * @param {Folded} folded @param {string} id
 * @returns {NotCurrent|null}
 */
function notCurrent(folded, id) {
  const [replacer] = isWording(folded, id) ? wordingsAfter(folded, id) : liveReplacers(folded, id);
  if (replacer !== undefined) return { replaced_by: replacer };
  const merge = factsOf(folded, id).merged_by.find((m) => mergeHolds(folded, m));
  if (merge !== undefined) return { merged_by: merge };
  const dead = whyDead(folded, id);
  return dead === null ? null : { dead };
}

/** Whether `id` is a current entry. @param {Folded} folded @param {string} id */
function isCurrent(folded, id) {
  return factsOf(folded, id).kind !== null && notCurrent(folded, id) === null;
}

/**
 * The current entries `id`'s chain leads to: itself while current; else
 * those of every live replacement naming it, or, while none does, of the
 * entry each merge that holds took it into as a duplicate; none where it
 * leads nowhere current. A question's wording's: the question's wording.
 * @param {Folded} folded @param {string} id
 * @returns {string[]}
 */
function currentsOf(folded, id) {
  if (!isWording(folded, id)) return leadsTo(folded, holdingMerges(folded), id, new Set());
  const wording = wordingOf(folded, id);
  return wording === null ? [] : [wording];
}

/**
 * The live replacements `id`'s chain meets while the merges `holding` hold,
 * on its way to its current forms. An entry met twice adds nothing.
 * @param {Folded} folded @param {ReadonlySet<string>} holding @param {string} id @param {Set<string>} seen
 * @returns {string[]}
 */
function replacementsDown(folded, holding, id, seen) {
  if (seen.has(id)) return [];
  seen.add(id);
  return [...liveReplacers(folded, id), ...nextOf(folded, holding, id).flatMap((next) => replacementsDown(folded, holding, next, seen))];
}

/**
 * What changed `id`: the live replacements on its way to its current forms,
 * past each merge that holds, a merge changing nothing — a duplicate gives
 * the same answer (5.5.5) — in the ledger's order, the latest last. A
 * question's wording's are the wordings on its line after it, or, while it
 * is set aside, after the nearest live wording it grew from down its own
 * chain; the whole line where nothing it grew from is live (5.8.20). None
 * while it is current.
 * @param {Folded} folded @param {string} id
 * @returns {string[]}
 */
function replacementsOf(folded, id) {
  if (isWording(folded, id)) return wordingsAfter(folded, id);
  return inLedgerOrder(folded, replacementsDown(folded, holdingMerges(folded), id, new Set()));
}

/** The confirmations that `id` still holds, made where it is live. @param {Folded} folded @param {string} id */
function holdsOf(folded, id) {
  return factsOf(folded, id).holds.filter((hold) => isLive(folded, hold));
}

/** The person's keeps of `id` against Claude's proposed replacement, made where it is live. @param {Folded} folded @param {string} id */
function keptOf(folded, id) {
  return factsOf(folded, id).kept.filter((keep) => isLive(folded, keep));
}

/**
 * Whose the decision `id` is, as replacing it asks (16.5.7): as it stands
 * decided (`decidedNow`).
 * @param {Folded} folded @param {string} id
 * @returns {import('./ledger-events.cjs').DecidedBy}
 */
function whoseDecision(folded, id) {
  return decidedBy(decidedNow(folded, id));
}

/**
 * Who the decision `id` stands decided by, and how given, through the
 * latest keep of the person's standing on it (16.5.7, 9.2.16): theirs, given
 * as their own, where they kept it by their pick or own words; its maker's
 * still, handed over, given `dont-care`, where they kept it by their "don't
 * care" — on Claude's call gone ahead while a blind question waited
 * (raise.cjs); else as written. Every list reads a decision's whose so.
 * @param {Folded} folded @param {string} id
 * @returns {{by: string|null, given: string|null}}
 */
function decidedNow(folded, id) {
  const { by, given } = factsOf(folded, id);
  const keep = keptOf(folded, id).at(-1);
  if (keep === undefined) return { by, given };
  const kept = factsOf(folded, keep);
  return kept.given === 'dont-care' ? { by, given: kept.given } : { by: kept.by, given: kept.given };
}

/**
 * A file linked from an entry: its path, the link whose status stands, and
 * the link whose lift stands, each null where none live gives one.
 * @typedef {{path: string, status: string|null, lift: string|null}} Asset
 */

/**
 * The files linked from `id`, in the order each was first linked: for each,
 * the latest live link giving a status, and the latest live lift (9.10.16).
 * @param {Folded} folded @param {string} id
 * @returns {Asset[]}
 */
function assetsOf(folded, id) {
  /** @type {Map<string, Asset>} */
  const files = new Map();
  for (const link of factsOf(folded, id).assets.filter((each) => isLive(folded, each))) {
    const { path, gives_status: givesStatus, lifts } = factsOf(folded, link);
    const file = files.get(/** @type {string} */ (path)) ?? { path: /** @type {string} */ (path), status: null, lift: null };
    files.set(file.path, { ...file, ...(givesStatus ? { status: link } : {}), ...(lifts ? { lift: link } : {}) });
  }
  return [...files.values()];
}

/**
 * The chain folded beneath a current entry (5.6.5): the entries it
 * replaced, newest first, down to the first that is not live, as though
 * that one were not there — what it replaced stands again on its own. A
 * question's wording's: the wordings before it on its line, newest first.
 * @param {Folded} folded @param {string} id
 * @returns {string[]}
 */
function foldedBeneath(folded, id) {
  if (isWording(folded, id)) {
    const at = factsOf(folded, id).place.number;
    return lineOf(folded, id).filter((wording) => factsOf(folded, wording).place.number < at).reverse();
  }
  const replaced = factsOf(folded, id).replaces;
  return replaced === null || !isLive(folded, replaced) ? [] : [replaced, ...foldedBeneath(folded, replaced)];
}

/** @param {Folded} folded @param {Iterable<string>} ids the ids, in the ledger's order and once each */
function inLedgerOrder(folded, ids) {
  return [...new Set(ids)].sort((a, b) => factsOf(folded, a).place.number - factsOf(folded, b).place.number);
}

/**
 * A question's current answer (5.3.13): every current entry answering any
 * wording of it, standing or set aside, in the ledger's order.
 * @param {Folded} folded @param {string} question
 */
function currentAnswer(folded, question) {
  return factsOf(folded, factsOf(folded, question).root).answered_by.filter((id) => isCurrent(folded, id));
}

/**
 * What the merges of a question resolve to: the current form of each entry
 * a merge that holds took any wording of it into (5.5.5).
 * @param {Folded} folded @param {string} question
 */
function mergedAnswer(folded, question) {
  const merges = factsOf(folded, factsOf(folded, question).root).merges.filter((m) => mergeHolds(folded, m));
  return [...new Set(merges.flatMap((m) => currentsOf(folded, intoOf(folded, m))))];
}

/**
 * Each question's answers, as worked out for one folded ledger.
 * @type {WeakMap<Folded, Map<string, string[]>>}
 */
const ANSWERS = new WeakMap();

/**
 * A question's answers, as its map row and every record show them alike:
 * its current answer, then what its merges resolve to.
 * @param {Folded} folded @param {string} question
 * @returns {string[]}
 */
function answersOf(folded, question) {
  let known = ANSWERS.get(folded);
  if (known === undefined) ANSWERS.set(folded, known = new Map());
  let answers = known.get(question);
  if (answers === undefined) known.set(question, answers = [...new Set([...currentAnswer(folded, question), ...mergedAnswer(folded, question)])]);
  return answers;
}

/**
 * Every place each current entry shows in, as worked out for one folded
 * ledger.
 * @type {WeakMap<Folded, Map<string, Standing[]>>}
 */
const SHOWN_IN = new WeakMap();

/**
 * The roadmap a current question is closed on as later (9.5.4) —
 * `roadmap:{item}`, where the last live move its unit made of it took it —
 * or null.
 * @param {Folded} folded @param {string} question
 * @returns {string|null}
 */
function laterOf(folded, question) {
  const last = liveMovesBy(folded, factsOf(folded, question).root, standingOf(folded, question).unit).at(-1);
  return last === undefined || movedTo(folded, last) !== null ? null : factsOf(folded, last).to;
}

/**
 * Where a current question stands on its own topic's map: merged, answered,
 * later, or open.
 * @param {Folded} folded @param {string} question
 * @returns {'open'|'answered'|'merged'|'later'}
 */
function questionStands(folded, question) {
  if (mergedAnswer(folded, question).length > 0) return 'merged';
  if (answersOf(folded, question).length > 0) return 'answered';
  return laterOf(folded, question) === null ? 'open' : 'later';
}

/**
 * Every place an entry shows in (5.8.19): those it is placed in, and, for
 * an answer, where each current question it answers stands, on whose map it
 * shows as that question's answer; none while it is not current. Worked out
 * for the whole ledger at once.
 * @param {Folded} folded @param {string} id
 * @returns {Standing[]}
 */
function showsIn(folded, id) {
  let known = SHOWN_IN.get(folded);
  if (known === undefined) {
    /** @type {Map<string, Standing[]>} */
    const shown = new Map();
    const add = (/** @type {string} */ entry, /** @type {Standing} */ place) => {
      const places = shown.get(entry) ?? [];
      if (!places.some((p) => samePlace(p, place))) places.push(place);
      shown.set(entry, places);
    };
    for (const [entry, facts] of folded.facts) {
      if (facts.kind === null || !isCurrent(folded, entry)) continue;
      for (const place of placesOf(folded, entry)) add(entry, place);
      if (facts.kind === 'question') for (const answer of answersOf(folded, entry)) add(answer, standingOf(folded, entry));
    }
    SHOWN_IN.set(folded, known = shown);
  }
  return known.get(id) ?? [];
}

/**
 * Where a question stands on its map: open, answered, merged — answered by
 * the entry another topic holds, which a merge took it into (5.5.5) — later,
 * moved to the roadmap (9.5.4), moved away to another topic, or standing
 * elsewhere, shown for what was placed on the topic (5.8.19); or, on the row
 * of an answer no current question answers, its question set aside.
 * @typedef {'open'|'answered'|'merged'|'later'|'moved-away'|'elsewhere'|'question-set-aside'} Stands
 */

/**
 * A row of a topic's map: the question; where it stands; for one moved
 * away, the topic it moved to, for one later, the roadmap it moved to, for
 * one moved in, the topic it came from, and for one standing elsewhere,
 * where; its current answers, its own and those a merge resolves to — on
 * the row of a question standing off the topic, those placed on the topic;
 * and the question it is part of, in its current wording, and the current
 * questions part of any wording of it (5.3.11); and where it stands in the
 * talk, none for one gone on.
 * @typedef {{
 *   id: string, stands: Stands, moved_from: string|null, moved_to: string|null, stands_in: Standing|null,
 *   answers: string[], part_of: string|null, parts: string[], state: MapState|null,
 * }} MapRow
 */

/** Where a question on a map stands in the talk (9.5.6). @typedef {'pending'|'exploring'|'converging'|'decided'} MapState */

/** Where a decided row stands in the talk, whatever was stated of its question. @type {MapState} */
const DECIDED_STATE = 'decided';

/**
 * Where the open question `id`, standing on `topic` of `unit`, stands in the
 * talk: as the latest live line stating it there since the latest live move
 * that brought it onto the topic says — a question moved away and back
 * starts afresh — else pending.
 * @param {Folded} folded @param {string} id @param {string} unit @param {string} topic
 * @returns {MapState}
 */
function mapStateOf(folded, id, unit, topic) {
  const { root } = factsOf(folded, id);
  const arrived = liveMovesBy(folded, root, unit).filter((move) => movedTo(folded, move) === topic).at(-1);
  const since = arrived === undefined ? 0 : factsOf(folded, arrived).place.number;
  const statedHere = (/** @type {string} */ line) => {
    const { unit: on, topic: at, place } = factsOf(folded, line);
    return isLive(folded, line) && on === unit && at === topic && place.number > since;
  };
  const latest = factsOf(folded, root).stated.filter(statedHere).at(-1);
  return /** @type {MapState} */ (latest === undefined ? 'pending' : factsOf(folded, latest).state);
}

/**
 * Where the question `id`, standing on `topic` of `unit` as `stands`, stands
 * in the talk: an open one's state, decided where it is answered or merged,
 * none where it is later on the roadmap.
 * @param {Folded} folded @param {string} id @param {Stands} stands @param {string} unit @param {string} topic
 * @returns {MapState|null}
 */
function talkedAs(folded, id, stands, unit, topic) {
  if (stands === 'open') return mapStateOf(folded, id, unit, topic);
  return stands === 'later' ? null : DECIDED_STATE;
}

/** The topic a move was made from: the topic it was written on. @param {Folded} folded @param {string} move */
function movedFrom(folded, move) {
  return /** @type {string} */ (factsOf(folded, move).topic);
}

/** The question a part is part of, by any wording, in its wording: the last of its line, or the wording named where none is live. @param {Folded} folded @param {string|null} whole */
function wholeOf(folded, whole) {
  return whole === null ? null : wordingOf(folded, whole) ?? whole;
}

/**
 * A current question standing on the map of a topic of `unit`, as its row:
 * moved in from the topic the last live move `unit` made of it was made on,
 * while that topic is live; where it stands in the talk on `topic`.
 * @param {Folded} folded @param {string} id @param {string} unit @param {string} topic
 * @returns {MapRow}
 */
function standingRow(folded, id, unit, topic) {
  const answers = answersOf(folded, id);
  const lastMove = liveMovesBy(folded, factsOf(folded, id).root, unit).filter((move) => movedTo(folded, move) !== null).at(-1);
  const from = lastMove === undefined ? null : movedFrom(folded, lastMove);
  const parts = factsOf(folded, factsOf(folded, id).root).parts.filter((part) => isCurrent(folded, part));
  const stands = questionStands(folded, id);
  return {
    id,
    stands,
    moved_from: from === null || folded.live(unit, from) !== null ? null : from,
    moved_to: stands === 'later' ? laterOf(folded, id) : null,
    stands_in: null,
    answers,
    part_of: wholeOf(folded, factsOf(folded, id).part_of),
    parts,
    state: talkedAs(folded, id, stands, unit, topic),
  };
}

/**
 * A current question standing off a map's topic, as its row there where it
 * has one, showing `answers`: moved away, where the map's unit moved it from
 * the topic by a live move and it stands on another topic of that unit;
 * else standing elsewhere, where it was made on the topic or `answers`
 * holds any. None where neither.
 * @param {Folded} folded @param {string} id @param {Standing} map the map's unit and topic
 * @param {string[]} answers its answers placed on the topic that no question standing there shows
 * @returns {MapRow|null}
 */
function awayRow(folded, id, map, answers) {
  const standing = standingOf(folded, id);
  const row = { id, moved_from: null, answers, part_of: wholeOf(folded, factsOf(folded, id).part_of), parts: [], state: null };
  const topic = /** @type {string} */ (map.topic);
  if (standing.unit === map.unit && liveMovesBy(folded, factsOf(folded, id).root, map.unit).some((m) => movedTo(folded, m) !== null && movedFrom(folded, m) === topic)) {
    return { ...row, stands: 'moved-away', moved_to: standing.topic, stands_in: null };
  }
  const shows = answers.length > 0 || placesOf(folded, id).some((place) => samePlace(place, map));
  return shows ? { ...row, stands: 'elsewhere', moved_to: null, stands_in: standing } : null;
}

/**
 * A current answer placed on a map's topic that no current question
 * answers, as a row of its own, headed by itself: where it stands, where
 * that is not the map's topic.
 * @param {Folded} folded @param {string} id @param {Standing} map the map's unit and topic
 * @returns {MapRow}
 */
function aloneRow(folded, id, map) {
  const standing = standingOf(folded, id);
  return { id, stands: 'question-set-aside', moved_from: null, moved_to: null, stands_in: samePlace(standing, map) ? null : standing, answers: [], part_of: null, parts: [], state: DECIDED_STATE };
}

/** Whether `id` stands at `unit` and, given one, `topic`. @param {Folded} folded @param {string} id @param {string} unit @param {string|null} topic */
function standsAt(folded, id, unit, topic) {
  return inPlace(standingOf(folded, id), unit, topic);
}

/**
 * A topic's map (5.8.5), in the ledger's order: every current question
 * standing on it; every current question standing on another topic of its
 * unit that the unit moved away from it by a live move; every other
 * current question standing elsewhere that was made on it, or that an
 * answer placed on it and shown by no question standing there answers
 * (5.8.19); and every current answer placed on it that no question's row
 * shows, as no current question answers it. None on a topic that is not
 * live.
 * @param {Folded} folded @param {string} unit @param {string} topic
 * @returns {MapRow[]}
 */
function mapOf(folded, unit, topic) {
  if (folded.live(unit, topic) !== null) return [];
  const map = { unit, topic };
  const questions = [...folded.facts.keys()].filter((id) => factsOf(folded, id).kind === 'question' && isCurrent(folded, id));
  const standing = new Map(questions.filter((id) => samePlace(standingOf(folded, id), map)).map((id) => [id, standingRow(folded, id, unit, topic)]));
  const shown = new Set([...standing.values()].flatMap((row) => row.answers));
  const unshownHere = (/** @type {string} */ id) => !shown.has(id) && placesOf(folded, id).some((place) => samePlace(place, map));
  /** @type {MapRow[]} */
  const rows = [];
  for (const id of questions) {
    const row = standing.get(id) ?? awayRow(folded, id, map, answersOf(folded, id).filter(unshownHere));
    if (row !== null) rows.push(row);
  }
  const onRows = new Set(rows.flatMap((row) => row.answers));
  for (const [id, facts] of folded.facts) {
    if (facts.kind === 'decision' && !onRows.has(id) && isCurrent(folded, id) && placesOf(folded, id).some((place) => samePlace(place, map))) rows.push(aloneRow(folded, id, map));
  }
  return rows.sort((a, b) => factsOf(folded, a.id).place.number - factsOf(folded, b.id).place.number);
}

/**
 * What a record shows, by id: its current questions, findings and
 * decisions; the moves and merges made on it, the moves as history; and the
 * current entries standing outside it that were made on it, that its
 * entries rely on, that its merges that hold went into, or that answer its
 * questions (5.8.4), each with the ids its entries name it by — none for
 * one shown for having been made there alone.
 * @typedef {{
 *   questions: string[], findings: string[], decisions: string[],
 *   moved: string[], merged: string[],
 *   other_topics: {id: string, named: string[]}[],
 * }} RecordIds
 */

/**
 * The record of the entries among `ids` that `here` names in `unit`: what
 * it shows, by id, the current entries `placed` names that `here` does not
 * shown as another place's. Nothing on a unit or topic that is not live,
 * nor a move or merge made on one.
 * @param {Folded} folded @param {string} unit @param {string|null} topic the place whose liveness decides
 * @param {Iterable<string>} ids the ids it may hold, in the ledger's order
 * @param {(id: string) => boolean} here whether `id` stands in the record
 * @param {(id: string) => boolean} placed whether `id` is placed in the record (5.8.19)
 * @returns {RecordIds}
 */
function recordFrom(folded, unit, topic, ids, here, placed) {
  /** @type {RecordIds} */
  const record = { questions: [], findings: [], decisions: [], moved: [], merged: [], other_topics: [] };
  if (folded.live(unit, topic) !== null) return record;
  /** @type {Map<string, string[]>} */
  const outside = new Map();
  const show = (/** @type {string[]} */ shown, /** @type {string|null} */ tie) => {
    for (const id of shown) {
      if (here(id)) continue;
      const ties = outside.get(id) ?? [];
      if (tie !== null && !ties.includes(tie)) ties.push(tie);
      outside.set(id, ties);
    }
  };
  for (const id of ids) {
    const facts = factsOf(folded, id);
    if (!here(id)) {
      if (facts.kind !== null && placed(id) && isCurrent(folded, id)) show([id], null);
      continue;
    }
    if (!isLive(folded, id)) continue;
    if (facts.event === 'moved') record.moved.push(id);
    if (facts.event === 'merged') {
      record.merged.push(id);
      if (mergeHolds(folded, id)) show(currentsOf(folded, intoOf(folded, id)), intoOf(folded, id));
    }
    if (facts.kind === null || !isCurrent(folded, id)) continue;
    record[SECTIONS[facts.kind]].push(id);
    for (const relied of facts.relies_on) show(currentsOf(folded, relied), relied);
    if (facts.kind === 'question') show(answersOf(folded, id), id);
  }
  record.other_topics = [...outside].map(([id, named_]) => ({ id, named: named_ }));
  return record;
}

/**
 * The record of a unit, or of one of its topics: what it shows, by id.
 * @param {Folded} folded @param {string} unit @param {string|null} topic null for every entry of the unit
 * @returns {RecordIds}
 */
function recordOf(folded, unit, topic) {
  const here = (/** @type {string} */ id) => standsAt(folded, id, unit, topic);
  const placed = (/** @type {string} */ id) => placesOf(folded, id).some((place) => inPlace(place, unit, topic));
  return recordFrom(folded, unit, topic, folded.facts.keys(), here, placed);
}

/**
 * Every place a live event stands in, or a current entry is placed in — a
 * unit, and a topic or none at its own level — with its record, in the
 * ledger's order: each id's places worked out once, and each record built
 * from the ids placed in it alone.
 * @param {Folded} folded
 * @returns {{unit: string, topic: string|null, record: RecordIds}[]}
 */
function placeRecords(folded) {
  /** @type {Map<string, {place: Standing, ids: string[]}>} */
  const places = new Map();
  for (const id of folded.facts.keys()) {
    if (!isLive(folded, id)) continue;
    const entry = factsOf(folded, id).kind !== null && isCurrent(folded, id);
    for (const place of entry ? placesOf(folded, id) : [standingOf(folded, id)]) {
      const key = `${place.unit}\0${place.topic ?? ''}`;
      const held = places.get(key) ?? { place, ids: [] };
      held.ids.push(id);
      places.set(key, held);
    }
  }
  return [...places.values()].map(({ place, ids }) => {
    const here = (/** @type {string} */ id) => samePlace(standingOf(folded, id), place);
    const placed = (/** @type {string} */ id) => placesOf(folded, id).some((p) => samePlace(p, place));
    return { unit: place.unit, topic: place.topic, record: recordFrom(folded, place.unit, place.topic, ids, here, placed) };
  });
}

/**
 * The product record (5.8.6): every current entry marked product-wide, its
 * findings and its decisions, by id.
 * @param {Folded} folded
 * @returns {{findings: string[], decisions: string[]}}
 */
function productOf(folded) {
  /** @type {{findings: string[], decisions: string[]}} */
  const product = { findings: [], decisions: [] };
  for (const [id, facts] of folded.facts) {
    if (facts.product_wide !== true || !isCurrent(folded, id)) continue;
    if (facts.kind === 'finding') product.findings.push(id);
    if (facts.kind === 'decision') product.decisions.push(id);
  }
  return product;
}

/**
 * What discovery found (9.3.12): every current entry, in the ledger's
 * order, standing at the product's place, given a unit at that unit's own
 * level, and given a topic of it on that topic, whose chain began in
 * discovery, and none marked product-wide.
 * @param {Folded} folded @param {string|null} unit @param {string|null} topic
 * @returns {string[]}
 */
function discoveredOf(folded, unit, topic) {
  /** @type {string[]} */
  const found = [];
  for (const [id, facts] of folded.facts) {
    if (facts.kind === null || facts.product_wide === true || factsOf(folded, facts.root).phase !== 'discovery') continue;
    const standing = standingOf(folded, id);
    const here = standing.topic === null ? standing.unit === PRODUCT || standing.unit === unit : standing.unit === unit && standing.topic === topic;
    if (here && isCurrent(folded, id)) found.push(id);
  }
  return found;
}

/**
 * The product's questions (21.7.5): every current question, in the ledger's
 * order, standing at the product's place whose chain began outside
 * discovery — a retired unit's, which its retire carried there.
 * @param {Folded} folded
 * @returns {string[]}
 */
function productQuestionsOf(folded) {
  /** @type {string[]} */
  const asked = [];
  for (const [id, facts] of folded.facts) {
    if (facts.kind !== 'question' || factsOf(folded, facts.root).phase === 'discovery') continue;
    const { unit, topic } = standingOf(folded, id);
    if (unit === PRODUCT && topic === null && isCurrent(folded, id)) asked.push(id);
  }
  return asked;
}

module.exports = {
  ID_FACTS, readFolded, foldLedger, readOnce, holding, heldFacts, carriedTo, namesTopic, factsOf, madeOn, standingOf, inPlace, whyDead, isLive, mergeHolds, notCurrent, isCurrent, currentsOf, replacementsOf, holdsOf,
  keptOf, whoseDecision, decidedNow, assetsOf, foldedBeneath, wordingOf, answersOf, questionStands, laterOf, showsIn, mapOf, recordOf, placeRecords, productOf, discoveredOf,
  movedToBy, productQuestionsOf,
};

'use strict';

// ---------------------------------------------------------------------------
// Domain ring: where a topic's open questions stand in the talk (9.5.6) —
// `ledger state <unit>.discussion.<topic> <id>=<state> …`, which states
// several at once, at a natural pause: each question taken up, exploring,
// or narrowing to one answer, converging. One `stated` line a question
// (ledger-events.cjs), appended together and committed as one, so a read
// meets all of them or none. Pending, where no line states a question, and
// decided, where a decision answers it, are never stated: the map works
// them out (ledger-fold.cjs, `mapStateOf`).
//
// - Where: a discussion topic, as a ledger write names its place
//   (ledger-write.cjs, `addressOf`) — live, before the spec, its item held —
//   the one place a question is talked through on a map: never the unit's
//   own level, nor another phase.
// - What: each question by a prefix of its id, a current question of the
//   unit standing on the topic, as `ledger decide --answers` names one, and
//   open: an answered question is decided, whatever is stated of it. Each
//   once, and each state exploring or converging.
// - When: argv, the place and the session are refused before the writer
//   lock; under it the ledger is folded, the place read live again, every
//   question resolved and checked, the lines appended and the ledger
//   committed. A commit git refuses is pending, the lines standing.
// ---------------------------------------------------------------------------

const { handedSession } = require('../kernel/process.cjs');
const { appendEntries, carrying, commitLedger } = require('./ledger.cjs');
const { MAP_STATES } = require('./ledger-events.cjs');
const { newId, shortId } = require('./ledger-ids.cjs');
const { ID_FACTS, readFolded, questionStands } = require('./ledger-fold.cjs');
const { liveness, manifestOf } = require('./ledger-units.cjs');
const { withStateLock } = require('./state-worktree.cjs');
const { HELD_NOTE } = require('./commit.cjs');
const { A_QUESTION, writeOf, link, addressOf, checkPlaceLive, checkItemHeld, resolveLink, ledgerMessage } = require('./ledger-write.cjs');

const STATE_VERB = 'state';
const SAID = `ledger ${STATE_VERB}`;
const STATE_USAGE = `${SAID} <work-unit>.discussion.<topic> <id>=<${MAP_STATES.join('|')}> [<id>=<state> …]`;
const USAGE = `Usage: engine ${STATE_USAGE}`;

/** A pair as given, its question's prefix and its state. @typedef {{pair: string, prefix: string, state: string}} Pair */

/** The question each pair names, as a ledger write's link names one: a current question of the unit, standing on the topic. */
const QUESTION = link('question', A_QUESTION, { required: true, current: true, owner: 'unit' });

/** The write a state line is, for where it is made. */
const STATED = writeOf('stated', [QUESTION]);

/**
 * The pairs stated: each question's prefix and its state, in the order
 * given. Refuses none, a pair of another shape, and a state that is none of
 * the two a line states.
 * @param {string[]} pairs @returns {Pair[]}
 */
function pairsOf(pairs) {
  if (pairs.length === 0) throw new Error(USAGE);
  return pairs.map((pair) => {
    const at = pair.indexOf('=');
    if (at <= 0 || at === pair.length - 1) throw new Error(`${SAID}: "${pair}" is no <id>=<state> pair — ${USAGE}`);
    const state = pair.slice(at + 1);
    if (!MAP_STATES.includes(state)) {
      throw new Error(`${SAID}: ${pair.slice(0, at)}'s state is ${MAP_STATES.join(' or ')}, not "${state}" — a question is pending until it is taken up, and decided once a decision answers it`);
    }
    return { pair, prefix: pair.slice(0, at), state };
  });
}

/**
 * Each pair's question resolved against the ledger folded under the lock,
 * as a link of a ledger write is: refused where it names no current
 * question of the unit standing on the topic, where its question is not
 * open, and where two pairs name one question.
 * @param {import('./ledger-write.cjs').Address} at @param {Pair[]} pairs @param {import('./ledger-fold.cjs').Folded} read
 * @returns {{id: string, state: string}[]}
 */
function resolvedPairs(at, pairs, read) {
  const short = (/** @type {string} */ id) => shortId(id, read.facts.keys());
  /** @type {Set<string>} */
  const named = new Set();
  return pairs.map(({ pair, prefix, state }) => {
    const id = resolveLink(SAID, at, QUESTION, prefix, read, `${SAID}: ${pair}`);
    if (named.has(id)) throw new Error(`${SAID}: ${short(id)} is named twice — a question has one state`);
    named.add(id);
    const stands = questionStands(read, id);
    if (stands !== 'open') throw new Error(`${SAID}: ${short(id)} is ${stands === 'later' ? 'later, on the roadmap' : stands} — only an open question is stated; one a decision answers is decided`);
    return { id, state };
  });
}

/**
 * `ledger state`: each open question named set exploring or converging, one
 * line a question appended together, then the ledger committed. Answers the
 * questions stated, each by its short id with its state, the commit, a
 * note where it is pending or held, and any warnings.
 * @param {string} cwd @param {string[]} args
 * @returns {{states: {id: string, state: string}[], committed: string|null, note?: string, warnings?: string[]}}
 */
function stateLedger(cwd, args) {
  const [dotpath, ...rest] = args;
  if (dotpath === undefined || dotpath.startsWith('--')) throw new Error(USAGE);
  const pairs = pairsOf(rest);
  /** @type {string[]} */
  const warnings = [];
  try {
    const at = addressOf(cwd, SAID, dotpath, STATED);
    if (at.phase !== 'discussion' || at.topic === null) throw new Error(`${SAID}: a question's state is on a discussion topic's map — name the topic: ${at.unit}.discussion.<topic>`);
    const session = handedSession();
    if (session === null) throw new Error(`${SAID}: no session to tag the lines with — CLAUDE_CODE_SESSION_ID is not set`);
    const { states, outcome } = withStateLock(at.root, () => {
      const { stated, shown } = readFolded(at.root, ID_FACTS, warnings, (facts) => {
        const read = { facts, live: liveness(at.root) };
        checkPlaceLive(SAID, at, read.live);
        checkItemHeld(SAID, at, () => manifestOf(at.root, at.unit));
        const resolved = resolvedPairs(at, pairs, read);
        return { stated: resolved, shown: resolved.map(({ id, state }) => ({ id: shortId(id, facts.keys()), state })) };
      });
      appendEntries(at.root, stated.map(({ id, state }) => ({
        id: newId(),
        fields: { event: STATED.event, unit: at.unit, topic: at.topic, phase: at.phase, session, question: id, state },
      })), warnings);
      return { states: shown, outcome: commitLedger(cwd, ledgerMessage(at.unit, STATED.event, shown.map(({ id }) => id).join(', '), at.topic), warnings) };
    });
    /** @type {{states: {id: string, state: string}[], committed: string|null, note?: string, warnings?: string[]}} */
    const answer = { states, committed: outcome.committed };
    if (outcome.held) answer.note = HELD_NOTE;
    else if (outcome.failed) answer.note = 'commit pending — the lines are in the ledger, and the next ledger write or boot commits them';
    if (warnings.length > 0) answer.warnings = warnings;
    return answer;
  } catch (err) {
    throw carrying(err, warnings);
  }
}

module.exports = { STATE_VERB, STATE_USAGE, stateLedger };

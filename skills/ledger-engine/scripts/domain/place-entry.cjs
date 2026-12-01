'use strict';

// ---------------------------------------------------------------------------
// Domain ring: when a place was last entered — the time `enter` stamps on
// the place it enters (enter.cjs), kept beside the place's presence in its
// cache, `.cache/{unit}/{phase}/{topic}/entered.json`,
// `{"at": "<ISO>", "first": "<ISO>", "before": "<ISO>"}`; the product's
// conversation's at `product/discovery/product`, as its presence is. Each
// entry writes `at` afresh, a level move's among them, `before` the `at` it
// replaces, the entry before this one, where one was recorded, and keeps
// `first`, when the place was first entered, as the first entry wrote it;
// nothing else writes it: it outlives the conversation and goes with the
// unit's cache at its close. Gitignored, in no commit.
//
// It tells one stay at a place from the next: a learned gate's showing is
// drawn from it (decision-point.cjs); a topic's abandoned experiments are
// marked from the entry before its last (experiment-question.cjs). A gate
// at no place reads the place the conversation sits at, as its position
// names it (`sittingPlace`): the product's conversation for the project
// place `product`, a unit's place for any other; none for a project place
// discovery never enters, the roadmap, nor a conversation with no position.
// A position's place is read the same way where a conversation arrives
// somewhere (`placeAt`, session-label.cjs).
// ---------------------------------------------------------------------------

const fs = require('fs');
const path = require('path');
const { PRODUCT } = require('../kernel/manifest-schema.cjs');
const { writeJsonAtomic } = require('../kernel/manifest-io.cjs');
const { statePath } = require('../kernel/state-root.cjs');
const { handedSession } = require('../kernel/process.cjs');
const { readPosition } = require('./conversation.cjs');

/** @typedef {import('./learned-gates.cjs').Place} Place */

/** Where the place `unit`/`phase`/`topic` keeps when it was last entered. @param {string} cwd @param {string} unit @param {string} phase @param {string} topic */
const entryFile = (cwd, unit, phase, topic) => statePath(cwd, '.cache', unit, phase, topic, 'entered.json');

/**
 * The place's entry stamp as kept: `{}` where it names no place whole or no
 * entry is recorded there.
 * @param {string} cwd @param {Place|null} place @returns {{at?: unknown, first?: unknown, before?: unknown}}
 */
function entryOf(cwd, place) {
  if (place === null || place.unit === null || place.phase === null || place.topic === null) return {};
  try {
    return JSON.parse(fs.readFileSync(entryFile(cwd, place.unit, place.phase, place.topic), 'utf8')) ?? {};
  } catch {
    return {};
  }
}

/**
 * Stamp the place `unit`/`phase`/`topic` entered now, keeping when it was
 * first entered, and the entry before this one where one was recorded.
 * @param {string} cwd @param {string} unit @param {string} phase @param {string} topic
 */
function recordEntry(cwd, unit, phase, topic) {
  const file = entryFile(cwd, unit, phase, topic);
  const at = new Date().toISOString();
  const { at: last, first: kept } = entryOf(cwd, { unit, phase, topic });
  const first = typeof kept === 'string' ? kept : at;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeJsonAtomic(file, { at, first, ...(typeof last === 'string' ? { before: last } : {}) });
}

/**
 * When `place` was last entered; null where it names no place whole or no
 * entry is recorded there.
 * @param {string} cwd @param {Place|null} place @returns {string|null}
 */
function enteredAt(cwd, place) {
  const { at } = entryOf(cwd, place);
  return typeof at === 'string' ? at : null;
}

/**
 * When `place` was entered before its last entry; null where it names no
 * place whole or no entry is recorded before its last.
 * @param {string} cwd @param {Place|null} place @returns {string|null}
 */
function enteredBefore(cwd, place) {
  const { before } = entryOf(cwd, place);
  return typeof before === 'string' ? before : null;
}

/**
 * When `place` was first entered; null where it names no place whole or no
 * entry is recorded there.
 * @param {string} cwd @param {Place|null} place @returns {string|null}
 */
function firstEnteredAt(cwd, place) {
  const { first } = entryOf(cwd, place);
  return typeof first === 'string' ? first : null;
}

/**
 * The place a position names (the header's): the product's conversation for
 * the project place `product`, a unit's place for any other; null for none.
 * @param {{name: string, phase?: string, topic?: string}|null} position
 * @returns {{unit: string, phase: string, topic: string}|null}
 */
function placeAt(position) {
  if (position === null) return null;
  if (position.name === PRODUCT && position.phase === undefined) return { unit: PRODUCT, phase: 'discovery', topic: PRODUCT };
  return position.phase === undefined || position.topic === undefined ? null : { unit: position.name, phase: position.phase, topic: position.topic };
}

/** The place the calling conversation sits at, as its position names it (the header's); null where it names none. @returns {Place|null} */
function sittingPlace() {
  const sessionId = handedSession();
  return placeAt(sessionId === null ? null : readPosition(sessionId));
}

/** Whether two places are one. @param {{unit: string, phase: string, topic: string}|null} a @param {{unit: string, phase: string, topic: string}|null} b */
const samePlace = (a, b) => a !== null && b !== null && a.unit === b.unit && a.phase === b.phase && a.topic === b.topic;

module.exports = { recordEntry, enteredAt, enteredBefore, firstEnteredAt, sittingPlace, placeAt, samePlace };

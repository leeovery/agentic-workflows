'use strict';

//
// The move off Ledger's names (082): what it cannot carry. A task commit
// made under those names names its task in a `Ledger-Task` trailer, which
// the build and the landing read from git's history, and no move rewrites
// history: a unit in progress with such a commit cannot carry on under
// today's names. Every other piece of a unit's work is carried, its refs,
// its layouts and a merge into its branch held for its conflicts renamed.
// Nor can the move carry the reshape part-way under those names, its
// `ledger-state` with no commit, or a branch that has moved on here and on
// the remote both — as it has where a merge of the state is stopped for a
// pick — which the old version brings together. A cancelled unit with such a commit is carried,
// and a notice names it: reactivated, it would not find those tasks.
//

const path = require('path');
const { git } = require('../reshape/shared.cjs');
const { isObject, textOf, namesIn, mustGit } = require('./io.cjs');
const { OLD_REF } = require('./state.cjs');

const TRAILER = 'Ledger-Task';
const TASK_LINE = new RegExp(`^${TRAILER}:[ \\t]*(\\S+)[ \\t]*$`, 'gm');
// A task's id, its unit's name before `-{phase}-{n}`.
const TASK_ID = /^(.+)-[1-9][0-9]*-[1-9][0-9]*$/;

/** A unit of Ledger's state, by its folder's name, with its manifest. @typedef {{name: string, manifest: Record<string, any>}} Unit */

/** What the move cannot carry. @typedef {{units: string[], stopped: ('reshape'|'diverged')[]}} InFlight */

/** @param {string|null} text @returns {Record<string, any>|null} */
function parsed(text) {
  try {
    const manifest = text === null ? null : JSON.parse(text);
    return isObject(manifest) ? manifest : null;
  } catch {
    return null;
  }
}

/**
 * The units of Ledger's state: read from the folder holding it, or from
 * its branch where none does.
 * @param {string} main @param {import('./state.cjs').LedgerState} ledger @returns {Unit[]}
 */
function unitsOf(main, { held, carried, born }) {
  const read = (/** @type {string} */ name, /** @type {string|null} */ text) => {
    const manifest = parsed(text);
    return manifest === null ? [] : [{ name, manifest }];
  };
  if (held !== null) return namesIn(held.folder).filter((name) => !name.startsWith('.')).flatMap((name) => read(name, textOf(path.join(held.folder, name, 'manifest.json'))));
  if (!born) return [];
  const ref = carried ?? OLD_REF;
  return mustGit(main, ['ls-tree', '--name-only', ref]).split('\n').filter((name) => name !== '' && !name.startsWith('.')).flatMap((name) => {
    const shown = git(main, ['show', `${ref}:${name}/manifest.json`]);
    return read(name, shown.ok ? shown.stdout : null);
  });
}

/**
 * The units with a task committed under Ledger's names, in any of the
 * project's repositories, every ref's history read.
 * @param {{top: string}[]} repos @returns {Set<string>}
 */
function unitsWithTaskCommits(repos) {
  const units = new Set();
  for (const { top } of repos) {
    const messages = git(top, ['log', '--all', '--fixed-strings', `--grep=${TRAILER}:`, '--format=%B']).stdout;
    for (const [, id] of messages.matchAll(TASK_LINE)) {
      const unit = TASK_ID.exec(id)?.[1];
      if (unit !== undefined) units.add(unit);
    }
  }
  return units;
}

/**
 * What the move cannot carry (the header's), or null where it can carry it
 * all.
 * @param {{units: Unit[], committed: Set<string>, born: boolean, standing: import('./state.cjs').Standing}} facts
 * @returns {InFlight|null}
 */
function inFlight({ units, committed, born, standing }) {
  const building = units.filter(({ name, manifest }) => manifest.status === 'in-progress' && committed.has(name)).map(({ name }) => name).sort();
  /** @type {InFlight['stopped']} */
  const stopped = [...(born ? [] : /** @type {const} */ (['reshape'])), ...(standing === 'diverged' ? /** @type {const} */ (['diverged']) : [])];
  return building.length + stopped.length > 0 ? { units: building, stopped } : null;
}

/** The refusal the runner prints, carrying what is in flight. @param {InFlight} found */
function refusal(found) {
  return Object.assign(new Error(`the move off Ledger's names refused: it cannot carry ${[...found.units, ...found.stopped].join(', ')}`), { refused: found });
}

/**
 * The notice of each cancelled unit with a task committed under Ledger's
 * names (the header's), or null where none is.
 * @param {Unit[]} units @param {Set<string>} committed @returns {string|null}
 */
function cancelledNotice(units, committed) {
  const cancelled = units.filter(({ name, manifest }) => manifest.status === 'cancelled' && committed.has(name)).map(({ name }) => name).sort();
  if (cancelled.length === 0) return null;
  const one = cancelled.length === 1;
  return `${cancelled.join(', ')} ${one ? 'was' : 'were'} cancelled with tasks committed under the old names: reactivated, ${one ? 'it' : 'they'} would not find those tasks.`;
}

module.exports = { unitsOf, unitsWithTaskCommits, inFlight, refusal, cancelledNotice };

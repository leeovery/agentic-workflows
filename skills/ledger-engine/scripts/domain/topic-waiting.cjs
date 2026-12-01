'use strict';

// ---------------------------------------------------------------------------
// Domain ring: what waits on a topic, in one read (`topic waiting`) — what
// a discussion takes in at a break, each part as its own read answers it:
// - the messages in its mailbox, in the order they landed, as absolute paths
//   (mail.cjs, `mailboxOf`);
// - the entries of the topic an answer replaced since holds against, each
//   with where it stands, the topics it waits on and what changed under it
//   (ledger-affected.cjs, `ledger affected`);
// - its experiments reported and not yet taken in, and those abandoned that
//   still mark their questions — since the entry before the topic's last, so
//   the session an entry opens still names what that entry named — each
//   with how it ended and, reported, its report as an absolute path
//   (experiment-question.cjs, `reportsToTakeIn`, `markedSince`);
// - Claude's calls on it no look on this machine has shown, moving no mark
//   (ledger-since.cjs, `ledger since`).
// It writes nothing; what a landing its reads finished said rides as
// warnings.
// ---------------------------------------------------------------------------

const { stateRoot, statePath } = require('../kernel/state-root.cjs');
const { carrying } = require('./ledger.cjs');
const { mailboxOf } = require('./mail.cjs');
const { manifestOf, hasTopic } = require('./ledger-units.cjs');
const { readShown } = require('./ledger-read.cjs');
const { answerAffected } = require('./ledger-affected.cjs');
const { answerSince } = require('./ledger-since.cjs');
const { reportsToTakeIn, markedSince } = require('./experiment-question.cjs');

const WAITING_USAGE = 'topic waiting <work-unit> <topic>';

/**
 * `topic waiting`: what waits on `topic` of `unit` (the header's), refused
 * where the unit holds no such topic.
 * @param {string} cwd @param {string} unit @param {string} topic
 * @returns {Record<string, unknown>}
 */
function topicWaiting(cwd, unit, topic) {
  /** @type {string[]} */
  const warnings = [];
  try {
    const { files } = mailboxOf(cwd, unit, topic);
    const root = stateRoot(cwd);
    const manifest = /** @type {Record<string, any>} */ (manifestOf(root, unit));
    if (!hasTopic(manifest, topic)) throw new Error(`topic waiting: ${unit} has no topic "${topic}"`);
    const experiments = reportsToTakeIn(cwd, unit, topic, manifest, markedSince(cwd, unit, topic), warnings)
      .map(({ id, status, report }) => ({ id, status, report: report === null ? null : statePath(cwd, report) }));
    const place = { unit, topic };
    const { affected, calls } = readShown(root, warnings, (shower) => ({
      affected: answerAffected(shower, place, root).affected,
      calls: answerSince(shower, place, root, warnings).calls,
    }));
    return { unit, topic, mail: files, affected, experiments, calls, ...(warnings.length > 0 ? { warnings } : {}) };
  } catch (err) {
    throw carrying(err, warnings);
  }
}

module.exports = { WAITING_USAGE, topicWaiting };

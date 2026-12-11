'use strict';

// ---------------------------------------------------------------------------
// Domain ring: whether a topic's record is kept as the doors keep it, as its
// close is checked (6.4.6) — the engine's `record-kept` item of decided's
// checklist (checklist.cjs), worked out at every call and never kept, as
// `assets-linked` is. Its fault names what it found and its way on, and
// holds the item open: a file the topic's log links, in one of the unit's
// spikes or its assets, that no entry made in the unit links — a replaced
// or merged one's link counting, as the ledger keeps it: what the log tells
// of is linked from the entry it informs once the topic is decided
// (9.10.11). A link to another unit's file, which no entry of this one can
// link (asset.cjs, `homeOf`), is passed over; an asset or a spike's file
// nothing links is kept off the branch on purpose until a link names it.
// ---------------------------------------------------------------------------

const { stateRoot } = require('../kernel/state-root.cjs');
const { everLinkedAssets } = require('./ledger-read.cjs');
const { logLinks } = require('./log-links.cjs');
const { homeOf } = require('./asset.cjs');

/** Whether the file or folder `linked` covers `file`, or `file` covers it. @param {string} linked @param {string} file */
const covers = (linked, file) => linked === file || file.startsWith(`${linked}/`) || linked.startsWith(`${file}/`);

/**
 * What stands between the topic's record and its being kept as the doors
 * keep it, with its way on; none where nothing does.
 * @param {string} cwd @param {string} unit @param {string} topic @param {string[]} warnings
 * @returns {string[]}
 */
function recordFaults(cwd, unit, topic, warnings) {
  const root = stateRoot(cwd);
  const linked = everLinkedAssets(root, unit, warnings);
  const unlinked = logLinks(root, [`${unit}/topics/${topic}/log.md`])
    .filter((file) => homeOf(unit, file) !== null && !linked.some((link) => covers(link, file)));
  if (unlinked.length === 0) return [];
  const it = unlinked.length === 1 ? 'it' : 'each';
  return [`${topic}'s log links ${unlinked.join(', ')}, which no entry links — link ${it} from the entry it informs: asset add ${unit} <path> --entry <id> --status <canonical|reference>`];
}

module.exports = { recordFaults };

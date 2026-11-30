'use strict';

// ---------------------------------------------------------------------------
// The decided checklist's items suites' world and helpers
// (test-engine-decided-items.cjs, test-engine-decided-record-kept.cjs): the
// ledger suites' unit, a question asked on its note window and answered,
// the decision's and its question's short ids kept, and another unit with
// an asset of its own, everything committed through the engine, built once
// and copied; and the helpers over a copy — the checklist's marks and its
// show, the topic's entry stamp and its log.
// ---------------------------------------------------------------------------

const fs = require('fs');
const assert = require('node:assert');
const { ok, refusedPristine, writeState, readManifest, statePath, layout, commitOnState, fixtureFrom } = require('./engine-harness.cjs');
const { createManifest } = require('./discovery-test-utils.cjs');
const { UNIT, SESSION, MADE, NOTE, PHASES, ledgerHelpers } = require('./ledger-world.cjs');

const TOPIC = 'note-window';
const OTHER = 'billing';
const OTHERS = layout.assets(OTHER, 'rates.md');

/** The world's entries, by name. */
const made = { where: '', opens: '' };

const world = fixtureFrom('decided-items-', (template) => {
  createManifest(template, UNIT, { work_type: 'epic', phases: PHASES });
  createManifest(template, OTHER, {});
  const { write } = ledgerHelpers(() => template);
  made.where = write('ask', NOTE, [], { ...MADE, text: 'Where does a new note open?' }).id;
  made.opens = write('decide', NOTE, ['--answers', made.where], { ...MADE, text: 'Under the cursor.', why: 'A note follows the person.' }).id;
  const manifests = [UNIT, OTHER].map((unit) => [layout.manifest(unit), fs.readFileSync(statePath(template, layout.manifest(unit)), 'utf8')]);
  commitOnState(statePath(template), { ...Object.fromEntries(manifests), [OTHERS]: '# Rates\n' }, 'the units');
}, { kept: made });

/**
 * The helpers over the copy `dir()` names.
 * @param {() => string} dir
 */
function itemsHelpers(dir) {
  const { write } = ledgerHelpers(dir);

  /** An engine call in the conversation: its response. @param {string[]} argv */
  const run = (argv) => ok(dir(), argv, { env: SESSION });

  /** The decided checklist's item `item` marked as `verb` gives, with `flags`. @param {string} item @param {string[]} [flags] @param {'done'|'skip'} [verb] */
  const mark = (item, flags = [], verb = 'done') => run(['checklist', verb, 'decided', UNIT, TOPIC, item, ...flags]);

  /** A mark refused, writing and committing nothing: its error. @param {string} item @param {string[]} [flags] @param {'done'|'skip'} [verb] */
  const refused = (item, flags = [], verb = 'done') => refusedPristine(dir(), ['checklist', verb, 'decided', UNIT, TOPIC, item, ...flags], { env: SESSION }).error;

  /** The item's mark as the unit's manifest keeps it, but the time. @param {string} item */
  function markOf(item) {
    const { at, ...kept } = readManifest(dir(), UNIT).checklists.decided[TOPIC].items[item];
    assert.strictEqual(typeof at, 'string');
    return kept;
  }

  /** A question asked on `at` by Claude: its short id. @param {string} at @param {string} text */
  const asked = (at, text) => write('ask', at, [], { ...MADE, text }).id;

  /** A call of Claude's own on the topic: a question asked and answered by it, one move. @param {string} text */
  const ownCall = (text) => write('decide', NOTE, ['--answers', asked(NOTE, text)], { ...MADE, text: 'Yes.', why: 'It reads well.' });

  /** Claude's items but the closing pass marked done. */
  function markTheRest() {
    for (const item of ['decisions-entered', 'conflicts-read', 'findings-rerun', 'compliance', 'product-lines-shown']) mark(item);
  }

  /** The engine's `record-kept` as `checklist show` answers it. */
  const recordKept = () => run(['checklist', 'show', 'decided', UNIT, TOPIC]).items.find((/** @type {{key: string}} */ item) => item.key === 'record-kept');

  /** The topic first entered at `first`, and last at `at`, as `enter` stamps it. @param {string} first @param {string} [at] */
  const enteredAt = (first, at = first) => writeState(dir(), layout.cache(UNIT, 'discussion', TOPIC, 'entered.json'), JSON.stringify({ at, first }));

  /** The topic's entry stamp as kept. */
  const entry = () => JSON.parse(fs.readFileSync(statePath(dir(), layout.cache(UNIT, 'discussion', TOPIC, 'entered.json')), 'utf8'));

  /** The warnings `checklist show` answers. */
  const shownWarnings = () => run(['checklist', 'show', 'decided', UNIT, TOPIC]).warnings;

  /** The topic's log, written. @param {string} text */
  const logged = (text) => writeState(dir(), layout.doc(UNIT, 'discussion', TOPIC), `# Note window\n\n${text}\n`);

  return { write, run, mark, refused, markOf, asked, ownCall, markTheRest, recordKept, enteredAt, entry, shownWarnings, logged };
}

module.exports = { TOPIC, OTHERS, made, world, itemsHelpers };

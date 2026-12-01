'use strict';

//
// Tests for migration 082: every abandoned experiment holds when it was
// abandoned.
//
// Each abandoned record with no `abandoned_at` is given one from its own
// time, never later than the abandonment — its approval's day, else its
// unit's creation day, else the epoch, at midnight UTC — every other record
// and field kept in the engine's serialisation; one update per changed unit;
// the skips (no repository, no state, nothing to give); idempotency; the
// malformed-manifest guard; and the run from a project in a subfolder of
// the repository, whose state is the main checkout's.
//
// Layer: migration. World: a plain git repository per test, in a temp folder.
//

require('./hermetic-env.cjs');

const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const { initRepo } = require('./engine-harness.cjs');
const { useTempFolder } = require('./discovery-test-utils.cjs');
const MIGRATION = require('../../skills/ledger-migrate/scripts/migrations/082-experiment-abandoned-at.cjs');

const folder = useTempFolder('migration-082-');
const ABANDONED_AT = '2026-11-20T14:03:11.000Z';

/** The migration run from `dir`: what it reported. @param {string} dir */
function run(dir) {
  const counts = { updates: 0, skips: 0 };
  MIGRATION.run({ projectDir: dir, reportUpdate: () => { counts.updates += 1; }, reportSkip: () => { counts.skips += 1; } });
  return counts;
}

/** @param {unknown} value */
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

/** The unit `name`'s manifest file in the repository at `root`. @param {string} root @param {string} name */
const manifestPath = (root, name) => path.join(root, '.ledger', name, 'manifest.json');

/** The unit `name` written in the repository at `root`, as `manifest` or the text given. @param {string} root @param {string} name @param {unknown} manifest */
function writeUnit(root, name, manifest) {
  fs.mkdirSync(path.dirname(manifestPath(root, name)), { recursive: true });
  fs.writeFileSync(manifestPath(root, name), typeof manifest === 'string' ? manifest : json(manifest));
}

/** The unit `name`'s manifest text. @param {string} root @param {string} name */
const readText = (root, name) => fs.readFileSync(manifestPath(root, name), 'utf8');

/**
 * An epic whose series hold an abandoned record approved first, one never
 * approved, one that holds when already, a concluded one and one running.
 * @param {Record<string, unknown>} [more] the unit's fields over these
 */
function epic(more = {}) {
  return {
    name: 'lab',
    work_type: 'epic',
    status: 'in-progress',
    created: '2026-10-02',
    phases: {
      discussion: { items: { timing: { status: 'in-progress' }, layout: { status: 'in-progress' } } },
      experiment: { items: {
        timing: { status: 'in-progress', experiments: {
          E1: { slug: 'tick-rate', status: 'abandoned', reason: 'Measured the wrong clock.', approved: '2026-10-14', question: 'q1' },
          E2: { slug: 'drift', status: 'abandoned', reason: 'The topic was cancelled.' },
          E3: { slug: 'jitter', status: 'running', question: 'q2' },
        } },
        layout: { status: 'completed', experiments: {
          E1: { slug: 'grid', status: 'abandoned', reason: 'Superseded.', abandoned_at: ABANDONED_AT },
          E2: { slug: 'flow', status: 'concluded', verdict: 'Flow wins.' },
        } },
      } },
    },
    ...more,
  };
}

/** `manifest` with each record named given `abandoned_at`. @param {any} manifest @param {[string, string, string][]} given topic, id, instant */
function withGiven(manifest, given) {
  const copy = structuredClone(manifest);
  for (const [topic, id, at] of given) copy.phases.experiment.items[topic].experiments[id].abandoned_at = at;
  return copy;
}

describe('migration 082: every abandoned experiment holds when it was abandoned', () => {
  it('gives each abandoned record lacking it its approval\'s day, else its unit\'s creation day, at midnight UTC — never later than the abandonment — and leaves a record that holds one, a concluded one, a running one and every other field as they were, one update for the unit', () => {
    const root = initRepo(folder());
    writeUnit(root, 'lab', epic());

    const counts = run(root);

    assert.deepStrictEqual([counts, readText(root, 'lab')], [
      { updates: 1, skips: 0 },
      json(withGiven(epic(), [['timing', 'E1', '2026-10-14T00:00:00.000Z'], ['timing', 'E2', '2026-10-02T00:00:00.000Z']])),
    ]);
  });

  it('gives a record the epoch where neither it nor its unit holds a day, a malformed day counted as none', () => {
    const root = initRepo(folder());
    const unit = epic({ created: 'early October' });
    unit.phases.experiment.items.timing.experiments.E1.approved = '2026-13-45';
    writeUnit(root, 'lab', unit);

    run(root);

    assert.strictEqual(readText(root, 'lab'), json(withGiven(unit, [['timing', 'E1', '1970-01-01T00:00:00.000Z'], ['timing', 'E2', '1970-01-01T00:00:00.000Z']])));
  });

  it('runs once: a second run finds every abandoned record holding it and skips, writing nothing', () => {
    const root = initRepo(folder());
    writeUnit(root, 'lab', epic());
    run(root);
    const first = readText(root, 'lab');

    assert.deepStrictEqual([run(root), readText(root, 'lab')], [{ updates: 0, skips: 1 }, first]);
  });

  it('updates once per unit it changes, leaving a unit with nothing to give, a manifest that does not parse, a folder with none and the state\'s own folders alone', () => {
    const root = initRepo(folder());
    writeUnit(root, 'lab', epic());
    writeUnit(root, 'bench', epic({ name: 'bench' }));
    const settled = json({ name: 'quiet', work_type: 'feature', phases: { discussion: { items: { quiet: { status: 'in-progress' } } } } });
    writeUnit(root, 'quiet', settled);
    writeUnit(root, 'broken', '{ not json');
    writeUnit(root, '.cache', epic({ name: '.cache' }));
    fs.mkdirSync(path.join(root, '.ledger', 'empty'));

    const counts = run(root);

    assert.deepStrictEqual([counts, readText(root, 'quiet'), readText(root, 'broken'), readText(root, '.cache')], [{ updates: 2, skips: 0 }, settled, '{ not json', json(epic({ name: '.cache' }))]);
  });

  it('reads the state from the main checkout when the project is a subfolder of it', () => {
    const root = initRepo(folder());
    writeUnit(root, 'lab', epic());
    const project = path.join(root, 'apps', 'web');
    fs.mkdirSync(project, { recursive: true });

    assert.deepStrictEqual([run(project), JSON.parse(readText(root, 'lab')).phases.experiment.items.timing.experiments.E2.abandoned_at], [{ updates: 1, skips: 0 }, '2026-10-02T00:00:00.000Z']);
  });

  it('skips a folder in no repository, and a repository with no state', () => {
    const loose = path.join(folder(), 'loose');
    fs.mkdirSync(loose);
    const root = initRepo(path.join(folder(), 'repo'));

    assert.deepStrictEqual([run(loose), run(root)], [{ updates: 0, skips: 1 }, { updates: 0, skips: 1 }]);
  });
});

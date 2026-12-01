'use strict';

// ---------------------------------------------------------------------------
// `engine manifest` — the manifest field surface (domain/fields.cjs).
//
// Pins the ruled output split: reads (get/exists/list/key-of) print
// bare stdout with the `Error: …` stderr exit-code convention (2 = expected
// miss); mutations (set/push/pull/delete) answer with the engine's one-line
// JSON response and fail as {ok:false} stderr exit 1. Then the batched set
// under the writer lock, `apply`, the two set grammars, and the guards on
// the vocabulary and the phases tree.
// The shell suite (test-engine-manifest.sh) drives much of the same surface
// through the CLI; where the two overlap, this file is the home.
//
// Layer: verb. World: a plain temp project per test (setupFixture).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const { setupFixture, cleanupFixture } = require('./discovery-test-utils.cjs');
const harness = require('./engine-harness.cjs');

const { ENGINE } = harness;

/** The raw answer — this suite asserts on exit codes and both streams. */
const run = (dir, args) => harness.call(dir, ['manifest', ...args]);

/** Success path: returns raw stdout. */
const runOk = (dir, args) => harness.output(dir, ['manifest', ...args]);

/** Mutation success: returns the parsed one-line JSON response. */
const runJson = (dir, args) => harness.ok(dir, ['manifest', ...args]);

/** Mutation failure: exit 1, {ok:false} JSON on stderr, empty stdout. */
const runFails = (dir, args) => harness.refuses(dir, ['manifest', ...args]);

/** @param {string} dir @param {string} name @param {string} workType */
function writeWorkUnit(dir, name, workType, extra = {}) {
  const wuDir = path.join(dir, '.ledger', name);
  fs.mkdirSync(wuDir, { recursive: true });
  fs.writeFileSync(path.join(wuDir, 'manifest.json'), JSON.stringify({
    name,
    work_type: workType,
    status: 'in-progress',
    created: '2026-07-01',
    description: 'Fixture',
    phases: {},
    ...extra,
  }, null, 2) + '\n');
  const projPath = path.join(dir, '.ledger', 'manifest.json');
  const proj = fs.existsSync(projPath) ? JSON.parse(fs.readFileSync(projPath, 'utf8')) : {};
  proj.work_units = proj.work_units || {};
  proj.work_units[name] = { work_type: workType };
  fs.writeFileSync(projPath, JSON.stringify(proj, null, 2) + '\n');
}

function readWorkUnit(dir, name) {
  return JSON.parse(fs.readFileSync(path.join(dir, '.ledger', name, 'manifest.json'), 'utf8'));
}

describe('engine manifest — reads keep the CLI stdout contract', () => {
  let dir;
  beforeEach(() => { dir = setupFixture('engine-fields-'); });
  afterEach(() => { cleanupFixture(dir); });

  it('get: scalar raw, subtree pretty JSON, missing path empty exit 0', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    assert.strictEqual(runOk(dir, ['get', 'auth', 'status']), 'in-progress\n');
    const manifest = readWorkUnit(dir, 'auth');
    assert.strictEqual(runOk(dir, ['get', 'auth']), JSON.stringify(manifest, null, 2) + '\n');

    const missing = run(dir, ['get', 'auth', 'no.such.path']);
    assert.strictEqual(missing.code, 0);
    assert.strictEqual(missing.stdout, '');
    const ghost = run(dir, ['get', 'ghost']);
    assert.strictEqual(ghost.code, 0);
    assert.strictEqual(ghost.stdout, '');
  });

  it('exists: true/false on stdout, always exit 0', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    for (const [args, expected] of [
      [['exists', 'auth'], 'true\n'],
      [['exists', 'auth', 'work_type'], 'true\n'],
      [['exists', 'auth', 'nope'], 'false\n'],
      [['exists', 'ghost'], 'false\n'],
      [['exists', 'ghost', 'work_type'], 'false\n'],
    ]) {
      const res = run(dir, args);
      assert.strictEqual(res.code, 0, args.join(' '));
      assert.strictEqual(res.stdout, expected, args.join(' '));
    }
  });

  it('list: [] without .ledger, full manifests with filters', () => {
    assert.strictEqual(runOk(dir, ['list']), '[]\n');
    writeWorkUnit(dir, 'auth', 'feature');
    writeWorkUnit(dir, 'payments', 'epic');
    const all = JSON.parse(runOk(dir, ['list']));
    assert.deepStrictEqual(all.map(m => m.name).sort(), ['auth', 'payments']);
    const epics = JSON.parse(runOk(dir, ['list', '--work-type', 'epic']));
    assert.deepStrictEqual(epics.map(m => m.name), ['payments']);
  });

  it('key-of: bare key on stdout; a missing value is an expected miss (exit 2)', () => {
    writeWorkUnit(dir, 'auth', 'feature', {
      phases: { implementation: { items: { auth: { task_map: { 'auth-1-1': 'tick-abc' } } } } },
    });
    assert.strictEqual(runOk(dir, ['key-of', 'auth.implementation.auth', 'task_map', 'tick-abc']), 'auth-1-1\n');
    const miss = run(dir, ['key-of', 'auth.implementation.auth', 'task_map', 'tick-zzz']);
    assert.strictEqual(miss.code, 2);
    assert.match(miss.stderr, /^Error: Value "tick-zzz" not found/);
  });

  it('read errors keep the CLI convention: Error: line on stderr, never JSON', () => {
    const res = run(dir, ['get', 'auth.cooking.soup', 'status']);
    assert.strictEqual(res.code, 1);
    assert.match(res.stderr, /^Error: Invalid phase "cooking"/);
    assert.ok(!res.stderr.includes('"ok"'));
  });

  it('a reader closing the pipe early (| head -1) exits cleanly — no EPIPE stack', () => {
    // A large multi-line read so `head -1` closes stdout mid-write.
    const big = { name: 'auth', work_type: 'feature', status: 'in-progress', phases: {} };
    for (let i = 0; i < 5000; i++) big['field' + i] = 'value ' + i;
    const wuDir = path.join(dir, '.ledger', 'auth');
    fs.mkdirSync(wuDir, { recursive: true });
    fs.writeFileSync(path.join(wuDir, 'manifest.json'), JSON.stringify(big, null, 2) + '\n');

    const res = spawnSync('sh', ['-c', `node '${ENGINE}' manifest get auth | head -1`], { cwd: dir, encoding: 'utf8' });
    assert.strictEqual(res.stdout, '{\n');
    assert.doesNotMatch(res.stderr, /EPIPE|ERR_STREAM|engine\.cjs:/);
  });
});

describe('engine manifest — mutations answer with the engine JSON contract', () => {
  let dir;
  beforeEach(() => { dir = setupFixture('engine-fields-'); });
  afterEach(() => { cleanupFixture(dir); });

  it('set: one-line JSON listing what was written', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    const res = runJson(dir, ['set', 'auth.discussion.auth', 'status', 'completed']);
    assert.deepStrictEqual(res, { ok: true, path: 'auth.discussion.auth', set: { status: 'completed' } });
    assert.strictEqual(readWorkUnit(dir, 'auth').phases.discussion.items.auth.status, 'completed');
  });

  it('set batches <field>=<value> pairs: one write, one response listing all fields', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    const res = runJson(dir, ['set', 'auth', 'status=completed', 'completed_at=2026-07-18', 'reviewed=true']);
    assert.deepStrictEqual(res.set, { status: 'completed', completed_at: '2026-07-18', reviewed: true });
    const manifest = readWorkUnit(dir, 'auth');
    assert.strictEqual(manifest.status, 'completed');
    assert.strictEqual(manifest.completed_at, '2026-07-18');
    assert.strictEqual(manifest.reviewed, true);
  });

  it('batch values split on the FIRST = only', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    runJson(dir, ['set', 'auth', 'note=plain', 'formula=a=b=c']);
    assert.strictEqual(readWorkUnit(dir, 'auth').formula, 'a=b=c');
  });

  it('a refused value fails the whole batch — nothing written', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    const err = runFails(dir, ['set', 'auth', 'description=updated', 'status=bogus']);
    assert.match(err.error, /Invalid status "bogus"/);
    assert.strictEqual(readWorkUnit(dir, 'auth').description, 'Fixture', 'batch must be all-or-nothing');
  });

  it('schema validation is unchanged: statuses, work types', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    assert.match(runFails(dir, ['set', 'auth.discussion.auth', 'status', 'concluded']).error, /Invalid status/);
    assert.match(runFails(dir, ['set', 'auth', 'work_type', 'saga']).error, /Invalid work_type/);
    assert.strictEqual(runFails(dir, ['set', 'auth.discovery.topic', 'status', 'in-progress']).error,
      'Phase "discovery" items carry no status field — lifecycle is computed at render time; create map items with `engine topic add`');
    assert.match(runFails(dir, ['set', 'ghost', 'status', 'completed']).error, /Work unit "ghost" not found/);
  });

  it('a typed field refuses NON-string values — number, boolean, ~→null, object bypass nothing', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    // The JSON-parsed value is a number/boolean/null/object here, not a string:
    // the guard must refuse each just as it refuses a bad string.
    assert.match(runFails(dir, ['set', 'auth', 'status', '123']).error, /Invalid status 123\b/);
    assert.match(runFails(dir, ['set', 'auth', 'status', 'true']).error, /Invalid status true\b/);
    assert.match(runFails(dir, ['set', 'auth', 'status', '~']).error, /Invalid status null\b/);
    assert.match(runFails(dir, ['set', 'auth', 'work_type', '42']).error, /Invalid work_type 42\b/);
    assert.match(runFails(dir, ['set', 'auth.discussion.auth', 'status', '3']).error, /Invalid status 3 for phase "discussion"/);
    // None of the refused writes touched the manifest.
    const m = readWorkUnit(dir, 'auth');
    assert.strictEqual(m.status, 'in-progress');
    assert.strictEqual(m.work_type, 'feature');
  });

  it('a NON-string status inside a batch fails the whole batch — nothing written', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    const err = runFails(dir, ['set', 'auth', 'description=updated', 'status=99']);
    assert.match(err.error, /Invalid status 99\b/);
    assert.strictEqual(readWorkUnit(dir, 'auth').description, 'Fixture', 'batch must be all-or-nothing');
  });

  it('UNtyped fields still accept non-string values — counters, ~→null pointers, task maps', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    assert.strictEqual(runJson(dir, ['set', 'auth.implementation.auth', 'fix_attempts', '3']).set.fix_attempts, 3);
    assert.strictEqual(runJson(dir, ['set', 'auth.implementation.auth', 'current_task', '~']).set.current_task, null);
    assert.deepStrictEqual(runJson(dir, ['set', 'auth.implementation.auth', 'task_map', '{"a":"b"}']).set.task_map, { a: 'b' });
    const item = readWorkUnit(dir, 'auth').phases.implementation.items.auth;
    assert.strictEqual(item.fix_attempts, 3);
    assert.strictEqual(item.current_task, null);
  });

  it('push: appends (creating the array) and reports the new length', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    const first = runJson(dir, ['push', 'auth', 'tags', 'v1']);
    assert.deepStrictEqual(first, { ok: true, path: 'auth', field: 'tags', pushed: 'v1', length: 1 });
    const second = runJson(dir, ['push', 'auth', 'tags', 'v2']);
    assert.strictEqual(second.length, 2);
    assert.deepStrictEqual(readWorkUnit(dir, 'auth').tags, ['v1', 'v2']);
    assert.match(runFails(dir, ['push', 'auth', 'status', 'x']).error, /not an array/);
  });

  it('push failure releases the lock (the old CLI leaked it)', () => {
    writeWorkUnit(dir, 'auth', 'feature');
    runFails(dir, ['push', 'auth', 'status', 'x']);
    assert.ok(!fs.existsSync(path.join(dir, '.ledger/auth/.lock')), 'no lock left behind on a failed mutation');
  });

  it('pull: removed true with new length, removed false on any no-op', () => {
    writeWorkUnit(dir, 'auth', 'feature', { tags: ['v1', 'v2'] });
    const hit = runJson(dir, ['pull', 'auth', 'tags', 'v1']);
    assert.deepStrictEqual(hit, { ok: true, path: 'auth', field: 'tags', removed: true, length: 1 });
    const missValue = runJson(dir, ['pull', 'auth', 'tags', 'v9']);
    assert.deepStrictEqual(missValue, { ok: true, path: 'auth', field: 'tags', removed: false, length: 1 });
    const missField = runJson(dir, ['pull', 'auth', 'nope', 'v1']);
    assert.deepStrictEqual(missField, { ok: true, path: 'auth', field: 'nope', removed: false, length: null });
  });

  it('pull matches object entries by deep equality', () => {
    writeWorkUnit(dir, 'auth', 'feature', {
      imports: [{ path: 'imports/seed.md', imported_at: '2026-05-09T10:00:00Z' }],
    });
    const res = runJson(dir, ['pull', 'auth', 'imports', '{"path":"imports/seed.md","imported_at":"2026-05-09T10:00:00Z"}']);
    assert.strictEqual(res.removed, true);
    assert.deepStrictEqual(readWorkUnit(dir, 'auth').imports, []);
  });

  it('delete: JSON on success, {ok:false} exit 1 on a missing path', () => {
    writeWorkUnit(dir, 'auth', 'feature', { extra: { a: 1 } });
    const res = runJson(dir, ['delete', 'auth', 'extra.a']);
    assert.deepStrictEqual(res, { ok: true, path: 'auth', field: 'extra.a', deleted: true });
    assert.match(runFails(dir, ['delete', 'auth', 'extra.a']).error, /not found/);
  });

  it('delete on an array index splices — no null hole left behind', () => {
    writeWorkUnit(dir, 'auth', 'feature', { imports: ['a.md', { path: 'b.md' }, 'c.md'] });
    const res = runJson(dir, ['delete', 'auth', 'imports.0']);
    assert.deepStrictEqual(res, { ok: true, path: 'auth', field: 'imports.0', deleted: true });
    // The element is gone AND the array closed up — the classic `delete arr[0]`
    // would leave [null, {...}, "c.md"].
    assert.deepStrictEqual(readWorkUnit(dir, 'auth').imports, [{ path: 'b.md' }, 'c.md']);
  });

  it('delete on an out-of-range or non-numeric array segment is a miss, not a hole', () => {
    writeWorkUnit(dir, 'auth', 'feature', { imports: ['a.md', 'b.md'] });
    assert.match(runFails(dir, ['delete', 'auth', 'imports.5']).error, /not found/);
    assert.match(runFails(dir, ['delete', 'auth', 'imports.foo']).error, /not found/);
    assert.deepStrictEqual(readWorkUnit(dir, 'auth').imports, ['a.md', 'b.md']);
  });

  it('project routing: set/push/pull/delete against the project manifest', () => {
    const set = runJson(dir, ['set', 'project.defaults.plan_format', 'tick']);
    assert.deepStrictEqual(set, { ok: true, path: 'project', set: { 'defaults.plan_format': 'tick' } });
    assert.strictEqual(runOk(dir, ['get', 'project.defaults.plan_format']), 'tick\n');

    const push = runJson(dir, ['push', 'project.defaults.project_skills', 'skill-a']);
    assert.strictEqual(push.length, 1);
    const pull = runJson(dir, ['pull', 'project.defaults.project_skills', 'skill-a']);
    assert.strictEqual(pull.removed, true);

    const del = runJson(dir, ['delete', 'project.defaults.plan_format']);
    assert.deepStrictEqual(del, { ok: true, path: 'project', field: 'defaults.plan_format', deleted: true });
    assert.strictEqual(run(dir, ['exists', 'project.defaults.plan_format']).stdout, 'false\n');
  });

  it('refuses set, push, pull and delete on the project\'s project_id, or under it, leaving the manifest as it was: the engine mints it with the state, and it never changes (16.13.5)', () => {
    const file = path.join(dir, '.ledger', 'manifest.json');
    const before = fs.readFileSync(file, 'utf8');
    for (const args of [['set', 'project.project_id', 'another'], ['set', 'project.project_id.part', 'x'], ['push', 'project.project_id', 'x'], ['pull', 'project.project_id', 'x'], ['delete', 'project.project_id']]) {
      assert.strictEqual(runFails(dir, args).error, 'project_id is the engine\'s own: it mints it as it creates the state, and it never changes', args.join(' '));
    }
    assert.strictEqual(fs.readFileSync(file, 'utf8'), before);
    assert.strictEqual(runOk(dir, ['get', 'project.project_id']), `${JSON.parse(before).project_id}\n`);
  });

  it('retired CLI commands and unknown sub-verbs refuse with the generic usage', () => {
    for (const verb of ['init', 'init-phase', 'project', 'create-discovery-topic', 'frobnicate']) {
      const err = runFails(dir, [verb]);
      assert.match(err.error, /Usage: engine manifest <get\|set\|push\|pull\|delete\|apply\|exists\|list\|key-of>/);
    }
  });
});

describe('engine manifest — the batched set holds the work-unit lock', () => {
  let dir;
  beforeEach(() => { dir = setupFixture('engine-fields-'); });
  afterEach(() => { cleanupFixture(dir); });

  it('a held writer lock blocks a batched set until released — nothing lands early, everything lands together', (t) => {
    writeWorkUnit(dir, 'auth', 'feature', { phases: { discussion: { items: { auth: { status: 'in-progress' } } } } });
    const lock = harness.holdLock(path.join(dir, '.ledger/.lock'));
    const item = () => JSON.parse(fs.readFileSync(path.join(dir, '.ledger/auth/manifest.json'), 'utf8')).phases.discussion.items.auth;
    /** @type {unknown[]} */
    const whileHeld = [];
    // The peer lets go at the set's second attempt: it found the lock held, and waited.
    const attempts = harness.lockAttempts(t, lock, (taken) => {
      whileHeld.push(item().review_cycle);
      if (taken === 2) fs.unlinkSync(lock);
    });

    const res = runJson(dir, ['set', 'auth.discussion.auth', 'review_cycle=2', 'date=2026-07-18']);

    assert.deepStrictEqual(attempts, ['taken', 'taken', 'made']);
    assert.deepStrictEqual(whileHeld, [undefined, undefined], 'no field lands while the lock is held');
    assert.strictEqual(res.ok, true);
    assert.deepStrictEqual([item().review_cycle, item().date], [2, '2026-07-18']);
    assert.ok(!fs.existsSync(lock), 'lock released after the batch');
  });
});

describe('engine manifest apply — the batch form of set/delete (D7)', () => {
  let dir;
  beforeEach(() => {
    dir = setupFixture('manifest-apply-');
    writeWorkUnit(dir, 'payments', 'epic', {
      phases: {
        specification: { items: {
          'stale-group': { status: 'in-progress', sources: { alpha: { status: 'pending' } } },
          anchor: { status: 'in-progress', sources: { alpha: { status: 'incorporated' } } },
        } },
        implementation: { items: { portal: { status: 'in-progress', external_dependencies: { billing: { state: 'unresolved', description: 'invoice ids' } } } } },
      },
    });
  });
  afterEach(() => cleanupFixture(dir));

  function payload(ops) {
    const p = path.join(dir, 'ops.json');
    fs.writeFileSync(p, JSON.stringify(ops));
    return p;
  }

  it('refuses set, push, pull, delete and apply on the unit\'s landing record, or under it, the manifest byte-unchanged: the land verbs write it (landing-record.cjs)', () => {
    const file = path.join(dir, '.ledger', 'payments', 'manifest.json');
    const before = fs.readFileSync(file, 'utf8');
    const refusal = '"landings" is the engine\'s own landing record: a land verb writes it as it lands a task, and a verb acting on a landing as it reads one made by hand';
    for (const args of [
      ['set', 'payments', 'landings.payments-1-1', '{}'],
      ['push', 'payments', 'landings', 'x'],
      ['pull', 'payments', 'landings', 'x'],
      ['delete', 'payments', 'landings'],
      ['apply', 'payments', '--file', payload([{ op: 'set', path: 'payments', fields: { 'landings.payments-1-1.x.by': 'read' } }])],
      ['apply', 'payments', '--file', payload([{ op: 'delete', path: 'payments', field: 'landings.payments-1-1' }])],
    ]) {
      assert.strictEqual(runFails(dir, args).error, refusal, args.join(' '));
    }
    assert.strictEqual(fs.readFileSync(file, 'utf8'), before);
  });

  it('refuses set, push, pull, delete and apply on the pull requests the unit\'s cancel closed, or under them, the manifest byte-unchanged: the cancel writes them (18.3.9)', () => {
    const file = path.join(dir, '.ledger', 'payments', 'manifest.json');
    const before = fs.readFileSync(file, 'utf8');
    const refusal = '"closed_by_cancel" is the engine\'s own: the unit\'s cancel writes it as it closes the unit\'s pull requests, and every landing after reads them as none while they stay closed';
    for (const args of [
      ['set', 'payments', 'closed_by_cancel.0.lib', '[]'],
      ['push', 'payments', 'closed_by_cancel', 'x'],
      ['delete', 'payments', 'closed_by_cancel'],
      ['apply', 'payments', '--file', payload([{ op: 'set', path: 'payments', fields: { 'closed_by_cancel.0.ext': '["1"]' } }])],
    ]) {
      assert.strictEqual(runFails(dir, args).error, refusal, args.join(' '));
    }
    assert.strictEqual(fs.readFileSync(file, 'utf8'), before);
  });

  it('refuses set, push, pull, delete and apply on the unit\'s own branch, build.branch, or on build whole, the manifest byte-unchanged: the first phase start\'s close writes it (7.2.35)', () => {
    const file = path.join(dir, '.ledger', 'payments', 'manifest.json');
    const before = fs.readFileSync(file, 'utf8');
    const refusal = '"build.branch" is the engine\'s own: the first phase start\'s close of the build writes it as it makes the unit\'s branch, and it never changes';
    for (const args of [
      ['set', 'payments', 'build.branch', 'feat/payments'],
      ['set', 'payments', 'build', '{"position":"auto"}'],
      ['push', 'payments', 'build.branch', 'x'],
      ['pull', 'payments', 'build.branch', 'x'],
      ['delete', 'payments', 'build.branch'],
      ['delete', 'payments', 'build'],
      ['apply', 'payments', '--file', payload([{ op: 'set', path: 'payments', fields: { 'build.branch': 'feat/payments' } }])],
      ['apply', 'payments', '--file', payload([{ op: 'delete', path: 'payments', field: 'build' }])],
    ]) {
      assert.strictEqual(runFails(dir, args).error, refusal, args.join(' '));
    }
    assert.strictEqual(fs.readFileSync(file, 'utf8'), before);
  });

  it('order refuses the push route — a scalar never becomes an array', () => {
    const err = runFails(dir, ['push', 'payments.specification.anchor', 'order', '3']);
    assert.match(err.error, /order is a scalar — use `manifest set`/);
  });

  it('order is guarded: a quoted or non-positive value refuses, an integer lands', () => {
    const bad = runFails(dir, ['apply', 'payments', '--file', payload([
      { op: 'set', path: 'payments.specification.anchor', fields: { order: '1' } },
    ])]);
    assert.match(bad.error, /Invalid order "1" — must be a positive integer/);
    const zero = runFails(dir, ['apply', 'payments', '--file', payload([
      { op: 'set', path: 'payments.specification.anchor', fields: { order: 0 } },
    ])]);
    assert.match(zero.error, /Invalid order 0/);
    const res = runJson(dir, ['apply', 'payments', '--file', payload([
      { op: 'set', path: 'payments.specification.anchor', fields: { order: 2 } },
    ])]);
    assert.strictEqual(res.applied, 1);
    assert.strictEqual(readWorkUnit(dir, 'payments').phases.specification.items.anchor.order, 2);
  });

  it('applies mixed set and delete ops across dotpaths in one call', () => {
    const file = payload([
      { op: 'set', path: 'payments.implementation.portal', fields: { 'external_dependencies.billing.state': 'resolved', 'external_dependencies.billing.internal_id': 'billing-1-2' } },
      { op: 'set', path: 'payments.specification.anchor', fields: { 'sources.beta.status': 'pending' } },
      { op: 'delete', path: 'payments.specification', field: 'items.stale-group' },
    ]);
    const res = runJson(dir, ['apply', 'payments', '--file', file]);
    assert.strictEqual(res.applied, 3);
    assert.deepStrictEqual(res.ops[2], { path: 'payments.specification', deleted: 'items.stale-group' });
    const m = readWorkUnit(dir, 'payments');
    assert.strictEqual(m.phases.implementation.items.portal.external_dependencies.billing.state, 'resolved');
    assert.strictEqual(m.phases.implementation.items.portal.external_dependencies.billing.internal_id, 'billing-1-2');
    assert.strictEqual(m.phases.specification.items.anchor.sources.beta.status, 'pending');
    assert.strictEqual(m.phases.specification.items['stale-group'], undefined);
  });

  it('a cancelled item takes no status write — set, batch, and apply refuse it, nothing written', () => {
    const m = readWorkUnit(dir, 'payments');
    m.phases.specification.items.dropped = { status: 'cancelled', previous_status: 'completed', previous_order: 1, sources: { beta: { status: 'incorporated' } } };
    fs.writeFileSync(path.join(dir, '.ledger', 'payments', 'manifest.json'), JSON.stringify(m, null, 2) + '\n');
    const refusal = /specification item "dropped" is cancelled — reactivate it instead \(engine topic reactivate\)/;
    assert.match(runFails(dir, ['set', 'payments.specification.dropped', 'status', 'in-progress']).error, refusal);
    assert.match(runFails(dir, ['set', 'payments.specification.dropped', 'status=in-progress', 'sources.gamma.status=pending']).error, refusal);
    assert.match(runFails(dir, ['apply', 'payments', '--file', payload([
      { op: 'set', path: 'payments.implementation.portal', fields: { 'external_dependencies.billing.state': 'resolved' } },
      { op: 'set', path: 'payments.specification.dropped', fields: { status: 'in-progress', 'sources.gamma.status': 'pending' } },
    ])]).error, refusal);
    const after = readWorkUnit(dir, 'payments');
    assert.deepStrictEqual(after.phases.specification.items.dropped,
      { status: 'cancelled', previous_status: 'completed', previous_order: 1, sources: { beta: { status: 'incorporated' } } }, 'the stash survives');
    assert.strictEqual(after.phases.implementation.items.portal.external_dependencies.billing.state, 'unresolved', 'the refused batch wrote nothing');
    // Fields other than status stay writable — the item is inert, not sealed.
    runJson(dir, ['set', 'payments.specification.dropped', 'sources.beta.status', 'pending']);
    assert.strictEqual(readWorkUnit(dir, 'payments').phases.specification.items.dropped.sources.beta.status, 'pending');
  });

  it('a cancelled item takes no delete either — the whole item, a field of it, and an apply delete op refuse, the manifest byte-unchanged', () => {
    const m = readWorkUnit(dir, 'payments');
    m.phases.specification.items.dropped = { status: 'cancelled', previous_status: 'completed', previous_order: 1, sources: { beta: { status: 'incorporated' } } };
    m.phases.discussion = { items: { shelved: { status: 'cancelled', previous_status: 'completed' } } };
    const manifestPath = path.join(dir, '.ledger', 'payments', 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(m, null, 2) + '\n');
    const before = fs.readFileSync(manifestPath, 'utf8');
    const refusal = /specification item "dropped" is cancelled — reactivate it instead \(engine topic reactivate\)/;
    assert.match(runFails(dir, ['delete', 'payments.specification', 'items.dropped']).error, refusal);
    assert.match(runFails(dir, ['delete', 'payments.specification.dropped', 'previous_order']).error, refusal);
    assert.match(runFails(dir, ['delete', 'payments.specification.dropped', 'sources.beta']).error, refusal);
    // The address names the unit that frees the item — discovery for a
    // discussion item.
    assert.match(runFails(dir, ['delete', 'payments.discussion', 'items.shelved']).error,
      /discussion item "shelved" is cancelled — reactivate it instead \(engine topic reactivate payments discovery shelved\)/);
    assert.match(runFails(dir, ['apply', 'payments', '--file', payload([
      { op: 'set', path: 'payments.implementation.portal', fields: { 'external_dependencies.billing.state': 'resolved' } },
      { op: 'delete', path: 'payments.specification', field: 'items.dropped' },
    ])]).error, refusal);
    assert.strictEqual(fs.readFileSync(manifestPath, 'utf8'), before, 'nothing written');
    // A live item's fields still delete — the guard is the cancelled state, not the phase.
    runJson(dir, ['delete', 'payments.specification.anchor', 'sources.alpha']);
    assert.strictEqual(readWorkUnit(dir, 'payments').phases.specification.items.anchor.sources.alpha, undefined);
  });

  it('a postponed item takes no status write and no delete either — the refusal names the roadmap', () => {
    const m = readWorkUnit(dir, 'payments');
    m.phases.discussion = { items: { shelved: { status: 'postponed', previous_status: 'in-progress' } } };
    const manifestPath = path.join(dir, '.ledger', 'payments', 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(m, null, 2) + '\n');
    const before = fs.readFileSync(manifestPath, 'utf8');
    const refusal = /discussion item "shelved" is postponed — pull it forward from the roadmap instead/;
    assert.match(runFails(dir, ['set', 'payments.discussion.shelved', 'status', 'in-progress']).error, refusal);
    assert.match(runFails(dir, ['delete', 'payments.discussion', 'items.shelved']).error, refusal);
    assert.match(runFails(dir, ['delete', 'payments.discussion.shelved', 'previous_status']).error, refusal);
    assert.strictEqual(fs.readFileSync(manifestPath, 'utf8'), before, 'nothing written');
  });

  it('a failing delete aborts the whole batch — earlier sets do not persist', () => {
    const file = payload([
      { op: 'set', path: 'payments.implementation.portal', fields: { 'external_dependencies.billing.state': 'resolved' } },
      { op: 'delete', path: 'payments.specification', field: 'items.no-such-item' },
    ]);
    const err = runFails(dir, ['apply', 'payments', '--file', file]);
    assert.match(err.error, /nothing was applied/);
    const m = readWorkUnit(dir, 'payments');
    assert.strictEqual(m.phases.implementation.items.portal.external_dependencies.billing.state, 'unresolved', 'set from op 1 must not persist');
  });

  it('validates every op loudly before writing, naming the entry', () => {
    const cases = [
      [[{ op: 'merge', path: 'payments' }], /op 1 — "op" must be "set" or "delete"/],
      [[{ op: 'set', path: 'project.defaults', fields: { x: 1 } }], /op 1 — "path" must be/],
      [[{ op: 'set', path: 'other-unit.implementation.x', fields: { a: 1 } }], /op 1 — path "other-unit\.implementation\.x" is outside work unit "payments"/],
      [[{ op: 'set', path: 'payments.implementation.portal', fields: {} }], /op 1 — "fields" must be a non-empty object/],
      [[{ op: 'set', path: 'payments.implementation.portal', fields: { status: 'nonsense' } }], /Invalid status/],
      [[{ op: 'delete', path: 'payments.implementation.portal', field: '' }], /op 1 — "field" must be a non-empty field path/],
    ];
    for (const [ops, re] of cases) {
      const err = runFails(dir, ['apply', 'payments', '--file', payload(ops)]);
      assert.match(err.error, re);
    }
    const m = readWorkUnit(dir, 'payments');
    assert.strictEqual(m.phases.implementation.items.portal.status, 'in-progress', 'nothing persisted across refused batches');
  });

  it('values are native JSON — null is null, objects and numbers land typed', () => {
    const file = payload([
      { op: 'set', path: 'payments.implementation.portal', fields: { task: null, phase: 3, task_map: {} } },
    ]);
    runJson(dir, ['apply', 'payments', '--file', file]);
    const item = readWorkUnit(dir, 'payments').phases.implementation.items.portal;
    assert.strictEqual(item.task, null);
    assert.strictEqual(item.phase, 3);
    assert.deepStrictEqual(item.task_map, {});
  });

  it('is loud on a missing or malformed payload and a missing work unit', () => {
    assert.match(runFails(dir, ['apply', 'payments', '--file', 'nope.json']).error, /cannot read payload/);
    assert.match(runFails(dir, ['apply', 'payments', '--file', payload([])]).error, /non-empty array/);
    assert.match(runFails(dir, ['apply', 'ghost', '--file', payload([{ op: 'set', path: 'ghost', fields: { a: 1 } }])]).error, /Work unit "ghost" not found/);
  });
});

describe('engine manifest set — two grammars, never mixed', () => {
  let dir;
  beforeEach(() => {
    dir = setupFixture('manifest-grammar-');
    writeWorkUnit(dir, 'auth', 'feature');
  });
  afterEach(() => cleanupFixture(dir));

  it('uniform batch: every pair assigned, first pair included', () => {
    const res = runJson(dir, ['set', 'auth', 'status=completed', 'note=hello']);
    assert.deepStrictEqual(res.set, { status: 'completed', note: 'hello' });
    const m = readWorkUnit(dir, 'auth');
    assert.strictEqual(m.status, 'completed');
    assert.strictEqual(m.note, 'hello');
  });

  it('positional single still works, including a value containing "="', () => {
    runJson(dir, ['set', 'auth', 'note', 'a=b']);
    assert.strictEqual(readWorkUnit(dir, 'auth').note, 'a=b');
  });

  it('the mixed form is refused loudly, naming both grammars', () => {
    const err = runFails(dir, ['set', 'auth', 'status', 'completed', 'note=hello']);
    assert.match(err.error, /positional and assigned pairs never mix/);
    assert.strictEqual(readWorkUnit(dir, 'auth').status, 'in-progress', 'nothing written');
  });

  it('project set is single-form only', () => {
    const err = runFails(dir, ['set', 'project.defaults.plan_format', 'tick', 'other=x']);
    assert.match(err.error, /Usage: engine manifest set project/);
  });
});

describe('experiment state and the instants are vocabulary-guarded', () => {
  let dir;
  beforeEach(() => {
    dir = setupFixture('state-guard-');
    writeWorkUnit(dir, 'pay', 'epic', { phases: {
      experiment: { items: { pay: { status: 'in-progress' } } },
      discovery: { items: {} },
    } });
  });
  afterEach(() => cleanupFixture(dir));

  it('the map\'s approval takes only an instant: anything else would read as no approval, the epic back in its discovery', () => {
    for (const bad of ['true', '"2026-07-15"', '"soon"', '"2026-13-45T00:00:00Z"']) {
      assert.match(runFails(dir, ['set', 'pay.discovery', 'approved_at', bad]).error, /Invalid approved_at .* must be an ISO-8601 UTC instant/, bad);
    }
    assert.strictEqual(readWorkUnit(dir, 'pay').phases.discovery.approved_at, undefined, 'nothing persisted');
    runJson(dir, ['set', 'pay.discovery', 'approved_at', '2026-07-15T09:30:00.000Z']);
    assert.strictEqual(readWorkUnit(dir, 'pay').phases.discovery.approved_at, '2026-07-15T09:30:00.000Z');
  });

  it('an investigation\'s close takes only an instant: anything else would leave the board no date to draw it by (P2)', () => {
    writeWorkUnit(dir, 'crash', 'bugfix', { phases: { investigation: { items: { crash: { status: 'completed' } } } } });
    for (const bad of ['true', '"2026-07-15"', '"soon"', '"2026-13-45T00:00:00Z"']) {
      assert.match(runFails(dir, ['set', 'crash.investigation.crash', 'concluded_at', bad]).error, /Invalid concluded_at .* must be an ISO-8601 UTC instant/, bad);
    }
    assert.strictEqual(readWorkUnit(dir, 'crash').phases.investigation.items.crash.concluded_at, undefined, 'nothing persisted');
    runJson(dir, ['set', 'crash.investigation.crash', 'concluded_at', '2026-07-15T09:30:00.000Z']);
    assert.strictEqual(readWorkUnit(dir, 'crash').phases.investigation.items.crash.concluded_at, '2026-07-15T09:30:00.000Z');
  });

  it('the non-canonical spellings of guarded locations are refused, not silently unvalidated', () => {
    // work-unit level via a phases.-prefixed field
    assert.match(runFails(dir, ['set', 'pay', 'phases.experiment.items.pay.experiments.E1.status', 'bogus']).error,
      /"phases" is the phase tree itself/);
    // phase level via an items.-prefixed field — leaf and wholesale container alike
    assert.match(runFails(dir, ['set', 'pay.experiment', 'items.pay.experiments.E1.status', 'bogus']).error,
      /"items" is the topic tree/);
    assert.match(runFails(dir, ['set', 'pay.experiment', 'items.pay.experiments', '{"E1":{"status":"bogus"}}']).error,
      /"items" is the topic tree/);
    assert.strictEqual(readWorkUnit(dir, 'pay').phases.experiment.items.pay.experiments, undefined, 'nothing persisted');
  });

  it('an abandoned record holds when it was abandoned: a set or an apply abandoning it stamps abandoned_at now, one it holds kept, and its delete refused, nothing persisted', () => {
    const series = (/** @type {Record<string, unknown>} */ experiments) => writeWorkUnit(dir, 'pay', 'epic', { phases: { experiment: { items: { pay: { status: 'in-progress', experiments } } } } });
    const records = () => readWorkUnit(dir, 'pay').phases.experiment.items.pay.experiments;
    const ops = path.join(dir, 'ops.json');
    series({ E1: { slug: 'a', status: 'running' }, E2: { slug: 'b', status: 'running' }, E3: { slug: 'c', status: 'abandoned', abandoned_at: '2026-07-15T09:30:00.000Z' } });
    fs.writeFileSync(ops, JSON.stringify([{ op: 'set', path: 'pay.experiment.pay', fields: { 'experiments.E2.status': 'abandoned' } }]));
    const before = new Date().toISOString();

    runJson(dir, ['set', 'pay.experiment.pay', 'experiments.E1.status', 'abandoned']);
    runJson(dir, ['apply', 'pay', '--file', ops]);
    runJson(dir, ['set', 'pay.experiment.pay', 'experiments.E3.status', 'abandoned']);
    const stamped = records();
    const refused = [runFails(dir, ['delete', 'pay.experiment.pay', 'experiments.E3.abandoned_at']).error];
    fs.writeFileSync(ops, JSON.stringify([{ op: 'delete', path: 'pay.experiment.pay', field: 'experiments.E3.abandoned_at' }]));
    refused.push(runFails(dir, ['apply', 'pay', '--file', ops]).error);

    for (const id of ['E1', 'E2']) assert.ok(stamped[id].abandoned_at >= before && stamped[id].abandoned_at <= new Date().toISOString(), id);
    assert.deepStrictEqual([stamped.E3.abandoned_at, records().E3.abandoned_at], ['2026-07-15T09:30:00.000Z', '2026-07-15T09:30:00.000Z']);
    assert.deepStrictEqual(refused, Array(2).fill('experiment E3 in "pay"\'s series is abandoned, and an abandoned record holds when it was — its abandoned_at stays'));
  });

  it('push cannot seed a guarded container as an array', () => {
    for (const field of ['experiments', 'experiments.E1']) {
      assert.match(runFails(dir, ['push', 'pay.experiment.pay', field, 'x']).error, /guarded state container/);
    }
    assert.strictEqual(readWorkUnit(dir, 'pay').phases.experiment.items.pay.experiments, undefined, 'nothing persisted');
  });
});

describe('work-unit-level fields never shadow the phases tree', () => {
  let dir;
  beforeEach(() => {
    dir = setupFixture('shadow-guard-');
    writeWorkUnit(dir, 'pay', 'feature');
  });
  afterEach(() => cleanupFixture(dir));

  it('set refuses a phase-name-headed field in both grammars', () => {
    const err = runFails(dir, ['set', 'pay', 'specification.foo', 'bar']);
    assert.match(err.error, /"specification" is a phase/);
    const batch = runFails(dir, ['set', 'pay', 'description=ok', 'discussion.x=1']);
    assert.match(batch.error, /"discussion" is a phase/);
    const m = readWorkUnit(dir, 'pay');
    assert.strictEqual(m.specification, undefined);
    assert.strictEqual(m.description, 'Fixture', 'refused batch persisted nothing');
  });

  it('push and pull refuse a phase-name-headed field; apply routes set ops through the same guard', () => {
    assert.match(runFails(dir, ['push', 'pay', 'review.list', 'x']).error, /"review" is a phase/);
    assert.match(runFails(dir, ['pull', 'pay', 'discussion.foo', 'x']).error, /"discussion" is a phase/);
    const f = path.join(dir, 'ops.json');
    fs.writeFileSync(f, JSON.stringify([{ op: 'set', path: 'pay', fields: { 'discussion.foo': 1 } }]));
    assert.match(runFails(dir, ['apply', 'pay', '--file', f]).error, /"discussion" is a phase/);
    assert.strictEqual(readWorkUnit(dir, 'pay').discussion, undefined, 'nothing persisted');
  });

  it('reads and delete stay free so a stray tree can be inspected and repaired', () => {
    const m = readWorkUnit(dir, 'pay');
    m.specification = { foo: 'bar' };
    fs.writeFileSync(path.join(dir, '.ledger', 'pay', 'manifest.json'), JSON.stringify(m, null, 2) + '\n');
    assert.strictEqual(runOk(dir, ['get', 'pay', 'specification.foo']).trim(), 'bar');
    runJson(dir, ['delete', 'pay', 'specification']);
    assert.strictEqual(readWorkUnit(dir, 'pay').specification, undefined);
  });

  it('phase- and topic-level writes are untouched, as are legitimate root fields', () => {
    runJson(dir, ['set', 'pay.specification.pay', 'status', 'in-progress']);
    runJson(dir, ['set', 'pay', 'description', 'updated']);
    const m = readWorkUnit(dir, 'pay');
    assert.strictEqual(m.phases.specification.items.pay.status, 'in-progress');
    assert.strictEqual(m.description, 'updated');
  });
});

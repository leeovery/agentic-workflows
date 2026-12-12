'use strict';

// The roadmap as the work's own verbs move it
// (skills/workflows-engine/scripts/domain/roadmap.cjs), driven through the
// engine CLI: a topic postponed to the roadmap — its horizon born JIT, its
// files the item's sources — pulled back, or archived with its epic's row; and
// a join reverted by the cancel of its topic or its unit, never by the unit's
// completion, onto the horizon it came from or, that horizon removed, onto
// none, and taken back by the reactivate where the item still waits. One
// landing guard is driven directly instead: a peer taking a name between a postpone's plan and
// its write is a race no CLI sequence can reach, and the guard is the reason
// it can never become an overwrite.
//
// Layer: verb. World: the roadmap's (roadmap-world.cjs), each group's epic on
// top.

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const { createManifest } = require('./discovery-test-utils.cjs');
const { postponeToRoadmap } = require('../../skills/workflows-engine/scripts/domain/roadmap.cjs');
const { stateGit, commitAll, cleanupFixture: cleanup, ok, okSections, output, refuses, completeUnit, startItem, withFrozenClock } = require('./engine-harness.cjs');
const { roadmapWorld, runOk, runFail, readProject, projectManifestText, writeSource, joinedTo, boundTo } = require('./roadmap-world.cjs');

describe('engine CLI: the postpone — a topic leaves the epic for the roadmap and comes back by the pull', () => {
  let dir;
  const setup = roadmapWorld('engine-roadmap-topics-', (at) => {
    createManifest(at, 'mvp', {
      work_type: 'epic',
      status: 'in-progress',
      phases: {
        discovery: { items: {
          ordering: { source: 'discovery', summary: 'Customers order', order: 1 },
          menus: { source: 'discovery', summary: 'Operators maintain', order: 2 },
          loyalty: { source: 'discovery', order: 3 },
        } },
        discussion: { items: { ordering: { status: 'in-progress' }, menus: { status: 'completed' } } },
      },
    });
    for (const rel of ['topics/ordering/brief.md', 'topics/ordering/log.md']) {
      const abs = path.join(at, '.agentic-workflows', 'mvp', rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, '# x\n');
    }
    commitAll(at, 'fixture');
  });
  beforeEach(() => { dir = setup(); });
  afterEach(() => { cleanup(dir); });

  const engineOk = (/** @type {string[]} */ args) => ok(dir, args);
  const engineFails = (/** @type {string[]} */ args, /** @type {RegExp} */ p) => refuses(dir, args, p);
  const epicText = () => fs.readFileSync(path.join(dir, '.agentic-workflows', 'mvp', 'manifest.json'), 'utf8');
  const epic = () => JSON.parse(epicText());

  it('roadmap state names the record a postponed topic left as its item\'s earlier: the brief and log where they exist, the call reading its record as it stood, each message waiting (18.8.17)', () => {
    const mail = path.join(dir, '.agentic-workflows', 'mvp', 'topics', 'ordering', 'mail', '001-tax.md');
    fs.mkdirSync(path.dirname(mail), { recursive: true });
    fs.writeFileSync(mail, 'Tax\nFrom Discovery · 1 Jan\n');
    commitAll(dir, 'a message waits');
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    const at = (/** @type {string} */ rel) => path.join(fs.realpathSync(dir), '.agentic-workflows', 'mvp', 'topics', 'ordering', rel);
    const rows = runOk(dir, ['state']).items;
    assert.deepStrictEqual(rows.find((/** @type {{name: string}} */ r) => r.name === 'ordering').earlier, {
      brief: at('brief.md'),
      record: 'node .claude/skills/workflows-engine/scripts/engine.cjs ledger earlier mvp ordering',
      log: at('log.md'),
      mail: [at('mail/001-tax.md')],
    });
  });

  it('the birth arm: map and horizon born JIT, origin and postponed_from written, sources only where the file exists', () => {
    const res = engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    assert.strictEqual(res.status, 'postponed');
    assert.deepStrictEqual(res.postponed, [
      { phase: 'discussion', previous_status: 'in-progress' },
    ]);
    assert.deepStrictEqual(res.roadmap, { name: 'ordering', horizon: 'next', born_map: true, born_horizon: true, reverted_join: false, from_archive: false });

    assert.deepStrictEqual(readProject(dir).roadmap, {
      horizons: ['next'],
      items: { ordering: {
        horizon: 'next',
        summary: 'Customers order',
        kind: 'idea',
        origin: 'postpone:mvp',
        postponed_from: { work_unit: 'mvp', topic: 'ordering' },
        sources: ['mvp/topics/ordering/brief.md', 'mvp/topics/ordering/log.md'],
      } },
    });
    const m = epic();
    assert.deepStrictEqual(m.phases.discovery.items.ordering,
      { source: 'discovery', summary: 'Customers order', postponed: true, previous_order: 1 });
    assert.strictEqual(m.phases.discussion.items.ordering.status, 'postponed');
    assert.strictEqual(m.phases.discussion.items.ordering.previous_status, 'in-progress');

    assert.strictEqual(stateGit(dir, ['log', '-1', '--pretty=%s']).trim(), 'workflows(mvp): postpone ordering → next');
    const staged = stateGit(dir, ['show', '--name-only', '--pretty=format:', 'HEAD']).trim().split('\n');
    assert.ok(staged.includes('manifest.json'), 'project manifest staged');
    assert.ok(staged.includes('mvp/manifest.json'), 'epic manifest staged');
  });

  it('a never-started topic with no files: the row alone, the summary falling back to its name', () => {
    const res = engineOk(['topic', 'postpone', 'mvp', 'loyalty', '--horizon', 'later']);
    assert.deepStrictEqual(res.postponed, []);
    const item = readProject(dir).roadmap.items.loyalty;
    assert.strictEqual(item.summary, 'Loyalty');
    assert.strictEqual('sources' in item, false);
    assert.strictEqual(epic().phases.discovery.items.loyalty.postponed, true);
  });

  it('a second postpone joins the existing map under a new horizon', () => {
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    const res = engineOk(['topic', 'postpone', 'mvp', 'menus', '--horizon', 'later']);
    assert.deepStrictEqual(res.roadmap, { name: 'menus', horizon: 'later', born_map: false, born_horizon: true, reverted_join: false, from_archive: false });
    assert.deepStrictEqual(readProject(dir).roadmap.horizons, ['next', 'later']);
  });

  it('the re-wait arm: a pulled topic\'s own item loses its join, takes the horizon, and keeps its name and origin', () => {
    runOk(dir, ['add', 'guest-ordering', '--horizon', 'mvp', '--summary', 'customers order', '--origin', 'harvest']);
    boundTo(dir, 'mvp', 'ordering', 'guest-ordering');
    const res = engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'later']);
    assert.deepStrictEqual(res.roadmap, { name: 'guest-ordering', horizon: 'later', born_map: false, born_horizon: true, reverted_join: true, from_archive: false });
    const item = readProject(dir).roadmap.items['guest-ordering'];
    assert.strictEqual('pulled_to' in item, false, 'the join reverts');
    assert.strictEqual(item.horizon, 'later');
    assert.strictEqual(item.origin, 'harvest', 'a re-wait leaves the origin as it was');
    assert.deepStrictEqual(item.postponed_from, { work_unit: 'mvp', topic: 'ordering' });
    assert.strictEqual(readProject(dir).roadmap.items.ordering, undefined, 'no second item is born under the topic name');
    assert.strictEqual(item.kind, 'idea');
  });

  it('a bug or a quick-fix rides with the unit, bound to no topic, so a postpone\'s re-wait is always an idea\'s', () => {
    runOk(dir, ['add', 'checkout-crash', '--horizon', 'mvp', '--summary', 'the order page crashes', '--kind', 'bug']);
    runOk(dir, ['add', 'typo', '--horizon', 'mvp', '--summary', 'the footer typo', '--kind', 'quick-fix']);
    joinedTo(dir, 'mvp', 'checkout-crash', 'typo');
    const res = engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'later']);
    assert.strictEqual(res.roadmap.reverted_join, false, 'nothing bound to the topic, so the topic\'s own idea is born');
    assert.strictEqual(readProject(dir).roadmap.items.ordering.kind, 'idea');
    assert.deepStrictEqual(readProject(dir).roadmap.items['checkout-crash'].pulled_to, { work_unit: 'mvp' }, 'the bug rides on with the unit');
  });

  it('a name clash seeded between the gate and the verb refuses the whole transaction — nothing on either manifest moves', () => {
    output(dir, ['render', 'postpone-gate', 'mvp.discovery.ordering', '--horizon', 'next']);
    runOk(dir, ['add', 'ordering', '--horizon', 'mvp', '--summary', 'somebody else\'s', '--origin', 'harvest']);
    const before = [projectManifestText(dir), epicText()];
    engineFails(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next'],
      /postponing "ordering" is refused — a roadmap item named "ordering" \(horizon "mvp"\) is not this topic's: rename it on the roadmap, or rename the topic, first/);
    assert.deepStrictEqual([projectManifestText(dir), epicText()], before);
  });

  it('an archived item holding the topic\'s name refuses the postpone at the gate and the verb, naming both — its name stays taken (18.8.21)', () => {
    runOk(dir, ['add', 'ordering', '--horizon', 'mvp', '--summary', 'somebody else\'s', '--origin', 'harvest']);
    runOk(dir, ['archive', 'ordering']);
    const before = [projectManifestText(dir), epicText()];
    const clash = 'postponing "ordering" is refused — a roadmap item named "ordering" (archived) is not this topic\'s: rename it on the roadmap, or rename the topic, first';
    assert.strictEqual(refuses(dir, ['render', 'postpone-gate', 'mvp.discovery.ordering', '--horizon', 'next']).error, `render postpone-gate: ${clash}`);
    assert.strictEqual(refuses(dir, ['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']).error, clash);
    assert.deepStrictEqual([projectManifestText(dir), epicText()], before);
  });

  it('a postpone after its item was archived and the topic reactivated brings that item back: one item, waiting on the horizon chosen, postponed from the topic (18.8.17)', () => {
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    const first = readProject(dir).roadmap.items.ordering;
    runOk(dir, ['archive', 'ordering']);
    engineOk(['topic', 'reactivate', 'mvp', 'discovery', 'ordering']);

    assert.match(output(dir, ['render', 'postpone-gate', 'mvp.discovery.ordering', '--horizon', 'later']),
      /Its own item \*\*Ordering\*\* comes back from the archive under "later" \(new\)\./);
    const res = engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'later']);

    assert.deepStrictEqual(res.roadmap, { name: 'ordering', horizon: 'later', born_map: false, born_horizon: true, reverted_join: false, from_archive: true });
    assert.deepStrictEqual(readProject(dir).roadmap.items, { ordering: { ...first, horizon: 'later' } });
    assert.strictEqual(runOk(dir, ['state']).items[0].state, 'waiting');
  });

  it('a harvest-born item taken into a topic, postponed, archived, the topic reactivated and postponed again, comes back by its archive mark, whatever its name: one item, waiting on the horizon chosen, postponed from the topic (18.8.17)', () => {
    runOk(dir, ['add', 'guest-ordering', '--horizon', 'mvp', '--summary', 'customers order']);
    boundTo(dir, 'mvp', 'ordering', 'guest-ordering');
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    const first = readProject(dir).roadmap.items['guest-ordering'];
    runOk(dir, ['archive', 'guest-ordering']);
    engineOk(['topic', 'reactivate', 'mvp', 'discovery', 'ordering']);

    assert.match(output(dir, ['render', 'postpone-gate', 'mvp.discovery.ordering', '--horizon', 'later']),
      /Its own item \*\*Guest Ordering\*\* comes back from the archive under "later" \(new\)\./);
    const res = engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'later']);

    assert.deepStrictEqual(res.roadmap, { name: 'guest-ordering', horizon: 'later', born_map: false, born_horizon: true, reverted_join: false, from_archive: true });
    assert.deepStrictEqual(readProject(dir).roadmap.items, { 'guest-ordering': { ...first, horizon: 'later' } });
    assert.deepStrictEqual(first.postponed_from, { work_unit: 'mvp', topic: 'ordering' });
    assert.strictEqual(runOk(dir, ['state']).items[0].state, 'waiting');
  });

  it('an illegal horizon refuses at the gate and at the verb, and the epic never moves', () => {
    const before = epicText();
    assert.throws(() => output(dir, ['render', 'postpone-gate', 'mvp.discovery.ordering', '--horizon', 'v2.1']));
    assert.match(refuses(dir, ['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'v2.1']).error,
      /"v2\.1" is not a legal horizon name — dots and slashes break manifest addressing/);
    assert.strictEqual(epicText(), before, 'the hold is never written');
  });

  it('a refusal at the landing leaves the epic manifest unsaved', () => {
    // The roadmap side lands inside the work-unit lock, before the epic is
    // saved: a malformed node refuses there, with the hold written in memory
    // alone. Seeded here because the race it stands in for — a peer taking
    // the name in the window — no CLI sequence can reach.
    const project = readProject(dir);
    project.roadmap = { horizons: {}, items: {} };
    fs.writeFileSync(path.join(dir, '.agentic-workflows', 'manifest.json'), JSON.stringify(project, null, 2));
    const before = epicText();
    assert.match(refuses(dir, ['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']).error,
      /roadmap\.horizons is malformed/);
    assert.strictEqual(epicText(), before, 'the topic is where the plan found it');
  });

  it('the landing refuses a name a peer took between the plan and the project lock — a birth, under the name the topic goes by, never overwrites', () => {
    // The verb's plan reads the roadmap before the project lock is taken;
    // this item lands in the window after it.
    runOk(dir, ['add', 'ordering', '--horizon', 'mvp', '--summary', 'somebody else\'s', '--origin', 'harvest']);
    const before = projectManifestText(dir);
    assert.throws(
      () => postponeToRoadmap(dir, 'mvp', 'order-flow', { goes: 'ordering', horizon: 'next', summary: 'Customers order', sources: [] }),
      /postponing "order-flow" is refused — a roadmap item named "ordering" \(horizon "mvp"\) is not this topic's: rename it on the roadmap, or rename the topic, first/,
    );
    assert.strictEqual(projectManifestText(dir), before, 'the peer\'s item stands, untouched');
  });

  it('refuses a missing horizon and a non-epic work unit', () => {
    engineFails(['topic', 'postpone', 'mvp', 'ordering'], /--horizon is required/);
    createManifest(dir, 'small', { work_type: 'feature', status: 'in-progress', phases: { discussion: { items: { small: { status: 'in-progress' } } } } });
    engineFails(['topic', 'postpone', 'small', 'small', '--horizon', 'next'],
      /postpone is epic-only — "small" is a feature, whose topic is the work unit/);
  });

  it('the roadmap owns it from there: cancel and reactivate refuse, a send lands, the field surface refuses a status write and a delete', () => {
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    engineFails(['topic', 'cancel', 'mvp', 'discovery', 'ordering'],
      /"ordering" is postponed — the roadmap owns it; archive its item there to cancel it, or pull it forward first/);
    engineFails(['topic', 'reactivate', 'mvp', 'discovery', 'ordering'],
      /"ordering" is postponed, not cancelled — pull it forward from the roadmap instead/);
    const waits = /discussion item "ordering" is postponed — the topic waits on the roadmap; pull it forward from there instead/;
    assert.throws(() => startItem(dir, 'mvp', 'discussion', 'ordering'), { message: waits });
    engineFails(['topic', 'supersede', 'mvp', 'discussion', 'ordering', '--by', 'menus'], waits);
    engineFails(['manifest', 'set', 'mvp.discussion.ordering', 'status', 'in-progress'],
      /discussion item "ordering" is postponed — pull it forward from the roadmap instead/);
    engineFails(['manifest', 'delete', 'mvp.discussion.ordering', 'previous_status'],
      /discussion item "ordering" is postponed — pull it forward from the roadmap instead/);
    // A message for a topic that waits is mail that waits with it.
    fs.mkdirSync(path.join(dir, '.agentic-workflows/.cache/scratch'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agentic-workflows/.cache/scratch/message.md'), 'Ordering\n\nA question for later.\n');
    const before = fs.readFileSync(path.join(dir, '.agentic-workflows/mvp/manifest.json'), 'utf8');
    const parked = engineOk(['topic', 'send', 'mvp', 'ordering', '--from', 'menus', '--content', '.agentic-workflows/.cache/scratch/message.md', '--slug', 'a-question']);
    assert.strictEqual(parked.message_path, path.join(dir, '.agentic-workflows/mvp/topics/ordering/mail/001-a-question.md'));
    assert.strictEqual(fs.readFileSync(path.join(dir, '.agentic-workflows/mvp/manifest.json'), 'utf8'), before, 'the send leaves the hold alone');
  });

  it('roadmap archive cancels the epic\'s row in the same transaction, its waiting mail to the inbox as a cancel\'s, the hold gone from the item, one commit over both manifests and the mail (18.S62, 10.1.6)', () => {
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    const message = '.agentic-workflows/mvp/topics/ordering/mail/001-a-question.md';
    const idea = '.agentic-workflows/.inbox/ideas/2026-01-01--a-question.md';
    fs.mkdirSync(path.join(dir, '.agentic-workflows/.cache/scratch'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agentic-workflows/.cache/scratch/message.md'), 'A question\n\nAsked while it waited.\n');
    engineOk(['topic', 'send', 'mvp', 'ordering', '--from', 'menus', '--content', '.agentic-workflows/.cache/scratch/message.md', '--slug', 'a-question']);
    const sent = fs.readFileSync(path.join(dir, message), 'utf8');
    const { horizon: _horizon, postponed_from: _hold, ...kept } = readProject(dir).roadmap.items.ordering;
    const res = withFrozenClock(() => runOk(dir, ['archive', 'ordering']));
    assert.deepStrictEqual([res.epic_row_cancelled, res.inbox], [{ work_unit: 'mvp', topic: 'ordering' }, [path.join(dir, idea)]]);
    assert.strictEqual(fs.readFileSync(path.join(dir, idea), 'utf8'), `# ${sent}`, 'the message an idea, its first line the title');
    assert.strictEqual(fs.existsSync(path.join(dir, message)), false, 'the mailbox is empty');
    const m = epic();
    assert.strictEqual(m.phases.discovery.items.ordering.postponed, undefined);
    assert.strictEqual(m.phases.discovery.items.ordering.cancelled, true);
    assert.strictEqual(m.phases.discovery.items.ordering.previous_order, 1, 'the stashed order survives for the reactivate');
    assert.strictEqual(m.phases.discussion.items.ordering.status, 'cancelled');
    assert.strictEqual(m.phases.discussion.items.ordering.previous_status, 'in-progress');
    assert.deepStrictEqual(readProject(dir).roadmap.items.ordering,
      { ...kept, archived: { at: '2026-01-01T00:00:00Z', horizon: 'next', postponed_from: { work_unit: 'mvp', topic: 'ordering' } } }, 'the hold ended, kept on the mark');
    assert.strictEqual(stateGit(dir, ['log', '-1', '--pretty=%s']).trim(), 'roadmap: archive ordering — ordering cancelled in mvp');
    assert.deepStrictEqual(stateGit(dir, ['show', '--no-renames', '--name-status', '--pretty=format:', 'HEAD']).trim().split('\n').sort(), [
      `A\t${idea.slice('.agentic-workflows/'.length)}`, 'M\tmanifest.json', `D\t${message.slice('.agentic-workflows/'.length)}`, 'M\tmvp/manifest.json',
    ].sort());
    // And the reactivate is then the way back, as for any cancelled unit.
    assert.deepStrictEqual(ok(dir, ['topic', 'reactivate', 'mvp', 'discovery', 'ordering']).restored,
      [{ phase: 'discussion', status: 'in-progress' }]);
  });

  it('roadmap archive of a re-waited item brought from the inbox keeps its note and cancels the epic\'s row, one commit over both manifests', () => {
    const inboxNote = '.agentic-workflows/.inbox/ideas/2026-03-01--guest-ordering.md';
    const note = '.agentic-workflows/.product/notes/2026-03-01--guest-ordering.md';
    fs.mkdirSync(path.dirname(path.join(dir, inboxNote)), { recursive: true });
    fs.writeFileSync(path.join(dir, inboxNote), '# Guest ordering\n');
    commitAll(dir, 'inbox');
    fs.writeFileSync(path.join(dir, 'batch.json'), JSON.stringify([{ name: 'guest-ordering', horizon: 'mvp', summary: 'customers order', note: inboxNote }]));
    runOk(dir, ['add-batch', '--file', 'batch.json']);
    boundTo(dir, 'mvp', 'ordering', 'guest-ordering');
    assert.strictEqual(engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'later']).roadmap.reverted_join, true);
    assert.ok(readProject(dir).roadmap.items['guest-ordering'].sources.includes('.product/notes/2026-03-01--guest-ordering.md'));

    const res = runOk(dir, ['archive', 'guest-ordering']);
    assert.strictEqual('notes_moved' in res, false);
    assert.deepStrictEqual(res.epic_row_cancelled, { work_unit: 'mvp', topic: 'ordering' });
    assert.ok(fs.existsSync(path.join(dir, note)), 'the note stays in the product\'s notes');
    assert.ok(fs.existsSync(path.join(dir, '.agentic-workflows/mvp/topics/ordering/log.md')), 'the topic\'s own files are its epic\'s, never archived');
    assert.strictEqual(epic().phases.discovery.items.ordering.cancelled, true);
    assert.ok(readProject(dir).roadmap.items['guest-ordering'].sources.includes('.product/notes/2026-03-01--guest-ordering.md'));
    assert.strictEqual(stateGit(dir, ['log', '-1', '--pretty=%s']).trim(), 'roadmap: archive guest-ordering — ordering cancelled in mvp');
    assert.deepStrictEqual(stateGit(dir, ['show', '--name-status', '--pretty=format:', 'HEAD']).trim().split('\n').sort(), [
      'M\tmanifest.json', 'M\tmvp/manifest.json',
    ]);
  });

  it('roadmap archive over a topic that holds no postpone refuses — the join is stale, not a cancel to make', () => {
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    // The epic's row came back by some other hand; the item still names it.
    const m = epic();
    delete m.phases.discovery.items.ordering.postponed;
    m.phases.discussion.items.ordering.status = 'in-progress';
    fs.writeFileSync(path.join(dir, '.agentic-workflows', 'mvp', 'manifest.json'), JSON.stringify(m, null, 2));
    const before = epicText();
    assert.match(runFail(dir, ['archive', 'ordering']).error,
      /"ordering" was postponed from "ordering" in work unit "mvp", where nothing is postponed — the join is stale/);
    assert.strictEqual(epicText(), before, 'the epic is untouched');
    assert.ok(readProject(dir).roadmap.items.ordering, 'and the item stands');
  });

  it('roadmap archive of an item whose epic is gone refuses rather than orphaning the row', () => {
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    fs.rmSync(path.join(dir, '.agentic-workflows', 'mvp'), { recursive: true, force: true });
    const before = projectManifestText(dir);
    assert.match(runFail(dir, ['archive', 'ordering']).error,
      /"ordering" was postponed from work unit "mvp", which no longer exists — the join is orphaned/);
    assert.strictEqual(projectManifestText(dir), before, 'the item stands as it was');
  });

  it('pull-forward back into the same epic restores the unit and drops postponed_from', () => {
    ok(dir, ['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    const res = ok(dir, ['roadmap', 'pull-forward', 'ordering', '--into', 'mvp']);
    assert.strictEqual(res.op, 'pull-forward');
    assert.strictEqual(res.state, 'in-flight');
    assert.deepStrictEqual(res.restored, [{ phase: 'discussion', status: 'in-progress' }]);
    const m = epic();
    assert.strictEqual(m.phases.discovery.items.ordering.postponed, undefined, 'the marker is gone');
    assert.strictEqual(m.phases.discovery.items.ordering.order, 1, 'the map order returns');
    assert.strictEqual(m.phases.discussion.items.ordering.status, 'in-progress');
    assert.strictEqual('previous_status' in m.phases.discussion.items.ordering, false);
    const item = readProject(dir).roadmap.items.ordering;
    assert.deepStrictEqual(item.pulled_to, { work_unit: 'mvp', topic: 'ordering' });
    assert.strictEqual('postponed_from' in item, false, 'the item is in flight again — a later postpone re-sets it');
    const staged = stateGit(dir, ['show', '--name-only', '--pretty=format:', 'HEAD']).trim().split('\n');
    assert.ok(staged.includes('manifest.json') && staged.includes('mvp/manifest.json'));
  });

  it('the re-wait merges into the sources the item already carries — never a duplicate', () => {
    writeSource(dir, '.product/sessions/session-001.md');
    runOk(dir, ['add', 'guest-ordering', '--horizon', 'mvp', '--summary', 'customers order',
      '--source', '.product/sessions/session-001.md', '--source', 'mvp/topics/ordering/log.md']);
    boundTo(dir, 'mvp', 'ordering', 'guest-ordering');
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'later']);
    assert.deepStrictEqual(readProject(dir).roadmap.items['guest-ordering'].sources, [
      '.product/sessions/session-001.md',
      'mvp/topics/ordering/log.md',
      'mvp/topics/ordering/brief.md',
    ]);
  });

  it('refuses a call that names no topic', () => {
    engineFails(['topic', 'postpone', 'mvp'], /Usage: engine topic postpone <work-unit> <topic> --horizon "<horizon>"/);
    engineFails(['topic', 'postpone', 'mvp', 'ordering', 'extra', '--horizon', 'next'], /Usage: engine topic postpone/);
  });

  it('pull-forward into another epic creates as usual and carries prior onto the new row', () => {
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    createManifest(dir, 'v2', { work_type: 'epic', status: 'in-progress', phases: { discovery: { items: {} } } });
    const res = runOk(dir, ['pull-forward', 'ordering', '--into', 'v2']);
    assert.deepStrictEqual(res.prior, { work_unit: 'mvp', topic: 'ordering' });
    const row = JSON.parse(fs.readFileSync(path.join(dir, '.agentic-workflows', 'v2', 'manifest.json'), 'utf8')).phases.discovery.items.ordering;
    assert.deepStrictEqual(row, { source: 'roadmap', summary: 'Customers order', prior: { work_unit: 'mvp', topic: 'ordering' } });
    assert.strictEqual(epic().phases.discovery.items.ordering.postponed, true, 'the prior epic keeps its record and its marker');
    assert.deepStrictEqual(readProject(dir).roadmap.items.ordering.postponed_from, { work_unit: 'mvp', topic: 'ordering' });
  });

  it('roadmap move re-buckets a postponed item freely — it is waiting', () => {
    engineOk(['topic', 'postpone', 'mvp', 'ordering', '--horizon', 'next']);
    const res = runOk(dir, ['move', 'ordering', '--horizon', 'later']);
    assert.strictEqual(res.state, 'waiting');
    assert.strictEqual(readProject(dir).roadmap.items.ordering.horizon, 'later');
  });
});

describe('engine CLI: the cancel-revert hop', () => {
  let dir;
  const setup = roadmapWorld('engine-roadmap-topics-more-', (at) => {
    runOk(at, ['add', 'ordering', '--horizon', 'mvp', '--summary', 's']);
    runOk(at, ['add', 'menus', '--horizon', 'mvp', '--summary', 's']);
    createManifest(at, 'mvp', {
      work_type: 'epic',
      status: 'in-progress',
      phases: {
        discovery: { items: { ordering: { source: 'roadmap', summary: 's' } } },
        discussion: { items: { ordering: { status: 'in-progress' } } },
      },
    });
    commitAll(at, 'fixture');
    joinedTo(at, 'mvp', 'menus');
    boundTo(at, 'mvp', 'ordering', 'ordering');
  });
  beforeEach(() => { dir = setup(); });
  afterEach(() => { cleanup(dir); });

  const engineOk = (/** @type {string[]} */ args) => ok(dir, args);

  it('topic cancel reverts the bound item to waiting, staging the project manifest', () => {
    const res = engineOk(['topic', 'cancel', 'mvp', 'discovery', 'ordering']);
    assert.deepStrictEqual(res.roadmap_reverted, ['ordering']);
    assert.strictEqual('roadmap_horizon_gone' in res, false, 'its horizon still there, no gone report');
    const items = readProject(dir).roadmap.items;
    assert.strictEqual('pulled_to' in items.ordering, false);
    assert.strictEqual(items.ordering.origin, 'harvest', 'origin survives the revert');
    // The wu-level joined sibling is untouched — its topic wasn't cancelled.
    assert.deepStrictEqual(items.menus.pulled_to, { work_unit: 'mvp' });
    const staged = stateGit(dir, ['show', '--name-only', '--pretty=format:', 'HEAD']).trim().split('\n');
    assert.ok(staged.includes('manifest.json'), 'project manifest rides the cancel commit');
    const state = runOk(dir, ['state']);
    assert.strictEqual(state.items.find((i) => i.name === 'ordering').state, 'waiting');
  });

  it('topic cancel puts the item back on the horizon it came from as renamed since (18.8.20)', () => {
    runOk(dir, ['horizon', 'rename', 'mvp', 'launch']);
    engineOk(['topic', 'cancel', 'mvp', 'discovery', 'ordering']);
    const item = readProject(dir).roadmap.items.ordering;
    assert.strictEqual(item.horizon, 'launch');
    assert.strictEqual('pulled_to' in item, false);
  });

  it('a cancel whose item\'s horizon was removed meanwhile puts it back on none, naming it with the horizon it came from for Claude to ask which (18.8.20, 18.8.2)', () => {
    runOk(dir, ['add', 'loyalty', '--horizon', 'v1', '--summary', 's']);
    runOk(dir, ['horizon', 'remove', 'mvp']);
    const res = engineOk(['topic', 'cancel', 'mvp', 'discovery', 'ordering']);
    assert.deepStrictEqual(res.roadmap_reverted, ['ordering']);
    assert.deepStrictEqual(res.roadmap_horizon_gone, [{ name: 'ordering', horizon: 'mvp' }]);
    const item = readProject(dir).roadmap.items.ordering;
    assert.strictEqual('horizon' in item, false);
    assert.strictEqual('pulled_to' in item, false);
    const row = runOk(dir, ['state']).items.find((i) => i.name === 'ordering');
    assert.deepStrictEqual([row.horizon, row.state], [null, 'waiting'], 'waiting on none');
    // The person's answer is a move, and the item stands on the horizon named.
    const moved = runOk(dir, ['move', 'ordering', '--horizon', 'v1']);
    assert.strictEqual(moved.moved_from, null);
    assert.strictEqual(readProject(dir).roadmap.items.ordering.horizon, 'v1');
  });

  it('work-unit cancel reverts every join into the unit', () => {
    const res = engineOk(['workunit', 'cancel', 'mvp']);
    assert.deepStrictEqual([...res.roadmap_reverted].sort(), ['menus', 'ordering']);
    assert.strictEqual('roadmap_horizon_gone' in res, false);
    const state = runOk(dir, ['state']);
    assert.deepStrictEqual(state.totals, { items: 2, waiting: 2, in_flight: 0, shipped: 0, orphaned: 0 });
    const staged = stateGit(dir, ['show', '--name-only', '--pretty=format:', 'HEAD']).trim().split('\n');
    assert.ok(staged.includes('manifest.json'), 'project manifest rides the cancel commit');
  });

  it('work-unit cancel after the items\' horizon is removed puts each back on none, every one named', () => {
    runOk(dir, ['horizon', 'add', 'v1']);
    runOk(dir, ['horizon', 'remove', 'mvp']);
    const res = engineOk(['workunit', 'cancel', 'mvp']);
    assert.deepStrictEqual([...res.roadmap_horizon_gone].sort((a, b) => a.name.localeCompare(b.name)),
      [{ name: 'menus', horizon: 'mvp' }, { name: 'ordering', horizon: 'mvp' }]);
    const items = readProject(dir).roadmap.items;
    assert.deepStrictEqual(['menus', 'ordering'].map((n) => 'horizon' in items[n]), [false, false]);
  });

  it('work-unit complete leaves joins in place — shipped by derivation, no revert', () => {
    const res = completeUnit(dir, 'mvp');
    assert.strictEqual('roadmap_reverted' in res, false);
    const state = runOk(dir, ['state']);
    assert.strictEqual(state.totals.shipped, 2);
  });

  it('a never-started topic\'s cancel reverts the join too — the marker alone reads cancelled', () => {
    const p = path.join(dir, '.agentic-workflows', 'mvp', 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(p, 'utf8'));
    delete manifest.phases.discussion;
    fs.writeFileSync(p, JSON.stringify(manifest, null, 2));
    const res = engineOk(['topic', 'cancel', 'mvp', 'discovery', 'ordering']);
    assert.deepStrictEqual(res.cancelled, []);
    assert.deepStrictEqual(res.roadmap_reverted, ['ordering']);
    assert.strictEqual('pulled_to' in readProject(dir).roadmap.items.ordering, false);
  });

  /** The project manifest staged in the last commit. */
  const projectStaged = () => stateGit(dir, ['show', '--name-only', '--pretty=format:', 'HEAD']).trim().split('\n').includes('manifest.json');

  it('a topic\'s reactivate takes back what its cancel put back, joined to the topic as the pull joined it, the cancel\'s record dropped (18.8.20)', () => {
    engineOk(['topic', 'cancel', 'mvp', 'discovery', 'ordering']);
    const row = () => JSON.parse(fs.readFileSync(path.join(dir, '.agentic-workflows', 'mvp', 'manifest.json'), 'utf8')).phases.discovery.items.ordering;
    assert.deepStrictEqual(row().roadmap_put_back, [{ item: 'ordering', topic: 'ordering' }]);
    const { res, sections } = okSections(dir, ['topic', 'reactivate', 'mvp', 'discovery', 'ordering']);
    assert.deepStrictEqual([res.roadmap_rejoined, 'roadmap_stayed' in res], [['ordering'], false]);
    assert.match(sections, /^Reactivated "Ordering"\. Restored discussion \[in-progress\]\.$/m, 'an item taken back stayed nowhere');
    assert.deepStrictEqual(readProject(dir).roadmap.items.ordering.pulled_to, { work_unit: 'mvp', topic: 'ordering' });
    assert.deepStrictEqual(['roadmap_put_back' in row(), projectStaged()], [false, true]);
    assert.strictEqual(runOk(dir, ['state']).items.find((i) => i.name === 'ordering').state, 'in-flight');
  });

  it('a unit\'s reactivate takes back every join its cancel deleted, each as it was — the unit\'s and the topic\'s (18.8.20)', () => {
    engineOk(['workunit', 'cancel', 'mvp']);
    const { res, sections } = okSections(dir, ['workunit', 'reactivate', 'mvp']);
    assert.deepStrictEqual([...res.roadmap_rejoined].sort(), ['menus', 'ordering']);
    const items = readProject(dir).roadmap.items;
    assert.deepStrictEqual([items.menus.pulled_to, items.ordering.pulled_to], [{ work_unit: 'mvp' }, { work_unit: 'mvp', topic: 'ordering' }]);
    assert.deepStrictEqual(['roadmap_put_back' in JSON.parse(fs.readFileSync(path.join(dir, '.agentic-workflows', 'mvp', 'manifest.json'), 'utf8')), projectStaged()], [false, true]);
    assert.deepStrictEqual(runOk(dir, ['state']).totals, { items: 2, waiting: 0, in_flight: 2, shipped: 0, orphaned: 0 });
    assert.match(sections, /^"Mvp" reactivated\.$/m, 'an item taken back stayed nowhere');
  });

  it('an item archived since the topic\'s cancel stays archived through its reactivate, and its receipt says so, with no flag carried (18.8.20)', () => {
    engineOk(['topic', 'cancel', 'mvp', 'discovery', 'ordering']);
    runOk(dir, ['archive', 'ordering']);
    const { res, sections } = okSections(dir, ['topic', 'reactivate', 'mvp', 'discovery', 'ordering']);
    assert.deepStrictEqual(res.roadmap_stayed, ['ordering']);
    assert.match(sections, /^Reactivated "Ordering"\. Restored discussion \[in-progress\]\. "Ordering" stays archived\.$/m);
  });

  it('an item other work took meanwhile, or archived, stays where it is through the reactivate, and its receipt says where (18.8.20)', () => {
    engineOk(['workunit', 'cancel', 'mvp']);
    createManifest(dir, 'beta', { work_type: 'epic', status: 'in-progress', phases: { discovery: { items: {} } } });
    commitAll(dir, 'beta');
    runOk(dir, ['pull-forward', 'ordering', '--into', 'beta']);
    runOk(dir, ['archive', 'menus']);
    const { res, sections } = okSections(dir, ['workunit', 'reactivate', 'mvp']);
    assert.deepStrictEqual(['roadmap_rejoined' in res, [...res.roadmap_stayed].sort()], [false, ['menus', 'ordering']]);
    assert.deepStrictEqual(readProject(dir).roadmap.items.ordering.pulled_to, { work_unit: 'beta', topic: 'ordering' });
    assert.strictEqual(projectStaged(), false, 'nothing taken back, the project manifest untouched');
    const said = sections.match(/^"Mvp" reactivated\. (.*)$/m)?.[1].split(/(?<=\.) /).sort();
    assert.deepStrictEqual(said, ['"Menus" stays archived.', '"Ordering" stays with "Beta", which took it meanwhile.'], 'each item it left, said where it stands, with no flag carried');
  });
});

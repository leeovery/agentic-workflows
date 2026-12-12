'use strict';

// The background vector fill: the keyword side's writers — a single-file
// index, a transaction's changes, boot — launch it through one launcher, and
// only where a provider that can embed is configured and chunks await
// vectors; one fill works at a time; it saves each vector into the chunks
// whose text it embeds, again over whatever came to await one while it
// worked; and it records why it fell short where the next search reads it,
// clearing that once a fill lands everything.
//
// Layer: unit.

require('./hermetic-env.cjs');

const fs = require('fs');
const os = require('os');
const path = require('path');
const childProcess = require('child_process');
const { describe, it, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');

const store = require('../../skills/workflows-engine/scripts/kernel/knowledge/store.cjs');
const { StubProvider } = require('../../skills/workflows-engine/scripts/kernel/knowledge/embeddings.cjs');
const { knowledgeFiles } = require('../../skills/workflows-engine/scripts/kernel/knowledge/files.cjs');
const { processStartTime } = require('../../skills/workflows-engine/scripts/kernel/process.cjs');
const { fillVectors, fill } = require('../../skills/workflows-engine/scripts/domain/knowledge/vectors.cjs');
const { launcher } = require('../../skills/workflows-engine/scripts/kernel/call.cjs');
const { indexPath } = require('../../skills/workflows-engine/scripts/domain/knowledge/indexing.cjs');
const { loadSettings } = require('../../skills/workflows-engine/scripts/domain/knowledge/embedder.cjs');
const { syncKnowledge } = require('../../skills/workflows-engine/scripts/domain/knowledge/sync.cjs');
const { embeddingEndpoint, engineKnowledge, recordLaunches } = require('./knowledge-harness.cjs');
const { setupFixture, cleanupFixture, statePath, layout, createFile, withEnv } = require('./discovery-test-utils.cjs');

const STUB = { provider: 'stub', dimensions: 8 };
const ENGINE_CJS = path.join(__dirname, '../../skills/workflows-engine/scripts/engine.cjs');

function writeJson(p, obj) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n');
}

/**
 * A bugfix whose topics' records are on disk, its knowledge
 * configured as `knowledge` says, no store yet.
 * @param {Record<string, any>} knowledge @param {string[]} [topics]
 */
function buildProject(knowledge, topics = ['alpha']) {
  const root = setupFixture('kb-fill-');
  writeJson(path.join(root, '.agentic-workflows', 'manifest.json'), { work_units: { pay: { work_type: 'bugfix' } } });
  writeJson(path.join(root, '.agentic-workflows', 'pay', 'manifest.json'), {
    name: 'pay', work_type: 'bugfix', status: 'in-progress',
    phases: {},
  });
  for (const topic of topics) writeRecord(root, topic, `The ${topic} decision.`);
  writeJson(files(root).config, { knowledge });
  return root;
}

/** @param {string} root @param {string} topic @param {string} body */
function writeRecord(root, topic, body) {
  createFile(statePath(root), layout.record('pay', topic), `# ${topic}\n\n${body}\n`);
}

/** A topic's record as the project names it. @param {string} topic */
const record = (topic) => `.agentic-workflows/${layout.record('pay', topic)}`;

/** A topic's record's absolute path, as a regular expression matches it. @param {string} root @param {string} topic */
const named = (root, topic) => path.join(root, record(topic)).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/** A topic's record as the store knows it, state-relative. @param {string} topic */
const identity = (topic) => layout.record('pay', topic);

/** The project's knowledge files, in its state. @param {string} root */
const files = (root) => knowledgeFiles(statePath(root));

/** One record's keyword side written as its project's config says. @param {string} root @param {string} topic */
const indexOne = (root, topic) => indexPath(statePath(root), identity(topic), loadSettings(files(root)));

/** @param {string} root */
const loaded = (root) => store.loadStore(files(root).store);

/** @param {string} root */
const metadata = (root) => store.readMetadata(files(root).metadata);

/** @param {string} root */
const awaiting = (root) => store.chunksWithoutVector(loaded(root)).map((chunk) => chunk.topic);

/** @param {string} root */
function cleanup(root) {
  cleanupFixture(root);
}

describe('the launch — only a provider that can embed, only while chunks await', () => {
  let root;
  afterEach(() => cleanup(root));

  it('a single-file index over a provider that can embed launches the fill for its project', async (t) => {
    const launched = recordLaunches(t);
    root = buildProject(STUB);
    const res = await engineKnowledge(root, ['index', record('alpha')]);
    assert.strictEqual(res.code, 0, res.stderr);
    assert.deepStrictEqual(launched, [statePath(root)]);
    assert.deepStrictEqual(awaiting(root), ['alpha'], 'the keyword side alone was written');
  });

  it('a keyword-only store never launches one', async (t) => {
    const launched = recordLaunches(t);
    root = buildProject({ provider: null });
    assert.strictEqual((await engineKnowledge(root, ['index', record('alpha')])).code, 0);
    assert.deepStrictEqual(launched, []);
  });

  it('a provider whose key does not resolve launches none — its vectors wait for the key', async (t) => {
    const launched = recordLaunches(t);
    const openai = { provider: 'openai', model: 'text-embedding-3-small', dimensions: 8 };
    root = buildProject(openai);
    store.saveStore(store.createStore(), files(root).store);
    store.writeMetadata(files(root).metadata, { ...openai, last_indexed: null });
    assert.strictEqual((await engineKnowledge(root, ['index', record('alpha')])).code, 0);
    assert.deepStrictEqual(awaiting(root), ['alpha']);
    assert.deepStrictEqual(launched, []);
  });

  it('a write that leaves nothing awaiting launches none', async (t) => {
    root = buildProject(STUB);
    const launched = recordLaunches(t);
    await engineKnowledge(root, ['index']);
    launched.length = 0;
    assert.strictEqual((await engineKnowledge(root, ['index', record('alpha')])).code, 0);
    assert.deepStrictEqual(awaiting(root), [], 'the re-index reused the vector its text already had');
    assert.deepStrictEqual(launched, []);
  });

  it('a transaction launches one fill for all its writes', (t) => {
    const launched = recordLaunches(t);
    root = buildProject(STUB, ['alpha', 'beta']);
    /** @type {string[]} */
    const warnings = [];
    syncKnowledge(root, [{ index: identity('alpha') }, { index: identity('beta') }], warnings);
    assert.deepStrictEqual(warnings, []);
    assert.deepStrictEqual(awaiting(root).sort(), ['alpha', 'beta']);
    assert.deepStrictEqual(launched, [statePath(root)]);
  });

  it('a transaction that brings a work unit back in line launches the fill for what it left awaiting', (t) => {
    const launched = recordLaunches(t);
    root = buildProject(STUB, ['alpha', 'beta']);
    /** @type {string[]} */
    const warnings = [];
    syncKnowledge(root, [{ reindex: 'pay' }], warnings);
    assert.deepStrictEqual(warnings, []);
    assert.deepStrictEqual(awaiting(root).sort(), ['alpha', 'beta']);
    assert.deepStrictEqual(launched, [statePath(root)]);
  });

  it('a transaction that only removes launches none', (t) => {
    const launched = recordLaunches(t);
    root = buildProject(STUB, ['alpha', 'beta']);
    syncKnowledge(root, [{ index: identity('alpha') }, { index: identity('beta') }], []);
    launched.length = 0;
    syncKnowledge(root, [{ remove: { workUnit: 'pay', phase: 'record', topic: 'alpha' } }], []);
    assert.deepStrictEqual(awaiting(root), ['beta'], 'a chunk still awaits, but no write of this transaction left it');
    assert.deepStrictEqual(launched, []);
  });

  it('launches `engine knowledge fill` detached, no conversation\'s, its output ignored, never waited on', (t) => {
    /** @type {any[]} */
    const spawned = [];
    /** @type {string[]} */
    const handled = [];
    let unrefed = false;
    t.mock.method(childProcess, 'spawn', (...args) => {
      spawned.push(args);
      return { on: (/** @type {string} */ event) => { handled.push(event); }, unref: () => { unrefed = true; } };
    });
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-launch-'));
    withEnv({ CLAUDE_CODE_SESSION_ID: 'launching' }, () => launcher.launch(root, ['knowledge', 'fill']));
    const [[file, argv, { env, ...options }]] = spawned;
    assert.deepStrictEqual([spawned.length, file, argv, options], [1, process.execPath, [ENGINE_CJS, 'knowledge', 'fill'], { cwd: root, detached: true, stdio: 'ignore' }]);
    assert.deepStrictEqual([Object.hasOwn(env, 'CLAUDE_CODE_SESSION_ID'), env.AGENTIC_WORKFLOWS_CONFIG_DIR], [false, process.env.AGENTIC_WORKFLOWS_CONFIG_DIR], 'the launcher\'s environment, but the session id');
    assert.ok(unrefed);
    assert.deepStrictEqual(handled, ['error'], 'a fill that cannot start never throws in its launcher');
  });
});

describe('the fill — each vector into the chunks whose text it embeds', () => {
  let root;
  beforeEach(() => {
    root = buildProject(STUB, ['alpha', 'beta']);
    for (const topic of ['alpha', 'beta']) indexOne(root, topic);
  });
  afterEach(() => cleanup(root));

  /**
   * The stub provider, recording every text it is asked for; `during` runs
   * inside the first call — a peer writing mid-fill.
   * @param {() => void} [during]
   */
  function spy(during = () => {}) {
    const stub = new StubProvider({ dimensions: STUB.dimensions });
    /** @type {string[][]} */
    const batches = [];
    return {
      batches,
      model: () => stub.model(),
      dimensions: () => stub.dimensions(),
      async embedBatch(/** @type {string[]} */ texts) {
        if (batches.length === 0) during();
        batches.push(texts);
        return stub.embedBatch(texts);
      },
    };
  }

  it('embeds every chunk awaiting a vector, and records that the fill fell short of nothing', async () => {
    const provider = spy();
    const vectoring = await fillVectors(files(root), STUB, provider, () => true);
    assert.deepStrictEqual(vectoring, { unembedded: [], awaiting: 0 });
    assert.deepStrictEqual(awaiting(root), []);
    assert.strictEqual(metadata(root).fill_failure, null);
  });

  it('a chunk re-cut while its text was embedded takes no stale vector — and its new text is embedded in turn', async () => {
    const provider = spy(() => {
      writeRecord(root, 'alpha', 'The alpha decision, revised.');
      indexOne(root, 'alpha');
    });
    const vectoring = await fillVectors(files(root), STUB, provider, () => true);
    assert.deepStrictEqual(vectoring, { unembedded: [], awaiting: 0 });
    assert.strictEqual(provider.batches.length, 2, 'the first round, then the text that came to await one meanwhile');
    const [alpha] = store.allChunks(loaded(root)).filter((chunk) => chunk.topic === 'alpha');
    assert.match(alpha.content, /revised/);
    const vector = store.vectorsByContentHash(loaded(root)).get(alpha.content_hash);
    assert.deepStrictEqual([...vector], new StubProvider({ dimensions: STUB.dimensions }).embed(alpha.content).map(Math.fround),
      'the vector of its own text');
  });

  it('stops when the store is rebuilt with another model of the same width while it embeds — no vector of the old model lands', async () => {
    const provider = spy(() => {
      store.writeMetadata(files(root).metadata, { ...metadata(root), model: 'another' });
    });
    await assert.rejects(fillVectors(files(root), STUB, provider, () => true), /The store's embedder changed during index/);
    assert.deepStrictEqual(awaiting(root).sort(), ['alpha', 'beta']);
  });

  it('never tries a text twice in one fill — a refused text waits for the next', async () => {
    const stub = new StubProvider({ dimensions: STUB.dimensions });
    let calls = 0;
    const refusing = {
      model: () => 'stub',
      dimensions: () => STUB.dimensions,
      async embedBatch(/** @type {string[]} */ texts) {
        calls += 1;
        if (texts.some((text) => text.includes('beta'))) {
          const { InvalidRequestError } = require('../../skills/workflows-engine/scripts/kernel/knowledge/providers/openai-engine.cjs');
          throw new InvalidRequestError('HTTP 400: input refused');
        }
        return stub.embedBatch(texts);
      },
    };
    const vectoring = await fillVectors(files(root), STUB, refusing, () => true);
    assert.deepStrictEqual(vectoring.unembedded.map(({ file }) => file), [identity('beta')]);
    assert.strictEqual(vectoring.awaiting, 1);
    assert.strictEqual(calls, 3, 'the batch, then file by file — and no second round for the refused text');
  });
});

describe('the fill — one at a time, its shortfall recorded and cleared', () => {
  let endpoint;
  let root;

  before(async () => {
    endpoint = await embeddingEndpoint(8);
  });
  after(() => endpoint.close());

  beforeEach(() => {
    root = buildProject(endpoint.config);
    indexOne(root, 'alpha');
    endpoint.mode = 'ok';
    endpoint.requests.length = 0;
  });
  afterEach(() => cleanup(root));

  it('a second fill finds a live fill\'s claim and ends at once, embedding nothing', async () => {
    fs.writeFileSync(files(root).fill, JSON.stringify({ pid: process.pid, pid_start: processStartTime(process.pid) }));
    assert.strictEqual(await fill(statePath(root)), null);
    assert.deepStrictEqual(endpoint.requests, []);
    assert.deepStrictEqual(awaiting(root), ['alpha']);
    assert.ok(fs.existsSync(files(root).fill), 'the live claim is left alone');
  });

  it('takes over the claim of a fill no longer running, and releases its own', async () => {
    fs.writeFileSync(files(root).fill, JSON.stringify({ pid: 2147483646, pid_start: null }));
    assert.deepStrictEqual(await fill(statePath(root)), { unembedded: [], awaiting: 0 });
    assert.deepStrictEqual(awaiting(root), []);
    assert.ok(!fs.existsSync(files(root).fill));
  });

  it('releases its claim when it throws', async () => {
    fs.writeFileSync(files(root).config, '{ not json');
    await assert.rejects(fill(statePath(root)));
    assert.ok(!fs.existsSync(files(root).fill));
  });

  it('a manifest it cannot read is recorded as a shortfall — nothing is pruned on a guess', async () => {
    fs.writeFileSync(path.join(root, '.agentic-workflows', 'manifest.json'), '{ not json');
    assert.deepStrictEqual(await fill(statePath(root)), { unembedded: [], awaiting: 0 });
    assert.deepStrictEqual(awaiting(root), []);
    assert.match(String(metadata(root).fill_failure), /manifest/i);
  });

  it('records why it fell short, the next search says so, and a fill that lands everything clears it', async () => {
    endpoint.mode = 'quota';
    const short = await fill(statePath(root));
    assert.strictEqual(short && short.awaiting, 1);
    assert.match(String(metadata(root).fill_failure),
      new RegExp(`^${named(root, 'alpha')}: Embeddings endpoint request refused: the account is out of quota \\(HTTP 429\\)\\.`));
    assert.ok(!fs.existsSync(files(root).fill), 'the claim is released whatever the outcome');

    endpoint.mode = 'ok';
    const searched = await engineKnowledge(root, ['query', 'the alpha decision']);
    assert.match(searched.stdout, new RegExp(`^\\[1 chunks await vectors — searched by keyword alone; each start retries them\\]\\n\\[the last vector fill fell short — ${named(root, 'alpha')}: `));
    assert.match((await engineKnowledge(root, ['status'])).stdout, new RegExp(`^Last vector fill fell short: ${named(root, 'alpha')}: `, 'm'));

    assert.deepStrictEqual(await fill(statePath(root)), { unembedded: [], awaiting: 0 });
    assert.strictEqual(metadata(root).fill_failure, null);
    assert.doesNotMatch((await engineKnowledge(root, ['query', 'the alpha decision'])).stdout, /fell short/);
  });

  it('a shortfall survives the keyword writes after it — only a fill clears it', async () => {
    endpoint.mode = 'quota';
    await fill(statePath(root));
    const recorded = metadata(root).fill_failure;
    assert.ok(recorded);
    writeRecord(root, 'alpha', 'The alpha decision, revised.');
    indexOne(root, 'alpha');
    assert.strictEqual(metadata(root).fill_failure, recorded);
  });

  it('a keyword-only store is never filled', async () => {
    writeJson(files(root).config, { knowledge: { provider: null } });
    fs.rmSync(files(root).store);
    fs.rmSync(files(root).metadata);
    indexOne(root, 'alpha');
    assert.strictEqual(await fill(statePath(root)), null);
    assert.deepStrictEqual(endpoint.requests, []);
  });

  it('the fill verb is silent when it lands everything, and says what fell short otherwise', async () => {
    assert.deepStrictEqual(await engineKnowledge(root, ['fill']), { code: 0, stdout: '', stderr: '' });
    writeRecord(root, 'alpha', 'The alpha decision, revised.');
    indexOne(root, 'alpha');
    endpoint.mode = 'quota';
    const short = await engineKnowledge(root, ['fill']);
    assert.strictEqual(short.code, 1);
    assert.match(short.stderr, new RegExp(`^Failed to embed ${named(root, 'alpha')}: .*out of quota.*\\nEach is searchable by keyword; its vectors come at the next start\\.\\n$`));
  });
});

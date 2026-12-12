'use strict';

// Layer: unit.

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const os = require('os');

const {
  loadConfig,
  readConfigFile,
  resolveProvider,
  writeConfigFile,
  loadCredentials,
  writeCredentials,
  resolveApiKey,
  systemConfigPath,
  credentialsPath,
  DEFAULTS,
  PROVIDER_ENV_VARS,
} = require('../../skills/workflows-engine/scripts/kernel/knowledge/config.cjs');
const { StubProvider } = require('../../skills/workflows-engine/scripts/kernel/knowledge/embeddings.cjs');
const {
  buildSystemConfigOpenAI,
  buildSystemConfigStub,
  buildProjectConfigEmpty,
  detectSystemConfig,
  detectProjectInit,
  describeValidationError,
} = require('../../skills/workflows-engine/scripts/domain/knowledge/setup.cjs');
const { resolveSimilarityThreshold } = require('../../skills/workflows-engine/scripts/domain/knowledge/query.cjs');
const { knowledgeFiles } = require('../../skills/workflows-engine/scripts/kernel/knowledge/files.cjs');
const { QuotaError, RateLimitError, WaitBudget } = require('../../skills/workflows-engine/scripts/kernel/knowledge/providers/openai-engine.cjs');

let tmpDir;

function setup() {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-config-'));
}

function teardown() {
  fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}

function writeJSON(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

/**
 * Every rename made while the test runs: its source, its target, what the
 * source held, and what the target held just before it was replaced.
 * @param {import('node:test').TestContext} t
 */
function watchRenames(t) {
  const rename = fs.renameSync;
  /** @type {{from: string, to: string, held: string, replaced: string}[]} */
  const renames = [];
  t.mock.method(fs, 'renameSync', (/** @type {string} */ from, /** @type {string} */ to) => {
    renames.push({ from, to, held: fs.readFileSync(from, 'utf8'), replaced: fs.readFileSync(to, 'utf8') });
    rename(from, to);
  });
  return renames;
}

/**
 * `write` over the existing `filePath` lands through one temp file beside it,
 * renamed into place: the target keeps what it held until the rename, and
 * nothing is left behind.
 * @param {import('node:test').TestContext} t @param {string} filePath @param {() => void} write
 */
function assertRenamedIn(t, filePath, write) {
  const old = fs.readFileSync(filePath, 'utf8');
  const renames = watchRenames(t);

  write();

  assert.deepStrictEqual(renames.map(({ from, to, replaced }) => [path.dirname(from), to, replaced]), [[path.dirname(filePath), filePath, old]]);
  assert.notStrictEqual(renames[0].from, filePath, 'the write went straight to the target');
  assert.strictEqual(renames[0].held, fs.readFileSync(filePath, 'utf8'));
  assert.notStrictEqual(renames[0].held, old);
  assert.deepStrictEqual(fs.readdirSync(path.dirname(filePath)), [path.basename(filePath)]);
}

// ---------------------------------------------------------------------------
// readConfigFile
// ---------------------------------------------------------------------------

describe('readConfigFile', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('returns null when file does not exist', () => {
    const result = readConfigFile(path.join(tmpDir, 'missing.json'));
    assert.strictEqual(result, null);
  });

  it('reads a config file with the knowledge wrapper and returns unwrapped object', () => {
    const filePath = path.join(tmpDir, 'config.json');
    writeJSON(filePath, { knowledge: { provider: 'openai', model: 'text-embedding-3-small' } });
    const result = readConfigFile(filePath);
    assert.deepStrictEqual(result, { provider: 'openai', model: 'text-embedding-3-small' });
  });

  it('throws for a knowledge-owned config file missing the knowledge wrapper', () => {
    const filePath = path.join(tmpDir, 'bad.json');
    writeJSON(filePath, { provider: 'openai' });
    assert.throws(() => readConfigFile(filePath), /missing the required top-level "knowledge" key/);
  });

  it('sharedFile: returns null for a config file without a knowledge key', () => {
    const filePath = path.join(tmpDir, 'shared.json');
    writeJSON(filePath, { editor: { theme: 'dark' } });
    assert.strictEqual(readConfigFile(filePath, { sharedFile: true }), null);
  });

  it('throws for a config file that is not a JSON object', () => {
    const filePath = path.join(tmpDir, 'array-root.json');
    writeJSON(filePath, [1, 2, 3]);
    assert.throws(() => readConfigFile(filePath), /must be a JSON object/);
  });

  it('throws for invalid JSON', () => {
    const filePath = path.join(tmpDir, 'broken.json');
    fs.writeFileSync(filePath, '{not json', 'utf8');
    assert.throws(() => readConfigFile(filePath), /Invalid JSON/);
  });

  it('throws when knowledge key is not an object', () => {
    const filePath = path.join(tmpDir, 'array.json');
    writeJSON(filePath, { knowledge: [1, 2, 3] });
    assert.throws(() => readConfigFile(filePath), /must be an object/);
  });
});

// ---------------------------------------------------------------------------
// DEFAULTS
// ---------------------------------------------------------------------------

describe('DEFAULTS', () => {
  it('holds the one default decay_base_stability, 5', () => {
    assert.strictEqual(DEFAULTS.decay_base_stability, 5);
  });

  it('keeps similarity_threshold below the scores a real embedding model gives relevant text', () => {
    // OpenAI text-embedding-3-small scores relevant query→chunk pairs at
    // 0.5–0.7 and off-topic ones around 0.2. A threshold at or above 0.5
    // empties the vector leg of every hybrid query and the store degrades to
    // keyword-only without saying so.
    assert.ok(
      DEFAULTS.similarity_threshold < 0.5,
      `similarity_threshold ${DEFAULTS.similarity_threshold} reaches the 0.5–0.7 band relevant OpenAI vectors score in — hybrid search would silently run keyword-only`
    );
    assert.ok(
      DEFAULTS.similarity_threshold > 0.2,
      `similarity_threshold ${DEFAULTS.similarity_threshold} sits in the noise band (off-topic pairs score ≈0.2) — every query would return unrelated chunks`
    );
  });
});

// ---------------------------------------------------------------------------
// resolveSimilarityThreshold
// ---------------------------------------------------------------------------

describe('resolveSimilarityThreshold', () => {
  it('falls back to DEFAULTS when the key is absent', () => {
    assert.strictEqual(resolveSimilarityThreshold({}), DEFAULTS.similarity_threshold);
  });

  it('passes an explicit 0 through unrewritten', () => {
    assert.strictEqual(resolveSimilarityThreshold({ similarity_threshold: 0 }), 0);
  });

  it('passes a configured override through', () => {
    assert.strictEqual(resolveSimilarityThreshold({ similarity_threshold: 0.45 }), 0.45);
  });
});

// ---------------------------------------------------------------------------
// loadConfig
// ---------------------------------------------------------------------------

describe('loadConfig', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('returns defaults when no config files exist', () => {
    const cfg = loadConfig({
      systemPath: path.join(tmpDir, 'sys.json'),
      projectPath: path.join(tmpDir, 'proj.json'),
    });
    assert.strictEqual(cfg.similarity_threshold, DEFAULTS.similarity_threshold);
    assert.strictEqual(cfg.decay_prune_below, DEFAULTS.decay_prune_below);
    assert.ok(cfg.decay_weights && typeof cfg.decay_weights === 'object');
    assert.strictEqual(cfg.decay_weights.feature, DEFAULTS.decay_weights.feature);
    assert.strictEqual(cfg.provider, undefined);
    assert.strictEqual(cfg._api_key, null);
  });

  it('reads system config when project config is absent', () => {
    const sysPath = path.join(tmpDir, 'sys.json');
    writeJSON(sysPath, { knowledge: { provider: 'stub', dimensions: 256 } });
    const cfg = loadConfig({
      systemPath: sysPath,
      projectPath: path.join(tmpDir, 'proj.json'),
    });
    assert.strictEqual(cfg.provider, 'stub');
    assert.strictEqual(cfg.dimensions, 256);
  });

  it('reads project config when system config is absent', () => {
    const projPath = path.join(tmpDir, 'proj.json');
    writeJSON(projPath, { knowledge: { provider: 'stub', decay_prune_below: 0.2 } });
    const cfg = loadConfig({
      systemPath: path.join(tmpDir, 'sys.json'),
      projectPath: projPath,
    });
    assert.strictEqual(cfg.provider, 'stub');
    assert.strictEqual(cfg.decay_prune_below, 0.2);
  });

  it('merges system and project configs with project taking precedence', () => {
    const sysPath = path.join(tmpDir, 'sys.json');
    const projPath = path.join(tmpDir, 'proj.json');
    writeJSON(sysPath, { knowledge: { provider: 'stub', dimensions: 128, decay_prune_below: 0.2 } });
    writeJSON(projPath, { knowledge: { dimensions: 256 } });
    const cfg = loadConfig({ systemPath: sysPath, projectPath: projPath });
    assert.strictEqual(cfg.provider, 'stub');
    assert.strictEqual(cfg.dimensions, 256); // project overrides
    assert.strictEqual(cfg.decay_prune_below, 0.2); // system falls through
  });

  it('carries an explicit similarity_threshold: 0 through the merge', () => {
    const projPath = path.join(tmpDir, 'proj.json');
    writeJSON(projPath, { knowledge: { provider: 'stub', similarity_threshold: 0 } });
    const cfg = loadConfig({ systemPath: path.join(tmpDir, 'sys.json'), projectPath: projPath });
    assert.strictEqual(cfg.similarity_threshold, 0);
  });

  it('resolves api key from OPENAI_API_KEY when provider is openai', () => {
    const sysPath = path.join(tmpDir, 'sys.json');
    writeJSON(sysPath, { knowledge: { provider: 'openai' } });
    const oldVal = process.env.OPENAI_API_KEY;
    process.env.OPENAI_API_KEY = 'sk-test-123';
    try {
      const cfg = loadConfig({
        systemPath: sysPath,
        projectPath: path.join(tmpDir, 'proj.json'),
        credentialsPath: path.join(tmpDir, 'credentials.json'),
      });
      assert.strictEqual(cfg._api_key, 'sk-test-123');
    } finally {
      if (oldVal === undefined) delete process.env.OPENAI_API_KEY;
      else process.env.OPENAI_API_KEY = oldVal;
    }
  });

  it('returns null api key when env var is not set and no credentials file', () => {
    const sysPath = path.join(tmpDir, 'sys.json');
    writeJSON(sysPath, { knowledge: { provider: 'openai' } });
    const oldVal = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    try {
      const cfg = loadConfig({
        systemPath: sysPath,
        projectPath: path.join(tmpDir, 'proj.json'),
        credentialsPath: path.join(tmpDir, 'credentials.json'),
      });
      assert.strictEqual(cfg._api_key, null);
    } finally {
      if (oldVal !== undefined) process.env.OPENAI_API_KEY = oldVal;
    }
  });

  it('returns null api key when env var is empty string and no credentials file', () => {
    const sysPath = path.join(tmpDir, 'sys.json');
    writeJSON(sysPath, { knowledge: { provider: 'openai' } });
    const oldVal = process.env.OPENAI_API_KEY;
    process.env.OPENAI_API_KEY = '';
    try {
      const cfg = loadConfig({
        systemPath: sysPath,
        projectPath: path.join(tmpDir, 'proj.json'),
        credentialsPath: path.join(tmpDir, 'credentials.json'),
      });
      assert.strictEqual(cfg._api_key, null);
    } finally {
      if (oldVal === undefined) delete process.env.OPENAI_API_KEY;
      else process.env.OPENAI_API_KEY = oldVal;
    }
  });

  it('falls back to credentials file when env var is not set', () => {
    const sysPath = path.join(tmpDir, 'sys.json');
    const credPath = path.join(tmpDir, 'credentials.json');
    writeJSON(sysPath, { knowledge: { provider: 'openai' } });
    writeJSON(credPath, { credentials: { openai: { api_key: 'sk-from-file' } } });
    const oldVal = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    try {
      const cfg = loadConfig({
        systemPath: sysPath,
        projectPath: path.join(tmpDir, 'proj.json'),
        credentialsPath: credPath,
      });
      assert.strictEqual(cfg._api_key, 'sk-from-file');
    } finally {
      if (oldVal !== undefined) process.env.OPENAI_API_KEY = oldVal;
    }
  });

  it('env var wins over credentials file when both are set', () => {
    const sysPath = path.join(tmpDir, 'sys.json');
    const credPath = path.join(tmpDir, 'credentials.json');
    writeJSON(sysPath, { knowledge: { provider: 'openai' } });
    writeJSON(credPath, { credentials: { openai: { api_key: 'sk-from-file' } } });
    const oldVal = process.env.OPENAI_API_KEY;
    process.env.OPENAI_API_KEY = 'sk-from-env';
    try {
      const cfg = loadConfig({
        systemPath: sysPath,
        projectPath: path.join(tmpDir, 'proj.json'),
        credentialsPath: credPath,
      });
      assert.strictEqual(cfg._api_key, 'sk-from-env');
    } finally {
      if (oldVal === undefined) delete process.env.OPENAI_API_KEY;
      else process.env.OPENAI_API_KEY = oldVal;
    }
  });

  it('returns null api key when provider is not configured', () => {
    const sysPath = path.join(tmpDir, 'sys.json');
    writeJSON(sysPath, { knowledge: {} });
    const cfg = loadConfig({
      systemPath: sysPath,
      projectPath: path.join(tmpDir, 'proj.json'),
      credentialsPath: path.join(tmpDir, 'credentials.json'),
    });
    assert.strictEqual(cfg._api_key, null);
  });

  it('names nothing ignored in a config that holds only known settings', () => {
    const sysPath = path.join(tmpDir, 'sys.json');
    const projPath = path.join(tmpDir, 'proj.json');
    writeJSON(sysPath, { knowledge: { provider: 'stub', dimensions: 64, similarity_threshold: 0.4 } });
    writeJSON(projPath, { knowledge: { decay_prune_below: false, decay_base_stability: 8, decay_weights: { epic: 2 } } });
    assert.deepStrictEqual(loadConfig({ systemPath: sysPath, projectPath: projPath })._ignored, []);
  });
});

// ---------------------------------------------------------------------------
// loadConfig — a mistake in either file warns and falls back
// ---------------------------------------------------------------------------

describe('loadConfig — a mistake in either file', () => {
  beforeEach(setup);
  afterEach(teardown);

  /** The config the two files load to, each written only where given. */
  function load({ system, project } = {}) {
    const systemPath = path.join(tmpDir, 'sys.json');
    const projectPath = path.join(tmpDir, 'proj.json');
    if (system) writeJSON(systemPath, { knowledge: system });
    if (project) writeJSON(projectPath, { knowledge: project });
    return { cfg: loadConfig({ systemPath, projectPath }), systemPath, projectPath };
  }

  /** Each key's invalid values, as the warning shows them. */
  const INVALID = {
    similarity_threshold: {
      expected: 'a number from 0 to 1',
      values: [['"0.5"', '0.5'], ['2', 2], ['-1', -1], ['true', true], ['[]', []]],
    },
    decay_prune_below: {
      expected: 'false or a number from 0 to 1',
      values: [['-0.5', -0.5], ['1.5', 1.5], ['"0.5"', '0.5'], ['true', true]],
    },
    decay_base_stability: {
      expected: 'a number above 0',
      values: [['0', 0], ['-3', -3], ['"5"', '5'], ['false', false]],
    },
    decay_weights: {
      expected: 'an object giving work types numbers of 0 or more',
      values: [['3', 3], ['[1]', [1]], ['{"feature":-1}', { feature: -1 }], ['{"feature":"high"}', { feature: 'high' }]],
    },
  };

  for (const [key, { expected, values }] of Object.entries(INVALID)) {
    for (const [shown, value] of values) {
      for (const level of ['system', 'project']) {
        it(`ignores ${key} ${shown} in the ${level} config for its default, naming it`, () => {
          const { cfg, systemPath, projectPath } = load({ [level]: { [key]: value } });
          assert.deepStrictEqual(cfg[key], DEFAULTS[key]);
          const file = level === 'system' ? systemPath : projectPath;
          assert.deepStrictEqual(cfg._ignored, [`${key} in ${file} is ignored: ${shown} is not ${expected}`]);
        });
      }
    }
  }

  for (const level of ['system', 'project']) {
    it(`leaves an unknown key in the ${level} config out, naming it — whatever its value`, () => {
      const { cfg, systemPath, projectPath } = load({ [level]: { provider: 'stub', strategy: 'hybrid', notes: null } });
      const file = level === 'system' ? systemPath : projectPath;
      assert.strictEqual(cfg.provider, 'stub');
      assert.ok(!('strategy' in cfg) && !('notes' in cfg));
      assert.deepStrictEqual(cfg._ignored, [
        `strategy in ${file} is ignored: not a knowledge setting`,
        `notes in ${file} is ignored: not a knowledge setting`,
      ]);
    });
  }

  it("names each file's mistakes, the system config's first", () => {
    const { cfg, systemPath, projectPath } = load({ system: { cadence: 3 }, project: { similarity_threshold: 7 } });
    assert.deepStrictEqual(cfg._ignored, [
      `cadence in ${systemPath} is ignored: not a knowledge setting`,
      `similarity_threshold in ${projectPath} is ignored: 7 is not a number from 0 to 1`,
    ]);
  });

  it("leaves the system config's value in force beneath a project value it ignores", () => {
    const { cfg } = load({ system: { similarity_threshold: 0.45 }, project: { similarity_threshold: '0.5' } });
    assert.strictEqual(cfg.similarity_threshold, 0.45);
  });

  it('takes the bounds of every range', () => {
    for (const [key, value] of [
      ['similarity_threshold', 0], ['similarity_threshold', 1],
      ['decay_prune_below', 0], ['decay_prune_below', 1], ['decay_prune_below', false],
      ['decay_base_stability', 0.5], ['decay_weights', {}], ['decay_weights', { epic: 0, feature: 2.5 }],
    ]) {
      const { cfg } = load({ project: { [key]: value } });
      assert.deepStrictEqual(cfg[key], value, key);
      assert.deepStrictEqual(cfg._ignored, [], key);
    }
  });

  it('unsets a tuning key set to null — the default applies — and names nothing', () => {
    const { cfg } = load({ system: { similarity_threshold: 0.45, decay_base_stability: 8 }, project: { similarity_threshold: null } });
    assert.ok(!('similarity_threshold' in cfg));
    assert.strictEqual(resolveSimilarityThreshold(cfg), DEFAULTS.similarity_threshold);
    assert.strictEqual(cfg.decay_base_stability, 8);
    assert.deepStrictEqual(cfg._ignored, []);
  });

  it('reads the provider settings as written, whatever their value — they refuse where they are used', () => {
    const { cfg } = load({ project: { provider: 'nonexistent', model: 7, dimensions: 'wide', base_url: false } });
    assert.deepStrictEqual([cfg.provider, cfg.model, cfg.dimensions, cfg.base_url], ['nonexistent', 7, 'wide', false]);
    assert.deepStrictEqual(cfg._ignored, []);
    assert.throws(() => resolveProvider(cfg), /Provider "nonexistent" is not available/);
    assert.throws(
      () => resolveProvider(load({ project: { provider: 'openai-compatible', model: 'm', dimensions: 8 } }).cfg),
      /requires a "base_url"/
    );
  });

  it('still refuses a file that is not valid JSON, or whose knowledge is not an object', () => {
    const systemPath = path.join(tmpDir, 'sys.json');
    const projectPath = path.join(tmpDir, 'proj.json');
    fs.writeFileSync(projectPath, '{ not json', 'utf8');
    assert.throws(() => loadConfig({ systemPath, projectPath }), /Invalid JSON/);
    writeJSON(projectPath, { knowledge: 'hybrid' });
    assert.throws(() => loadConfig({ systemPath, projectPath }), /must be an object/);
  });

  it('never reads a key outside the knowledge object, and never rewrites the file', () => {
    const systemPath = path.join(tmpDir, 'sys.json');
    writeJSON(systemPath, { editor: { theme: 'dark' }, knowledge: { strategy: 'hybrid' } });
    const before = fs.readFileSync(systemPath, 'utf8');
    const cfg = loadConfig({ systemPath, projectPath: path.join(tmpDir, 'proj.json') });
    assert.ok(!('editor' in cfg));
    assert.deepStrictEqual(cfg._ignored, [`strategy in ${systemPath} is ignored: not a knowledge setting`]);
    assert.strictEqual(fs.readFileSync(systemPath, 'utf8'), before);
  });
});

// ---------------------------------------------------------------------------
// resolveProvider
// ---------------------------------------------------------------------------

describe('resolveProvider', () => {
  it('returns StubProvider when provider is stub', () => {
    const provider = resolveProvider({ provider: 'stub' });
    assert.ok(provider instanceof StubProvider);
    assert.strictEqual(provider.dimensions(), 128); // default
  });

  it('StubProvider respects custom dimensions from config', () => {
    const provider = resolveProvider({ provider: 'stub', dimensions: 256 });
    assert.ok(provider instanceof StubProvider);
    assert.strictEqual(provider.dimensions(), 256);
  });

  it('StubProvider does not need an API key', () => {
    const provider = resolveProvider({ provider: 'stub', _api_key: null });
    assert.ok(provider instanceof StubProvider);
  });

  it('returns null when no provider field is configured (keyword-only mode)', () => {
    const provider = resolveProvider({});
    assert.strictEqual(provider, null);
  });

  it('returns null when provider is undefined (keyword-only mode)', () => {
    const provider = resolveProvider({ provider: undefined, _api_key: null });
    assert.strictEqual(provider, null);
  });

  it('errors for unknown provider names', () => {
    assert.throws(
      () => resolveProvider({ provider: 'nonexistent', _api_key: 'sk-123' }),
      /not available/
    );
  });

  it('returns null for a config naming no provider (keyword-only mode)', () => {
    const provider = resolveProvider({ _api_key: null });
    assert.strictEqual(provider, null);
  });

  it('throws when config is not an object', () => {
    assert.throws(() => resolveProvider(null), /config is required/);
    assert.throws(() => resolveProvider(undefined), /config is required/);
  });

  describe('an openai provider, on the patience it is given', () => {
    const OPENAI = { provider: 'openai', _api_key: 'sk-test', model: 'text-embedding-3-small', dimensions: 2 };
    let fetch0;

    beforeEach(() => {
      fetch0 = globalThis.fetch;
    });

    afterEach(() => {
      globalThis.fetch = fetch0;
    });

    it('gives up on an endpoint that never answers after the timeout it is given', { timeout: 5000 }, async () => {
      globalThis.fetch = (_url, init) => new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () => reject(init.signal.reason));
      });
      await assert.rejects(resolveProvider(OPENAI, { timeoutMs: 50 }).embedBatch(['x']), /timed out after 0\.05s/);
    });

    it('waits out a rate limit no longer than the budget it is given', async () => {
      let requests = 0;
      globalThis.fetch = async () => {
        requests += 1;
        return { ok: false, status: 429, headers: new Headers({ 'retry-after': '1' }), text: async () => 'Rate limit reached' };
      };
      await assert.rejects(resolveProvider(OPENAI, { waitBudget: new WaitBudget(0) }).embedBatch(['x']), RateLimitError);
      assert.strictEqual(requests, 1);
    });
  });
});

// ---------------------------------------------------------------------------
// loadCredentials
// ---------------------------------------------------------------------------

describe('loadCredentials', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('returns null when the file does not exist', () => {
    const result = loadCredentials(path.join(tmpDir, 'missing.json'));
    assert.strictEqual(result, null);
  });

  it('reads a credentials file and returns the unwrapped credentials object', () => {
    const filePath = path.join(tmpDir, 'credentials.json');
    writeJSON(filePath, { credentials: { openai: { api_key: 'sk-123' } } });
    const result = loadCredentials(filePath);
    assert.deepStrictEqual(result, { openai: { api_key: 'sk-123' } });
  });

  it('throws for invalid JSON', () => {
    const filePath = path.join(tmpDir, 'bad.json');
    fs.writeFileSync(filePath, '{not json', 'utf8');
    assert.throws(() => loadCredentials(filePath), /Invalid JSON/);
  });

  it('throws when credentials key is missing', () => {
    const filePath = path.join(tmpDir, 'nowrap.json');
    writeJSON(filePath, { openai: { api_key: 'sk-x' } });
    assert.throws(() => loadCredentials(filePath), /missing the required top-level "credentials" object/);
  });

  it('throws when credentials key is not an object', () => {
    const filePath = path.join(tmpDir, 'arr.json');
    writeJSON(filePath, { credentials: [] });
    assert.throws(() => loadCredentials(filePath), /missing the required top-level "credentials" object/);
  });
});

// ---------------------------------------------------------------------------
// writeCredentials
// ---------------------------------------------------------------------------

describe('writeCredentials', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('writes a credentials file with the expected shape', () => {
    const filePath = path.join(tmpDir, 'credentials.json');
    writeCredentials(filePath, 'openai', 'sk-123');
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.deepStrictEqual(parsed, { credentials: { openai: { api_key: 'sk-123' } } });
  });

  it('writes the file with mode 0600 (user-private)', () => {
    const filePath = path.join(tmpDir, 'credentials.json');
    writeCredentials(filePath, 'openai', 'sk-123');
    const stat = fs.statSync(filePath);
    // Extract the permission bits from the mode — drop higher bits.
    const mode = stat.mode & 0o777;
    assert.strictEqual(mode, 0o600);
  });

  it('creates parent directories when they do not exist', () => {
    const filePath = path.join(tmpDir, 'nested', 'a', 'credentials.json');
    writeCredentials(filePath, 'openai', 'sk-1');
    assert.ok(fs.existsSync(filePath));
  });

  it('merges with existing credentials (no clobber)', () => {
    const filePath = path.join(tmpDir, 'credentials.json');
    writeCredentials(filePath, 'openai', 'sk-openai');
    writeCredentials(filePath, 'anthropic', 'sk-anthropic');
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.strictEqual(parsed.credentials.openai.api_key, 'sk-openai');
    assert.strictEqual(parsed.credentials.anthropic.api_key, 'sk-anthropic');
  });

  it('removes a provider entry when apiKey is null', () => {
    const filePath = path.join(tmpDir, 'credentials.json');
    writeCredentials(filePath, 'openai', 'sk-openai');
    writeCredentials(filePath, 'anthropic', 'sk-anthropic');
    writeCredentials(filePath, 'openai', null);
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.strictEqual(parsed.credentials.openai, undefined);
    assert.strictEqual(parsed.credentials.anthropic.api_key, 'sk-anthropic');
  });

  it('writes atomically: a temp file beside the credentials, renamed over them', (t) => {
    const filePath = path.join(tmpDir, 'credentials.json');
    writeCredentials(filePath, 'openai', 'sk-1');
    assertRenamedIn(t, filePath, () => writeCredentials(filePath, 'openai', 'sk-2'));
  });

  it('rejects a missing provider name', () => {
    const filePath = path.join(tmpDir, 'credentials.json');
    assert.throws(() => writeCredentials(filePath, '', 'sk-1'), /provider name is required/);
    assert.throws(() => writeCredentials(filePath, null, 'sk-1'), /provider name is required/);
  });
});

// ---------------------------------------------------------------------------
// resolveApiKey — precedence (env wins) and fallback behaviour
// ---------------------------------------------------------------------------

describe('resolveApiKey', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('returns the env var value when set', () => {
    const oldVal = process.env.OPENAI_API_KEY;
    process.env.OPENAI_API_KEY = 'sk-env';
    try {
      const credPath = path.join(tmpDir, 'credentials.json');
      const k = resolveApiKey('openai', { credentialsPath: credPath });
      assert.strictEqual(k, 'sk-env');
    } finally {
      if (oldVal === undefined) delete process.env.OPENAI_API_KEY;
      else process.env.OPENAI_API_KEY = oldVal;
    }
  });

  it('falls back to credentials file when env var is not set', () => {
    const oldVal = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    const credPath = path.join(tmpDir, 'credentials.json');
    writeJSON(credPath, { credentials: { openai: { api_key: 'sk-file' } } });
    try {
      const k = resolveApiKey('openai', { credentialsPath: credPath });
      assert.strictEqual(k, 'sk-file');
    } finally {
      if (oldVal !== undefined) process.env.OPENAI_API_KEY = oldVal;
    }
  });

  it('returns null when neither source provides a key', () => {
    const oldVal = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    try {
      const credPath = path.join(tmpDir, 'credentials.json');
      const k = resolveApiKey('openai', { credentialsPath: credPath });
      assert.strictEqual(k, null);
    } finally {
      if (oldVal !== undefined) process.env.OPENAI_API_KEY = oldVal;
    }
  });

  it('returns null for providers with no registered env var', () => {
    const k = resolveApiKey('unknown-provider', {
      credentialsPath: path.join(tmpDir, 'credentials.json'),
    });
    assert.strictEqual(k, null);
  });

  it('returns null when provider is missing/empty', () => {
    assert.strictEqual(resolveApiKey(null), null);
    assert.strictEqual(resolveApiKey(''), null);
  });

  it('treats a whitespace-only env var as unset and falls back to file', () => {
    const oldVal = process.env.OPENAI_API_KEY;
    process.env.OPENAI_API_KEY = '   ';
    const credPath = path.join(tmpDir, 'credentials.json');
    writeJSON(credPath, { credentials: { openai: { api_key: 'sk-file' } } });
    try {
      const k = resolveApiKey('openai', { credentialsPath: credPath });
      assert.strictEqual(k, 'sk-file');
    } finally {
      if (oldVal === undefined) delete process.env.OPENAI_API_KEY;
      else process.env.OPENAI_API_KEY = oldVal;
    }
  });

  it('returns null when credentials file is corrupt (swallowed, not thrown)', () => {
    const oldVal = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    const credPath = path.join(tmpDir, 'credentials.json');
    fs.writeFileSync(credPath, '{not json', 'utf8');
    try {
      const k = resolveApiKey('openai', { credentialsPath: credPath });
      assert.strictEqual(k, null);
    } finally {
      if (oldVal !== undefined) process.env.OPENAI_API_KEY = oldVal;
    }
  });
});

describe('PROVIDER_ENV_VARS', () => {
  it('maps openai to OPENAI_API_KEY', () => {
    assert.strictEqual(PROVIDER_ENV_VARS.openai, 'OPENAI_API_KEY');
  });
});

// ---------------------------------------------------------------------------
// writeConfigFile
// ---------------------------------------------------------------------------

describe('writeConfigFile', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('writes a well-formed JSON file with the knowledge wrapper', () => {
    const filePath = path.join(tmpDir, 'nested', 'config.json');
    writeConfigFile(filePath, { knowledge: { provider: 'openai', dimensions: 1536 } });
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.deepStrictEqual(parsed, { knowledge: { provider: 'openai', dimensions: 1536 } });
  });

  it('creates parent directories when they do not exist', () => {
    const filePath = path.join(tmpDir, 'a', 'b', 'c', 'config.json');
    writeConfigFile(filePath, { knowledge: {} });
    assert.ok(fs.existsSync(filePath));
  });

  it('writes atomically: a temp file beside the config, renamed over it', (t) => {
    const filePath = path.join(tmpDir, 'config.json');
    writeConfigFile(filePath, { knowledge: {} });
    assertRenamedIn(t, filePath, () => writeConfigFile(filePath, { knowledge: { provider: 'openai' } }));
  });

  it('rejects payloads missing the knowledge wrapper', () => {
    const filePath = path.join(tmpDir, 'config.json');
    assert.throws(() => writeConfigFile(filePath, { provider: 'openai' }), /knowledge/);
  });

  it('overwrites an existing file', () => {
    const filePath = path.join(tmpDir, 'config.json');
    writeConfigFile(filePath, { knowledge: { provider: 'stub' } });
    writeConfigFile(filePath, { knowledge: { provider: 'openai' } });
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.strictEqual(parsed.knowledge.provider, 'openai');
  });

  it('replaces the provider settings as a set, and keeps every other knowledge key as the file has it', () => {
    const filePath = path.join(tmpDir, 'config.json');
    writeJSON(filePath, {
      knowledge: {
        provider: 'openai-compatible', base_url: 'http://localhost:1234/v1', model: 'local', dimensions: 768,
        similarity_threshold: 0.4, decay_weights: { epic: 2 }, strategy: 'hybrid',
      },
    });
    writeConfigFile(filePath, { knowledge: { provider: 'openai', model: 'text-embedding-3-small', dimensions: 1536 } });
    assert.deepStrictEqual(JSON.parse(fs.readFileSync(filePath, 'utf8')), {
      knowledge: {
        provider: 'openai', model: 'text-embedding-3-small', dimensions: 1536,
        similarity_threshold: 0.4, decay_weights: { epic: 2 }, strategy: 'hybrid',
      },
    });
    writeConfigFile(filePath, { knowledge: {} });
    assert.deepStrictEqual(JSON.parse(fs.readFileSync(filePath, 'utf8')), {
      knowledge: { similarity_threshold: 0.4, decay_weights: { epic: 2 }, strategy: 'hybrid' },
    });
  });

  it('replaces a knowledge value that is not an object', () => {
    const filePath = path.join(tmpDir, 'config.json');
    writeJSON(filePath, { editor: { theme: 'dark' }, knowledge: [1, 2] });
    writeConfigFile(filePath, { knowledge: { provider: 'stub' } });
    assert.deepStrictEqual(JSON.parse(fs.readFileSync(filePath, 'utf8')), { editor: { theme: 'dark' }, knowledge: { provider: 'stub' } });
  });

  it('preserves sibling subsystem keys on an existing file', () => {
    const filePath = path.join(tmpDir, 'config.json');
    fs.writeFileSync(filePath, JSON.stringify({ editor: { theme: 'dark' }, knowledge: { provider: 'stub' } }), 'utf8');
    writeConfigFile(filePath, { knowledge: { provider: 'openai' } });
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.deepStrictEqual(parsed, { editor: { theme: 'dark' }, knowledge: { provider: 'openai' } });
  });

  it('replaces a corrupt existing file with the payload alone', () => {
    const filePath = path.join(tmpDir, 'config.json');
    fs.writeFileSync(filePath, '{not json', 'utf8');
    writeConfigFile(filePath, { knowledge: { provider: 'stub' } });
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.deepStrictEqual(parsed, { knowledge: { provider: 'stub' } });
  });
});

// ---------------------------------------------------------------------------
// Setup config builders
// ---------------------------------------------------------------------------

describe('buildSystemConfigOpenAI', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('writes provider identity only — no tuning default stamped', () => {
    const cfg = buildSystemConfigOpenAI({
      model: 'text-embedding-3-small',
      dimensions: 1536,
    });
    assert.deepStrictEqual(cfg, {
      knowledge: { provider: 'openai', model: 'text-embedding-3-small', dimensions: 1536 },
    });
  });

  it('leaves similarity_threshold and decay_prune_below to DEFAULTS at load time', () => {
    // A default persisted at setup freezes at that day's value; the shipped
    // default reaches a loaded config only through DEFAULTS.
    const sysPath = path.join(tmpDir, 'sys.json');
    writeConfigFile(sysPath, buildSystemConfigOpenAI({ model: 'text-embedding-3-small', dimensions: 1536 }));
    const cfg = loadConfig({ systemPath: sysPath, projectPath: path.join(tmpDir, 'proj.json') });
    assert.strictEqual(cfg.similarity_threshold, DEFAULTS.similarity_threshold);
    assert.strictEqual(cfg.decay_prune_below, DEFAULTS.decay_prune_below);
  });
});

describe('buildSystemConfigStub', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('produces an empty knowledge block — no provider, no tuning default', () => {
    assert.deepStrictEqual(buildSystemConfigStub(), { knowledge: {} });
  });

  it('round-trips through loadConfig as keyword-only (no provider)', () => {
    // Writing the stub config to disk then loading it should produce a
    // config where resolveProvider returns null — the keyword-only path —
    // with the tuning values resolving to DEFAULTS. The empty block is still
    // a present, valid system config: setup tells "stub" from "absent" by
    // the knowledge wrapper, never by the keys inside it.
    const sysPath = path.join(tmpDir, 'sys.json');
    writeConfigFile(sysPath, buildSystemConfigStub());
    const cfg = loadConfig({
      systemPath: sysPath,
      projectPath: path.join(tmpDir, 'proj.json'),
    });
    assert.strictEqual(cfg.provider, undefined);
    assert.strictEqual(resolveProvider(cfg), null);
    assert.strictEqual(cfg.similarity_threshold, DEFAULTS.similarity_threshold);
    assert.strictEqual(cfg.decay_prune_below, DEFAULTS.decay_prune_below);
    const detected = detectSystemConfig(sysPath);
    assert.strictEqual(detected.exists, true);
    assert.strictEqual(detected.valid, true);
  });
});

describe('buildProjectConfigEmpty', () => {
  it('produces { knowledge: {} } for inheritance from system', () => {
    const cfg = buildProjectConfigEmpty();
    assert.deepStrictEqual(cfg, { knowledge: {} });
  });
});

// ---------------------------------------------------------------------------
// Detection helpers
// ---------------------------------------------------------------------------

describe('detectSystemConfig', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('reports exists=false when the file is missing', () => {
    const result = detectSystemConfig(path.join(tmpDir, 'missing.json'));
    assert.strictEqual(result.exists, false);
    assert.strictEqual(result.valid, false);
    assert.strictEqual(result.knowledge, null);
  });

  it('reports exists=true, valid=true for a well-formed config', () => {
    const filePath = path.join(tmpDir, 'sys.json');
    writeJSON(filePath, { knowledge: { provider: 'openai' } });
    const result = detectSystemConfig(filePath);
    assert.strictEqual(result.exists, true);
    assert.strictEqual(result.valid, true);
    assert.deepStrictEqual(result.knowledge, { provider: 'openai' });
  });

  it('reports exists=true, valid=false for invalid JSON', () => {
    const filePath = path.join(tmpDir, 'bad.json');
    fs.writeFileSync(filePath, '{not json', 'utf8');
    const result = detectSystemConfig(filePath);
    assert.strictEqual(result.exists, true);
    assert.strictEqual(result.valid, false);
    assert.ok(result.reason);
  });

  it('treats a knowledge-less shared file as knowledge-absent (settings of other tools alone)', () => {
    const filePath = path.join(tmpDir, 'shared.json');
    writeJSON(filePath, { editor: { theme: 'dark' } });
    const result = detectSystemConfig(filePath);
    assert.strictEqual(result.exists, false);
    assert.strictEqual(result.valid, false);
    assert.strictEqual(result.knowledge, null);
  });

  it('reports exists=true, valid=false when knowledge is an array', () => {
    const filePath = path.join(tmpDir, 'arr.json');
    writeJSON(filePath, { knowledge: [1, 2, 3] });
    const result = detectSystemConfig(filePath);
    assert.strictEqual(result.exists, true);
    assert.strictEqual(result.valid, false);
  });
});

describe('systemConfigPath — AGENTIC_WORKFLOWS_CONFIG_DIR override', () => {
  it('resolves the config and credentials paths from the override, like the engine', () => {
    const prev = process.env.AGENTIC_WORKFLOWS_CONFIG_DIR;
    process.env.AGENTIC_WORKFLOWS_CONFIG_DIR = '/tmp/wf-elsewhere';
    try {
      assert.strictEqual(systemConfigPath(), path.join('/tmp/wf-elsewhere', 'config.json'));
      assert.strictEqual(credentialsPath(), path.join('/tmp/wf-elsewhere', 'credentials.json'));
    } finally {
      if (prev === undefined) delete process.env.AGENTIC_WORKFLOWS_CONFIG_DIR;
      else process.env.AGENTIC_WORKFLOWS_CONFIG_DIR = prev;
    }
  });
});

describe('describeValidationError', () => {
  it('maps 401 to an invalid-key hint', () => {
    const { message, hint } = describeValidationError(new Error('OpenAI API key is invalid or expired. Check your OPENAI_API_KEY environment variable.'));
    assert.match(message, /rejected/i);
    assert.match(hint, /active|revoked|create a fresh key/i);
  });

  it('maps 429 to a hint that the limit held through the waits already made', () => {
    const { message, hint } = describeValidationError(new RateLimitError('OpenAI rate limit exceeded (HTTP 429).', null));
    assert.match(message, /rate limit/i);
    assert.match(hint, /held through setup's own waits/);
    assert.doesNotMatch(hint, /wait a moment/i);
  });

  it('maps an account out of quota to a billing hint, apart from the rate limit', () => {
    const { message, hint } = describeValidationError(new QuotaError('OpenAI request refused: the account is out of quota (HTTP 429).'));
    assert.match(message, /out of quota/);
    assert.match(hint, /credit|usage limit/);
  });

  it('takes the driver\'s quota and rate-limit remedies when it names them', () => {
    const remedies = { quota: 'Top up.', rateLimit: 'Slow down.' };
    assert.strictEqual(describeValidationError(new QuotaError('out of quota (HTTP 429)'), remedies).hint, 'Top up.');
    assert.strictEqual(describeValidationError(new RateLimitError('rate limit exceeded (HTTP 429)', null), remedies).hint, 'Slow down.');
  });

  it('maps network errors to a connection hint', () => {
    const { message, hint } = describeValidationError(new Error('OpenAI embedding request failed (network error): fetch failed'));
    assert.match(message, /Could not reach the embeddings endpoint/i);
    assert.match(hint, /connection|VPN|proxy/i);
  });

  it('maps 5xx to a transient-server hint', () => {
    const { message, hint } = describeValidationError(new Error('OpenAI embedding request failed (HTTP 503): service unavailable'));
    assert.match(message, /returned an error/i);
    assert.match(hint, /retry/i);
  });

  it('falls back to a generic message for unknown errors', () => {
    const { message, hint } = describeValidationError(new Error('something weird happened'));
    assert.match(message, /validation failed/i);
    assert.match(hint, /something weird happened/);
  });
});

describe('metadataMissing — the store left without its metadata', () => {
  const { metadataMissing } = require('../../skills/workflows-engine/scripts/domain/knowledge/embedder.cjs');
  beforeEach(setup);
  afterEach(teardown);

  it('is the store present and its metadata absent — nothing else', () => {
    const files = knowledgeFiles(tmpDir);
    fs.mkdirSync(files.dir, { recursive: true });
    assert.strictEqual(metadataMissing(files), false, 'neither');
    fs.writeFileSync(files.metadata, '{}');
    assert.strictEqual(metadataMissing(files), false, 'metadata alone describes nothing');
    fs.writeFileSync(files.store, '');
    assert.strictEqual(metadataMissing(files), false, 'both');
    fs.rmSync(files.metadata);
    assert.strictEqual(metadataMissing(files), true, 'the store alone');
  });
});

describe('detectSystemConfig — why a file does not read, quoting nothing from it', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('names each shape readConfigFile refuses', () => {
    const cases = [
      ['{not json', 'not valid JSON'],
      ['[1]', 'not a JSON object'],
      ['{"knowledge": [1]}', 'invalid "knowledge" key'],
    ];
    for (const [text, reason] of cases) {
      const filePath = path.join(tmpDir, 'sys.json');
      fs.writeFileSync(filePath, text);
      assert.deepStrictEqual(detectSystemConfig(filePath), { exists: true, valid: false, knowledge: null, reason }, text);
    }
  });
});

describe('detectProjectInit', () => {
  beforeEach(setup);
  afterEach(teardown);

  it('reports all-absent when the directory does not exist', () => {
    const result = detectProjectInit(knowledgeFiles(tmpDir));
    assert.strictEqual(result.configExists, false);
    assert.strictEqual(result.storeExists, false);
    assert.strictEqual(result.fullyInitialised, false);
    assert.strictEqual(result.partiallyInitialised, false);
  });

  it('reports nothing set up where the directory holds only the ledger\'s copies, which live there either way (4.11.10)', () => {
    const files = knowledgeFiles(tmpDir);
    fs.mkdirSync(path.join(files.dir, 'records', 'fumi'), { recursive: true });
    fs.writeFileSync(path.join(files.dir, 'records', 'fumi', 'note-window.md'), '# fumi / note-window\n');
    fs.writeFileSync(path.join(files.dir, 'product.md'), '# The product record\n');
    fs.writeFileSync(files.copiesOutdated, 'token');
    fs.writeFileSync(files.copiesLive, '{}');
    const result = detectProjectInit(files);
    assert.strictEqual(result.fullyInitialised, false);
    assert.strictEqual(result.partiallyInitialised, false);
  });

  it('reports partiallyInitialised when only some files are present', () => {
    const dir = knowledgeFiles(tmpDir).dir;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'config.json'), '{}', 'utf8');
    const result = detectProjectInit(knowledgeFiles(tmpDir));
    assert.strictEqual(result.configExists, true);
    assert.strictEqual(result.storeExists, false);
    assert.strictEqual(result.fullyInitialised, false);
    assert.strictEqual(result.partiallyInitialised, true);
  });

  it('reports fullyInitialised when all three files exist', () => {
    const dir = knowledgeFiles(tmpDir).dir;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'config.json'), '{}', 'utf8');
    fs.writeFileSync(path.join(dir, 'store.bin'), '', 'utf8');
    fs.writeFileSync(path.join(dir, 'metadata.json'), '{}', 'utf8');
    const result = detectProjectInit(knowledgeFiles(tmpDir));
    assert.strictEqual(result.fullyInitialised, true);
    assert.strictEqual(result.partiallyInitialised, false);
  });
});

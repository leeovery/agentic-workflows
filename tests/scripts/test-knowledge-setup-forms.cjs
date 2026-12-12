'use strict';

// Unit tests for the knowledge setup forms: form selection, refusal
// constants, the active-settings summary, the initial index every form ends
// with, and the --key-only flow and the interactive wizard against injected
// prompt deps. Behaviour of the full forms through `engine knowledge setup`
// is covered end to end in test-engine-knowledge-setup.cjs.
//
// Layer: unit.

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const forms = require('../../skills/workflows-engine/scripts/domain/knowledge/setup-forms.cjs');
const setup = require('../../skills/workflows-engine/scripts/domain/knowledge/setup.cjs');
const { runWizard, runKeyOnly } = require('../../skills/workflows-engine/scripts/domain/knowledge/setup-wizard.cjs');
const { loadSettings } = require('../../skills/workflows-engine/scripts/domain/knowledge/embedder.cjs');
const config = require('../../skills/workflows-engine/scripts/kernel/knowledge/config.cjs');
const { UserError } = require('../../skills/workflows-engine/scripts/kernel/knowledge/retry.cjs');
const store = require('../../skills/workflows-engine/scripts/kernel/knowledge/store.cjs');
const { knowledgeFiles } = require('../../skills/workflows-engine/scripts/kernel/knowledge/files.cjs');
const { ENGINE_COMMAND, heldCall, refuseLaunches } = require('./knowledge-harness.cjs');
const { layout } = require('./engine-harness.cjs');

refuseLaunches();

/**
 * A throwaway home the system config resolves through. These forms read
 * `~/.config/agentic-workflows`, so the suite's hermetic override — which answers
 * ahead of `$HOME` — comes off for the duration.
 */
function fakeConfigHome() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-home-'));
  const savedHome = process.env.HOME;
  const savedOverride = process.env.AGENTIC_WORKFLOWS_CONFIG_DIR;
  process.env.HOME = home;
  delete process.env.AGENTIC_WORKFLOWS_CONFIG_DIR;
  return {
    home,
    restore() {
      process.env.HOME = savedHome;
      process.env.AGENTIC_WORKFLOWS_CONFIG_DIR = savedOverride;
      fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    },
  };
}

describe('parseSetupForm', () => {
  it('no form flags selects the wizard', () => {
    assert.deepStrictEqual(forms.parseSetupForm({}), { form: 'wizard' });
    // Unrelated flags (e.g. --dry-run) do not select a form.
    assert.deepStrictEqual(forms.parseSetupForm({ 'dry-run': true }), { form: 'wizard' });
  });

  it('each flag selects its form', () => {
    assert.deepStrictEqual(forms.parseSetupForm({ 'from-system': true }), { form: 'from-system' });
    assert.deepStrictEqual(forms.parseSetupForm({ 'keyword-only': true }), { form: 'keyword-only' });
    assert.deepStrictEqual(forms.parseSetupForm({ provider: 'openai' }), { form: 'provider' });
    assert.deepStrictEqual(forms.parseSetupForm({ 'key-only': true }), { form: 'key-only' });
  });

  it('--provider modifies --key-only rather than conflicting with it', () => {
    assert.deepStrictEqual(
      forms.parseSetupForm({ 'key-only': true, provider: 'openai-compatible' }),
      { form: 'key-only' }
    );
  });

  it('--key is refused in any position, before any form runs', () => {
    for (const flags of [
      { key: 'sk-abc' },
      { key: true },
      { 'from-system': true, key: 'sk-abc' },
      { 'key-only': true, key: 'sk-abc' },
    ]) {
      assert.deepStrictEqual(forms.parseSetupForm(flags), { error: forms.KEY_FLAG_REFUSAL });
    }
    assert.match(forms.KEY_FLAG_REFUSAL, /never pass through command arguments/);
    assert.match(forms.KEY_FLAG_REFUSAL, /--key-only/);
  });

  it('two forms at once are refused', () => {
    assert.deepStrictEqual(
      forms.parseSetupForm({ 'from-system': true, 'keyword-only': true }),
      { error: forms.FORM_CONFLICT_REFUSAL }
    );
    assert.deepStrictEqual(
      forms.parseSetupForm({ 'key-only': true, 'from-system': true }),
      { error: forms.FORM_CONFLICT_REFUSAL }
    );
  });
});

describe('summaryLines', () => {
  it('keyword-only names the mode and the upgrade path, as the command a person types', () => {
    const lines = forms.summaryLines(null);
    assert.match(lines[0], /keyword-only \(BM25\)/);
    assert.strictEqual(lines[2],
      `Upgrade anytime: \`${ENGINE_COMMAND} knowledge setup --provider ...\` `
      + `or the interactive \`${ENGINE_COMMAND} knowledge setup\`.`);
  });

  it('openai shows provider and model only', () => {
    const lines = forms.summaryLines({ provider: 'openai', model: 'text-embedding-3-small' });
    assert.deepStrictEqual(lines, [
      'Knowledge base ready.',
      '  provider: openai',
      '  model:    text-embedding-3-small',
    ]);
  });

  it('openai-compatible adds the base URL; no other fields appear', () => {
    const lines = forms.summaryLines({
      provider: 'openai-compatible',
      model: 'nomic-embed',
      base_url: 'http://localhost:1234/v1',
    });
    assert.deepStrictEqual(lines, [
      'Knowledge base ready.',
      '  provider: openai-compatible',
      '  model:    nomic-embed',
      '  base URL: http://localhost:1234/v1',
    ]);
  });
});

describe('runKeyOnly', () => {
  let home;
  let configHome;

  beforeEach(() => {
    configHome = fakeConfigHome();
    home = configHome.home;
  });

  afterEach(() => {
    configHome.restore();
  });

  const deps = (answers) => ({
    requireTTY: () => {},
    createPrompter: () => ({ close: () => {} }),
    askSecret: async () => answers.shift(),
  });

  it('stores the prompted key under openai by default, mode 0600', async () => {
    await runKeyOnly(heldCall(home).call, { 'key-only': true }, deps(['sk-test-123']));

    const credPath = config.credentialsPath();
    assert.ok(credPath.startsWith(home));
    const parsed = JSON.parse(fs.readFileSync(credPath, 'utf8'));
    assert.deepStrictEqual(parsed, { credentials: { openai: { api_key: 'sk-test-123' } } });
    assert.strictEqual(fs.statSync(credPath).mode & 0o777, 0o600);
  });

  it('re-prompts on empty input until a key arrives', async () => {
    await runKeyOnly(heldCall(home).call, { 'key-only': true }, deps(['', '', 'sk-after-retries']));
    const parsed = JSON.parse(fs.readFileSync(config.credentialsPath(), 'utf8'));
    assert.strictEqual(parsed.credentials.openai.api_key, 'sk-after-retries');
  });

  it('--provider selects the credentials entry the key lands under', async () => {
    await runKeyOnly(heldCall(home).call, { 'key-only': true, provider: 'openai-compatible' }, deps(['local-key']));
    const parsed = JSON.parse(fs.readFileSync(config.credentialsPath(), 'utf8'));
    assert.deepStrictEqual(parsed, { credentials: { 'openai-compatible': { api_key: 'local-key' } } });
  });

  it('an unknown provider is a refusal, raised before any prompt', async () => {
    let prompted = false;
    await assert.rejects(
      () => runKeyOnly(heldCall(home).call, { 'key-only': true, provider: 'bogus' }, {
        requireTTY: () => {},
        createPrompter: () => ({ close: () => {} }),
        askSecret: async () => { prompted = true; return 'x'; },
      }),
      UserError
    );
    assert.strictEqual(prompted, false);
    assert.ok(!fs.existsSync(config.credentialsPath()));
  });
});

describe('runFromSystem and runKeywordOnly refusals', () => {
  let home;
  let state;
  let configHome;

  beforeEach(() => {
    configHome = fakeConfigHome();
    home = configHome.home;
    state = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-fromsys-state-'));
  });

  afterEach(() => {
    configHome.restore();
    fs.rmSync(state, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });

  const call = () => heldCall(state).call;

  it('refuses when no system config exists, naming the remedies', async () => {
    await assert.rejects(() => forms.runFromSystem(call(), state), (err) => {
      assert.ok(err instanceof UserError);
      assert.match(err.message, /no system config found/);
      assert.match(err.message, /--provider/);
      assert.match(err.message, /--keyword-only/);
      return true;
    });
    assert.ok(!fs.existsSync(path.join(state, '.knowledge')));
  });

  it('refuses an invalid system config with the parse reason', async () => {
    fs.mkdirSync(path.join(home, '.config', 'agentic-workflows'), { recursive: true });
    fs.writeFileSync(path.join(home, '.config', 'agentic-workflows', 'config.json'), '{"knowledge":42}');
    await assert.rejects(() => forms.runFromSystem(call(), state), (err) => {
      assert.ok(err instanceof UserError);
      assert.match(err.message, /is not valid/);
      return true;
    });
  });

  it('keyword-only refuses an unreadable system config before it writes anything', async () => {
    const knowledgeDir = path.join(state, '.knowledge');
    fs.mkdirSync(path.join(home, '.config', 'agentic-workflows'), { recursive: true });
    for (const [content, reason] of [['{ not json', /not valid JSON/], ['{"knowledge":42}', /invalid "knowledge" key/]]) {
      fs.writeFileSync(path.join(home, '.config', 'agentic-workflows', 'config.json'), content);
      await assert.rejects(() => forms.runKeywordOnly(call(), state), (err) => {
        assert.ok(err instanceof UserError);
        assert.match(err.message, /^system config at .* is not valid/);
        assert.match(err.message, reason);
        return true;
      });
      assert.ok(!fs.existsSync(path.join(knowledgeDir, 'store.bin')), 'no store written');
      assert.ok(!fs.existsSync(path.join(knowledgeDir, 'metadata.json')), 'no metadata written');
      assert.ok(!fs.existsSync(knowledgeDir), 'nothing written at all');
    }
  });

  it('treats a knowledge-less shared config (session settings only) as no system config', async () => {
    fs.mkdirSync(path.join(home, '.config', 'agentic-workflows'), { recursive: true });
    fs.writeFileSync(
      path.join(home, '.config', 'agentic-workflows', 'config.json'),
      JSON.stringify({ editor: { theme: 'dark' } })
    );
    await assert.rejects(() => forms.runFromSystem(call(), state), (err) => {
      assert.ok(err instanceof UserError);
      assert.match(err.message, /no system config found/);
      return true;
    });
  });

  it('refuses an unresolvable openai key, naming the env var and --key-only', async () => {
    fs.mkdirSync(path.join(home, '.config', 'agentic-workflows'), { recursive: true });
    fs.writeFileSync(
      path.join(home, '.config', 'agentic-workflows', 'config.json'),
      JSON.stringify({ knowledge: { provider: 'openai', model: 'text-embedding-3-small', dimensions: 1536 } })
    );
    await assert.rejects(() => forms.runFromSystem(call(), state), (err) => {
      assert.ok(err instanceof UserError);
      assert.match(err.message, /\$OPENAI_API_KEY/);
      assert.match(err.message, /--key-only/);
      assert.match(err.message, /Never paste the key into a chat/);
      return true;
    });
    // Nothing was created before the refusal.
    assert.ok(!fs.existsSync(path.join(state, '.knowledge')));
  });
});

describe('setup writes the provider settings alone', () => {
  let configHome;
  let state;
  let files;

  /** @param {string} file @param {Record<string, any>} content */
  const writeJson = (file, content) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(content));
  };
  /** @param {string} file */
  const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
  /** A prompter answering each question in turn. @param {string[]} answers */
  const prompter = (answers) => () => ({ question: (_prompt, answer) => answer(answers.shift()), close: () => {} });
  const wizard = (answers) => runWizard(heldCall(state).call, state, { requireTTY: () => {}, createPrompter: prompter(answers) });

  const TUNED = { similarity_threshold: 0.4, decay_weights: { epic: 2 }, strategy: 'hybrid' };

  beforeEach(() => {
    configHome = fakeConfigHome();
    state = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-setup-keys-'));
    files = knowledgeFiles(state);
  });

  afterEach(() => {
    configHome.restore();
    fs.rmSync(state, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });

  it('--from-system drops the project config\'s provider overrides and keeps every other key', async () => {
    writeJson(config.systemConfigPath(), { knowledge: { provider: 'stub', dimensions: 8 } });
    writeJson(files.config, { knowledge: { provider: 'openai', model: 'text-embedding-3-small', ...TUNED } });
    await forms.runFromSystem(heldCall(state).call, state);
    assert.deepStrictEqual(readJson(files.config), { knowledge: TUNED });
  });

  it('--keyword-only pins the provider off and keeps every other key of the project config', async () => {
    writeJson(files.config, { knowledge: { provider: 'openai', model: 'text-embedding-3-small', dimensions: 8, ...TUNED } });
    await forms.runKeywordOnly(heldCall(state).call, state);
    assert.deepStrictEqual(readJson(files.config), { knowledge: { provider: null, ...TUNED } });
  });

  it("the wizard's keyword-only choice replaces the system config's provider and keeps every other key", async () => {
    const system = config.systemConfigPath();
    writeJson(system, {
      editor: { theme: 'dark' },
      knowledge: { provider: 'openai-compatible', base_url: 'http://127.0.0.1:9/v1', model: 'm', dimensions: 8, ...TUNED },
    });
    await wizard(['y', '3']);
    assert.deepStrictEqual(readJson(system), { editor: { theme: 'dark' }, knowledge: TUNED });
  });

  it("the wizard's reinitialise keeps every key of the project config but the provider settings", async () => {
    writeJson(config.systemConfigPath(), { knowledge: { provider: 'stub', dimensions: 8 } });
    await forms.runKeywordOnly(heldCall(state).call, state);
    writeJson(files.config, { knowledge: { provider: null, model: 'stale', ...TUNED } });
    await wizard(['n', 'y']);
    assert.deepStrictEqual(readJson(files.config), { knowledge: TUNED });
  });
});

describe('runInitialIndexStep', () => {
  let state;
  let held;

  /** A keyword-only state whose one record holds `body`. @param {string} body */
  function recordedProject(body) {
    const wf = state;
    fs.mkdirSync(path.join(wf, 'auth'), { recursive: true });
    fs.mkdirSync(path.dirname(path.join(wf, layout.record('auth', 'auth'))), { recursive: true });
    fs.writeFileSync(path.join(wf, 'manifest.json'), JSON.stringify({ work_units: { auth: { work_type: 'feature' } } }));
    fs.writeFileSync(path.join(wf, 'auth', 'manifest.json'), JSON.stringify({
      name: 'auth', work_type: 'feature', status: 'in-progress', phases: {},
    }));
    fs.writeFileSync(path.join(wf, layout.record('auth', 'auth')), body);
    fs.writeFileSync(path.join(wf, '.knowledge', 'config.json'), '{ "knowledge": { "provider": null } }\n');
  }

  beforeEach(() => {
    state = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-initial-'));
    held = heldCall(state);
  });

  afterEach(() => {
    fs.rmSync(state, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });

  const initialIndex = () => setup.runInitialIndexStep(held.call, state, knowledgeFiles(state));

  it('a clean initial index says nothing on stderr', async () => {
    recordedProject('# Auth\n\nTokens rotate.\n');
    await initialIndex();
    assert.strictEqual(held.output.stderr, '');
    assert.match(held.output.stdout, /^1 new, 0 changed, 0 removed, 0 unchanged\.$/m);
  });

  it('artifacts that failed to index are counted, and setup still succeeds', async () => {
    recordedProject('');
    await initialIndex();
    const failed = `Failed to index ${path.join(state, layout.record('auth', 'auth'))}: No chunks produced`;
    assert.ok(held.output.stderr.split('\n').some((line) => line.startsWith(failed)), held.output.stderr);
    assert.ok(held.output.stderr.endsWith('\n1 artifact(s) failed to index — the next start retries them.\n'));
  });

  it('chunks awaiting vectors are counted, and setup still succeeds', async () => {
    recordedProject('# Auth\n\nTokens rotate.\n');
    const files = knowledgeFiles(state);
    const openai = { provider: 'openai', model: 'text-embedding-3-small', dimensions: 8 };
    store.saveStore(store.createStore(), files.store);
    store.writeMetadata(files.metadata, { ...openai, last_indexed: null });
    fs.writeFileSync(files.config, JSON.stringify({ knowledge: openai }));
    await initialIndex();
    assert.ok(held.output.stderr.endsWith('\n1 chunk(s) await vectors — searchable by keyword; each start retries them.\n'));
  });

  it('an initial index that throws is reported, and setup still succeeds', async () => {
    recordedProject('# Auth\n\nTokens rotate.\n');
    fs.writeFileSync(path.join(state, 'manifest.json'), '{ not json');
    await initialIndex();
    assert.match(held.output.stderr, /Initial indexing hit an error: manifest read failed: /);
    assert.match(held.output.stderr, /The project is initialised; the next start retries the indexing\./);
  });
});

describe('the interactive wizard', () => {
  let configHome;
  let state;

  beforeEach(() => {
    configHome = fakeConfigHome();
    state = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-wizard-state-'));
  });

  afterEach(() => {
    configHome.restore();
    fs.rmSync(state, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });

  /** A prompter answering each question in turn. @param {string[]} answers */
  const prompter = (answers) => () => ({ question: (_prompt, answer) => answer(answers.shift()), close: () => {} });

  it('lifts a project pinned keyword-only when it keeps a system config naming a provider', async () => {
    const system = config.systemConfigPath();
    fs.mkdirSync(path.dirname(system), { recursive: true });
    fs.writeFileSync(system, JSON.stringify({
      knowledge: { provider: 'openai-compatible', base_url: 'http://127.0.0.1:9/v1', model: 'm', dimensions: 8 },
    }));
    const files = knowledgeFiles(state);
    await forms.runKeywordOnly(heldCall(state).call, state);
    assert.deepStrictEqual(config.readConfigFile(files.config), { provider: null });

    await runWizard(heldCall(state).call, state, { requireTTY: () => {}, createPrompter: prompter(['n', 'n']) });
    assert.deepStrictEqual(config.readConfigFile(files.config), {});
    assert.strictEqual(loadSettings(files).cfg.provider, 'openai-compatible');
  });

  it('a store it creates records the model its provider embeds with, where the config names none', async (t) => {
    const system = config.systemConfigPath();
    fs.mkdirSync(path.dirname(system), { recursive: true });
    fs.writeFileSync(system, JSON.stringify({ knowledge: { provider: 'openai' } }));
    process.env.OPENAI_API_KEY = 'sk-wizard';
    t.after(() => { delete process.env.OPENAI_API_KEY; });

    const held = heldCall(state);
    await runWizard(held.call, state, { requireTTY: () => {}, createPrompter: prompter(['n']) });
    const files = knowledgeFiles(state);
    const { provider } = loadSettings(files);
    assert.deepStrictEqual(store.readMetadata(files.metadata), {
      provider: 'openai', model: provider.model(), dimensions: provider.dimensions(), last_indexed: store.readMetadata(files.metadata).last_indexed, fill_failure: null,
    });
    assert.doesNotMatch(held.output.stderr, /Initial indexing hit an error/);
  });

  it('refuses a project store left without its metadata, pointing at the rebuild — never writing metadata over a store it cannot read', async () => {
    const system = config.systemConfigPath();
    fs.mkdirSync(path.dirname(system), { recursive: true });
    fs.writeFileSync(system, '{ "knowledge": {} }');
    const files = knowledgeFiles(state);
    fs.mkdirSync(files.dir, { recursive: true });
    store.saveStore(store.createStore(), files.store);

    const held = heldCall(state);
    await assert.rejects(runWizard(held.call, state, { requireTTY: () => {}, createPrompter: prompter(['n']) }), (err) => err.code === 1);
    assert.match(held.output.stderr, /^\nProject knowledge base at .* is in an inconsistent state:\n  store\.bin is present but metadata\.json is missing\.\n  Setup cannot recover this safely — run\n  `.* knowledge rebuild`\n/);
    assert.ok(!fs.existsSync(files.metadata));
  });

  it('refuses without a terminal, before it asks anything', async () => {
    const held = heldCall(state);
    await assert.rejects(runWizard(held.call, state), (err) => err.code === 1);
    assert.strictEqual(held.output.stderr,
      'engine knowledge setup requires an interactive terminal. Run it directly, not through Claude or a pipe.\n');
  });
});

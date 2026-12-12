'use strict';

// ---------------------------------------------------------------------------
// What the reshape retired (1.S9, 3.S1, 6.S3, 2.S10): the release ships no
// research, planning, scoping or baseline skill, no plan format, no skill
// calling a quick-fix small (8.4.6), and no cross-cutting type a unit can be
// made as; the engine's phase tables hold discovery, discussion, experiment
// and investigation in Discovery, specification in Definition,
// implementation and review in Delivery; no engine module recognises a
// shape an earlier version left — names the layout before the reshape, its
// planning phase, the retired type, the promoted status, the old spec's
// statuses or a reader retired with them — but the migration's own verbs,
// each refusing outside the migration; none reaches the old layout's
// module but the migration's own, each named; and none reads the items of
// a phase but a topic's, which the typecheck holds too, the readers taking
// a topic phase alone; and the
// command catalogue has the new families with
// their verbs and the kept ones, and no verb for what the release removes;
// each verb it says one the engine dispatches, and each a family's own
// refusal names said, its surfaces SURFACES's own; and a verb a family does
// not know refused in one shape, a retired name recognised by none.
//
// Layer: verb. World: the project, copied once, where each verb the usage
// names is called; the rest reads the shipped skills folder, the engine's
// modules, the schema module and the engine's usage.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const schema = require('../../skills/workflows-engine/scripts/kernel/manifest-schema.cjs');
const { HANDOFF_TARGETS } = require('../../skills/workflows-engine/scripts/domain/handoff.cjs');
const { run, runAsync, COMMANDS } = require('../../skills/workflows-engine/scripts/engine.cjs');
const { SURFACES } = require('../../skills/workflows-engine/scripts/domain/render.cjs');
const { setupFixture, cleanupFixture } = require('./discovery-test-utils.cjs');

const SKILLS = path.join(__dirname, '../../skills');

/** Every path under `dir`. @param {string} dir @returns {string[]} */
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => [path.join(dir, entry.name), ...(entry.isDirectory() ? walk(path.join(dir, entry.name)) : [])]);
}

describe('the release ships none of the retired skills, formats or types (1.S9)', () => {
  const RETIRED = /research|planning|scoping|baseline/;

  it('lists no research, planning, scoping or baseline skill, and no handoff lands on one', () => {
    const skills = fs.readdirSync(SKILLS);
    assert.ok(skills.includes('workflows-discussion-process'), 'the listing reads the shipped skills');
    assert.deepStrictEqual(skills.filter((name) => RETIRED.test(name)), []);
    assert.deepStrictEqual(HANDOFF_TARGETS.filter((skill) => RETIRED.test(skill)), []);
  });

  it('8.S38: the start skill names no baseline — the judgment and the offer are its brownfield offer, pointing at the product\'s conversation', () => {
    const start = walk(path.join(SKILLS, 'workflows')).filter((file) => file.endsWith('.md'));
    assert.ok(start.some((file) => path.basename(file) === 'brownfield-offer.md'), 'the listing reads the start skill\'s files');
    assert.deepStrictEqual(start.filter((file) => /baseline/i.test(fs.readFileSync(file, 'utf8'))).map((file) => path.relative(SKILLS, file)), []);
  });

  it('8.4.6: no skill calls a quick-fix small — it is work of any size that takes no deciding', () => {
    const prose = walk(SKILLS).filter((file) => /\/(?:SKILL|references\/[^/]+)\.md$/.test(file));
    assert.ok(prose.some((file) => file.endsWith(path.join('workflows-quick-fix-process', 'SKILL.md'))), 'the listing reads the skills\' prose');
    const saying = (file) => fs.readFileSync(file, 'utf8').split('\n').filter((line) => !line.startsWith('_Avoid_:')).join('\n');
    assert.deepStrictEqual(prose.filter((file) => /small mechanical change|small, known change/i.test(saying(file))).map((file) => path.relative(SKILLS, file)), []);
  });

  it('lists no plan format — no output formats anywhere in the product', () => {
    assert.deepStrictEqual(walk(SKILLS).filter((file) => path.basename(file).startsWith('output-formats')), []);
  });

  it('lists no cross-cutting type: a unit is made only as one of the four', () => {
    assert.deepStrictEqual(schema.VALID_WORK_TYPES, ['epic', 'feature', 'bugfix', 'quick-fix']);
    assert.deepStrictEqual(Object.keys(schema.WORK_TYPE_PIPELINES), schema.VALID_WORK_TYPES);
  });
});

describe('the engine\'s phase tables (3.S1)', () => {
  /** Every phase name each of the engine's phase tables holds. */
  const TABLES = {
    'the phase table': Object.keys(schema.PHASE_STAGES),
    'the status vocabularies': Object.keys(schema.VALID_PHASE_STATUSES),
    'the pipelines': Object.values(schema.WORK_TYPE_PIPELINES).flat(),
    'the topic\'s phases': schema.TOPIC_PHASES,
    'the build\'s phases': schema.BUILD_PHASES,
    'the derived phases': schema.DERIVED_PHASES,
  };

  it('sits discovery, discussion, experiment and investigation in Discovery, specification in Definition, and implementation and review in Delivery', () => {
    /** @type {Record<string, string[]>} */
    const byStage = {};
    for (const [phase, stage] of Object.entries(schema.PHASE_STAGES)) (byStage[stage] ??= []).push(phase);
    assert.deepStrictEqual(Object.fromEntries(Object.entries(byStage).map(([stage, phases]) => [stage, phases.sort()])), {
      Discovery: ['discovery', 'discussion', 'experiment', 'investigation'],
      Definition: ['specification'],
      Delivery: ['implementation', 'review'],
    });
  });

  it('every table holds the phase table\'s phases alone — no research, planning or scoping phase', () => {
    const phases = Object.keys(schema.PHASE_STAGES);
    assert.deepStrictEqual(schema.VALID_PHASES, phases);
    for (const [table, names] of Object.entries(TABLES)) {
      assert.deepStrictEqual(names.filter((name) => !phases.includes(name)), [], table);
    }
    assert.deepStrictEqual(Object.keys(schema.VALID_PHASE_STATUSES), phases, 'a status vocabulary for every phase, and for nothing else');
  });
});

describe('2.S10: no runtime code handles the old shape (2.8.3)', () => {
  const SCRIPTS = path.join(SKILLS, 'workflows-engine/scripts');
  /** Every engine module, by its path in the scripts folder, with its text. */
  const modules = walk(SCRIPTS).filter((file) => file.endsWith('.cjs')).map((file) => ({ module: path.relative(SCRIPTS, file), text: fs.readFileSync(file, 'utf8') }));
  /** The migration's own verbs, which read the old shapes as they carry a unit across. */
  const MIGRATION_VERBS = ['domain/ledger-carry.cjs', 'domain/workunit-retire.cjs'];
  /** What an earlier version left, by name, and each reader retired with it. */
  const OLD_SHAPES = /\.workflows\b|\bplanning\b|\bcross-cutting\b|\bpromoted|'(?:superseded|proposed)'|\b(?:legacyBuild|legacyNext|retiredRefusal|awaitsCut|buildByCut|promotedRefusal|ownNamedItems|closedStanding|lastCompletedPhase|LEGACY_[A-Z_]+|AT_THE_CUT)\b/g;
  /** The old shapes a module names. @param {string} text */
  const named = (text) => [...new Set([...text.matchAll(OLD_SHAPES)].map(([name]) => name))];

  /** The modules that reach the old layout's module, each for the migration: what each takes it for. */
  const OLD_LAYOUT_READERS = {
    'domain/boot.cjs': 'the guard, which stops a start on a project the move has not taken',
    'domain/state-checks.cjs': 'the old chain\'s checks a migration still owes, and whether the project owes the move off Ledger\'s names',
    'domain/state-worktree.cjs': 'the state\'s branch under Ledger\'s name, which a remote keeps after the move, read as the state\'s own line, never as code',
    'domain/directives.cjs': 'the mark of those checks done',
    'domain/render.cjs': 'the guard\'s stop, naming the old folder, and the rename stop, naming the last version under Ledger\'s names',
    'domain/brief-records.cjs': 'the records directive\'s briefs, citing the old plans',
    'domain/cut-migrating.cjs': 'the migration\'s cut, reading the old plan and dropping its items',
  };

  it('no engine module names the layout before the reshape, its planning phase, the retired type, the promoted status, the old spec\'s statuses or a reader retired with them, but the migration\'s own verbs, each refusing outside the migration', () => {
    assert.deepStrictEqual(modules.filter(({ module, text }) => !MIGRATION_VERBS.includes(module) && named(text).length > 0).map(({ module, text }) => `${module}: ${named(text).join(', ')}`), []);
    for (const verb of MIGRATION_VERBS) {
      const { text } = /** @type {{text: string}} */ (modules.find(({ module }) => module === verb));
      assert.ok(named(text).length > 0, `${verb} names an old shape, so the scan reads it`);
      assert.match(text, /assertMigrationRuns\(/, `${verb} refuses outside the migration`);
    }
  });

  it('no engine module reaches the old layout\'s module but those the migration runs, each named for what it takes', () => {
    assert.deepStrictEqual(modules.filter(({ text }) => text.includes('workflows-migrate/scripts/old-layout.cjs')).map(({ module }) => module).sort(), Object.keys(OLD_LAYOUT_READERS).sort());
  });

  it('no engine module reads the items of a phase but a topic\'s — those before the spec, the only phases that keep items (4.11.2)', () => {
    const READS = /\bphases\??\.([a-z]+)\??\.items\b|\b(?:phaseItems|itemOf|phaseStatus|itemsIn|phaseData|unitItems)\([^,()]+, '([a-z-]+)'/g;
    const read = modules.flatMap(({ module, text }) => [...text.matchAll(READS)].map((m) => ({ module, phase: m[1] ?? m[2] })));
    assert.deepStrictEqual([...new Set(read.map(({ phase }) => phase))].sort(), [...schema.TOPIC_PHASES].sort(), 'the scan reads each topic phase\'s items');
  });
});

describe('the command catalogue (6.S3)', () => {
  // The catalogue as the engine says it to a call it does not know: each
  // usage line's family and its verb, a render's surface among them.
  const said = String(run(['nope'], { cwd: os.tmpdir() }).stderr).split('\n');
  const usage = said.filter((line) => /^ {2}[a-z]/.test(line));
  /** @type {Record<string, string[]>} */
  const verbs = {};
  for (const line of usage) {
    const [family, verb] = line.trim().split(/\s+/);
    (verbs[family] ??= []).push(verb);
  }

  /** The verbs 6.1.4 to 6.1.13, 6.1.15 and 6.1.20 name, by family; a family with none named is its one door. */
  const NEW = {
    ledger: ['ask', 'find', 'decide', 'replace', 'hold', 'move', 'merge', 'record', 'map', 'product', 'since', 'affected'],
    raise: ['answer'],
    verdict: ['queue', 'give'],
    task: ['note'],
    land: ['open', 'chain', 'phase', 'finish'],
    brief: [],
    checklist: ['show', 'done', 'skip', 'close'],
    asset: ['add', 'status', 'lift'],
    verify: ['run', 'setup', 'mutants'],
    gate: [],
    inbox: ['archive', 'restore', 'delete', 'close', 'file'],
    cut: [],
  };
  /** The families 6.1.16 keeps. */
  const KEPT = ['topic', 'workunit', 'roadmap', 'discovery-session', 'experiment', 'agent', 'knowledge', 'commit', 'render', 'handoff', 'conversation', 'presence', 'session', 'boot'];
  /** What the release removes (6.1.17): research threads, the discussion map, routing, build order, analysis cycles, plan formats, grouping, staleness, promotion to cross-cutting. */
  const RETIRED = /research(?!er)|thread|discussion-map|rout(e|ing)|build-order|analys|cache|cycle|format|group|stale|reconcile|promot|cross-cutting/;

  it('has the new families with the verbs they name, and the kept families, each a command the engine dispatches', () => {
    for (const family of [...Object.keys(NEW), ...KEPT]) {
      assert.ok(Object.hasOwn(COMMANDS, family) && Object.hasOwn(verbs, family), `${family} is in the catalogue`);
    }
    assert.deepStrictEqual(Object.entries(NEW).flatMap(([family, named]) => named.filter((verb) => !verbs[family].includes(verb)).map((verb) => `${family} ${verb}`)), []);
  });

  it('has no verb serving what the release removes — no family, verb or surface named for it', () => {
    assert.deepStrictEqual(Object.entries(verbs).flatMap(([family, said]) => [family, ...said.map((verb) => `${family} ${verb}`)]).filter((name) => RETIRED.test(name)), []);
    assert.deepStrictEqual(Object.keys(COMMANDS).filter((family) => RETIRED.test(family)), []);
    assert.deepStrictEqual(Object.keys(SURFACES).filter((surface) => RETIRED.test(surface)), []);
  });

  it('says every family the engine dispatches, and no other', () => {
    assert.deepStrictEqual(Object.keys(verbs).sort(), Object.keys(COMMANDS).sort());
  });

  it('says every surface a render draws, and no other, beside its three dev aids', () => {
    assert.deepStrictEqual([...new Set(verbs.render)].sort(), [...Object.keys(SURFACES), 'signpost', 'tree', 'wrap'].sort());
  });

  describe('each verb it says is one the engine dispatches', () => {
    /** @type {string} */
    let world;
    before(() => { world = setupFixture('retired-'); });
    after(() => cleanupFixture(world));

    /** A placeholder the usage defines on a line of its own, as the first form it names. */
    const defined = Object.fromEntries(said.map((line) => /^ {4}<([\w-]+)>: (.*)$/.exec(line)).filter((m) => m !== null)
      .map(([, name, forms]) => [name, forms.split(' | ')[0]]));
    /** Each form a usage line says that names a verb: a line's later forms of its own family, and each of a verb's alternatives, apart. */
    const forms = usage.map((line) => line.trim())
      .flatMap((line) => line.split(' | ').filter((form, i, all) => i === 0 || form.split(' ')[0] === all[0].split(' ')[0]))
      .map((form) => Object.entries(defined).reduce((filled, [name, first]) => filled.replace(`<${name}>`, first), form))
      .flatMap((form) => {
        const [family, verb, ...rest] = form.split(' ');
        return family !== 'render' && /^[a-z][a-z-]*(\|[a-z][a-z-]*)*$/.test(verb ?? '') ? verb.split('|').map((one) => [family, one, ...rest].join(' ')) : [];
      });

    /** A form's argv: its note, its optional parts and every alternative but the first left out, each placeholder an `x`. @param {string} form */
    function argvOf(form) {
      let bare = form.replace(/\s{2,}\(.*$/, '').replace(/…/g, '');
      while (/\[[^[\]]*\]/.test(bare)) bare = bare.replace(/\[[^[\]]*\]/g, ' ');
      return bare.replace(/\(([^|)]*)\|[^)]*\)/g, '$1').split(/\s+/).filter(Boolean)
        .map((word) => word.replace(/<[^>]*>/g, 'x').split('|')[0].replace(/^"|"$/g, ''));
    }

    it('answers each as itself, never as the verb its family does not know', async () => {
      assert.ok(forms.length > 150, `the forms are read from the usage: ${forms.length}`);
      const undispatched = [];
      for (const form of forms) {
        const [family, verb, ...args] = argvOf(form);
        const answer = String((await runAsync([family, verb, ...args], { cwd: world })).stderr);
        const unknown = String((await runAsync([family, '__unknown__', ...args], { cwd: world })).stderr);
        if (answer === unknown) undispatched.push(`${family} ${verb}`);
      }
      assert.deepStrictEqual(undispatched, []);
    });

    it('says each verb a family\'s own refusal names, so none the engine dispatches goes unsaid', async () => {
      /** @param {string} family */
      const saidOf = (family) => forms.filter((form) => form.split(' ')[0] === family).map((form) => form.split(' ')[1]);
      /** @param {string} stderr */
      const refusal = (stderr) => { try { return String(JSON.parse(stderr).error); } catch { return stderr; } };
      const unsaid = [];
      for (const family of Object.keys(COMMANDS).filter((name) => saidOf(name).length > 0)) {
        const text = refusal(String((await runAsync([family, '__unknown__'], { cwd: world })).stderr));
        const named = [
          ...[...text.matchAll(new RegExp(`(?:^|[\\s|])(?:engine )?${family} <([a-z][a-z-]*(?:\\|[a-z][a-z-]*)+)>`, 'g'))].flatMap(([, listed]) => listed.split('|')),
          ...[...text.matchAll(new RegExp(`(?:^|\\n|engine |\\| )${family} ([a-z][a-z-]*)\\b`, 'g'))].map(([, verb]) => verb),
        ];
        unsaid.push(...named.filter((verb) => !saidOf(family).includes(verb)).map((verb) => `${family} ${verb}`));
      }
      assert.deepStrictEqual([...new Set(unsaid)], []);
    });

    it('refuses a verb a family does not know in one shape, render\'s surfaces among them: the family\'s usage as a refusal, guessing nothing of what was asked', async () => {
      // The families whose first word is no verb: an answer, a handoff's target, a place, a unit, a conversation.
      const VERBLESS = ['github-rule', 'github-squash', 'handoff', 'raise', 'cut', 'board'];
      const misshapen = [];
      for (const family of Object.keys(COMMANDS).filter((name) => !VERBLESS.includes(name))) {
        const { code, stderr } = await runAsync([family, 'roadmap-view'], { cwd: world });
        /** @type {unknown} */
        let refusal = null;
        try { refusal = JSON.parse(String(stderr)); } catch { /* a plain dump is misshapen */ }
        const error = String(/** @type {{error?: unknown}} */ (refusal)?.error ?? '');
        if (code !== 1 || /** @type {{ok?: unknown}} */ (refusal)?.ok !== false || !error.startsWith(`Usage: engine ${family} `) || error.includes('roadmap-view')) misshapen.push(family);
      }
      assert.deepStrictEqual(misshapen, []);
    });
  });
});

'use strict';

// ---------------------------------------------------------------------------
// A quick-fix's work in the build (workflows-engine/scripts/domain/
// build-entry.cjs, its quick-fix arm, chosen where derivations.cjs's
// `quickFixBuild` says; fix-branch.cjs): `engine enter implementation
// <quick-fix>` — never stopped at the code gate, its fixes built in a
// worktree of their own (12.7.8); no cut, no ready to build and no
// position, its fixes begun — their one phase written into the
// tracker where it is missing, their beginning recorded on the manifest and
// committed, the steps for before the build's first task run as they begin,
// once the person has confirmed them (22.5.1) — and the tasks in progress put
// in flight (E4); what it reads, its recovery note in the quick-fix's own
// skill re-reading the same: the change, the fixes, the record once written,
// the unit's record, the build's log and the engine. Its fixes built in the
// quick-fix's worktree: `task start` laying it out on the quick-fix's one
// branch — cut at the first fix's start from the branch it lands on, every
// later fix's start keeping it, and where it stood recorded as the start of
// the fix's range — whatever the person's checkout holds, which never
// moves; laid out holding the writer lock, the steps for each worktree then
// run there with it let go, once (22.S35); its builder briefed to build there, with no chain, its
// acceptance standing for the spec it lacks, the tests and linters it finds
// until the person confirms the environment setup (19.5.24, 22.5.10), and its
// pair the fix's range alone; and through the doors any task takes (19.S20):
// the commit door, refusing a commit on another branch, naming the
// quick-fix's (12.9.9), and one git would date before the unit was made,
// naming the clock (R19), `land open` opening the quick-fix's one pull
// request before its pair has read it (19.5.20) and `task done` refusing it
// until its pair has passed it and its account is taken (19.5.22) —
// `land open` refused for a fix with no type (7.2.18), as `land phase` is for a
// phase it lacks and `land chain` for any of its tasks, there being no stack
// — and the last fix closed naming no mutation run, there being no phase
// review (15.6.3). A raise Claude makes at its place drawn in the
// conversation, parking nothing, and one its builder asks parking its fix
// (19.5.25); the review's fix phases numbered past the fixes (P14); and the
// cut's screens refusing it. The task file's rules are
// test-engine-task-verbs.cjs's, its verify run test-engine-verify.cjs's, and
// the board's row test-engine-board-units.cjs's.
//
// Layer: git. World: a quick-fix made through `workunit create` from an
// inbox note, its code and its skill committed, and a feature beside
// it whose code a peer may hold (quick-fix-world.cjs); and the same entered by a conversation gone
// since, its fix 1.1 created and started there, laying out the quick-fix's
// worktree, and a question asked at its place — each built once and copied.
// Each test's conversations keep their records in a config folder of their
// own. The separate call is the stub binary, unarmed, so a raise's rows are
// drawn unjudged.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const {
  ok, okSections, okSectionsAsync, refuses, refusedPristine, output, git, stateGit, statePath, layout, writeState, readState, createFile, fixtureFrom, cleanupFixture,
  head, readManifest, withEnv, sectionOf, accountTaken, holdLock, lockAttempts, FROZEN_AT,
} = require('./engine-harness.cjs');
const { useTempFolder } = require('./discovery-test-utils.cjs');
const { MADE, ledgerHelpers } = require('./ledger-world.cjs');
const { raiseHelpers } = require('./raise-world.cjs');
const { UNIT, PLACE, DESCRIPTION, quickFix, createFix, fixDone, fixTree, asGone, entered: enteredBy } = require('./quick-fix-world.cjs');
const { TRACKER } = require('./landing-world.cjs');

const SCRIPTS = path.join(__dirname, '../../skills/workflows-engine/scripts');
const { isFixPhase } = require(path.join(SCRIPTS, 'domain/derivations.cjs'));
const { quickFixBranch } = require(path.join(SCRIPTS, 'domain/landing-names.cjs'));
const { fixPhase } = require(path.join(SCRIPTS, 'domain/review-phase.cjs'));
const { briefPath } = require(path.join(SCRIPTS, 'domain/brief-names.cjs'));
const { roundReportPath } = require(path.join(SCRIPTS, 'domain/round-report.cjs'));
const { REVIEWER_LETTERS } = require(path.join(SCRIPTS, 'kernel/reviewers.cjs'));

const ENGINE = 'node .claude/skills/workflows-engine/scripts/engine.cjs';
/** The default task driver's side of the suites, what a person might do in its tool. */
const SIDE = require(path.join(__dirname, '..', 'drivers', TRACKER.name, 'task.cjs'));
const TITLE = 'Spell the flag --colour';
const SECOND = 'Spell the help --colour';
const BRANCH = quickFixBranch(UNIT);
const MESSAGE = 'fix(typo): spell the flag --colour';
/** Fix 1.1 in flight with no builder of this conversation's, as the entry and the note read it. */
const IN_FLIGHT = 'in flight: task 1.1, no builder dispatched here — its builder and reviewers go afresh on its branch';
// A process that runs and is not this suite's.
const PEER = String(process.ppid);

/** Claude's call on what the old spelling does, as the raise suites make one. */
const CALL = Object.freeze({
  question: 'Should --color still work?',
  rows: [
    { key: 'a', name: 'Alias', text: 'Keep --color as an alias', notice: 'old scripts keep working' },
    { key: 'b', name: 'Gone', text: 'Drop --color', notice: 'old scripts fail on the flag' },
  ],
  lean: 'a',
  why: 'Scripts in the wild pass --color.',
  sort: 'several',
  mechanism: 'The flag parser maps --color onto --colour.',
  product_wide: false,
});

/** The question the world asks at the quick-fix's place: its short id. */
const asked = { alias: '' };

/** The world's question, asked at the quick-fix's place and still open, as the entry and the note name it. */
const askedOpenLine = () => `waiting: ${asked.alias} — Does --color still work? — asked in the conversation and still open: raise it again for the person to answer, raise ${PLACE} --answers ${asked.alias}`;

const fresh = fixtureFrom('quick-fix-', quickFix);

const entered = fixtureFrom('quick-fix-entered-', (dir) => {
  quickFix(dir);
  asGone((as) => {
    enteredBy(dir, as);
    createFix(dir, 1, TITLE);
    ok(dir, ['task', 'start', UNIT, '1.1'], as);
  });
  asked.alias = ledgerHelpers(() => dir).write('ask', PLACE, [], { ...MADE, text: 'Does --color still work?' }).id;
});

let dir = ''; // the project
const config = useTempFolder('quick-fix-config-');

afterEach(() => {
  cleanupFixture(dir);
});

/** The engine as this test's conversation runs it. */
const env = () => ({ AGENTIC_WORKFLOWS_CONFIG_DIR: config(), CLAUDE_CODE_SESSION_ID: 'sess-1', CLAUDE_PID: String(process.pid), TMUX: undefined, TMUX_PANE: undefined });

/** An entry that must succeed: its response and its sections. @param {string[]} [flags] */
const enter = (flags = []) => okSections(dir, ['enter', 'implementation', UNIT, ...flags], { env: env() });

/** The conversation's position as recorded, or null. */
function position() {
  try { return JSON.parse(fs.readFileSync(path.join(config(), 'conversations', 'sess-1', 'position.json'), 'utf8')); } catch { return null; }
}

/** The state's last `count` commit subjects, newest first. @param {number} count */
const subjects = (count) => stateGit(dir, ['log', `-${count}`, '--format=%s']).trim().split('\n');

/** The branch the checkout at `at` has out, the person's where none is named. @param {string} [at] */
const branchOut = (at = dir) => git(at, ['symbolic-ref', '--short', 'HEAD']).trim();

/** A commit's sha. @param {string} rev */
const sha = (rev) => git(dir, ['rev-parse', rev]).trim();

/** The project's environment, the parts given set — the person's yes, `confirmed`, among them. @param {Record<string, unknown>} parts */
function environment(parts) {
  const project = JSON.parse(readState(dir, layout.projectManifest));
  writeState(dir, layout.projectManifest, JSON.stringify({ ...project, environment: { ...project.environment, ...parts } }, null, 2));
}

/** A DATA section of `lines`, as the entry draws it. @param {string[]} lines */
const data = (lines) => `=== DATA (reason from this — never display or parse the sections below) ===\n${lines.join('\n')}\n`;

/** The change and its fixes, as the entry and the note read them, the record where written. @param {string} tasks @param {boolean} [summary] */
const fixesLines = (tasks, summary = false) => [
  `change: ${DESCRIPTION}`,
  `seed: ${statePath(dir, layout.unit(UNIT, 'seeds/2026-06-03-colour-flag.md'))}`,
  `tasks: ${tasks}`,
  ...(summary ? [`summary: ${statePath(dir, layout.unit(UNIT, 'summary.md'))}`] : []),
];

/**
 * The entry's DATA, its fixes as `tasks` says them, the record where
 * written and each line of `standing`, where the fixes in flight stand.
 * @param {string} tasks @param {boolean} [summary] @param {string[]} [standing]
 */
const quickFixData = (tasks, summary = false, standing = []) => data([
  ...fixesLines(tasks, summary),
  ...standing,
  `record: \`${ENGINE} ledger record ${UNIT}\``,
  `build log: ${statePath(dir, layout.unit(UNIT, 'build/log.md'))}`,
  `engine: \`node ${path.join(SCRIPTS, 'engine.cjs')}\` — the engine by its absolute path, for a call made from a task's worktree`,
]);

/** The brief `args` issue in this test's conversation, as stored. @param {string[]} args */
function briefText(args) {
  const { id } = ok(dir, ['brief', ...args], { env: env() });
  return withEnv({ AGENTIC_WORKFLOWS_CONFIG_DIR: config() }, () => fs.readFileSync(briefPath('sess-1', id), 'utf8'));
}

/** The fixes as the tracker lists them. */
const fixes = () => ok(dir, ['task', 'list', UNIT, '1']).tasks.map(({ task, title, status }) => ({ task, title, status }));

describe('enter implementation <quick-fix>: its fixes, with no cut, no ready to build and no position (19.5.1, 19.5.4, E4)', () => {
  it('a first entry begins its fixes — their one phase written into the tracker, which commits it, and their beginning recorded on the manifest, which the entry commits — and reads the change, no fix yet, the record\'s call, the build log and the engine', () => {
    dir = fresh();
    const { res, sections } = enter();

    assert.deepStrictEqual([res, subjects(2), fixes()], [
      { ok: true, phase: 'implementation', unit: UNIT, entered: true, started: true, committed: stateGit(dir, ['rev-parse', '--short', 'HEAD']).trim() },
      [`implementation(${UNIT}): start`, `task(${UNIT}): write phase 1`],
      [],
    ]);
    assert.deepStrictEqual(readManifest(dir, UNIT).fixes, {});
    assert.strictEqual(sections, quickFixData('none yet'));
    assert.deepStrictEqual(position(), { name: UNIT, phase: 'implementation', topic: UNIT });
  });

  it('its first entry runs the steps for before the build\'s first task as its fixes begin (22.5.1); entered again, it starts nothing, runs no step and commits nothing; its phase written with no beginning recorded, it records the beginning alone, and runs no step the person has not confirmed (22.5.10)', () => {
    const prepare = [{ name: 'Test database', when: 'first', command: 'echo first >> prepared.txt' }];
    dir = fresh();
    environment({ prepare, confirmed: FROZEN_AT });
    const first = enter();
    const before = head(dir);
    const again = enter();
    const unmoved = head(dir) === before;
    const read = quickFixData('none yet');
    const prepared = [first.sections.split('\n').filter((line) => line.startsWith('prepared: ')), fs.readFileSync(path.join(dir, 'prepared.txt'), 'utf8')];
    cleanupFixture(dir);
    dir = fresh();
    ok(dir, ['task', 'phase', UNIT, '1', '--title', 'the fixes']);
    environment({ prepare });
    const unconfirmed = enter();

    assert.deepStrictEqual(prepared, [['prepared: Test database — echo first >> prepared.txt'], 'first\n']);
    assert.deepStrictEqual([again.res, unmoved, again.sections], [{ ok: true, phase: 'implementation', unit: UNIT, entered: true, started: false }, true, read]);
    assert.deepStrictEqual(
      [unconfirmed.res.started, unconfirmed.sections.includes('prepared: '), fs.existsSync(path.join(dir, 'prepared.txt')), subjects(2)],
      [true, false, false, [`implementation(${UNIT}): start`, `task(${UNIT}): write phase 1`]],
    );
  });

  it('puts in flight the fix another conversation left in progress, reading each fix by its id, title and where it stands, its record once written, a question asked in the quick-fix still open with the raise that asks it again (19.5.25), and the conversation that left it to catch up on; its recovery note re-reads the same', () => {
    dir = entered();
    writeState(dir, layout.unit(UNIT, 'summary.md'), `## ${TITLE}\n`);
    const { res, sections } = enter();
    writeState(dir, layout.unit(UNIT, 'build', 'log.md'), '# The fixes\n');
    const note = output(dir, ['conversation', 'position'], { env: env() });

    assert.deepStrictEqual(res, { ok: true, phase: 'implementation', unit: UNIT, entered: true, started: false });
    assert.strictEqual(sections, `${quickFixData(`1.1 "${TITLE}" in progress`, true, [IN_FLIGHT, askedOpenLine()])}catch up: the transcript of session gone is gone — say so in one line, and carry on from what this place keeps\n`);
    assert.deepStrictEqual(position(), { name: UNIT, phase: 'implementation', topic: UNIT, tasks: [{ task: '1.1', builder: null, reviewers: [] }] });
    for (const line of [
      path.join(dir, '.claude/skills/workflows-quick-fix-process/SKILL.md'), `\`${ENGINE} ledger record ${UNIT}\``, statePath(dir, `${UNIT}/build/log.md`), ...fixesLines(`1.1 "${TITLE}" in progress`, true), IN_FLIGHT, askedOpenLine(),
    ]) {
      assert.ok(note.includes(line), `the note names ${line}\n${note}`);
    }
  });

  it('another session holding the checkout\'s code stops it at no code gate, its fixes built in a worktree of their own (12.7.8)', () => {
    dir = fresh();
    okSections(dir, ['presence', 'beat', 'other', 'implementation', 'other'], { env: { ...env(), CLAUDE_CODE_SESSION_ID: 'peer', CLAUDE_PID: PEER } });
    const { res, sections } = enter();

    assert.deepStrictEqual(res, { ok: true, phase: 'implementation', unit: UNIT, entered: true, started: true, committed: res.committed });
    assert.doesNotMatch(sections, /=== MENU: code gate /);
  });

  it('the screens of a build by its cut refuse it, naming its entry', () => {
    dir = fresh();
    assert.strictEqual(refusedPristine(dir, ['render', 'build-progress', UNIT]).error, `render build-progress: ${UNIT} is a quick-fix, whose fixes have no cut to build by — they are entered at enter implementation ${UNIT}`);
  });
});

describe('the review\'s fix phases, asked for at the close, number past the fixes (P14)', () => {
  it('phase 1 is the fixes, and the first round\'s fix phase is 2', () => {
    const manifest = { name: UNIT, work_type: 'quick-fix', status: 'in-progress', phases: {} };
    assert.deepStrictEqual([isFixPhase(manifest, 1), isFixPhase(manifest, 2), fixPhase(manifest, 1)], [false, true, 2]);
  });
});

describe('the quick-fix\'s fix, built in its worktree (19.5.3, 19.5.18)', () => {
  /** The fix taken into this conversation and its change committed through the door from the quick-fix's worktree. */
  function commitFix() {
    ok(dir, ['task', 'start', UNIT, '1.1'], { env: env() });
    createFile(fixTree(dir), 'src/flag.js', 'const flag = \'colour\';\n');
    return ok(fixTree(dir), ['commit', '--paths', 'src/flag.js', '--task', UNIT, '1.1', '-m', MESSAGE], { env: env() });
  }

  it('the first fix\'s start laid the quick-fix\'s worktree out on its one branch, cut from the branch it lands on; a later fix\'s start keeps both, where the first fix\'s commit stands, whatever the person\'s checkout holds — which stays on its branch, its changes as they were', () => {
    dir = entered();
    const cut = [branchOut(fixTree(dir)), branchOut(), sha(BRANCH) === sha('main')];
    commitFix();
    ok(dir, ['land', 'open', UNIT, '1.1']);
    fixDone(dir, '1.1', { env: env() });
    const built = sha(BRANCH);
    createFix(dir, 2, SECOND);
    createFile(dir, 'src/help.js', 'const help = 1;\n');
    const second = ok(dir, ['task', 'start', UNIT, '1.2'], { env: env() });

    assert.deepStrictEqual(cut, [BRANCH, 'main', true]);
    assert.deepStrictEqual([second.branch, second.worktree, second.cut_again, branchOut(fixTree(dir)), sha(BRANCH)], [BRANCH, fixTree(dir), undefined, BRANCH, built]);
    assert.deepStrictEqual([branchOut(), git(dir, ['status', '--porcelain', '--', 'src']).trim(), fs.existsSync(path.join(fixTree(dir), 'src/help.js'))], ['main', '?? src/help.js', false]);
  });

  it('22.S35: the first fix\'s start lays the quick-fix\'s worktree out holding the writer lock, then runs the steps for each worktree there with the lock let go; its start again runs none', (t) => {
    dir = fresh();
    environment({ prepare: [{ name: 'Unlocked', when: 'worktree', command: `test ! -e "${statePath(dir, layout.lock)}" && echo unlocked >> prepared.txt` }], confirmed: FROZEN_AT });
    enter();
    createFix(dir, 1, TITLE);
    const lock = holdLock(statePath(dir, layout.lock));
    const attempts = lockAttempts(t, lock, () => fs.unlinkSync(lock));

    const first = ok(dir, ['task', 'start', UNIT, '1.1'], { env: env() });
    const tried = [...attempts];
    const again = ok(dir, ['task', 'start', UNIT, '1.1'], { env: env() });

    assert.deepStrictEqual([tried, first.prepared.map((/** @type {{name: string}} */ step) => step.name), fs.readFileSync(path.join(fixTree(dir), 'prepared.txt'), 'utf8')], [['taken', 'made'], ['Unlocked'], 'unlocked\n']);
    assert.strictEqual(again.prepared, undefined);
  });

  it('19.S20: the commit door takes the fix in flight with no plan, the tests and the linters run, the commit naming its task; one from the person\'s checkout, on another branch, is refused, naming the quick-fix\'s worktree and the start that lays it out (12.9.9)', () => {
    dir = entered();
    environment({ run: { tests: 'true' }, linters: [{ name: 'eslint', command: 'true' }], confirmed: FROZEN_AT });
    const res = commitFix();
    createFile(dir, 'src/flag.js', 'const flag = \'colour!\';\n');
    const { error } = refusedPristine(dir, ['commit', '--paths', 'src/flag.js', '--task', UNIT, '1.1', '-m', MESSAGE], { env: env() });

    assert.deepStrictEqual([res.task, res.checks.map(({ name }) => name).sort(), git(dir, ['log', '-1', '--format=%B', BRANCH]).trim()], [`${UNIT}-1-1`, ['eslint', 'tests'], `${MESSAGE}\n\nWorkflows-Task: ${UNIT}-1-1`]);
    assert.strictEqual(error, `commit --task: this checkout has main out, not ${UNIT}'s branch, so its commit would land on another branch — a quick-fix's task is built in its worktree, on ${BRANCH}: commit from ${fixTree(dir)}, which \`engine task start ${UNIT} 1.1\` lays out`);
  });

  it('a commit git would date before the unit was made, as a clock behind dates it, is refused naming the clock, nothing moved, and made again with it right (R19)', () => {
    dir = entered();
    ok(dir, ['task', 'start', UNIT, '1.1'], { env: env() });
    createFile(fixTree(dir), 'src/flag.js', 'const flag = \'colour\';\n');
    const args = ['commit', '--paths', 'src/flag.js', '--task', UNIT, '1.1', '-m', MESSAGE];
    const tip = sha(BRANCH);
    const { error } = refusedPristine(fixTree(dir), args, { env: { ...env(), GIT_COMMITTER_DATE: '2020-01-01T00:00:00Z' } });
    const unmoved = sha(BRANCH) === tip;
    const committed = ok(fixTree(dir), args, { env: env() });

    assert.deepStrictEqual([error, unmoved, committed.task], [
      `commit --task: git would date this commit 2020-01-01, before ${UNIT} was made on ${readManifest(dir, UNIT).created}, so no landing would read it as ${UNIT}'s work, and nothing moved — set this machine's clock right, then commit again`,
      true, `${UNIT}-1-1`,
    ]);
  });

  it('19.5.20, 19.5.22: land open opens the quick-fix\'s one pull request at the fix\'s first commit, before its pair has read it; task done refuses the fix with no commit as its end does, before any account, then until its pair has passed it and its account is taken, then ends it; land chain refuses it, there being no stack', () => {
    dir = entered();
    const uncommitted = refusedPristine(dir, ['task', 'done', UNIT, '1.1'], { env: env() }).error;
    commitFix();
    const opened = ok(dir, ['land', 'open', UNIT, '1.1']);
    const unaccounted = refusedPristine(dir, ['task', 'done', UNIT, '1.1'], { env: env() }).error;
    const chained = refusedPristine(dir, ['land', 'chain', UNIT, '1.1']).error;
    fixDone(dir, '1.1', { env: env() });

    assert.deepStrictEqual([opened.task, opened.branch, opened.already, opened.repos.map(({ repo }) => repo)], ['1.1', BRANCH, undefined, ['.']]);
    assert.deepStrictEqual([uncommitted, unaccounted, chained], [
      `task done: task 1.1 of ${UNIT} holds no commit of its own — a fix met already, or with nothing to change, is closed as met: task close ${UNIT} 1.1 --reason <why>`,
      `task done: task 1.1 of ${UNIT} has no account taken of its review as it stands — once its builder writes it from its brief, engine brief builder ${UNIT} 1.1, take it: engine task account ${UNIT} 1.1`,
      `land: ${UNIT} is a quick-fix, whose tasks land in its one pull request — land open ${UNIT} 1.1 takes each, with no stack to chain it into`,
    ]);
    assert.deepStrictEqual(fixes(), [{ task: '1.1', title: TITLE, status: 'done' }]);
  });

  it('19.5.3, 19.5.24: a fix\'s builder is briefed to build in the quick-fix\'s worktree, on its one branch with no chain to merge back, its acceptance standing for the spec it lacks; until the person confirms the project\'s environment setup, to the tests and linters it finds, whatever the setup records, and once confirmed to its linters alone, none where it confirms none (22.5.10)', () => {
    dir = entered();
    const unset = briefText(['builder', UNIT, '1.1']);
    environment({ linters: [{ name: 'eslint', command: 'npx eslint .' }] });
    const recorded = briefText(['builder', UNIT, '1.1']);
    environment({ confirmed: FROZEN_AT });
    const set = briefText(['builder', UNIT, '1.1']);
    environment({ linters: [] });
    const none = briefText(['builder', UNIT, '1.1']);

    for (const [heading, drawn] of [
      ['The spec\'s sections it cites', `${UNIT} is a quick-fix, which has no spec: the task's acceptance scenarios, in their own words, stand for its sections.`],
      ['Where your branch stands', `Your branch is ${UNIT}'s one branch, \`${BRANCH}\`, every task of the quick-fix before yours on it: it has no chain to merge back.`],
      ['Where you work', `Build in ${UNIT}'s worktree, \`${fixTree(dir)}\`, which the task's start laid out on its one branch, \`${BRANCH}\` — never in a worktree of your own, and run every command from there. Build, run and commit only there.`],
    ]) assert.ok(unset.includes(`# ${heading}\n\n${drawn}\n\n#`), `${heading}\n${unset}`);
    const found = '# The linters\n\nNone confirmed: the project\'s environment setup is not confirmed yet, so run the tests and linters you find in the repository, asking nothing.\n\n#';
    assert.deepStrictEqual([unset.includes(found), recorded.includes(found)], [true, true], recorded);
    assert.ok(set.includes('# The linters\n\n- eslint: npx eslint .\n\n#'), set);
    assert.ok(none.includes('# The linters\n\nNone recorded.\n\n#'), none);
  });

  it('19.5.24: a fix\'s pair reads its own commits alone, each stamped with it, the fixes before it left out; with none yet, refused naming the door', () => {
    dir = entered();
    commitFix();
    ok(dir, ['land', 'open', UNIT, '1.1']);
    fixDone(dir, '1.1', { env: env() });
    createFix(dir, 2, SECOND);
    ok(dir, ['task', 'start', UNIT, '1.2'], { env: env() });
    const none = refusedPristine(dir, ['brief', 'reviewer', UNIT, '1.2', '--letter', 'a'], { env: env() }).error;
    createFile(fixTree(dir), 'src/help.js', 'const help = \'--colour\';\n');
    ok(fixTree(dir), ['commit', '--paths', 'src/help.js', '--task', UNIT, '1.2', '-m', `fix(${UNIT}): spell the help --colour`], { env: env() });
    const own = sha(BRANCH).slice(0, 7);
    const brief = briefText(['reviewer', UNIT, '1.2', '--letter', 'a']);

    assert.match(none, /task 1\.2 of typo has no commit of its own on fix\/typo — its builder commits its change through the door first$/);
    assert.ok(brief.includes([
      '# The diff\'s range', '',
      `The task's change is its own commits alone, each stamped with it — ${BRANCH} holds the other fixes' among them, which are not its: read each, \`git show <sha>\`, in its repository.`, '',
      `## In the project's repository: its commits on \`${BRANCH}\``, '',
      `- \`${own}\` fix(${UNIT}): spell the help --colour`, '',
      '```', `${own} fix(${UNIT}): spell the help --colour`, '', ' src/help.js | 1 +', ' 1 file changed, 1 insertion(+)', '```', '',
    ].join('\n')), brief);
  });

  it('a fix its pair passed is named on its way to its end in the quick-fix\'s worktree, at an entry after a /clear and at its pair\'s brief: its account not taken, its reports\' nits fixed there through the door; taken, pushed to its pull request and ended — no worktree, nor the task-landed screen a quick-fix refuses', () => {
    dir = entered();
    commitFix();
    const reports = REVIEWER_LETTERS.map((letter) => writeState(dir, roundReportPath({ unit: UNIT, phase: 1, n: 1 }, 1, letter), '# Review\n\n## Findings\n\nNone.\n\nVerdict: pass\n'));
    /** Where the fix stands as an entry after a /clear and its pair's brief say it. */
    const said = () => [
      sectionOf(okSections(dir, ['enter', 'implementation', UNIT], { env: { ...env(), CLAUDE_CODE_SESSION_ID: 'sess-2' } }).sections, 'DATA').split('\n').find((line) => line.startsWith('in flight: task 1.1')),
      refusedPristine(dir, ['brief', 'reviewer', UNIT, '1.1', '--letter', 'a'], { env: env() }).error,
    ];
    const notTaken = said();
    accountTaken(dir, UNIT, '1.1');
    const taken = said();

    const unaccounted = `read its reports, ${reports.map((file) => `\`${file}\``).join(' and ')}, for their notes for later and the nits the task's commits do not yet fix, and fix those in ${UNIT}'s worktree, ${fixTree(dir)}, through the door; then send its builder its brief for its account, engine brief builder ${UNIT} 1.1`;
    const landing = `push it to ${UNIT}'s pull request, engine land open ${UNIT} 1.1, then end it, engine task done ${UNIT} 1.1`;
    assert.deepStrictEqual([notTaken, taken], [
      [`in flight: task 1.1, no builder dispatched here — round 1 of its review passed, its account not taken — ${unaccounted}`, `round 1 of task 1.1 of ${UNIT} passed — its review is over: ${unaccounted}`],
      [`in flight: task 1.1, no builder dispatched here — round 1 of its review passed, its account taken — ${landing}`, `round 1 of task 1.1 of ${UNIT} passed — its review is over: ${landing}`],
    ]);
  });

  it('land open refuses a fix the tracker holds with no type, naming the verb that gives it one, and opens it once given (7.2.18); land phase refuses a phase the quick-fix does not hold, naming land finish', () => {
    dir = entered();
    commitFix();
    ok(dir, ['land', 'open', UNIT, '1.1']);
    fixDone(dir, '1.1', { env: env() });
    createFix(dir, 2, SECOND);
    SIDE.typeCleared(statePath(dir), SECOND);
    ok(dir, ['task', 'start', UNIT, '1.2'], { env: env() });
    createFile(fixTree(dir), 'src/help.js', 'const help = \'--colour\';\n');
    ok(fixTree(dir), ['commit', '--paths', 'src/help.js', '--task', UNIT, '1.2', '-m', `fix(${UNIT}): spell the help --colour`], { env: env() });
    const untyped = refuses(dir, ['land', 'open', UNIT, '1.2']).error;
    ok(dir, ['task', 'type', UNIT, '1.2', 'fix']);
    const opened = ok(dir, ['land', 'open', UNIT, '1.2']);

    assert.deepStrictEqual([untyped, opened.task, refuses(dir, ['land', 'phase', UNIT, '7']).error], [
      `land: task 1.2 has no type in the tracker, and its branch and landing are named from it — give it one with \`task type ${UNIT} 1.2 <type>\` and open it again`,
      '1.2',
      `land: ${UNIT} has no phase 7 — a quick-fix lands as one pull request, every phase it holds with it: land finish ${UNIT}`,
    ]);
  });

  it('19.5.23: has no position to switch, its fixes running as in auto', () => {
    dir = entered();

    assert.strictEqual(refusedPristine(dir, ['workunit', 'position', UNIT, 'step']).error,
      `workunit position: ${UNIT} is a quick-fix, which has no position: its fixes and its review's fix tasks run as in auto, its close its one gate (19.5.23)`);
  });

  it('the last of the fixes closed, another done, names no mutation run, there being no phase review (15.6.3)', () => {
    dir = entered();
    environment({ verify: {
      place: 'verify', feature_map: 'verify/features.md', launch: 'true', health: 'true', drive: 'verify/drive.sh', evidence: 'true', cleanup: 'true', mutation: 'true',
      ran: { unit: UNIT, scenario: '1.S1', verdict: 'pass', commits: [{ repo: '.', commit: null }], at: '2026-06-03T09:00:00Z' },
    } });
    createFix(dir, 2, SECOND);
    commitFix();
    ok(dir, ['land', 'open', UNIT, '1.1']);
    fixDone(dir, '1.1', { env: env() });
    const closed = ok(dir, ['task', 'close', UNIT, '1.2', '--reason', 'the help was spelt right already'], { env: env() });

    assert.deepStrictEqual([closed.task, closed.next], ['1.2', undefined]);
  });
});

describe('a raise at the quick-fix\'s place (19.5.25, E5)', () => {
  const { conversation, seals } = raiseHelpers(() => dir, config, CALL);
  const { entries } = ledgerHelpers(() => dir);

  it('Claude\'s own, naming no task, is drawn in the conversation, as anywhere else, parking nothing', async () => {
    dir = entered();
    const before = entries().length;
    const { res, sections } = await okSectionsAsync(dir, ['raise', PLACE, '--answers', asked.alias], { env: conversation(), stdin: JSON.stringify(CALL) });

    assert.deepStrictEqual([res.decision, res.redrawn, Object.keys(seals() ?? {}).length > 0, entries().length], ['ask', false, true, before]);
    assert.match(sections, new RegExp(`=== MENU: raise — ${res.raise} `));
  });

  it('19.5.23: one task at a time in the quick-fix\'s worktree — a fix\'s start refused while another is in flight, naming it, and taken once that one is parked on a question', async () => {
    dir = entered();
    createFix(dir, 2, SECOND);
    const refused = refusedPristine(dir, ['task', 'start', UNIT, '1.2'], { env: env() }).error;
    await okSectionsAsync(dir, ['raise', PLACE, '--answers', asked.alias, '--parks', '1.1'], { env: conversation(), stdin: JSON.stringify(CALL) });
    const started = ok(dir, ['task', 'start', UNIT, '1.2'], { env: env() });

    assert.deepStrictEqual([refused, started.task], [
      `task start: ${UNIT} builds one task at a time, in its worktree on its one branch — task 1.1 is in flight, and task 1.2 starts once it is done or closed, or a question parks it`, '1.2',
    ]);
  });

  it('12.13.22: the stop report serves a quick-fix — refused while a fix no question parks can go on, naming it; once every fix left waits, the fixes stopped, the questions first, its marker the quick-fix\'s with no position', async () => {
    dir = entered();
    createFix(dir, 2, SECOND);
    await okSectionsAsync(dir, ['raise', PLACE, '--answers', asked.alias, '--parks', '1.1'], { env: conversation(), stdin: JSON.stringify(CALL) });
    const goesOn = refusedPristine(dir, ['render', 'build-stop', UNIT], { env: env() }).error;
    ok(dir, ['task', 'close', UNIT, '1.2', '--reason', 'The help spells it right already.'], { env: env() });
    const stop = output(dir, ['render', 'build-stop', UNIT], { env: env() });

    assert.strictEqual(goesOn, `render build-stop: ${UNIT}'s build goes on with task 1.2, which no question parks — it stops only where nothing can go on without the person's answer (12.13.22)`);
    assert.ok(stop.includes('**`□ Quick-fix`**\n'), stop);
    assert.ok(stop.includes('⚑ The fixes have stopped: nothing more can be built until you answer\n'), stop);
    assert.match(stop, /⚑ Q1 Should --color still work\? · parks 1\.1\n/);
    assert.match(stop, /Phase 1 of 1 · the fixes[^\n]*\n.*⚑ 1\.1 [^\n]*\[waits on Q1\]/);
  });

  it('a fix\'s builder\'s question parks its fix, drawing nothing in the conversation; the entry reads the fix parked and the question waiting, once — never again as one asked and still open', async () => {
    dir = entered();
    const before = entries().length;
    const { res } = await okSectionsAsync(dir, ['raise', PLACE, '--answers', asked.alias, '--parks', '1.1'], { env: conversation(), stdin: JSON.stringify(CALL) });
    const { waiting } = ok(dir, ['raise', 'waiting', UNIT]);
    const { sections } = enter();

    assert.deepStrictEqual([res.decision, res.parked, res.task, seals(), entries().length], ['ask', 'Q1', '1.1', null, before + 1]);
    assert.deepStrictEqual(waiting.map(({ question, parks }) => [question, parks]), [['Q1', ['1.1']]]);
    assert.match(sections, /\nin flight: task 1\.1, parked on Q1\b/);
    assert.match(sections, /\nwaiting: Q1 /);
    assert.doesNotMatch(sections, /asked in the conversation and still open/, 'a question a park holds is named waiting once, as the park\'s');
  });
});

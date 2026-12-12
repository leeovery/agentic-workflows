'use strict';

// ---------------------------------------------------------------------------
// What the quick-fix suites share (test-engine-quick-fix*.cjs,
// test-engine-landing-conformance-quick-fix*.cjs, and a landing driver's own
// quick-fix suites): the quick-fix, made through `workunit create` from an
// inbox note, or from none, its code and its skill committed, and a feature beside
// it (`quickFix`); its one branch (`BRANCH`), which every fix of it commits
// on; a fix's task file, fix `n` naming its one scenario `{n}.S1`
// (`fixFile`), and its creation through the tracker's verb (`createFix`); a
// fix's change made as its builder makes one — started, laying out the
// quick-fix's worktree (`fixTree`), its change committed through the door
// from there (`fixChanged`) — and the fix built, the quick-fix's pull request
// then opened, or its commit pushed to it, its pair's pass and its account
// taken, and the fix done (`fixBuilt`), or any task of it so ended
// (`fixDone`); fix 1.1 built in two commits, the second rewriting the
// first's line (`fixRewritten`), and what a start's cut again left off
// (`cutLeftOff`); a task's account taken through the engine, its figures
// counted from its commits (`accountFigures`); a builder's question,
// asked and raised parking its fix (`CALL`, `parkedOn`); its short
// record's file (`recordFile`), fixes 1.1 and 1.2's
// as Claude writes them (`RECORDS`); three fixes' titles, files and texts
// (`SET`); the quick-fix entered by a conversation gone since, the set's
// first two fixes built (`twoFixesBuilt`); what a quick-fix conformance
// suite reads a landing driver by (`quickFixConformance`), and one across
// nested repositories (`quickFixNestedConformance`); the knowledge base's
// chunks of `summary.md` (`summaryChunks`); a git command run as
// Claude runs one in the conversation, the shell guard asked first
// (`guardedGit`); a commit of the person's own (`ownCommit`), or made by
// hand on the branch it lands on (`onMain`); the
// quick-fix's worktree taken apart in a repository (`treeGone`); finish's
// checklist worked and closed (`checklistClosed`), the fixes recorded before it
// (`fixesRecorded`), and the close's yes as its menu words it (`closeYes`);
// and a world built by a conversation gone since, its records in a config
// folder of its own, removed once the world is built (`asGone`).
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { afterEach } = require('node:test');
const {
  call, ok, okSections, okSectionsAsync, output, sectionOf, writeState, readState, createFile, commitAll, commitCode, git, statePath, layout, fixtureFrom, folderFrom, setupFixtureAt, initRepo, cleanupFixture, accountTaken, GIT_TIMEOUT_MS,
} = require('./engine-harness.cjs');
const { createManifest, useTempFolder } = require('./discovery-test-utils.cjs');
const { NESTED } = require('./landing-world.cjs');
const { MADE, ledgerHelpers } = require('./ledger-world.cjs');

const SCRIPTS = path.join(__dirname, '../../skills/workflows-engine/scripts');
const store = require(path.join(SCRIPTS, 'kernel/knowledge/store.cjs'));
const { knowledgeFiles } = require(path.join(SCRIPTS, 'kernel/knowledge/files.cjs'));
const { quickFixBranch } = require(path.join(SCRIPTS, 'domain/landing-names.cjs'));
const { roundReportPath } = require(path.join(SCRIPTS, 'domain/round-report.cjs'));
const { accountPath, figuresPath } = require(path.join(SCRIPTS, 'domain/task-account.cjs'));
const { REVIEWER_LETTERS } = require(path.join(SCRIPTS, 'kernel/reviewers.cjs'));

const UNIT = 'typo';
const PLACE = `${UNIT}.implementation`;
const DESCRIPTION = 'The --color flag is spelt --colour';
const NOTE = layout.inbox('quickfixes', '2026-06-03--colour-flag.md');
const FLAG = 'Spell the flag --colour';
const HELP = 'Spell the help --colour';
const BRANCH = quickFixBranch(UNIT);

/** Three fixes' titles, the file each changes and its text there, built one after another. */
const SET = Object.freeze([
  { title: FLAG, file: 'src/flag.js', text: 'const flag = \'colour\';\n' },
  { title: HELP, file: 'src/help.js', text: 'const help = \'--colour\';\n' },
  { title: 'Spell the docs --colour', file: 'docs/flags.md', text: '# Flags\n\n--colour\n' },
]);

/** Fixes 1.1 and 1.2's short records, as Claude writes them. */
const RECORDS = Object.freeze({
  1: { changed: 'The flag parser reads --colour.', why: 'The flag was spelt the American way.', leaves: 'Old scripts passing --color.' },
  2: { changed: 'The help page names --colour.\nIts example uses it too.', why: 'The help matched the old flag.', leaves: 'The man page.' },
});

/** A call's options for a conversation: its session and config folder, and any environment beside. @typedef {{env: Record<string, string|undefined>}} As */

/** Fix `n`'s task file, titled `title`, its one scenario `{n}.S1`. @param {number} n @param {string} title */
const fixFile = (n, title) => [
  `# ${title}`, '', '## Type', 'fix', '', '## Problem', 'The flag reads --color.', '', '## Solution', 'Rename the flag.', '',
  '## Outcome', 'The flag reads --colour.', '', '## Acceptance scenarios', `- ${n}.S1 Given the help, when it is read, then it names --colour.`, '', '## Spec reference', 'none',
].join('\n');

/** The quick-fix made from its inbox note, or where `seeded` is false from none, beside a feature, the code committed. @param {string} dir @param {{seeded?: boolean}} [options] */
function quickFix(dir, { seeded = true } = {}) {
  createFile(dir, 'src/flag.js', 'const flag = \'color\';\n');
  createFile(dir, '.claude/skills/workflows-quick-fix-process/SKILL.md', '# Quick-Fix\n');
  writeState(dir, NOTE, '# The colour flag\n');
  createManifest(dir, 'other', {});
  commitAll(dir, 'init');
  const log = writeState(dir, layout.cache(UNIT, 'session-001.md'), '# Discovery Session 001\n');
  ok(dir, ['workunit', 'create', UNIT, 'quick-fix', '--description', DESCRIPTION, '--session-log-file', log, ...(seeded ? ['--seed', `.agentic-workflows/${NOTE}`] : [])]);
}

/** The quick-fix's worktree, where its fixes are built, by the project's folder. @param {string} dir */
const fixTree = (dir) => path.join(dir, '.claude', 'worktrees', `workflows-${UNIT}`);

/** Fix `n` made through the tracker's verb. @param {string} dir @param {number} n @param {string} title @param {As} [as] */
const createFix = (dir, n, title, as) => ok(dir, ['task', 'create', UNIT, '1', '--file', writeState(dir, layout.cache(`fix-${n}.md`), fixFile(n, title))], as);

/**
 * Fix `n`'s change made in the conversation `as` names: the fix made,
 * started — the quick-fix's worktree laid out — and `file` written there
 * with `text` and committed through the door from there.
 * @param {string} dir @param {number} n @param {string} title @param {string} file @param {string} text @param {As} as
 */
function fixChanged(dir, n, title, file, text, as) {
  createFix(dir, n, title, as);
  ok(dir, ['task', 'start', UNIT, `1.${n}`], as);
  createFile(fixTree(dir), file, text);
  ok(fixTree(dir), ['commit', '--paths', file, '--task', UNIT, `1.${n}`, '-m', `fix(${UNIT}): ${title.toLowerCase()}`], as);
}

/**
 * Fix `n` built in the conversation `as` names: its change made
 * (`fixChanged`), the quick-fix's pull request opened, or the commit pushed
 * to it, its pair's pass and its account taken, and done.
 * @param {string} dir @param {number} n @param {string} title @param {string} file @param {string} text @param {As} as
 */
function fixBuilt(dir, n, title, file, text, as) {
  fixChanged(dir, n, title, file, text, as);
  const opened = ok(dir, ['land', 'open', UNIT, `1.${n}`], as);
  fixDone(dir, `1.${n}`, as);
  return opened;
}

/** The quick-fix's task, shown, passed by its pair, its account taken, and done. @param {string} dir @param {string} task @param {As} [as] */
function fixDone(dir, task, as) {
  accountTaken(dir, UNIT, task);
  return ok(dir, ['task', 'done', UNIT, task], as);
}

/**
 * The quick-fix's task, shown, its round's reports both passing and its
 * account written, the account taken through the engine: the files changed
 * and the lines added and removed its figures counted.
 * @param {string} dir @param {string} task @param {As} as
 */
function accountFigures(dir, task, as) {
  const [phase, n] = task.split('.').map(Number);
  const ref = { unit: UNIT, phase, n };
  for (const letter of REVIEWER_LETTERS) writeState(dir, roundReportPath(ref, 1, letter), '## Findings\n\nNone.\n\nVerdict: pass\n');
  writeState(dir, accountPath(ref), ['## What was done', 'Built.', '## Where in the code', '- The fix\'s files.', '## What the tests prove', '- Read by its pair.', '## Differs from the task', 'None.', '## Reviews', '### Round 1', 'Passed.', ''].join('\n\n'));
  ok(dir, ['task', 'account', UNIT, task], as);
  const { files, added, removed } = JSON.parse(readState(dir, figuresPath(ref)));
  return { files, added, removed };
}

/** A builder's question, as a raise puts it. */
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

/**
 * A builder's question asked at the quick-fix's place and raised, parking
 * `task`: the raise's answer.
 * @param {string} dir @param {string} task @param {As} as
 */
async function parkedOn(dir, task, as) {
  const asked = ledgerHelpers(() => dir).write('ask', PLACE, [], { ...MADE, text: 'Does --color still work?' }).id;
  return (await okSectionsAsync(dir, ['raise', PLACE, '--answers', asked, '--parks', task], { ...as, stdin: JSON.stringify(CALL) })).res;
}

/** Fix 1.1's first go at its line, which its second commit rewrites (`fixRewritten`). */
const FIRST_GO = 'const flag = \'colr\';\n';

/**
 * Fix 1.1 made in two commits through the door in the conversation `as`
 * names, the second rewriting the line the first wrote (`FIRST_GO`), then
 * opened and ended (`fixDone`).
 * @param {string} dir @param {As} as
 */
function fixRewritten(dir, as) {
  const [flag] = SET;
  fixChanged(dir, 1, flag.title, flag.file, FIRST_GO, as);
  createFile(fixTree(dir), flag.file, flag.text);
  ok(fixTree(dir), ['commit', '--paths', flag.file, '--task', UNIT, '1.1', '-m', `fix(${UNIT}): spell the flag again`], as);
  ok(dir, ['land', 'open', UNIT, '1.1'], as);
  fixDone(dir, '1.1', as);
}

/** What a task start's cut again left off, and what it warned of. @param {Record<string, any>} start */
const cutLeftOff = (start) => [start.cut_again.flatMap((/** @type {{left_off?: string[]}} */ cut) => cut.left_off ?? []), start.warnings ?? []];

/** A fix's short record, as Claude writes it: its file, absolute. @param {string} dir @param {number} n @param {{changed: string, why: string, leaves: string}} record */
const recordFile = (dir, n, { changed, why, leaves }) => writeState(dir, layout.cache(`record-${n}.md`), ['## What changed', changed, '', '## Why', why, '', '## Leaves out', leaves, ''].join('\n'));

/**
 * The quick-fix entered by a conversation gone since, the set's fixes 1.1
 * and 1.2 each built (`fixBuilt`): `ready` run on the project once the
 * quick-fix is made, as a driver's side readies it, and every call made
 * with `env` beside the conversation's.
 * @param {string} dir @param {{ready?: (dir: string) => void, env?: Record<string, string|undefined>}} [options]
 */
function twoFixesBuilt(dir, { ready = () => {}, env = {} } = {}) {
  quickFix(dir);
  ready(dir);
  asGone((as) => {
    entered(dir, as);
    SET.slice(0, 2).forEach(({ title, file, text }, at) => fixBuilt(dir, at + 1, title, file, text, as));
  }, env);
}

/**
 * What a quick-fix conformance suite reads a landing driver by: its side
 * (tests/drivers/{name}/landing.cjs); the calls' options under the side's
 * environment, in the suite's conversation; a copy at each call of the
 * quick-fix readied for the driver, its code tagged `landing-base`, built
 * once per run, entered — every copy removed after its test — or of
 * that world with fix 1.1 of `SET` built by a conversation gone since, built
 * once per run too, for the suites whose tests all begin there; fix `n`
 * of `SET` changed (`fixChanged`) and recorded; what the default branch
 * gained, each landing by its subject and the paths it changed; and fixes
 * 1.1 and 1.2 recorded and the close made, landing them.
 * @param {string} name the driver's @param {string} prefix the copies' temp-directory prefix
 */
function quickFixConformance(name, prefix) {
  /** @type {import('./landing-world.cjs').DriverSide} */
  const side = require(path.join(__dirname, '..', 'drivers', name, 'landing.cjs'));
  const config = useTempFolder(`${prefix}config-`);
  /** The quick-fix readied for the driver, its code tagged `landing-base`. @param {string} dir */
  const readied = (dir) => {
    quickFix(dir);
    git(dir, ['tag', 'landing-base']);
    side.prepare(dir);
  };
  const world = fixtureFrom(`quick-fix-${name}-`, readied, { by: [side.prepare] });
  const firstWorld = fixtureFrom(`quick-fix-first-${name}-`, (dir) => {
    readied(dir);
    asGone((gone) => {
      entered(dir, gone);
      fixBuilt(dir, 1, SET[0].title, SET[0].file, SET[0].text, gone);
    }, side.env);
  }, { by: [side.prepare] });
  /** @type {string[]} */
  let made = [];
  afterEach(() => {
    made.forEach(cleanupFixture);
    made = [];
  });
  /** @returns {As} */
  const as = () => ({ env: { ...side.env, AGENTIC_WORKFLOWS_CONFIG_DIR: config(), CLAUDE_CODE_SESSION_ID: 'sess-1', TMUX: undefined, TMUX_PANE: undefined } });
  /** @param {string} at @param {number} n */
  const record = (at, n) => ok(at, ['quick-fix', 'record', UNIT, `1.${n}`, '--file', recordFile(at, n, { changed: `${SET[n - 1].title}.`, why: 'It was spelt the American way.', leaves: 'Nothing.' })], as());
  /** A copy of the world `from` makes, the quick-fix entered by the suite's conversation. @param {(dir: string) => string} from */
  const copied = (from) => {
    const dir = from(fs.mkdtempSync(path.join(os.tmpdir(), prefix)));
    made.push(dir);
    entered(dir, as());
    return dir;
  };
  return {
    side,
    as,
    record,
    /** A copy of the world, the quick-fix entered by the suite's conversation. */
    project: () => copied(world),
    /** A copy of the world with fix 1.1 built, the quick-fix entered by the suite's conversation. */
    firstBuilt: () => copied(firstWorld),
    /** Fix `n` of the set changed in the suite's conversation. @param {string} at @param {number} n */
    changed: (at, n) => fixChanged(at, n, SET[n - 1].title, SET[n - 1].file, SET[n - 1].text, as()),
    /** Fix `n` of the set built in the suite's conversation (`fixBuilt`). @param {string} at @param {number} n */
    built: (at, n) => fixBuilt(at, n, SET[n - 1].title, SET[n - 1].file, SET[n - 1].text, as()),
    /** What the default branch gained, each landing by its subject and the paths it changed. @param {string} at */
    landed: (at) => side.landed(at).map((/** @type {any} */ { subject, paths }) => [subject, paths]),
    /** Fixes 1.1 and 1.2 recorded and the close made, landing them. @param {string} at */
    closed: (at) => {
      record(at, 1);
      record(at, 2);
      checklistClosed(at, as());
      ok(at, ['finish', 'yes', UNIT], as());
    },
  };
}

/** A copy of the quick-fix nesting repositories: the project, and its clones' checkouts. @typedef {{dir: string, ext: string, lib: string}} NestedQuickFix */

/**
 * The quick-fix in a project nesting two clones it ignores (landing-
 * world.cjs's `NESTED`), each repository's code tagged `landing-base`, no
 * landing driver yet readying it: built once per run and copied into
 * each driver's world (`quickFixNestedConformance`).
 */
const nestedQuickFix = folderFrom('quick-fix-nested-', (folder) => {
  const dir = setupFixtureAt(path.join(folder, 'project'));
  const [ext, lib] = Object.entries(NESTED).map(([name, { folder: at, into }]) => {
    const clone = initRepo(path.join(dir, at));
    git(clone, ['symbolic-ref', 'HEAD', `refs/heads/${into}`]);
    git(clone, ['config', 'init.defaultBranch', into]);
    createFile(clone, `${name}.txt`, `${name}\n`);
    commitCode(clone, `the ${name}`);
    return clone;
  });
  fs.mkdirSync(path.join(dir, '.git', 'info'), { recursive: true });
  fs.appendFileSync(path.join(dir, '.git', 'info', 'exclude'), `/${NESTED.ext.folder}/\n/${NESTED.lib.folder}/\n`);
  quickFix(dir);
  for (const repo of [dir, ext, lib]) git(repo, ['tag', 'landing-base']);
});

/**
 * What a quick-fix suite across nested repositories reads a landing driver
 * by (7.2.24): its side; the calls' options in the suite's conversation; a
 * copy at each call of the quick-fix in a project nesting two clones
 * (`nestedQuickFix`, built once per run for every driver),
 * readied for the driver once per run, entered — every copy removed
 * after its test; fix `n` opened through the
 * door from the files it writes, each by its path in the project —
 * started, committed and opened, the opening's answer; ended, done and
 * recorded; and built, both, the opening's answer; the close made, its
 * answer; what each repository's default branch gained, each landing by
 * its task and the paths it changed; and a nested repository's branch gone
 * here, as a clone that never held the quick-fix's worktree has it — the
 * worktree taken apart, the branch and its remote's copy here deleted — or,
 * as a second clone of it has it, with no commit of the branch's left in a
 * reflog either.
 * @param {string} name the driver's @param {string} prefix the copies' temp-directory prefix
 */
function quickFixNestedConformance(name, prefix) {
  /** @type {import('./landing-world.cjs').DriverSide} */
  const side = require(path.join(__dirname, '..', 'drivers', name, 'landing.cjs'));
  const config = useTempFolder(`${prefix}config-`);
  const world = folderFrom(`quick-fix-nested-${name}-`, (folder) => {
    nestedQuickFix(folder);
    const dir = path.join(folder, 'project');
    side.prepare(dir);
    for (const { folder: at, into } of Object.values(NESTED)) side.nest(path.join(dir, at), into);
  }, { by: [side.prepare, side.nest] });
  /** @type {string[]} */
  let made = [];
  afterEach(() => {
    made.forEach(cleanupFixture);
    made = [];
  });
  /** @returns {As} */
  const as = () => ({ env: { ...side.env, AGENTIC_WORKFLOWS_CONFIG_DIR: config(), CLAUDE_CODE_SESSION_ID: 'sess-1', TMUX: undefined, TMUX_PANE: undefined } });
  return {
    side,
    as,
    /** A copy of the world, the quick-fix entered by the suite's conversation. @returns {NestedQuickFix} */
    project: () => {
      const folder = world(fs.mkdtempSync(path.join(os.tmpdir(), prefix)));
      made.push(folder);
      const dir = path.join(folder, 'project');
      entered(dir, as());
      return { dir, ext: path.join(dir, NESTED.ext.folder), lib: path.join(dir, NESTED.lib.folder) };
    },
    opened,
    ended,
    /**
     * Fix `n` built from `files`, by their paths in the project, its record written: the opening's answer.
     * @param {NestedQuickFix} at @param {number} n @param {Record<string, string>} files
     */
    built: (at, n, files) => {
      const answer = opened(at, n, files);
      ended(at, n);
      return answer;
    },
    /** The close made, its answer. @param {NestedQuickFix} at */
    closed: (at) => {
      checklistClosed(at.dir, as());
      return ok(at.dir, ['finish', 'yes', UNIT], as());
    },
    /** What each repository's default branch gained, each landing by its task and the paths it changed. @param {NestedQuickFix} at */
    landed: (at) => Object.fromEntries([['.', at.dir, 'main'], ['ext', at.ext, NESTED.ext.into], ['lib', at.lib, NESTED.lib.into]]
      .map(([repo, dir, into]) => [repo, side.landed(dir, into).map(({ task, paths }) => [task, paths])])),
    gone,
    /** The nested repository `repo` as a second clone of it has it: its branch gone here (`gone`), and in every reflog. @param {NestedQuickFix} at @param {'ext'|'lib'} repo */
    secondClone: (at, repo) => {
      gone(at, repo);
      git(at[repo], ['reflog', 'expire', '--expire=now', '--all']);
    },
  };

  /**
   * Fix `n` started, committed from `files`, by their paths in the project, and opened: the opening's answer.
   * @param {NestedQuickFix} at @param {number} n @param {Record<string, string>} files
   */
  function opened(at, n, files) {
    createFix(at.dir, n, SET[n - 1].title, as());
    ok(at.dir, ['task', 'start', UNIT, `1.${n}`], as());
    for (const [file, text] of Object.entries(files)) createFile(fixTree(at.dir), file, text);
    ok(fixTree(at.dir), ['commit', '--paths', ...Object.keys(files), '--task', UNIT, `1.${n}`, '-m', `fix(${UNIT}): ${SET[n - 1].title.toLowerCase()}`], as());
    return ok(at.dir, ['land', 'open', UNIT, `1.${n}`], as());
  }

  /** Fix `n` passed by its pair, its account taken, done and its record written. @param {NestedQuickFix} at @param {number} n */
  function ended(at, n) {
    fixDone(at.dir, `1.${n}`, as());
    ok(at.dir, ['quick-fix', 'record', UNIT, `1.${n}`, '--file', recordFile(at.dir, n, { changed: `${SET[n - 1].title}.`, why: 'It was spelt the American way.', leaves: 'Nothing.' })], as());
  }

  /**
   * The nested repository `repo`'s branch gone here, as a clone that never
   * held the quick-fix's worktree has it: the worktree taken apart in every
   * repository, the branch, where it is here, and its remote's copy here
   * deleted.
   * @param {NestedQuickFix} at @param {'ext'|'lib'} repo
   */
  function gone(at, repo) {
    for (const dir of [at.ext, at.lib, at.dir]) treeGone(dir);
    const dir = at[repo];
    if (git(dir, ['branch', '--list', BRANCH]).trim() !== '') git(dir, ['branch', '-q', '-D', BRANCH]);
    git(dir, ['update-ref', '-d', `refs/remotes/origin/${BRANCH}`]);
  }
}

/** The linked worktree of the repository at `dir` with the quick-fix's branch out removed, where it has one. @param {string} dir */
function treeGone(dir) {
  const held = git(dir, ['worktree', 'list', '--porcelain']).split('\n\n').find((entry) => entry.split('\n').includes(`branch refs/heads/${BRANCH}`));
  if (held !== undefined) git(dir, ['worktree', 'remove', '--force', '--force', held.split('\n')[0].slice('worktree '.length)]);
}

/** The knowledge base's chunks of the unit's `summary.md`, each by the heading it sits under. @param {string} dir */
const summaryChunks = (dir) => store.allChunks(store.loadStore(knowledgeFiles(statePath(dir)).store))
  .filter((chunk) => chunk.source_file === layout.unit(UNIT, 'summary.md'))
  .map((chunk) => chunk.heading_path);

/**
 * Refuse a git command Claude would run in the conversation `as` names that
 * the shell guard refuses, as Claude Code asks it before the command,
 * failing the test in the guard's words.
 * @param {string} dir @param {string[]} args git's @param {As} as
 */
function askGuard(dir, args, as) {
  const command = ['git', ...args].join(' ');
  const asked = call(dir, ['shell', 'guard'], {
    env: as.env,
    stdin: JSON.stringify({ hook_event_name: 'PreToolUse', cwd: dir, session_id: as.env.CLAUDE_CODE_SESSION_ID, tool_name: 'Bash', tool_input: { command } }),
  });
  if (asked.code !== 0) throw new Error(`the shell guard refuses \`${command}\`: ${asked.stderr.trim()}`);
}

/**
 * A git command run in the project as Claude runs one in the conversation
 * `as` names: the shell guard asked first (`askGuard`), and the command run
 * once it passes, its output taken as Claude Code takes it — the command
 * failing, failing the test in git's words. Its output.
 * @param {string} dir @param {string[]} args git's, none holding a space @param {As} as
 */
function guardedGit(dir, args, as) {
  askGuard(dir, args, as);
  const ran = spawnSync('git', args, { cwd: dir, encoding: 'utf8', timeout: GIT_TIMEOUT_MS });
  if (ran.status !== 0) throw new Error(`\`${['git', ...args].join(' ')}\` failed: ${ran.stderr.trim()}`);
  return ran.stdout;
}

/**
 * Commits made by hand on the branch `into` in the repository at `repo`,
 * `main` where none is given, in the checkout that has it out, or in one of
 * its own where none does: each of `commits` its file, text and subject.
 * @param {string} repo @param {{file: string, text: string, subject: string}[]} commits @param {string} [into]
 */
function onMain(repo, commits, into = 'main') {
  const held = git(repo, ['worktree', 'list', '--porcelain']).split('\n\n').find((entry) => entry.split('\n').includes(`branch refs/heads/${into}`));
  const tree = held === undefined ? fs.mkdtempSync(path.join(os.tmpdir(), 'quick-fix-main-')) : held.split('\n')[0].slice('worktree '.length);
  if (held === undefined) git(repo, ['worktree', 'add', '-q', tree, into]);
  for (const { file, text, subject } of commits) {
    createFile(tree, file, text);
    git(tree, ['add', file]);
    git(tree, ['commit', '-q', '-m', subject]);
  }
  if (held === undefined) git(repo, ['worktree', 'remove', '--force', tree]);
}

/** A commit of the person's own in the repository at `dir`, writing `mine.txt` on the branch its checkout has out, made in their terminal. @param {string} dir @param {string} subject */
function ownCommit(dir, subject) {
  createFile(dir, 'mine.txt', 'mine\n');
  git(dir, ['add', 'mine.txt']);
  git(dir, ['commit', '-q', '-m', subject]);
}

/** Finish's checklist worked and closed in the conversation `as` names, the build's log written. @param {string} dir @param {As} as */
function checklistClosed(dir, as) {
  writeState(dir, layout.unit(UNIT, 'build', 'log.md'), '# The fixes\n');
  ok(dir, ['checklist', 'done', 'finish', UNIT, 'build-log-closed'], as);
  ok(dir, ['checklist', 'close', 'finish', UNIT], as);
}

/**
 * Fixes 1.1 to `last` recorded in the conversation `as` names — each past
 * the two `RECORDS` holds under a record of its own — and finish's
 * checklist closed.
 * @param {string} dir @param {number} last @param {As} as
 */
function fixesRecorded(dir, last, as) {
  for (let n = 1; n <= last; n += 1) {
    const record = RECORDS[n] ?? { changed: `Fix ${n}'s change.`, why: 'It was spelt the American way.', leaves: 'Nothing.' };
    ok(dir, ['quick-fix', 'record', UNIT, `1.${n}`, '--file', recordFile(dir, n, record)], as);
  }
  checklistClosed(dir, as);
}

/** The close's yes, as finish's menu words it in the conversation `as` names, its lines joined. @param {string} dir @param {As} as */
const closeYes = (dir, as) => /\*\*`y\/yes`\*\* {4}→ ([^*]*?)\s*\*\*/.exec(sectionOf(output(dir, ['render', 'finish', UNIT], as), 'MENU: finish'))?.[1].replace(/\s+/g, ' ');

/**
 * `build` run as a conversation gone since: its options, its records in a
 * config folder of its own, removed once it ends.
 * @param {(as: As) => void} build @param {Record<string, string|undefined>} [env] beside the conversation's
 */
function asGone(build, env = {}) {
  const gone = fs.mkdtempSync(path.join(os.tmpdir(), 'quick-fix-gone-'));
  try {
    build({ env: { ...env, AGENTIC_WORKFLOWS_CONFIG_DIR: gone, CLAUDE_CODE_SESSION_ID: 'gone', TMUX: undefined, TMUX_PANE: undefined } });
  } finally {
    fs.rmSync(gone, { recursive: true, force: true });
  }
}

/** The quick-fix entered by the conversation `as` names, its fixes begun, and its presence there cleared. @param {string} dir @param {As} as */
function entered(dir, as) {
  okSections(dir, ['enter', 'implementation', UNIT], as);
  ok(dir, ['presence', 'clear', UNIT, 'implementation', UNIT], as);
}

module.exports = {
  UNIT, PLACE, DESCRIPTION, NOTE, FLAG, HELP, BRANCH, RECORDS, SET, CALL, FIRST_GO, fixTree, fixFile, parkedOn, quickFix, createFix, fixChanged, fixBuilt, fixDone, fixRewritten, cutLeftOff, accountFigures, recordFile, twoFixesBuilt, quickFixConformance, quickFixNestedConformance, summaryChunks,
  guardedGit, ownCommit, onMain, checklistClosed, fixesRecorded, closeYes, asGone, entered, treeGone,
};

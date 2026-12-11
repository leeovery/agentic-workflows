'use strict';

//
// Migration 082: The move off Ledger's names — a project from 0.9.x onto today's
//
// Through 0.9.x the product shipped as Ledger, and its names were Ledger's:
// the state in `.ledger/`, a locked linked worktree in the main checkout on
// `ledger-state`; the engine at `.claude/skills/ledger-engine/`; this Mac's
// config in `LEDGER_CONFIG_DIR`, else `~/.config/ledger/`; and in the git
// directories, files and refs named `ledger…`. This moves a project on those
// names onto today's. It reads those names for itself: the runtime's
// reading of them is the migrate skill's `old-layout.cjs`, and neither loads
// the other. The runner runs it ahead of every other migration while the
// project owes it, before the record is read, for the record moves with the
// state (migrate.cjs). It runs in the project's folder in the main checkout.
//
// Ledger's state is there to move where the main checkout holds a local
// `ledger-state` and no local `agentic-workflows-state`; where it holds
// neither, and a remote as last fetched holds `ledger-state` and none holds
// `agentic-workflows-state` — a clone of a project no clone has moved yet,
// carried from that remote's, `origin`'s where it holds one; and where
// `.ledger/` holds a worktree on a `ledger-state` with no commit here, which
// it refuses, whatever a remote holds. Anywhere else there is nothing to
// move, and the run changes nothing.
//
// It refuses first, changing nothing, while work under those names is in
// flight, which it cannot carry: the build and the landing read the commit
// trailers in git's history, which keep Ledger's names. The refusal throws
// an error carrying `refused`, `{units, stopped, refs, layouts}`, each a
// list, which the runner prints: each unit whose build, review or fixes are
// under way, read from its manifest in the state's folder, or on the branch
// where no worktree holds it; what is stopped part-way — `reshape`, the
// reshape under Ledger's names, its `ledger-state` with no commit;
// `merge`, a merge of the state stopped, its files in a git directory of
// the project's repository; and `remedy`, a merge into a unit's own branch
// held for its conflicts; each ref under `refs/ledger/`, a nested
// repository's named after its folder; and each layout at
// `.claude/worktrees/ledger-*` in the main checkout.
//
// Otherwise it moves, in this order, each step finding where a run cut
// short left it and finishing it, the branch renamed last, so a project
// stays owing the move until every step is done:
//   - The state. The worktree is put at `.agentic-workflows/`: `.ledger/`
//     relinked where the project folder moved since its link was written,
//     unlocked and moved there whole, what git ignores in it with it — the
//     knowledge store, the cache, the migrations record; a branch no
//     worktree holds checked out there, a registration a removed folder left
//     cleared first; and a branch held on a remote alone made here from it.
//     It is locked again with today's reason.
//   - The project manifest in the state: its `github_rule` gone, so boot
//     offers to protect the new branch; the environment step `From before
//     Ledger` named as the reshape names it now (reshape/old-system.cjs);
//     and in the environment's recorded commands, its prepare steps and its
//     verify setup, each `$LEDGER_` variable named `$AGENTIC_WORKFLOWS_`.
//   - The project's own files, for the migration's commit to take, never
//     staged: `.gitignore` loses the line ignoring `.ledger/`, and goes
//     where it held nothing else — boot keeps the new line itself; in
//     `.claude/settings.json`, each hook naming the engine at
//     `.claude/skills/ledger-engine/` names it at `workflows-engine`, and
//     each permission rule naming `.ledger/` or `ledger-engine` names
//     `.agentic-workflows/` or `workflows-engine`, every other key as it
//     was. A settings file that does not parse is left as it was, the
//     verification addendum saying so.
//   - The git directories, of the project's repository and each nested in
//     it: each exclude file loses `/.ledger/` and
//     `/.claude/worktrees/ledger-*/`, boot writing today's; each worktree's
//     `ledger-prepared` and `ledger-preparing` are named `workflows-…`, so
//     its setup steps are not run again; and the transient files go —
//     `ledger-commit.index`, `ledger-trace-read`, each `ledger-aside-*.index`,
//     and `ledger-boot.lock` and `ledger-commit.lock` where the process they
//     name is gone.
//   - This Mac's config, from `LEDGER_CONFIG_DIR`, else `~/.config/ledger/`,
//     to `AGENTIC_WORKFLOWS_CONFIG_DIR`, else `~/.config/agentic-workflows/`:
//     each entry the new folder lacks moved there — a file, `state/`, each
//     conversation's folder — and each it has left where it is; the old
//     folder goes once nothing is left in it. In every conversation's folder
//     there, each trust event kept waiting on this project's ledger names
//     its new root, and a record of the person carrying Ledger's version
//     line carries today's. `~/.config/workflows/`, which a project from
//     before the reshape reads, is never touched.
//   - The branch: its upstream, which named the remote's `ledger-state`,
//     dropped, and `ledger-state` renamed `agentic-workflows-state`. The
//     next boot pushes it, as it pushes any branch the remote lacks.
//
// Nothing is committed: the migration's review commits the state and the
// project's own files on the person's yes. Its notice says what is left for
// the person: the remote's `ledger-state`, and the GitHub rule protecting it
// where the manifest recorded one, to remove once every clone has moved;
// and, where `LEDGER_CONFIG_DIR` is set, which this version no longer
// reads, where the config went, and `AGENTIC_WORKFLOWS_CONFIG_DIR` to set
// to keep it elsewhere.
//
// Every git call runs with hooks off and the caller's repository
// environment cleared, so it names its repository by its folder alone
// (reshape/shared.cjs).
//

const fs = require('fs');
const os = require('os');
const path = require('path');
const { git, mainCheckout, projectInMain } = require('./reshape/shared.cjs');
const { STEP_NAME } = require('./reshape/old-system.cjs');

const OLD_DIR = '.ledger';
const NEW_DIR = '.agentic-workflows';
const OLD_BRANCH = 'ledger-state';
const NEW_BRANCH = 'agentic-workflows-state';
const OLD_REF = `refs/heads/${OLD_BRANCH}`;
const NEW_REF = `refs/heads/${NEW_BRANCH}`;
const LOCK_REASON = 'Agentic Workflows state, do not remove';
const PREFERRED_REMOTE = 'origin';

const OLD_STEP = 'From before Ledger';
const OLD_VARIABLE = /(\$\{?)LEDGER_/g;
const NEW_VARIABLE = '$1AGENTIC_WORKFLOWS_';
const ENVIRONMENT_COMMANDS = ['prepare', 'verify'];

const GITIGNORE = '.gitignore';
const SETTINGS = '.claude/settings.json';
const OLD_ENGINE = '.claude/skills/ledger-engine/';
const NEW_ENGINE = '.claude/skills/workflows-engine/';
const PERMISSION_LISTS = ['allow', 'deny', 'ask'];
const RULE_NAMES = [[/(?<![\w.-])\.ledger\//g, `${NEW_DIR}/`], [/(?<![\w-])ledger-engine\b/g, 'workflows-engine']];

const EXCLUDED = ['/.ledger/', '/.claude/worktrees/ledger-*/'];
const LAYOUTS = '.claude/worktrees';
const LAYOUT = 'ledger-';
const OLD_REFS = 'refs/ledger/';
const MARKERS = [['ledger-prepared', 'workflows-prepared'], ['ledger-preparing', 'workflows-preparing']];
const TRANSIENT = /^(?:ledger-commit\.index|ledger-trace-read|ledger-aside-.+\.index)$/;
const LOCKS = ['ledger-boot.lock', 'ledger-commit.lock'];
const STATE_MERGE = /^ledger-merge(?:-[a-z]+)?\.json$/;
const REMEDY_MERGE = 'ledger-merging.json';

const OLD_CONFIG = { variable: 'LEDGER_CONFIG_DIR', home: ['.config', 'ledger'] };
const NEW_CONFIG = { variable: 'AGENTIC_WORKFLOWS_CONFIG_DIR', home: ['.config', 'agentic-workflows'] };
const CONVERSATIONS = 'conversations';
const WAITING = 'trust-pending.jsonl';
const PERSON = 'person.md';
const OLD_VERSION_LINE = /^<!-- Ledger: the record of you, version (\d+) -->$/m;

/**
 * Where Ledger's state stands: the folder holding its worktree, `.ledger/`
 * or — a move cut short — `.agentic-workflows/`, with its registration in
 * the repository's git directory, or null where no folder holds it; the
 * remote's ref the branch is carried from where only a remote holds it;
 * and whether the branch has a commit.
 * @typedef {{held: {folder: string, admin: string}|null, carried: string|null, born: boolean}} LedgerState
 */

/** What is in flight under Ledger's names, which the move refuses over. @typedef {{units: string[], stopped: string[], refs: string[], layouts: string[]}} InFlight */

/** A repository of the project: its folder from the project's, `''` for its own, its top, and its git directory. @typedef {{dir: string, top: string, common: string}} Repo */

/** @param {unknown} v @returns {v is Record<string, any>} */
function isObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/** What a git call printed; a git that fails throws, naming it. @param {string} cwd @param {string[]} args */
function mustGit(cwd, args) {
  const res = git(cwd, args);
  if (!res.ok) throw new Error(`git ${args.join(' ')} failed in ${cwd}: ${res.stderr.trim()}`);
  return res.stdout;
}

/** The repository's git directory, absolute, symbolic links resolved. @param {string} top */
function commonDir(top) {
  return fs.realpathSync(path.resolve(top, mustGit(top, ['rev-parse', '--git-common-dir']).trim()));
}

/** A file's text, or null where it cannot be read. @param {string} file */
function textOf(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
}

/** `file` written whole: beside it, then renamed in, its mode kept. @param {string} file @param {string} content */
function writeWhole(file, content) {
  const staged = `${file}.${process.pid}.tmp`;
  const mode = fs.existsSync(file) ? fs.statSync(file).mode & 0o777 : undefined;
  fs.writeFileSync(staged, content, mode === undefined ? {} : { mode });
  fs.renameSync(staged, file);
}

/** The names a folder holds; none where it cannot be read. @param {string} dir */
function namesIn(dir) {
  try {
    return fs.readdirSync(dir).sort();
  } catch {
    return [];
  }
}

/** @param {unknown} data */
function jsonText(data) {
  return JSON.stringify(data, null, 2) + '\n';
}

// ---------------------------------------------------------------------------
// Where Ledger's state stands
// ---------------------------------------------------------------------------

/** The refs of `patterns` the repository holds. @param {string} main @param {string[]} patterns */
function refsIn(main, patterns) {
  return mustGit(main, ['for-each-ref', '--format=%(refname)', ...patterns]).split('\n').filter(Boolean);
}

/** The remotes whose `branch`, as last fetched, `refs` holds. @param {string[]} refs @param {string} branch */
function remotesHolding(refs, branch) {
  return refs.flatMap((ref) => {
    const held = /^refs\/remotes\/([^/]+)\/(.+)$/.exec(ref);
    return held !== null && held[2] === branch ? [held[1]] : [];
  });
}

/** The registration `folder`'s link names in the repository at `main`, where it keeps one by that name. @param {string} main @param {string} folder */
function registrationOf(main, folder) {
  const named = /^gitdir: (.+)$/m.exec(textOf(path.join(folder, '.git')) ?? '')?.[1];
  if (named === undefined) return null;
  const admin = path.join(main, '.git', 'worktrees', path.basename(named.trim()));
  return fs.existsSync(admin) ? admin : null;
}

/** The folder of the main checkout's holding the worktree on `ledger-state`, read from git's own files, so a link broken since reads too. @param {string} main */
function heldFolder(main) {
  for (const name of [OLD_DIR, NEW_DIR]) {
    const folder = path.join(main, name);
    const admin = registrationOf(main, folder);
    if (admin !== null && (textOf(path.join(admin, 'HEAD')) ?? '').trim() === `ref: ${OLD_REF}`) return { folder, admin };
  }
  return null;
}

/**
 * Where Ledger's state stands in the repository whose main checkout is
 * `main`, or null where nothing of it is there to move (the header's).
 * @param {string} main @returns {LedgerState|null}
 */
function ledgerState(main) {
  const refs = refsIn(main, [OLD_REF, NEW_REF, `refs/remotes/*/${OLD_BRANCH}`, `refs/remotes/*/${NEW_BRANCH}`]);
  if (refs.includes(NEW_REF)) return null;
  const held = heldFolder(main);
  if (refs.includes(OLD_REF)) return { held, carried: null, born: true };
  if (held !== null) return { held, carried: null, born: false };
  const remotes = remotesHolding(refs, OLD_BRANCH);
  if (remotes.length === 0 || remotesHolding(refs, NEW_BRANCH).length > 0) return null;
  return { held: null, carried: `refs/remotes/${remotes.includes(PREFERRED_REMOTE) ? PREFERRED_REMOTE : remotes[0]}/${OLD_BRANCH}`, born: true };
}

// ---------------------------------------------------------------------------
// What is in flight
// ---------------------------------------------------------------------------

/**
 * The project's repositories: its own, from the project's folder in the
 * main checkout, then each nested in it at any depth — a clone untracked,
 * staged as a gitlink, or in an ignored folder — each the top of its own
 * checkout.
 * @param {string} top @param {string} [dir] @returns {Repo[]}
 */
function repositoriesOf(top, dir = '') {
  const common = commonDir(top);
  const listed = (/** @type {string[]} */ args) => mustGit(top, args).split('\0').filter(Boolean);
  const gitlinks = listed(['ls-files', '--stage', '-z']).filter((entry) => entry.startsWith('160000 ')).map((entry) => entry.slice(entry.indexOf('\t') + 1));
  const folders = [
    ...listed(['ls-files', '--others', '--exclude-standard', '-z']).filter((rel) => rel.endsWith('/')).map((rel) => rel.slice(0, -1)),
    ...gitlinks,
    ...listed(['ls-files', '--others', '--ignored', '--exclude-standard', '--directory', '-z']).filter((rel) => rel.endsWith('/')).map((rel) => rel.slice(0, -1)),
  ];
  const nested = [...new Set(folders)].filter((rel) => fs.existsSync(path.join(top, rel, '.git')) && git(path.join(top, rel), ['rev-parse', '--git-common-dir']).ok)
    .filter((rel) => commonDir(path.join(top, rel)) !== common);
  return [{ dir, top, common }, ...nested.flatMap((rel) => repositoriesOf(path.join(top, rel), dir === '' ? rel : `${dir}/${rel}`))];
}

/** A repository's git directories: its own, and each of its worktrees'. @param {Repo} repo */
function gitDirsOf({ common }) {
  return [common, ...namesIn(path.join(common, 'worktrees')).map((name) => path.join(common, 'worktrees', name))];
}

/**
 * The unit manifests of Ledger's state: from the folder holding it, or from
 * its branch where none does.
 * @param {string} main @param {LedgerState} ledger @returns {Record<string, any>[]}
 */
function unitManifests(main, ledger) {
  const parsed = (/** @type {string|null} */ text) => {
    try {
      return text === null ? null : JSON.parse(text);
    } catch {
      return null;
    }
  };
  if (ledger.held !== null) {
    const { folder } = ledger.held;
    return namesIn(folder).filter((name) => !name.startsWith('.')).map((name) => parsed(textOf(path.join(folder, name, 'manifest.json')))).filter(isObject);
  }
  if (!ledger.born) return [];
  const ref = ledger.carried ?? OLD_REF;
  return mustGit(main, ['ls-tree', '--name-only', ref]).split('\n').filter((name) => name !== '' && !name.startsWith('.'))
    .map((name) => {
      const shown = git(main, ['show', `${ref}:${name}/manifest.json`]);
      return parsed(shown.ok ? shown.stdout : null);
    })
    .filter(isObject);
}

/** Whether a unit's build, review or fixes are under way. @param {Record<string, any>} manifest */
function underWay(manifest) {
  return manifest.status === 'in-progress' && (isObject(manifest.build) || (manifest.work_type === 'quick-fix' && isObject(manifest.fixes)));
}

/**
 * What is in flight under Ledger's names, or null where nothing is.
 * @param {string} main @param {LedgerState} ledger @param {Repo[]} repos @returns {InFlight|null}
 */
function inFlight(main, ledger, repos) {
  const units = unitManifests(main, ledger).filter(underWay).map((manifest) => String(manifest.name)).sort();
  const gitNames = repos.flatMap(gitDirsOf).flatMap(namesIn);
  const stopped = [
    ...(ledger.born ? [] : ['reshape']),
    ...(gitNames.some((name) => STATE_MERGE.test(name)) ? ['merge'] : []),
    ...(gitNames.includes(REMEDY_MERGE) ? ['remedy'] : []),
  ];
  const refs = repos.flatMap(({ dir, top }) => mustGit(top, ['for-each-ref', '--format=%(refname)', OLD_REFS]).split('\n').filter(Boolean)
    .map((ref) => (dir === '' ? ref : `${dir}: ${ref}`)));
  const layouts = namesIn(path.join(main, LAYOUTS)).filter((name) => name.startsWith(LAYOUT)).map((name) => `${LAYOUTS}/${name}`);
  return [units, stopped, refs, layouts].some((found) => found.length > 0) ? { units, stopped, refs, layouts } : null;
}

/** @param {InFlight} found */
function refusal(found) {
  const named = [...found.units, ...found.stopped, ...found.refs, ...found.layouts].join(', ');
  return Object.assign(new Error(`the move off Ledger's names refused: work under them is in flight: ${named}`), { refused: found });
}

// ---------------------------------------------------------------------------
// The state
// ---------------------------------------------------------------------------

/**
 * Relink the worktree in `folder` to its registration `admin`, where the
 * project folder moved since its link was written: both links, inside this
 * repository, written where they name another place.
 * @param {{folder: string, admin: string}} held
 */
function relink({ folder, admin }) {
  const dotgit = path.join(folder, '.git');
  if ((textOf(dotgit) ?? '').trim() !== `gitdir: ${admin}`) writeWhole(dotgit, `gitdir: ${admin}\n`);
  if ((textOf(path.join(admin, 'gitdir')) ?? '').trim() !== dotgit) writeWhole(path.join(admin, 'gitdir'), `${dotgit}\n`);
}

/** Clear each registration of the branch a removed folder left. @param {string} main */
function clearRemoved(main) {
  for (const name of namesIn(path.join(main, '.git', 'worktrees'))) {
    const admin = path.join(main, '.git', 'worktrees', name);
    const dotgit = (textOf(path.join(admin, 'gitdir')) ?? '').trim();
    if ((textOf(path.join(admin, 'HEAD')) ?? '').trim() === `ref: ${OLD_REF}` && dotgit !== '' && !fs.existsSync(dotgit)) {
      mustGit(main, ['worktree', 'remove', '--force', '--force', path.dirname(dotgit)]);
    }
  }
}

/**
 * The worktree on `ledger-state` put at `.agentic-workflows/`, locked with
 * today's reason (the header's).
 * @param {string} main @param {LedgerState} ledger @returns {string} the state's root
 */
function placeState(main, { held, carried }) {
  const root = path.join(main, NEW_DIR);
  if (carried !== null) mustGit(main, ['update-ref', OLD_REF, mustGit(main, ['rev-parse', '--verify', `${carried}^{commit}`]).trim(), '']);
  if (held !== null) relink(held);
  if (held === null || held.folder !== root) {
    if (fs.existsSync(root)) throw new Error(`${root} is there already, so the state on ${OLD_BRANCH} was not moved onto it — move it aside, keeping what it holds, and start again`);
    if (held === null) {
      clearRemoved(main);
      mustGit(main, ['worktree', 'add', '--quiet', root, OLD_BRANCH]);
    } else {
      git(main, ['worktree', 'unlock', held.folder]);
      mustGit(main, ['worktree', 'move', held.folder, root]);
    }
  }
  git(main, ['worktree', 'unlock', root]);
  mustGit(main, ['worktree', 'lock', '--reason', LOCK_REASON, root]);
  return root;
}

/** Each string `value` holds, its `$LEDGER_` variables named `$AGENTIC_WORKFLOWS_`. @param {unknown} value @returns {unknown} */
function renamedVariables(value) {
  if (typeof value === 'string') return value.replace(OLD_VARIABLE, NEW_VARIABLE);
  if (Array.isArray(value)) return value.map(renamedVariables);
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, held]) => [key, renamedVariables(held)]));
  return value;
}

/**
 * Whether the project manifest on `ledger-state` records the GitHub rule
 * set — the branch's, so a move cut short past the manifest's edit reads it
 * still.
 * @param {string} main
 */
function ruleWasSet(main) {
  const shown = git(main, ['show', `${OLD_REF}:manifest.json`]);
  try {
    const manifest = JSON.parse(shown.stdout);
    return shown.ok && isObject(manifest) && isObject(manifest.github_rule) && manifest.github_rule.status === 'set';
  } catch {
    return false;
  }
}

/**
 * The project manifest taken to today's names (the header's); whether it
 * changed.
 * @param {string} root
 */
function renameInManifest(root) {
  const file = path.join(root, 'manifest.json');
  const text = textOf(file);
  if (text === null) return false;
  const manifest = JSON.parse(text);
  if (!isObject(manifest)) return false;
  delete manifest.github_rule;
  if (isObject(manifest.environment)) {
    const environment = manifest.environment;
    for (const part of ENVIRONMENT_COMMANDS.filter((name) => name in environment)) environment[part] = renamedVariables(environment[part]);
    if (Array.isArray(environment.prepare)) {
      environment.prepare = environment.prepare.map((step) => (isObject(step) && step.name === OLD_STEP ? { ...step, name: STEP_NAME } : step));
    }
  }
  const next = jsonText(manifest);
  if (next === text) return false;
  writeWhole(file, next);
  return true;
}

// ---------------------------------------------------------------------------
// The project's own files
// ---------------------------------------------------------------------------

/** Whether an ignore line ignores `.ledger/` whole. @param {string} line */
function ignoresOldState(line) {
  const pattern = line.trim();
  return !pattern.startsWith('!') && [OLD_DIR, `${OLD_DIR}/`].includes(pattern.replace(/^\//, ''));
}

/** The project's `.gitignore` without its line ignoring `.ledger/`, gone where it held nothing else; whether it changed. @param {string} project */
function dropIgnoreLine(project) {
  const file = path.join(project, GITIGNORE);
  const text = textOf(file);
  if (text === null) return false;
  const lines = text.split('\n');
  const kept = lines.filter((line) => !ignoresOldState(line));
  if (kept.length === lines.length) return false;
  if (kept.every((line) => line.trim() === '')) fs.unlinkSync(file);
  else writeWhole(file, kept.join('\n'));
  return true;
}

/** Each hook a settings document holds. @param {Record<string, any>} settings @returns {Record<string, any>[]} */
function hooksIn(settings) {
  return Object.values(isObject(settings.hooks) ? settings.hooks : {})
    .flatMap((groups) => (Array.isArray(groups) ? groups : []))
    .flatMap((group) => (isObject(group) && Array.isArray(group.hooks) ? group.hooks : []))
    .filter(isObject);
}

/** A permission rule with today's names. @param {string} rule */
const renamedRule = (rule) => RULE_NAMES.reduce((named, [old, now]) => named.replace(old, now), rule);

/**
 * The project's settings taken to today's names (the header's): whether
 * they changed, or, where the file does not parse, the sentence saying it
 * was left as it was.
 * @param {string} project @returns {boolean|string}
 */
function renameInSettings(project) {
  const file = path.join(project, SETTINGS);
  const text = textOf(file);
  if (text === null) return false;
  let settings;
  try {
    settings = JSON.parse(text);
  } catch {
    return `${file} does not parse, so it was left naming the engine at ${OLD_ENGINE} and the state at ${OLD_DIR}/: once it parses, name ${NEW_ENGINE} in each hook, and ${NEW_DIR}/ and workflows-engine in each permission rule.`;
  }
  if (!isObject(settings)) return false;
  const before = JSON.stringify(settings);
  for (const hook of hooksIn(settings).filter((held) => typeof held.command === 'string')) hook.command = hook.command.split(OLD_ENGINE).join(NEW_ENGINE);
  const permissions = isObject(settings.permissions) ? settings.permissions : {};
  for (const list of PERMISSION_LISTS.filter((name) => Array.isArray(permissions[name]))) {
    permissions[list] = permissions[list].map((/** @type {unknown} */ rule) => (typeof rule === 'string' ? renamedRule(rule) : rule));
  }
  if (JSON.stringify(settings) === before) return false;
  writeWhole(file, jsonText(settings));
  return true;
}

// ---------------------------------------------------------------------------
// The git directories
// ---------------------------------------------------------------------------

/** A lock's holder, as its file records it, still runs. @param {string} file */
function lockHeld(file) {
  let owner;
  try {
    owner = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return false;
  }
  if (!isObject(owner) || !Number.isInteger(owner.pid) || owner.pid <= 0) return false;
  try {
    process.kill(owner.pid, 0);
    return true;
  } catch (err) {
    return isObject(err) && err.code === 'EPERM';
  }
}

/** The exclude file of the git directory `common` without Ledger's lines; whether it changed. @param {string} common */
function dropExcludeLines(common) {
  const file = path.join(common, 'info', 'exclude');
  const text = textOf(file);
  if (text === null) return false;
  const lines = text.split('\n');
  const kept = lines.filter((line) => !EXCLUDED.includes(line.trim()));
  if (kept.length === lines.length) return false;
  writeWhole(file, kept.join('\n'));
  return true;
}

/** The leftovers in one git directory: markers named today's, transient files gone; whether any was. @param {string} dir */
function clearGitDir(dir) {
  let changed = false;
  for (const [old, now] of MARKERS) {
    const from = path.join(dir, old);
    if (!fs.existsSync(from)) continue;
    if (fs.existsSync(path.join(dir, now))) fs.rmSync(from, { recursive: true, force: true });
    else fs.renameSync(from, path.join(dir, now));
    changed = true;
  }
  for (const name of namesIn(dir)) {
    const stale = TRANSIENT.test(name) || (LOCKS.includes(name) && !lockHeld(path.join(dir, name)));
    if (!stale) continue;
    fs.rmSync(path.join(dir, name), { recursive: true, force: true });
    changed = true;
  }
  return changed;
}

// ---------------------------------------------------------------------------
// This Mac's config
// ---------------------------------------------------------------------------

/** A config folder, as its variable names it, else its place in the home folder. @param {{variable: string, home: string[]}} config */
function configFolder({ variable, home }) {
  return path.resolve(process.env[variable] || path.join(os.homedir(), ...home));
}

/** `from` moved to `to`, its folder made; copied, then removed, across disks. @param {string} from @param {string} to */
function moveEntry(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  try {
    fs.renameSync(from, to);
  } catch (err) {
    if (!(isObject(err) && err.code === 'EXDEV')) throw err;
    fs.cpSync(from, to, { recursive: true, preserveTimestamps: true });
    fs.rmSync(from, { recursive: true, force: true });
  }
}

/** Each entry of `from` the folder `to` lacks moved there, `conversations/` folder by folder; the folder removed once empty; whether any moved. @param {string} from @param {string} to */
function moveEntries(from, to) {
  let moved = false;
  for (const name of namesIn(from)) {
    const at = path.join(from, name);
    if (name === CONVERSATIONS && fs.statSync(at).isDirectory()) {
      moved = moveEntries(at, path.join(to, name)) || moved;
    } else if (!fs.existsSync(path.join(to, name))) {
      moveEntry(at, path.join(to, name));
      moved = true;
    }
  }
  if (namesIn(from).length === 0) fs.rmdirSync(from);
  return moved;
}

/** Each trust event waiting in `file` on the ledger at `old` waiting on the one at `now`; whether any was. @param {string} file @param {string} old @param {string} now */
function repointWaiting(file, old, now) {
  const text = textOf(file);
  if (text === null) return false;
  let changed = false;
  const lines = text.split('\n').map((line) => {
    let kept;
    try {
      kept = JSON.parse(line);
    } catch {
      return line;
    }
    if (!isObject(kept) || !isObject(kept.awaits) || kept.awaits.ledger !== old) return line;
    changed = true;
    return JSON.stringify({ ...kept, awaits: { ...kept.awaits, ledger: now } });
  });
  if (changed) writeWhole(file, lines.join('\n'));
  return changed;
}

/** The record of the person at `file` with today's version line where it carries Ledger's; whether it did. @param {string} file */
function renameVersionLine(file) {
  const text = textOf(file);
  if (text === null || !OLD_VERSION_LINE.test(text)) return false;
  writeWhole(file, text.replace(OLD_VERSION_LINE, (_, version) => `<!-- Agentic Workflows: the record of you, version ${version} -->`));
  return true;
}

/**
 * This Mac's config moved to today's folder (the header's): what changed —
 * entries moved, trust events repointed, the person's record's version line.
 * @param {string} main @returns {boolean[]}
 */
function moveConfig(main) {
  const from = configFolder(OLD_CONFIG);
  const to = configFolder(NEW_CONFIG);
  const moved = from !== to && fs.existsSync(from) && moveEntries(from, to);
  const conversations = path.join(to, CONVERSATIONS);
  const repointed = namesIn(conversations).map((id) => repointWaiting(path.join(conversations, id, WAITING), path.join(main, OLD_DIR), path.join(main, NEW_DIR)));
  return [moved, repointed.some(Boolean), renameVersionLine(path.join(to, PERSON))];
}

// ---------------------------------------------------------------------------
// The move
// ---------------------------------------------------------------------------

/** The branch's upstream dropped, and the branch renamed. @param {string} main */
function renameBranch(main) {
  for (const key of ['remote', 'merge']) git(main, ['config', '--unset-all', `branch.${OLD_BRANCH}.${key}`]);
  mustGit(main, ['branch', '-m', OLD_BRANCH, NEW_BRANCH]);
}

/**
 * What is left for the person once the move is made, or null where nothing is.
 * @param {string} main @param {boolean} ruleSet @returns {string|null}
 */
function noticeOf(main, ruleSet) {
  const remotes = remotesHolding(refsIn(main, [`refs/remotes/*/${OLD_BRANCH}`]), OLD_BRANCH);
  const told = [];
  if (remotes.length > 0) {
    const where = remotes.join(' and ');
    told.push(ruleSet
      ? `${where} still ${remotes.length === 1 ? 'holds' : 'hold'} ${OLD_BRANCH}, the state's branch under its old name, and the GitHub rule protecting it: remove both once every clone of this project has moved across.`
      : `${where} still ${remotes.length === 1 ? 'holds' : 'hold'} ${OLD_BRANCH}, the state's branch under its old name: remove it once every clone of this project has moved across.`);
  }
  if (process.env[OLD_CONFIG.variable]) {
    told.push(`${OLD_CONFIG.variable} is set, which this version no longer reads: this Mac's config was moved to ${configFolder(NEW_CONFIG)}; to keep it elsewhere, move it there and set ${NEW_CONFIG.variable} to that folder.`);
  }
  return told.length === 0 ? null : told.join(' ');
}

/**
 * The move of the project at `projectDir` off Ledger's names (the header's).
 * @param {string} projectDir @param {() => void} reportUpdate @param {() => void} reportSkip
 * @returns {{notice?: string, verify?: string}|undefined}
 */
function move(projectDir, reportUpdate, reportSkip) {
  const here = path.resolve(projectDir);
  const main = mainCheckout(here);
  const ledger = main === null ? null : ledgerState(main);
  if (main === null || ledger === null) {
    reportSkip();
    return undefined;
  }
  const project = projectInMain(here, main);
  const repos = repositoriesOf(project);
  const found = inFlight(main, ledger, repos);
  if (found !== null) throw refusal(found);
  const root = placeState(main, ledger);
  const settings = renameInSettings(project);
  const updated = [
    renameInManifest(root),
    dropIgnoreLine(project),
    settings === true,
    ...repos.map(({ common }) => dropExcludeLines(common)),
    ...repos.flatMap(gitDirsOf).map(clearGitDir),
    ...moveConfig(main),
  ];
  const notice = noticeOf(main, ruleWasSet(main));
  renameBranch(main);
  for (const update of [true, ...updated]) if (update) reportUpdate();
  return { ...(notice === null ? {} : { notice }), ...(typeof settings === 'string' ? { verify: settings } : {}) };
}

module.exports = {
  id: '082',
  description: 'move a project off the names 0.9.x shipped under: its state from .ledger/ to .agentic-workflows/ on agentic-workflows-state, and this Mac\'s config to ~/.config/agentic-workflows/',
  /** @param {{projectDir: string, reportUpdate: () => void, reportSkip: () => void}} ctx */
  run({ projectDir, reportUpdate, reportSkip }) {
    return move(projectDir, reportUpdate, reportSkip);
  },
};

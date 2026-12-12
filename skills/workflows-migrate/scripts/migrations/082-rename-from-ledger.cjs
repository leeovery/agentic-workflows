'use strict';

//
// Migration 082: The move off Ledger's names — a project from 0.9.x onto today's
//
// Through 0.9.x the product shipped as Ledger, and its names were Ledger's:
// the state in `.ledger/`, a locked linked worktree in the main checkout on
// `ledger-state`; the engine at `.claude/skills/ledger-engine/`; this Mac's
// config in `LEDGER_CONFIG_DIR`, else `~/.config/ledger/`; and in git, files,
// refs, worktrees and commit trailers named `ledger…`. This moves a project
// on those names onto today's. It reads those names for itself, in its
// parts (rename/): the runtime's reading of them is the migrate skill's
// `old-layout.cjs`, and neither loads the other. The runner runs it ahead of
// every other migration while the project owes it, before the record is
// read, for the record moves with the state (migrate.cjs). It runs in the
// project's folder in the main checkout, wherever boot was called from.
//
// Where nothing of Ledger's is there to move (rename/state.cjs), the run
// changes nothing — but where the move was made and is not yet reviewed, a
// run cut short past the branch's rename, it reports an update, so the
// review it is owed comes: the code side's journal below still there, which
// only the review's commit takes away, or the branch checked out naming the
// old state or engine where the files on disk do not
// (rename/code-files.cjs).
//
// What stands in the way of the move stops it with a plain error, before
// anything is written: a folder at `.agentic-workflows/` that is not
// Ledger's worktree, or `ledger-state` checked out somewhere else. Then the
// branch is held against the remote's, and the move refuses, changing
// nothing, where it cannot carry what is in flight (rename/in-flight.cjs):
// a unit in progress with a task committed under the old names, the
// reshape part-way under them, or a branch that has moved on here and on
// the remote both. The refusal throws an error carrying `refused`,
// `{units, stopped}`, which the runner prints.
//
// Otherwise it moves, holding the old state's lock where its folder is
// still there, each step finding where a run cut short left it and
// finishing it, the branch renamed last, so the project owes the move
// until every step is done:
//   - The state: the worktree put at `.agentic-workflows/`, whole, what git
//     ignores in it with it, locked with today's reason, and moved on to the
//     remote's tip where this clone's is behind (rename/state.cjs).
//   - The project manifest and the project's own files, for the migration's
//     commit to take, never staged, `.claude/settings.local.json` aside,
//     which is the person's own (rename/code-files.cjs).
//   - The work in flight, carried by renaming: refs, layouts, what a remedy
//     keeps in the git directory, and the git directories' leftovers
//     (rename/carried.cjs).
//   - This Mac's config, copied, the old folder kept (rename/config.cjs).
//   - The code side's place, journaled for the engine's commit door:
//     `.agentic-workflows/.cache/migrate/code-in-main.json`, so the review's
//     yes commits the files this run wrote in the project's folder in the
//     main checkout, wherever the commit is called from.
//   - The branch: its upstream, which named the remote's `ledger-state`,
//     dropped, and `ledger-state` renamed `agentic-workflows-state`. The
//     next boot pushes it, as it pushes any branch the remote lacks.
//
// Nothing is committed: the migration's review commits the state and the
// project's own files on the person's yes. Its notice says what is left for
// the person: the remote's `ledger-state`, and the GitHub rule protecting
// it where the manifest recorded one, to remove once every clone has moved;
// each cancelled unit with tasks committed under the old names; the old
// config folder kept; and that branches made before the update still carry
// 0.9.x's install, whose skill can start there on its own. Its check names each settings file that does not
// parse, and each of the project's scripts reading a `LEDGER_` variable.
//

const fs = require('fs');
const path = require('path');
const { mainCheckout, projectInMain } = require('./reshape/shared.cjs');
const { writeWhole } = require('./rename/io.cjs');
const { OLD_DIR, NEW_DIR, ledgerState, obstacle, remoteTip, standing, withOldLock, placeState, oldBranchNotice, renameBranch } = require('./rename/state.cjs');
const { unitsOf, unitsWithTaskCommits, inFlight, refusal, cancelledNotice } = require('./rename/in-flight.cjs');
const { manifestAt, renameInManifest, scriptsReadingOld, scriptsCheck, renameIgnoreLine, renameSettings, moveUnreviewed } = require('./rename/code-files.cjs');
const { repositoriesOf, gitDirsOf, renameRefs, carryLayouts, carryRemedies, renameExcludeLines, clearGitDir } = require('./rename/carried.cjs');
const { copyConfig } = require('./rename/config.cjs');

const CODE_IN_MAIN = ['.cache', 'migrate', 'code-in-main.json'];
const BRANCHES_NOTICE = 'Branches made before this update still carry version 0.9.x, so take the update there before working on them.';

/** The journal saying the code side's commit lands in the main checkout's project folder (the header's). @param {string} main */
const codeInMain = (main) => path.join(main, NEW_DIR, ...CODE_IN_MAIN);

/** That journal written. @param {string} main */
function journalCodeInMain(main) {
  const file = codeInMain(main);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeWhole(file, '{"by": "082"}\n');
}

/** The sentences of `told` given, as one, or null where none is. @param {(string|null)[]} told */
const joined = (told) => told.filter((line) => line !== null).join(' ') || null;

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
    if (main !== null && (fs.existsSync(codeInMain(main)) || moveUnreviewed(projectInMain(here, main)))) {
      journalCodeInMain(main);
      reportUpdate();
    } else {
      reportSkip();
    }
    return undefined;
  }
  const stuck = obstacle(main, ledger);
  if (stuck !== null) throw new Error(stuck);
  const project = projectInMain(here, main);
  const repos = repositoriesOf(project);
  const tip = remoteTip(main);
  const units = unitsOf(main, ledger);
  const committed = unitsWithTaskCommits(repos);
  const branch = standing(main, ledger, tip);
  const found = inFlight({ units, committed, born: ledger.born, standing: branch });
  if (found !== null) throw refusal(found);

  return withOldLock(main, ledger, () => {
    const root = placeState(main, ledger, branch === 'behind' ? tip : null);
    const settings = renameSettings(project);
    const projectId = manifestAt(root)?.project_id;
    const config = copyConfig({ oldRoot: path.join(main, OLD_DIR), root, project: typeof projectId === 'string' ? projectId : null });
    const updated = [
      true,
      renameInManifest(root),
      renameIgnoreLine(project),
      ...settings.map((changed) => changed === true),
      ...repos.map(renameRefs),
      carryLayouts(main, repos, new Set(units.map(({ name }) => name))),
      carryRemedies(repos),
      ...repos.map(({ common }) => renameExcludeLines(common)),
      ...repos.flatMap(gitDirsOf).map(clearGitDir),
      ...config.changed,
    ];
    journalCodeInMain(main);
    const notice = joined([oldBranchNotice(main), cancelledNotice(units, committed), config.notice, BRANCHES_NOTICE]);
    const verify = joined([...settings.map((changed) => (typeof changed === 'string' ? changed : null)), scriptsCheck(scriptsReadingOld(project, manifestAt(root)))]);
    renameBranch(main);
    for (const update of updated) if (update) reportUpdate();
    return { ...(notice === null ? {} : { notice }), ...(verify === null ? {} : { verify }) };
  });
}

module.exports = {
  id: '082',
  description: 'move a project off the names 0.9.x shipped under: its state from .ledger/ to .agentic-workflows/ on agentic-workflows-state, the work in flight renamed, and this Mac\'s config copied to ~/.config/agentic-workflows/',
  /** @param {{projectDir: string, reportUpdate: () => void, reportSkip: () => void}} ctx */
  run({ projectDir, reportUpdate, reportSkip }) {
    return move(projectDir, reportUpdate, reportSkip);
  },
};

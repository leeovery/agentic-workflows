#!/usr/bin/env node
'use strict';

// ---------------------------------------------------------------------------
// Engine CLI — the shell door into the engine.
//
// Skills' .md files call this at prescribed points. Domain commands
// (transitions, queries) land here as they're built.
//
// The `render` command group serves two audiences: the surface catalogue
// (domain/render.cjs) — named runtime surfaces skill flows call at prescribed
// points, returning demarcated sections emitted verbatim — and the dev/debug
// primitives (signpost, wrap, tree), which remain authoring aids only.
// Static chrome stays literal in prose; anything parameterised or
// state-branching renders here.
//
// Two doors, one dispatch: `main` binds the process (argv, cwd, the real
// streams) and the exported in-process entry binds a caller's, for a test
// harness that wants the CLI's answers without the CLI's start-up — `run`,
// or `runAsync` for the commands that answer later — the knowledge verbs that
// wait on the embedding provider, and a raise's draw, on its rows' checks —
// which `run` refuses before running.
// Nothing below either door reads process state: the directory, the output
// streams and the stdin text all arrive on the call.
//
// A guard — a hook Claude Code runs before every call of a tool — is
// answered at the shell door before anything below loads, loading its own
// module alone (guards.cjs). So is a call this copy of the engine runs from
// inside one of its own layouts, handed to the project's own checkout's
// copy where it is there (kernel/call.cjs, `handedToCheckout`).
// ---------------------------------------------------------------------------

const { GUARD_VERBS, runGuard, guardDoor } = require('./guards.cjs');
const { ExitSignal, messageOf, exitCodeOf, hookInput, hookProjectDir, processCall, handedToCheckout } = require('./kernel/call.cjs');
// @ts-expect-error TS1108: a return ends a CommonJS module, which tsc allows only in a function
if (require.main === module && (guardDoor(process.argv.slice(2)) || handedToCheckout(process.argv.slice(2)))) return;

const fs = require('fs');
const path = require('path');
const { signpost, wrapWithPrefix, renderTree, WIDTH } = require('./kernel/render.cjs');
const { resetDisplayWidth } = require('./kernel/terminal.cjs');
const { commitAcrossRepos, commitStateScoped, discoveryScope, PRODUCT_SCOPE, onStateBranch, STATE_BRANCH_HELD } = require('./domain/commit.cjs');
const { commitMigrations, finishing } = require('./domain/migration-commit.cjs');
const { committingAlone } = require('./domain/state-worktree.cjs');
const { readProjectManifest } = require('./kernel/manifest-io.cjs');
const { inFlightTask, refuseClockBehind, checksFor, runChecks, recordWork, oneLineAdditions, workMessage } = require('./domain/commit-task.cjs');
const { taskId } = require('./domain/task-id.cjs');
const {
  stageableSpecs, hasStagedDeletions, deletedAtHead, onBranch, operationInProgress, addRefused, unmergedPast,
} = require('./kernel/git.cjs');
const { projectRepos, repoOf, repoPath, repoName, commitGroups } = require('./kernel/repos.cjs');
const { codeChanges, linksHeldOut, stagedHeldOut } = require('./domain/worktree-prep.cjs');
const { quoted } = require('./domain/landing-git.cjs');
const { TERMINAL_STATUSES, PRODUCT } = require('./kernel/manifest-schema.cjs');
const { sequenceMap, addTopic, addTopics, editTopic, renameTopic, removeTopic, rewriteBrief } = require('./domain/discovery-map.cjs');
const { cancelTopic, reactivateTopic, postponeTopic } = require('./domain/transitions.cjs');
const { mailboxDir, mailPhase } = require('./domain/derivations.cjs');
const { SEND_USAGE, MAILBOX_USAGE, ANSWERED_USAGE, sendMessage, mailboxOf, answerMessage } = require('./domain/mail.cjs');
const { WAITING_USAGE, topicWaiting } = require('./domain/topic-waiting.cjs');
const { loadWorkUnitManifest } = require('./kernel/manifest.cjs');
const { createExperiment, advanceExperiment, approveExperiment, amendExperiment, recordRuns, concludeExperiment, abandonExperiment } = require('./domain/experiment.cjs');
const { seriesDir } = require('./domain/experiment-paths.cjs');
const { topicLog } = require('./domain/topic-log.cjs');
const { TASK_VERBS, runTaskVerb } = require('./domain/task-verbs.cjs');
const { archiveItems, closeItems, restoreItems, deleteItems, fileItem } = require('./domain/inbox.cjs');
const { CAPTURE_USAGE, captureItem } = require('./domain/inbox-capture.cjs');
const agentState = require('./domain/agent-state.cjs');
const { BOOT_STOPS, boot } = require('./domain/boot.cjs');
const { MIGRATION_OWED, unbootedRefusal, owesMigration } = require('./domain/boot-stamp.cjs');
const { stateMergeCommand } = require('./domain/state-merge.cjs');
const { LEDGER_USAGE, WRITE_VERBS, writeLedger } = require('./domain/ledger-write.cjs');
const { STATE_VERB, STATE_USAGE, stateLedger } = require('./domain/ledger-states.cjs');
const { LEDGER_READ_USAGE, READ_VERBS, readLedgerVerb } = require('./domain/ledger-read.cjs');
const { LATE_CHECK_VERB, LATE_CHECK_USAGE, lateCheck } = require('./domain/ledger-late-check.cjs');
const { ASSET_USAGE, runAssetVerb } = require('./domain/asset.cjs');
const { CARRY_VERB, CARRY_USAGE, carryRecord } = require('./domain/ledger-carry.cjs');
const { SETTLE_VERB, SETTLE_USAGE, settleRecord } = require('./domain/ledger-settle.cjs');
const { VERDICT_USAGE, runVerdictVerb } = require('./domain/verdict.cjs');
const { PERSON_USAGE, runPersonVerb } = require('./domain/person-verbs.cjs');
const { CONVERGENCE_USAGE, runConvergenceVerb } = require('./domain/convergence.cjs');
const { TRUST_USAGE, runTrustVerb } = require('./domain/trust-verbs.cjs');
const { followingLiveness } = require('./domain/ledger-copies.cjs');
const { answerGithubRule, answerGithubSquash } = require('./domain/github-setup.cjs');
const { answerGate, recordGateShown } = require('./domain/gate.cjs');
const { RAISE_USAGE, drawRaise, drawParked, showRaise, answerRaise, raiseWaits, raiseScreenOf, talkedRaise } = require('./domain/raise.cjs');
const { numbered, waitingQuestions, asideQuestions } = require('./domain/questions.cjs');
const { openGate } = require('./domain/projections/surfaces.cjs');
const { mapReceipt } = require('./domain/projections/transactions.cjs');
const { LAND_USAGE, landOpen, landChain, landPhase, landFinish } = require('./domain/landing.cjs');
const { BRIEF_USAGE, issueBrief } = require('./domain/brief.cjs');
const { CUT_USAGE, writeCut } = require('./domain/cut.cjs');
const { MIGRATING_USAGE, cutMigrating } = require('./domain/cut-migrating.cjs');
const { SPEC_USAGE, landSpec } = require('./domain/spec-land.cjs');
const { MARKS_USAGE, storeMarks } = require('./domain/spec-review.cjs');
const { PAGE_USAGE, PUBLISHED_USAGE, PUSH_USAGE, buildPage, recordPublished, pushPage } = require('./domain/spec-page.cjs');
const { CHECKLIST_USAGE, CHECKLIST_BOOLEANS, runChecklistVerb } = require('./domain/checklist.cjs');
const { DECIDED_USAGE, runDecidedVerb } = require('./domain/decided.cjs');
const { runStartThisWorkVerb } = require('./domain/start-this-work.cjs');
const { APPROVE_MAP_USAGE, runApproveMapVerb } = require('./domain/approve-map.cjs');
const { SWEEP_USAGE, runSweepVerb } = require('./domain/sweep-take.cjs');
const { VERIFY_USAGE, VERIFY_FLAGS, runVerifyVerb } = require('./domain/verify.cjs');
const { ENVIRONMENT_USAGE, runEnvironmentVerb } = require('./domain/environment-verbs.cjs');
const { DRIVERS_USAGE, runDriversVerb } = require('./domain/drivers-verbs.cjs');
const { READY_TO_BUILD_USAGE, POSITION_USAGE, runReadyToBuildVerb, runPositionVerb } = require('./domain/ready-to-build.cjs');
const { MIGRATE_USAGE, runMigrateVerb } = require('./domain/directives.cjs');
const { REVIEW_USAGE, runReviewVerb } = require('./domain/review-verbs.cjs');
const { FINISH_USAGE, runFinishVerb } = require('./domain/finish.cjs');
const { MEASURES_USAGE, runMeasuresVerb } = require('./domain/measures.cjs');
const { BOARD_USAGE, boardOf } = require('./domain/board.cjs');
const { SCRATCH_USAGE, runScratchVerb } = require('./domain/scratch.cjs');
const { QUICK_FIX_USAGE, runQuickFixVerb } = require('./domain/quick-fix-record.cjs');
const { beatPresence, clearPresence, beatQuietly, refreshQuietly, clearQuietly, clearOwnQuietly, scanPresence, scanProject, cleanupPresence } = require('./domain/presence.cjs');
const { arriveAt, restoreSessionLabel, repairSessionLabels, resumeSession, recordLabelChoice } = require('./domain/session-label.cjs');
const { markConversation, endConversation, isAgentId } = require('./domain/conversation.cjs');
const { recordBuilder, positionReads, positionSections } = require('./domain/position.cjs');
const { isBriefId } = require('./domain/brief-names.cjs');
const { ENTER_USAGE, enter } = require('./domain/enter.cjs');
const { createWorkUnit } = require('./domain/workunit-create.cjs');
const { cancelWorkUnit, reactivateWorkUnit, pivotWorkUnit } = require('./domain/workunit-lifecycle.cjs');
const { absorbWorkUnit } = require('./domain/workunit-absorb.cjs');
const { unitReceipt, topicReceiptOf, absorbedReceipt, archivedReceipt, restoredReceipt, deletedReceipt, finishedOf, cancelledOf } = require('./domain/receipts.cjs');
const { stageMove } = require('./domain/workunit-move.cjs');
const { splitWorkUnit } = require('./domain/workunit-split.cjs');
const { retireWorkUnit } = require('./domain/workunit-retire.cjs');
const { closeDiscoverySession } = require('./domain/discovery-session.cjs');
const { LOG_USAGE, logHeard } = require('./domain/discovery-log.cjs');
const { HUNT_USAGE, logHunt } = require('./domain/investigation-log.cjs');
const { STAGE_USAGE, runInvestigationVerb } = require('./domain/investigation-conclude.cjs');
const { runFieldCommand, isRead } = require('./domain/fields.cjs');
const { renderSurface, SURFACES } = require('./domain/render.cjs');
const { resolveHandoff, topicHandoff, handoffSections, TOPIC_HANDOFF_USAGE } = require('./domain/handoff.cjs');
const { unitHandoff, UNIT_HANDOFF_USAGE } = require('./domain/unit-handoff.cjs');
const { sittingIn, leaveNext, leftUnit, putBackNext, putBackBy, stillToAsk } = require('./domain/topic-leave.cjs');
const roadmap = require('./domain/roadmap.cjs');
const brownfield = require('./domain/brownfield.cjs');
const { subjectSelector, codeLog, selectedDiff, uncommittedDiff, codeStatus } = require('./domain/code.cjs');
const walkthrough = require('./domain/walkthrough.cjs');
const { runKnowledge, knowledgeWaits } = require('./domain/knowledge/commands.cjs');
const { stateRoot, statePath, insideState } = require('./kernel/state-root.cjs');
const { codeRoot, outsideLayouts } = require('./kernel/code-root.cjs');
const { withVerbReads } = require('./kernel/isolated-git.cjs');
const { handedSession } = require('./kernel/process.cjs');

/** @typedef {import('./kernel/call.cjs').Call} Call */

/** @param {Call} call @param {string} msg @returns {never} */
function die(call, msg) {
  call.err(msg + '\n');
  throw new ExitSignal(1);
}

/** One decision-ready JSON line on stdout. @param {Call} call @param {object} obj */
function respond(call, obj) {
  call.out(JSON.stringify({ ok: true, ...obj }) + '\n');
}

/**
 * The same line on stderr — for a SessionStart hook target, whose stdout
 * Claude Code injects into the conversation as context.
 * @param {Call} call @param {object} obj
 */
function respondOnStderr(call, obj) {
  call.err(JSON.stringify({ ok: true, ...obj }) + '\n');
}

/**
 * An answer the start's setup screens record — the walkthrough's, the
 * brownfield offer's, the session labels' — its refusal naming the start
 * carried on as its way on: an answer not recorded holds no work back.
 * @template T @param {() => T} record @returns {T}
 */
function startAnswer(record) {
  try {
    return record();
  } catch (err) {
    throw new Error(`${messageOf(err)}\n  The way on: carry on with the start.`);
  }
}

/**
 * A transaction's JSON line, then its receipt — drawn before either is
 * printed, so a receipt that cannot be drawn leaves one refusal, never an
 * answer and a refusal both.
 * @param {Call} call @param {object} obj @param {string} receipt
 */
function respondWithReceipt(call, obj, receipt) {
  respond(call, obj);
  respondSections(call, receipt);
}

/**
 * Rendered gate sections after a response's JSON line (domain/projections).
 * Empty when the state renders nothing.
 * @param {Call} call @param {string} rendered
 */
function respondSections(call, rendered) {
  if (rendered !== '') call.out(rendered);
}

/**
 * `{ok:false}` JSON on stderr, exit 1. Extra decision-ready fields ride on
 * the error's `payload` (e.g. `missing_imports`).
 * @param {Call} call @param {unknown} err @returns {never}
 */
function failJson(call, err) {
  const payload =
    err && typeof err === 'object' && 'payload' in err && err.payload && typeof err.payload === 'object'
      ? err.payload
      : {};
  call.err(JSON.stringify({ ok: false, error: messageOf(err), ...payload }) + '\n');
  throw new ExitSignal(1);
}

// Minimal flag parser: collects `--key value` pairs, value-less flags named
// in `booleans`, repeatable `--key value` flags named in `repeatable`
// (gathered into `lists` arrays), and bare positionals.
/** @param {string[]} argv @param {string[]} [booleans] @param {string[]} [repeatable] */
function parseArgs(argv, booleans = [], repeatable = []) {
  /** @type {Record<string, string>} */
  const opts = {};
  /** @type {Set<string>} */
  const flags = new Set();
  /** @type {Record<string, string[]>} */
  const lists = {};
  /** @type {string[]} */
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const name = a.slice(2);
      if (booleans.includes(name)) flags.add(name);
      else if (repeatable.includes(name)) (lists[name] = lists[name] || []).push(argv[++i]);
      else opts[name] = argv[++i];
    } else {
      positional.push(a);
    }
  }
  return { opts, flags, lists, positional };
}

/** The `topic` verbs that change an epic's map, each its usage. */
const MAP_USAGE = Object.freeze({
  add: 'topic add <work-unit> <name> --summary <text> --brief <draft> [--description <text>] [--from-roadmap <item>] [--re-add] [--source <tag>]',
  'add-batch': 'topic add-batch <work-unit> --file <topics.json>',
  edit: 'topic edit <work-unit> <name> [--summary <text>] [--description <text>]',
  rename: 'topic rename <work-unit> <old> <new>',
  remove: 'topic remove <work-unit> <name>',
  order: 'topic order <work-unit> <topic>=<n> [<topic>=<n> …]',
  brief: 'topic brief <work-unit> <name> --brief <draft>',
});

const ROADMAP_MOVE_USAGE = 'roadmap move <name> --horizon <h> [--from <wu>|<wu>.discovery.<topic> [--then <item>,…]]';

/**
 * The items a cancel or a removal put back on no horizon, which its way on
 * asks a horizon for (topic-leave.cjs).
 * @param {{roadmap_horizon_gone?: {name: string}[]}} result @returns {string[]}
 */
const homelessNames = (result) => (result.roadmap_horizon_gone ?? []).map(({ name }) => name);

const USAGE = `Usage: engine <command> [args]

Commands:
  boot [--start-again]               (the person's words on stdin)
  help <verb> [<sub>]                (that verb's usage alone)
  state-merge pick <1|2> <choice>
  github-rule <yes|no>
  github-squash <yes|no>
  gate <name> (--pick <key> | --typed [<key>])   (free text's words on stdin)
${RAISE_USAGE.replace(/^/gm, '  ')}
  knowledge <index|query|check|status|remove|compact|rebuild|fill|setup> … (engine knowledge --help)
  manifest get    <dotpath> [<field.path>]
  manifest set    <dotpath> <field> <value>
  manifest set    <dotpath> <field>=<value> [<field>=<value> …]
  manifest push   <dotpath> <field> <value>
  manifest pull   <dotpath> <field> <value>
  manifest delete <dotpath> <field.path>
  manifest apply  <work-unit> --file <ops.json>
  manifest exists <dotpath> [<field.path>]
  manifest list   [--status <s>] [--work-type <t>]
  manifest key-of <dotpath> <field.path> <value>
${LEDGER_USAGE.replace(/^/gm, '  ')}
  ${STATE_USAGE}
${LEDGER_READ_USAGE.replace(/^/gm, '  ')}
  ${LATE_CHECK_USAGE}
  ${CARRY_USAGE}
  ${SETTLE_USAGE}
${ASSET_USAGE.replace(/^/gm, '  ')}
${VERDICT_USAGE.replace(/^/gm, '  ')}
${PERSON_USAGE.replace(/^/gm, '  ')}
${CONVERGENCE_USAGE.replace(/^/gm, '  ')}
${TRUST_USAGE.replace(/^/gm, '  ')}
  workunit create <work-unit> <work-type> --description <text> --session-log-file <path>
                  [--seed <path> …]
  workunit cancel <work-unit>
  workunit reactivate <work-unit>
  workunit pivot <work-unit> --summary <text> [--description <text>]
  workunit absorb <feature> --into <epic> --topic <name> --summary <text> [--description <text>]
  workunit move <work-unit> --to feature|bugfix --file <payload.json>
  workunit split <epic> --topics <a,b,…> --into <new-epic> --description <text> --session-log-file <path>
  workunit retire <work-unit>
  ${POSITION_USAGE}
  discovery-session close <work-unit|product> -m <message>
${LOG_USAGE.replace(/^/gm, '  ')}
${HUNT_USAGE.replace(/^/gm, '  ')}
  ${STAGE_USAGE}
${Object.values(MAP_USAGE).map((usage) => `  ${usage}`).join('\n')}
  ${SEND_USAGE}
  ${MAILBOX_USAGE}
  ${WAITING_USAGE}
  ${ANSWERED_USAGE}
  presence beat <work-unit> <phase> <topic>
  presence clear <work-unit> <phase> <topic>
  presence scan [work-unit]
  presence cleanup [session-id]
  session label <name> [<phase> <topic>]
  session label-config <true|false>
  session repair
  session cleanup [session-id]
  session resume [session-id]
  conversation end
  conversation position [session-id]
  conversation builder <session-id> <agent-id> --brief <id>
  ${ENTER_USAGE}
  layout guard                       (hook before Write, Edit and NotebookEdit; its JSON on stdin)
  shell guard                        (hook before Bash; its JSON on stdin)
  topic cancel <work-unit> discovery <topic>
  topic reactivate <work-unit> discovery <topic>
  topic postpone <work-unit> <topic> --horizon "<horizon>"
  experiment create <work-unit> <topic> --slug <kebab> (--from discussion --problem <file> --question <id> | --parent <E{n}>)
  experiment advance <work-unit> <topic> <id>
  experiment approve <work-unit> <topic> <id>
  experiment amend <work-unit> <topic> <id> [--struck]
  experiment runs <work-unit> <topic> <id> --file <runs.json>
  experiment conclude <work-unit> <topic> <id> --verdict <one line>
  experiment abandon <work-unit> <topic> <id> --reason <one line>
  task phase <work-unit> <N> --title <title>
  task create <work-unit> <N> --file <path>
  task create <work-unit> <N> --title <line> --type <type> --why <reason>
  task add <work-unit> <task> --file <path> --by <orchestrator|person>
  task type <work-unit> <task> <type>
  task close-plan <work-unit> --parent <tracker-id>
  task link <work-unit> <task> --after <task>
  task unlink <work-unit> <task> --after <task> --file <plan.json>
  task ready <work-unit> [<N>]
  task start <work-unit> <task>
  task done <work-unit> <task>
  task close <work-unit> <task> --reason <reason>
  task list <work-unit> <N>
  task show <work-unit> <task>
  task worktree <work-unit> <task>
  task stopped <work-unit> <task>
  task account <work-unit> <task>
  task review <work-unit> <task> --reviewers <1|2> --file <why>
  task settle <work-unit> <task> --file <why>
  task settle <work-unit> --phase <N> --file <why> [--fixes <task>,…]
  task note <work-unit> --file <note> [--phase <N>]
${LAND_USAGE.replace(/^/gm, '  ')}
${BRIEF_USAGE.replace(/^/gm, '  ')}
  brief guard                        (hook before Agent and SendMessage; its JSON on stdin)
  ${CUT_USAGE}
  ${MIGRATING_USAGE}
  ${SPEC_USAGE}
  ${MARKS_USAGE}
  ${PAGE_USAGE}
  ${PUBLISHED_USAGE}
  ${PUSH_USAGE}
${CHECKLIST_USAGE.replace(/^/gm, '  ')}
${DECIDED_USAGE.replace(/^/gm, '  ')}
  start-this-work yes
${APPROVE_MAP_USAGE.replace(/^/gm, '  ')}
  ${SWEEP_USAGE}
  ${READY_TO_BUILD_USAGE}
${VERIFY_USAGE.replace(/^/gm, '  ')}
${ENVIRONMENT_USAGE.replace(/^/gm, '  ')}
${DRIVERS_USAGE.replace(/^/gm, '  ')}
${MIGRATE_USAGE.replace(/^/gm, '  ')}
  inbox archive <path> [<path> …]
  inbox restore <path> [<path> …]
  inbox delete <path> [<path> …]
  inbox file <work-unit> --file <item.json>
  inbox close <work-unit|none> <path> [<path> …]
  ${CAPTURE_USAGE}
${REVIEW_USAGE.replace(/^/gm, '  ')}
  ${FINISH_USAGE}
  ${MEASURES_USAGE}
  ${BOARD_USAGE}
${SCRATCH_USAGE.replace(/^/gm, '  ')}
  ${QUICK_FIX_USAGE}
  brownfield record <native|skipped|accepted|completed>
  walkthrough record <walked|skipped>
  handoff <skill|/skill> [args …]
  ${TOPIC_HANDOFF_USAGE}
  ${UNIT_HANDOFF_USAGE}
  roadmap state
  roadmap add <name> --horizon <h> --summary <text> [--kind <idea|bug|quick-fix>] [--origin <tag>] [--source <path> …]
  roadmap add-batch --file <items.json>
  roadmap edit <name> --summary <text>
  roadmap rename <old> <new>
  ${ROADMAP_MOVE_USAGE}
  roadmap archive <name>
  roadmap pull-forward <name> --into <epic> [--force-dismissed]
  roadmap horizon add <name> [--position <n>]
  roadmap horizon rename <old> <new>
  roadmap horizon reorder <name> [<name> …]   (the complete order)
  roadmap horizon merge <from> --into <to>
  roadmap horizon split <name> --new <name> --items <a,b,…> [--position <n>]
  roadmap horizon remove <name>
  agent dispatch <work-unit> <phase> <topic> --kind <kind> [--label <slug> …] [--set <NNN>] [--final]
  agent scan     <work-unit> <phase> <topic>
  agent ack      <work-unit> <phase> <topic> <id> (--findings <F1,F2,…> | --clean)
  agent surface  <work-unit> <phase> <topic> <id> <finding>[,<finding>…] [--replaces <decision> --reason <reason> | --question <question>]
  agent incorporate <work-unit> <phase> <topic> <id>
  commit <work-unit> -m <message> [--discovery | --state | --topic <phase>/<topic> [--sweep]]
  commit --paths <file> … -m <message> --task <work-unit> <N.M>
  commit --state -m <message>
  commit --inbox -m <message>
  commit --product -m <message>
  commit --whole -m <message>
  commit --migrations -m <message>
  code log    --subject <prefix>
  code diff   [--subject <prefix>]
  code status
  render backlog-gate     <wu.phase.topic> --file <payload.json>
  render experiment-approval-gate <wu.experiment.topic> --id <E{n}>
  render experiment-next-gate <wu.experiment.topic>
  render experiment-spawn-gate <wu.discussion.topic> --id <E{n}>
  render cancel-gate       <wu.discovery.name> | <wu>
  render postpone-gate     <wu.discovery.topic> --horizon "<horizon>"
  render import-reprompt   --file <payload.json>   # {"missing": ["path", …]} — the re-prompt after a landing refused
  render absorb-target     <feature>
  render absorb-confirm-gate <feature> --into <epic> --topic <name> --summary <text> [--description <text>]
  render archived-delete-gate --path <archived path> [--file <pick.json>]
  render horizon-pick      <wu.discovery.topic> | --park <name>[,<name>…] | --back <name> --from <wu>|<wu>.discovery.<topic> [--then <item>,…]
  render banner
  render work-pick --matches <unit>[/<topic>],…
  render brownfield-offer-gate
  render walkthrough-offer
  render walkthrough-screen --screen <1..8> --from <first-run|help>
  render walkthrough-topic --name <slug> [--content-only]
  render send-report <work-unit>.<topic> --sent <path>
  render map <work-unit>.<topic>
  render decided <work-unit>.<topic> [--file <payload.json>] [--calls] [--alone]
  render decided-strike <work-unit>.<topic> [--page]
  render wait-agents <work-unit>.<topic>   (empty when no agent of the topic but its closing pass's reader is running)
  render start-this-work [--file <payload.json>]
  render approve-map <work-unit> [--file <payload.json> | --sweep]
  render approve-map-strike <work-unit>
  render ready-to-build <work-unit> [--page] [--calls] [--alone]
  render build-headline <work-unit> --file <payload.json>
  render task-landed <work-unit> <task>
  render task-account <work-unit> <task>
  render step-gate <work-unit> <task>          (step only)
  render phase-merge-gate <work-unit> <N>      (step only)
  render build-stop <work-unit>
  render build-progress <work-unit>
  render review-report <work-unit> [--round <N>]
  render review-calls <work-unit>
  render review-tree <work-unit>
  render finish <work-unit> [--alone]
  render investigation-plan <bugfix> --file <plan.json> [--revised]
  render investigation-check-in <bugfix> --file <check-in.json>
  render discovery-map <work-unit>
  render migrations-applied --file <payload.json>
  render migration-gate
  render state-lost-gate
  render git-floor-stop
  render repo-stop
  render github-rule-gate
  render label-gate
  render knowledge-gate [--variant deviate|wizard | --variant retry (--from-system | --provider <name> --model <name> [--base-url <url>] [--dimensions <n>])]
  render knowledge-ask --provider openai|openai-compatible
  render knowledge-done
  render state-merge-gate
  render ledger-stop
  render directive-carry-on --directive <id>
  render directive-arrival --directive <id>
  render migration-guard-stop --cause live|dirty [--unit <unit> --phase <phase> --topic <topic> --active <seconds>] [--path <path> …]
  render migration-rename-stop [--unit <unit> …] [--stopped reshape|merge|remedy …] [--ref <ref> …] [--layout <path> …]
  render migration-checks-stop
  render migration-taken-stop --at <directive id|checks> --active <seconds>
  render migration-leaving <work-unit> --directive <id>
  render help <menu> [<arg>] [--<name> <value> …]
  render verdicts [--unit <unit>]
  render start-menu
  render epic-menu <epic>
  render manage
  render manage-unit <work-unit> [--from closed | --from pick --matches <matches>]
  render closed
  render care [--added <kind> | --dropped <kind>]
  render care-kind
  render care-drop
  render triage [--file <pick.json>]
  render archived [--file <pick.json>]
  render archived-item --path <archived path> [--file <pick.json>]
  render convergence <wu>.<topic>
  render roadmap
  render roadmap-harvest --file <items.json>
  render matrix
  render matrix-replay --threshold <percent> | --build <percent>
  render environment-setup [--from manage]
  render drivers
  render help-topics
  render signpost <label> [--style step|substep] [--width N]     (dev aid)
  render wrap <text> [--width N] [--prefix STR]                  (dev aid)
  render tree [--width N]            (dev aid; JSON TreeNode array on stdin)`;

// ---------------------------------------------------------------------------
// manifest — the field surface (domain/fields.cjs): dot-path addressing over
// manifest fields with schema validation and the shared lock. Output contract
// split on purpose: reads (get/exists/list/key-of/resolve) keep the absorbed
// CLI's bare stdout byte-for-byte — prose substitution surfaces, including
// their exit-code convention (2 = expected miss) — while mutations
// (set/push/pull/delete) answer with the engine's one-line JSON response.
//
// No field write heartbeats. A three-segment `set` looks self-referential and
// need not be: a write to a topic's item from another phase's session would
// beat a hold on a topic nobody is in (P8).
// The session's cadence commit is its heartbeat; `apply`, the cross-topic
// batch door, never beat either.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runManifest(call, argv) {
  const [command, ...rest] = argv;
  if (command !== undefined && isRead(command)) {
    try {
      runFieldCommand(call.cwd, command, rest, call.out);
    } catch (err) {
      const code = err && typeof err === 'object' && 'exitCode' in err && typeof err.exitCode === 'number' ? err.exitCode : 1;
      call.err(`Error: ${messageOf(err)}\n`);
      throw new ExitSignal(code);
    }
    return;
  }
  try {
    const result = runFieldCommand(call.cwd, command ?? '', rest, call.out);
    respond(call, /** @type {object} */ (result));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// ledger — the project's stream of questions, findings and decisions. Each
// write verb (domain/ledger-write.cjs) appends one event and commits the
// ledger to the state branch: its content as JSON on stdin, its links as
// flags naming entries by short id; `state` (domain/ledger-states.cjs)
// appends a line for each open question it names, where it stands in the
// talk. A write holds the writer lock itself, never runCli's: around its fold
// of the ledger, the append and the commit alone, so what its request alone
// refuses never waits on a peer. Each read verb (domain/ledger-read.cjs)
// answers a projection of the ledger as JSON, holding no lock but `shown`,
// which holds the last-looked mark's, in the cache. The late one-decision
// check (domain/ledger-late-check.cjs) is boot's detached job, taking the
// lock for each result it records. `carry` (domain/ledger-carry.cjs) is the
// migration's, a topic's whole record appended in one write under the lock it
// takes itself; so is `settle` (domain/ledger-settle.cjs), the session
// passing a record a late verifier round still finds against, which writes
// beside the record alone.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runLedger(call, argv) {
  const [verb = '', ...rest] = argv;
  try {
    if (READ_VERBS.includes(verb)) respond(call, readLedgerVerb(call.cwd, verb, rest));
    else if (WRITE_VERBS.includes(verb)) respond(call, writeLedger(call.cwd, verb, rest, call.stdin));
    else if (verb === STATE_VERB) respond(call, stateLedger(call.cwd, rest));
    else if (verb === LATE_CHECK_VERB) respond(call, lateCheck(call.cwd, rest));
    else if (verb === CARRY_VERB) respond(call, carryRecord(call.cwd, rest));
    else if (verb === SETTLE_VERB) respond(call, settleRecord(call.cwd, rest, call.stdin));
    else throw new Error(`Usage: engine ledger <${[...WRITE_VERBS, STATE_VERB, ...READ_VERBS, LATE_CHECK_VERB, CARRY_VERB, SETTLE_VERB].join('|')}> …\n${LEDGER_USAGE}\n${STATE_USAGE}\n${LEDGER_READ_USAGE}\n${LATE_CHECK_USAGE}\n${CARRY_USAGE}\n${SETTLE_USAGE}`);
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// asset — a spike's folder, and the links from the ledger's entries to the
// files that inform them (domain/asset.cjs): a link holds the writer lock
// around its read of the ledger, the append and the commit, as a ledger
// write does, and a spike around taking its number.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runAsset(call, argv) {
  const [verb = '', ...rest] = argv;
  try {
    respond(call, runAssetVerb(call.cwd, verb, rest));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// verdict — the verdicts on departures (domain/verdict.cjs): `queue` answers
// the departures this machine logged waiting on one, the ledger read as the
// ledger's reads are through the trust log, holding no lock; `give` logs one
// in the trust log, under the writer lock runCli takes, writing nothing the
// state holds.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runVerdict(call, argv) {
  const [verb = '', ...rest] = argv;
  try {
    respond(call, runVerdictVerb(call.cwd, verb, rest));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// person — the record of the person (domain/person-verbs.cjs): `propose`
// draws Claude's proposal of an entry and holds it in the conversation's
// folder; `keep` and `drop` write the record on the person's answer as the
// gate recorded it, the proposal held or a care entry picked on its
// screens, under the record's own lock, writing nothing the state holds;
// `discard` lets the proposal go on their no.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runPerson(call, argv) {
  const [verb = '', ...rest] = argv;
  try {
    const { answer, screen } = runPersonVerb(call.cwd, verb, rest, call.stdin);
    respond(call, answer);
    respondSections(call, screen);
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// convergence — the person's answer on the offer to settle the rest of a
// topic (domain/convergence.cjs): `accept` logs it in the trust log, under
// that log's own lock; `decline` keeps it in the topic's cache, which the
// state ignores; each only on an offer the conversation said in the talk.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runConvergence(call, argv) {
  const [verb = '', ...rest] = argv;
  try {
    respond(call, runConvergenceVerb(call.cwd, verb, rest));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// trust — the person's settings and corrections (domain/trust-verbs.cjs):
// `threshold` and `build-threshold` write the settings file on the person's
// yes on the replay, as the gate recorded it, holding no writer lock;
// `correct` logs the person's correction of a kind or a verdict in the
// trust log, under the writer lock runCli takes, writing nothing the state
// holds.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runTrust(call, argv) {
  const [verb = '', ...rest] = argv;
  try {
    respond(call, runTrustVerb(call.cwd, verb, rest));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// workunit — work-unit lifecycle. create is the work-type commit: one
// transaction covering the manifest, seeds, the model-authored session log
// (installed verbatim — the engine never writes prose), and the scoped
// commit.
// cancel/reactivate are the lifecycle transactions: manifest write,
// knowledge-base sync (warn-don't-block), scoped git commit, with an
// engine-owned message, the receipt printed after the JSON (domain/receipts.cjs,
// as are pivot's and absorb's); a unit completes at finish's yes. A cancel answers
// its `next` from where the calling conversation sits (topic-leave.cjs).
// pivot flips a feature to an epic — both manifests, the map registration
// with the topic's summary and description, the re-index — as one
// transaction with an engine-owned message. absorb merges a feature into an
// epic as a new topic, its summary and description carried, and deletes the
// feature — validated completely before anything moves, one multi-pathspec
// commit at the end.
// move stages a quick-fix's or a bugfix's move to another type and draws
// start this work's screen from it, its yes start this work's.
// split and retire are the migration's alone: split moves topics whole to a
// new epic, retire keeps the folder of a unit of a type the reshape retires
// in the product's assets and takes it off the registry.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runWorkunit(call, argv) {
  const [command, ...rest] = argv;
  try {
    if (command === 'create') {
      const { opts, lists, positional } = parseArgs(rest, [], ['seed']);
      const [workUnit, workType] = positional;
      if (!workUnit || !workType || !opts.description || !opts['session-log-file']) {
        throw new Error('Usage: engine workunit create <work-unit> <work-type> --description <text> --session-log-file <path> [--seed <path> …]');
      }
      respond(call, createWorkUnit(call.cwd, workUnit, workType, {
        description: opts.description,
        sessionLogFile: opts['session-log-file'],
        seeds: lists.seed || [],
      }));
    } else if (command === 'cancel' || command === 'reactivate') {
      const [workUnit, ...extra] = rest;
      if (!workUnit || extra.length > 0) {
        throw new Error(`Usage: engine workunit ${command} <work-unit>`);
      }
      if (command === 'cancel') {
        const cancelled = cancelWorkUnit(call.cwd, workUnit);
        const { left, back } = leftUnit(call.cwd, workUnit);
        respondWithReceipt(call, { ...cancelled, next: putBackNext(call.cwd, workUnit, homelessNames(cancelled), back?.entry ?? null) }, cancelledOf(call.cwd, cancelled, left));
        return;
      }
      const reactivated = reactivateWorkUnit(call.cwd, workUnit);
      respondWithReceipt(call, reactivated, unitReceipt(call.cwd, 'reactivate', reactivated));
    } else if (command === 'pivot') {
      const { opts, positional } = parseArgs(rest);
      if (positional.length !== 1 || opts.summary === undefined) {
        throw new Error('Usage: engine workunit pivot <work-unit> --summary <text> [--description <text>]');
      }
      const pivoted = pivotWorkUnit(call.cwd, positional[0], { summary: opts.summary, description: opts.description });
      respondWithReceipt(call, pivoted, unitReceipt(call.cwd, 'pivot', pivoted));
    } else if (command === 'absorb') {
      const { opts, positional } = parseArgs(rest);
      const [feature] = positional;
      if (!feature || positional.length !== 1 || !opts.into || !opts.topic || opts.summary === undefined) {
        throw new Error('Usage: engine workunit absorb <feature> --into <epic> --topic <name> --summary <text> [--description <text>]');
      }
      const absorbed = absorbWorkUnit(call.cwd, feature, { into: opts.into, topic: opts.topic, summary: opts.summary, description: opts.description });
      respondWithReceipt(call, absorbed, absorbedReceipt(absorbed));
    } else if (command === 'move') {
      const { opts, positional } = parseArgs(rest);
      const [workUnit] = positional;
      if (!workUnit || positional.length !== 1 || !opts.to || !opts.file) {
        throw new Error('Usage: engine workunit move <work-unit> --to feature|bugfix --file <payload.json>');
      }
      const { response, sections } = stageMove(call.cwd, workUnit, { to: opts.to, file: opts.file });
      respond(call, response);
      respondSections(call, sections);
    } else if (command === 'split') {
      const { opts, positional } = parseArgs(rest);
      const [workUnit] = positional;
      if (!workUnit || positional.length !== 1 || opts.topics === undefined || !opts.into || opts.description === undefined || !opts['session-log-file']) {
        throw new Error('Usage: engine workunit split <epic> --topics <a,b,…> --into <new-epic> --description <text> --session-log-file <path>');
      }
      respond(call, splitWorkUnit(call.cwd, workUnit, {
        topics: opts.topics.split(','), into: opts.into, description: opts.description, sessionLogFile: opts['session-log-file'],
      }));
    } else if (command === 'retire') {
      const [workUnit, ...extra] = rest;
      if (!workUnit || extra.length > 0) throw new Error('Usage: engine workunit retire <work-unit>');
      respond(call, retireWorkUnit(call.cwd, workUnit));
    } else if (command === 'position') {
      respond(call, runPositionVerb(call.cwd, rest));
    } else {
      throw new Error('Usage: engine workunit <create|cancel|reactivate|pivot|absorb|move|split|retire|position> … — its forms: engine help workunit');
    }
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// The map's verbs — `topic add|add-batch|edit|rename|remove|order|brief`
// (domain/discovery-map.cjs): each does what the person asked, commits it,
// and answers its JSON and then its one-line report (8.8.7). An unquoted
// payload would spill into positionals and silently truncate the text, so
// every positional count is strict.
// ---------------------------------------------------------------------------

/** @param {keyof typeof MAP_USAGE} verb */
const mapUsage = (verb) => new Error(`Usage: engine ${MAP_USAGE[verb]}`);

/**
 * A batch's topics, read from Claude's JSON file.
 * @param {string} cwd @param {string} file @param {string} said
 * @returns {any}
 */
function batchFile(cwd, file, said) {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(cwd, file), 'utf8'));
  } catch (err) {
    throw new Error(`${said}: cannot read payload: ${err instanceof Error ? err.message : String(err)}`);
  }
}

/**
 * Each map verb, reading its arguments into the change it makes.
 * @type {Record<keyof typeof MAP_USAGE, (cwd: string, argv: string[]) => import('./domain/discovery-map.cjs').MapChange|import('./domain/discovery-map.cjs').SequenceResult>}
 */
const MAP_VERBS = {
  add: (cwd, argv) => {
    const { opts, flags, positional } = parseArgs(argv, ['re-add']);
    if (positional.length !== 2 || opts.summary === undefined || opts.brief === undefined) throw mapUsage('add');
    return addTopic(cwd, positional[0], positional[1], {
      summary: opts.summary, description: opts.description, brief: opts.brief, fromRoadmap: opts['from-roadmap'], reAdd: flags.has('re-add'), source: opts.source,
    });
  },
  'add-batch': (cwd, argv) => {
    const { opts, positional } = parseArgs(argv);
    if (positional.length !== 1 || opts.file === undefined) throw mapUsage('add-batch');
    return addTopics(cwd, positional[0], batchFile(cwd, opts.file, 'topic add-batch'));
  },
  edit: (cwd, argv) => {
    const { opts, positional } = parseArgs(argv);
    if (positional.length !== 2 || (opts.summary === undefined && opts.description === undefined)) throw mapUsage('edit');
    return editTopic(cwd, positional[0], positional[1], { summary: opts.summary, description: opts.description });
  },
  rename: (cwd, argv) => {
    const { positional } = parseArgs(argv);
    if (positional.length !== 3) throw mapUsage('rename');
    return renameTopic(cwd, positional[0], positional[1], positional[2]);
  },
  remove: (cwd, argv) => {
    const { positional } = parseArgs(argv);
    if (positional.length !== 2) throw mapUsage('remove');
    const removed = removeTopic(cwd, positional[0], positional[1]);
    return { ...removed, next: putBackNext(cwd, `${positional[0]}.discovery.${removed.name}`, homelessNames(removed)) };
  },
  order: (cwd, argv) => {
    const { positional } = parseArgs(argv);
    if (positional.length < 2) throw mapUsage('order');
    return sequenceMap(cwd, positional[0], parseOrderPairs(positional.slice(1)));
  },
  brief: (cwd, argv) => {
    const { opts, positional } = parseArgs(argv);
    if (positional.length !== 2 || opts.brief === undefined) throw mapUsage('brief');
    return rewriteBrief(cwd, positional[0], positional[1], opts.brief);
  },
};

/**
 * Parse `{topic}={order}` pairs shared by the two sequencing verbs. Callers
 * guard for at least one pair before calling.
 * @param {string[]} pairs @returns {Record<string, number>}
 */
function parseOrderPairs(pairs) {
  /** @type {Record<string, number>} */
  const orders = {};
  for (const pair of pairs) {
    const eq = pair.indexOf('=');
    const name = eq > 0 ? pair.slice(0, eq) : '';
    const value = eq > 0 ? pair.slice(eq + 1) : '';
    if (!name || !/^[1-9][0-9]*$/.test(value)) {
      throw new Error(`bad assignment "${pair}" (expected {topic}={order}, order a positive integer)`);
    }
    if (name in orders) {
      throw new Error(`topic "${name}" assigned twice`);
    }
    orders[name] = Number(value);
  }
  return orders;
}

// ---------------------------------------------------------------------------
// discovery-session — the close of discovery's sessions, an epic's or the
// product's (domain/discovery-session.cjs): it clears the place's marker and
// commits the place's scope with the caller's message. `enter` opens them.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runDiscoverySession(call, argv) {
  const [command, ...rest] = argv;
  try {
    if (command === 'close') {
      /** @type {string|null} */ let workUnit = null;
      /** @type {string|null} */ let message = null;
      for (let i = 0; i < rest.length; i++) {
        const a = rest[i];
        if (a === '-m' || a === '--message') message = rest[++i];
        else if (workUnit === null) workUnit = a;
        else throw new Error(`unexpected argument "${a}"`);
      }
      if (!workUnit || !message) {
        throw new Error('Usage: engine discovery-session close <work-unit|product> -m <message>');
      }
      respond(call, closeDiscoverySession(call.cwd, workUnit, { message }));
    } else {
      throw new Error('Usage: engine discovery-session close <work-unit|product> -m <message>');
    }
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// discovery-log — an entry under one of the fixed headings of the log of an
// epic's open discovery session, or the product's (domain/discovery-log.cjs):
// at an epic never committed, every state commit taking the log along; at
// the product committed with its scope. A point from before an epic's
// discovery meets is kept in the epic's points from before, and committed.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runDiscoveryLog(call, argv) {
  const [kind, ...rest] = argv;
  try {
    const { opts, positional } = parseArgs(rest);
    respond(call, logHeard(call.cwd, kind, positional, opts));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// investigation-log — an entry under one of the fixed headings of a bugfix's
// investigation log (domain/investigation-log.cjs), never committed: every
// state commit takes the log along.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runInvestigationLog(call, argv) {
  const [kind, ...rest] = argv;
  try {
    const { opts, positional } = parseArgs(rest);
    respond(call, logHunt(call.cwd, kind, positional, opts));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// investigation — a bugfix investigation closed into its spec, its recap
// staged (domain/investigation-conclude.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runInvestigation(call, argv) {
  try {
    const { opts, positional } = parseArgs(argv);
    const answer = runInvestigationVerb(call.cwd, positional, opts);
    // The close releases the investigation's slot, as a feature's does.
    clearQuietly(call.cwd, positional[1], 'investigation', positional[1]);
    respond(call, answer);
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// topic — a topic's mail, its map, and its unit's lifecycle. A topic is
// started by `enter`, and closes through its phase's own door. send commits
// its own delivery. cancel/reactivate act on a topic's unit, `discovery` (the
// map row with its discussion and experiments) — one transaction per call:
// the manifest write and a scoped commit. cancel, reactivate and postpone
// print their receipt after the JSON (domain/receipts.cjs), as the map's
// verbs print theirs.
//
// Heartbeats ride the self-referential verbs — the session acting on its own
// topic: `answered` (taking a message out of its own mailbox), and `mailbox`
// and `waiting` (the loop checks one at a break, so a turn with no writes
// still registers).
// `send` never beats — delivery acts on the TARGET topic from the origin's
// session, and a beat there would stamp the origin process onto a topic it
// does not hold. Nor do `cancel` or `reactivate`: those are analysis and
// navigation actors reaching across topics.
// ---------------------------------------------------------------------------

/** The unit verbs, whose phase argument names a topic's unit, `discovery`. */
const UNIT_VERBS = ['cancel', 'reactivate'];

/**
 * A session hook target's session id: the argument when given, else the
 * hook's stdin JSON.
 * @param {Call} call @param {string[]} rest @param {string} usage @returns {string|null}
 */
function hookSessionId(call, rest, usage) {
  if (rest.length > 1) throw new Error(usage);
  const sessionId = rest[0] || hookInput(call).session_id;
  return typeof sessionId === 'string' && sessionId ? sessionId : null;
}

/** @param {Call} call @param {string[]} argv */
function runPresence(call, argv) {
  const [command, ...rest] = argv;
  try {
    if (command === 'beat' || command === 'clear') {
      const [workUnit, phase, topic] = rest;
      if (!workUnit || !phase || !topic || rest.length !== 3) {
        throw new Error(`Usage: engine presence ${command} <work-unit> <phase> <topic>`);
      }
      respond(call, (command === 'beat' ? beatPresence : clearPresence)(call.cwd, workUnit, phase, topic));
      return;
    }
    if (command === 'scan') {
      const [workUnit] = rest;
      if (rest.length > 1) throw new Error('Usage: engine presence scan [work-unit]');
      // An empty argument is an unset shell variable (`scan "$wu"`), not a
      // request for the project read — refuse it loudly rather than silently
      // widening the scope. Only a genuinely absent argument takes that path.
      if (rest.length === 1 && !workUnit) {
        throw new Error('Usage: engine presence scan [work-unit] — an empty work unit is refused; omit the argument for the project-wide read');
      }
      respond(call, workUnit ? scanPresence(call.cwd, workUnit) : scanProject(call.cwd));
      return;
    }
    if (command === 'cleanup') {
      // The SessionEnd hook's target.
      respond(call, cleanupPresence(hookProjectDir(call.cwd), hookSessionId(call, rest, 'Usage: engine presence cleanup [session-id]')));
      return;
    }
    throw new Error('Usage: engine presence <beat|clear|scan|cleanup> … — its forms: engine help presence');
  } catch (err) {
    failJson(call, err);
  }
}

/** @param {Call} call @param {string[]} argv */
function runSession(call, argv) {
  const [command, ...rest] = argv;
  try {
    if (command === 'label') {
      // A place labels itself: the name alone on arrival, name + phase +
      // topic inside a phase — never a phase without its topic.
      const [name, phase, topic] = rest;
      if (![1, 3].includes(rest.length) || rest.some((a) => !a)) {
        throw new Error('Usage: engine session label <name> [<phase> <topic>]');
      }
      respond(call, arriveAt(call.cwd, name, phase, topic));
      return;
    }
    if (command === 'label-config') {
      const [value] = rest;
      if (rest.length !== 1 || (value !== 'true' && value !== 'false')) {
        throw new Error('Usage: engine session label-config <true|false>');
      }
      respond(call, startAnswer(() => recordLabelChoice(call.cwd, value === 'true')));
      return;
    }
    if (command === 'repair') {
      if (rest.length !== 0) throw new Error('Usage: engine session repair');
      respond(call, repairSessionLabels(call.cwd));
      return;
    }
    if (command === 'cleanup') {
      // The SessionEnd hook's target.
      respond(call, restoreSessionLabel(hookProjectDir(call.cwd), hookSessionId(call, rest, 'Usage: engine session cleanup [session-id]')));
      return;
    }
    if (command === 'resume') {
      // The SessionStart hook's target.
      respondOnStderr(call, resumeSession(hookProjectDir(call.cwd), hookSessionId(call, rest, 'Usage: engine session resume [session-id]')));
      return;
    }
    throw new Error('Usage: engine session <label|label-config|repair|cleanup|resume> … — its forms: engine help session');
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// enter — the one call a phase is entered by (domain/enter.cjs): its
// response line, then any question and the DATA naming what to read.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runEnter(call, argv) {
  try {
    const { response, sections } = enter(call.cwd, argv);
    respond(call, response);
    respondSections(call, sections);
  } catch (err) {
    failJson(call, err);
  }
}

/**
 * A family whose one verb is its guard, `{family} guard` — a hook's target
 * before a tool call (guards.cjs).
 * @param {string} family @returns {(call: Call, argv: string[]) => void}
 */
function guardFamily(family) {
  return (call, argv) => {
    if (argv[0] !== 'guard') failJson(call, new Error(`Usage: engine ${family} guard`));
    runGuard(call, `${family} guard`, argv.slice(1));
  };
}

/** @param {Call} call @param {string[]} argv */
function runConversation(call, argv) {
  const [command, ...rest] = argv;
  try {
    if (command === 'end') {
      // The SessionEnd hook's target.
      if (rest.length !== 0) throw new Error('Usage: engine conversation end');
      const input = hookInput(call);
      respond(call, endConversation(input.session_id, input.transcript_path));
      return;
    }
    if (command === 'position') {
      const sessionId = rest[0] || handedSession();
      if (rest.length > 1 || !sessionId) {
        throw new Error('Usage: engine conversation position [session-id] — the calling conversation\'s CLAUDE_CODE_SESSION_ID when no id is given');
      }
      respondSections(call, positionSections(positionReads(call.cwd, sessionId)));
      return;
    }
    if (command === 'builder') {
      // The gate mod's target, as a builder or a reviewer is dispatched.
      const [sessionId, agentId, flag, briefId] = rest;
      if (rest.length !== 4 || flag !== '--brief' || !isBriefId(briefId) || !sessionId || !isAgentId(agentId)) {
        throw new Error('Usage: engine conversation builder <session-id> <agent-id> --brief <id> — the agent id letters, digits, - and _ alone, the brief\'s id as `engine brief` answers it');
      }
      respond(call, recordBuilder(sessionId, agentId, briefId));
      return;
    }
    throw new Error('Usage: engine conversation <end|position|builder> … — its forms: engine help conversation');
  } catch (err) {
    failJson(call, err);
  }
}

/**
 * The phase a unit's topics are talked through, where a topic's presence is
 * kept beside its mail; null for a unit that talks through none.
 * @param {string} cwd @param {string} unit
 */
function mailPhaseOf(cwd, unit) {
  return mailPhase(loadWorkUnitManifest(cwd, unit).work_type);
}

/** @param {Call} call @param {string[]} argv */
function runTopic(call, argv) {
  const [command, ...rest] = argv;
  try {
    if (command === 'mailbox') {
      const [workUnit, topic] = rest;
      if (!workUnit || !topic || rest.length !== 2) throw new Error(`Usage: engine ${MAILBOX_USAGE}`);
      const mailbox = mailboxOf(call.cwd, workUnit, topic);
      // A read is reachable for any topic — a foreign mailbox is legitimately
      // checked from another session — so it refreshes an owned hold only,
      // never creates one.
      const phase = mailPhaseOf(call.cwd, workUnit);
      if (phase !== null) refreshQuietly(call.cwd, workUnit, phase, topic);
      respond(call, mailbox);
      return;
    }
    if (command === 'waiting') {
      const [workUnit, topic] = rest;
      if (!workUnit || !topic || rest.length !== 2) throw new Error(`Usage: engine ${WAITING_USAGE}`);
      const waiting = topicWaiting(call.cwd, workUnit, topic);
      refreshQuietly(call.cwd, workUnit, /** @type {string} */ (mailPhaseOf(call.cwd, workUnit)), topic);
      respond(call, waiting);
      return;
    }
    if (command === 'send') {
      const { opts, positional } = parseArgs(rest);
      const [workUnit, topic] = positional;
      if (!workUnit || !topic || positional.length !== 2) throw new Error(`Usage: engine ${SEND_USAGE}`);
      respond(call, sendMessage(call.cwd, workUnit, topic, { from: opts.from, contentFile: opts.content, slug: opts.slug }));
      return;
    }
    if (command === 'answered') {
      const { opts, positional } = parseArgs(rest);
      const [workUnit, topic, message] = positional;
      if (!workUnit || !topic || positional.length !== 3) throw new Error(`Usage: engine ${ANSWERED_USAGE}`);
      const answered = answerMessage(call.cwd, workUnit, topic, message, { entry: opts.entry });
      const phase = mailPhaseOf(call.cwd, workUnit);
      if (phase !== null) beatQuietly(call.cwd, workUnit, phase, topic);
      respond(call, answered);
      return;
    }
    if (command === 'postpone') {
      const { opts, positional } = parseArgs(rest);
      const [workUnit, topic] = positional;
      if (!workUnit || !topic || positional.length !== 2) {
        throw new Error('Usage: engine topic postpone <work-unit> <topic> --horizon "<horizon>"');
      }
      const postponed = postponeTopic(call.cwd, workUnit, topic, { horizon: opts.horizon });
      respondWithReceipt(call, { ...postponed, next: leaveNext(workUnit, postponed.topic) }, topicReceiptOf(call.cwd, 'postpone', workUnit, postponed));
      return;
    }
    if (Object.hasOwn(MAP_VERBS, command)) {
      const change = MAP_VERBS[/** @type {keyof typeof MAP_VERBS} */ (command)](call.cwd, rest);
      respond(call, change);
      respondSections(call, mapReceipt(change));
      return;
    }
    if (!UNIT_VERBS.includes(command)) {
      throw new Error(`Usage: engine topic <send|cancel|reactivate|postpone|mailbox|waiting|answered|${Object.keys(MAP_VERBS).join('|')}> <work-unit> … — its forms: engine help topic`);
    }
    const [workUnit, phase, topic] = rest;
    if (!workUnit || !phase || !topic || rest.length !== 3) {
      throw new Error(`Usage: engine topic ${command} <work-unit> discovery <topic>`);
    }
    if (command === 'cancel') {
      const cancelled = cancelTopic(call.cwd, workUnit, phase, topic);
      respondWithReceipt(call, { ...cancelled, next: putBackNext(call.cwd, `${workUnit}.discovery.${cancelled.topic}`, homelessNames(cancelled)) }, topicReceiptOf(call.cwd, 'cancel', workUnit, cancelled));
      return;
    }
    const reactivated = reactivateTopic(call.cwd, workUnit, phase, topic);
    respondWithReceipt(call, reactivated, topicReceiptOf(call.cwd, 'reactivate', workUnit, reactivated));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// experiment — the series lifecycle on a topic's experiment item
// (domain/experiment.cjs): create is the spawn (id + item + the spawning
// item's evidence lock — or a sub-experiment under a running parent);
// advance/approve/conclude/abandon record one experiment's design-before-data
// walk, amend an amendment to its frozen design, and runs the tally of its
// runs while it runs. Each commits what it wrote with the record's folder.
//
// Beats follow the acting session, the phase of the topic its position sits
// in, never a flag: the spawning discussion recording the spawn, or
// abandoning one no one will run, beats its own; the laboratory working its
// records beats the experiment slot, and the top-level end that is its own —
// the one whose way on is the laboratory's (experiment.cjs) — clears it: the
// record's close is the session's release. Ending another record than the
// live one it works keeps its hold. A session sitting elsewhere beats nothing.
// ---------------------------------------------------------------------------

/**
 * The acting session's presence at the topic, in the phase its position
 * sits in (the header's): beaten, or released where the laboratory's own
 * top-level record ended; nothing where it sits elsewhere.
 * @param {string} cwd @param {string} workUnit @param {string} topic @param {boolean} released
 */
function beatActing(cwd, workUnit, topic, released) {
  const phase = sittingIn(workUnit, topic);
  if (phase === null) return;
  (released && phase === 'experiment' ? clearOwnQuietly : beatQuietly)(cwd, workUnit, phase, topic);
}

/** @param {Call} call @param {string[]} argv */
function runExperiment(call, argv) {
  const [command, ...rest] = argv;
  const { cwd } = call;
  try {
    const { opts, flags, positional } = parseArgs(rest, command === 'amend' ? ['struck'] : []);
    const [workUnit, topic, id] = positional;
    if (command === 'create') {
      if (!workUnit || !topic || positional.length !== 2 || !opts.slug) {
        throw new Error('Usage: engine experiment create <work-unit> <topic> --slug <kebab> (--from discussion --problem <file> --question <id> | --parent <E{n}>)');
      }
      const created = createExperiment(cwd, workUnit, topic, { slug: opts.slug, from: opts.from, parent: opts.parent, problem: opts.problem, question: opts.question });
      beatActing(cwd, workUnit, topic, false);
      respond(call, created);
      return;
    }
    if (command === 'conclude' || command === 'abandon') {
      const payload = command === 'conclude' ? opts.verdict : opts.reason;
      if (!workUnit || !topic || !id || positional.length !== 3 || payload === undefined) {
        throw new Error(`Usage: engine experiment ${command} <work-unit> <topic> <id> --${command === 'conclude' ? 'verdict' : 'reason'} <one line>`);
      }
      const result = command === 'conclude'
        ? concludeExperiment(cwd, workUnit, topic, id, { verdict: payload })
        : abandonExperiment(cwd, workUnit, topic, id, { reason: payload });
      beatActing(cwd, workUnit, topic, result.next?.kind !== 'continue');
      respond(call, result);
      return;
    }
    if (command === 'runs') {
      if (!workUnit || !topic || !id || positional.length !== 3 || opts.file === undefined) {
        throw new Error('Usage: engine experiment runs <work-unit> <topic> <id> --file <runs.json>');
      }
      const result = recordRuns(cwd, workUnit, topic, id, { file: opts.file });
      beatActing(cwd, workUnit, topic, false);
      respond(call, result);
      return;
    }
    const steps = { advance: advanceExperiment, approve: approveExperiment, amend: amendExperiment };
    if (Object.hasOwn(steps, command)) {
      if (!workUnit || !topic || !id || positional.length !== 3 || Object.keys(opts).length > 0) {
        throw new Error(`Usage: engine experiment ${command} <work-unit> <topic> <id>${command === 'amend' ? ' [--struck]' : ''}`);
      }
      const result = command === 'amend'
        ? amendExperiment(cwd, workUnit, topic, id, { struck: flags.has('struck') })
        : steps[/** @type {'advance'|'approve'} */ (command)](cwd, workUnit, topic, id);
      beatActing(cwd, workUnit, topic, false);
      respond(call, result);
      return;
    }
    throw new Error('Usage: engine experiment <create|advance|approve|amend|runs|conclude|abandon> <work-unit> <topic> … — its forms: engine help experiment');
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// task — the tracker's verbs through the project's task driver
// (domain/task-verbs.cjs): phase, create, add, type, link, ready, start,
// done, close, list and show, and beside them the build's records, account,
// review and settle (domain/task-account.cjs), settle --phase, a phase review's
// (domain/phase-settlement.cjs), and note (domain/notes.cjs), each
// committing what it wrote to the state branch; worktree, the task's
// worktree laid out for its builder (domain/task-worktree.cjs); and stopped,
// its builder's stop held on the conversation's position (domain/position.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runTask(call, argv) {
  const [command, ...rest] = argv;
  try {
    if (!Object.hasOwn(TASK_VERBS, command)) throw new Error(`Usage: engine task <${Object.keys(TASK_VERBS).join('|')}> … — its forms: engine help task`);
    const { opts, positional } = parseArgs(rest, []);
    respond(call, runTaskVerb(call.cwd, command, positional, opts));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// land — a task's change landed through the project's landing driver
// (domain/landing.cjs): a task's pull request opened and chained into its
// phase's stack, a phase merged whole, and the phases still standing merged
// at finish.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runLand(call, argv) {
  const [command, ...rest] = argv;
  const { cwd } = call;
  try {
    const { opts, positional } = parseArgs(rest);
    const flagless = Object.keys(opts).length === 0;
    const [unit, which] = positional;
    if (command === 'open' && positional.length === 2 && flagless) {
      respond(call, landOpen(cwd, unit, which));
    } else if (command === 'chain' && positional.length === 2 && flagless) {
      respond(call, landChain(cwd, unit, which));
    } else if (command === 'phase' && positional.length === 2 && flagless) {
      respond(call, landPhase(cwd, unit, which));
    } else if (command === 'finish' && positional.length === 1 && flagless) {
      respond(call, landFinish(cwd, unit));
    } else {
      throw new Error(`Usage: ${LAND_USAGE.split('\n').map((line) => `engine ${line}`).join(' | ')}`);
    }
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// brief — a role's brief filled from its records and stored in the calling
// conversation's folder, for the dispatch to carry by its pointer
// (domain/brief.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runBrief(call, argv) {
  if (argv[0] === 'guard') {
    runGuard(call, 'brief guard', argv.slice(1));
    return;
  }
  try {
    respond(call, issueBrief(call.cwd, argv));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// cut — the phase cut written onto a unit's manifest from a file, checked
// against its spec first (domain/cut.cjs); with --migrating, a building
// unit's plan applied whole by the migration (domain/cut-migrating.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runCut(call, argv) {
  const { opts, flags, positional } = parseArgs(argv, ['migrating']);
  try {
    const given = Object.keys(opts).join();
    const migrating = flags.has('migrating');
    if (positional.length !== 1 || !['', 'file'].includes(given) || (given === 'file' && !opts.file) || (migrating && given === '')) {
      throw new Error(`Usage: engine ${CUT_USAGE} | ${MIGRATING_USAGE}`);
    }
    respond(call, migrating ? cutMigrating(call.cwd, positional[0], opts.file) : writeCut(call.cwd, positional[0], opts.file));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// spec — a unit's spec.md landed: checked, traced against the ledger and
// committed (domain/spec-land.cjs); the marks read back from its review
// page stored, answering the comments waiting for Claude
// (domain/spec-review.cjs); and the review page built, its publishing
// recorded, and a re-land's change planned for it (domain/spec-page.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runSpec(call, argv) {
  const [verb, ...rest] = argv;
  const { opts, positional } = parseArgs(rest);
  try {
    if (verb === 'marks') {
      if (positional.length !== 1 || Object.keys(opts).join() !== 'file' || !opts.file) throw new Error(`Usage: engine ${MARKS_USAGE}`);
      respond(call, storeMarks(call.cwd, positional[0], opts.file));
      return;
    }
    if (verb === 'page') {
      if (positional.length !== 1 || Object.keys(opts).length > 0) throw new Error(`Usage: engine ${PAGE_USAGE}`);
      respond(call, buildPage(call.cwd, positional[0]));
      return;
    }
    if (verb === 'published') {
      if (positional.length !== 2 || Object.keys(opts).length > 0) throw new Error(`Usage: engine ${PUBLISHED_USAGE}`);
      respond(call, recordPublished(call.cwd, positional[0], positional[1]));
      return;
    }
    if (verb === 'push') {
      const named = Object.keys(opts);
      if (positional.length !== 1 || !opts.store || named.some((name) => !['reason', 'store', 'from'].includes(name))) throw new Error(`Usage: engine ${PUSH_USAGE}`);
      respond(call, pushPage(call.cwd, positional[0], { store: opts.store, reason: opts.reason, from: opts.from }));
      return;
    }
    if (verb !== 'land' || positional.length !== 1 || Object.keys(opts).length > 0) throw new Error(`Usage: engine ${SPEC_USAGE}`);
    respond(call, landSpec(call.cwd, positional[0]));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// checklist — a closing point's checklist shown, an item marked done or
// skipped with its reason, and the checklist closed (domain/checklist.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runChecklist(call, argv) {
  const [verb, ...rest] = argv;
  const { opts, flags, positional } = parseArgs(rest, CHECKLIST_BOOLEANS);
  try {
    respond(call, runChecklistVerb(call.cwd, verb, positional, opts, flags));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// decided — the person's yes at a topic's decided gate, a candidate struck
// from its screen or its strike undone, and a feature's topic closed into
// its spec (domain/decided.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runDecided(call, argv) {
  const { opts, flags, positional } = parseArgs(argv, ['page']);
  try {
    const answer = runDecidedVerb(call.cwd, positional, opts, flags);
    // The yes, and a feature's close into its spec, release the topic's
    // slot, as a conclusion does.
    if (positional[0] === 'yes' || positional[0] === 'stage') clearQuietly(call.cwd, positional[1], 'discussion', positional[2]);
    respond(call, answer);
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// start-this-work, approve-map — the person's yes at discovery's two
// authority gates (domain/start-this-work.cjs, domain/approve-map.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runStartThisWork(call, argv) {
  try {
    respond(call, runStartThisWorkVerb(call.cwd, argv));
  } catch (err) {
    failJson(call, err);
  }
}

/** @param {Call} call @param {string[]} argv */
function runApproveMap(call, argv) {
  try {
    respond(call, runApproveMapVerb(call.cwd, argv));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// sweep — the sweep's report taken in once, before the spec: its messages
// sent, the sweep taken recorded, its candidates staged
// (domain/sweep-take.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runSweep(call, argv) {
  try {
    respond(call, runSweepVerb(call.cwd, argv));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// ready-to-build — the person's pick at the spec's gate, concluding the spec
// and beginning the build in the position picked (domain/ready-to-build.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runReadyToBuild(call, argv) {
  const { opts, positional } = parseArgs(argv);
  try {
    respond(call, runReadyToBuildVerb(call.cwd, positional, opts));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// verify — a scenario of the cut run through the verify setup and its run
// recorded, a bugfix's reproducing test run on the unfixed code, the setup
// recorded once it runs end to end, and the mutation tool run over a
// phase's lines (domain/verify.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runVerify(call, argv) {
  const { opts, flags, positional } = parseArgs(argv, [...VERIFY_FLAGS]);
  try {
    respond(call, runVerifyVerb(call.cwd, positional, opts, flags));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// environment — the project's environment setup shown, a part of it set, the
// person's yes recorded, and what cannot run at once recorded as a build
// learns it (domain/environment-verbs.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runEnvironment(call, argv) {
  const [verb, ...args] = argv;
  try {
    respond(call, runEnvironmentVerb(call.cwd, verb, args, call.stdin));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// drivers — the project's drivers checked against the tools they need, and
// either driver changed (domain/drivers-verbs.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runDrivers(call, argv) {
  const [verb, ...args] = argv;
  try {
    respond(call, runDriversVerb(call.cwd, verb, args));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// review — a round of the review phase recorded, with its report and its
// checks (domain/review-round.cjs); a later round's areas named, and the
// working tree taken as it is (domain/review-verbs.cjs) or put back
// (domain/review-tree.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runReview(call, argv) {
  const { opts, positional } = parseArgs(argv);
  try {
    respond(call, runReviewVerb(call.cwd, positional, opts));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// finish — the person's yes at finish, landing every phase still standing
// and completing the unit (domain/finish.cjs), then, but for a quick-fix,
// the line said in the start menu's place (domain/receipts.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runFinish(call, argv) {
  const { opts, positional } = parseArgs(argv);
  try {
    const answered = runFinishVerb(call.cwd, positional, opts);
    respondWithReceipt(call, answered, finishedOf(call.cwd, /** @type {{unit: string}} */ (answered)));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// quick-fix — a quick-fix's short record of a fix, written into its
// summary.md, committed and indexed (domain/quick-fix-record.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runQuickFix(call, argv) {
  const { opts, positional } = parseArgs(argv);
  try {
    respond(call, runQuickFixVerb(call.cwd, positional, opts));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// scratch — a reviewer's scratch worktree laid out and taken apart
// (domain/scratch.cjs). It writes no state.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runScratch(call, argv) {
  const { opts, positional } = parseArgs(argv);
  try {
    respond(call, runScratchVerb(call.cwd, positional, opts));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// measures — the measures read over the projects named
// (domain/measures.cjs): review findings per phase, and bugs found after
// review beside them. A read.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runMeasures(call, argv) {
  const { opts, lists, positional } = parseArgs(argv, [], ['project']);
  try {
    respond(call, runMeasuresVerb(call.cwd, positional, opts, lists));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// board — the board's view model, read for the gate mod's pane and
// banner (domain/board.cjs). A read: it writes nothing, the conversation's
// mark among it.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runBoard(call, argv) {
  const { opts, positional } = parseArgs(argv);
  try {
    respond(call, boardOf(call.cwd, positional, opts));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// migrate — a directive of the migration checked, the checks before the
// reshape's move recorded made, and what the migration review reads
// (domain/directives.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runMigrate(call, argv) {
  try {
    respond(call, runMigrateVerb(call.cwd, argv));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// inbox — archive / restore / delete one or more inbox items as a single
// transaction: strict path validation, file moves (or git rm), one scoped
// commit for the whole set, its receipt after its JSON (domain/receipts.cjs);
// close, the same archive recording who closed each; file, the review
// phase's out-of-scope finding filed with the ledger's call that filed it;
// and capture, the keep skill's line into the inbox (domain/inbox-capture.cjs).
// ---------------------------------------------------------------------------

/** Each inbox move by its command: the transaction, and the receipt drawn from its answer. @type {Record<string, [(cwd: string, paths: string[]) => any, (cwd: string, answered: any) => string]>} */
const INBOX_MOVES = {
  archive: [archiveItems, archivedReceipt],
  restore: [restoreItems, restoredReceipt],
  delete: [deleteItems, deletedReceipt],
};

const INBOX_USAGE = `Usage: engine inbox <archive|restore|delete> <path> [<path> …] | engine inbox close <work-unit|none> <path> [<path> …] | engine inbox file <work-unit> --file <item.json> | engine ${CAPTURE_USAGE}`;

/** @param {Call} call @param {string[]} argv */
function runInbox(call, argv) {
  const [command, ...paths] = argv;
  try {
    const { cwd } = call;
    if (command === 'capture') {
      const { opts, positional } = parseArgs(paths);
      if (positional.length !== 1 || Object.keys(opts).some((key) => key !== 'project' || !opts[key])) throw new Error(INBOX_USAGE);
      const { response, receipt } = captureItem(cwd, positional[0], call.stdin(), opts.project);
      respond(call, response);
      respondSections(call, receipt);
      return;
    }
    if (command === 'close') {
      const [unit, ...closing] = paths;
      if (closing.length === 0) throw new Error(INBOX_USAGE);
      respond(call, closeItems(cwd, unit, closing));
      return;
    }
    if (command === 'file') {
      const { opts, positional } = parseArgs(paths);
      if (positional.length !== 1 || typeof opts.file !== 'string' || Object.keys(opts).length !== 1) throw new Error(INBOX_USAGE);
      respond(call, fileItem(cwd, positional[0], opts.file));
      return;
    }
    if (!Object.hasOwn(INBOX_MOVES, command) || paths.length === 0) throw new Error(INBOX_USAGE);
    const [moved, receipt] = INBOX_MOVES[command];
    const answered = moved(cwd, paths);
    respondWithReceipt(call, answered, receipt(cwd, answered));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// brownfield, walkthrough — the project's two one-time records
// (domain/brownfield.cjs, domain/walkthrough.cjs). Each answers a question
// the start skill asks once, writes one field on the project manifest, and
// commits it confined in the same call.
// ---------------------------------------------------------------------------

const BROWNFIELD_USAGE = 'Usage: engine brownfield record <native|skipped|accepted|completed>';

/**
 * `brownfield record <native|skipped|accepted|completed>` — the brownfield
 * offer's answer, written and committed in one confined transaction.
 * @param {Call} call @param {string[]} argv
 */
function runBrownfield(call, argv) {
  const [command, ...rest] = argv;
  const { cwd } = call;
  try {
    if (command === 'record') {
      if (rest.length !== 1) throw new Error(BROWNFIELD_USAGE);
      const [answer] = rest;
      respond(call, answer === 'completed' ? brownfield.recordBrownfield(cwd, answer) : startAnswer(() => brownfield.recordBrownfield(cwd, answer)));
      return;
    }
    throw new Error(BROWNFIELD_USAGE);
  } catch (err) {
    failJson(call, err);
  }
}

const WALKTHROUGH_USAGE = 'Usage: engine walkthrough record <walked|skipped>';

/**
 * `walkthrough record <walked|skipped>` — the answer to the start skill's
 * one-time offer, written and committed in one confined transaction.
 * @param {Call} call @param {string[]} argv
 */
function runWalkthrough(call, argv) {
  const [command, ...rest] = argv;
  const { cwd } = call;
  try {
    if (command === 'record') {
      if (rest.length !== 1) throw new Error(WALKTHROUGH_USAGE);
      respond(call, startAnswer(() => walkthrough.recordWalkthrough(cwd, rest[0])));
      return;
    }
    throw new Error(WALKTHROUGH_USAGE);
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// roadmap — the product-roadmap layer on the project manifest
// (domain/roadmap.cjs): horizons + items — ideas at capability grain, a bug
// or a quick-fix one fix each — lifecycle by join. Every mutation is one
// transaction under the project lock with its own pathspec commit of the
// project manifest — no work-unit cadence covers it, and a park fired
// mid-session must be durable immediately. `state` is the derived read every
// consumer shares. A pull forward prints its topic's receipt after the JSON
// (domain/receipts.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runRoadmap(call, argv) {
  const [command, ...rest] = argv;
  const { cwd } = call;
  try {
    if (command === 'state') {
      if (rest.length !== 0) throw new Error('Usage: engine roadmap state');
      respond(call, roadmap.roadmapState(cwd));
      return;
    }
    if (command === 'horizon') {
      const [sub, ...hrest] = rest;
      const { opts, positional } = parseArgs(hrest);
      /** @type {number|undefined} */
      let position;
      if (opts.position !== undefined) {
        position = parseInt(opts.position, 10);
        if (!Number.isInteger(position)) throw new Error(`--position must be a number (got "${opts.position}")`);
      }
      if (sub === 'add') {
        if (positional.length !== 1) throw new Error('Usage: engine roadmap horizon add <name> [--position <n>]');
        respond(call, roadmap.addHorizon(cwd, positional[0], { position }));
      } else if (sub === 'rename') {
        if (positional.length !== 2) throw new Error('Usage: engine roadmap horizon rename <old> <new>');
        respond(call, roadmap.renameHorizon(cwd, positional[0], positional[1]));
      } else if (sub === 'reorder') {
        if (positional.length === 0) throw new Error('Usage: engine roadmap horizon reorder <name> [<name> …] (the complete order)');
        respond(call, roadmap.reorderHorizons(cwd, positional));
      } else if (sub === 'merge') {
        if (positional.length !== 1 || !opts.into) throw new Error('Usage: engine roadmap horizon merge <from> --into <to>');
        respond(call, roadmap.mergeHorizons(cwd, positional[0], opts.into));
      } else if (sub === 'split') {
        if (positional.length !== 1 || !opts.new || !opts.items) {
          throw new Error('Usage: engine roadmap horizon split <name> --new <name> --items <a,b,…> [--position <n>]');
        }
        const items = opts.items.split(',').map((s) => s.trim()).filter((s) => s !== '');
        respond(call, roadmap.splitHorizon(cwd, positional[0], { newName: opts.new, items, position }));
      } else if (sub === 'remove') {
        if (positional.length !== 1) throw new Error('Usage: engine roadmap horizon remove <name>');
        respond(call, roadmap.removeHorizon(cwd, positional[0]));
      } else {
        throw new Error('Usage: engine roadmap horizon <add|rename|reorder|merge|split|remove> … — its forms: engine help roadmap horizon');
      }
      return;
    }
    const { opts, flags, lists, positional } = parseArgs(rest, ['force-dismissed'], ['source']);
    if (command === 'add') {
      // Strict positional count: an unquoted summary would spill into
      // positionals and silently truncate the text — refuse instead.
      if (positional.length !== 1) {
        throw new Error('Usage: engine roadmap add <name> --horizon <h> --summary <text> [--kind <idea|bug|quick-fix>] [--origin <tag>] [--source <path> …]');
      }
      respond(call, roadmap.addRoadmapItem(cwd, positional[0], {
        horizon: opts.horizon,
        summary: opts.summary,
        kind: opts.kind,
        origin: opts.origin,
        sources: lists.source || [],
      }));
    } else if (command === 'add-batch') {
      if (positional.length !== 0 || !opts.file) throw new Error('Usage: engine roadmap add-batch --file <items.json>');
      let parsed;
      try {
        parsed = JSON.parse(fs.readFileSync(path.resolve(cwd, opts.file), 'utf8'));
      } catch (err) {
        throw new Error(`roadmap add-batch: cannot read payload: ${err instanceof Error ? err.message : String(err)}`);
      }
      respond(call, roadmap.addRoadmapItemsBatch(cwd, parsed));
    } else if (command === 'edit') {
      if (positional.length !== 1 || opts.summary === undefined) {
        throw new Error('Usage: engine roadmap edit <name> --summary <text>');
      }
      respond(call, roadmap.editRoadmapItem(cwd, positional[0], { summary: opts.summary }));
    } else if (command === 'rename') {
      if (positional.length !== 2) throw new Error('Usage: engine roadmap rename <old> <new>');
      respond(call, roadmap.renameRoadmapItem(cwd, positional[0], positional[1]));
    } else if (command === 'move') {
      if (positional.length !== 1 || !opts.horizon || (opts.then !== undefined && opts.from === undefined)) throw new Error(`Usage: engine ${ROADMAP_MOVE_USAGE}`);
      if (opts.from === undefined) {
        respond(call, roadmap.moveRoadmapItem(cwd, positional[0], opts.horizon));
      } else {
        putBackBy(opts.from);
        const asking = stillToAsk(opts.then);
        respond(call, { ...roadmap.moveRoadmapItem(cwd, positional[0], opts.horizon), next: putBackNext(cwd, opts.from, asking) });
      }
    } else if (command === 'archive') {
      if (positional.length !== 1) throw new Error('Usage: engine roadmap archive <name>');
      respond(call, roadmap.archiveRoadmapItem(cwd, positional[0]));
    } else if (command === 'pull-forward') {
      if (positional.length !== 1 || !opts.into) {
        throw new Error('Usage: engine roadmap pull-forward <name> --into <epic> [--force-dismissed]');
      }
      const pulled = roadmap.pullForwardItem(cwd, positional[0], { into: opts.into, forceDismissed: flags.has('force-dismissed') });
      respondWithReceipt(call, pulled, topicReceiptOf(cwd, 'restore', opts.into, /** @type {{topic: string}} */ (pulled)));
    } else {
      throw new Error('Usage: engine roadmap <state|add|add-batch|edit|rename|move|archive|pull-forward|horizon> … — its forms: engine help roadmap');
    }
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// agent — the background-agent lifecycle store (domain/agent-state.cjs).
// The write verbs address the session's own topic — dispatching and walking
// its own agents' findings — so every one heartbeats. `scan` is a read,
// reachable for any topic, so it refreshes an owned hold only.
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runAgent(call, argv) {
  const [command, ...rest] = argv;
  try {
    const { opts, flags, lists, positional } = parseArgs(rest, ['clean', 'final'], ['label']);
    const [workUnit, phase, topic, id, finding] = positional;
    const { cwd } = call;
    /** @param {object} result */
    const answer = (result) => {
      beatQuietly(cwd, workUnit, phase, topic);
      respond(call, result);
    };
    if (command === 'dispatch') {
      if (!workUnit || !phase || !topic || positional.length !== 3 || !opts.kind) {
        throw new Error('Usage: engine agent dispatch <work-unit> <phase> <topic> --kind <kind> [--label <slug> …] [--set <NNN>] [--final]');
      }
      answer(agentState.dispatchAgent(cwd, workUnit, phase, topic, { kind: opts.kind, labels: lists.label || [], set: opts.set, final: flags.has('final') }));
      return;
    }
    if (command === 'scan') {
      if (!workUnit || !phase || !topic || positional.length !== 3) {
        throw new Error('Usage: engine agent scan <work-unit> <phase> <topic>');
      }
      const scanned = agentState.scanAgents(cwd, workUnit, phase, topic);
      refreshQuietly(cwd, workUnit, phase, topic);
      respond(call, scanned);
      return;
    }
    if (command === 'ack') {
      const hasFindings = opts.findings !== undefined;
      if (!workUnit || !phase || !topic || !id || positional.length !== 4 || hasFindings === flags.has('clean')) {
        throw new Error('Usage: engine agent ack <work-unit> <phase> <topic> <id> (--findings <F1,F2,…> | --clean)');
      }
      const findings = hasFindings ? opts.findings.split(',').map((f) => f.trim()) : [];
      answer(agentState.ackAgent(cwd, workUnit, phase, topic, id, { findings }));
      return;
    }
    if (command === 'incorporate') {
      if (!workUnit || !phase || !topic || !id || positional.length !== 4) {
        throw new Error('Usage: engine agent incorporate <work-unit> <phase> <topic> <id>');
      }
      answer(agentState.incorporateAgent(cwd, workUnit, phase, topic, id));
      return;
    }
    if (command === 'surface') {
      if (!workUnit || !phase || !topic || !id || !finding || positional.length !== 5 || (opts.replaces === undefined) !== (opts.reason === undefined)) {
        throw new Error('Usage: engine agent surface <work-unit> <phase> <topic> <id> <finding>[,<finding>…] [--replaces <decision> --reason <reason> | --question <question>]');
      }
      answer(agentState.surfaceFinding(cwd, workUnit, phase, topic, id, finding, opts.replaces === undefined ? undefined : { decision: opts.replaces, reason: opts.reason }, opts.question));
      return;
    }
    throw new Error('Usage: engine agent <dispatch|scan|ack|surface|incorporate> <work-unit> <phase> <topic> … — its forms: engine help agent');
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// boot — the entry pipeline: a git below the engine's floor, or none, stops
// it first, then a folder in no git repository; the state put in place and
// caught up (a lost state, or a merge waiting on a pick, stops it), or left
// to the reshape's migration, whose guard's refusal stops it; migrations
// (hard error on failure; the checks the chain before the reshape handed
// back stop it before the move, a directive not yet done stops it, carried
// on by this session or another, and the reshape waiting on its commit
// stops it at finish), knowledge check (failure reports not-ready), and
// when ready the keyword side brought in line, compacted and the vector
// fill launched (warn-don't-block); then where the start goes, from the
// person's words on stdin — none, or nothing but blanks, the bare command —
// so quoting never breaks them. `--start-again` is the person's yes at the
// lost-state stop.
// ---------------------------------------------------------------------------

const BOOT_USAGE = 'Usage: engine boot [--start-again]   (the person\'s words on stdin)';

/** @param {Call} call @param {string[]} argv */
function runBoot(call, argv) {
  try {
    if (argv.length > 1 || (argv.length === 1 && argv[0] !== '--start-again')) throw new Error(BOOT_USAGE);
    respond(call, boot(call.cwd, { startAgain: argv.length === 1, words: call.stdin() }));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// github-rule, github-squash — the person's answer to setup's offer of the
// rule on GitHub against deleting or force-pushing the state branch, and of
// the squash default the landing needs (domain/github-setup.cjs).
// ---------------------------------------------------------------------------

/**
 * A verb answering one of setup's offers on GitHub.
 * @param {string} verb @param {(cwd: string, answer: string) => Record<string, unknown>} answer
 * @returns {(call: Call, argv: string[]) => void}
 */
const answeringGithub = (verb, answer) => (call, argv) => {
  try {
    if (argv.length !== 1) throw new Error(`Usage: engine ${verb} <yes|no>`);
    respond(call, answer(call.cwd, argv[0]));
  } catch (err) {
    failJson(call, err);
  }
};

const runGithubRule = answeringGithub('github-rule', answerGithubRule);
const runGithubSquash = answeringGithub('github-squash', answerGithubSquash);

// ---------------------------------------------------------------------------
// gate — the person's answer at a gate, logged to the trust log by the
// gate's name and answered with what the row leads to (domain/gate.cjs);
// free text, `--typed` alone, with the person's words on stdin.
// ---------------------------------------------------------------------------

const GATE_USAGE = 'Usage: engine gate <name> (--pick <key> | --typed [<key>])   (free text\'s words on stdin)';

/**
 * The answer a call gives: a row picked, a typed row, or free text, its
 * words on stdin.
 * @param {Record<string, any>} opts @param {() => string} stdin
 * @returns {import('./domain/gate.cjs').Answer}
 */
function gateAnswer(opts, stdin) {
  if ('pick' in opts) return { pick: opts.pick };
  return opts.typed === undefined ? { words: stdin() } : { typed: opts.typed };
}

/** @param {Call} call @param {string[]} argv */
function runGate(call, argv) {
  try {
    const { opts, positional } = parseArgs(argv);
    const name = positional.join(' ');
    const [answer, ...others] = Object.keys(opts);
    if (name === '' || others.length > 0 || (answer !== 'pick' && answer !== 'typed') || (answer === 'pick' && !opts.pick)) throw new Error(GATE_USAGE);
    respond(call, answerGate(call.cwd, name, gateAnswer(opts, call.stdin)));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// raise — a call Claude has a lean on, answering a question or replacing a
// decision, put through the decision point and, where it asks, sealed in the
// conversation and drawn (domain/raise.cjs, its screen
// domain/projections/raise.cjs) — in a topic's discussion put in the talk,
// its ways answered for Claude to say — or, where it proceeds, landed as
// Claude's, or, where it checks, nothing drawn — answering once its rows'
// one-decision checks have; with --fact, a fact only the person holds, always
// sealed and drawn; in the build, parking its task where it asks; `show`
// draws a sealed raise again; `answer` records the person's answer to it, a
// keep of the decision among them; `draw` raises a question waiting in the
// build, `aside` sets questions aside and `waiting` lists a unit's
// (domain/questions.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
async function runRaiseDraw(call, argv) {
  try {
    const drawn = await drawRaise(call.cwd, argv, call.stdin);
    if (drawn.decision === 'proceed') {
      respond(call, { decision: drawn.decision, reason: drawn.reason, always: drawn.always, ...drawn.landed });
      return;
    }
    if ('parked' in drawn) {
      respond(call, drawn);
      return;
    }
    if (drawn.decision === 'check') {
      respond(call, { decision: drawn.decision, reason: drawn.reason, always: drawn.always, ...(drawn.warnings.length > 0 ? { warnings: drawn.warnings } : {}) });
      return;
    }
    const { decision, reason, always, seal, redrawn, warnings } = drawn;
    const said = { decision, reason, always, raise: seal.id, redrawn, ...(warnings.length > 0 ? { warnings } : {}) };
    if (seal.talk) {
      respond(call, { ...said, ...talkedRaise(seal) });
      return;
    }
    const screen = raiseScreenOf(call.cwd, seal);
    respond(call, said);
    respondSections(call, screen);
  } catch (err) {
    failJson(call, err);
  }
}

/** @param {Call} call @param {string[]} argv */
function runRaiseShow(call, argv) {
  const { seal, technical } = showRaise(argv);
  if (seal.talk) {
    respond(call, { raise: seal.id, ...talkedRaise(seal, { technical }) });
    return;
  }
  const screen = raiseScreenOf(call.cwd, seal, { technical });
  respond(call, { raise: seal.id });
  respondSections(call, screen);
}

/** @param {Call} call @param {string[]} argv */
function runRaiseDrawParked(call, argv) {
  const { seal, redrawn, warnings } = drawParked(call.cwd, argv);
  const screen = raiseScreenOf(call.cwd, seal);
  const { number, tasks } = /** @type {import('./domain/questions.cjs').Parks} */ (seal.parks);
  respond(call, { raise: seal.id, question: numbered(number), parks: tasks, redrawn, ...(warnings.length > 0 ? { warnings } : {}) });
  respondSections(call, screen);
}

/** @param {Call} call @param {string[]} argv */
function runRaiseAnswer(call, argv) {
  const { answered, screen } = answerRaise(call.cwd, argv, call.stdin);
  respond(call, answered);
  if (screen !== null) respondSections(call, screen);
}

/** @param {Call} call @param {string[]} argv @returns {void|Promise<void>} */
function runRaise(call, argv) {
  if (raiseWaits(argv)) return runRaiseDraw(call, argv);
  const [sub, ...rest] = argv;
  try {
    if (sub === 'answer') runRaiseAnswer(call, rest);
    else if (sub === 'draw') runRaiseDrawParked(call, rest);
    else if (sub === 'aside') respond(call, asideQuestions(call.cwd, rest));
    else if (sub === 'waiting') respond(call, waitingQuestions(call.cwd, rest));
    else runRaiseShow(call, rest);
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// state-merge — the person's pick at the state merge's stop, which boot's
// catch-up leaves where both clones changed a manifest field
// (domain/state-merge.cjs).
// ---------------------------------------------------------------------------

/** @param {Call} call @param {string[]} argv */
function runStateMerge(call, argv) {
  try {
    respond(call, stateMergeCommand(call.cwd, argv));
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// commit — the scoped commit helper. Every form computes a pathspec and
// commits confined to it. The state's forms commit on the state branch: the
// work unit, the inbox, the product's conversation (`--product`), the whole
// state, one topic's artifacts (`--topic`), a unit's discovery
// (`--discovery`). The code tree's commit on the branch checked out:
// declared code paths (`--paths`), for the task in flight (`--task`). One
// form makes one commit on each side: the migration review (`--migrations`),
// the state and the files Agentic Workflows owns in the code tree. A clean scope
// is fine: {committed: null}, and for `--paths`, whose commits are listed per
// repo, {committed: []}.
// ---------------------------------------------------------------------------

// Per-phase artifact pathspecs for `commit --topic` — the paths a topic's
// session writes, joined with the work-unit manifest at the call site. The
// phases a topic is talked through carry its mailbox, so a message it
// answered rides the same commit.
const TOPIC_COMMIT_ARTIFACTS = /** @type {Record<string, (wu: string, topic: string) => string[]>} */ ({
  experiment: (wu, t) => [seriesDir(wu, t)],
  discussion: (wu, t) => [topicLog(wu, t), mailboxDir(wu, t)],
  investigation: (wu, t) => [topicLog(wu, t), mailboxDir(wu, t)],
});

// A topic whose item reads one of these is finished: nothing further a
// session does to it is work on a live topic, so its commits release the slot
// rather than hold it. The schema's terminal set plus the conclusion — derived
// so a status added there can never be missed here.
const TERMINAL_TOPIC_STATUSES = ['completed', ...TERMINAL_STATUSES];

/**
 * A phase item straight off disk, or null when there is none — a direct read,
 * because the beat/clear decision must cost nothing and must never fail a
 * commit that has already landed.
 * @param {string} cwd @param {string} wu @param {string} phase @param {string} topic
 * @returns {Record<string, unknown>|null}
 */
function topicItem(cwd, wu, phase, topic) {
  try {
    const manifest = JSON.parse(fs.readFileSync(statePath(cwd, wu, 'manifest.json'), 'utf8'));
    const item = manifest?.phases?.[phase]?.items?.[topic];
    return item && typeof item === 'object' ? item : null;
  } catch {
    return null;
  }
}

/**
 * The phase item's recorded status, or null when the item or the field is
 * absent.
 * @param {string} cwd @param {string} wu @param {string} phase @param {string} topic
 * @returns {string|null}
 */
function topicStatus(cwd, wu, phase, topic) {
  const status = topicItem(cwd, wu, phase, topic)?.status;
  return typeof status === 'string' ? status : null;
}

/**
 * Validate one declared code path. Code has no layout to derive a pathspec
 * from, so the paths are Claude's to name — each taken literally, so a
 * routing file (`app/[id]/page.tsx`) is that file and never a pattern — and
 * every one is checked before anything is staged: never one of Agentic Workflows' artifacts,
 * which has a derived scope of its own, inside the code root, and
 * committable in the repo that owns it.
 * @param {string} cwd @param {import('./kernel/repos.cjs').Repo[]} repos @param {string} given
 * @returns {string} the path as the code root names it
 */
function codePathSpec(cwd, repos, given) {
  if (given === '' || given === '-') throw new Error(`commit --paths: "${given}" is not a path`);
  const abs = path.resolve(cwd, given);
  if (insideState(cwd, abs)) {
    throw new Error(`commit --paths: "${given}" is in Agentic Workflows' state — it commits by its own scope (--topic/--discovery)`);
  }
  const rel = path.relative(codeRoot(cwd), abs);
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`commit --paths: "${given}" resolves outside the project`);
  }
  const spec = rel.split(path.sep).join('/');
  assertCommittable(repos, spec, given);
  return spec;
}

/**
 * Check a code path in the repo that owns it, so no repo commits while
 * another's path was always going to fail. On disk or in the index, git
 * there must stage it. Otherwise its deletion must be staged — what a
 * `git mv` or `git rm` leaves behind, which the commit door accepts, or the
 * vanished side of a rename cannot be named and the commit lands half a
 * move — or be the repo's HEAD commit's own: an earlier run of the same call
 * landed it before another repo failed, so re-running the call is its retry,
 * with nothing left to commit there.
 * @param {import('./kernel/repos.cjs').Repo[]} repos @param {string} spec @param {string} given
 */
function assertCommittable(repos, spec, given) {
  const repo = repoOf(repos, spec);
  const own = repoPath(repo, spec);
  if (stageableSpecs(repo.path, [own]).length > 0) {
    if (addRefused(repo.path, own, repo.heldOut)) {
      throw new Error(`commit --paths: git in ${repoName(repo)} refuses to stage "${given}" (an ignore rule, or a path beyond a symbolic link)`);
    }
  } else if (!hasStagedDeletions(repo.path, own) && !deletedAtHead(repo.path, own)) {
    throw new Error(`commit --paths: "${given}" is neither on disk nor tracked`);
  }
}

/**
 * Check a repo the code commit would commit in. No merge, cherry-pick,
 * revert or rebase may be in progress there: the commit would take on its
 * state. And it must be on a branch: a commit on a detached HEAD is orphaned
 * by the next checkout there. The operation is asked first, as a rebase
 * detaches HEAD while it runs. Nor may it have the state branch checked out
 * (4.9.3). A merge in progress is the one the commit finishes, its group's
 * paths staging what still conflicts.
 * @param {import('./kernel/repos.cjs').Repo} repo @param {string[]} paths as the repo names them
 */
function assertCommitsHere(repo, paths) {
  const open = operationInProgress(repo.path);
  if (open !== null && open.marker === 'MERGE_HEAD') {
    const left = unmergedPast(repo.path, paths);
    if (left.length > 0) throw new Error(`commit --paths: the merge in progress in ${repoName(repo)} still conflicts in ${left.join(', ')} — resolve each and name it, then run the commit again`);
  } else if (open !== null) {
    const ending = open.marker === 'REVERT_HEAD' ? 'end it there with `git revert --quit`, which keeps its change' : 'finish or abort it there';
    throw new Error(`commit --paths: ${open.operation} is in progress in ${repoName(repo)} (${open.marker}) — ${ending}, then run the commit again`);
  }
  if (!onBranch(repo.path)) {
    throw new Error(`commit --paths: ${repoName(repo)} is on a detached HEAD — check out a branch there, then run the commit again`);
  }
  if (onStateBranch(repo.path)) throw new Error(`commit --paths: ${repoName(repo)} ${STATE_BRANCH_HELD}`);
}

/**
 * @typedef {{task?: string, checks?: import('./domain/commit-task.cjs').CheckRun[], warnings?: string[]}} CodeCommitTask
 * @typedef {{committed: {repo: string, sha: string}[], left_dirty: string[], note?: string} & CodeCommitTask} CodeCommitted
 */

/**
 * The project's repos and the code commit's share of the declared paths in
 * each, every path and every repo checked before any repo commits, a merge
 * in progress among them (`assertCommitsHere`).
 * @param {string} cwd @param {string[]} paths
 */
function checkedGroups(cwd, paths) {
  const read = projectRepos(cwd);
  const { repos, links } = linksHeldOut(read);
  const groups = commitGroups(repos, paths.map((p) => codePathSpec(cwd, repos, p)));
  groups.forEach(({ repo, paths: own }) => {
    const linked = own.filter((p) => links.get(repo.dir)?.includes(p));
    if (linked.length > 0) {
      throw new Error(`commit --paths: ${linked.map((p) => `"${p}"`).join(', ')} in ${repoName(repo)} ${linked.length === 1 ? 'is a link' : 'are links'} the worktree's preparation made, as worktree.symlinkDirectories names, never the work's — leave ${linked.length === 1 ? 'it' : 'them'} out`);
    }
    refuseStagedHeldOut(read, /** @type {import('./kernel/repos.cjs').Repo} */ (read.find(({ dir }) => dir === repo.dir)));
    assertCommitsHere(repo, own);
  });
  return { repos, groups };
}

/**
 * Refuse a commit in `repo` while its index holds what the door never
 * commits, by either route (`stagedHeldOut`), naming how to unstage it.
 * @param {import('./kernel/repos.cjs').Repo[]} repos @param {import('./kernel/repos.cjs').Repo} repo
 */
function refuseStagedHeldOut(repos, repo) {
  const held = stagedHeldOut(repos, repo);
  if (held.length === 0) return;
  const named = held.map(({ path: name, what }) => `${name}, ${what}`).join('; and ');
  const unstage = `git${repo.dir === '' ? '' : ` -C ${quoted(repo.dir)}`} restore --staged -- ${held.map(({ path: name }) => quoted(name)).join(' ')}`;
  throw new Error(`commit --paths: the index in ${repoName(repo)} holds ${named}, which the door never commits — unstage ${held.length === 1 ? 'it' : 'them'}, \`${unstage}\`, then run the commit again`);
}

/**
 * The code commit's answer: the commits made, with what the project's repos
 * still hold. `left_dirty` is the backstop for a forgotten path — every
 * tracked modification and untracked file left in the code (the state is
 * never code dirt).
 * @param {import('./kernel/repos.cjs').Repo[]} repos @param {{repo: string, sha: string}[]} committed @param {CodeCommitTask} [more]
 * @returns {CodeCommitted}
 */
function codeCommitted(repos, committed, more = {}) {
  /** @type {CodeCommitted} */
  const result = { committed, left_dirty: codeChanges(repos).map((e) => e.path), ...more };
  if (committed.length === 0) result.note = 'nothing to commit';
  return result;
}

/**
 * The code commit for a task in flight in the calling conversation
 * (domain/commit-task.cjs): the task and the paths checked, then the
 * project's checks run — before any lock is taken — then, for a
 * quick-fix's task, each nested repo it commits in recorded in the unit's
 * state (domain/commit-task.cjs, `recordWork`), then the paths, each
 * committed confined in the repo that owns it under that repo's commit
 * lock, under a message naming the
 * task — a merge in progress in a repo, the chain's tip merged back onto the
 * task's branch, finished there with them its resolution, every conflict
 * named. Answers the task's id, each check run, and what the record's
 * state commit warned of.
 * @param {string} cwd @param {string[]} paths @param {string} message @param {string} unit @param {string} given
 */
function commitTaskPaths(cwd, paths, message, unit, given) {
  const { ref, manifest } = inFlightTask(cwd, unit, given);
  refuseClockBehind(cwd, ref, manifest);
  const { repos, groups } = checkedGroups(cwd, paths);
  const checks = runChecks(cwd, checksFor(cwd, manifest, ref));
  const warnings = recordWork(cwd, ref, manifest, groups.map(({ repo }) => repo));
  const committed = commitAcrossRepos(groups, workMessage(message, ref, oneLineAdditions(cwd, ref)));
  return codeCommitted(repos, committed, { task: taskId(ref), checks, ...(warnings.length > 0 ? { warnings } : {}) });
}

const COMMIT_USAGE = 'Usage: engine commit <work-unit> -m <message> [--discovery | --state | --topic <phase>/<topic> [--sweep]] | engine commit --paths <file> … -m <message> --task <work-unit> <N.M> | engine commit --state -m <message> | engine commit --inbox -m <message> | engine commit --product -m <message> | engine commit --whole -m <message> | engine commit --migrations -m <message>';

/** @param {Call} call @param {string[]} argv */
function runCommit(call, argv) {
  try {
    /** @type {string|null} */ let workUnit = null;
    /** @type {string|null} */ let message = null;
    /** @type {string|null} */ let topicSpec = null;
    /** @type {string[]} */ const files = [];
    /** @type {string[]} */ const taskSpec = [];
    let paths = false;
    let discovery = false;
    let stateScope = false;
    let inbox = false;
    let whole = false;
    let migrationsScope = false;
    let productScope = false;
    let sweep = false;
    for (let i = 0; i < argv.length; i++) {
      const a = argv[i];
      if (a === '-m' || a === '--message') message = argv[++i];
      else if (a === '--topic') topicSpec = argv[++i];
      else if (a === '--paths') paths = true;
      // The code commit's target: the unit and the task in flight.
      else if (a === '--task') taskSpec.push(argv[++i], argv[++i]);
      else if (a === '--sweep') sweep = true;
      else if (a === '--discovery') discovery = true;
      else if (a === '--state') stateScope = true;
      else if (a === '--inbox') inbox = true;
      else if (a === '--whole') whole = true;
      else if (a === '--migrations') migrationsScope = true;
      else if (a === '--product') productScope = true;
      else if (a.startsWith('-')) throw new Error(`unknown flag "${a}"`);
      else if (paths) files.push(a);
      else if (workUnit === null) workUnit = a;
      else throw new Error(`unexpected argument "${a}"`);
    }
    const { cwd } = call;

    if (paths) {
      // Code commits are the one scope no layout derives (P7): declared,
      // validated, confined, and answered with the residual dirt.
      if (!message || files.length === 0 || topicSpec !== null
          || discovery || stateScope || inbox || whole || migrationsScope || productScope || sweep || workUnit !== null) {
        throw new Error(COMMIT_USAGE);
      }
      const [unit, given] = taskSpec;
      if (taskSpec.length !== 2 || !unit || !given) throw new Error(COMMIT_USAGE);
      respond(call, commitTaskPaths(cwd, files, message, unit, given));
      return;
    }

    // `--state` names two scopes by whether a work unit rides with it: the
    // unit's files only the engine writes and the project's, or the
    // project's and its own `.state` — the retry a verb's pending note names.
    const globalState = stateScope && workUnit === null;
    const scopeCount = [inbox, whole, migrationsScope, productScope, globalState, workUnit !== null].filter(Boolean).length;
    const workUnitFlags = [topicSpec !== null, discovery, stateScope && workUnit !== null].filter(Boolean).length;
    if (!message || scopeCount !== 1 || taskSpec.length > 0 || (workUnitFlags > 0 && workUnit === null) ||
        workUnitFlags > 1 || topicSpec === '' || topicSpec === undefined ||
        (sweep && topicSpec === null)) {
      throw new Error(COMMIT_USAGE);
    }
    /** @type {string|string[]} */ let scope;
    if (globalState) {
      // `.state` — the migrations ledger: project-level bookkeeping
      // written from inside whatever session happened to need it.
      respond(call, stateCommitted(commitStateScoped(cwd, '.state', message, { owned: [null] })));
      return;
    } else if (whole) {
      scope = '.';
    } else if (migrationsScope) {
      // The reviewed migration commit: the whole state, and every path
      // Agentic Workflows owns in the code tree taken as the index records it — a
      // migration may stage a removal there that the working tree cannot
      // show. One commit on each side that changed; the reshape's two while
      // it finishes (domain/migration-commit.cjs).
      const { state, code } = commitMigrations(cwd, message);
      respond(call, bothSides(state, code));
      return;
    } else if (inbox) {
      scope = '.inbox';
    } else if (productScope) {
      // The product's conversation's commit: its session logs, its picture
      // and the project manifest, where its marker and the roadmap are.
      scope = [...PRODUCT_SCOPE];
    } else {
      const wu = /** @type {string} */ (workUnit);
      if (wu === '' || wu.includes('/') || wu.includes('..')) throw new Error(`invalid work unit name "${wu}"`);
      if (!fs.existsSync(statePath(cwd, wu))) {
        throw new Error(`no work unit directory: ${statePath(cwd, wu)}`);
      }
      scope = wu;
      if (topicSpec !== null) {
        // --topic: the action-scoped pathspec commit. `git commit -- <paths>`
        // confines the commit to the topic's artifact paths plus the
        // work-unit manifest — a concurrent session's dirty or staged files
        // are never swept up.
        const parts = topicSpec.split('/');
        const phase = parts[0];
        const topic = parts[1];
        const artifact = Object.hasOwn(TOPIC_COMMIT_ARTIFACTS, phase) ? TOPIC_COMMIT_ARTIFACTS[phase] : undefined;
        if (parts.length !== 2 || !artifact) {
          throw new Error(`commit --topic: expected <phase>/<topic> with phase one of ${Object.keys(TOPIC_COMMIT_ARTIFACTS).join(', ')} — got "${topicSpec}"`);
        }
        if (topic === '' || topic.includes('..')) throw new Error(`invalid topic name "${topic}"`);
        const committed = commitStateScoped(cwd, [`${wu}/manifest.json`, ...artifact(wu, topic)], message);
        // `--sweep` outranks everything. It marks a commit on a topic this
        // session is not working — the conclude sweep's leavings, a
        // foreign-topic delivery's retry, a correction landed in another
        // phase's document — and presence there is somebody else's. Stamping
        // it would manufacture a hold; clearing it would destroy a live
        // peer's.
        //
        // Otherwise the item's own status decides. A terminal item is
        // finished, so every commit that follows its close releases the slot rather than re-taking it
        // until the process dies. Anything else is the session's own cadence
        // commit, and that is its heartbeat.
        if (!sweep) {
          const status = topicStatus(cwd, wu, phase, topic);
          if (status !== null) {
            if (TERMINAL_TOPIC_STATUSES.includes(status)) clearQuietly(cwd, wu, phase, topic);
            else beatQuietly(cwd, wu, phase, topic);
          }
        }
        respond(call, stateCommitted(committed));
        return;
      }
      if (stateScope) {
        // It runs beside live topic sessions whose half-written documents sit
        // in the same work unit; only the engine's verbs write its files, so
        // it takes none of theirs.
        respond(call, stateCommitted(commitStateScoped(cwd, [], message, { owned: [wu, null] })));
        return;
      }
      if (discovery) {
        // --discovery: a unit's discovery commit. Discovery runs beside live
        // discussion sessions, so it slices its own paths — session logs,
        // briefs, the manifest the map lives in.
        respond(call, stateCommitted(commitStateScoped(cwd, discoveryScope(cwd, wu), message)));
        return;
      }
    }
    respond(call, stateCommitted(commitStateScoped(cwd, scope, message)));
  } catch (err) {
    failJson(call, err);
  }
}

/**
 * A state commit's answer: its sha, or nothing to commit, with any push
 * warning.
 * @param {{committed: string|null, warnings: string[]}} state
 * @returns {Record<string, unknown>}
 */
function stateCommitted({ committed, warnings }) {
  /** @type {Record<string, unknown>} */
  const result = committed === null ? { committed: null, note: 'nothing to commit' } : { committed };
  if (warnings.length > 0) result.warnings = warnings;
  return result;
}

/**
 * The answer of a commit made on each side: the state's sha, the code
 * tree's beside it.
 * @param {{committed: string|null, warnings: string[]}} state @param {string|null} code
 * @returns {Record<string, unknown>}
 */
function bothSides(state, code) {
  /** @type {Record<string, unknown>} */
  const result = { ...stateCommitted(state), code_committed: code };
  if (code !== null) delete result.note;
  return result;
}

// ---------------------------------------------------------------------------
// code — the code change, read across every repo in the project
// (domain/code.cjs). `log` and the selecting `diff` take the commits by
// subject prefix. `log` and `status`
// answer the engine's JSON line; the two `diff` forms answer the unified diff
// itself, empty when there is none, read as `git diff` is read. Nothing is
// written.
// ---------------------------------------------------------------------------

const CODE_USAGE = 'Usage: engine code log --subject <prefix> | engine code diff [--subject <prefix>] | engine code status';

/**
 * The commits a `code` call selects, or null where it names none.
 * @param {string[]} args
 * @returns {import('./domain/code.cjs').Selector|null}
 */
function codeSelector(args) {
  const { opts, lists, positional } = parseArgs(args, [], ['subject']);
  const subjects = lists.subject || [];
  if (Object.keys(opts).length > 0 || positional.length > 0 || subjects.length > 1 || subjects.some((value) => !value)) {
    throw new Error(CODE_USAGE);
  }
  return subjects.length === 0 ? null : subjectSelector(subjects[0]);
}

/** @param {Call} call @param {string[]} argv */
function runCode(call, argv) {
  const [command, ...rest] = argv;
  try {
    const selector = codeSelector(rest);
    const { cwd } = call;
    if (command === 'log' && selector !== null) respond(call, codeLog(cwd, selector));
    else if (command === 'diff') call.out(selector === null ? uncommittedDiff(cwd) : selectedDiff(cwd, selector));
    else if (command === 'status' && selector === null) respond(call, codeStatus(cwd));
    else throw new Error(CODE_USAGE);
  } catch (err) {
    failJson(call, err);
  }
}

// ---------------------------------------------------------------------------
// handoff — a move into work (domain/handoff.cjs): the skill and its
// arguments checked against the table, answered in sections like a render
// surface's. Nothing is written.
// ---------------------------------------------------------------------------

/** The forms that name no skill: a topic by its unit and name, and a unit where it stands. @type {Record<string, (cwd: string, args: string[]) => import('./domain/handoff.cjs').Handoff>} */
const HANDOFF_FORMS = { topic: topicHandoff, unit: unitHandoff };

/** @param {Call} call @param {string[]} argv */
function runHandoff(call, argv) {
  const [skill, ...args] = argv;
  try {
    if (skill === undefined) throw new Error(`Usage: engine handoff <skill|/skill> [args …], engine ${TOPIC_HANDOFF_USAGE}, or engine ${UNIT_HANDOFF_USAGE}`);
    respondSections(call, handoffSections(Object.hasOwn(HANDOFF_FORMS, skill) ? HANDOFF_FORMS[skill](call.cwd, args) : resolveHandoff(call.cwd, skill, args)));
  } catch (err) {
    failJson(call, err);
  }
}

const RENDER_FLAGS = ['warn', 'from-system', 'content-only', 'calls', 'sweep', 'page', 'revised', 'alone'];
// The flags a surface takes more than once, each value its own, by surface:
// every other surface takes each flag once.
/** @type {Record<string, string[]>} */
const RENDER_LISTS = { 'migration-guard-stop': ['path'], 'migration-rename-stop': ['unit', 'stopped', 'ref', 'layout'] };

/** The render family's refusal of a surface it does not draw, naming every one it does, its three dev aids among them. */
const RENDER_USAGE = `Usage: engine render <${[...Object.keys(SURFACES), 'signpost', 'tree', 'wrap'].join('|')}> … — its forms: engine help render`;

/** @param {Call} call @param {string[]} argv */
function runRender(call, argv) {
  const [command, ...rest] = argv;
  const { opts, flags, lists, positional } = parseArgs(rest, RENDER_FLAGS, Object.hasOwn(RENDER_LISTS, command) ? RENDER_LISTS[command] : []);
  const width = opts.width !== undefined ? parseInt(opts.width, 10) : WIDTH;

  if (Object.hasOwn(SURFACES, command)) {
    try {
      /** @type {{dotpath: string} & Record<string, string|undefined>} */
      const args = { dotpath: positional[0], item: positional[1], ...opts };
      for (const flag of RENDER_FLAGS) if (flags.has(flag)) args[flag] = '1';
      respondSections(call, renderSurface(call.cwd, command, args, lists));
    } catch (err) {
      failJson(call, err);
    }
    return;
  }

  switch (command) {
    case 'signpost':
      if (!positional.length) die(call, 'Usage: engine render signpost <label> [--style step|substep] [--width N]');
      call.out(signpost(positional.join(' '), { style: /** @type {'step'|'substep'} */ (opts.style) || 'step', width }) + '\n');
      break;
    case 'wrap': {
      if (!positional.length) die(call, 'Usage: engine render wrap <text> [--width N] [--prefix STR]');
      const lines = wrapWithPrefix(positional.join(' '), { width, prefix: opts.prefix || '' });
      call.out(lines.join('\n') + '\n');
      break;
    }
    case 'tree': {
      // Reads a JSON node array from stdin (the data-owner builds it).
      const input = call.stdin();
      call.out(renderTree(JSON.parse(input), opts.width !== undefined ? { width } : {}));
      break;
    }
    default:
      failJson(call, new Error(RENDER_USAGE));
  }
}

// ---------------------------------------------------------------------------
// help — one verb's usage, its forms cut from the engine's whole usage
// (`USAGE`), so the two never part: a form is a line said under the verb's
// name and the deeper lines that carry it on, and a sub-verb's forms are
// those whose second word is it or names it among its alternatives.
// ---------------------------------------------------------------------------

/** @param {string} usage @returns {Map<string, string[][]>} each verb's forms, each form its lines */
function formsByVerb(usage) {
  /** @type {Map<string, string[][]>} */
  const forms = new Map();
  /** @type {string[]} */
  let form = [];
  for (const line of usage.split('\n')) {
    const verb = /^ {2}([a-z][a-z-]*)(?: |$)/.exec(line)?.[1];
    if (verb) {
      form = [line];
      forms.set(verb, [...(forms.get(verb) ?? []), form]);
    } else if (line.startsWith('   ')) {
      form.push(line);
    }
  }
  return forms;
}

const FORMS = formsByVerb(USAGE);

const HELP_USAGE = 'Usage: engine help <verb> [<sub>]';

/** Whether a form is one of the sub-verb's. @param {string[]} form @param {string} sub */
const subVerbOf = ([line], sub) => (line.trim().split(/\s+/)[1] ?? '').replace(/^<|>$/g, '').split('|').includes(sub);

/** @param {Call} call @param {string[]} argv */
function runHelp(call, [verb, sub, ...extra]) {
  const forms = FORMS.get(verb);
  if (!forms || extra.length > 0) failJson(call, new Error(`${HELP_USAGE} — the verbs: ${[...FORMS.keys()].join(', ')}`));
  const shown = sub === undefined ? forms : forms.filter((form) => subVerbOf(form, sub));
  if (shown.length === 0) failJson(call, new Error(`${HELP_USAGE} — ${verb}'s forms: engine help ${verb}`));
  call.out(shown.flat().map((line) => (line.startsWith('   ') ? `     ${line}` : `engine ${line.slice(2)}`)).join('\n') + '\n');
}

/**
 * Every command the engine dispatches, by name.
 * @type {Readonly<Record<string, (call: Call, argv: string[]) => void|Promise<void>>>}
 */
const COMMANDS = Object.freeze({
  knowledge: runKnowledge,
  boot: runBoot,
  help: runHelp,
  'state-merge': runStateMerge,
  'github-rule': runGithubRule,
  'github-squash': runGithubSquash,
  manifest: runManifest,
  ledger: runLedger,
  asset: runAsset,
  verdict: runVerdict,
  workunit: runWorkunit,
  'discovery-session': runDiscoverySession,
  'discovery-log': runDiscoveryLog,
  topic: runTopic,
  experiment: runExperiment,
  presence: runPresence,
  session: runSession,
  conversation: runConversation,
  enter: runEnter,
  layout: guardFamily('layout'),
  shell: guardFamily('shell'),
  task: runTask,
  land: runLand,
  brief: runBrief,
  inbox: runInbox,
  roadmap: runRoadmap,
  brownfield: runBrownfield,
  walkthrough: runWalkthrough,
  agent: runAgent,
  commit: runCommit,
  code: runCode,
  render: runRender,
  handoff: runHandoff,
  gate: runGate,
  raise: runRaise,
  cut: runCut,
  spec: runSpec,
  checklist: runChecklist,
  migrate: runMigrate,
  decided: runDecided,
  'start-this-work': runStartThisWork,
  'approve-map': runApproveMap,
  sweep: runSweep,
  'ready-to-build': runReadyToBuild,
  verify: runVerify,
  review: runReview,
  finish: runFinish,
  measures: runMeasures,
  board: runBoard,
  scratch: runScratch,
  'investigation-log': runInvestigationLog,
  investigation: runInvestigation,
  'quick-fix': runQuickFix,
  person: runPerson,
  convergence: runConvergence,
  trust: runTrust,
  environment: runEnvironment,
  drivers: runDrivers,
});

// Every command dispatched runs whole under the writer lock, its writes and
// its commit one hold, so no peer's write lands between them — a command
// added later included — but the ones named here, `*` for every sub-verb or
// the sub-verbs alone. None of them writes what a state commit takes but
// `boot`, `ledger`, `asset`, `raise`, `enter`, `verify`, `task worktree`,
// `task start` and `inbox capture`, and none but they waits on the lock: `inbox capture` holds
// the lock of the project it captures into, which may be another's than
// the caller's, around its name, its write and its commit;
// `knowledge` writes the store the state ignores,
// under a lock of its own; `verify` holds it around a run's record or the
// setup's and the commit alone, so the product's parts, which run for
// minutes, hold no peer up and may run the engine; `task worktree` holds it
// around the task's layout alone, and `task start` around the start, a
// quick-fix's worktree laid out with it, so the steps that prepare the
// environment, which run for minutes, hold no peer up;
// `boot` holds the writer lock around each state write it makes and no
// longer, so its knowledge pass never holds a peer up; a `ledger` write
// holds it around its read of the ledger, the append and the commit alone,
// so what it does before and after holds no peer up — its Claude call among
// it — the late check holds it around each batch of results it records, and a
// `ledger` read takes none; a `raise` draw or `show` writes the
// conversation's folder alone — its seal, and the gate shown it clears —
// and its answer, or a draw that proceeds, holds it around its ledger write
// as a `ledger` write does; `enter` holds it around a start or a level move
// and its commit alone, its question and reads taking none; an `asset` link holds it as a
// `ledger` write does, and a spike around taking its number; `presence`,
// `session label`, `repair`, `cleanup` and `resume`, and the hold
// `topic mailbox` and `topic waiting` refresh write only the session files the state ignores,
// as `enter` does beside its start; a conversation's folder is outside the
// project; `gate` writes the trust log, under its own lock, and the
// conversation's folder; `scratch` lays out and takes apart a reviewer's
// worktree, outside the state; `person` writes the record of the person,
// under its own lock, and the conversation's folder; `convergence` writes
// the trust log, under its own lock, or the topic's cache, which the state
// ignores; `trust threshold` and `build-threshold` write the person's
// settings file, outside the project; and the rest read:
// `help`, `layout guard` among them, run before every file Claude writes, `brief
// guard`, before every dispatch of an agent, `shell guard`, before every
// shell command, `checklist show`, `migrate check` and `review`,
// `environment show`, `drivers check`, `measures` and `board`.
// `manifest` takes it to write alone, `commit` but for a code commit
// (`--paths`), and a brief's fill whole, since its read of the task may
// commit the tracker's set-up.
const WRITER_LOCK_EXEMPT = /** @type {Readonly<Record<string, '*'|string[]>>} */ (Object.freeze({
  knowledge: '*',
  boot: '*',
  help: '*',
  ledger: '*',
  asset: '*',
  verdict: ['queue'],
  presence: '*',
  conversation: '*',
  enter: '*',
  layout: '*',
  shell: '*',
  code: '*',
  render: '*',
  handoff: '*',
  topic: ['mailbox', 'waiting'],
  roadmap: ['state'],
  inbox: ['capture'],
  session: ['label', 'repair', 'cleanup', 'resume'],
  gate: '*',
  raise: '*',
  brief: ['guard'],
  checklist: ['show'],
  migrate: ['check', 'review'],
  verify: '*',
  measures: '*',
  board: '*',
  scratch: '*',
  person: '*',
  convergence: '*',
  trust: ['threshold', 'build-threshold'],
  environment: ['show'],
  task: ['worktree', 'start'],
  drivers: ['check'],
}));

// Every command dispatched refuses, writing nothing, in a conversation boot
// has not stamped for the project the call is in at this version (22.1.7,
// domain/boot-stamp.cjs) — but the ones named here, `*` for every sub-verb or
// the sub-verbs alone: boot, and what its stops run before it stamps — `boot
// --start-again`, `state-merge pick`, the migration review's verbs, `migrate
// review` among them, the checks stop's record, `migrate checked`, a stop's
// screen and the answer to its gate, each gate by its name (a directive's
// screens among them, though its verbs run on the stamp its stop writes);
// the targets of Claude
// Code's hooks and of the gate mod (`conversation`, `board`), run for any
// conversation; the capture line and the retry its note names, run from a
// project the conversation may never boot (22.1.8, 18.6.8), each commit by
// its scope's flag; the banner the bare command opens on, ahead of boot;
// the walkthrough's and help's screens; and `help`, a verb's usage. While the
// migration waits on its commit — its finish stop, where boot never stamps —
// the environment setup's `show` and `set` go through too, so the review's
// linters check can be made (`FINISH_EXEMPT`). Nothing refuses a call with no
// session id, no conversation's, or one from a folder in no project
// (domain/boot-stamp.cjs).
const BOOT_EXEMPT = /** @type {Readonly<Record<string, '*'|readonly string[]>>} */ (Object.freeze({
  boot: '*',
  help: '*',
  'state-merge': ['pick'],
  render: Object.freeze([
    ...Object.values(BOOT_STOPS), 'migrations-applied', 'migration-gate', 'banner',
    'walkthrough-offer', 'walkthrough-screen', 'walkthrough-topic', 'help', 'help-topics',
  ]),
  gate: ['state lost gate', 'state merge gate', 'migration gate'],
  commit: ['--migrations', '--inbox'],
  migrate: ['review', 'checked'],
  presence: ['cleanup'],
  session: ['cleanup', 'resume'],
  conversation: '*',
  layout: ['guard'],
  brief: ['guard'],
  shell: ['guard'],
  board: '*',
  inbox: ['capture'],
}));

const FINISH_EXEMPT = /** @type {Readonly<Record<string, readonly string[]>>} */ (Object.freeze({ environment: Object.freeze(['show', 'set']) }));

// The keep's doors, in the forms the keep skill uses (22.1.8, 18.11.6), each
// read from the command's argv after its name, before it runs — the drop of
// a roadmap item only where no unit stands behind it, so a keep never
// cancels an epic's row: they go through without boot's stamp while the
// checkout owes no migration on this version, and are refused naming the
// migration while it owes one, in a conversation boot stamped too
// (domain/boot-stamp.cjs, `owesMigration`). As the capture line, they mark
// no conversation, and every commit they make takes its own paths alone.
const KEEP_FORMS = /** @type {Readonly<Record<string, (args: ReturnType<typeof parseArgs>, cwd: string) => boolean>>} */ (Object.freeze({
  'discovery-log': ({ positional }) => positional[1] === PRODUCT,
  asset: ({ positional: [sub, name] }) => ['spike', 'import', 'add', 'status'].includes(sub) && name === PRODUCT,
  ledger: ({ positional: [sub, place] }) => sub === 'find' && place === `${PRODUCT}.discovery`,
  topic: ({ positional: [sub], opts }) => sub === 'send' && opts.from === PRODUCT,
  render: ({ positional: [surface] }) => surface === 'send-report',
  roadmap: ({ positional: [sub, name], opts }, cwd) => sub === 'state' || (sub === 'archive' && unitless(cwd, name)) || (sub === 'add' && opts.origin === `park:${PRODUCT}`),
  inbox: ({ positional: [sub] }) => sub === 'archive',
  environment: ({ positional: [sub] }) => ['show', 'set'].includes(sub),
}));

/** Whether the roadmap holds `name` with no unit behind it: neither pulled into one nor postponed from one. @param {string} cwd @param {string|undefined} name */
function unitless(cwd, name) {
  try {
    const item = readProjectManifest(stateRoot(cwd)).roadmap?.items?.[String(name)];
    return item !== undefined && item !== null && item.pulled_to === undefined && item.postponed_from === undefined;
  } catch {
    return false;
  }
}

/** Whether a command is one of the keep's doors (`KEEP_FORMS`). @param {string[]} argv @param {string} cwd @returns {boolean} */
function keepForm([command, ...rest], cwd) {
  return Object.hasOwn(KEEP_FORMS, command) && KEEP_FORMS[command](parseArgs(rest), cwd);
}

/** Whether a command goes through before boot has run (`BOOT_EXEMPT`). @param {string[]} argv @returns {boolean} */
function bootExempt([command, ...rest]) {
  const exempt = Object.hasOwn(BOOT_EXEMPT, command) ? BOOT_EXEMPT[command] : [];
  if (exempt === '*') return true;
  if (command === 'commit') return rest.some((word) => exempt.includes(word));
  return exempt.includes(command === 'gate' ? parseArgs(rest).positional.join(' ') : rest[0]);
}

/**
 * Refuse a command boot's stamp does not let through (`BOOT_EXEMPT`), but a
 * keep's door (`keep`, `KEEP_FORMS`), which is refused, stamped or not,
 * while a migration is owed; one the engine does not dispatch is runCli's
 * to answer.
 * @param {Call} call @param {string[]} argv @param {boolean} keep
 */
function refuseUnbooted(call, argv, keep) {
  const session = handedSession();
  if (session === null || !Object.hasOwn(COMMANDS, argv[0]) || bootExempt(argv)) return;
  const refused = unbootedRefusal(call.cwd, session);
  if ((refused === null && !keep) || finishExempt(call.cwd, argv)) return;
  if (!keep) failJson(call, new Error(`${argv[0]}: ${refused}`));
  if (owesMigration(call.cwd, refused === null)) failJson(call, new Error(`${argv[0]}: ${MIGRATION_OWED}`));
}

/** Whether a command goes through while the migration waits at its finish stop (`FINISH_EXEMPT`). @param {string} cwd @param {string[]} argv */
function finishExempt(cwd, [command, sub]) {
  if (!Object.hasOwn(FINISH_EXEMPT, command) || !FINISH_EXEMPT[command].includes(sub)) return false;
  const finish = finishing(cwd);
  return finish !== null && finish.commits.length > 0;
}

/** @param {string[]} argv @returns {boolean} */
function takesWriterLock([command, sub, ...rest]) {
  if (command === 'manifest') return !isRead(sub);
  if (command === 'commit') return ![sub, ...rest].includes('--paths');
  const exempt = Object.hasOwn(WRITER_LOCK_EXEMPT, command) ? WRITER_LOCK_EXEMPT[command] : [];
  return exempt !== '*' && !exempt.includes(sub);
}

/**
 * The command argv names — answering later only for the argv
 * `ANSWERS_LATER` says waits. One the engine does not dispatch answers the
 * usage at once, with no state to find and no lock to wait on.
 * @param {Call} call @param {string[]} argv @returns {void|Promise<void>}
 */
function runCli(call, argv) {
  const [command, ...rest] = argv;
  if (!Object.hasOwn(COMMANDS, command)) die(call, USAGE);
  const handler = COMMANDS[command];
  if (!takesWriterLock(argv)) return handler(call, rest);
  /** @type {string} */
  let root;
  try {
    root = stateRoot(call.cwd);
  } catch (err) {
    failJson(call, err);
  }
  return followingLiveness(call, root, (held) => handler(held, rest));
}

// The commands Claude Code's own hooks run as any conversation in the project
// ends or resumes, or before it writes a file, dispatches an agent or runs a
// shell command, whether it ran Agentic Workflows or not.
const HOOK_TARGETS = ['presence cleanup', 'session cleanup', 'session resume', 'conversation end', ...GUARD_VERBS];

// The commands the gate mod runs for whatever conversation it draws, whether
// that one runs Agentic Workflows or not.
const MOD_READS = ['board'];

// The capture line, which the keep skill runs from a conversation in any
// project, one that runs Agentic Workflows or not (18.6.8).
const CAPTURE = 'inbox capture';

/** Whether a command marks the conversation that ran it: none boot's stamp lets through, nor a keep's door (`keep`). @param {string[]} argv @param {boolean} keep */
const marks = (argv, keep) => ![...HOOK_TARGETS, CAPTURE].includes(argv.slice(0, 2).join(' ')) && !MOD_READS.includes(argv[0]) && !keep && !bootExempt(argv);

// The commands whose work is the code in the folder they are made from — the
// commit door, the verification runs and setup, the code reads — which a
// quick-fix's builder makes from its worktree and a reader from its scratch.
const IN_PLACE = ['commit', 'verify', 'code'];

/**
 * The call as its command runs it: made from inside one of the engine's own
 * layouts, from the same folder of the project's own checkout
 * (kernel/code-root, `outsideLayouts`), so no command carries on in a folder
 * it takes apart — the close, a cancel or a move of a quick-fix its
 * worktree, a one-line task's done its layout, a reader's remove its
 * scratch — but for `IN_PLACE`'s, whose work is there.
 * @param {Call} call @param {string[]} argv @returns {Call}
 */
const placed = (call, [command]) => (IN_PLACE.includes(command) ? call : { ...call, cwd: outsideLayouts(call.cwd) });

/**
 * One command against a bound call, answering its exit code — later, for
 * the argv `ANSWERS_LATER` says waits. One boot's stamp does not let through
 * is refused before anything runs, and marks nothing. Whatever the exit of
 * any other, a command the conversation ran marks it as one that runs
 * Agentic Workflows — but a hook's, the mod's, the capture line's, a keep's door, run
 * for any conversation, or one boot's stamp lets through, which a keep's
 * way into the migration runs: a real start is marked by its next verb; a
 * keep's door makes each commit alone; one that answered records the gate its MENU stated as the
 * gate the conversation was shown, where a failed one showed none. Both
 * after the command, which may take the folder both live in: boot's tidy-up
 * deletes one whose transcript is gone. Its git runners share one read of
 * the config's hooks at each cwd (kernel/isolated-git). The call is placed
 * before anything runs (`placed`).
 * @param {Call} given @param {string[]} argv @returns {number|Promise<number>}
 */
function dispatch(given, argv) {
  const call = placed(given, argv);
  return withVerbReads(() => {
    const keep = keepForm(argv, call.cwd);
    try {
      refuseUnbooted(call, argv, keep);
    } catch (err) {
      return exitCodeOf(call, err);
    }
    openGate();
    const settle = (/** @type {number} */ code) => {
      if (marks(argv, keep)) markConversation(call.cwd);
      if (code === 0) recordGateShown();
      return code;
    };
    let answer;
    try {
      answer = keep ? committingAlone(() => runCli(call, argv)) : runCli(call, argv);
    } catch (err) {
      return settle(exitCodeOf(call, err));
    }
    return answer ? answer.then(() => 0, (err) => exitCodeOf(call, err)).then(settle) : settle(0);
  });
}

/**
 * Environment keys held for the duration of `fn` — until its promise
 * settles, where it answers with one — and restored exactly: a key that was
 * absent is absent again afterwards. `undefined` takes a key away for the
 * call, which is how a caller hands over an environment a spawned process
 * would have had by replacement rather than overlay.
 *
 * The display width is a memo over the environment, resolved once per process
 * because a CLI process is one command: scoping the environment scopes the
 * memo with it, on the way in and on the way out.
 * @template T
 * @param {Record<string, string|undefined>} overlay @param {() => T} fn @returns {T}
 */
function withEnv(overlay, fn) {
  /** @type {Map<string, string|undefined>} */
  const saved = new Map();
  /** @param {string} key @param {string|undefined} value */
  const apply = (key, value) => {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  };
  for (const [key, value] of Object.entries(overlay)) {
    saved.set(key, Object.hasOwn(process.env, key) ? process.env[key] : undefined);
    apply(key, value);
  }
  resetDisplayWidth();
  const restore = () => {
    for (const [key, value] of saved) apply(key, value);
    resetDisplayWidth();
  };
  let result;
  try {
    result = fn();
  } catch (err) {
    restore();
    throw err;
  }
  if (result instanceof Promise) return /** @type {T} */ (result.finally(restore));
  restore();
  return result;
}

/**
 * @typedef {object} InProcessOptions
 * @property {string} [cwd]
 * @property {Record<string, string|undefined>} [env]
 * @property {string} [stdin]
 */

/** @typedef {{stdout: string, stderr: string, code: number}} Answer */

/**
 * A call bound to buffers, and the answer they hold once the command exits.
 * @param {string} cwd @param {string} stdin
 * @returns {{call: Call, answer: (code: number) => Answer}}
 */
function bufferedCall(cwd, stdin) {
  /** @type {string[]} */ const stdout = [];
  /** @type {string[]} */ const stderr = [];
  return {
    call: { cwd, out: (text) => stdout.push(text), err: (text) => stderr.push(text), stdin: () => stdin },
    answer: (code) => ({ stdout: stdout.join(''), stderr: stderr.join(''), code }),
  };
}

// The commands that answer later, each by whether its argv waits: a knowledge
// verb on the embedding provider, a raise's draw on its rows' checks.
/** @type {Readonly<Record<string, (args: string[]) => boolean>>} */
const ANSWERS_LATER = Object.freeze({ knowledge: knowledgeWaits, raise: raiseWaits });

/** @param {string[]} argv */
function answersLater([command, ...rest]) {
  return Object.hasOwn(ANSWERS_LATER, command) && ANSWERS_LATER[command](rest);
}

/**
 * The in-process entry: the CLI's argv contract with the invocation supplied
 * rather than taken from the process. Answers what the spawned CLI answered —
 * the same bytes on the same two streams, the same exit code — and never
 * exits, chdirs, or leaves the environment moved. Callers are test harnesses
 * that want the engine's answers without a process per answer. A command
 * that answers later is runAsync's, refused here before it runs.
 *
 * @param {string[]} argv @param {InProcessOptions} [options]
 * @returns {Answer}
 */
function run(argv, { cwd = process.cwd(), env = {}, stdin = '' } = {}) {
  if (answersLater(argv)) {
    throw new TypeError(`engine ${argv.slice(0, 2).join(' ')} answers asynchronously — call runAsync`);
  }
  const { call, answer } = bufferedCall(cwd, stdin);
  return answer(/** @type {number} */ (withEnv(env, () => dispatch(call, argv))));
}

/** @type {Promise<void>|null} the last runAsync call still to settle */
let held = null;

/**
 * The in-process entry for any command, awaited — the one a command that
 * answers later needs. The environment is held until it
 * answers, so overlapping calls take turns: each starts once the one before
 * it has answered and put the environment back.
 * @param {string[]} argv @param {InProcessOptions} [options]
 * @returns {Promise<Answer>}
 */
function runAsync(argv, { cwd = process.cwd(), env = {}, stdin = '' } = {}) {
  const start = async () => {
    const { call, answer } = bufferedCall(cwd, stdin);
    return answer(await withEnv(env, () => dispatch(call, argv)));
  };
  const turn = held ? held.then(start) : start();
  const settled = turn.then(() => {}, () => {});
  held = settled;
  settled.then(() => {
    if (held === settled) held = null;
  });
  return turn;
}

/** The shell door: the process's own argv, directory, streams and stdin. */
function main() {
  // A downstream reader closing early (`engine … | head -1`) makes the next
  // stdout write raise EPIPE; without a handler Node prints an unhandled-error
  // stack. Treat the closed pipe as a clean stop.
  process.stdout.on('error', (err) => {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'EPIPE') process.exit(0);
    throw err;
  });
  const code = dispatch(processCall(), process.argv.slice(2));
  // Only a failure exits explicitly: falling off the end lets Node flush a
  // long render to a pipe before the process goes.
  const exit = (/** @type {number} */ answered) => {
    if (answered !== 0) process.exit(answered);
  };
  if (typeof code === 'number') exit(code);
  else code.then(exit);
}

if (require.main === module) main();

module.exports = { parseArgs, run, runAsync, COMMANDS, WRITER_LOCK_EXEMPT, BOOT_EXEMPT, bootExempt };

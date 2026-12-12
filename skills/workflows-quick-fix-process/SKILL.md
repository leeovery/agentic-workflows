---
name: workflows-quick-fix-process
description: Agentic Workflows' quick-fix work, from its first fix to its close. Reached only through an Agentic Workflows handoff, never invoked directly; work comes into Agentic Workflows through /workflows.
user-invocable: false
allowed-tools: Bash(node .claude/skills/workflows-engine/scripts/engine.cjs *)
---

# Quick-Fix

Work of any size that takes no deciding beyond a quick call, made in one sitting: from its first fix to its close, all in this conversation, with no document and no plan before the work. You orchestrate and delegate: each fix is a task, built by a builder and passed by the reviewers you choose through the build's own task loop, each from a brief the engine issues. You write the fixes as tasks, their builders build them; you land what the agents find through the doors, fix the nits a review leaves, and write each fix's short record. Nothing here decides the product afresh: a call goes to the ledger or the person, and work that needs more than a quick call becomes a feature or a bugfix.

## Arguments

- `$0` — **work_type**: `quick-fix`.
- `$1` — **work_unit**.

## Instructions

Load **[framework.md](../workflows-shared/references/framework.md)** and follow its instructions as written.

## Done When

The person has said yes at the close: `finish yes` has landed the quick-fix's pull request, and the engine holds the work unit completed. Where they asked for the review there, the review phase reaches that yes instead.

## Entering

Every engine call is `node .claude/skills/workflows-engine/scripts/engine.cjs {verb} …`, each verb under **Doors**. The first entry, and the first fix's start, each run the project's steps that prepare the environment, which can take minutes: where either call is moved to the background, wait for its notification before going on, and never run it again while it runs.

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs enter implementation {work_unit}
```

A refusal names the way on: say it in a line. Where another session holds the quick-fix, the entry asks first; carrying on from it ends the turn.

Then read what the DATA names. The rest of the DATA is where the fixes stand:
- `tasks` lists each fix and where it stands.
- Each fix `in flight` says what it waits on. One with no builder dispatched here goes the way its line names, through the task loop; one parked on a question waits.
- `waiting` lists the questions waiting on the person.

On resume, say in your own words, in a line, where the fixes stand and what comes next.

## The Fixes

The change was settled with the person when this work was started: carry it out. Split it into fixes, each a change that stands on its own and lands as its own commit — one for each item where the quick-fix was started from several. A fix the work turns up later is one more.

### Writing a Fix

Write each fix as a task of phase 1, in the tracker's template, to `.agentic-workflows/.cache/{work_unit}/build/fix.md`: a level-one title on one line; then `## Type` — `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci` or `chore` — `## Problem`, `## Solution` and `## Outcome`, in the product's terms; `## Acceptance scenarios`, a list, each as the person would see it; and `## Spec reference`, `none`. Its reviewers read it against its acceptance in its own words, so say there everything the fix must hold. Where the project records a verify setup and the fix changes what the product does, a criterion it is proven by running opens with its scenario's id, `{n}.S{k}` for fix `1.{n}`. Then record it:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs task create {work_unit} 1 --file .agentic-workflows/.cache/{work_unit}/build/fix.md
```

A refusal names every fault: answer them and record it again.

A fix that is one small change you make yourself — a word bolded, a colour — is a one-line task instead, with no builder and no reviewer: `task create {work_unit} 1 --title "{line}" --type {type} --why "{why no reviewer need read it}"`; start it, make it and commit it through the door.

### Building the Fixes

Every fix is built in the quick-fix's own worktree, which the first fix's start lays out and answers as `worktree`; the person's checkout never moves while the fixes are built, and the close brings it up where it has out the branch the quick-fix lands on. To show the person a fix, run it from the worktree.

The fixes are built in the same loop as every task of a build: load **[the-task-loop.md](../workflows-implementation-process/references/the-task-loop.md)** and follow its instructions as written, with place = `implementation` and N = `1`. They run with no stop between them: the close is the quick-fix's one gate.

Once a fix's review has passed it and its nits are committed, or a one-line fix is built, write its short record: what changed, why, and what it leaves out, each in the product's terms, to `.agentic-workflows/.cache/{work_unit}/build/record.md` under three level-two headings, `## What changed`, `## Why` and `## Leaves out`, none empty. Record it:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs quick-fix record {work_unit} {task} --file .agentic-workflows/.cache/{work_unit}/build/record.md
```

A refusal names the way on.

### The Person

A call, or a question for the person, goes on the ledger first, `ledger ask {work_unit}.implementation`, with `--task {task}` where a fix's builder met it.

Then raise it, `--parks {task}` naming that fix: load **[raising-a-call.md](../workflows-shared/references/raising-a-call.md)** with place = `{work_unit}.implementation`, flags = `--answers {question_id} [--parks {task}]`, put = `screen`, and follow its instructions as written.

A decision that must change is raised as its replacement, `--parks {task}` naming a fix that waits on it: load **[raising-a-call.md](../workflows-shared/references/raising-a-call.md)** with place = `{work_unit}.implementation`, flags = `--replaces {decision_id} --reason {reason} [--parks {task}]`, put = `screen`, and follow its instructions as written.

Where `result` is `landed` or `answered`, `ledger affected {work_unit}` lists what relied on the decision it replaced: confirm each entry that still holds, `ledger hold`, or replace it. Where it waits on the person, the same comes once they answer it (**Ready to Discuss a Question**).

Every question for the person goes through a raise: one asked in plain prose is a slip. One you raise in this conversation is drawn here, and parks nothing. One a fix's builder asks parks its fix, as the task loop says: its `result` is `waiting`, and it waits on the person; the other fixes carry on.

### The Build Log

Append to the build's log, `.agentic-workflows/{work_unit}/build/log.md`, as the work goes: what is in flight, what was tried and dropped, and what each fix came to. An inbox item the work resolved is claimed on a line of its own, `Resolved: {path}`, its inbox path. It is read after a compaction and when the quick-fix resumes, so write it for a reader who has only it and the ledger.

## Doors

- A fix → `task create {work_unit} 1 --file {path}`, or a one-line fix `task create {work_unit} 1 --title "{line}" --type {type} --why "{why no reviewer need read it}"`; its reviewers → `task review {work_unit} {task} --reviewers {count:[1|2]} --file {why}`; its order → `task link {work_unit} {task} --after {task}`.
- What runs → `task ready {work_unit} 1`, `task start {work_unit} {task}`.
- An agent → `brief builder|fix {work_unit} {task}`, `brief reviewer {work_unit} {task} --letter {letter}`; then the Agent call with the agent and the pointer `brief` answers, or SendMessage of the pointer to the agent already working the fix.
- Your fix of a nit → `commit --paths {file}… --task {work_unit} {task} -m "{message}"`.
- What the fix was not told → `task add {work_unit} {task} --file {addition} --by {by:[orchestrator|person]}`; a builder that stops → `task stopped {work_unit} {task}`; a stuck fix → `task settle {work_unit} {task} --file {why}`.
- A fix landing → `land open {work_unit} {task}`, `task account {work_unit} {task}`, `task done {work_unit} {task}`; a fix given up → `task close {work_unit} {task} --reason "{reason}"`.
- A fix's short record → `quick-fix record {work_unit} {task} --file {record}`.
- A note for later → `task note {work_unit} --file {note}`; the notes answered at the close → `quick-fix notes {work_unit} --file {path}` (**Closing**).
- Your call on a note → `ledger ask {work_unit}.implementation`, `{"text", "by": "claude", "who_moved_whom": "none"}`; then `ledger decide {work_unit}.implementation --answers {question_id}`, `{"text", "why", "by": "claude", "who_moved_whom": "none"}`; a note filed → `inbox file {work_unit} --file {item}`, `{"kind", "text", "call"}`: its kind `idea`, `bug` or `quick-fix`, its text opening on its `# Title`, its call your decision's id.
- A call or a question, and a decision that must change → raised as **The Person** says; what relied on a replaced decision → `ledger affected {work_unit}`, `ledger hold`.
- A question waiting → `raise waiting|draw|aside {work_unit} …`, its answer taken as **Ready to Discuss a Question** says.
- Earlier work → `knowledge query "{term}" …`.
- An inbox item the work resolved → `inbox close {work_unit} {path} …`.
- An inbox item closed wrongly, asked back → `inbox restore {path}`, its archived path, which answers its receipt.
- The close → `checklist show|done|skip|close finish {work_unit}`, then `render finish {work_unit}`, whose yes runs `finish yes` and whose review row runs `review ask`.
- The work as a feature or a bugfix → `workunit move {work_unit} --to {type:[feature|bugfix]} --file {payload}`, whose yes runs `start-this-work yes`.
- The work leaving → `render cancel-gate {work_unit}`, whose `next` runs `workunit cancel`, which answers its receipt.
- A gate's answer → `gate "{name}" --pick {key}`, or `--typed {key}` for a typed row such as an Ask.

## Closing

Finish closes on its checklist; `checklist show finish {work_unit}` lists its items. `inbox-closed` reads the build's log for its `Resolved:` lines: check the live inbox against what was built, claim in the log each item the work resolved, and close them, `inbox close {work_unit} {path} …`. Yours is `build-log-closed` — the build's log ends on what the fixes came to, nothing left in flight.

Where `notes-answered` stays open, the notes for later its fixes' builders and reviewers left stand. Answer each by one finding, filed to the inbox or dropped: `{"area": "notes", "scope": "out", "call", "text", "from": ["notes#{k}"], "inbox": "{path}", "ledger": "{id}"}`, or `"drop": "{why}"` in place of `inbox`. `notes#{k}` is note {k} of `.agentic-workflows/{work_unit}/build/notes.md`; `call` is the finding's weight, `serious`, `bug` or `nit`; `inbox` is the path `inbox file` answered; `ledger` is the id of your decision to file or drop it (**Doors**). Write them as `{"findings": […]}` to `.agentic-workflows/.cache/{work_unit}/build/notes.json` and record them:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs quick-fix notes {work_unit} --file .agentic-workflows/.cache/{work_unit}/build/notes.json
```

A refusal names every fault: put each right and record them again.

Mark it as it holds, `checklist done finish {work_unit} {item}`, or skip it with its reason, `checklist skip finish {work_unit} {item} --reason "{reason}"`. Close it, `checklist close finish {work_unit}`, then draw the close:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render finish {work_unit}
```

A refusal names the way on: take it, then draw the close again. After each verdict the screen asks before its gate, draw it again with `--alone` added. At the gate, follow the `next` of what the answer ran; a refusal of the yes names the way on: take it, then run the yes again.

## Something Outside the Plan

A bug the person reports, something they ask for, a gap or a find an agent reports beyond its fix, anything the change never held.

Load **[outside-the-plan.md](../workflows-implementation-process/references/outside-the-plan.md)** and follow its instructions as written, with place = `implementation`; a fix it calls for is one more task of phase 1, a one-line task or one written as **Writing a Fix** says.

## Ready to Discuss a Question

The person says they are ready to talk about a waiting question, or all of them — in their own words, or as a message from the board naming the questions they queued.

Load **[questions-waiting.md](../workflows-implementation-process/references/questions-waiting.md)** and follow its instructions as written.

## Backlogging

The person puts an idea, a bug or a fix aside — "roadmap it", "inbox it", "backlog that", "push it back".

Load **[backlogging.md](../workflows-shared/references/backlogging.md)** with work_unit = `{work_unit}`, topic = `{work_unit}`, phase = `implementation`.

## Moving It to a Feature or a Bugfix

The work needs a decision from the person beyond a quick call — what the product should do, or a cause still to find. Say so as a tentative read the person can push back on; on their word it moves, a feature where it needs deciding, a bugfix where it needs investigating.

Bring the build's log up to date, then draft the new type's brief at `.agentic-workflows/.cache/{work_unit}/build/brief.md`: what the quick-fix set out to change, what the work showed, and the open questions — nothing in it a decision. Write `{"description": "{one line in the person's framing}", "reason": "{one line on why it is this type}", "brief": ".agentic-workflows/.cache/{work_unit}/build/brief.md"}` to `.agentic-workflows/.cache/{work_unit}/build/move.json`, then stage the move and draw start this work's screen:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs workunit move {work_unit} --to {type:[feature|bugfix]} --file .agentic-workflows/.cache/{work_unit}/build/move.json
```

A refusal names what to fix. Before following a yes's `next`, stop every agent you dispatched with the TaskStop tool; then follow the `next` of what it ran, the new type's first phase, opened in this conversation. The person keeping shaping keeps the quick-fix: carry on with its fixes.

## Cancelling the Quick-Fix

The person calls the quick-fix off. Bring the build's log up to date, then fetch the confirm, `render cancel-gate {work_unit}`. Before following a yes's `next`, stop every agent you dispatched with the TaskStop tool. A refusal names what holds the unit: say it in a line.

The cancel answers its receipt; then follow the cancel's `next`.

# Outside the Plan

*Reference for **[workflows-implementation-process](../SKILL.md)**, **[workflows-quick-fix-process](../../workflows-quick-fix-process/SKILL.md)** and **[workflows-review-process](../../workflows-review-process/SKILL.md)***

---

Something the plan never held has turned up: a bug the person reports, something they ask for, a gap or a find an agent reports beyond its task, a finding a phase review leaves for later. Judge where it goes and its weight, and land it through one door. No code changes without a task, and a find never corrects the spec, which is concluded: one bearing on a decision lands on the ledger, at `{work_unit}.{place}`, the place the caller names: the build's, `implementation`, or the review phase's, `review`. Write anything a door takes from a file to `.agentic-workflows/.cache/{work_unit}/build/`.

## The Doors

- **Something small the person asks for** — onto an open task it fits, as theirs (`task add … --by person`), or made by you and committed against an open task, as a nit fix is. With no task open, it is a one-line task of your own, which no reviewer reads: `task create {work_unit} {N} --title "{line}" --type {type} --why "{why no reviewer need read it}"`; start it, lay out its worktree, `task worktree {work_unit} {task}` (a quick-fix's is the quick-fix's worktree, which its start lays out), commit it there through the door, and land it as the task loop lands one.
- **Too big for this work** — say so in a line, such as "this deserves its own planning: now, or park it?". Now, it starts as its own work with `/workflows {words}` in another window, and the build carries on here; parked, the last door.
- **A task in this phase, or a later one already written** — write its file, then record it and link it after any unfinished task it waits on:

  ```bash
  node .claude/skills/workflows-engine/scripts/engine.cjs task create {work_unit} {N} --file .agentic-workflows/.cache/{work_unit}/build/task.md
  node .claude/skills/workflows-engine/scripts/engine.cjs task link {work_unit} {task} --after {task}
  ```

- **A phase not yet written** — held for its task writer, `task note {work_unit} --file {note} --phase {N}`.
- **A note for later** — what lies outside the task, an improvement or an edge beyond its boundary, for the phase's consolidation — a quick-fix's for its close, or its review where the person asks for one: `task note {work_unit} --file {note}`. A wrong result in what a task does is never a note: it is a finding, or a fix task.
- **A call, or a question for the person** — its question first, `ledger ask {work_unit}.{place}`, with `--task {task}` where it was met in a task; then raised, `--parks {task}` naming that task: load **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** with place = `{work_unit}.{place}`, flags = `--answers {question_id} [--parks {task}]`, put = `screen`, and follow its instructions as written.

  At a quick-fix, one met in no task is yours, raised once with no `--parks`, drawn in the conversation for the person to answer there; start no fix it bears on until it is answered.

  Elsewhere, where `result` is `waiting` for one met in no task, it parks nothing, so hold what it touches yourself. Where a danger rides on its answer — work that would be lost or wrong if built first — start nothing that depends on it until it is answered.

  Raise it again for each written task it bears on, so each waits with it: load **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** with place = `{work_unit}.{place}`, flags = `--answers {question_id} --parks {task}`, put = `screen`, and follow its instructions as written.
- **A decision in the unit's own record that must change** — replaced where it is found, never sent as a message, `--parks {task}` naming a task that waits on it: load **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** with place = `{work_unit}.{place}`, flags = `--replaces {decision_id} --reason {reason} [--parks {task}]`, put = `screen`, and follow its instructions as written.

  Where `result` is `landed` or `answered`, `ledger affected {work_unit}` lists what relied on the decision it replaced: confirm each entry that still holds, `ledger hold {work_unit}.{place} --entry {id} --after {replacement_id}`, or replace it; whatever was built on the old answer is reworked by tasks. Where it waits on the person, the same comes once they answer it (the skill's **Ready to Discuss a Question**).
- **A message to another unit's topic still in discussion** — what this build found, and what that topic is asked to decide, its first line the title, written to `.agentic-workflows/.cache/{work_unit}/build/message-{slug}.md`, sent from this unit's topic it bears on — a single-topic unit's its own — then its report emitted per its marker:

  ```bash
  node .claude/skills/workflows-engine/scripts/engine.cjs topic send {unit} {topic} --from {work_unit}.{from_topic} --content .agentic-workflows/.cache/{work_unit}/build/message-{slug}.md --slug {slug}
  node .claude/skills/workflows-engine/scripts/engine.cjs render send-report {unit}.{topic} --sent {path}
  ```

- **The inbox or the roadmap:** load **[backlogging.md](../../workflows-shared/references/backlogging.md)** with work_unit = `{work_unit}`, topic = `{work_unit}`, phase = `{place}`, and follow its instructions as written.

## A Task's File

A task you write takes the tracker's template, every field there once and none empty: a level-one title on one line; then `## Type` — `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci` or `chore` — `## Problem`, `## Solution` and `## Outcome`, in the product's terms; `## Acceptance scenarios`, a list, a fix task's or a note's carrying the scenario its finding or note gives; and `## Spec reference`, each section it draws on as `§N` or `§N.M`. It names no mechanism the record did not decide. A refusal names every fault: answer them and record it again.

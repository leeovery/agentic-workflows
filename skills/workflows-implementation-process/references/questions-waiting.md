# Questions Waiting

*Reference for **[workflows-implementation-process](../SKILL.md)**, **[workflows-quick-fix-process](../../workflows-quick-fix-process/SKILL.md)**, **[workflows-review-process](../../workflows-review-process/SKILL.md)** and **[waiting-on-the-person.md](waiting-on-the-person.md)***

---

A question is asked as it comes to wait, or when the person turns to the questions waiting on them: one, several in the order they queued them, or all of them, oldest first. The questions waiting, each with the tasks it parks, are `raise waiting {work_unit}`. The other tasks carry on while you talk.

Take the questions one at a time. For each, say first what it is about, in full and product first, from the work as it stands now, then draw it from its park:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs raise draw {work_unit} Q{n}
```

The person's answer to it, `{raise}` the id the draw answered: load **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** from **D. Their Answer**, with id = `{raise}`, put = `screen`, and follow its instructions as written.

Where `result` is `answered`, show the `receipt` the answer carries, as it is. Where the question was a decision's replacement, `ledger affected {work_unit}` lists what relied on the decision it replaced. Each entry that still holds is confirmed, `{place}` the phase the question was raised in and `{replacement_id}` the decision the answer landed:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs ledger hold {work_unit}.{place} --entry {id} --after {replacement_id} <<'JSON'
{"by": "claude", "who_moved_whom": "none"}
JSON
```

One that has to change is raised as its replacement, as any decision that must change is. Each task it says builds again goes back to its builder now, as the task loop takes a task answered `back`: its brief again, `brief builder {work_unit} {task}`, by SendMessage to the builder's id, or through the task loop afresh where it has none. One it says builds again once another task is done — at a quick-fix, done or closed, or parked — waits for `task ready` to name it back; one it says builds again once its reviewers have read a round waits for that round's reports, and the loop goes on from its reviewers by them (**[the-task-loop.md](the-task-loop.md)**). Where the receipt names the next question, draw that one; otherwise take the next the person asked for, until none is left.

A question left half-answered still waits; nothing records it. The person may set several aside in one go, or skip one or cancel the rest from the board, which puts a line in the conversation: set aside each such question, by number, in one call, and show its receipt as it is:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs raise aside {work_unit} Q{n} …
```

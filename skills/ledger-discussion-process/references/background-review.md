# The Background Review

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

The review that reads the topic cold, beside the conversation: dispatching it, and taking in what it finds, one break at a time. The closing reader's findings are taken in the same way.

`{agent}` is the `id` a dispatch answered; for an agent an earlier session left, the one its row shows in `agent scan`.

## Dispatching the Review

The background review reads the topic cold, from its record and log, never the conversation, hunting for gaps, shallow ground and edges no one raised. The log is up to date from this pause: the reviewer reads it. Add `--final` only where the person asked for a review; it waives the count.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind review [--final]
```

#### If the dispatch is refused

Too little has moved since the last review: carry on with the conversation, and dispatch once `agent scan` shows it armed.

→ Return to caller.

#### Otherwise

Brief it, then make the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs brief discussion-reviewer {work_unit} {topic} --agent {agent}
```

→ Return to caller.

## The Review's Findings

Taking in a report's findings at a break: most settle as your calls without stopping the conversation, and the first that reaches the person ends the break, the rest waiting on the report's row for a later one.

After return, the caller reads:

- `remaining` — `yes` where findings are still to raise at a later break; `no` once every finding is taken.

#### If the report is `pending`

Read the report, then record which findings it holds:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent ack {work_unit} discussion {topic} {agent} --findings {F1,F2}
```

Where it found none, `--clean` in place of `--findings`, which closes the row.

→ Proceed to **The Next Finding**.

#### Otherwise

Its row is `acknowledged`, with findings `remaining`.

→ Proceed to **The Next Finding**.

## The Next Finding

Take the next finding the row has not surfaced: the one that bears most on the point in hand first, then the broadest. Each comes with a lane, the reader's guess at where it goes: start from it, but check the finding against the record before acting on it. No finding is cut to keep the count down. What reaches the person is explained from scratch: the plain context, the real example, then the problem.

Each is marked surfaced once taken, `agent surface {work_unit} discussion {topic} {agent} {finding}`, adding `--question {id}` for the question it was asked as, or `--replaces {decision_id} --reason {reason}` for the decision it was raised to replace; one that asked nothing takes neither. The last closes the row.

#### If no finding is left

`remaining` is `no`.

→ Return to caller.

#### If a later decision has made it moot

Drop it with a line saying so, and mark it surfaced.

→ Return to **The Next Finding**.

#### If another topic owns it

Its lane is `route`. Say where it belongs; it goes there only on the person's word. Mark it surfaced; it reached the person, so the break ends here.

Load **[sending-a-message.md](sending-a-message.md)** and follow its instructions as written.

→ On return, proceed to **The Rest**.

#### If it is a line for the product record

Its lane is `product`, the closing reader's alone: a decision of the topic's that holds as a rule for the whole product. Note it in the log, where the close's payload takes it up; it reaches the product record only on the person's yes at the close. Mark it surfaced.

→ Return to **The Next Finding**.

#### If a current decision states its answer, or the code or a run answers it

Its lane is `apply`. Where a decision states the answer, the question merges into it, nothing decided again; where the code or a run answers it, it closes as your decision on the finding. To record: load **[recording.md](recording.md)** and follow its instructions as written.

Mark it surfaced.

→ Return to **The Next Finding**.

#### If it is a call and the topic's shape is not yet agreed

Work it through with the person: it goes on the map as a question, `"by": "review"`, and is talked through, never raised. Record it, `{id}` the question it was asked as: load **[recording.md](recording.md)** and follow its instructions as written.

Mark it surfaced, `--question {id}`; it reached the person, so the break ends here.

→ Proceed to **The Rest**.

#### Otherwise

A call once the shape is agreed, one the record leaves a single answer to or that contradicts the record among them, or a decision you would replace: a gap of yours to fill, and most land as yours. Its question goes on the map with `"by": "review"`. A fix you cannot stand behind is raised as a call with several defensible answers.

Load **[filling-gaps.md](filling-gaps.md)** from **A Gap**, with gap = `{finding}`, and follow its instructions as written.

**If `result` is `fact` or `landed`:**

Mark it surfaced, as the question it answered or the decision it replaced.

→ Return to **The Next Finding**.

**Otherwise:**

It reached the person: mark it surfaced, as the question it was asked as or the decision it was raised to replace. A finding they wave off is their "don't care", recorded through its raise, never left open. The break ends here.

→ Proceed to **The Rest**.

## The Rest

#### If findings are left on the row

`remaining` is `yes`.

→ Return to caller.

#### Otherwise

`remaining` is `no`.

→ Return to caller.

# A Review's Findings

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Taking in what a review found, a background review's report or the closing reader's, one break at a time: most findings settle as your calls without stopping the conversation, and the first that reaches the person ends the take, the rest waiting on the report's row for a later break.

`{agent}` is the report's agent: the `id` its dispatch answered, or, for an agent an earlier session left, the one its row shows in `agent scan`.

After return, the caller reads:

- `remaining` — `yes` where findings are still to raise at a later break; `no` once every finding is taken.
- `result` — `open` where the finding put to the person is still open, their words not yet taken; `taken` otherwise.
- `convergence` — present where an answer carried it.

→ Proceed to **A. The Report**.

## A. The Report

#### If the report is `pending`

Read the report, then record which findings it holds:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs agent ack {work_unit} discussion {topic} {agent} --findings {F1,F2}
```

Where it found none, `--clean` in place of `--findings`, which closes the row.

**If it is the closing reader's:**

Tell the person once, in plain words, what the closing read found, as the close's: each finding in a line, the plain context first; that most are yours to settle; and that what needs them follows, one at a time. Where it found nothing, say so in a line.

→ Proceed to **B. The Next Finding**.

**Otherwise:**

→ Proceed to **B. The Next Finding**.

#### Otherwise

Its row is `acknowledged`, with findings `remaining`.

→ Proceed to **B. The Next Finding**.

## B. The Next Finding

Take the next finding the row has not surfaced: the one that bears most on the point in hand first, then the broadest. Each comes with a lane, the reader's guess at where it goes: start from it, but check the finding against the record before acting on it. No finding is cut to keep the count down. What reaches the person is explained from scratch: the plain context, the real example, then the problem.

Each is marked surfaced as it is taken, before anything is raised or said of it, `agent surface {work_unit} discussion {topic} {agent} {finding}`, adding `--question {id}` for the question it is asked as, or `--replaces {decision_id} --reason {reason}` for the decision it would replace; one that asks nothing takes neither. The last closes the row.

#### If no finding is left

`remaining` is `no`.

→ Return to caller.

#### If a later decision has made it moot

Drop it with a line saying so, and mark it surfaced.

→ Return to **B. The Next Finding**.

#### If it belongs elsewhere, another topic's or work no topic owns

Its lane is `route`. Mark it surfaced; it reached the person, so the break ends here. Say where it belongs: it goes there only on the person's word.

Load **[sending-a-message.md](sending-a-message.md)** and follow its instructions as written.

**If `result` is `open`:**

The person turned from it to something else: their words are the talk's. `result` stays `open`.

→ Proceed to **C. The Rest**.

**Otherwise:**

`result` is `taken`.

→ Proceed to **C. The Rest**.

#### If it is a line for the product record

Its lane is `product`, the closing reader's alone: a decision of the topic's that holds as a rule for the whole product. Note it in the log, where the close's payload takes it up; it reaches the product record only on the person's yes at the close. Mark it surfaced.

→ Return to **B. The Next Finding**.

#### If a current decision states its answer, or the code or a run answers it

Its lane is `apply`. Where a decision states the answer, the question merges into it, nothing decided again; where the code or a run answers it, it closes as your decision on the finding. Mark it surfaced.

Then record it: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **B. The Next Finding**.

#### If it is a call and the topic's shape is not yet agreed

Work it through with the person: it goes on the map as a question, `"by": "review"`, and is talked through, never raised.

To record the question: load **[recording.md](recording.md)** and follow its instructions as written.

Mark it surfaced, `--question {id}`, `{id}` the question recorded; it reached the person, so the break ends here. `result` is `taken`.

→ Proceed to **C. The Rest**.

#### Otherwise

A call once the shape is agreed, one the record leaves a single answer to or that contradicts the record among them, or a decision you would replace: a gap of yours to fill, and most land as yours. A fix you cannot stand behind is raised as a call with several defensible answers.

Where it asks a question not on the map yet, the question goes on first, `"by": "review"`: load **[recording.md](recording.md)** and follow its instructions as written.

Mark it surfaced before it is raised, with its `--question` or its `--replaces`.

Load **[filling-gaps.md](filling-gaps.md)** with gap = `{finding}`, and follow its instructions as written.

**If `result` is `fact` or `landed`:**

→ Return to **B. The Next Finding**.

**If `result` is `open`:**

It reached the person, and they turned from it: the break ends here, and their words are the talk's. `result` stays `open`.

→ Proceed to **C. The Rest**.

**Otherwise:**

It reached the person, and they answered it: the break ends here. A finding they wave off is their "don't care", recorded through its raise, never left open. `result` is `taken`, with the answer's `convergence` where it carried one.

→ Proceed to **C. The Rest**.

## C. The Rest

#### If findings are left on the row

`remaining` is `yes`.

→ Return to caller.

#### Otherwise

`remaining` is `no`.

→ Return to caller.

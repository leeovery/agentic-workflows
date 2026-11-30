# The Background Review

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

The review that reads the topic cold, beside the conversation: dispatching it, and taking in what it finds. The closing reader's findings are taken in the same way. Find what applies below, then return.

Every call is `node .claude/skills/ledger-engine/scripts/engine.cjs {verb} …`. `{agent}` is the `id` a dispatch answered; for an agent an earlier session left, it is the id the entry's DATA gives, or the one its row shows in `agent scan`.

## Dispatching the Review

The background review reads the topic cold, from its record and log, never the conversation, hunting for gaps, shallow ground and edges no one raised. Dispatch it once the conversation has got going, and again whenever `agent scan` shows it armed. Bring the log up to date first: the reviewer reads it. Add `--final` only where the person asked for a review; it waives the count.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind review [--final]
node .claude/skills/ledger-engine/scripts/engine.cjs brief discussion-reviewer {work_unit} {topic} --agent {agent}
```

Then make the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone. Where the dispatch is refused, because mail is waiting or there have been too few moves since the last review, carry on with the conversation and dispatch later.

→ Return to caller.

## The Review's Findings

The background review's findings, and the closing reader's, are taken in the same way. Read the report, then record which findings it holds, `agent ack {work_unit} discussion {topic} {agent} --findings {F1,F2}`, or `--clean` where it found none.

Each finding comes with a lane, the reader's guess at where it goes. Start from the lane, but check each against the record before acting on it:

- **apply:** the record or a fact settles it. Where a current decision states the answer, the question merges into it, nothing decided again. Where the code or a run answers it, it closes as your decision on the finding. Where the record only leaves one answer, or contradicts the finding, it is a call.
- **call:** before the talk has given this ground a direction, work it through with the person; after, it is your call, and most of them land as yours.

  Where a finding becomes a call, or a decision you would replace: load **[filling-gaps.md](filling-gaps.md)** and follow its instructions as written.
- **route:** another topic's, sent as a message (the skill's **Points That Belong Elsewhere**).

A finding that a later decision has made moot is dropped, with a line saying so. No finding is cut to keep the count down.

What reaches the person comes one at a time, at a natural break, explained from scratch: the plain context, the real example, then the problem, and what you would do about it. A finding they wave off is answered, as "don't care" or as their own decision, never left open.

Record what each finding became as you take it: a question the review asked, `ledger ask` with `"by": "review"`, or a decision raised for replacement. Then `agent surface {work_unit} discussion {topic} {agent} {finding}`, adding `--question {id}` for the question it was asked as, or `--replaces {decision_id} --reason {reason}` for the decision it was raised to replace; one that asked nothing takes neither.

→ Return to caller.

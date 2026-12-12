# Toward Closing

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

The talk turning toward the close: what still holds it, the ways what is open can close, and the offer to close once nothing is left.

It takes, from its caller's load:

- `back` — what sent the talk back into the conversation, where something did: `waiting`, `point`, `open` or `reading`; `none` otherwise.

After return, the caller reads:

- `back` — `none` once the close is offered, what sent the talk back taken up; as it came in otherwise.

It returns to its caller where the person's words are the loop's to take; the close, and your reply, it reaches by its own routes.

→ Proceed to **A. What Holds the Close**.

## A. What Holds the Close

#### If the topic is still decided

It was entered only for its decisions resting on something since replaced, and nothing has opened it again: it has nothing to close. The session ends back at the epic's menu.

Bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written.

Then say in a line what changed: each call of yours replaced, and what replaced a decision of theirs. Mark the calls you named looked at, `ledger shown {work_unit} {topic} --call {id} [--call {id} …]`.

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs handoff /workflows-continue-epic {work_unit}
```

#### If an experiment the topic had out has reported and its result is not yet taken in

Its result is in: take it in now, before the close is offered, since what it measured may settle what is open.

Load **[experiments.md](experiments.md)** from **When It Reports**, and follow its instructions as written.

→ On return, proceed to **A. What Holds the Close**.

#### If no result waits to be taken in and points are still open on the map that no experiment measures

Name what is still open, and offer the ways it can close: you settle what is left, points go on the roadmap, or you carry on talking them through. A point an experiment still measures waits on its report.

**STOP.** Wait for the person's answer.

**If they hand what is left to you:**

Settling takes the topic on to its close; where it returns, it stopped on a point the person is talking through, and their words are the loop's to take.

Load **[settling-the-rest.md](settling-the-rest.md)** from **The Handover**, and follow its instructions as written.

→ On return, return to caller.

**If they put points on the roadmap:**

→ Proceed to **B. Points Put Off**.

**Otherwise:**

They carry on talking: their words are the loop's to take.

→ Return to caller.

#### If no result waits to be taken in and every open point is one an experiment measures and an experiment the topic has out holds the close

Its report is owed: the topic closes once it has reported, or once it is abandoned. Say which experiment, and ask whether to wait for it or abandon it.

**STOP.** Wait for the person's answer.

**If they abandon it:**

Load **[experiments.md](experiments.md)** from **One No One Will Run**, and follow its instructions as written.

→ On return, proceed to **A. What Holds the Close**.

**If they wait for it:**

The topic waits on it: the talk carries on, and its result is taken in once it reports.

→ Return to caller for **L. Your Reply**.

**Otherwise:**

Their words are the loop's to take.

→ Return to caller.

#### If nothing is open or held, the topic is not still decided, and the person asked to close in this message or `back` is `reading`

Nothing is open: the topic closes, and the close comes round, waiting for the closing reader where it is still reading.

→ Return to **[the skill](../SKILL.md)** for **Step 3**.

#### Otherwise

Where something sent the talk back, what it brought back is taken up: `back` is `none` from here. Say the topic looks ready to close, and offer to; the person may keep talking instead.

**STOP.** Wait for the person's answer.

**If they say yes:**

→ Return to **[the skill](../SKILL.md)** for **Step 3**.

**Otherwise:**

Their words are the loop's to take.

→ Return to caller.

## B. Points Put Off

The person puts open points on the roadmap, from the ways the topic can close.

Load **[backlogging.md](backlogging.md)** and follow its instructions as written.

#### If `result` is `nothing`

They left the points where they are: reply to what they said.

→ Return to caller for **L. Your Reply**.

#### Otherwise

→ Return to **A. What Holds the Close**.

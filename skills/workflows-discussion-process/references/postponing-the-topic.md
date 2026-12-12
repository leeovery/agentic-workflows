# Postponing the Topic

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Pushing a topic back to the roadmap: this one, or another of the epic. The topic postponed is `{postponed}`.

**If the unit is a single topic:**

It has nothing to postpone: its topic is the unit, and its "not now" is a cancel. Say so in a line.

→ Return to caller.

**Otherwise:**

→ Proceed to **A. The Topic**.

## A. The Topic

#### If it is this topic

Before it goes, bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **B. The Confirm**.

#### Otherwise

Another of the epic's topics: this conversation stays where it is.

→ Proceed to **B. The Confirm**.

## B. The Confirm

#### If the person named a horizon

Fetch the confirm with it:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render postpone-gate {work_unit}.discovery.{postponed} --horizon "{horizon}"
```

→ Proceed to **E. Their Answer**.

#### Otherwise

→ Proceed to **C. The Pick**.

## C. The Pick

Offer the roadmap's horizons:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render horizon-pick {work_unit}.discovery.{postponed}
```

#### If the pick was refused, the roadmap holding no horizon to pick

→ Proceed to **D. Ask for One**.

#### Otherwise

→ Proceed to **E. Their Answer**.

## D. Ask for One

Ask in the talk which horizon the topic goes on, in the person's own staging words — launch, v1, someday.

**STOP.** Wait for the person's answer.

**If they name one:**

The confirm comes with it.

→ Return to **B. The Confirm**.

**If they keep the topic:**

The person kept the topic.

→ Return to caller.

**Otherwise:**

Their words name no horizon: answer what they said.

→ Return to **D. Ask for One**.

## E. Their Answer

#### If they named a horizon in words, or a Comment changed it

The confirm comes again with it.

→ Return to **B. The Confirm**.

#### If they picked a new horizon

→ Return to **D. Ask for One**.

#### If the postpone ran

Where its `closed_agents` names any, stop the task behind each one you dispatched, with the TaskStop tool.

**If it postponed this topic:**

Its `next` takes the work on.

**Otherwise:**

Another of the epic's topics went to the roadmap: this conversation carries on.

→ Return to caller.

#### Otherwise

The person kept the topic.

→ Return to caller.

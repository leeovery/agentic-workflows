# Cancelling the Topic

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Calling the topic off: the confirm, then the background work that goes with it.

→ Proceed to **A. The Log**.

## A. The Log

Before the topic is called off, bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **B. The Confirm**.

## B. The Confirm

#### If the topic is an epic's

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render cancel-gate {work_unit}.discovery.{topic}
```

→ Proceed to **C. What Went With It**.

#### Otherwise

The unit is a single topic, and the cancel takes the whole unit:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render cancel-gate {work_unit}
```

**If the cancel ran:**

It took the unit's cache, its agents' rows with it: stop every task you dispatched, with the TaskStop tool.

Its `next` takes the work on.

**Otherwise:**

→ Return to caller.

## C. What Went With It

#### If the cancel ran and its `closed_agents` names any

Stop the task behind each one you dispatched, with the TaskStop tool.

→ Proceed to **D. Experiments**.

#### If the cancel ran and its `closed_agents` names none

→ Proceed to **D. Experiments**.

#### Otherwise

The topic stays.

→ Return to caller.

## D. Experiments

#### If its `abandoned` names experiments

Say in a line which experiments went with it.

→ Proceed to **E. Waits Released**.

#### Otherwise

→ Proceed to **E. Waits Released**.

## E. Waits Released

#### If its `released_waits` names any

Say where each stands, in a line: the point it held is open again, raised when the topic is reactivated.

Its `next` takes the work on.

#### Otherwise

Its `next` takes the work on.

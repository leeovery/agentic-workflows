# Cancelling the Topic

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Calling the topic off: the confirm, then the background work that goes with it.

→ Proceed to **A. The Log**.

## A. The Log

Before the topic is called off, bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **B. The Confirm**.

## B. The Confirm

#### If the topic is an epic's

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render cancel-gate {work_unit}.discovery.{topic}
```

→ Proceed to **C. What Went With It**.

#### Otherwise

The unit is a single topic, and the cancel takes the whole unit:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render cancel-gate {work_unit}
```

**If the cancel ran:**

It took the unit's cache, its agents' rows with it: stop every task you dispatched, with the TaskStop tool.

Its `next` takes the work on.

**Otherwise:**

→ Return to caller.

## C. What Went With It

#### If the cancel ran and its `closed_agents` names any

Stop the task behind each one you dispatched, with the TaskStop tool.

Its `next` takes the work on.

#### If the cancel ran and its `closed_agents` names none

Its `next` takes the work on.

#### Otherwise

The topic stays.

→ Return to caller.

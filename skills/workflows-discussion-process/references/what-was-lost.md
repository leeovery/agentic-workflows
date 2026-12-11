# What Was Lost

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Closing each agent the entry's DATA names `lost`: it went with the session that dispatched it, and will never report.

→ Proceed to **A. The Next Lost Agent**.

## A. The Next Lost Agent

#### If a `lost` agent is not yet closed

Close it:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs agent incorporate {work_unit} discussion {topic} {agent}
```

**If it is a review or a closing reader:**

It is closed quietly: a later review, or the close, sends another.

→ Return to **A. The Next Lost Agent**.

**If it is one half of a perspective pair:**

The synthesis reads the pair whole, and this one never will be: close the other half too, `agent incorporate {work_unit} discussion {topic} {other_half}`, unread where it left a report. The opening names the pair in a line, never a half's report apart, and offers it again.

→ Return to **A. The Next Lost Agent**.

**Otherwise:**

A deep dive or a synthesis: the opening names it in a line, and offers it again.

→ Return to **A. The Next Lost Agent**.

#### Otherwise

→ Return to caller.

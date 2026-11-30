# Postponing the Topic

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Pushing a topic back to the roadmap: this one, or another of the epic.

**If the unit is a single topic:**

It has nothing to postpone: its topic is the unit, and its "not now" is a cancel. Say so in a line.

→ Return to caller.

**Otherwise:**

The topic postponed, `{postponed}`, is this one or another of the epic. Postponing another topic of the epic leaves this conversation where it is; postponing this one, bring the log up to date first: load **[recording.md](recording.md)** and follow its instructions as written.

Where the person named a horizon, fetch the confirm, `render postpone-gate {work_unit}.discovery.{postponed} --horizon "{horizon}"`; otherwise the pick over the roadmap's horizons, `render horizon-pick {work_unit}.discovery.{postponed}`. A horizon named in words, or a Comment changing it, leads to the confirm again with it.

The postpone answers `closed_agents`: stop the task behind each one you dispatched with the TaskStop tool.

→ Return to caller.

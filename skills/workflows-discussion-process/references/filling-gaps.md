# Filling a Gap

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Once the topic's shape is agreed, the talk leaves ground it has not covered: an edge no one raised, a behaviour implied but never said, a detail the decisions need. Filling it is yours, through a raise for each call, so most land as yours without stopping the conversation, and the person sees them in a line at a later break. This raises one gap: a question you put on the map as the talk passed it, or a finding that became a call.

It takes, from its caller's load:

- `gap` — the ground to fill, as the map holds it or as the finding gives it.

After return, the caller reads:

- `result` — as **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** leaves it: `fact`, the question closed by what checking showed; `landed`; `open`; or `answered`.
- `convergence` — present where the person's answer carried it.

`{flags}` are, by what it is:
- **A question on the map:** `--answers {id}`, adding `--relies-on {entry_id}` for each finding or decision it rests on.
- **A decision you would now change**, yours or the person's: `--replaces {id} --reason {reason:[new-fact|other-topic|changed-mind|was-wrong]} [--cause {cause_id}]`.
- **A fact only the person holds**, such as a deadline, an outside constraint or an account you cannot reach: `--answers {id} --fact`.

Load **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `{flags}`, put = `talk`, and follow its instructions as written.

**If `result` is `fact`:**

What checking showed is recorded as a finding, and the question closes by it: merged into the decision that states it, or decided as yours relying on the finding.

To record them: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, return to caller.

**If `result` is `landed`:**

It is named, with the others landed since, in the line a later break carries.

→ Return to caller.

**Otherwise:**

→ Return to caller.

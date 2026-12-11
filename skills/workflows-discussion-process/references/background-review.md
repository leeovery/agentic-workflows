# The Background Review

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Sending out the review that reads the topic cold, beside the conversation: from its record and log, never the conversation, hunting for gaps, shallow ground and edges no one raised. What it finds is taken in at a later break.

It takes, from its caller's load:

- `asked` — `yes` where the person asked for a review; `no` where it goes out by itself at a pause.

Where this is no pause that just brought the log up to date, bring it up to date first: load **[recording.md](recording.md)** and follow its instructions as written.

Where `asked` is `yes`, add `--final`: it waives the count.

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind review [--final]
```

**If the dispatch is refused:**

Say in a line what the refusal names: a read already out, or one still to take in, comes first.

→ Return to caller.

**Otherwise:**

Brief it, `{agent}` the `id` the dispatch answered, then make the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs brief discussion-reviewer {work_unit} {topic} --agent {agent}
```

→ Return to caller.

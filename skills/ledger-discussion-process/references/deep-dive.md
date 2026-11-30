# A Deep Dive

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

A background agent sent after a question neither of you can answer here and the next turn doesn't need, and what to do with what it brings back. Find what applies below, then return.

Every call is `node .claude/skills/ledger-engine/scripts/engine.cjs {verb} …`. `{agent}` is the `id` a dispatch answered; for an agent an earlier session left, it is the id the entry's DATA gives, or the one its row shows in `agent scan`.

## Dispatching It

On the person's yes, with the question it answers on the map, pick its kind:

- `survey`: how several implementations do it;
- `read`: one file held against the question, named by `--path`;
- `feasibility`: whether the platform can do it;
- `landscape`: what exists, what it costs, where the gaps are;
- `verify`: a claim held against sources.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind deep-dive --label {slug}
node .claude/skills/ledger-engine/scripts/engine.cjs brief deep-dive {work_unit} {topic} --question {id} --agent {agent} --kind {kind} [--path {file}]
```

Then make the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone.

→ Return to caller.

## When It Comes Back

Read the report in full, then `agent ack {work_unit} discussion {topic} {agent} --clean`. What it learnt is recorded as findings, each saying how it is known as the report does (**[recording.md](recording.md)**, A Finding), and the log keeps what came back. Tell the person what was asked, what came back and what it opened. Weigh each line under its Opened: a new question for the map, a point another topic owns, a number a decision would rest on (an experiment's cue), or nothing worth carrying.

→ Return to caller.

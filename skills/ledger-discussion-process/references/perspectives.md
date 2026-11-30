# Perspectives

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Two agents arguing the opposing sides of a decision, and a third reconciling them, so the person hears the tensions, not advocates.

`{agent}` is the `id` a dispatch answered; for an agent an earlier session left, the one its row shows in `agent scan`.

## Dispatching Them

On the person's yes, with the decision's question on the map, pick the pair of opposing lenses its tension turns on, from the pairs in `.claude/agents/ledger-discussion-perspective.md`, and dispatch both as one set:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind perspective --label {lens} --label {counter_lens}
```

It answers `agents`, one `id` for each lens. Brief each, `{perspective}` its id, and make both Agent calls, each `subagent_type` the agent its `brief` names and its prompt the pointer alone:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs brief perspective {work_unit} {topic} --question {id} --agent {perspective}
```

→ Return to caller.

## When Both Have Reported

The perspectives feed the synthesis, never the conversation; the person may ask to read a lens's report, and it is theirs to read.

#### If one of the pair was lost

The synthesis has no whole pair to read: close both, `agent incorporate {work_unit} discussion {topic} {agent}` for each, and offer the perspectives again.

→ Return to caller.

#### Otherwise

A synthesis reconciles them, on the `set` the dispatch answered. Dispatch and brief it, then make the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind synthesis --set {set}
node .claude/skills/ledger-engine/scripts/engine.cjs brief synthesis {work_unit} {topic} --agent {agent}
```

Then close each perspective, `agent incorporate {work_unit} discussion {topic} {perspective}`.

→ Return to caller.

## When the Synthesis Comes Back

Read the report, then record the tensions it holds by the ids its headings carry, `agent ack {work_unit} discussion {topic} {agent} --findings {T1,T2}`, or `--clean` where it found none.

Tell the person the tensions it found one at a time, the one that bears most on the point in hand first, each explained from scratch: the plain context, what pulls each way, and where you stand. One they take up becomes a question on the map, recorded against the tension, `agent surface {work_unit} discussion {topic} {agent} {tension} --question {id}`. Once the person has heard them, close the rest, `agent incorporate {work_unit} discussion {topic} {agent}`. Weigh each of its unresolved questions: a new question for the map, a point another topic owns, a number a decision would rest on (an experiment's cue), or nothing worth carrying.

→ Return to caller.

# Perspectives

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Two agents arguing the opposing sides of a decision, and a third reconciling them, so the person hears the tensions, not advocates.

`{agent}` is the `id` a dispatch answered; for an agent an earlier session left, the one its row shows in `agent scan`.

## Dispatching Them

On the person's yes, with the decision's question on the map, pick the pair of opposing lenses its tension turns on, from the pairs in `.claude/agents/workflows-discussion-perspective.md`, and dispatch both as one set:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind perspective --label {lens} --label {counter_lens}
```

It answers `agents`, one `id` for each lens. Brief each, `{perspective}` its id, and make both Agent calls, each `subagent_type` the agent its `brief` names and its prompt the pointer alone:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs brief perspective {work_unit} {topic} --question {id} --agent {perspective}
```

→ Return to caller.

## One Half Back

One half of a pair has sent its notification. Where it left no report, its file not at the path its dispatch answered, close its row, `agent incorporate {work_unit} discussion {topic} {agent}`. Then see where the pair stands, the scan moving a report written to `pending`:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs agent scan {work_unit} discussion {topic}
```

#### If the other half is still `in_flight`

Say in one plain line that one side is back; the person hears the synthesis once the pair is in.

→ Return to caller.

#### Otherwise

The pair is in: the synthesis goes out at once.

→ Proceed to **When the Pair Has Reported**.

## When the Pair Has Reported

No half of the pair is still running. The perspectives feed the synthesis, never the conversation; the person may ask to read a lens's report, and it is theirs to read.

#### If one of the pair was lost

It ended without a report, and the synthesis has no whole pair to read: close the other, `agent incorporate {work_unit} discussion {topic} {agent}`, say in a line that one side was lost, and offer the perspectives again.

→ Return to caller.

#### Otherwise

A synthesis reconciles them, on the `set` the dispatch answered. Dispatch and brief it, then make the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind synthesis --set {set}
node .claude/skills/workflows-engine/scripts/engine.cjs brief synthesis {work_unit} {topic} --agent {agent}
```

Then close each perspective, `agent incorporate {work_unit} discussion {topic} {perspective}`, and say in a line that both sides are in and a synthesis is reconciling them.

→ Return to caller.

## When the Synthesis Comes Back

Its tensions are told one at a break: the first ends the break, and the rest wait on its row for later ones.

#### If the report is `pending`

Read the report, then record the tensions it holds by the ids its headings carry:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs agent ack {work_unit} discussion {topic} {agent} --findings {T1,T2}
```

Where it found none, `--clean` in place of `--findings`, which closes the row.

→ Proceed to **The Next Tension**.

#### Otherwise

Its row is `acknowledged`, with tensions `remaining`.

→ Proceed to **The Next Tension**.

## The Next Tension

#### If no tension is left

The synthesis found none, and its acknowledgement closed its row.

→ Proceed to **Its Unresolved Questions**.

#### Otherwise

Tell the person the next tension, the one that bears most on the point in hand first. Explain it from scratch: the plain context, what pulls each way, and where you stand. Mark it heard as you tell it, `agent surface {work_unit} discussion {topic} {agent} {tension}`. One they take up becomes a question on the map, at the next pause.

**If it was the last:**

Its mark closed the row, and every tension has been heard.

→ Proceed to **Its Unresolved Questions**.

**Otherwise:**

→ Return to caller.

## Its Unresolved Questions

Weigh each of the synthesis's unresolved questions: a new question for the map, a point another topic owns, a number a decision would rest on (an experiment's cue), or nothing worth carrying.

→ Return to caller.

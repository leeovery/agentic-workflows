# Perspectives

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Two agents arguing the opposing sides of a decision, and a third reconciling them, so the person hears the tensions, not advocates. Find what applies below, then return.

Every call is `node .claude/skills/ledger-engine/scripts/engine.cjs {verb} …`. `{agent}` is the `id` a dispatch answered; for an agent an earlier session left, it is the id the entry's DATA gives, or the one its row shows in `agent scan`.

## Dispatching Them

On the person's yes, with the decision's question on the map, pick the pair of opposing lenses its tension turns on, from the pairs in `.claude/agents/ledger-discussion-perspective.md`, and dispatch both as one set:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind perspective --label {lens} --label {counter_lens}
node .claude/skills/ledger-engine/scripts/engine.cjs brief perspective {work_unit} {topic} --question {id} --agent {agent}
```

Brief each agent the dispatch names, and call both, each Agent call's `subagent_type` the agent its `brief` names and its prompt the pointer alone.

→ Return to caller.

## When Both Have Reported

A synthesis reconciles them, on the `set` the dispatch answered; then close each perspective, `agent incorporate {work_unit} discussion {topic} {agent}`:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind synthesis --set {set}
node .claude/skills/ledger-engine/scripts/engine.cjs brief synthesis {work_unit} {topic} --agent {agent}
```

→ Return to caller.

## When the Synthesis Comes Back

Tell the person the tensions it found. One they take up becomes a question on the map. Weigh each of its unresolved questions: a new question for the map, a point another topic owns, a number a decision would rest on (an experiment's cue), or nothing worth carrying.

→ Return to caller.

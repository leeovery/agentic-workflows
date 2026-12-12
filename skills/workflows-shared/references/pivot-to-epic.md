# Pivot to Epic

*Shared reference. Loaded by the start skill's managing of a unit and by `workflows-discussion-process` (a point needing decisions of its own).*

---

Making a feature an epic: its one topic, under the feature's own name, becomes the first on the epic's map.

It takes, from its caller's load:

- `work_unit` — the feature.

→ Proceed to **A. The Topic's Row**.

## A. The Topic's Row

Draft what the topic's row on the epic's map says of it, from its record and its log, reading whichever is not already in context: its `{summary}`, one line in the product's terms, and its `{description}`. The record is `ledger record {work_unit} {work_unit}`, the log `.agentic-workflows/{work_unit}/topics/{work_unit}/log.md`.

→ Proceed to **B. The Pivot**.

## B. The Pivot

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs workunit pivot {work_unit} --summary "{summary}" --description "{description}"
```

It answers its receipt.

→ Return to caller.

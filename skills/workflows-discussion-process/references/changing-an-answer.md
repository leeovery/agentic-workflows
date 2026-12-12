# A Changed Answer

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Recording a decision or a finding that changes, by its replacement; an entry that still stands after one; and a question merged into the decision that already answers it.

The person changes their own decision, or overrules a call of yours: it is theirs, `"by": "person", "given": "own"`. A lean of theirs from discovery that landed as yours, confirmed by them now, is theirs the same way, in the same words, `--reason was-wrong`: the record had it as the wrong person's. A decision you would change yourself is never replaced here: it is raised as its replacement, a gap of yours to fill. A finding shown wrong is replaced here by you, `"by": "claude"`, `--reason was-wrong`.

`drops` lists each part of the old answer it no longer holds. The cause is the finding behind a new fact, the other topic's decision, or the question a message raised:
- **A new fact or another topic's decision caused it:** `"who_moved_whom": "none"`.
- **They changed their mind or found a mistake:** leave `who_moved_whom` out and the engine works it out, unless they came round to your earlier lean, `"claude-moved-person"`, or still stand against it, `"person-moved-claude"`.

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs ledger replace {work_unit}.discussion.{topic} --replaces {id} --reason {reason:[new-fact|other-topic|changed-mind|was-wrong]} [--cause {cause_id}] <<'JSON'
{…the content of the kind it replaces…, "drops": ["{part}"]}
JSON
```

An entry that still stands after a replacement is recorded as standing, `--after` the replacement:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs ledger hold {work_unit}.discussion.{topic} --entry {id} --after {replacement_id} <<'JSON'
{"by": "{by:[person|claude]}", "who_moved_whom": "none"}
JSON
```

A question that a decision already answers, here or in another topic, is merged into it, never decided twice:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs ledger merge {work_unit}.discussion.{topic} --question {id} --into {decision_id} <<'JSON'
{"by": "{by:[person|claude]}", "who_moved_whom": "none"}
JSON
```

→ Return to caller.

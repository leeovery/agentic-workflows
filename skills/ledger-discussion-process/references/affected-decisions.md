# Decisions Something Changed Under

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Settling the decisions that rested on something since replaced: the DATA's `affected` at the entry, or `ledger affected {work_unit} {topic}` later. Each still holds, or is replaced; none is decided afresh beside it.

→ Proceed to **A. The Next One**.

## A. The Next One

Take the next decision that rests on something replaced, and weigh it against the replacement: `{id}` the decision, `{replacement_id}` the entry that replaced what it rested on.

#### If none is left

→ Return to caller.

#### If it is yours and still holds

It stands: record that it does.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger hold {work_unit}.discussion.{topic} --entry {id} --after {replacement_id} <<'JSON'
{"by": "claude", "who_moved_whom": "none"}
JSON
```

→ Return to **A. The Next One**.

#### If it is yours and has to change

Raise its replacement, which goes where the ask rule sends it. `{reason}` is `new-fact` where a finding caused it, `{cause_id}` that finding, or `other-topic` where another topic's decision did, `{cause_id}` that decision.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `--replaces {id} --reason {reason} --cause {cause_id}`, put = `talk`, and follow its instructions as written.

→ On return, proceed to **A. The Next One**.

#### Otherwise

It is the person's, and is settled with them: say what changed under it, and whether you think it still holds.

**STOP.** Wait for the person's answer.

**If they say it stands:**

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger hold {work_unit}.discussion.{topic} --entry {id} --after {replacement_id} <<'JSON'
{"by": "person", "who_moved_whom": "none"}
JSON
```

→ Return to **A. The Next One**.

**If they give it a new answer of their own:**

It is their replacement, recorded as theirs: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **A. The Next One**.

**If they agree it has to change and leave the answer to you:**

Raise its replacement, which always comes to them, as above: load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `--replaces {id} --reason {reason} --cause {cause_id}`, put = `talk`, and follow its instructions as written.

→ On return, proceed to **A. The Next One**.

**Otherwise:**

Talk it through; it is settled once they have said.

→ Return to **A. The Next One**.

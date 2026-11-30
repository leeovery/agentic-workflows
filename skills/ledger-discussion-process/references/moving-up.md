# Moving Up

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Taking the talk up from the topic to where it now belongs: the epic's discovery, or the product's conversation, the only place a single-topic unit's talk moves up to.

Suggest going there in a line; only the person's word moves it.

**STOP.** Wait for the person's answer.

**If they keep the talk here:**

→ Return to caller.

**If it moves to the epic's discovery:**

Bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written. Then move, in this conversation:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs enter discovery {work_unit} --move
```

Once it enters, the conversation carries on there.

Invoke `/ledger-discovery none {work_unit}`.

**Otherwise:**

It moves to the product's conversation. Bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written. Then move, in this conversation:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs enter discovery product --move
```

Once it enters, the conversation carries on there.

Invoke `/ledger-discovery none none`.

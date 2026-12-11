# Moving Up

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Taking the talk up from the topic to where it now belongs, or where a point that came up belongs: the epic's discovery, or the product's conversation, the only place a single-topic unit's talk moves up to.

Suggest going there in a line; only the person's word moves it.

→ Proceed to **A. Their Word**.

## A. Their Word

**STOP.** Wait for the person's answer.

**If they keep the talk here:**

Where a point that came up belongs up there, it stays here as work no topic owns: note it in the log, where the close's payload offers it as a candidate.

→ Return to caller.

**If it moves to the epic's discovery:**

Before the talk moves, bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written.

Then move, in this conversation:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs enter discovery {work_unit} --move
```

Once it enters, the conversation carries on there.

Invoke `/workflows-discovery none {work_unit}`.

**If it moves to the product's conversation:**

Before the talk moves, bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written.

Then move, in this conversation:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs enter discovery product --move
```

Once it enters, the conversation carries on there.

Invoke `/workflows-discovery none none`.

**Otherwise:**

Their words take neither way: ask plainly whether to move the talk, and where.

→ Return to **A. Their Word**.

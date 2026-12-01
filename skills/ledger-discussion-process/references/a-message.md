# A Message from Another Topic

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Taking in another topic's reasoning about something this topic owns. It is decided here, in this topic's frame.

`{message}` is the message's `NNN-slug` file name, and `{id}` its question on the map.

→ Proceed to **A. Its Question**.

## A. Its Question

#### If its question is on the map

It went on at the entry, or came with the message.

→ Proceed to **B. Taking It In**.

#### Otherwise

The message came in since the entry: its question goes on now, read from what it asks, with `"from_before"` where the message carries a point from before. To ask it: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **B. Taking It In**.

## B. Taking It In

Take it in as conversation: what it says, what it touches here, and what you would do about it. Then mark the message answered:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs topic answered {work_unit} {topic} {message} --entry {id}
```

→ Return to caller.

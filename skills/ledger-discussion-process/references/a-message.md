# A Message from Another Topic

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Taking in another topic's reasoning about something this topic owns. It is decided here, in this topic's frame.

Take it in as conversation: what it says, what it touches here, and what you would do about it. Its question is on the map from the entry; one that came in since goes on now, asked with its id from before where the message carries one. Then mark the message answered, `{message}` being its `NNN-slug` file name and `{id}` its question:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs topic answered {work_unit} {topic} {message} --entry {id}
```

→ Return to caller.

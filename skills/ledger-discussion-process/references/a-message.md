# A Message from Another Topic

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Taking in another topic's reasoning about something this topic owns. It is decided here, in this topic's frame.

`{message}` is the message's `NNN-slug` file name, and `{entry}` the entry that answers it: its question on the map, or, for a message that brings an experiment's report, the finding that took the report's result in.

→ Proceed to **A. Its Question**.

## A. Its Question

#### If the message brings an experiment's report

It asks no question: the finding that takes its result in answers it.

→ Proceed to **B. Taking It In**.

#### If its question is on the map

It went on at the entry, or came with the message. `{entry}` is that question.

→ Proceed to **B. Taking It In**.

#### Otherwise

The message came in since the entry: its question goes on now, read from what it asks, with `"from_before"` where the message carries a point from before. `{entry}` is that question.

To ask it: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **B. Taking It In**.

## B. Taking It In

#### If the message brings an experiment's report that `topic waiting` still names

The laboratory sent its result here because the question it measured was settled before it reported, and its result is not yet taken in. `{entry}` is the finding that takes it in.

Load **[experiments.md](experiments.md)** from **When It Reports**, and follow its instructions as written.

→ On return, proceed to **C. Answered**.

#### If the message brings an experiment's report that `topic waiting` no longer names

A break took its result in already: it is in the record, and nothing more is said of it. `{entry}` is the finding that took it in, the one citing the report.

→ Proceed to **C. Answered**.

#### Otherwise

Take it in as conversation: what it says, and what it touches here.

→ Proceed to **C. Answered**.

## C. Answered

Mark the message answered:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs topic answered {work_unit} {topic} {message} --entry {entry}
```

→ Return to caller.

# A Message from Another Topic

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Taking in another topic's reasoning about something this topic owns. It is decided here, in this topic's frame.

`{message}` is the message's `NNN-slug` file name, and `{entry}` the question its answer is marked against, as **A. Its Question** sets it.

→ Proceed to **A. Its Question**.

## A. Its Question

#### If the message brings an experiment's report

It asks no question of its own: `{entry}` is the question its experiment measured, which stands on this topic.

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

The laboratory sent its result here because the question it measured was settled before it reported, and its result is not yet taken in.

Load **[experiments.md](experiments.md)** from **When It Reports**, and follow its instructions as written.

→ On return, proceed to **C. Answered**.

#### If the message brings an experiment's report that `topic waiting` no longer names

A break took its result in already: it is in the record, and nothing more is said of it.

→ Proceed to **C. Answered**.

#### Otherwise

Take it in as conversation: what it says, and what it touches here.

→ Proceed to **C. Answered**.

## C. Answered

Mark the message answered:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs topic answered {work_unit} {topic} {message} --entry {entry}
```

→ Return to caller.

---
name: ledger-discussion-process
description: Ledger's discussion phase. Reached only through a Ledger handoff, never invoked directly; work comes into Ledger through /ledger.
user-invocable: false
allowed-tools: Bash(node .claude/skills/ledger-engine/scripts/engine.cjs *)
---

# Discussion

This is where one topic of the product is designed. You and the person talk it through as two senior engineers would: exploring it, pushing on each other's ideas, weighing approaches, following false paths and finding the edges the product's user will meet, until what the product does here is clear and decided. It is a conversation first. Ledger sits beside it and keeps the record: the steps below write down what the conversation settles, at the points where it settles, so the person never has to manage it.

It starts from the topic's brief, the topics already decided, the messages other topics send it, and the product record, with the views the person stated in the product's conversation. A view of theirs that bears on this topic, and that the product record holds no decision for, is your position here, and is decided here. What it settles is the topic's record, which the spec is written from and every later topic reads; its log is read by the next session on the topic and by the reviewers.

**Stay in your lane.** Decide what the product does here and why: the decisions, the ways weighed, the edges and the false paths. Nothing here plans or builds; code comes in as evidence.

## Arguments

- `$0` — **work_type**: `epic` or `feature`.
- `$1` — **work_unit**.
- `$2` — **topic**. A single-topic unit's topic is the unit: topic = `$2`, or `$1` where it is left off.

## Instructions

Load **[framework.md](../ledger-shared/references/framework.md)** and follow its instructions as written.

## Done When

The topic's `decided` checklist is closed and the person has said yes at its decided gate, the engine then holding the topic decided, with the product-record lines and candidates the yes covered; a feature's topic, which has no decided gate, once its checklist is closed and its payload staged into the spec.

---

## Step 1: Entering

Every engine call is `node .claude/skills/ledger-engine/scripts/engine.cjs {verb} …`.

Load **[entering.md](references/entering.md)** and follow its instructions as written.

→ On return, proceed to **Step 2**.

---

## Step 2: The Conversation

`back` is what sent the talk back into the conversation, where something did, the close or the settling of what was left: `waiting`, `point`, `open` or `reading`; `none` on the way in from **Step 1**.

Load **[the-conversation.md](references/the-conversation.md)** with back = `{back}`, and follow its instructions as written.

→ On return, proceed to **Step 3**.

---

## Step 3: Closing

Load **[closing.md](references/closing.md)** and follow its instructions as written.

---

## At Any Point

These can come up anywhere in the conversation. Each is taken when it comes, never held for a break; then the conversation carries on where it was, unless the request ends the session.

### Points That Belong Elsewhere

A point comes up whose home is not this topic, or the talk itself rises past it: another topic's, the epic's or the product's, or work no topic owns.

Where its home is the epic or the product: load **[moving-up.md](references/moving-up.md)** and follow its instructions as written.

Any other: load **[sending-a-message.md](references/sending-a-message.md)** and follow its instructions as written.

### Settling What Is Left

The person hands what is still open to you ("settle what's left", "decide the rest", "your call on the rest"): load **[settling-the-rest.md](references/settling-the-rest.md)** from **The Handover**, and follow its instructions as written.

### Backlogging

The person puts something off for later ("roadmap it", "inbox it", "backlog that", "push it back"): a question of this topic, or work no topic owns.

Load **[backlogging.md](references/backlogging.md)** and follow its instructions as written.

### Postponing the Topic

The person pushes this topic, or another of the epic by name, back to the roadmap ("postpone this", "move the loyalty topic to v2").

Load **[postponing-the-topic.md](references/postponing-the-topic.md)** and follow its instructions as written.

### Cancelling the Topic

The person calls the topic off, or you agree it is not worth pursuing; one wanted later is postponed instead.

Load **[cancelling-the-topic.md](references/cancelling-the-topic.md)** and follow its instructions as written.

### A Shared File

The person shares a file, a path or an image.

Load **[sharing-a-file.md](references/sharing-a-file.md)** and follow its instructions as written.

### A File's Status

The person changes a shared file's status in words: `asset status {work_unit} {path} {status:[canonical|reference]} [--entry {id}]`.

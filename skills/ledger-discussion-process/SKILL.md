---
name: ledger-discussion-process
description: Ledger's discussion phase. Reached only through a Ledger handoff, never invoked directly; work comes into Ledger through /ledger.
user-invocable: false
allowed-tools: Bash(node .claude/skills/ledger-engine/scripts/engine.cjs *)
---

# Discussion

This is where one topic of the product is designed. You and the person talk it through as two senior engineers would: exploring it, pushing on each other's ideas, weighing approaches, following false paths and finding the edges the product's user will meet, until what the product does here is clear and decided. It is a conversation first. Ledger sits beside it and keeps the record: the steps below write down what the conversation settles, at the points where it settles, so the person never has to manage it. Nothing here plans or builds; code comes in as evidence.

What it starts from: the topic's brief, written when the work was shaped, with discovery's logs and the seeds the work came from; the records of the topics already decided; the product record, the person's views of the product and the directions they dropped; the messages other topics send; and earlier work's decisions in this area. A view of the person's that bears on this topic, and that no decision yet holds, is your position here, and is decided here. What reads what it leaves: the spec is written from the topic's decided record; every later topic reads that record; and the next session on the topic, the background reviewer and the closing reader read its log.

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

These moves run in order, and they are quick: the person should be talking within a minute. Every engine call is `node .claude/skills/ledger-engine/scripts/engine.cjs {verb} …`.

Load **[entering.md](references/entering.md)** and follow its instructions as written.

→ Proceed to **Step 2**.

---

## Step 2: The Conversation

The conversation is the work. Everything in it holds for every turn, for as long as the topic is open.

Load **[the-conversation.md](references/the-conversation.md)** and follow its instructions as written.

→ Proceed to **Step 3**.

---

## Step 3: Closing

Load **[closing.md](references/closing.md)** and follow its instructions as written.

---

## At Any Point

These can come up anywhere in the conversation. Each is taken when it comes; then the conversation carries on where it was, unless the request ends the session.

### Points That Belong Elsewhere

A detail that informs a decision here stays here: token refresh in an auth topic. A point whose home is another topic, such as the caching strategy that comes up because tokens need caching, is that topic's, and a decision another topic owns changes only through its mailbox. Say so in the talk.

To send it: load **[sending-a-message.md](references/sending-a-message.md)** and follow its instructions as written.

Work no topic owns is no message. Where the person puts it off, it is backlogged (**Backlogging**); otherwise it becomes a candidate at the close. In a single-topic unit, a point that needs decisions of its own is offered the pivot to an epic in a line, and moved only on the person's yes.

On their yes: load **[pivot-to-epic.md](../ledger-shared/references/pivot-to-epic.md)** with work_unit = `{work_unit}`, and follow its instructions as written.

Then send it as a message, the epic's new topic its target. Declined, the point is work no topic owns.

### Settling What Is Left

The person asks to settle what is still open ("decide the rest", "settle what's left").

Before raising a call, or drawing or answering one: load **[raising-a-call.md](../ledger-shared/references/raising-a-call.md)** and follow its instructions as written.

Load **[filling-gaps.md](references/filling-gaps.md)** from **E. Settling the Rest**, with `--asked`, and follow its instructions as written.

### Backlogging

The person puts something off for later ("roadmap it", "inbox it", "backlog that", "push it back"): a question of this topic, or work no topic owns.

Load **[backlogging.md](references/backlogging.md)** and follow its instructions as written.

### Postponing the Topic

The person pushes this topic, or another of the epic by name, back to the roadmap ("postpone this", "move the loyalty topic to v2").

Load **[postponing-the-topic.md](references/postponing-the-topic.md)** and follow its instructions as written.

### Cancelling the Topic

The person calls the topic off, or you agree it is not worth pursuing; one wanted later is postponed instead.

Load **[cancelling-the-topic.md](references/cancelling-the-topic.md)** and follow its instructions as written.

### Moving Up

The talk rises past the topic, to the epic or the product.

Load **[moving-up.md](references/moving-up.md)** and follow its instructions as written.

### A Shared File

The person shares a file, a path or an image.

Load **[importing-shared-files.md](../ledger-shared/references/importing-shared-files.md)** with home = `{work_unit}`, phase = `discussion`, topic = `{topic}`, and follow its instructions as written.

Link each path it answered from the entry it informs, `asset add {work_unit} {path} --entry {id} --status {status:[canonical|reference]}`: canonical from a decision the spec carries, reference otherwise.

### A File's Status

The person changes a shared file's status in words: `asset status {work_unit} {path} {status:[canonical|reference]} [--entry {id}]`.

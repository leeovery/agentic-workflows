# Sending a Message

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

A point whose home is not this topic: where it belongs, and, on the person's word, sending it there as a message, for that topic's session to decide in its own frame. Never visit the target: its record and log stay out of this conversation, and no agent carries the message.

A detail that informs a decision here stays here: token refresh in an auth topic is this topic's point. A point whose home is another topic, such as the caching strategy that comes up because tokens need caching, is that topic's, and a decision another topic owns changes only through its mailbox. Say where it belongs at a natural break, never mid-thread.

→ Proceed to **A. Where It Belongs**.

## A. Where It Belongs

#### If a topic on the epic's map owns it

Say which topic it belongs to and why, and that you would send it there.

→ Proceed to **B. Their Word**.

#### If the unit is a single topic and the point needs decisions of its own

Say so, and offer to make the work an epic, so the point can be a topic of its own.

**STOP.** Wait for the person's answer.

**If they say yes:**

Load **[pivot-to-epic.md](../../ledger-shared/references/pivot-to-epic.md)** with work_unit = `{work_unit}`, and follow its instructions as written.

→ On return, proceed to **C. A New Topic**.

**Otherwise:**

It is work no topic owns: put off, it is backlogged (the skill's **Backlogging**); otherwise it becomes a candidate at the close.

→ Return to caller.

#### Otherwise

Work no topic owns is no message: say so. Put off, it is backlogged (the skill's **Backlogging**); otherwise it becomes a candidate at the close.

→ Return to caller.

## B. Their Word

**STOP.** Wait for the person's answer.

**If they say to send it:**

→ Proceed to **D. The Message**.

**Otherwise:**

It stays where they put it: a point of this topic on its map, or nowhere.

→ Return to caller.

## C. A New Topic

#### If the pivot was refused

What holds the feature was said in a line; the point is work no topic owns, and becomes a candidate at the close.

→ Return to caller.

#### Otherwise

The point is a new topic on the epic's map, `{new_topic}`. Draft its brief at `.ledger/.cache/{work_unit}/discussion/{topic}/brief-{new_topic}.md`: what the point is, where it came up, why it matters, and its open questions. Then add it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs topic add {work_unit} {new_topic} --summary "{summary}" --brief .ledger/.cache/{work_unit}/discussion/{topic}/brief-{new_topic}.md
```

The conversation carries on in this topic; the message goes to the new one, `{target}`.

→ Proceed to **D. The Message**.

## D. The Message

The target is named as the map names it, never a part of one.

- **One ask.** What this topic found, the reasoning, and what the target is asked to decide. A change to a decision the target owns is asked for, never written here.
- **A question that moves.** A question on this topic's map the target is to decide goes with the message, which names it, and moves once the message is sent.

Write the message to `.ledger/.cache/{work_unit}/discussion/{topic}/message-{slug}.md`, its first line the title, and send it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs topic send {work_unit} {target} --from {topic} --content .ledger/.cache/{work_unit}/discussion/{topic}/message-{slug}.md --slug {slug}
```

→ Proceed to **E. Move Its Questions**.

## E. Move Its Questions

#### If the message names a question of this topic's

Move each to the target:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger move {work_unit}.discussion.{topic} --question {id} --to {target} <<'JSON'
{"by": "{by:[person|claude]}", "who_moved_whom": "none"}
JSON
```

→ Proceed to **F. The Report**.

#### Otherwise

→ Proceed to **F. The Report**.

## F. The Report

Draw the report from the path the send answered, its `message_path`, or its `inbox_path` where the target is cancelled:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render send-report {work_unit}.{target} --sent "{path}"
```

→ Return to caller.

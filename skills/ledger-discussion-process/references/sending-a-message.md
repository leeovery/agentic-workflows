# Sending a Message

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

A point whose home is not this topic: where it belongs, and, on the person's word, sending it there as a message, for that topic's session to decide in its own frame, or making it a topic of its own. Never visit the target: its record and log stay out of this conversation, and no agent carries the message.

A detail that informs a decision here stays here: token refresh in an auth topic is this topic's point. A point whose home is another topic, such as the caching strategy that comes up because tokens need caching, is that topic's, and a decision another topic owns changes only through its mailbox. Say where it belongs as it comes up, plainly and in a line; it is never held for a break.

After return, the caller reads:

- `result` — `open` where the person's reply turned to something else, their words not yet taken; `taken` otherwise.

→ Proceed to **A. Where It Belongs**.

## A. Where It Belongs

#### If a topic on the epic's map owns it

Say which topic it belongs to and why, and that you would send it there; where that topic is decided, that a message opens it again.

→ Proceed to **B. Their Word**.

#### If the unit is an epic and the point needs decisions of its own that no topic owns

Say so, and offer to add it to the epic's map as a topic of its own, with its brief.

**STOP.** Wait for the person's answer.

**If they say yes:**

→ Proceed to **D. A New Topic**.

**If they put it off for later:**

Load **[backlogging.md](backlogging.md)** and follow its instructions as written.

→ On return, return to caller.

**If they keep it here:**

It stays here as work no topic owns: the close puts it to the person as a candidate. Note it in the log, where the close's payload takes it up.

→ Return to caller.

**Otherwise:**

Their words turned to something else: it stays here as work no topic owns, noted in the log for the close's payload, and the talk takes what they said. `result` is `open`.

→ Return to caller.

#### If the unit is a single topic and the point needs decisions of its own

Say so, and offer to make the work an epic, so the point can be a topic of its own.

**STOP.** Wait for the person's answer.

**If they say yes:**

→ Proceed to **C. The Pivot**.

**If they put it off for later:**

Load **[backlogging.md](backlogging.md)** and follow its instructions as written.

→ On return, return to caller.

**If they keep it here:**

It stays here as work no topic owns: the close puts it to the person as a candidate. Note it in the log, where the close's payload takes it up.

→ Return to caller.

**Otherwise:**

Their words turned to something else: it stays here as work no topic owns, noted in the log for the close's payload, and the talk takes what they said. `result` is `open`.

→ Return to caller.

#### Otherwise

Work no topic owns, needing no decisions of its own here: say plainly where it goes, put off for later on the roadmap or in the inbox, or kept for the close to put to the person as a candidate.

**STOP.** Wait for the person's answer.

**If they put it off for later:**

Load **[backlogging.md](backlogging.md)** and follow its instructions as written.

→ On return, return to caller.

**If they keep it here:**

It stays here as work no topic owns: the close puts it to the person as a candidate. Note it in the log, where the close's payload takes it up.

→ Return to caller.

**Otherwise:**

Their words turned to something else: it stays here as work no topic owns, noted in the log for the close's payload, and the talk takes what they said. `result` is `open`.

→ Return to caller.

## B. Their Word

**STOP.** Wait for the person's answer.

**If they say to send it:**

→ Proceed to **E. The Message**.

**If they keep it here, or let it go:**

It stays where they put it: a point of this topic on its map, or nowhere.

→ Return to caller.

**Otherwise:**

Their words turned to something else: the point stays where it was, and the talk takes what they said. `result` is `open`.

→ Return to caller.

## C. The Pivot

The work is made an epic first, so the point can be a topic of its own.

Load **[pivot-to-epic.md](../../ledger-shared/references/pivot-to-epic.md)** with work_unit = `{work_unit}`, and follow its instructions as written.

#### If the pivot was refused

What holds the feature was said in a line. The point is work no topic owns, which the close puts to the person as a candidate: note it in the log, where the close's payload takes it up. `result` is `taken`.

→ Return to caller.

#### Otherwise

It is an epic from here: `work_type` is `epic`.

→ Proceed to **D. A New Topic**.

## D. A New Topic

The point is a new topic on the epic's map, `{new_topic}`. Draft its brief at `.ledger/.cache/{work_unit}/discussion/{topic}/brief-{new_topic}.md`: what the point is, where it came up, why it matters, and its open questions. Then add it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs topic add {work_unit} {new_topic} --summary "{summary}" --brief .ledger/.cache/{work_unit}/discussion/{topic}/brief-{new_topic}.md
```

Its brief holds the point, and the conversation carries on in this topic.

#### If a question on this topic's map is the new topic's to decide

It goes there with a message, `{target}` the new topic.

→ Proceed to **E. The Message**.

#### Otherwise

→ Return to caller.

## E. The Message

The target is named as the map names it, never a part of one.

- **One ask.** What this topic found, the reasoning, and what the target is asked to decide. A change to a decision the target owns is asked for, never written here.
- **A question that moves.** A question on this topic's map the target is to decide goes with the message, which names it, and moves once the message is sent.

Write the message to `.ledger/.cache/{work_unit}/discussion/{topic}/message-{slug}.md`, its first line the title, and send it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs topic send {work_unit} {target} --from {topic} --content .ledger/.cache/{work_unit}/discussion/{topic}/message-{slug}.md --slug {slug}
```

→ Proceed to **F. Move Its Questions**.

## F. Move Its Questions

#### If the message names a question of this topic's

Move each to the target:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger move {work_unit}.discussion.{topic} --question {id} --to {target} <<'JSON'
{"by": "{by:[person|claude]}", "who_moved_whom": "none"}
JSON
```

→ Proceed to **G. The Report**.

#### Otherwise

→ Proceed to **G. The Report**.

## G. The Report

Draw the report from the path the send answered, its `message_path`, or its `inbox_path` where the target is cancelled:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render send-report {work_unit}.{target} --sent "{path}"
```

→ Return to caller.

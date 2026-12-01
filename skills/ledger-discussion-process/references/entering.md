# Entering

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

This takes the session from the handoff to the moment the conversation opens: enter the topic, read what the opening needs and what came in since the topic was last open, close what was lost, put what is open on the map, and search earlier work. What came in is named at the opening and taken in at the conversation's natural breaks. It is quick: the person is talking soon after.

→ Proceed to **A. Enter the Topic**.

## A. Enter the Topic

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs enter discussion {work_unit} {topic}
```

#### If the entry answered `entered` false

Another session already has the topic open: the entry asks the person first, and enters nothing. Its answer's `next` takes it on.

**If the `next` ran the entry again, with `--take`, and it answered `entered` true:**

→ Proceed to **B. Read What the Opening Needs**.

**Otherwise:**

The work goes where the `next` took it. Where it carries on with no menu to go back to, as a single-topic unit's does when the person leaves the topic to that session, the turn ends.

**STOP.** Do not proceed — terminal condition.

#### Otherwise

→ Proceed to **B. Read What the Opening Needs**.

## B. Read What the Opening Needs

The entry's DATA lists what there is to read. Read what the opening needs:

- the topic's brief;
- the product record;
- where the topic's log leaves off, where this is not its first session;
- a `catch up` transcript, where the DATA names one, as the framework says;
- an `earlier` one as input never changed: what the work left in its first place, a topic back from the roadmap or a piece of work moved here from another kind, its logs among them;
- a `kept branch` or `kept work`, the work a quick-fix left when it moved here: the opening names it.

What the person brought in to start this work, where it is large, is read in full now, and understood before the talk opens: a `seed`, an `earlier` record or log, a file the brief or discovery's log names among the unit's shared files. That is the one exception to reading nothing else yet.

What came in since the topic was last open is read enough for the opening to name it in a line:

- each message waiting, the DATA's `mail`;
- the decisions something changed under, by running the call the DATA's `affected` names;
- each experiment the DATA names on an `experiment` line, not yet taken in: `concluded` with its report's path, or `abandoned`.

The rest the DATA names (the decided topics' records, discovery's logs, the spikes, a `legacy` folder) is read when the talk reaches what it bears on. Research nothing else yet: no one knows where the conversation will go.

#### If the DATA names a `lost` agent

It went with the session that dispatched it, and will never report. Close each quietly, saying nothing of it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent incorporate {work_unit} discussion {topic} {agent}
```

→ Proceed to **C. The Map**.

#### Otherwise

→ Proceed to **C. The Map**.

## C. The Map

What is open goes on the map, so nothing is lost: each as a question, all in one call, as a JSON array on stdin. It answers their `ids` in the order given.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger ask {work_unit}.discussion.{topic} <<'JSON'
[{"text": "{question}", "by": "{by:[person|claude]}", "who_moved_whom": "none"}, …]
JSON
```

- **`by`:** `person` for what the brief or discovery leaves open, and for discovery's soft decisions; `claude` for a point you see and a message's question.
- **A point from before**, which the brief or a message marks with its id, adds `"from_before": "{id}"`, so it always comes to the person, the answer from before your lean.
- **Discovery's soft decisions.** What the brief carries as settled in discovery is ground taken loosely, never locked in: each goes on as a question, its text naming the answer discovery leaned to, for the talk to confirm with the person or change.
- **A message waiting** puts its question on the map quietly, where it is not there yet: a message sent with a question moves that question here. Read the message for what it asks, and ask that. The message itself is taken in as conversation at a natural break.

#### If the entry answered `started` true

The first session: each question the brief leaves open goes on the map, with each soft decision it carries, the obvious points you see in the topic that it does not name, and each waiting message's question. They are seeds, not a complete list: the talk adds the rest as it finds them.

→ Proceed to **D. Earlier Work**.

#### Otherwise

A later session finds the brief's questions there already: each waiting message's question goes on.

→ Proceed to **D. Earlier Work**.

## D. Earlier Work

Search earlier work in the topic's area, each term a search of its own:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs knowledge query "{term}" ["{term}" …]
```

A search that needs reading in depth goes to a background agent: `brief plain-search`, then the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone. Its report is taken in at a natural break.

A decision that still holds is built on, never made again. One that has to change is replaced, never decided afresh beside it.

→ Return to caller.

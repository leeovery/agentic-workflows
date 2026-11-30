# Entering

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

This takes the session from the handoff to the moment the conversation opens: enter the topic, read what the opening needs, put what is open on the map, and search earlier work. Nothing that is waiting is dealt with here: the conversation takes it in at its natural breaks. It is quick: the person is talking soon after.

→ Proceed to **A. Enter the Topic**.

## A. Enter the Topic

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs enter discussion {work_unit} {topic}
```

#### If the entry answered `entered` false

Another session already has the topic open: the entry asks the person first, and enters nothing. Its answer's `next` takes it on.

**If the person took the topic over and the entry ran again with `--take`:**

→ Proceed to **B. Read What the Opening Needs**.

**Otherwise:**

The work goes where the `next` took it. Where the person leaves it to that session and the gate's `next` is to carry on — a single-topic unit's, with no menu to go back to — the turn ends.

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

What is open goes on the map, so nothing is lost. Each goes on as a question:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger ask {work_unit}.discussion.{topic} <<'JSON'
{"text": "{question}", "by": "{by:[person|claude|review]}", "who_moved_whom": "none"}
JSON
```

A point from before, which the brief or a message marks with its id, goes on with that id, adding `"from_before": "{id}"`, so it always comes to the person, the answer from before your lean.

Each message waiting, the DATA's `mail`, puts its question on the map quietly: read it for what it asks, and ask that. The message itself is taken in as conversation at a natural break.

What the person settled in discovery is working ground: never asked again unless something here contradicts it or they reopen it. What the brief leaves open is still open.

#### If the entry answered `started` true

The first session: each question the brief leaves open goes on the map, with the obvious points you see in the topic that it does not name. They are seeds, not a complete list: the talk adds the rest as it finds them. Then each waiting message's question.

→ Proceed to **D. Earlier Work**.

#### Otherwise

A later session finds the brief's questions there already: each waiting message's question goes on, where it is not there yet.

→ Proceed to **D. Earlier Work**.

## D. Earlier Work

Search earlier work in the topic's area, each term a search of its own:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs knowledge query "{term}" ["{term}" …]
```

A search that needs reading in depth goes to a background agent: `brief plain-search`, then the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone.

A decision that still holds is built on, never made again. One that has to change is replaced, never decided afresh beside it.

→ Return to caller.

# Entering

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

This takes the session from the handoff to the moment the conversation opens: enter the topic, read what the opening needs and what came in since the topic was last open, the agents' reports among it, close what was lost, put what is open on the map, and search earlier work. What came in is named at the opening and taken in at the conversation's natural breaks. It is quick: the person is talking soon after.

→ Proceed to **A. Enter the Topic**.

## A. Enter the Topic

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs enter discussion {work_unit} {topic}
```

#### If the entry answered `entered` false

Another session already has the topic open: the entry asks the person first, and enters nothing.

**If the person took the topic over, its `next` running the entry again with `--take`:**

→ Proceed to **B. Read What the Opening Needs**.

**If the work type is `epic`:**

The person left the topic to that session, and the epic's menu is where the work goes.

Its `next` takes the work on.

**Otherwise:**

The person left the topic to that session, and a single-topic unit has no menu to go back to: the turn ends.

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

What came in since the topic was last open is read in one call, enough for the opening to name it in a line: the messages waiting, the decisions something changed under, each experiment that has reported or been abandoned and is not yet taken in, by its `title`, and the calls of yours that landed since the person last looked. It is the read the opening's own break takes in, never made again there.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs topic waiting {work_unit} {topic}
```

A report an agent left since the topic was last open is a `landed` line of the DATA. Where it names one, see where the agents stand: the scan moves each such report to `pending`, so the opening names it and its break can carry it as it carries any scan's.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent scan {work_unit} discussion {topic}
```

The rest the DATA names (the decided topics' records, discovery's logs, the spikes, a `legacy` folder) is read when the talk reaches what it bears on. Research nothing else yet: no one knows where the conversation will go.

→ Proceed to **C. What Was Lost**.

## C. What Was Lost

An agent the DATA names `lost` went with the session that dispatched it, and will never report.

#### If a `lost` agent is not yet closed

Close it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent incorporate {work_unit} discussion {topic} {agent}
```

**If it is a review or a closing reader:**

It is closed quietly: a later review, or the close, sends another.

→ Return to **C. What Was Lost**.

**If it is one half of a perspective pair:**

The synthesis reads the pair whole, and this one never will be: close the other half too, `agent incorporate {work_unit} discussion {topic} {other_half}`, unread where it left a report. The opening names the pair in a line, never a half's report apart, and offers it again.

→ Return to **C. What Was Lost**.

**Otherwise:**

A deep dive or a synthesis: the opening names it in a line, and offers it again.

→ Return to **C. What Was Lost**.

#### Otherwise

→ Proceed to **D. The Map**.

## D. The Map

What is open goes on the map, so nothing is lost, each as a question:

- **A first session**, where the entry answered `started` true: each question the brief leaves open, each lean of the person's it carries, the obvious points you see in the topic that it does not name, and each waiting message's question not on the map yet. They are seeds, not a complete list: the talk adds the rest as it finds them.
- **A later session**: the brief's questions are there already, and each waiting message's question not on the map yet goes on.

How each is written:

- **`by`:** `person` for what the brief or discovery leaves open, and for the person's leans; `claude` for a point you see and a message's question.
- **A point from before**, which the brief or a message marks with its id, adds `"from_before": "{id}"`, so it always comes to the person, the answer from before your lean.
- **A lean of the person's**, a soft decision the brief carries, is ground discovery took loosely, never locked in: its text asks the question, and it adds `"lean": "{the answer discovery leaned to}"`, so it always comes to the person, for the talk to confirm or change.
- **A message waiting** puts its question on the map quietly: a message sent with a question moves that question here already. Read the message for what it asks, and ask that. The message itself is taken in as conversation at a natural break. A message that brings an experiment's report asks nothing: the finding that takes its result in answers it.

#### If there are points to add

All go on in one call, as a JSON array on stdin. It answers their `ids` in the order given.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger ask {work_unit}.discussion.{topic} <<'JSON'
[{"text": "{question}", "by": "{by:[person|claude]}", "who_moved_whom": "none"}, …]
JSON
```

→ Proceed to **E. Earlier Work**.

#### Otherwise

The map is as the last session left it.

→ Proceed to **E. Earlier Work**.

## E. Earlier Work

#### If the DATA reads `stays decided`

The topic is decided, entered only for what changed under its decisions: there is nothing to search.

→ Return to caller.

#### Otherwise

Search earlier work in the topic's area, each term a search of its own:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs knowledge query "{term}" ["{term}" …]
```

A search that needs reading in depth goes to a background agent: `brief plain-search`, then the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone. Its report is taken in at a natural break.

A decision that still holds is built on, never made again. One that has to change is replaced, never decided afresh beside it.

→ Return to caller.

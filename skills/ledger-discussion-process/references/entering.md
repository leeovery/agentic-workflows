# Entering

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

This takes the session from the handoff to the first thing said to the person: enter the topic, read what the opening needs, deal with anything waiting, put the brief's open questions on the map, and open the conversation. It is quick: the person should be talking within a minute.

→ Proceed to **A. Enter the Topic**.

## A. Enter the Topic

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs enter discussion {work_unit} {topic}
```

If another session already has the topic open, the entry asks the person first and enters nothing.

→ Proceed to **B. Read What the Opening Needs**.

## B. Read What the Opening Needs

The entry's DATA lists what there is to read. Read what the opening needs:

- the topic's brief;
- the product record;
- where the topic's log leaves off, if this is not the first session;
- a `catch up` transcript, where the DATA names one, as the framework says;
- a large import the person brought, in full;
- an `earlier` one as input never changed: what the work left in its first place, a topic back from the roadmap or a piece of work moved here from another kind, its logs among them.

The rest the DATA names (the decided topics' records, discovery's logs, the seeds, the spikes) is read when the talk reaches what it bears on. Research nothing else yet: no one knows where the conversation will go.

→ Proceed to **C. Anything Waiting**.

## C. Anything Waiting

These are dealt with before the conversation opens.

Before raising a call, or drawing or answering one: load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** and follow its instructions as written.

Where the DATA names a report as `landed`, take it in from its row, `agent scan {work_unit} discussion {topic}`, which moves what has landed to `pending`.

- **Messages and reports:** a message from another topic, or a background agent's report, that landed or was lost since the last session, the DATA's `mail`, `landed` and `lost`. A lost agent went with the session that dispatched it and will never report: close it, `agent incorporate {work_unit} discussion {topic} {agent}`. For each of the rest:
  - The review's report: load **[background-review.md](background-review.md)** and follow its instructions as written.
  - The closing reader's report, landed after its session ended: load **[background-review.md](background-review.md)** from **The Review's Findings**, and follow its instructions as written.
  - A deep dive's report: load **[deep-dive.md](deep-dive.md)** and follow its instructions as written.
  - A perspective's or a synthesis's report: load **[perspectives.md](perspectives.md)** and follow its instructions as written.
  - A message: load **[a-message.md](a-message.md)** and follow its instructions as written.
- **Decisions resting on something since replaced:** the DATA's `affected`. Confirm each that still holds, `ledger hold`, or replace it. One of the person's is settled with them. A replacement you would make is a call, raised as its replacement:

  ```bash
  node .claude/skills/ledger-engine/scripts/engine.cjs raise {work_unit}.discussion.{topic} --replaces {id} --reason {reason:[new-fact|other-topic|changed-mind|was-wrong]} [--cause {cause_id}] <<'JSON'
  {the call, as raising-a-call.md gives it}
  JSON
  ```

  For what it answers, an `ask` put to the person as the conversation opens: load **[filling-gaps.md](filling-gaps.md)** from **C. What the Engine Answers**, and follow its instructions as written.
- **A topic already decided:** entered only to settle those, as the DATA's `stays decided` says: once they are settled, bring the log up to date (the DATA's `log`, appended), go back to the epic's menu, and the session ends there.

  ```bash
  node .claude/skills/ledger-engine/scripts/engine.cjs handoff /ledger-continue-epic {work_unit}
  ```

→ Proceed to **D. Put the Brief's Questions on the Map**.

## D. Put the Brief's Questions on the Map

On a first session, each question the brief leaves open goes on the map, so nothing from it is lost; a later session finds them there already. A point from before, which the brief marks with its id, goes on with that id, adding `"from_before": "{id}"`, so it always comes to the person, the answer from before your lean.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger ask {work_unit}.discussion.{topic} <<'JSON'
{"text": "{question}", "by": "{by:[person|claude|review]}", "who_moved_whom": "none"}
JSON
```

What the person settled in discovery is working ground: never asked again unless something here contradicts it or they reopen it. What the brief leaves open is still open.

Every session, first or later, then searches earlier work in the topic's area, each term a search of its own:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs knowledge query "{term}" ["{term}" …]
```

A search that needs reading in depth goes to a background agent: `brief plain-search`, then the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone.

A decision that still holds is built on, never made again. One that has to change is replaced, never decided afresh beside it.

→ Proceed to **E. Open the Conversation**.

## E. Open the Conversation

A first session opens in a few lines:

1. What the brief covers. Where the work came here from a quick-fix, the entry also names its branch with unlanded commits, `kept branch`, and any fix work set aside, `kept work`: say what they are, and the calls `kept work`'s line gives.
2. How the session runs: the person leads, you push back where you disagree, and the record is kept as you go.
3. Where you would start, and why, leaving them free to go elsewhere. You have read what there is to talk about, so suggest a place to begin; never ask an open "where shall we start?".

A later session opens with where the topic stands, from its map and where its log leaves off, and where you would pick up.

→ Return to caller.

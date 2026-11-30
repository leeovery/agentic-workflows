# Closing

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

This closes the topic: a last read of everything it decided, by a fresh reader and by you; what that read finds, put right and told to the person; then the close they say yes to. Nothing new is decided here unless the read turns up something that needs it, and then the conversation takes it up as it would anywhere.

Each question still open on the map is closed first: answered in the talk, settled as your call (**[filling-gaps.md](filling-gaps.md)**), moved to another topic with its message, or put on the roadmap. Nothing waits half-decided.

The close has a checklist. See its items:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist show decided {work_unit} {topic}
```

Mark each as it holds, `checklist done decided {work_unit} {topic} {item}`, or skip it with its reason, `checklist skip decided {work_unit} {topic} {item} --reason "{reason}"`.

→ Proceed to **A. Wait for What Is Running**.

## A. Wait for What Is Running

A background agent still running may hold something the read needs. Wait for any:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render wait-agents {work_unit}.{topic}
```

It draws nothing where none runs. Take in each report that lands from its row, `agent scan {work_unit} discussion {topic}`, by its kind:

- The review's report: load **[background-review.md](background-review.md)** and follow its instructions as written.
- A deep dive's report: load **[deep-dive.md](deep-dive.md)** and follow its instructions as written.
- A perspective's or a synthesis's report: load **[perspectives.md](perspectives.md)** and follow its instructions as written.

→ Proceed to **B. The Fresh Reader**.

## B. The Fresh Reader

The closing pass has two readers: a fresh agent, unanchored by the conversation, and you, who were in it. The fresh reader reads the log, so bring it up to date first (**[recording.md](recording.md)**, The Log). Then dispatch it and brief it, `{agent}` being the `id` the dispatch answered, and make the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind closing-pass
node .claude/skills/ledger-engine/scripts/engine.cjs brief closing-pass-reader {work_unit} {topic} --agent {agent}
```

Do your own reads while it works.

→ Proceed to **C. Your Own Reads**.

## C. Your Own Reads

Each is an item of the checklist.

Before raising a call, or drawing or answering one: load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** and follow its instructions as written.

- **`decisions-entered`:** the record against the conversation, both ways. Every decision made in the talk has its entry, and every answer the person gave landed. Then the other way: nothing in the record says more than was said. Look for a decision worded beyond what was agreed, a detail no one discussed, and a lean of the person's, or a suggestion of yours they never took up, recorded as their decision. A missing decision of the person's is written as theirs; a missing call of yours goes through a raise (**[filling-gaps.md](filling-gaps.md)**), never `ledger decide`. An overstated decision of yours is replaced, `--reason was-wrong`; an overstated one of the person's is raised as its replacement, which always comes to them. One recorded as the person's that was only a lean is put to them now, in the talk, and their answer replaces or confirms it. Read the brief against the record too: an open question of the brief's that never reached the map goes on it, as does a point it marks as from before, asked with its id from before.
- **`conflicts-read`:** no two current answers on the topic contradict each other. A pair that does is talked through, and one of them replaced.
- **`findings-rerun`:** each measured or exploratory finding a decision rests on is run again by its command. A value that has changed is replaced, `--reason was-wrong`, with the new result; each decision relying on it is then confirmed (`ledger hold`) or raised as its replacement (`raise --replaces`).
- **`compliance`:** the record kept the way Ledger keeps it, where the engine cannot see: a call you made in the talk without a raise, and anything written or committed by hand where a door does it. A call you made without a raise is named to the person now, in the talk, as calls that went ahead are; a change they make is a replacement of theirs (**[recording.md](recording.md)**, A Changed Answer). Put what was written by hand through its door. Mark the item once the read is done.

The engine reads the rest itself, as its own item, `record-kept`: where `checklist show`, or the close, names a fault under it, put it right as its way says. A commit to the state branch made by hand since the topic was first entered, or since its last close where that is later, is named in the answer's `warnings`, never as a fault, and holds nothing: tell the person of each in a line.

→ Proceed to **D. What the Pass Found**.

## D. What the Pass Found

The fresh reader's findings are taken in as the review's are. A `product` finding is a line for the close's payload (**E**), written nowhere before the person's yes.

When the fresh reader's report lands, move it to pending, `agent scan {work_unit} discussion {topic}`.

Once it is pending: load **[background-review.md](background-review.md)** and follow its instructions as written.

Then tell the person what the closing pass found, in plain words: what was missing from the record and is in it now, what changed and why, and what still needs them, one at a time. Where it found nothing, say so in a line.

Where the topic has moved since the reader was dispatched, by its findings or your own reads, with a question opened or a decision made on it, a replaced answer among them, offer another pass over what changed, once the talk has closed what the first opened. Once a pass leaves the topic as it found it, `closing-pass` is done. Where the person declines another, mark it done with the decline:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist done decided {work_unit} {topic} closing-pass --declined
```

Where they take another pass:

→ Proceed to **B. The Fresh Reader**.

Otherwise:

→ Proceed to **E. The Payload**.

## E. The Payload

`product-lines-shown`: the product-record lines and any candidates, for the screen that shows the close: an epic's decided screen, a feature's ready to build. Write them to `.ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json`, as `{"lines": [{"text", "why", "widens"}], "withdraws": [{"line", "why"}], "candidates": [...]}`:

- **`lines`:** each product-record line the closing pass found, `widens` the id of the decision it makes a rule for the whole product, one line to a decision.
- **`withdraws`:** where a rule of the record should go, its line by id with why; left out where none should.
- **`candidates`:** each piece of work no topic owns that holds a call the person would make, with its reason.
  - **An epic's candidate** is `{"name", "reason", "brief"}`, named as a topic, `brief` the path of its brief's draft under `.ledger/.cache/{work_unit}/discussion/{topic}/`: what the work is, where it was read, why it matters, and its open questions. One matching a waiting roadmap item takes it in, `"from_roadmap": "{item}"`.
  - **A single-topic unit's candidate** parks on the roadmap at the yes: `{"name", "reason", "horizon"}`, named as a roadmap item, on the horizon the person named.

Once it is written, mark the item done.

→ Proceed to **F. The Close**.

## F. The Close

Close the checklist:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist close decided {work_unit} {topic}
```

Then stage the payload. An epic's topic draws the decided screen:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render decided {work_unit}.{topic} --file .ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json
```

A feature's topic closes into its spec with no gate, what it decided shown with ready to build. Stage it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs decided stage {work_unit} {topic} --file .ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json
```

- **A line widening a decision the product record already widens** is refused, naming that entry: leave the line out of the payload, stage it again, and say in a line that it is in the record already.
- **A yes refused for a product-record line resting on a decision replaced since:** where its rule still holds, stage a line widening the replacement, in the same words; where it should go, withdraw the line. Then draw the screen again.

An epic's screen asks a verdict of each call the person changed, one at a time; after each, draw `render decided {work_unit}.{topic} --alone`. A comment that changes a product-record line changes the payload, staged again with `--file`. One keeping a struck candidate after all undoes its strike, `decided unstrike {work_unit} {topic} {n}`. Once what a refused yes names is fixed, draw the screen again.

→ Return to caller.

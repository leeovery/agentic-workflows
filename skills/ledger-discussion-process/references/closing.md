# Closing

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

This closes the topic: a last read of everything it decided, by a fresh reader and by you; what that read finds, put right and told to the person once; then the close they say yes to. Nothing new is decided here unless the read turns up something that needs it; what needs talking through goes back into the conversation.

Every question on the map is closed before the close, as the conversation settles them: the engine holds the close while one is open.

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

It draws nothing where none runs. Then see what has landed, `agent scan {work_unit} discussion {topic}`, which moves it to `pending`.

#### If a report is pending

Take each in by its kind:

- The review's report: load **[background-review.md](background-review.md)** from **The Review's Findings**, and follow its instructions as written.
- A deep dive's report: load **[deep-dive.md](deep-dive.md)** from **When It Comes Back**, and follow its instructions as written.
- A perspective pair, both reported: load **[perspectives.md](perspectives.md)** from **When Both Have Reported**, and follow its instructions as written.
- A synthesis: load **[perspectives.md](perspectives.md)** from **When the Synthesis Comes Back**, and follow its instructions as written.

→ On return, proceed to **A. Wait for What Is Running**.

#### Otherwise

→ Proceed to **B. The Closing Reader**.

## B. The Closing Reader

The closing pass has two readers: a fresh agent, unanchored by the conversation, and you, who were in it. The fresh reader reads the log: bring it up to date first.

Load **[recording.md](recording.md)** and follow its instructions as written.

The rows `agent scan` answered show whether a closing pass has reported on the topic before.

#### If no `closing-pass` row has a report, or the person took another pass

Dispatch the reader and brief it, `{agent}` being the `id` the dispatch answered, then make the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind closing-pass
node .claude/skills/ledger-engine/scripts/engine.cjs brief closing-pass-reader {work_unit} {topic} --agent {agent}
```

Do your own reads while it works.

→ Proceed to **C. Your Own Reads**.

#### Otherwise

A pass has read the topic at an earlier close: another is offered once your own reads are done, over what changed since.

→ Proceed to **C. Your Own Reads**.

## C. Your Own Reads

Each is an item of the checklist. Read the topic fresh: its record, `ledger record {work_unit} {topic}`, and its log, both whole. What a read puts right that is yours alone lands now; what needs the person is noted for **F. What Still Needs Them**.

- **`decisions-entered`:** the record against the conversation, both ways, as only someone who was in it can. Every thread the talk followed has its entry or its line in the log, a false path among them, and every answer the person gave landed. Then the other way: nothing in the record says more than was said. Look for a decision worded beyond what was agreed, a detail no one discussed, a pushback of the person's softened, and a lean of theirs, or a suggestion of yours they never took up, recorded as their decision. A missing decision of the person's is written as theirs. A missing call of yours goes through a raise, never `ledger decide`; so does an overstated decision of yours, as its replacement, `--reason was-wrong`. An overstated one of the person's, and one recorded as theirs that was only a lean, are noted for them. Read the brief against the record too: an open question of the brief's that never reached the map goes on it, as does a point it marks as from before, asked with its id from before.
- **`conflicts-read`:** no two current answers on the topic contradict each other. A pair that does is noted for them, to talk through.
- **`findings-rerun`:** each measured or exploratory finding a decision rests on is run again by its command. A value that has changed is replaced, `--reason was-wrong`, with the new result; each decision relying on it then stands, `ledger hold`, or is raised as its replacement.
- **`compliance`:** the record kept the way Ledger keeps it, where the engine cannot see: a call you made in the talk without a raise, and anything written or committed by hand where a door does it. A call made without a raise is noted for them, as calls that went ahead are named. Put what was written by hand through its door. Mark the item once the read is done.

The writes go through their doors: a decision, a finding or a question through recording.md, and a call or a replacement of yours through a raise. To record: load **[recording.md](recording.md)** and follow its instructions as written.

For a call or a replacement of yours, its flags as above: load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `{flags}`, put = `talk`, and follow its instructions as written.

The engine reads the rest itself, as its own item, `record-kept`: where `checklist show`, or the close, names a fault under it, put it right as its way says. Where the state's history was committed by hand since the topic was first entered, or since its last close, the answer's `warnings` name each such commit, and it holds nothing: it is told in **E. Telling Them**, in a line, as what it means for the record.

→ Proceed to **D. What the Reader Found**.

## D. What the Reader Found

Wait for the reader, as **A. Wait for What Is Running** waits, then move its report to pending, `agent scan {work_unit} discussion {topic}`.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render wait-agents {work_unit}.{topic}
```

#### If the closing reader's report is pending

Its findings are taken in as the review's are, a `product` finding a line for the close's payload (**H. The Payload**).

Load **[background-review.md](background-review.md)** from **The Review's Findings**, and follow its instructions as written.

→ On return, proceed to **E. Telling Them**.

#### Otherwise

No reader went out at this close.

→ Proceed to **E. Telling Them**.

## E. Telling Them

Tell the person what the closing pass found, once and in plain words: what was missing from the record and is in it now, what changed and why, and what a hand commit means for the record, in a line. Where it found nothing, say so in a line. What still needs them follows, one at a time.

→ Proceed to **F. What Still Needs Them**.

## F. What Still Needs Them

#### If a point needs talking through

A contradiction, a finding that opens ground, or anything more than one answer can settle goes back into the conversation; the close comes round again once the talk has settled it.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If a point is a call or a change to put to them

A lean recorded as their decision, an overstated decision of theirs, or a call made without a raise: put it to them as its raise, its flags `--replaces {id} --reason was-wrong` for a decision of theirs.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `{flags}`, put = `talk`, and follow its instructions as written.

→ On return, proceed to **F. What Still Needs Them**.

#### Otherwise

→ Proceed to **G. Another Pass**.

## G. Another Pass

Mark the pass:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist done decided {work_unit} {topic} closing-pass
```

#### If the mark is refused because the topic has moved since the latest pass was dispatched

Its findings or your own reads opened a question or made a decision, a replaced answer among them. Offer another pass over what changed, in a line.

**STOP.** Wait for the person's answer.

**If they take it:**

The person took another pass.

→ Return to **B. The Closing Reader**.

**Otherwise:**

Mark it with their decline:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist done decided {work_unit} {topic} closing-pass --declined
```

→ Proceed to **H. The Payload**.

#### Otherwise

→ Proceed to **H. The Payload**.

## H. The Payload

`product-lines-shown`: the product-record lines and any candidates, for the screen that shows the close: an epic's decided screen, a feature's ready to build. Write them to `.ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json`, as `{"lines": [{"text", "why", "widens"}], "withdraws": [{"line", "why"}], "candidates": [...]}`:

- **`lines`:** each product-record line the closing pass found, `widens` the id of the decision it makes a rule for the whole product, one line to a decision.
- **`withdraws`:** where a rule of the record should go, its line by id with why; left out where none should.
- **`candidates`:** each piece of work no topic owns that holds a call the person would make, with its reason.
  - **An epic's candidate** is `{"name", "reason", "brief"}`, named as a topic, `brief` the path of its brief's draft under `.ledger/.cache/{work_unit}/discussion/{topic}/`: what the work is, where it was read, why it matters, and its open questions. One matching a waiting roadmap item takes it in, `"from_roadmap": "{item}"`.
  - **A single-topic unit's candidate** parks on the roadmap at the yes: `{"name", "reason", "horizon"}`, named as a roadmap item, on the horizon the person named.

Once it is written, mark the item done.

→ Proceed to **I. The Close**.

## I. The Close

Close the checklist:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist close decided {work_unit} {topic}
```

#### If the close is refused for a message waiting

A message came in while the topic was closing: the conversation takes it in, and the close comes round again.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If the close is refused for anything else

Put right what it names, as its way says.

→ Return to **I. The Close**.

#### Otherwise

→ Proceed to **J. The Screen**.

## J. The Screen

#### If the work type is `feature`

A feature's topic closes into its spec with no gate, what it decided shown with ready to build. Stage it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs decided stage {work_unit} {topic} --file .ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json
```

**If a line is refused for widening a decision the product record already widens:**

Leave the line out of the payload, and say in a line that it is in the record already.

→ Return to **J. The Screen**.

**Otherwise:**

Its answer's `next` carries the work into the spec.

→ Return to caller.

#### Otherwise

An epic's topic draws the decided screen:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render decided {work_unit}.{topic} --file .ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json
```

The screen asks a verdict of each call the person changed, one at a time; after each, draw `render decided {work_unit}.{topic} --alone`. A comment that changes a product-record line changes the payload, staged again with `--file`. One keeping a struck candidate after all undoes its strike, `decided unstrike {work_unit} {topic} {n}`.

**If the screen is refused because something came to the topic since its close:**

The topic moved after its checklist closed: the close runs again.

→ Return to **A. Wait for What Is Running**.

**If a line is refused for widening a decision the product record already widens:**

Leave the line out of the payload, and say in a line that it is in the record already.

→ Return to **J. The Screen**.

**If the yes is refused for a product-record line resting on a decision replaced since:**

Where its rule still holds, put a line widening the replacement in the payload, in the same words; where it should go, withdraw the line.

→ Return to **J. The Screen**.

**Otherwise:**

Its yes's `next` carries the work on.

→ Return to caller.

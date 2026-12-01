# Closing

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

This closes the topic: a last read of everything it decided, by a fresh reader and by you; what that read finds, put right and told to the person once; then the close they say yes to. Nothing new is decided here unless the read turns up something that needs it; what needs talking through goes back into the conversation, `back` saying why, and the close comes round again once the talk has settled it.

Every question on the map is closed before the close, as the conversation settles them: the engine holds the close while one is open.

The close has a checklist. See its items:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist show decided {work_unit} {topic}
```

Mark each as it holds, `checklist done decided {work_unit} {topic} {item}`, or skip it with its reason, `checklist skip decided {work_unit} {topic} {item} --reason "{reason}"`.

→ Proceed to **A. Wait for What Is Running**.

## A. Wait for What Is Running

A background agent dispatched before the close may hold something the read needs. Wait for any:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render wait-agents {work_unit}.{topic}
```

It draws nothing where none runs. Then see what has landed, `agent scan {work_unit} discussion {topic}`, which moves it to `pending`.

#### If a perspective's report is `pending` and no half of its pair is still `in_flight`

Its synthesis goes out now, quietly.

Load **[perspectives.md](perspectives.md)** from **When the Pair Has Reported**, and follow its instructions as written.

→ On return, proceed to **A. Wait for What Is Running**.

#### If a review's, a deep dive's, a synthesis's or a closing reader's report is `pending`, or its row is `acknowledged` with findings or tensions `remaining`

What came back is the conversation's to take in before the close reads the topic, a closing reader's left from an earlier session among it. `back` is `waiting`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### Otherwise

→ Proceed to **B. The Closing Reader**.

## B. The Closing Reader

The closing pass has two readers: a fresh agent, unanchored by the conversation, and you, who were in it. The fresh reader reads the log, so before it goes out, bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written.

The rows `agent scan` answered show whether a closing pass has reported on the topic before.

#### If no `closing-pass` row has a report

The first pass is owed.

→ Proceed to **C. Sending the Reader**.

#### Otherwise

A pass has read the topic at an earlier close: another is offered once your own reads are done, over what changed since (**H. Another Pass**).

→ Proceed to **D. Your Own Reads**.

## C. Sending the Reader

Dispatch the reader and brief it, `{agent}` being the `id` the dispatch answered, then make the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind closing-pass
node .claude/skills/ledger-engine/scripts/engine.cjs brief closing-pass-reader {work_unit} {topic} --agent {agent}
```

#### If you ran your own reads at this close already

The reader goes out again, for another pass or the first one owed: your reads stand.

→ Proceed to **E. What the Reader Found**.

#### Otherwise

Do your own reads while it works.

→ Proceed to **D. Your Own Reads**.

## D. Your Own Reads

Each is an item of the checklist. Where this close sent the talk back and has come round again, a read you ran before it went back is not run again. Read the topic fresh: its record, `ledger record {work_unit} {topic}`, and its log, both whole. What a read puts right that is yours alone lands now, through its door; what needs the person, or a raise of yours, is noted for **G. What Still Needs Them**: no call is raised here.

- **`decisions-entered`:** the record against the conversation and the log, both ways, as only someone who was in it can.
  - Every thread the talk followed has its entry or its line in the log, a false path among them, and every answer the person gave landed. A missing decision of the person's is written as theirs.
  - Nothing in the record says more than was said. A decision worded beyond what was agreed, a detail no one discussed, a pushback of the person's softened, a lean of theirs or a suggestion of yours they never took up recorded as their decision: each is noted for them, to confirm or change.
  - A call of yours the talk made that never landed, and a decision of yours worded beyond what was agreed, are noted as raises of yours.
  - The brief against the record: an open question of the brief's that never reached the map goes on it, as does a point it marks as from before, asked with its id from before; and each soft decision it carries has landed as the person's, after the talk confirmed or changed it.
- **`conflicts-read`:** no two current answers on the topic contradict each other. A pair that does is noted for them, to talk through.
- **`findings-rerun`:** each measured or exploratory finding a decision rests on is run again by its command. A value that has changed is replaced, `--reason was-wrong`, with the new result; each decision relying on it then stands, `ledger hold`, or is noted as a raise of yours, its replacement.
- **`compliance`:** the record kept the way Ledger keeps it, where the engine cannot see. A call you made in the talk without a raise is noted for them, to confirm. What was written or committed by hand where a door does it is put through its door. Mark the item once the read is done.

To record what lands now: load **[recording.md](recording.md)** and follow its instructions as written.

The engine reads the rest itself, as its own item, `record-kept`.

#### If `checklist show` names a fault under `record-kept`

Put it right as its way says.

→ Proceed to **E. What the Reader Found**.

#### Otherwise

→ Proceed to **E. What the Reader Found**.

## E. What the Reader Found

The reader is the close's own work: wait for its report, with no gate.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent scan {work_unit} discussion {topic}
```

#### If the reader is still `in_flight`

Say in a line that it is still reading, then wait for its notification before going on, never scanning again while it runs.

→ Return to **E. What the Reader Found**.

#### If the reader's report is `pending`, or its row is `acknowledged` with findings `remaining`

Its findings are taken in as the review's are: most settle as yours, and the first that reaches the person ends the take.

Load **[background-review.md](background-review.md)** from **The Review's Findings**, and follow its instructions as written.

**If `remaining` is `yes`, or the person is talking a finding through:**

The talk takes them: the point in hand first, then the findings still to raise, one at a break; the close comes round again once they are taken. `back` is `waiting`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

**Otherwise:**

→ Proceed to **F. Telling Them**.

#### Otherwise

No reader of this close is left to take in.

→ Proceed to **F. Telling Them**.

## F. Telling Them

Tell the person what the closing pass found, once and in plain words: what was missing from the record and is in it now, and what changed and why. Where it found nothing, say so in a line. Where this close told them already, before it sent the talk back, tell only what the pass has found since. What still needs them follows, one at a time.

#### If an answer's `warnings` named commits of the state made by hand since the topic was first entered, or since its last close

Say in a line what each means for the record: what it changed outside the doors.

→ Proceed to **G. What Still Needs Them**.

#### Otherwise

→ Proceed to **G. What Still Needs Them**.

## G. What Still Needs Them

What your own reads noted, one at a time, in the talk.

#### If a point needs talking through

A contradiction, a finding that opens ground, or anything more than one answer can settle: the talk takes it, and the close comes round again once it is settled. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If a decision of theirs needs their word

A lean of theirs or a suggestion of yours recorded as their decision, a decision of theirs worded beyond what they said, or a call of yours made in the talk without a raise. Put it to them plainly: what the record holds, and what was said.

**STOP.** Wait for the person's answer.

**If it stands as recorded:**

→ Return to **G. What Still Needs Them**.

**If they change it:**

It is their replacement, recorded as theirs (A Changed Answer): load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **G. What Still Needs Them**.

**Otherwise:**

They are talking it through: the talk takes it, and the close comes round again. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If a raise of yours is owed

A call of yours the talk made that never landed is raised on its question, flags `--answers {id}`. A decision of yours worded beyond what was agreed is raised as its replacement, flags `--replaces {id} --reason was-wrong`; one resting on a finding the re-run changed, flags `--replaces {id} --reason new-fact --cause {finding}`.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `{flags}`, put = `talk`, and follow its instructions as written.

**If `result` is `open`:**

The person is talking it through: the talk takes it, and the close comes round again. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

**If `result` is `fact`:**

What checking showed is recorded, and closes the question: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **G. What Still Needs Them**.

**Otherwise:**

→ Return to **G. What Still Needs Them**.

#### Otherwise

→ Proceed to **H. Another Pass**.

## H. Another Pass

Mark the pass:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist done decided {work_unit} {topic} closing-pass
```

#### If the mark is refused because no closing pass has reported, the first being owed

The reader's report never came in at this close: send it.

→ Return to **C. Sending the Reader**.

#### If the mark is refused because the topic has moved since the latest pass was dispatched

Its findings or your own reads opened a question or made a decision, a replaced answer among them. Offer another pass over what changed, in a line.

**STOP.** Wait for the person's answer.

**If they take it:**

→ Return to **C. Sending the Reader**.

**If they decline it:**

Mark it with their decline:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist done decided {work_unit} {topic} closing-pass --declined
```

→ Proceed to **I. The Payload**.

**Otherwise:**

Their words take neither way: answer what they said, and ask again whether to run another pass.

→ Return to **H. Another Pass**.

#### Otherwise

→ Proceed to **I. The Payload**.

## I. The Payload

`product-lines-shown`: the product-record lines and any candidates, for the screen that shows the close: an epic's decided screen, a feature's ready to build. Write them to `.ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json`, as `{"lines": [{"text", "why", "widens"}], "withdraws": [{"line", "why"}], "candidates": [...]}`, taking in each the log noted during the talk:

- **`lines`:** each product-record line the closing pass found, `widens` the id of the decision it makes a rule for the whole product, one line to a decision.
- **`withdraws`:** where a rule of the record should go, its line by id with why; left out where none should.
- **`candidates`:** each piece of work no topic owns that holds a call the person would make, with its reason.
  - **An epic's candidate** is `{"name", "reason", "brief"}`, named as a topic, `brief` the path of its brief's draft under `.ledger/.cache/{work_unit}/discussion/{topic}/`: what the work is, where it was read, why it matters, and its open questions. One matching a waiting roadmap item takes it in, `"from_roadmap": "{item}"`.
  - **A single-topic unit's candidate** parks on the roadmap at the yes: `{"name", "reason", "horizon"}`, named as a roadmap item, on the horizon the person named.

Once it is written, mark the item done.

→ Proceed to **J. The Close**.

## J. The Close

Close the checklist:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist close decided {work_unit} {topic}
```

#### If the close is refused for a message waiting

A message came in while the topic was closing: the conversation takes it in, and the close comes round again. `back` is `waiting`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If the close is refused for a question still open

The talk settles it first. `back` is `open`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If the close is refused for an experiment still out

Its report is owed: the topic closes once it has reported, or once it is abandoned, and the talk takes which. `back` is `open`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If the close is refused because the closing pass no longer holds as marked

The topic moved since the pass was marked.

→ Return to **H. Another Pass**.

#### If the close is refused for a fault under `record-kept`

Put it right as its way says.

→ Return to **J. The Close**.

#### Otherwise

→ Proceed to **K. The Screen**.

## K. The Screen

#### If the work type is `feature`

A feature's topic closes into its spec with no gate, what it decided shown with ready to build. Stage it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs decided stage {work_unit} {topic} --file .ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json
```

**If the stage is refused because the topic moved since its close:**

A question opened on it, a message came, or its discussion was entered again: the close runs again.

→ Return to **A. Wait for What Is Running**.

**If a line is refused for widening a decision the product record already widens:**

Leave the line out of the payload, and say in a line that it is in the record already.

→ Return to **K. The Screen**.

**Otherwise:**

Its answer's `next` carries the work into the spec.

**STOP.** Do not proceed — terminal condition.

#### Otherwise

An epic's topic draws the decided screen:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render decided {work_unit}.{topic} --file .ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json
```

The screen asks a verdict of each call the person changed, one at a time; after each, draw `render decided {work_unit}.{topic} --alone`.

**If the screen is refused because something came to the topic since its close:**

The topic moved after its checklist closed: the close runs again.

→ Return to **A. Wait for What Is Running**.

**If a line is refused for widening a decision the product record already widens:**

Leave the line out of the payload, and say in a line that it is in the record already.

→ Return to **K. The Screen**.

**If the yes is refused for a product-record line resting on a decision replaced since:**

Where its rule still holds, put a line widening the replacement in the payload, in the same words; where it should go, withdraw the line.

→ Return to **K. The Screen**.

**If the person's comment changes a product-record line:**

It changes the payload: write it again, then the screen is staged again with `--file`.

→ Return to **K. The Screen**.

**If the person keeps a struck candidate after all:**

Undo its strike, `decided unstrike {work_unit} {topic} {n}`.

→ Return to **K. The Screen**.

**If the person comments on the topic's decisions:**

A comment on what the topic decided, not on a product-record line or a candidate: it goes back into the talk, and the close comes round again. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

**Otherwise:**

Its yes's `next` carries the work on.

**STOP.** Do not proceed — terminal condition.

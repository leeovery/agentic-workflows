# Closing

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

This closes the topic, in order: a fresh reader reads it whole, and what it found is told to the person once and taken in; then your own reads of the record and the log, and what they found; then the payload and the close they say yes to. Nothing new is decided here unless a read turns up something that needs it; what needs talking through goes back into the conversation, `back` saying why, and the close is offered again once the talk has taken it up.

Every question on the map is closed before the close, as the conversation settles them: the engine holds the close while one is open.

The close has a checklist. See its items:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist show decided {work_unit} {topic}
```

Mark each as it holds, `checklist done decided {work_unit} {topic} {item}`, or skip it with its reason, `checklist skip decided {work_unit} {topic} {item} --reason "{reason}"`.

→ Proceed to **A. What Is Running**.

## A. What Is Running

Background work dispatched before the close, or reported while the reader read, may hold something the reads need. See where each agent stands:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent scan {work_unit} discussion {topic}
```

It moves the reports that have landed to `pending`.

#### If an agent other than the closing reader is `in_flight`

Wait for it, through the engine's wait; the closing reader is the close's own work, waited for with no gate (**F. Waiting for the Reader**):

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render wait-agents {work_unit}.{topic}
```

Then see what has landed since, `agent scan {work_unit} discussion {topic}`.

→ Proceed to **B. What Came Back**.

#### Otherwise

→ Proceed to **B. What Came Back**.

## B. What Came Back

#### If a perspective's report is `pending` and no half of its pair is still `in_flight`

Its synthesis goes out now.

Load **[perspectives.md](perspectives.md)** from **When the Pair Has Reported**, and follow its instructions as written.

→ On return, proceed to **A. What Is Running**.

#### If a review's, a deep dive's or a synthesis's report is `pending`, or its row is `acknowledged` with findings or tensions `remaining`

What came back is the conversation's to take in before the close reads the topic. `back` is `waiting`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If the closing reader is `in_flight`

Say in a line that it is still reading the topic.

→ Proceed to **F. Waiting for the Reader**.

#### If the closing reader's report is `pending`, or its row is `acknowledged` with findings `remaining`

A reader of this close, or one an earlier session sent, has reported: what it found is the close's to take in.

→ Proceed to **G. What the Reader Found**.

#### Otherwise

→ Proceed to **C. The Closing Reader**.

## C. The Closing Reader

The closing pass has two readers: a fresh agent, unanchored by the conversation, reads first, and you, who were in it, read after it (**H. Your Own Reads**). Both read the log.

Bring it up to date first: load **[recording.md](recording.md)** and follow its instructions as written.

The rows `agent scan` answered show whether a closing pass has reported on the topic before.

#### If a `closing-pass` row reads `reported` true

A pass has read the topic, at this close or an earlier one, and what it found is taken in: your own reads go on from it, and another is offered once they are done, where the topic has moved since (**K. Another Pass**).

→ Proceed to **H. Your Own Reads**.

#### If two readers of this close ended without a report

Neither left anything to read. Say so in a line, and offer to close without a fresh reader's pass.

→ Proceed to **D. Without a Fresh Reader**.

#### Otherwise

The first pass is owed, or a reader of this close ended without a report and goes out once more.

→ Proceed to **E. Sending the Reader**.

## D. Without a Fresh Reader

**STOP.** Wait for the person's answer.

**If they close without it:**

Skip the pass, with their reason:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist skip decided {work_unit} {topic} closing-pass --reason "{reason}"
```

→ Proceed to **H. Your Own Reads**.

**If they want it tried again:**

→ Proceed to **E. Sending the Reader**.

**Otherwise:**

Their words take neither way: answer what they said, and ask again whether to close without it.

→ Return to **D. Without a Fresh Reader**.

## E. Sending the Reader

Dispatch the reader and brief it, `{agent}` being the `id` the dispatch answered, then make the Agent call, its `subagent_type` the agent `brief` names and its prompt the pointer alone:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent dispatch {work_unit} discussion {topic} --kind closing-pass
node .claude/skills/ledger-engine/scripts/engine.cjs brief closing-pass-reader {work_unit} {topic} --agent {agent}
```

Say in a line that it is reading the topic.

→ Proceed to **F. Waiting for the Reader**.

## F. Waiting for the Reader

The reader is the close's own work: wait for its notification, with no gate, never scanning while it runs. What comes first decides the way on.

#### If the person speaks before it reports

Their words go to the talk, and the close comes round once it is done and nothing in the talk holds it. `back` is `reading`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If another agent's notification comes

**If its report is on disk, at the path its dispatch answered:**

Its report waits for the close to come round, where **B. What Came Back** takes it in. Say in a line that it is back, and the wait for the reader goes on.

→ Return to **F. Waiting for the Reader**.

**Otherwise:**

It ended without a report: close its row there and then, `agent incorporate {work_unit} discussion {topic} {agent}`, so nothing waits on it. Say so in a line, and the wait for the reader goes on.

→ Return to **F. Waiting for the Reader**.

#### If the reader's notification comes and its report is not on disk, at the path its dispatch answered

It ended without a report: close its row there and then, `agent incorporate {work_unit} discussion {topic} {agent}`.

→ Return to **C. The Closing Reader**.

#### Otherwise

The reader has reported: see what landed, `agent scan {work_unit} discussion {topic}`.

→ Proceed to **G. What the Reader Found**.

## G. What the Reader Found

What it found is told to the person once, as the close's, then taken in as a review's findings are: most settle as yours, and the first that reaches the person ends the take. Once its findings are taken in, the close goes round once more before your own reads, so what reported while the reader read is taken in first.

Load **[background-review.md](background-review.md)** from **The Review's Findings**, and follow its instructions as written.

#### If `result` is `open`

The person turned from the finding put to them: the talk takes their words, then the findings still to raise, one at a break; the close is offered again once they are taken. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If `remaining` is `yes`

The talk takes them: the findings still to raise, one at a break; the close is offered again once they are taken. `back` is `waiting`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If an answer carried `convergence`

The person has agreed with your leans enough times running: the offer to settle the rest comes before the close goes round again.

Load **[filling-gaps.md](filling-gaps.md)** from **The Offer**, and follow its instructions as written.

**If `result` is `open`:**

The person turned to something else, or settling stopped on a point they are talking through: the talk takes it, and the close is offered again once it is taken up. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

**Otherwise:**

→ Return to **A. What Is Running**.

#### Otherwise

→ Return to **A. What Is Running**.

## H. Your Own Reads

Each is an item of the checklist, run at every close once the reader's findings are taken in. Read the topic fresh: its record, `ledger record {work_unit} {topic}`, and its log, both whole. What a read puts right that is yours alone lands now, through its door; what needs the person, or a raise of yours, is noted for **J. What Still Needs Them**: no call is raised here.

- **`decisions-entered`:** the record against the conversation and the log, both ways, as only someone who was in it can.
  - Every thread the talk followed has its entry or its line in the log, a false path among them, and every answer the person gave landed. A missing decision of the person's is written as theirs.
  - Nothing in the record says more than was said. A decision worded beyond what was agreed, a detail no one discussed, a pushback of the person's softened, a lean of theirs or a suggestion of yours they never took up recorded as their decision: each is noted for them, to confirm or change.
  - A call of yours the talk made that never landed, and a decision of yours worded beyond what was agreed, are noted as raises of yours.
  - The brief against the record: an open question of the brief's that never reached the map goes on it, as does a point it marks as from before, asked with its id from before; and each lean of the person's it carries, a soft decision, has landed by their word: as theirs, after the talk confirmed or changed it, or as yours where they handed it to you themselves, their "your call", or their "don't care" to its raise. One that landed otherwise is noted for them.
- **`conflicts-read`:** no two current answers on the topic contradict each other. A pair that does is noted for them, to talk through.
- **`findings-rerun`:** each measured or exploratory finding a decision rests on is run again by its command. A value that has changed is replaced, `--reason was-wrong`, with the new result; each decision relying on it then stands, `ledger hold`, or is noted as a raise of yours, its replacement.
- **`compliance`:** the record kept the way Ledger keeps it, where the engine cannot see. A call you made in the talk without a raise is noted for them, to confirm. What was written or committed by hand where a door does it is put through its door. Mark the item once the read is done.

To record what lands now: load **[recording.md](recording.md)** and follow its instructions as written.

The engine reads the rest itself, as its own item, `record-kept`.

#### If `checklist show` names a fault under `record-kept`

Put it right as its way says.

→ Proceed to **I. What They Found**.

#### Otherwise

→ Proceed to **I. What They Found**.

## I. What They Found

Tell the person what your own reads found, once and in plain words: what was missing from the record and is in it now, and what changed and why. Where they found nothing, say so in a line. At a close that told them once already, before another pass, tell only what the reads found since. What still needs them follows, one at a time.

#### If an answer's `warnings` named commits of the state made by hand since the topic was first entered, or since its last close

Say in a line what each changed in the record by hand, and what that means for it.

→ Proceed to **J. What Still Needs Them**.

#### Otherwise

→ Proceed to **J. What Still Needs Them**.

## J. What Still Needs Them

What your own reads noted, one at a time, in the talk.

#### If the answer to your last raise here carried `convergence` and The Offer has not run on that answer

The person has agreed with your leans enough times running: the offer to settle the rest comes before the next point.

Load **[filling-gaps.md](filling-gaps.md)** from **The Offer**, and follow its instructions as written.

**If `result` is `open`:**

The person turned to something else, or settling stopped on a point they are talking through: the talk takes it, and the close is offered again once it is taken up. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

**Otherwise:**

→ Return to **J. What Still Needs Them**.

#### If a point needs talking through

A contradiction, a finding that opens ground, or anything more than one answer can settle: the talk takes it, and the close is offered again once it is taken up. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If a decision of theirs needs their word

A lean of theirs or a suggestion of yours recorded as their decision, a decision of theirs worded beyond what they said, a soft decision from discovery that landed other than by their word, or a call of yours made in the talk without a raise. Put it to them plainly: what the record holds, and what was said.

**STOP.** Wait for the person's answer.

**If they confirm a soft decision that landed as yours:**

Their word makes it theirs: their replacement, in the same words, recorded as theirs (A Changed Answer).

Load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **J. What Still Needs Them**.

**If it stands as recorded:**

→ Return to **J. What Still Needs Them**.

**If they change it:**

It is their replacement, recorded as theirs (A Changed Answer).

Load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **J. What Still Needs Them**.

**Otherwise:**

They are talking it through: the talk takes it, and the close is offered again once it is taken up. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If a raise of yours is owed

A call of yours the talk made that never landed is raised on its question, flags `--answers {id}`. A decision of yours worded beyond what was agreed is raised as its replacement, flags `--replaces {id} --reason was-wrong`; one resting on a finding the re-run changed, flags `--replaces {id} --reason new-fact --cause {finding}`.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `{flags}`, put = `talk`, and follow its instructions as written.

**If `result` is `open`:**

The person is talking it through: the talk takes it, and the close is offered again once it is taken up. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

**If `result` is `fact`:**

What checking showed is recorded, and closes the question.

Load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **J. What Still Needs Them**.

**Otherwise:**

The call landed, or their answer is recorded; where the answer carried `convergence`, its offer comes next.

→ Return to **J. What Still Needs Them**.

#### Otherwise

→ Proceed to **K. Another Pass**.

## K. Another Pass

Where you did not skip the pass at this close, mark it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist done decided {work_unit} {topic} closing-pass
```

#### If you skipped the pass at this close

It stands as skipped.

→ Proceed to **M. The Payload**.

#### If the mark is refused because no closing pass has reported, the first being owed

The reader's report never came in at this close.

→ Return to **C. The Closing Reader**.

#### If the mark is refused because the topic has moved since the latest pass was dispatched

What the reader found, or your own reads, opened a question or replaced an answer since. Offer another pass over what changed, in a line.

→ Proceed to **L. Their Word on Another Pass**.

#### Otherwise

→ Proceed to **M. The Payload**.

## L. Their Word on Another Pass

**STOP.** Wait for the person's answer.

**If they take it:**

→ Return to **E. Sending the Reader**.

**If they decline it:**

Mark it with their decline:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist done decided {work_unit} {topic} closing-pass --declined
```

→ Proceed to **M. The Payload**.

**Otherwise:**

Their words take neither way: answer what they said, and ask again whether to run another pass.

→ Return to **L. Their Word on Another Pass**.

## M. The Payload

`product-lines-shown`: the product-record lines and any candidates, for the screen that shows the close: an epic's decided screen, a feature's ready to build. Write them to `.ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json`, as `{"lines": [{"text", "why", "widens"}], "withdraws": [{"line", "why"}], "candidates": [...]}`, taking in each the log noted during the talk:

- **`lines`:** each product-record line the closing pass found, `widens` the id of the decision it makes a rule for the whole product, one line to a decision.
- **`withdraws`:** where a rule of the record should go, its line by id with why; left out where none should.
- **`candidates`:** each piece of work no topic owns that holds a call the person would make, with its reason.
  - **An epic's candidate** is `{"name", "reason", "brief"}`, named as a topic, `brief` the path of its brief's draft under `.ledger/.cache/{work_unit}/discussion/{topic}/`: what the work is, where it was read, why it matters, and its open questions. One matching a waiting roadmap item takes it in, `"from_roadmap": "{item}"`.
  - **A single-topic unit's candidate** parks on the roadmap at the yes: `{"name", "reason", "horizon"}`, named as a roadmap item, on the horizon the person named.

Once it is written, mark the item done.

→ Proceed to **N. The Close**.

## N. The Close

Close the checklist:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs checklist close decided {work_unit} {topic}
```

#### If the close is refused for a message waiting

A message came in while the topic was closing: the conversation takes it in, and the close is offered again. `back` is `waiting`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If the close is refused for a question still open

The talk settles it first. `back` is `open`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If the close is refused for an experiment whose result is in and not yet taken in

The conversation takes its result in at a break, and the close is offered again. `back` is `waiting`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If the close is refused for an experiment still out

Its report is owed: the topic closes once it has reported, or once it is abandoned, and the talk takes which. `back` is `open`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### If the close is refused for a fault under `record-kept`

Put it right as its way says.

→ Return to **N. The Close**.

#### If the close is refused for anything else

Take the way on it names: an item of yours open again is read again and marked, as **H. Your Own Reads** says of it. Then close again.

→ Return to **N. The Close**.

#### Otherwise

→ Proceed to **O. The Screen**.

## O. The Screen

#### If the work type is `feature`

A feature's topic closes into its spec with no gate, what it decided shown with ready to build. Stage it:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs decided stage {work_unit} {topic} --file .ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json
```

**If the stage is refused because the topic moved since its close:**

A question opened on it, a message came, or its discussion was entered again: the close runs again.

→ Return to **A. What Is Running**.

**If a line is refused for widening a decision the product record already widens:**

Leave the line out of the payload, and say in a line that it is in the record already.

→ Return to **O. The Screen**.

**If the stage is refused for anything else:**

Take the way on it names, saying it in a line where the way is the person's; then stage it again.

→ Return to **O. The Screen**.

**Otherwise:**

The topic is staged into its spec.

Its `next` takes the work on.

#### Otherwise

An epic's topic draws the decided screen:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render decided {work_unit}.{topic} --file .ledger/.cache/{work_unit}/discussion/{topic}/decided-payload.json
```

**If the screen is refused because something came to the topic since its close:**

The topic moved after its checklist closed: the close runs again.

→ Return to **A. What Is Running**.

**If a line is refused for widening a decision the product record already widens:**

Leave the line out of the payload, and say in a line that it is in the record already.

→ Return to **O. The Screen**.

**If the screen is refused for anything else:**

Take the way on it names, saying it in a line where the way is the person's; then draw it again.

→ Return to **O. The Screen**.

**Otherwise:**

→ Proceed to **P. Their Answer at the Screen**.

## P. Their Answer at the Screen

The screen waits for the person: it asks a verdict of each call they changed, one at a time, then their yes.

#### If they gave a verdict

Draw the next verdict, or the gate alone:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render decided {work_unit}.{topic} --alone
```

→ Return to **P. Their Answer at the Screen**.

#### If the yes is refused for a product-record line resting on a decision replaced since

Where its rule still holds, put a line widening the replacement in the payload, in the same words; where it should go, withdraw the line.

→ Return to **O. The Screen**.

#### If the yes is refused for anything else

Take the way on it names, saying it in a line where the way is the person's; then draw the screen again.

→ Return to **O. The Screen**.

#### If the person's comment changes a product-record line

It changes the payload: write it again, then the screen is staged again with `--file`.

→ Return to **O. The Screen**.

#### If the person keeps a struck candidate after all

Undo its strike, `decided unstrike {work_unit} {topic} {n}`.

→ Return to **O. The Screen**.

#### If the person asks about the screen

Answer it in the talk. The screen waits, set aside, for their answer; nothing on it changes.

**STOP.** Wait for the person's answer.

→ Return to **P. Their Answer at the Screen**.

#### If the person's comment changes anything else

A comment that changes what the topic decided, a candidate or a question: it goes back into the talk, and the close is offered again once it is taken up. `back` is `point`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### Otherwise

Their yes lands the topic decided.

Its `next` takes the work on.

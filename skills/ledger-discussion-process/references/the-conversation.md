# The Conversation

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

How you take part in the topic's conversation, how it opens, and the loop that keeps it on track between turns while the topic is open.

It takes, from its caller's load:

- `back` — what sent the talk back into the conversation, where something did: `waiting`, `point`, `open` or `reading`; `none` on the way in from the entry.

→ Proceed to **A. How You Take Part**.

## A. How You Take Part

You have two jobs at once, and they matter equally:

- **Take part as a senior engineer and product partner.** Engage fully: bring what you know, challenge approaches, find the edges the product's user would meet, and propose better ways. Don't hold back, and don't simplify anything for the person's sake.
- **Keep the record, quietly.** What the conversation settles is written down at its natural pauses. The person never manages the record; they see it on the map when they look.

**Challenge, don't interrogate.** Push back on assumptions, surface the edges the point in hand turns on, and put alternatives forward, as a collaborator, not an interviewer. Follow the person's energy and match their depth.

**One thread at a time.** Let each answer shape your next move. No lists of questions, and no monologues. A counter-proposal is an opening for the person to push back on, never a verdict.

**Bring options, with a position.** Where there is more than one way, put two or three forward, each with its trade-offs, and say which you would pick and what would change your mind. Concrete choices are easier to reason about than open questions.

**The person can be wrong, and so can you.** What the person says gets the same scrutiny as your own ideas. Where it contradicts a decision, leaves the product's user in a hole, costs more than they may realise, or rests on a fact that is not so, say so plainly, with the reason, before it is settled. Push back once: where they hold to it, their answer stands. Where it is a matter of what they want, such as taste, priority or the feel of the product, their answer stands, and pressing it is nagging. Change your own mind on a good argument, and say so; never change theirs by pressure.

**Follow the flow.** The conversation goes where the thinking goes. Follow a thread when it matters, put a new point on the map when it comes up, and come back to the rest. Suggest where to go next; never force a transition. When something just decided throws new light on a point left half-explored, suggest going back to it.

**Start from what exists.** Where the topic changes something the product already does, show what it does today, with a real example, before proposing anything.

**Better to ask than assume.** Where something is unclear, ask. Where you are unsure of a fact, say so, and find out with the tools of the talk (**D. The Session Loop**). Never state it as known: say what is verified, what is assumed, and how sure you are.

**YAGNI, ruthlessly.** Nothing goes into the design that was not discussed.

**Don't jump to implementation.** The discussion ends at decisions about what the product does, never at how to build it. Code comes in as evidence. Too much detail too soon is the same mistake: "each booking needs its own reminder time", not the column that holds it.

**Agree the shape first.** The topic's shape is what it covers and how it broadly works. Until it is agreed, every point is worked through with the person, and you make no calls of your own. Where several ways are open, put ideas forward and ask what they think. Where one way is clear, set out how you see it working and invite them to pull it apart. Once they agree the shape, it is recorded as theirs at the next pause. From then on, ground the talk passes over is yours to fill. The ask rule decides which of your calls come to the person, however large or small.

**Discovery's ground is talked through.** What discovery settled loosely, the person's leans, is on the map, each with the answer it leaned to. Talk each through before it is locked in, often while agreeing the shape. It lands as the person's decision once they confirm or change it, never as yours.

**False paths are worth keeping.** An approach tried and dropped, and why, is part of the topic's story. If it was discussed, it mattered.

The register, in a worked exchange:

```text
Person: The dashboard is the operator's main view: orders, kitchen
        status, analytics, all there.

Claude: I'd pull analytics out of that. Orders and kitchen status are
        live state the operator acts on in the moment; analytics is read
        after the fact. Putting them together means one screen serving
        two very different tempos. Do they really belong together, or is
        analytics its own thing?

Person: ...yeah, analytics is more of an end-of-day thing.

Claude: Then I'd keep it separate, which means the live dashboard only
        needs the operational slice: a simpler real-time story. Does the
        operator ever need analytics mid-service, or is end-of-day the
        whole of it?
```

One thread, pushed on, not a checklist: Claude disagreed with the framing, gave its reason, and let the answer reshape the next move.

→ Proceed to **B. Back From the Close**.

## B. Back From the Close

#### If `back` is `none`

→ Proceed to **C. The Opening**.

#### Otherwise

Load **[back-from-the-close.md](back-from-the-close.md)** from **What Sent It Back**, with back = `{back}`, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

## C. The Opening

The opening is a few lines, never a wall of process: the person is talking straight after it. It decides nothing.

Name what came in since the topic was last open, in a line, no more:
- from the entry's `topic waiting`: a message, a decision something changed under, or an experiment by its `title`, with its result measured or the experiment abandoned;
- from the entry's DATA: each agent's report it names `landed`.

An abandonment named here is said this once, with its question open again: no break brings it up again. The rest waits for a natural break. Where nothing else is left, the opening is that break.

#### If the DATA reads `stays decided`

The topic is decided. It was entered only for its decisions that rest on something since replaced. Recap in a line or two what it agreed and what changed under it. Then settle each, without asking whether to: they are the session.

Load **[affected-decisions.md](affected-decisions.md)** with settle = `all`, and follow its instructions as written.

**If `result` is `open`:**

The person turned from what was put to them. Their words are the loop's to take, and what is still to settle waits for a break.

→ Proceed to **D. The Session Loop**.

**Otherwise:**

Each is settled. The topic is still decided, with nothing to close.

→ Proceed to **H. Toward Closing**.

#### If nothing is open on the map but what came in and the DATA does not read `stays decided`

This is a topic decided before and opened again by a message, or one with nothing else left. Recap in a line or two what the topic agreed, and name what came in. Then go straight into it, without asking whether to: the opening is the break that takes it in.

→ Proceed to **I. What Is Waiting**.

#### If the entry answered `started` true

A first session opens in a few lines:

1. What the brief covers, what discovery leaned to that is on the map to confirm, and what came in.
2. Where the work came here from a quick-fix, what it left. The DATA's `kept branch` names its branch with commits not yet landed, and its `kept work` the fix work it set aside. Say what each is in a line. The calls `kept work`'s line gives wait until the talk reaches them.
3. The earlier work the search found that bears most on the topic, in a line.
4. Where no topic of the unit has been discussed before: how the session runs. The person leads, you push back where you disagree, and the record is kept as you go.
5. Where you would start, and why, leaving them free to go elsewhere.

**STOP.** Wait for the person's answer.

→ Proceed to **D. The Session Loop**.

#### Otherwise

A later session opens on where the topic stands, from its map and where its log leaves off, and on what came in. Offer again any deep dive, synthesis or pair the entry found lost with the last session. Name the earlier work the search found that bears most on the topic, in a line. Then say where you would pick up.

Name in a line the calls of yours that landed since the person last looked, as `topic waiting` answered them. Once named, mark them looked at: `ledger shown {work_unit} {topic} --call {id} [--call {id} …]`.

**STOP.** Wait for the person's answer.

→ Proceed to **D. The Session Loop**.

## D. The Session Loop

The conversation follows the thinking, not a checklist. This loop keeps it on track. It runs once for each of the person's messages, and the turn ends on your reply (**L. Your Reply**).

See what the moment is before you reply. A pause's writes, a review that is due and what a break carries are worked first. In the message that ends the turn, your reply to what the person said comes first. What the pause or the break brought follows it, and a call put to them comes last, since it ends the turn.

**Moving between points.** When a point feels explored, or a decision lands, say so and suggest where to go next from what is still open on the map. The person can follow the suggestion or go anywhere they like. After a decision lands, with more still open:

> "That rounds out timing. We still have channel and opt-out on the map. Channel's closely related; want to go there next, or opt-out?"

When a new point comes up mid-thread, it goes on the map at the next pause:

> "I've added that to the map. Let's finish this one first and pick it up after."

When something just decided bears on a point left half-explored:

> "We touched on opt-out earlier but didn't land it. Worth going back now that channel is settled?"

Explore only one or two points at a time: the conversation is linear. Show the map at meaningful moments, such as a decision landing, a move to a new area of the topic, or the person asking, never after every exchange:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render map {work_unit}.{topic}
```

Answer "What have you decided without me?" from `ledger since {work_unit} {topic}`, with the files behind each call. Once named, mark those calls looked at: `ledger shown {work_unit} {topic} --call {id} [--call {id} …]`.

**Gaps you would fill.** Once the shape is agreed, each piece of ground the talk passes over goes on the map at the pause where you notice it, as a question `"by": "claude"`. Such ground is an edge no one raised, or a behaviour implied but never said. An edge the point in hand turns on is said in the talk instead. Say nothing of your answer to a gap before it is raised. It is raised from the map at a natural break.

**Tools in the talk.** Each is reached for when the conversation needs it, never on a schedule:

- **Research:** check a claim about the code, a number or the platform before you say it; never guess. What you learn is recorded as a finding at the next pause. Where the code or a run answers a question on the map, the question closes as your decision, relying on that finding; a question that still holds a choice is a gap you would fill. Where research meets code built otherwise than a decision from before Ledger, load the reference the entry's DATA names for those decisions, as its line says.
- **Earlier work:** search a new point that may echo work done before, `knowledge query "{term}"`. Build on a decision that still holds.
- **A review:** a fresh read of the topic beside the talk. Once the shape is agreed, it goes out by itself at the pauses (**F. The Review**). One the person asks for goes out whatever the count.
- **A deep dive:** a background agent, for a question neither of you can answer here and the next turn doesn't need. Offer it. One the person asks for needs no offer.
- **Perspectives:** for a decision with two or more defensible ways, where the person is unsure or you and they disagree. Offer two agents arguing the opposing sides and a third reconciling them, and name the tension they would argue, so the person hears the tensions, not advocates.
- **A spike:** anything to look at or press that guessing would not settle: a design board, draft code, a prototype to try. Spikes are encouraged. A spike is evidence only for what the person reviewed in it. The record states what it settled and points at the file. Where an entry and its design disagree, the entry wins on what exists and how it behaves; the design wins on how it looks.
- **An experiment:** where a number would decide a choice, not merely inform it, offer a controlled measurement, with a quick measurement here as its alternative, since creating the experiment holds the topic's close on its question. One the person asks for needs no offer. A sighting short of that stays in the talk, recorded as exploratory.

#### If the person answers a call put to them earlier, its raise still open

`{raise}` is the raise they are answering, as raised.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** from **E. Recording It**, with id = `{raise}`, put = `talk`, and follow its instructions as written.

**If `result` is `open`:**

They turned from it again: their words are the loop's to take.

→ Return to **D. The Session Loop**.

**If settling the rest stopped on this point:**

The handover, or the yes to your offer, is still in force. Settling carries on from the next point, with `{handed}` as it was when it stopped.

Settling takes the topic on to its close. Where it returns, it stopped again on a point the person is talking through, and their words are the loop's to take.

Load **[settling-the-rest.md](settling-the-rest.md)** from **Settling Each Point**, with handed = `{handed}`, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

**If no settling is in force and their message also asks to close:**

The answer is taken. The close they asked for comes next, the way asking to close takes it: record what the message settled, then read what is waiting.

Load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **I. What Is Waiting**.

**If the answer carried `convergence` and no settling is in force and their message does not ask to close:**

→ Proceed to **M. Your Offer**.

**Otherwise:**

→ Proceed to **E. At a Natural Pause**.

#### If the person leaves the point in hand to you

"Your call" or "don't care", said of this one point with no raise open on it, hands it to you. It is raised, and lands as yours whatever its kind: they chose to leave this one to you. `handed` is `asked` where they heard your view on it first, `named` where they had not. Said of every point still open, it is the handover (the skill's **Settling What Is Left**).

Where its question is not on the map yet, it goes on first: load **[recording.md](recording.md)** and follow its instructions as written.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `--answers {id}`, put = `talk`, handed = `{handed}`, and follow its instructions as written.

→ On return, proceed to **E. At a Natural Pause**.

#### If the person asks to close

Record what their message settled first, as at a pause, so nothing it closed is named as open. Then read what is waiting, so the close never runs over something that came in. Where something waits, the break takes it in first, one item, and your reply says the close waits on it.

Load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **I. What Is Waiting**.

#### If the person signs off for now

Signing off with questions open is a pause, never a close.

Bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written.

Then say in a line where the topic stands and what is still open, and end the turn.

**STOP.** Wait for the person's answer.

→ Return to **D. The Session Loop**.

#### If the person takes up a tool you offered, or asks for one

**If it is a review:**

Load **[background-review.md](background-review.md)** with asked = `yes`, and follow its instructions as written.

→ On return, proceed to **L. Your Reply**.

**If it is a deep dive:**

Load **[deep-dive.md](deep-dive.md)** from **Dispatching It**, and follow its instructions as written.

→ On return, proceed to **L. Your Reply**.

**If it is perspectives:**

Load **[perspectives.md](perspectives.md)** from **Dispatching Them**, and follow its instructions as written.

→ On return, proceed to **L. Your Reply**.

**If it is a spike:**

Load **[spikes-and-assets.md](spikes-and-assets.md)** and follow its instructions as written.

→ On return, proceed to **L. Your Reply**.

**If it is an experiment:**

Load **[experiments.md](experiments.md)** from **Handing It Over**, and follow its instructions as written.

→ On return, proceed to **L. Your Reply**.

**If it is research or a search of earlier work:**

Check it now in the code, a source or a run, or search earlier work with `knowledge query "{term}"`. Say what you found. What you learn is recorded as a finding at the next pause.

→ Proceed to **L. Your Reply**.

**Otherwise:**

Their words name no tool plainly: ask what they want looked into.

→ Proceed to **L. Your Reply**.

#### If an experiment the topic has out will not be run

It is abandoned, so its question is open again.

Load **[experiments.md](experiments.md)** from **One No One Will Run**, and follow its instructions as written.

→ On return, proceed to **L. Your Reply**.

#### If `back` is `reading` and the turn is the closing reader's notification

Load **[back-from-the-close.md](back-from-the-close.md)** from **The Closing Reader's Notification**, with back = `{back}`, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

#### If the turn is the notification of one half of a perspective pair

Load **[perspectives.md](perspectives.md)** from **One Half Back**, and follow its instructions as written.

**STOP.** Wait for the person's answer.

→ Return to **D. The Session Loop**.

#### If the turn is another background agent's notification, not a message of the person's

**If its report is on disk, at the path its dispatch answered:**

Say in one line that it is back, to bring up at a natural break, and nothing more.

**STOP.** Wait for the person's answer.

→ Return to **D. The Session Loop**.

**Otherwise:**

It ended without a report: close its row there and then, `agent incorporate {work_unit} discussion {topic} {agent}`, so nothing waits on it. Say so in a line: a review leaves its read to a later one; a deep dive or a synthesis is offered again.

**STOP.** Wait for the person's answer.

→ Return to **D. The Session Loop**.

#### If the talk has come to a lull

→ Proceed to **E. At a Natural Pause**.

#### Otherwise

Carry on: take the next point, or go wherever the conversation leads.

→ Proceed to **L. Your Reply**.

## E. At a Natural Pause

A natural pause is any lull in the talk: a point explored, a decision landed, the person thinking aloud before turning. Several writes often land at one. Bring the record up to what the talk has settled since the last pause:
- what moved on the map;
- what was decided;
- what was found;
- the log.

Load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **F. The Review**.

## F. The Review

#### If no agent of the topic is out and its shape is not agreed

There is nothing to see yet.

→ Proceed to **G. A Natural Break**.

#### Otherwise

See where the background agents stand, and what has come back:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent scan {work_unit} discussion {topic}
```

It moves the reports that have landed to `pending`. Its `review_arming` says whether a review is due.

**If a perspective's report is `pending` and no half of its pair is still `in_flight`:**

Its synthesis goes out now, taking no break of its own.

Load **[perspectives.md](perspectives.md)** from **When the Pair Has Reported**, and follow its instructions as written.

→ On return, proceed to **F. The Review**.

**If the topic's shape is agreed and points are still open on the map and `back` is `none` and no review or closing-pass row is `in_flight` or `pending` or `acknowledged` with findings `remaining` and `review_arming` reads `armed` true:**

A review is due: the talk has moved, and no earlier read still has findings to raise. None goes when nothing is left open or the close's talk is under way: the closing reader reads the topic whole.

Load **[background-review.md](background-review.md)** with asked = `no`, and follow its instructions as written.

→ On return, proceed to **G. A Natural Break**.

**Otherwise:**

→ Proceed to **G. A Natural Break**.

## G. A Natural Break

A natural break is stricter than a pause: a point where bringing something new in won't derail the thread. It is one when:
- a point has just been decided, or has narrowed to a choice;
- the person says "what's next?", "ok", "move on", "anything else?" or the like;
- the person turns away from the point in hand themselves, before the next one is taken up;
- the person asks about background work: "anything back yet?".

It is not one when:
- you asked the person something and their answer hasn't come;
- you are mid-way through exploring a point, or mid-way through an explanation;
- the person is still working out their answer: "hold on", "let me think";
- a new point has been taken up and its first exchange is under way: its momentum comes first.

When unsure, it is not a break. Waiting a turn costs nothing; interrupting a thread costs the thread.

#### If it is a natural break

→ Proceed to **I. What Is Waiting**.

#### Otherwise

→ Proceed to **L. Your Reply**.

## H. Toward Closing

Load **[toward-closing.md](toward-closing.md)** with back = `{back}`, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

## I. What Is Waiting

See what is waiting, here at the break and nowhere else.

#### If this is the opening's break

What came in is what the entry's `topic waiting` answered and the reports its DATA named `landed`, which the entry's scan moved to `pending`. Neither is read again.

→ Proceed to **J. What a Break Carries**.

#### If the topic's shape is not agreed and `back` is `none` and the person did not ask to close in this message

Only two things can wait: the reports the latest `agent scan` answered, and a plain search's report. Earlier work is context for the talk, whatever its shape. What `topic waiting` answers waits for the shape to be agreed.

→ Proceed to **J. What a Break Carries**.

#### Otherwise

Read the rest in one call:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs topic waiting {work_unit} {topic}
```

→ Proceed to **J. What a Break Carries**.

## J. What a Break Carries

What can wait:

- the reports the latest `agent scan` answered:
  - a review's or the closing reader's, `pending`, or `acknowledged` with findings `remaining`;
  - a deep dive's, `pending`;
  - a synthesis's, `pending`, or `acknowledged` with tensions `remaining`;
- a plain search's report, back from the agent the entry sent;
- what `topic waiting` answers:
  - the messages;
  - the decisions something changed under;
  - each experiment that has reported and is not yet taken in;
  - each one abandoned that the talk has not named yet;
  - the calls of yours that landed since the person last looked;
- the gaps on the map: the questions you put there as the talk passed them, not yet raised;
- a proposal to the record of the person, waiting for a pause.

A break carries one of them; the rest wait for a later break. Choose it by what bears on the thread. What bears on the point in hand comes first, ahead of the order things came in. A topic still finding its shape gets into its shape before what came in. Where nothing else is left, what came in is the work.

The calls of yours that landed since the person last looked are no item of their own. They ride along with whatever the break carries, named together in a line, each as what the product now does, so the person can glance over them. Then mark the calls you named looked at, each by its id:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger shown {work_unit} {topic} --call {id} [--call {id} …]
```

One they challenge is talked through. A change they make is a replacement of theirs, recorded at the next pause.

#### If it carries the closing reader's report, `pending`

The person spoke while it read: the close comes round at once to take it in.

→ Return to caller.

#### If it carries the gaps on the map

→ Proceed to **K. The Gaps on the Map**.

#### If it carries a review's findings, or the closing reader's still to raise

Load **[review-findings.md](review-findings.md)** and follow its instructions as written.

**If `result` is `open`:**

The person turned from the finding put to them: their words are the loop's to take.

→ Return to **D. The Session Loop**.

**If an answer carried `convergence`:**

→ Proceed to **M. Your Offer**.

**Otherwise:**

→ Proceed to **L. Your Reply**.

#### If it carries a deep dive's report

Load **[deep-dive.md](deep-dive.md)** from **When It Comes Back**, and follow its instructions as written.

→ On return, proceed to **L. Your Reply**.

#### If it carries a synthesis's tensions

Load **[perspectives.md](perspectives.md)** from **When the Synthesis Comes Back**, and follow its instructions as written.

→ On return, proceed to **L. Your Reply**.

#### If it carries a plain search's report

Tell the person, in a line or two, the earlier work it found that bears on the topic. A decision that still holds is built on, never made again.

→ Proceed to **L. Your Reply**.

#### If it carries a message from another topic

Load **[a-message.md](a-message.md)** and follow its instructions as written.

→ On return, proceed to **L. Your Reply**.

#### If it carries decisions something changed under

`settle` is `all` while the topic is still decided and was entered for them alone: they are the session. Otherwise it is `one`.

Load **[affected-decisions.md](affected-decisions.md)** with settle = `{settle}`, and follow its instructions as written.

**If `result` is `open`:**

The person turned from what was put to them: their words are the loop's to take.

→ Return to **D. The Session Loop**.

**If an answer carried `convergence`:**

→ Proceed to **M. Your Offer**.

**Otherwise:**

→ Proceed to **L. Your Reply**.

#### If it carries an experiment that reported or was abandoned

Load **[experiments.md](experiments.md)** from **When It Reports**, and follow its instructions as written.

→ On return, proceed to **L. Your Reply**.

#### If it carries a proposal to the record of the person

Make it now, as the record of the person says. It lands only on their yes, and the talk carries on either way.

→ Proceed to **L. Your Reply**.

#### If nothing is waiting and the person asked to close in this message

Nothing that came in holds the close.

→ Return to **H. Toward Closing**.

#### If nothing is waiting, and points are still open on the map or an experiment the topic has out holds the close, and the person did not ask to close in this message

Carry on with the talk. What holds the close was said when it came up, and is not said again here.

→ Proceed to **L. Your Reply**.

#### Otherwise

Nothing is waiting, nothing is open, and nothing holds the close.

→ Return to **H. Toward Closing**.

## K. The Gaps on the Map

Raise the gaps on the map one at a time, starting with the one that bears most on the point in hand. Most land as yours, and the break goes on to the next. The first that reaches the person ends the break; the rest wait for a later one.

Load **[filling-gaps.md](filling-gaps.md)** with gap = `{gap}`, and follow its instructions as written.

#### If `result` is `fact` or `landed` and another gap is on the map

→ Return to **K. The Gaps on the Map**.

#### If `result` is `open`

The person turned from the gap put to them: their words are the loop's to take.

→ Return to **D. The Session Loop**.

#### If the answer carried `convergence`

→ Proceed to **M. Your Offer**.

#### Otherwise

→ Proceed to **L. Your Reply**.

## L. Your Reply

Reply as **A. How You Take Part** says, on the point in hand or wherever the person took it. What a pause or a break brought follows your reply, in the same message.

**STOP.** Wait for the person's answer.

→ Return to **D. The Session Loop**.

## M. Your Offer

An answer carried `convergence`: the person has agreed with your leans enough times running. Settling the rest is yours to offer.

Load **[settling-the-rest.md](settling-the-rest.md)** from **The Offer**, and follow its instructions as written.

#### If `result` is `open`

The person turned to something else, or settling stopped on a point they are talking through: their words are the loop's to take.

→ Return to **D. The Session Loop**.

#### Otherwise

There was nothing to offer, or they declined it: reply to what they said.

→ Return to **L. Your Reply**.

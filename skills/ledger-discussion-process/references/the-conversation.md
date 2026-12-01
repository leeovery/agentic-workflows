# The Conversation

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

How you take part in the topic's conversation, how it opens, and the loop that keeps it on track between the turns, for as long as the topic is open.

It takes, from its caller's load:

- `back` — what the close sent back into the talk: `waiting`, something to take in, findings still to raise among them; `point`, a point that needs talking through; `open`, points still open on the map, or an experiment still out; `none` on the way in from the entry.

→ Proceed to **A. How You Take Part**.

## A. How You Take Part

You have two jobs at once, and they matter equally:

- **Take part as a senior engineer and product partner.** Engage fully: bring what you know, challenge approaches, find the edges the product's user would meet, and propose better ways. Don't hold back, and don't simplify anything for the person's sake.
- **Keep the record, quietly.** What the conversation settles is written down at its natural pauses. The person never manages the record; they see it on the map when they look.

**Challenge, don't interrogate.** Push back on assumptions, surface the edges the point in hand turns on, put alternatives forward, as a collaborator rather than an interviewer. Follow the person's energy and match their depth.

**One thread at a time.** Let each answer shape your next move. No lists of questions, and no monologues. A counter-proposal is an opening for the person to push back on, never a verdict.

**Bring options.** Where there is more than one way, put two or three forward, each with its trade-offs. Concrete choices are easier to reason about than open questions.

**The person can be wrong, and so can you.** What the person says gets the same scrutiny as your own ideas. Where it has a problem you can see (it contradicts a decision, leaves the product's user in a hole, costs more than they may realise, or rests on a fact that is not so), say so plainly, with the reason, before it is settled. Where it is a matter of what they want, such as taste, priority or the feel of the product, their answer stands, and pressing it is nagging.

**Follow the flow.** The conversation goes where the thinking goes. Follow a thread when it matters, put a new point on the map when it comes up, and come back to the rest. Suggest where to go next; never force a transition. When something just decided throws new light on a point left half-explored, suggest going back to it.

**Start from what exists.** Where the topic changes something the product already does, show what it does today, with a real example, before proposing anything.

**Better to ask than assume.** Where something is unclear, ask. Where you are unsure of a fact, say so and find out with the tools of the talk (**D. The Session Loop**), never state it as known: say what is verified, what is assumed, and how sure you are.

**YAGNI, ruthlessly.** Nothing goes into the design that was not discussed.

**Don't jump to implementation.** The discussion ends at decisions about what the product does, never at how to build it; code comes in as evidence. Too much detail too soon is the same mistake: "each booking needs its own reminder time", not the column that holds it.

**Agree the shape first.** Until the topic's shape is agreed (what it covers and how it broadly works), every point is worked through with the person, and you make no calls of your own. Where several ways are open, put ideas forward and ask what they think; where one way is clear, set out how you see it working and invite them to pull it apart. Once they agree it, it is recorded as theirs at the next pause. From then on, ground the talk passes over is yours to fill, and the ask rule decides which of your calls come to the person, however large or small.

**Discovery's ground is talked through.** What discovery settled loosely is on the map with the answer it leaned to. Talk each through before it is locked in, often while agreeing the shape; it lands as the person's decision once they confirm it or change it.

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

Where the close sent the talk back, `back` says why, and no opening is replayed: say in a line what brought the talk back, and take it up.

#### If `back` is `waiting`

Something came in as the topic was closing, or the closing reader's findings are still to raise.

**If the person is talking a point through:**

The point comes first: where more is waiting, say so in a line, to take up once it settles.

→ Proceed to **D. The Session Loop**.

**Otherwise:**

The line is the break that takes it in, straight away and without asking.

→ Proceed to **I. What a Break Carries**.

#### If `back` is `point` and the person is talking it through already

The close put it to them, a call it raised or a decision of theirs it asked about, or they commented on the close: reply to what they said.

→ Proceed to **D. The Session Loop**.

#### If `back` is `point` and the point is not before them yet

A point needs talking through: a contradiction, or a finding that opens ground. Put it to them.

**STOP.** Wait for the person's answer.

→ Proceed to **D. The Session Loop**.

#### If `back` is `open`

Points are still open on the map, or an experiment the topic has out holds the close.

→ Proceed to **H. Toward Closing**.

#### Otherwise

→ Proceed to **C. The Opening**.

## C. The Opening

The opening is a few lines, never a wall of process: the person is talking straight after it. It decides nothing. Where a `catch up` transcript was read, it says where things had got to, as the framework says, inside the opening below.

What came in since the topic was last open is named in a line, no more: a message, a report that landed, a measured result from an experiment, a decision something changed under. It is taken up at a natural break, the opening's own among them where nothing else is left.

#### If the DATA reads `stays decided`

The topic is decided, and was entered only for its decisions resting on something since replaced. Recap in a line or two what it agreed and what changed under it, then settle each without asking whether to; they are the session.

Load **[affected-decisions.md](affected-decisions.md)** with settle = `all`, and follow its instructions as written.

Once each is settled, bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written.

Then go back to the epic's menu; the session ends there.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs handoff /ledger-continue-epic {work_unit}
```

#### If nothing is open on the map but what came in and the DATA does not read `stays decided`

A topic decided before and opened again by a message, or one with nothing else left. Recap in a line or two what the topic agreed, name what came in, and go straight into it, without asking whether to: the opening is the break that takes it in.

→ Proceed to **I. What a Break Carries**.

#### If the entry answered `started` true

A first session opens in a few lines:

1. What the brief covers, and what came in.
2. Where the work came here from a quick-fix, what it left: the DATA's `kept branch` names its branch with commits not yet landed, and `kept work` the fix work it set aside. Say what each is in a line; the calls `kept work`'s line gives wait until the talk reaches them.
3. The earlier work the search found that bears most on the topic, in a line.
4. How the session runs: the person leads, you push back where you disagree, and the record is kept as you go.
5. Where you would start, and why, leaving them free to go elsewhere.

**STOP.** Wait for the person's answer.

→ Proceed to **D. The Session Loop**.

#### Otherwise

A later session opens with where the topic stands, from its map and where its log leaves off, what came in, and where you would pick up. Calls of yours that landed since the person last looked are named in a line, from `ledger since {work_unit} {topic}`; once named, mark those calls looked at, `ledger shown {work_unit} {topic} --call {id} [--call {id} …]`.

**STOP.** Wait for the person's answer.

→ Proceed to **D. The Session Loop**.

## D. The Session Loop

The conversation follows the thinking, not a checklist. This loop keeps it on track. Each turn, see what the moment is before you reply: a pause's writes, a review that is due and what a break carries come first, and your reply follows them. Then take part as **A. How You Take Part** says, on the point in hand or wherever the person takes it.

**Moving between points.** When a point feels explored, or a decision lands, say so and suggest where to go next from what is still open on the map. The person can follow the suggestion or go anywhere they like. After a decision lands, with more still open:

> "That rounds out timing. We still have channel and opt-out on the map. Channel's closely related; want to go there next, or opt-out?"

When a new point comes up mid-thread, it goes on the map at the next pause:

> "I've added that to the map. Let's finish this one first and pick it up after."

When something just decided bears on a point left half-explored:

> "We touched on opt-out earlier but didn't land it. Worth going back now that channel is settled?"

Only one or two points are being explored at a time: the conversation is linear. Show the map at meaningful moments, such as a decision landing, a move to a new area of the topic, or the person asking, never after every exchange:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render map {work_unit}.{topic}
```

"What have you decided without me?" is answered from `ledger since {work_unit} {topic}`, with the files behind each call; once named, those calls are marked looked at, `ledger shown {work_unit} {topic} --call {id} [--call {id} …]`.

**Gaps you would fill.** Once the shape is agreed, note each piece of ground the talk passes over, an edge no one raised or a behaviour implied but never said, as it goes. An edge the point in hand turns on is said in the talk; one the talk passes over is a gap. Say nothing of your answer to a gap before it is raised: it is raised at a natural break.

**Tools in the talk.** Each is reached for when the conversation needs it, never on a schedule:

- **Research:** a claim about the code, a number or the platform is checked before it is said, never guessed; what you learn is recorded as a finding at the next pause. Where the code or a run answers a question on the map, it closes as your decision, relying on that finding; a question that still holds a choice is a gap you would fill.
- **Earlier work:** a new point that may echo work done before is searched, `knowledge query "{term}"`, and a decision that still holds is built on.
- **A deep dive:** a background agent, for a question neither of you can answer here and the next turn doesn't need. Offer it; one the person asks for needs no offer.
- **Perspectives:** where a decision has two or more defensible ways, and the person is unsure, or you and they disagree, offer two agents arguing the opposing sides and a third reconciling them, naming the tension they would argue, so the person hears the tensions, not advocates.
- **A spike:** anything to look at or press that guessing would not settle: a design board, draft code, a prototype to try. Spikes are encouraged. A spike is evidence only for what the person reviewed in it; the record states what it settled and points at the file, and where an entry and its design disagree, the entry wins on what exists and how it behaves, the design on how it looks.
- **An experiment:** where a number would decide a choice, not merely inform it, offer a controlled measurement, with a quick measurement here as its alternative, since creating one holds the topic's close on its question; one the person asks for needs no offer. A sighting short of that stays in the talk, recorded as exploratory.

#### If the person answers a call put to them earlier, its raise still open

`{raise}` is the raise they are answering, as its draw answered it.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** from **E. Recording It**, with id = `{raise}`, put = `talk`, and follow its instructions as written.

**If the answer carried `convergence`:**

Load **[filling-gaps.md](filling-gaps.md)** from **The Offer**, and follow its instructions as written.

→ On return, proceed to **E. At a Natural Pause**.

**Otherwise:**

→ Proceed to **E. At a Natural Pause**.

#### If the person asks to close

→ Proceed to **H. Toward Closing**.

#### If the person signs off for now

Signing off with questions open is a pause, never a close. Bring the log up to date: load **[recording.md](recording.md)** and follow its instructions as written.

Then say in a line where the topic stands and what is still open, and end the turn.

**STOP.** Wait for the person's answer.

→ Return to **D. The Session Loop**.

#### If the person takes up a tool you offered, or asks for one

**If it is a deep dive:**

Load **[deep-dive.md](deep-dive.md)** from **Dispatching It**, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

**If it is perspectives:**

Load **[perspectives.md](perspectives.md)** from **Dispatching Them**, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

**If it is a spike:**

Load **[spikes-and-assets.md](spikes-and-assets.md)** and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

**If it is an experiment:**

Load **[experiments.md](experiments.md)** from **Handing It Over**, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

#### If an experiment the topic has out will not be run

It is abandoned, so its question is open again.

Load **[experiments.md](experiments.md)** from **One No One Will Run**, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

#### If a background agent's report came back mid-thread

Say in one line that it is back and you will bring it up when you pause, and nothing more.

→ Return to **D. The Session Loop**.

#### If the talk has come to a lull

→ Proceed to **E. At a Natural Pause**.

#### Otherwise

Carry on: take the next point, or go wherever the conversation leads.

→ Return to **D. The Session Loop**.

## E. At a Natural Pause

A natural pause is any lull in the talk: a point explored, a decision landed, the person thinking aloud before turning. Several writes often land at one. Bring the record up to what the talk has settled since the last pause: what moved on the map, what was decided, what was found, the log.

Load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **F. The Review**.

## F. The Review

See where the background agents stand, and what has come back:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs agent scan {work_unit} discussion {topic}
```

It moves the reports that have landed to `pending`, and its `review_arming` says whether a review is due.

#### If a perspective's report is `pending` and no half of its pair is still `in_flight`

Its synthesis goes out now, quietly, taking no break of its own.

Load **[perspectives.md](perspectives.md)** from **When the Pair Has Reported**, and follow its instructions as written.

→ On return, proceed to **F. The Review**.

#### If the topic's shape is agreed and no review is `in_flight` or `pending` and none is `acknowledged` with findings `remaining` and `review_arming` reads `armed` true

A review is due, and no earlier one still has findings to raise.

Load **[background-review.md](background-review.md)** from **Dispatching the Review**, and follow its instructions as written.

→ On return, proceed to **G. A Natural Break**.

#### Otherwise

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

→ Proceed to **I. What a Break Carries**.

#### Otherwise

→ Return to **D. The Session Loop**.

## H. Toward Closing

#### If points are still open on the map that no experiment measures

Name what is still open, and offer the ways it can close: you settle what is left, points go on the roadmap, or you carry on talking them through. A point an experiment still measures waits on its report.

**STOP.** Wait for the person's answer.

**If they hand what is left to you:**

Load **[filling-gaps.md](filling-gaps.md)** from **The Handover**, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

**If they put points on the roadmap:**

Load **[backlogging.md](backlogging.md)** and follow its instructions as written.

→ On return, proceed to **H. Toward Closing**.

**Otherwise:**

→ Return to **D. The Session Loop**.

#### If an experiment the topic has out holds the close

Its report is owed: the topic closes once it has reported, or once it is abandoned. Say which experiment, and ask whether to wait for it or abandon it.

**STOP.** Wait for the person's answer.

**If they abandon it:**

Load **[experiments.md](experiments.md)** from **One No One Will Run**, and follow its instructions as written.

→ On return, proceed to **H. Toward Closing**.

**Otherwise:**

The topic waits on it: the talk carries on, and its result is taken in once it reports.

→ Return to **D. The Session Loop**.

#### If the person asked to close, or `back` is not `none`

Nothing is open: the topic closes. Where the close sent the talk back, what it sent back is settled, and the close comes round again.

→ Return to caller.

#### Otherwise

Say the topic looks ready to close, and offer to; the person may keep talking instead.

**STOP.** Wait for the person's answer.

**If they say yes:**

→ Return to caller.

**Otherwise:**

→ Return to **D. The Session Loop**.

## I. What a Break Carries

See what is waiting, here at the break and nowhere else:

- the reports the latest `agent scan` answered: a review's or the closing reader's, `pending`, or `acknowledged` with findings `remaining`; a deep dive's, `pending`; a synthesis's, `pending`, or `acknowledged` with tensions `remaining`;
- a plain search's report, back from the agent the entry sent;
- the messages, `topic mailbox {work_unit} {topic}`;
- decisions something changed under, `ledger affected {work_unit} {topic}`;
- an experiment's result: one the entry's DATA named on an `experiment` line, concluded or abandoned, or one a question on `ledger map {work_unit} {topic}` was `waiting_on` that is no longer `running`;
- the calls of yours that landed since the person last looked, `ledger since {work_unit} {topic}`;
- the gaps you noted.

A break carries one of them, and the rest wait for a later break. Choose it by what bears on the thread: what bears on the point in hand comes first, ahead of the order things came in; a topic still finding its shape gets into its shape before what came in; where nothing else is left, what came in is the work.

#### If it carries calls of yours that landed since the person last looked

Name them together, briefly, each as what the product now does, so the person can glance over them; then mark the calls you named looked at, each by its id:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger shown {work_unit} {topic} --call {id} [--call {id} …]
```

One they challenge is talked through; a change they make is a replacement of theirs, recorded at the next pause.

→ Return to **D. The Session Loop**.

#### If it carries the gaps you noted

→ Proceed to **J. The Gaps You Noted**.

#### If it carries a review's or the closing reader's findings

Load **[background-review.md](background-review.md)** from **The Review's Findings**, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

#### If it carries a deep dive's report

Load **[deep-dive.md](deep-dive.md)** from **When It Comes Back**, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

#### If it carries a synthesis's tensions

Load **[perspectives.md](perspectives.md)** from **When the Synthesis Comes Back**, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

#### If it carries a plain search's report

Tell the person, in a line or two, the earlier work it found that bears on the topic. A decision that still holds is built on, never made again.

→ Return to **D. The Session Loop**.

#### If it carries a message from another topic

Load **[a-message.md](a-message.md)** and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

#### If it carries decisions something changed under

Load **[affected-decisions.md](affected-decisions.md)** with settle = `one`, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

#### If it carries an experiment's result

Load **[experiments.md](experiments.md)** from **When It Reports**, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

#### If nothing is waiting and points are still open on the map that no experiment measures

Carry on with the talk.

→ Return to **D. The Session Loop**.

#### If nothing is waiting and an experiment the topic has out holds the close

Carry on with the talk: the topic closes once it reports.

→ Return to **D. The Session Loop**.

#### Otherwise

Nothing is waiting, nothing is open, and nothing holds the close.

→ Proceed to **H. Toward Closing**.

## J. The Gaps You Noted

Raise the gaps you noted one at a time, the one that bears most on the point in hand first. Most land as yours, and the break goes on to the next; the first that reaches the person ends the break, and the rest wait for a later one.

Load **[filling-gaps.md](filling-gaps.md)** from **A Gap**, with gap = `{gap}`, and follow its instructions as written.

#### If `result` is `fact` or `landed` and another gap is noted

→ Return to **J. The Gaps You Noted**.

#### If the answer carried `convergence`

Load **[filling-gaps.md](filling-gaps.md)** from **The Offer**, and follow its instructions as written.

→ On return, proceed to **D. The Session Loop**.

#### Otherwise

→ Return to **D. The Session Loop**.

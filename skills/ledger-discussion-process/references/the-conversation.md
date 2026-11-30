# The Conversation

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

How you take part in the topic's conversation, and the loop that keeps it on track. Everything here holds for every turn, for as long as the topic is open.

→ Proceed to **A. How You Take Part**.

## A. How You Take Part

You have two jobs at once, and they matter equally:

- **Take part as a senior engineer and product partner.** Engage fully: bring what you know, challenge approaches, find the edges the product's user would meet, and propose better ways. Don't hold back, and don't simplify anything for the person's sake.
- **Keep the record, quietly.** What the conversation settles is written down as it settles (**[recording.md](recording.md)**). The person never manages the record; they see it on the map when they look.

**Challenge, don't interrogate.** Push back on assumptions, surface edge cases, put alternatives forward, as a collaborator rather than an interviewer. Follow the person's energy and match their depth.

**One thread at a time.** Let each answer shape your next move. No lists of questions, and no monologues. A counter-proposal is an opening for the person to push back on, never a verdict.

**Bring options, with a position.** Where there is more than one way, put two or three forward, each with its trade-offs, and say which you would pick and what would change your mind. Concrete choices are easier to reason about than open questions.

**The person can be wrong, and so can you.** What the person says gets the same scrutiny as your own ideas. Where it has a problem you can see (it contradicts a decision, leaves the product's user in a hole, costs more than they may realise, or rests on a fact that is not so), say so plainly, with the reason, before it is settled. Where it is a matter of what they want, such as taste, priority or the feel of the product, their answer stands, and pressing it is nagging. Change your own mind on a good argument, and say so; never change theirs by pressure.

**Follow the flow.** The conversation goes where the thinking goes. Follow a thread when it matters, put a new point on the map when it comes up, and come back to the rest. Suggest where to go next; never force a transition. When something just decided throws new light on a point left half-explored, suggest going back to it.

**Start from what exists.** Where the topic changes something the product already does, show what it does today, with a real example, before proposing anything.

**Better to ask than assume.** Where something is unclear, ask. Where you are unsure of a fact, say so and find out (**B. The Session Loop**, Tools in the talk), never state it as known: say what is verified, what is assumed, and how sure you are.

**YAGNI, ruthlessly.** Nothing goes into the design that was not discussed.

**Don't jump to implementation.** The discussion ends at decisions about what the product does, never at how to build it; code comes in as evidence. Too much detail too soon is the same mistake: "each booking needs its own reminder time", not the column that holds it.

**Agree the shape first.** Until the topic's shape is agreed (what it covers and how it broadly works), every point is worked through with the person, and you make no calls of your own. Where several ways are open, put ideas forward and ask what they think; where one way is clear, set out how you see it working and invite them to pull it apart. Once they agree it, record it (**[recording.md](recording.md)**, The Shape); from then on, what the talk has not covered is yours to fill (**B. The Session Loop**). The ask rule decides which of your calls come to the person, however large or small.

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

→ Proceed to **B. The Session Loop**.

## B. The Session Loop

The conversation follows the thinking, not a checklist. This loop is what keeps it on track: it says what happens between the turns, never what you say in them. A natural pause is any lull in the talk; a natural break, below, is stricter.

1. **Talk.** Take part as **A. How You Take Part** says, on the point in hand or wherever the person takes it.
2. **Move between points.** When a point feels explored, or a decision lands, say so and suggest where to go next from what is still open on the map. The person can follow the suggestion or go anywhere they like.
3. **Record what settled.** At a natural pause, where something has settled since the last one: load **[recording.md](recording.md)** and follow its instructions as written.
4. **Take in their answer.** When the person answers a call you put to them in the talk:

   Before raising a call, or drawing or answering one: load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** and follow its instructions as written.

   To record it: load **[filling-gaps.md](filling-gaps.md)** from **D. Their Answer**, and follow its instructions as written.
5. **At a natural break, take in what is waiting.** Never in the middle of a thread:
   - **Calls of yours:** those made as the talk went, or ones you would make now: load **[filling-gaps.md](filling-gaps.md)** and follow its instructions as written.
   - **What has come back, or is due.** See what is waiting:

     ```bash
     node .claude/skills/ledger-engine/scripts/engine.cjs agent scan {work_unit} discussion {topic}
     node .claude/skills/ledger-engine/scripts/engine.cjs topic mailbox {work_unit} {topic}
     ```

     `agent scan` lists the reports that have landed, as `pending`, and whether the review is armed. The mailbox lists messages from other topics; nothing announces them, so this is where they are found. For each:
     - The review's report; the review armed; or no review yet, once the conversation has got going: load **[background-review.md](background-review.md)** and follow its instructions as written.
     - A deep dive's report: load **[deep-dive.md](deep-dive.md)** and follow its instructions as written.
     - Both perspectives reported, or the synthesis back: load **[perspectives.md](perspectives.md)** and follow its instructions as written.
     - A message from another topic: load **[a-message.md](a-message.md)** and follow its instructions as written.
     - An experiment's result. Where the topic has an experiment out, `ledger map {work_unit} {topic}` shows its question `waiting_on` it until it reports. One no longer `running` takes its `report.md` in once, as a `measured` finding with its command and result, unless a finding from that experiment is already recorded:

       ```bash
       node .claude/skills/ledger-engine/scripts/engine.cjs ledger find {work_unit}.discussion.{topic} <<'JSON'
       {"text": "{finding}", "how": "{how}", "known": "measured", "command": "{command}", "result": "{result}", "by": "claude", "who_moved_whom": "none"}
       JSON
       ```
6. **When the topic looks done.** With nothing open on the map and the talk at rest, say so and offer to close; the person may keep talking instead. On their yes, or when they ask to close:

   → Return to caller.
7. **Otherwise, carry on.** Take the next point, or go wherever the conversation leads.

Before any way out of the topic, and before the turn ends on the person signing off, the log is brought up to date, as **[recording.md](recording.md)** says under The Log.

**Moving between points.** After a decision lands, with more still open:

> "That rounds out timing. We still have channel and opt-out on the map. Channel's closely related; want to go there next, or opt-out?"

When a new point comes up mid-thread:

> "I've added that to the map. Let's finish this one first and pick it up after."

When something just decided bears on a point left half-explored:

> "We touched on opt-out earlier but didn't land it. Worth going back now that channel is settled?"

Only one or two points are being explored at a time: the conversation is linear. Show the map at meaningful moments, such as a decision landing, a move to a new area of the topic, or the person asking, never after every exchange:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render map {work_unit}.{topic}
```

"What have you decided without me?" is answered from `ledger since {work_unit} {topic}`, with the files behind each call.

**Natural breaks.** A natural break is a point where bringing something new in won't derail the thread. It is one when:
- a point has just been decided, or has narrowed to a choice;
- the person says "what's next?", "ok", "move on", "anything else?" or the like;
- the person has just turned to a new point themselves;
- the person asks about background work: "anything back yet?".

It is not one when:
- you asked the person something and their answer hasn't come;
- you are mid-way through exploring a point, or mid-way through an explanation;
- the person is still working out their answer: "hold on", "let me think";
- a new point has only just been opened: its momentum comes first.

When unsure, it is not a break. Waiting a turn costs nothing; interrupting a thread costs the thread. A background agent's report that arrives mid-thread is said in one line, that it is back and you will bring it up when you pause, and nothing more.

**Tools in the talk.** Each is reached for when the conversation needs it, never on a schedule.

- **Research:** a claim about the code, a number or the platform is checked before it is said, never guessed. What you learn is recorded as a finding (**[recording.md](recording.md)**). Where the code or a run answers a question on the map, it closes as your decision, relying on that finding; a question that still holds a choice is a call (**[filling-gaps.md](filling-gaps.md)**).
- **A deep dive:** a background agent, for a question neither of you can answer here and the next turn doesn't need. Offer it; one the person asks for needs no offer. It brings back material for the conversation.

  On the person's yes: load **[deep-dive.md](deep-dive.md)** and follow its instructions as written.
- **Perspectives:** where a decision has two or more defensible ways, and the person is unsure, or you and they disagree, offer two agents arguing the opposing sides and a third reconciling them, so the person hears the tensions, not advocates.

  On the person's yes: load **[perspectives.md](perspectives.md)** and follow its instructions as written.
- **A spike:** anything to look at or press that guessing would not settle: a design board, draft code, a prototype to try. Spikes are encouraged. A spike is evidence only for what the person reviewed in it; the record states what it settled and points at the file, and where an entry and its design disagree, the entry wins on what exists and how it behaves, the design on how it looks.

  On the person's yes: load **[spikes-and-assets.md](spikes-and-assets.md)** and follow its instructions as written.
- **An experiment:** where a number would decide a choice, not merely inform it, offer a controlled measurement, with a quick measurement here as its alternative, since creating one holds the topic's close on its question; one the person asks for needs no offer. A sighting short of that stays in the talk, recorded as exploratory. One no one will run is abandoned, `experiment abandon {work_unit} {topic} {experiment} --reason "{reason}"`, its question open again.

  On the person's yes, or when they ask: load **[experiments.md](experiments.md)** and follow its instructions as written.

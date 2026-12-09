# Discovery's Soul: Where It Stopped

Ledger was put out to pasture on 9 Dec 2026, part-way through bringing discovery's soul back. This is the record of that work as it stood, so it can be picked up again or read for what it learned.

---

## 1. Why the pass started

The discussion skill got its soul back first (PR #1812, `design/soul.md` §5 Discussion). Discovery was next.

On 2 Dec, in a live Mint session, picking Start opened discovery on a status briefing rather than a conversation:
- the last release;
- the roadmap's waiting items, checked against the code;
- the inbox's bugs and ideas;
- "my next step would be tidying the roadmap and inbox".

Lee wanted what July did: "the discovery session would open up into a conversation. At this stage, Ledger or Claude doesn't know what I want to talk about."

**The cause, traced to the skill.** Discovery had no opening and no stance. The 23 Nov cut (#1779's conventions rule, then #1782) removed every line that shaped the first turn, and the put-backs on 24 Nov restored only the record rules and the doors. So on a bare Start:
- Entering ran `enter` before the person had said anything;
- "read what the work needs" had no work to aim at, so Claude read everything the entry named;
- What Already Waits had lost its two fences, "as new work takes shape" and "a miss earns silence";
- the framework's "Have a position", restored in #1812 without discovery's stance beside it, turned the survey into a proposal.

## 2. The research

Three reports, in `design/discovery-soul/`:
- **`research-july-october.md`:** discovery before Ledger, in July (`e4869c14a^`) and October (`a677cc011`). The arc as the person met it, the conduct quoted, the form, what made it quick, epic exploration, and compensation set apart from taste.
- **`research-ledger-design.md`:** every plan for discovery in Ledger's design and every ruling of Lee's on it, dated and quoted. Also what the areas design changes, and seventeen conflicts between sources with which one wins.
- **`research-ledger-history.md`:** discovery from its first version through v0.9.0 to v0.9.8. Each strip and put-back, judged loss or rightly gone, and the Mint opening traced line by line.

The findings in brief:
- **Ledger's design is the scope.** The product's conversation is one per project and never finished. It runs for weeks or months, and everything is recorded before any piece of work exists: each sitting's log, the picture, views of the product, directions not taken, spikes. Small work goes to a quick type call. Start this work and its gate create the unit. An epic has its own discovery, with a map of topics and a brief for each.
- **July is the craft.**
  - Shaping new work opened on one question: "Tell me what's on your mind. Describe it the way it sits in your head…"
  - The detection core: "gather freely; commit in order", no type names until the commitment, a menu pick "a hint, never a lock", "shape, don't dive", "every turn must earn its place", and a read given with signals the person can challenge.
  - An epic's exploration: "two senior engineers throwing an idea around… sparring, not mirroring… one thread, not a barrage". Tensions are held open, the arc runs diverge → tension → converge with one ambient nudge, and the person pulls the topics out at the end.
- **July had no product level.** The nearest July-form ancestor of the product's conversation is October's roadmap skill (`a677cc011:skills/workflow-roadmap/`): its session loop, its guidelines, its staging current ("for launch we just need") and its harvest.
- **Ledger's first release had the conversation.** At v0.9.0, discovery had an Opening for each way in, a Stance, "a conversation that explores, never one that settles", the unprompted spike offer, and listening for staging. All of it went in the 23 Nov cut.

## 3. Rulings made (in `design/soul.md` §5 Discovery)

- **The two sources, combined.** Ledger's design says what discovery does; July says how each moment is written: the conduct, the form, the conditionals and routing. July's function, a quick shaping pass that settled the type and routed on, is not the design.
- **Both levels, rebuilt whole, as if areas never comes.** The epic's discovery gets its conduct back complete, with features, epics and topics as they stand.
- **A bare Start opens on one question,** what is on the person's mind, with nothing read before it. The table is open: a transcript, notes from another session, a run of thoughts.
- **The product row stays beside Start.** Start asks; the product row picks the product's conversation up where it left off.

## 4. The design in progress

The plan was to design the session a section at a time, Lee reading each, then build through the orchestrate routine with every prose and soul review dimension.

**Section 1, how each way in opens: proposed, not yet agreed.**

1. **Start, with nothing said.** One question, nothing read first:

   > What's on your mind? Describe it the way it sits in your head — the product, something new, something broken. If you've got notes, a transcript or files from elsewhere, share them and I'll read them in.

   Then the answer decides:
   - something brought in is read first, in full where it is large;
   - talk about the product carries the product's conversation on, answering what was said with no recap of the product's state;
   - a piece of work goes to the type call;
   - talk that is not yet clear stays in the product's conversation, where nothing is lost and work can still start.
2. **Start, with words already said:** no question; Claude answers them.
3. **The product row.** A short account of where the talk had got to, two to four lines: the threads, the person's leans, what was left open. Then "Where do you want to take it?"
   - A first sitting asks what is on their mind.
   - A first sitting with the code read owed says it is reading the code first, then opens from what the code shows and what it left open, kept apart.
4. **Seeds.** A one-line sketch across them and a question that pulls on the shape. An inbox item that already names its cause and fix is confirmed in a line.
5. **An epic's discovery.**
   - Carried straight on from starting it, July's transition: "That's an epic, set up. We've started sketching it; now let's get into it properly. Topics come later, once we've thought the whole thing through. What do you want to dig into first?"
   - A return opens on where the talk had got to, then "What's on your mind for this epic?" The map is shown when asked.
6. **Quiet at every opening:** the roadmap and the inbox. They are read only when a piece of work takes shape. A match earns one question; a miss earns silence.

**The sections still to come:**
- how Claude takes part in the product's conversation, from October's roadmap guidelines and July's stance, at any depth (Ledger's 22 Oct ruling), not October's "whether and when, not how";
- the type call, with July's detection core;
- start this work and the brief;
- an epic's discovery, with July's exploration stance, convergence, the nudge and the map;
- the record: the log, the picture, the three lists, and the end-of-session roadmap round.

**Open: soft decisions.** Lee, 2 Dec, thinking aloud: decisions get made in discovery and need recording "in a way that is dependably retrievable", so they seed the later conversation without the work being done twice.

Most of this was designed already:
- A lean is written plainly in the log, "soft by location".
- The picture holds views and open questions with their leans.
- The brief carries each lean, linked to its log section.
- At the discussion's opening each lean goes on the map with discovery's lean, always reaches the person, and is mostly ratified in a line.

The weak link is the brief: one Claude distils weeks of logs at start this work, and nothing checks that every lean made it across. The proposal was to bring areas' two checks into the brief:
- reader agents that read every linked log section against it;
- an engine check that every log section the work came from is cited.

**Stale lines the pass would have fixed:**
- `docs/tracking.md:47`, capture in passing;
- the spec's scenario 18.S86;
- `CLAUDE.md`'s map line for Discovery;
- `CLAUDE.md`'s Principle line.

## 5. Other work in flight

- **Areas** (a topic's conversation broadened; feature and epic as one kind; a starting page in place of briefs). The design and its build plan are `design/areas.md` and `design/areas-plan.md`, brought to main with this record from the `design/areas` branch. Two build slices merged into the `feat/areas` branch before the soul work paused it:
  - #1806, a spec's sections and the feature map's parts;
  - #1808, a verdict asked at the moment a call is changed.

  The branch is gone; the commits live on in those pull requests.
- **Where Lee left it.** "I may well circle back to a simplified version of just the ledger without the skills, but we'll see how that goes."

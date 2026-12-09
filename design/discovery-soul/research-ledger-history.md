# Ledger's discovery: what it held, what was stripped, and which strips were the false path

Research for the discovery soul pass. Read-only: git history of `/Users/leeovery/Code/agentic-workflows`, the memory notes and `PLAN.md` in `scratchpad/discovery-pass/`, `design/soul.md` on main. Mint's own state and transcripts were not read (out of scope), so what Mint's entry DATA held on 2 Dec is inferred from the code, not observed.

Main today is `9bfea0b8a` (v0.9.8). `skills/ledger-discovery/` has not changed since v0.9.8.

---

## 0. The timeline

| When | Commit / PR | What happened to discovery | SKILL.md + refs (words) |
|---|---|---|---|
| 31 Oct | `d86f3ddac` #1604 | **First version** (`skills/leeway-discovery/`), one skill for both levels, seven references | 2,426 + 2,448 |
| 31 Oct–17 Nov | #1605, #1606, #1700, #1716, #1735 (rename to Ledger), #1751, #1755 | Mechanical: old discovery retired, roadmap seeds, the one entry, receipts, "emit … verbatim per its marker" cut | — |
| 22 Nov | `87ffa75bb` #1770 the loosening | Type call added (`--type-call`, no session, no log); the inbox read by title in a type call | — |
| 22 Nov | `c845c2b3d` #1771 | Record from before, shared files, **the product picture** | — |
| 23 Nov 15:01 | tag **v0.9.0** `b60fa5837` | **First release.** Conduct intact | 3,102 + 2,910 (8 refs) |
| 23 Nov 19:26 | `ff54bc758` #1779 | CONVENTIONS: a skill "never says how Claude converses, the order a conversation takes, its pacing" | — |
| 23 Nov 21:29 | `ad2c84655` #1782 | **The cut**: discovery made "a field"; voice, altitude, devil's advocate, topic granularity, ask-or-decide deleted from the shared framework | 914 + 1,325 |
| 24 Nov | `13804ed69` #1785, `5cf53b12c` #1786 | Conventions "explain clearly"; discovery's explanations and doors put back | 2,214 + 1,449 |
| 24 Nov | `fb283df6d` #1787 | Coarse roadmap round; the tangent offer cut from Putting Something Aside | — |
| 24 Nov | `807fdc67a` #1790 | "Put back what the cut lost": record rules, brief reference, topic sentence | 2,578 + 1,793 |
| 24 Nov | `1d8aaa0f8` #1791 | Discovery's own catch-up replaced by the framework's generic one | — |
| 26 Nov | `d5bf2a059` #1804 | "No skill paces or scripts a conversation": the start-work offer cut | — |
| 26 Nov | `81fc9df73` #1805 | Feature and quick-fix told apart by the work | — |
| 26 Nov | `a3af201dd` #1807 | Start gate asks the kind; feature and bugfix open in the same conversation | — |
| 26 Nov | `454dcb29a` #1809 | The sentence #1804 cut is back, plus "the start gate is where its kind and name are put" | — |
| 26 Nov | `cd34ddf38` #1810 | Discussion and investigation get their openings back. **Discovery not touched** | — |
| 1 Dec | `5019eea06` #1812 | CONVENTIONS reversed (session first); framework now opens on conduct (Ledger, Voice, Altitude). Discovery: blank lines around its loads only | 2,597 + 1,834 |

The shared framework went 80 words (four loads, v0.9.0) → 1,085 (engine mechanics only, #1782) → 2,002 (conduct first again, #1812). Before #1782 it loaded `instructions.md` (1,224 words of engine mechanics), `voice.md` (782), `altitude.md` (524) and `ask-or-decide.md` (1,025).

For contrast, the last pre-Ledger discovery (`workflow-discovery`, the copy in `scratchpad/discovery-pass/oct/`) was 22 files, 2,489 lines, with an `opener-pattern.md`, `discovery-guidelines.md` and `session-loop.md`.

---

## 1. Discovery at its first version and at v0.9.0

### Structure

From 31 Oct to v0.9.0 the skill kept one shape. Sections, in order (`git show v0.9.0:skills/ledger-discovery/SKILL.md`):

1. Purpose paragraph.
2. Arguments (`$0` way in, `$1` home, `$2` seeds).
3. Instructions (load framework).
4. Done When.
5. **Entering**: the enter call, then a read list, then "open the conversation".
6. **The Opening**, one bullet per way in.
7. **The Conversation**, with H3s: The Stance; Input, Never Decisions; Research and Spikes; Never Rushed; The Product's Conversation; An Epic's Discovery; What Already Waits; The Log; (v0.9.0 adds The Product Picture).
8. **Doors**: one line per verb.
9. Triggered sections, each loading a reference: A Spike; A Shared File; Changing the Map; Approving the Map; A Message to a Topic (inline); Putting Something Aside (inline); Moving Levels; Ending the Session.

References (v0.9.0): `starting-this-work.md`, `approving-the-map.md`, `changing-the-map.md`, `ending-the-session.md`, `moving-levels.md`, `researching-the-code.md`, `spikes-and-shared-files.md`, `writing-a-brief.md`. Shared loads: `devils-advocate.md` (from The Stance), `topic-granularity.md` (from approving-the-map), `reference-files.md` (from the picture).

The skill is a flat page of sections named for what they cover, not July's `## Step N` backbone. It defined the session first (Opening, Conversation), then the doors. That ordering is what #1782 removed.

### Purpose (both versions)

> The person talks the product through, and the work takes shape before anything is committed to. It happens at two levels, each one conversation carried on across sessions: the product's, about everything not yet committed to as work, whose output is the roadmap and the work started from it; and an epic's, about the epic as a whole, its topics and their order. You take part as a senior engineer and product partner, exploring at whatever depth the person goes, sparring, researching and spiking. Nothing here is decided: what the person says is input, carried in the log and the briefs to the discussion that decides it.

### How a session opened

Entering ended on a read list and then:

> Then open the conversation; never stop in silence once you have read.

The Opening, at v0.9.0 (the first version is the same less the `from before` sentence and the take-in bullet):

> What you say is your own, and the way in decides what it opens on:
> - **A return** — `none`, or any way into an epic's discovery — opens with a short account of where the conversation had got to: the threads it was circling, the person's leans, what was left open. Then ask where they want to take it. A first session, with no logs, asks what is on their mind the way it sits in their head. An epic's discovery opening for the first time on a `from before` says, in a line or a short list, what came across: each point by its id and a few words, and the shared files.
> - **A roadmap idea to take in**, each `take in`, opens an epic's discovery on it: talk it through as a new topic of the map, taken in as **Changing the Map** says, `--from-roadmap {item}`.
> - **A work type or seeds** open on that piece of work, whatever the history. A type is a hint to trust: confirm it lightly once the description fits, and reconsider only on a clear, strong signal. Seeds open on one sketch across them all and a question that pulls on its shape, but an inbox item that already names its cause and fix is confirmed in one line, not shaped again. With nothing to read, ask the person to describe the work the way it sits in their head, and invite any notes, screenshots or files that frame it.
> - **`start`** takes what the person brings with no announcement, asking for it only where they have said nothing yet: a piece of work goes to the type call; talk about the product carries the product's conversation on — enter it as **Entering** says, without `--type-call`, read what its DATA names, and answer from where its sessions had got to.
>
> A conversation a move carried here is going already: carry it on.

The first version's `start` bullet was: "**`start`** carries the product's conversation on with no announcement and asks what the person brings". #1716 (15 Nov) changed it to "takes what the person brings … asking for it only where they have said nothing yet".

### Conduct

The Conversation:

> A conversation that explores, never one that settles. Follow the person into detail as deep as they take it, high level where they keep it: designs and code spiked, a rough proposal, every moving part looked at. Never ask a question to settle a point; settling is discussion's.

The Stance:

> Two senior engineers throwing an idea around: opinionated, willing to disagree, ready to counter-frame. Engage the shape rather than mirror it — push on the weak point, offer a sharper framing, name a tension and hold it open rather than smooth it over. One thread at a time, each answer shaping the next move; no barrage of questions, no monologue. Push where it matters: the user's flows, who the user is at each point, surfaces and modes, how the parts connect, the edges between them, the surfaces nobody named, and what breaks if a position the person takes is wrong. Whether a door is one-way is set by what depends on the decision — persisted data, an external contract, decisions stacked on it — never by the size of the change: a public command surface is two-way until something depends on it. Before arguing a side you don't hold, load **[devils-advocate.md]** …

Input, Never Decisions:

> What the person says is their view: a lean, a rejected path with why, an open question. A point they leave open stays open, its lean recorded as theirs, and a suggestion of yours they never took up is not theirs. [v0.9.0: the record from before's points] … A principle they state is carried as input and decided in the first topic it bears on. What you read in the code is a finding saying how it is known (`ledger find`). Never ask to fill the product record.

Research and Spikes:

> Reach for what tells the person more than talking: searching online, reading, surveying what exists — logged with its sources — and code or design spikes. Suggest a spike unprompted, in a line, wherever seeing or running something would show more than talk: a provider whose behaviour is in doubt, a risk the whole idea rests on, how a flow feels. The person's yes runs it: **A Spike**. Earlier work's records and specs are a `knowledge query` away.

Never Rushed:

> Discovery runs as long as the person wants, in one sitting or over weeks. When the talk converges — it circles back, turns bring confirmation rather than new ground, the parts feel separable — say once, in passing, that the work can move on whenever they want, and keep exploring. Name no topics until the person calls for the map.

The Product's Conversation:

> Everything not yet committed to as work is the product's: what the product is, who it serves, where it is going, what the market showed. There is one product and one conversation; two subjects are two parts of it. Capabilities come at roadmap grain, each one thing the person could start on its own. Listen for staging — "for launch we just need", "once we have revenue" — in the person's own words; the horizons are theirs. Talk about a piece of work the person leaves before starting it stays here, and the next session opens on it.
>
> Until the type is read, describe the work in plain words — "several connected things", "something broken we're fixing" — never by a type's name. When the talk settles on a piece of work — something to build, fix or change — load **[starting-this-work.md]** …

An Epic's Discovery:

> The epic as a whole: what it covers, how its topics fit, their order, a topic's subject seen from outside that topic's frame, spikes across it. A new topic gets what bears on it as its brief; a started topic, as a message. Talk that settles toward one topic may earn the suggestion to start it from the epic's menu; the conversation never moves into a topic.

What Already Waits:

> As new work takes shape, match it against the waiting roadmap items and the live inbox, `.ledger/.inbox/{ideas,bugs,quickfixes}/`, by name and theme. A match earns one question offering to take the item in as a seed; a miss earns silence.

`starting-this-work.md` (first version) carried the type call's conduct:

> The talk has settled on a piece of work. Settling its type is the last step of shaping it, never a reason to cut the shaping short; the person's yes at start this work creates the unit, and nothing is created before it.
> …
> - **A pivot**: when the signals turn to another shape, say it as a tentative read the person can push back on.
>
> ## The Read
> Once the signals agree and have held, and the next question would only go deeper, say the read in plain terms with the type's name folded in, and the signals that drove it, concretely enough that the person can challenge one. Re-read the log against the conversation first.

`approving-the-map.md`: "Shape it from the picture as a whole — the log, the conversation and the map as it stands — never from the order things were said." It loaded `topic-granularity.md` (the independence test and its two anti-patterns).

`researching-the-code.md`: "Open the conversation from it: what the code shows … and the questions it left open, which are the person's to talk through. Keep the three apart as the conversation goes: what the code shows … what the person says … what stays open."

Through the framework, every discovery conversation also loaded `voice.md`, `altitude.md` and `ask-or-decide.md`. `voice.md` said "How hard to challenge is a per-phase matter and lives with each phase's own guidelines": discovery's Stance was that per-phase guideline.

### Tools and doors (v0.9.0)

The Doors list: `ledger find`; `brief product-researcher` + `brownfield record completed`; `asset spike`, `asset import`, `render import-reprompt`; `discovery-log not-taken|view|spike|from-before`; `render start-this-work` + `gate`; `roadmap state`; `render discovery-map` and the topic verbs; `render approve-map` + `gate`, `render horizon-pick`; `topic send`, `render send-report`; `roadmap add`, `inbox capture`; `inbox close none`; `enter discovery --move`; `discovery-session close`, `render roadmap-harvest`; `knowledge query`; `gate --pick|--typed`.

The authority gates were start this work and approve the map. The record was the session log (with three engine-owned headings written only through `discovery-log`), the product picture, the briefs, the roadmap and the inbox.

### What changed between the first version and v0.9.0

- **#1770 (loosening):** the type call: "Where `$0` is not `none`, the person brings a piece of work: the entry is its type call, `--type-call`, in no session of the product's conversation." The read list gained "the `inbox`'s items by their titles". The type call keeps no log. The `discovery-log` doors work at both levels.
- **#1771:** the record from before (as Input, a `from before` read, a Points from Before section in approving-the-map) and **The Product Picture**, with "Rewrite it in place as the talk moves on, never appending, re-reading it before each rewrite". The Entering read list became one 180-word sentence.

---

## 2. Each pass, in order, with a judgement on each piece

The lens: Lee's 29–30 Nov reversal. "Skills define the session first, conduct as concrete as the tools." "The more we've stripped, the more Claude has leaned into using the tools immediately." The verdicts used below:

- **Loss**: conduct the conversation needed.
- **Rightly gone**: ceremony, or prescription Claude doesn't need.
- **Neutral**: a change to mechanics or the record.

### 2.1 Before release (31 Oct–17 Nov)

- **#1755 (17 Nov)** cut "emit its MENU verbatim per its marker" and "a pick that refuses has none to offer, so ask in the conversation" from discovery's doors, since the framework already says how sections are emitted. **Rightly gone.**
- **#1716 (15 Nov)** changed the start bullet from "asks what the person brings" to "takes what the person brings … asking for it only where they have said nothing yet". **Neutral**: it still said what to do when nothing had been said.

### 2.2 #1770, the loosening (22 Nov)

Stated reason: "Gates in words, build questions as they come … Agreed with Lee on 19 and 20 Nov" (small work small, Ledger as the record).

- **The type call** (no session, no log, never closes the product talk in another window). **Keep**: it is structural and protects a parallel product conversation.
- **"the `inbox`'s items by their titles" in the read list.** The engine hands the type call the inbox path (`typeCallReads`, `discovery-entry.cjs:285–294`). It is a read for matching, but nothing pairs it with "silently". **Neutral at the time.** Later, once the "a miss earns silence" clause went (2.5), it became a seed of the inbox survey.

### 2.3 #1771, the record from before and the picture (22 Nov)

Stated reason: "A record from before is the person's earlier position, carried to every topic it bears on and always put to them once … the product's conversation keeps one current picture every return and compaction opens from. Agreed with Lee on 22 Nov for bringing Fete in."

- **The picture as a record.** **Keep.**
- **"Rewrite it in place as the talk moves on" and reading the whole record "in full" at entry.** The f8x run of 23 Nov is the evidence (`PLAN.md` ~8347, 8352): "every exchange, before replying, discovery-log view + log tail + 2 log edits + 4 picture edits … turns ran 2.5–4 min", with context at 269k from reading the record in full. Per-turn upkeep was **rightly loosened**. Lee rejected the counter-rule ("keep them at pauses") and asked for deletion (`feedback_fix_prescription_by_deleting.md`). This was the one real over-prescription problem in discovery, and it was about recording cadence, not conversation conduct.

### 2.4 #1779, conventions (23 Nov 19:26): the rule that forced the cut

> A phase skill fences its field and gives its corridors' moves … and nothing else. Outside a corridor it never says how Claude converses, the order a conversation takes, its pacing, or when Claude writes the record (lint check 39 catches the pacing it can decide).

> The framework … never holds how Claude sounds, thinks, decides or follows instructions.

Reason (Lee, 23 Nov, `project_ledger_stays_out_of_the_way.md`): "I want Claude to just be himself … provide a set of tools within Ledger and some loose framework, mostly fields with some corridors in between." Also "Some aggression here is called for", and "Overstrip, then layer back through use."

**Verdict: the root of the false path.** It banned the very sections (Opening, Stance) that made discovery a conversation. #1812 (1 Dec) reversed it in CONVENTIONS ("CONVENTIONS.md banned describing how Claude takes part in a conversation, so the skills spent their words on tools and Claude reached for tools"). Discovery has not yet been rebuilt under the reversed rule.

### 2.5 #1782, the cut (23 Nov 21:29)

The commit carries no body. Reason, from `PLAN.md` 8349–8365: f8x's product conversation went point by point, then stalled. Lee: "the problem is a lot wider than discovery … cut the shared files too (voice etc., 'written to force Claude to follow instructions; we want the opposite'), aggressively." Measured: "discovery SKILL 3,102→914; shared refs 7,405→3,179".

**Added** (the new opening of the skill and its Entering):

> Talk, at one of two levels … Discovery is not where decisions are made: what the person says is input to the discussion that decides it. None is banned. Follow what the person wants, and record it as below.

> The DATA names what there is to read; read what the work needs.

**Removed from SKILL.md**, with a verdict for each piece:

| Piece removed (quoted from v0.9.0) | Verdict | Since |
|---|---|---|
| "Then open the conversation; never stop in silence once you have read." | **Loss.** The only line saying the first move is to talk. #1802 cut the discussion's twin and cost a run of seven silent minutes; #1810 put back the discussion's and the investigation's, not discovery's | Absent |
| **The Opening**: all four bullets, "What you say is your own, and the way in decides what it opens on" | **Loss**, and the decisive one for 2 Dec. "A return opens with a short account of where the conversation had got to: the threads it was circling, the person's leans, what was left open. Then ask where they want to take it." "A first session … asks what is on their mind the way it sits in their head." "Seeds open on one sketch across them all and a question that pulls on its shape." | Absent. Only the start rule came back, in Entering, as a decision rule (#1790) |
| The Conversation: "A conversation that explores, never one that settles … Never ask a question to settle a point; settling is discussion's" | **Loss.** Replaced by "None is banned. Follow what the person wants", which has no picture of the talk | Partly back as "not where decisions are made, though none is banned" (#1786) |
| **The Stance**: "Two senior engineers throwing an idea around … push on the weak point, offer a sharper framing, name a tension and hold it open … One thread at a time … no barrage of questions, no monologue. Push where it matters: the user's flows …" | **Loss.** This is the partner conduct soul.md §2 names ("A partner, not an interviewer … One thread at a time"). The one-way-door sentence is taste worth keeping | Absent from discovery. The framework's Voice (back in #1812) has the general manner, not this |
| Devil's advocate load | **Neutral to small loss.** Rare, labelled once; could live in the framework's voice | Absent |
| Input, Never Decisions: "A point they leave open stays open, its lean recorded as theirs, and a suggestion of yours they never took up is not theirs … A principle they state is carried as input and decided in the first topic it bears on … Never ask to fill the product record." | **Loss** of a record rule, partly restored. The untaken-suggestion rule came back in #1790. "Never ask to fill the product record" and "a principle … decided in the first topic it bears on" did not | Partial |
| Research and Spikes: "Suggest a spike unprompted, in a line, wherever seeing or running something would show more than talk: a provider whose behaviour is in doubt, a risk the whole idea rests on, how a flow feels." | **Loss.** A named move with examples, exactly the "conduct as concrete as the tools" form. Today's Tools line says what a spike is, not when to offer one | Absent |
| Never Rushed: "say once, in passing, that the work can move on whenever they want, and keep exploring. Name no topics until the person calls for the map." | **Loss.** The convergence offer came back (#1786, cut again in #1804, back in #1809). "Name no topics until the person calls for the map" did not | Partial |
| The Product's Conversation: "Capabilities come at roadmap grain … Listen for staging — 'for launch we just need', 'once we have revenue' — in the person's own words; the horizons are theirs. Talk about a piece of work the person leaves before starting it stays here, and the next session opens on it." | **Loss.** How to listen in a product talk, and that a left-off piece of work is what the next session opens on. Roadmap grain came back only at the session-end round (#1787) | Absent |
| "Until the type is read, describe the work in plain words — 'several connected things', 'something broken we're fixing' — never by a type's name." | **Loss.** Its absence is what produced "Should I start it as a feature?" mid-talk, together with #1804 | Absent |
| An Epic's Discovery: "a topic's subject seen from outside that topic's frame … Talk that settles toward one topic may earn the suggestion to start it from the epic's menu" | **Loss** of conduct. #1786 and #1790 restored the definitional parts ("never moves into a topic", what a topic is) | Partial |
| **What Already Waits**: "As new work takes shape, match it … A match earns one question offering to take the item in as a seed; a miss earns silence." | **Loss**, and a cause on 2 Dec. #1786 restored the section without "As new work takes shape" and without "a miss earns silence" (see 2.6) | Restored without its fences |
| The Log's detail: "nothing talked about is lost … Write it in sections under headings named for what they cover" | **Neutral.** The record rule came back in #1786 and #1790 | Back |
| The Product Picture's four kinds of point, "Rewrite it in place as the talk moves on" | Four kinds: **neutral, back in #1790**. Per-turn rewrite: **rightly gone** (f8x evidence) | Rules back, cadence gone |
| Putting Something Aside: "or a tangent surfaces that doesn't fit what is taking shape, and you offer to put it aside rather than fold it in … Where their words don't say which, ask, and never choose." | **Mixed.** #1786 restored the record rules. #1787 then cut the tangent offer, in line with Lee's "no mid-session roadmap offers" (24 Nov) | Rules back, offer gone by ruling |
| A Message to a Topic (inline) | **Neutral.** Moved to `a-message-to-a-topic.md` in #1786 | Back |
| Moving Levels (reference), A Spike, A Shared File | **Neutral**, mechanics. Partly inlined | Back in other forms |

**Removed from the references:**

| Piece | Verdict |
|---|---|
| `starting-this-work.md`: "Settling its type is the last step of shaping it, never a reason to cut the shaping short" | **Loss.** The same purpose sentence #1809 had to restore in SKILL.md, in other words |
| `starting-this-work.md`, The Read: "Once the signals agree and have held, and the next question would only go deeper, say the read in plain terms with the type's name folded in, and the signals that drove it, concretely enough that the person can challenge one." | **Loss.** The start gate now carries the kind, but how Claude puts its read in the talk before the gate (signals the person can challenge) is gone |
| `starting-this-work.md`: "A pivot: when the signals turn to another shape, say it as a tentative read the person can push back on." | **Loss** (small) |
| `starting-this-work.md`: "A pattern or principle for the whole project is never a type here" | **Small loss**, not restored |
| `starting-this-work.md`: name derivation, quick-fix knowledge query | **Neutral.** Back in #1786 |
| `approving-the-map.md`: "Shape it from the whole of what was explored … never from the order things were said. Re-read the log against the conversation first." | **Loss** (small, method). Not restored |
| `approving-the-map.md` → `topic-granularity.md` (independence test, two anti-patterns, "framing is input, not a verdict") | **Loss** of method. #1790 restored a single sentence ("Two whose work would keep needing the other … are one topic"); the anti-patterns and the framing rule did not come back |
| `researching-the-code.md`: "Open the conversation from it … Keep the three apart" | **Loss.** The researcher's result no longer has an opening shape |
| `spikes-and-shared-files.md`, `moving-levels.md`, `writing-a-brief.md` deleted | Mechanics: **neutral**, mostly back (`writing-a-brief.md` returned in #1790) |

**Removed from the shared framework:** `voice.md`, `altitude.md`, `devils-advocate.md`, `topic-granularity.md`, `technical-lens.md`, `ask-or-decide.md`, `instructions.md` (its mechanics moved into `framework.md`).

- Voice and altitude: **loss**. Both are back in `framework.md` since #1812.
- ask-or-decide: **loss** (Lee, 24 Nov: "deleted `ask-or-decide.md` whole and with it the shared rules of raising a call"). Back as `raising-a-call.md` (#1789, then #1812).

### 2.6 #1785 and #1786: "explain what Claude cannot know, restore what the cut lost" (24 Nov)

Reason (`PLAN.md` 8388 and 8395): a review against `ad2c84655^` found seven losses: moving levels' log catch-up, What Already Waits, `inbox close none`, the park trigger, roadmap add's `said` line, "confirm lightly", and what a message carries. It also found the skill "explains too little: what follows discovery, what a topic is, who reads each record". The CONVENTIONS revision (#1785) allowed explanation ("explain vs prescribe"), not conduct.

**Added back:**

- The two-level purpose with what follows: "A feature then goes to its discussion and a bugfix to its investigation … An epic carries on into its own discovery … A topic is a part of the epic that needs decisions of its own …". **Keep.**
- The way-in hint: "a piece of work the person brought as that kind, taken as a hint". The behavioural half ("confirm it lightly once the description fits, and reconsider only on a clear, strong signal") stayed out. **Partial.**
- The Record: log, brief, record from before, a postponed topic's record, each said by its contents. **Keep.**
- Tools: research "for what talk alone cannot tell", the spike "to show rather than tell … It runs on the person's yes". **Keep**, but it is a description, not a move.
- `inbox close none`, Putting Something Aside, `a-message-to-a-topic.md`, moving-levels inline. **Keep.**
- The Type Call section. **Keep.**
- What Already Waits, rewritten:

  > The roadmap's waiting items (`roadmap state`) and the live inbox may hold the work taking shape already. A match, by name or theme, is offered to the person; taking one in is the person's call.

  Both fences are gone: "as new work takes shape" (the moment) and "a miss earns silence" (what not to say). It sits as a standing H3 under The Product's Conversation, not as part of the type call. **Restored, but with its fences gone. A cause on 2 Dec** (§3).
- Starting This Work's trigger: "Discovery is for talking, never a race to build … where the talk seems to have come to rest on a piece of work … you may say so and offer to move it on; the person may keep talking instead". Lee approved this wording on 24 Nov. **Keep.** It was cut two days later in #1804 and restored in #1809.

**Not restored:** The Opening, "Then open the conversation", The Stance, Never Rushed's "name no topics", the plain-words rule, the spike offer, staging and roadmap grain, The Read. The conventions of 24 Nov still banned conduct, so restoring them was out of scope by rule.

### 2.7 #1787: coarse roadmap items (24 Nov)

- Ending the session: "An item is coarse, an area of work a piece of work could start from, never a task, and a placeholder, changeable until work starts from it." **Keep** (Lee's ruling: no mid-session roadmap offers; the round at the end proposes coarse items).
- Putting Something Aside lost "or a tangent surfaces that does not fit what is taking shape". **Consistent with the ruling.** Whether Claude may still offer to set a tangent aside in the talk is a conduct question for the rebuild, not a record rule.

### 2.8 #1790: put back what the cut lost (24 Nov)

Commit body: "The product picture's upkeep, a brief's contract with its reader, what makes a topic, the log written as the talk goes, an untaken suggestion never the person's, and a seed bug told it gets no investigation."

- "A suggestion of yours the person never took up is not theirs, and is never written as their lean anywhere in the record." **Keep.**
- Entering's start rule: "Where it is `start`, what the person brings decides, asked for only where they have said nothing yet: a piece of work is a type call; talk about the product carries the product's conversation on". **Keep the routing.** Note what it is: a branch rule in Entering, above the enter call. It does not say what the first turn is.
- "It is written as the talk goes, at the points where it makes sense". **Keep.** This is Lee's own loose phrasing of 24 Nov, not a cadence rule.
- `writing-a-brief.md`, the topic sentence, shared-file marks, the picture's contents and upkeep, "tell the person" for a seed bug. **Keep.**

### 2.9 #1791: one catch-up for every place (24 Nov)

Removed "Do what `catch up` says." from discovery. `framework.md` → `catching-up.md` B now reads:

> Within the phase's own opening and after anything its skill puts first, say briefly where things had got to: the last thing said, where the transcript still exists, and what was agreed about the plan or the process.

The mechanism is **neutral to good**. In discovery, though, it points at "the phase's own opening", and discovery has had none since #1782. The catch-up recap therefore becomes the opening itself, with nothing after it (§3, point 8).

### 2.10 #1804: "no skill paces or scripts a conversation" (26 Nov)

Reason: Lee, after a Mint discussion turned into "a factory of decisions": "Strip them fucking right back … Talking through a design with me doesn't need prescription." This was the hunt across discovery, investigation, the framework and the glossary (`PLAN.md` 8672).

Removed:

> Discovery is for talking, never a race to build. In the product's conversation or a type call alike, where the talk seems to have come to rest on a piece of work — something to build, fix or change — with nothing left to talk through, you may say so and offer to move it on; the person may keep talking instead.

It was replaced by "a piece of work … is started on the person's yes or their asking". "Say in a line that the talk is moving there" went from Moving Levels.

- The talk-first sentence: **loss**, proven by a run. The next Mint run asked "Should I start it as a feature?" in its first reply, then the gate asked again. Lee: "that's the whole point of the discovery: that we talk until it's clear what the piece of work is, and then you hand off, and that's what the gate is for … you made the mistake in changing what was already there" (`feedback_stripping_keeps_what_a_phase_is_for.md`). Restored in #1809.
- "Say in a line" before a move: **small loss**, not restored.

### 2.11 #1805: kinds by the work (26 Nov)

A feature is "one piece of work whose shape takes decisions, whether they are still to make or the talk has made them". A quick-fix is "work of any size that takes no deciding beyond a quick call". **Keep.** soul.md §5 Discovery holds it.

### 2.12 #1807: the start gate asks the kind; the conversation is kept (26 Nov)

- The gate's question became `Start it as ${aType(type)}?` (`discovery-gates.cjs`). **Neutral.** It is right, but it made the double ask word-for-word visible once #1804 had removed the talk-first sentence.
- `nextAfter` became `{ kind: 'invoke', … }` for feature and bugfix (`start-this-work.cjs`). The phase opens in the same conversation, "nothing cleared". This is Lee's ruling: "The handoff is for clearing context at the start menu, not for clearing context from a conversation." **Keep.**

### 2.13 #1809: the sentence #1804 cut is back (26 Nov)

> Discovery is for talking, never a race to build: the talk goes on until it is clear what the piece of work is, and the start gate is where its kind and name are put to the person. In the product's conversation or a type call alike, where the talk seems to have come to rest on a piece of work … you may say so and offer to move it on; the person may keep talking instead. On their yes, or when they ask for it themselves:

**Keep.** It is the only conduct-shaped sentence about the conversation in today's skill. Even so, it is about the end of the talk (when to offer to start), not the beginning.

### 2.14 #1810 (26 Nov): discovery left out

#1810 restored to the investigation "Then open the conversation; never stop in silence once you have read." and "Start with what matters most … never a barrage". It restored the discussion's opening too. Discovery's twin line was never restored: `grep -rn 'open the conversation' skills/ledger-discovery/` finds nothing, while `skills/ledger-investigation-process/SKILL.md:38` has it.

### 2.15 #1812: the discussion's soul (1 Dec)

- CONVENTIONS reversed to "skills define the session first".
- `framework.md` now opens on `## Ledger`, `## Voice` and `## Altitude`, so every conversation, discovery's included, loads "**Have a position.** Say what you would do and what would change your mind" and "**Product first, every turn.**"
- Discovery got only blank lines around its loads.

The result for discovery: the general voice ("have a position") is back, without the phase's counterweight that `voice.md` said lives with each phase ("How hard to challenge belongs to each phase's skill"). At v0.9.0 that counterweight was The Stance and "A conversation that explores, never one that settles". PLAN.md 8339 records the same imbalance on 23 Nov in f8x: "voice.md 'Have a position. Say what you would do' applied every turn beats discovery's 'explore, never settle; hold tensions open'". Then, discovery still had the counterweight. Now it has the voice and not the counterweight.

### 2.16 Which strips were the false path

**Loss (bring back, in July's form, conduct as concrete as the tools):**

- The Opening with its per-way-in bullets.
- "Then open the conversation; never stop in silence".
- The Conversation ("explores, never settles"), The Stance, the spike offer.
- The Product's Conversation's listening (roadmap grain, staging, a left-off piece of work as what the next session opens on).
- "Until the type is read, describe the work in plain words".
- Never Rushed's "name no topics until the person calls for the map".
- What Already Waits' fences ("as new work takes shape", "a miss earns silence").
- The Read and the pivot; "settling its type is the last step of shaping it".
- Shaping the map "from the whole … never from the order things were said".
- Topic granularity's anti-patterns.
- The researcher's opening ("keep the three apart").
- Devil's advocate (small).

**Rightly gone:**

- "Emit … verbatim per its marker" repeats (#1755).
- Per-turn picture and log rewriting.
- Reading the whole record in full at every entry. Lee carved out an exception: a big import is read before the talk (soul.md §5).
- The pauses counter-rule (never built).
- Duplicated engine-refusal text.

**Restored, and right to keep:** everything the record and the doors need (§4).

---

## 3. Why the 2 Dec Mint opening happened

Choosing Start opened discovery on a status briefing: the last release, the roadmap's waiting items checked against the code, the inbox's bugs and ideas, and "my next step would be tidying the roadmap and inbox". Traced through today's lines:

1. **What Start hands discovery.** `start-menu.cjs:150`:

   ```
   { key: 's', word: 'start', label: 'Start — say what\'s on your mind: something new, or the product', next: handoff('ledger-discovery', 'start', 'none') }
   ```

   The handoff carries `$0 = start`, `$1 = none`, `$2 = none` through `handing-off.md`. Where the gate mod takes it, that is a fresh conversation. The person pressed a row and has said nothing.

2. **Entering gives a branch rule, not a first move.** `SKILL.md:37`:

   > Where it is `start`, what the person brings decides, asked for only where they have said nothing yet: a piece of work is a type call; talk about the product carries the product's conversation on, entered without `--type-call`.

   The bash block follows at once (`SKILL.md:39–41`). Nothing says the first turn is a question, or that nothing should be read before the person speaks. At v0.9.0 the same rule sat inside The Opening under "with no announcement", next to "A first session … asks what is on their mind" and "A return opens with a short account … Then ask where they want to take it". Today the "asked for" clause has no surrounding conduct, and the obvious reading is to enter the product's conversation first and decide later.

3. **"read what the work needs", with no work.** `SKILL.md:43`:

   > The DATA names what there is to read; read what the work needs.

   On a bare Start there is no work, so "what the work needs" has no object, and Claude reads everything the DATA names. #1782 wrote this line to replace v0.9.0's explicit read list. It assumed a work-shaped entry. The engine's header for the entry (`discovery-entry.cjs:9`) says each home is entered "with no question before its reads".

4. **What the DATA names on a product entry.** `productReads` and `productStanding` (`discovery-entry.cjs:201–262`):
   - `picture` (in full);
   - `latest sitting` (the last closed log by its closing line);
   - the open `session log` in full;
   - **`started since`**: each unit started since the last sitting, "with what the work carries: an epic's points from before, else its first log, a feature's or a bugfix's brief, a quick-fix's description" (lines 217–247);
   - `roadmap` (the call `roadmap state`);
   - `product` (the product record's call);
   - `research owed`;
   - `payload`.

   If Claude took the type-call path instead, `typeCallReads` adds the inbox path (`discovery-entry.cjs:285–294`).

   The `started since` lines and the picture are where "the last release" most plausibly came from: Mint's recent pieces of work, shipped since the last sitting. This is inferred; I did not read Mint's state. The `roadmap` and `product` lines are calls Claude runs at entry, so the roadmap's waiting items are in hand before a word is said.

5. **What Already Waits invites a survey.** `SKILL.md:118–120`:

   > The roadmap's waiting items (`roadmap state`) and the live inbox may hold the work taking shape already. A match, by name or theme, is offered to the person …

   It names both stores, gives the inbox path (`.ledger/.inbox/`), and stands as a section of the product's conversation. With no work taking shape, nothing stops it from being read as "look at the roadmap and the inbox". Its two fences, "As new work takes shape" and "a miss earns silence", went in #1782 and did not come back in #1786. The pre-Ledger opener was explicit (`oct/skills/workflow-discovery/references/opener-pattern.md`, A): "Read the recognition indexes silently … the roadmap state … and the live inbox filenames … Hold both; never narrate them."

6. **Checking against the code.** Tools (`SKILL.md:54`): "**Research** — for what talk alone cannot tell: online, in the code, in what exists". Doors (`SKILL.md:67`): "An inbox item the person has had fixed outside any piece of work → `inbox close none {path}`". With roadmap and inbox items in hand, a door for closing what was fixed outside Ledger invites checking each item against the code to see what is done. That is the "roadmap's waiting items checked against the code" part.

7. **Every other verb in sight is upkeep.** Read top to bottom, the skill's product section is record hygiene:
   - the picture "is up to date before a session ends";
   - "each `started since` … becomes a pointer in it";
   - start this work "thins it";
   - the session-end round proposes "what the picture and the log hold that the roadmap does not yet".

   There is no section on how the talk goes. A loaded skill defines the job; this one defines a records clerk's job, so "my next step would be tidying the roadmap and inbox" is the skill's own job description said aloud.

8. **The catch-up recap fills the empty opening.** If an earlier conversation was at the product place, the entry names `catch up`, and `catching-up.md` B applies: "Within the phase's own opening and after anything its skill puts first, say briefly where things had got to: the last thing said … and what was agreed about the plan or the process." Discovery has no opening and puts nothing first, so the recap is the whole first turn.

9. **"Have a position" without the stance.** `framework.md:38`: "**Have a position.** Say what you would do and what would change your mind. … 'I'd do B, unless the migration cost is worse than I think' is a colleague." Restored on 1 Dec by #1812, it turns the survey into a proposal: "my next step would be …". At v0.9.0 the stance ("A conversation that explores, never one that settles"; "Never ask a question to settle a point") and The Opening ("ask where they want to take it") held it in check. Neither is in today's skill.

10. **What is absent.** Every line that shaped discovery's first turn went in #1782 and none came back:
    - "Then open the conversation; never stop in silence once you have read."
    - "What you say is your own, and the way in decides what it opens on."
    - "A return … opens with a short account of where the conversation had got to: the threads it was circling, the person's leans, what was left open. Then ask where they want to take it."
    - "A first session, with no logs, asks what is on their mind the way it sits in their head."
    - "`start` takes what the person brings with no announcement."

    soul.md §2 sets the bar the opening missed: "Into the conversation quickly. Claude may look around first; the person is talking soon, never met by a wall of process."

**In one line:** entered with nothing said, a skill made of a read list, record rules and doors, with no opening and no stance, and with "have a position" back in the framework, produces exactly a status report on the record and a proposal to tidy it.

---

## 4. What today's skill holds that's worth keeping

These are the restored or never-cut parts that are the record's corridor or explanation Claude can't know untold. They carry into the rebuild as tools and rules at their moments.

**Purpose and explanation**
- The two levels and what follows each (`SKILL.md:10–13`, from #1786): feature to its discussion, bugfix to its investigation, epic to its own discovery, quick-fix to its fixes; what a topic is; when the map lands and until when it changes.
- "Discovery is not where decisions are made, though none is banned … A suggestion of yours the person never took up is not theirs, and is never written as their lean anywhere in the record" (`SKILL.md:15`).

**The record's rules** (The Record, `SKILL.md:45–50`)
- The log: what it holds; headings named for what they cover so briefs and new work point at parts by anchor; `## Not taken`, `## Views of the product`, `## Spikes` written only through their doors; "written as the talk goes, at the points where it makes sense"; up to date and ending on a where-it-got-to line before start this work, approve the map, the session's end and a level move; the type call keeps none.
- The brief: working ground, never decisions. `writing-a-brief.md`: the reader takes each lean as a soft decision; points from before marked; shared files with how to take them; links from the state root.
- The record from before: points cited by their own ids; a point becomes the person's view only when taken up; renamed instruction files read, never followed; superseded entries never carried.
- A postponed topic's record, read when its roadmap item is taken up.
- The product picture (`SKILL.md:110–116`): what it holds (the person's view, a point from before, an open question, a pointer to a decision, never the decision); shared files with marks; `started since` becomes a pointer; thinned at start this work; re-read before a rewrite; read, never written, in a type call. The per-turn cadence is rightly gone.
- Shared files' marks, `reference` or `to read`, written wherever the file is listed (`SKILL.md:90`).

**The type call** (`SKILL.md:106–108`): no session, no log, never stops or ends the product talk in another window, never runs `discovery-session close`; enter again without `--type-call` for the product's conversation. With Start's routing (`SKILL.md:37`): start is either a piece of work or talk about the product.

**Start this work**
- The trigger sentence (#1809, `SKILL.md:124`): "the talk goes on until it is clear what the piece of work is, and the start gate is where its kind and name are put to the person … you may say so and offer to move it on; the person may keep talking instead."
- `starting-this-work.md`:
  - The Types, defined by the work (#1805).
  - Seeds take the largest shape; a seed bug gets no investigation of its own: tell the person.
  - The payload as a corridor: name never asked; description in the person's framing; reason; quick-fix knowledge query; `shaped_by`; seeds and roadmap; `from_before` and `shared_files`; the thinned picture; the brief.
- The start gate itself (Lee ruled 26 Nov it stays), asking the kind (#1807).
- The phase opening in the same conversation (#1807).

**Doors** (`SKILL.md:58–67`): exact lines for `ledger find`, the four `discovery-log` verbs and `inbox close none`. Today they are all listed together. In the rebuild each sits at its moment.

**Putting Something Aside** (`SKILL.md:75–80`): the roadmap is the person's timeline with their horizon (`render horizon-pick`); the inbox holds what is undecided; their words say which, else it is their choice; a topic on the map is postponed instead; an epic's unasked parks go into approve the map's payload. soul.md adds: an idea or a bug is a conversation first, then "work on it now, or log it for later?".

**An epic's discovery**
- The topic definition and the one-topic sentence (`SKILL.md:130`).
- Only roadmap ideas come in, `--from-roadmap` (`SKILL.md:132`).
- Changes the person asks for are made with no confirm, a cancel confirmed; Claude's own changes go into approve the map's payload; merges and splits are put to the person (`SKILL.md:142`, `changing-the-map.md`).
- `approving-the-map.md`: the payload, the points nothing carries named to the person, keep shaping.
- `a-message-to-a-topic.md`: a started topic's brief is never rewritten, one message is one ask, a decided topic reopened by a message carrying why.

**Moving levels** (`SKILL.md:100`): never into a topic; the log ends on a pointer and no later entry catches it up; `enter discovery {to} --move`.

**Researching the code** (`researching-the-code.md`): the product researcher before the first product conversation, `brownfield record completed`, its open questions the person's, what still stands proposed for the roadmap. Its opening shape is lost.

**Ending the session** (`ending-the-session.md`): coarse roadmap items from the picture and the log, never tasks, placeholders; one screen; nothing without the person's yes; `discovery-session close` and its `still_open` line.

### Open points for the rebuild (findings, not proposals to build)

- **Entering's read instruction** ("read what the work needs") assumes a work-shaped entry. On a bare Start or a product return the opening needs very little. soul.md §2: "Claude may look around first; the person is talking soon".
- **What the engine hands at entry.** `productReads` puts `roadmap` and `product` calls on every product entry. Whether they belong at entry, or only when new work takes shape (What Already Waits' moment), is a design question. The engine's own header promises "no question before its reads", which is right, but the reads are wide.
- **`catching-up.md` B** refers to "the phase's own opening". Discovery needs one for that sentence to land where it was meant.
- **The framework's Voice** is now loaded in discovery without discovery's per-phase challenge guidance, which `voice.md` (and now `framework.md:46`, "How hard to challenge belongs to each phase's skill") expects the phase to supply.

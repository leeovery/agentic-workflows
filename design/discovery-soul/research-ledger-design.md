# Discovery in Ledger: what was planned

A read of every plan made for discovery during Ledger's design, gathered on 2 Dec 2026 so that the rebuild starts from them and Lee never has to restate them. Read-only: nothing in the repo was changed.

**How to read the citations.**
- `R10`, `R17` and the like are rulings in `design/workflows-reshaped.md`. The Discovery section is lines 575–1051, the tracking layer 1768–1975.
- `§8.x.y` and `§18.x.y` are lines of `design/workflows-reshaped-spec.md`. §8 Discovery runs from line 1862 to 2731, and §18.6–18.11 (inbox, triage, roadmap, where what's said goes) from 7593 to 7982.
- `soul §5` is `design/soul.md`.
- `areas 6.3.1` and the like are lines of `git show origin/design/areas:design/areas.md`, copied to `areas.md` beside this file. `areas-plan` is its build plan, copied there too.
- `PR` is `design/product-roadmap.md` (Aug 2026, before Ledger). `MI` is `design/mailbox-and-inbox.md`.
- A quote marked **[T date time]** is Lee's own message in the main transcript `c6b74014…jsonl`. **[board date]** is his answer on the sitrep board, as relayed into the transcript. **[WLA]** is `~/.claude/projects/-Users-leeovery-Code-agentic-workflows/workflows-reshaped-measure/build/discussion-soul/what-lee-asked.md`, which quotes transcripts this pass did not reopen. **[PLAN line]** is the scratch `PLAN.md`.
- "Lee's ruling" means he said yes to it. "Claude's" means Claude proposed it and he did not object.

---

## 0. The short version

Discovery has two levels, and the bigger one is the product's conversation.
- **The product's conversation** is one conversation per project that never finishes. Lee talks the product through in it for days, weeks or months, spiking designs and code and researching as he goes. Everything is logged from the first exchange, before any work unit exists. Its outputs are:
  - a running **picture** of where the product stands;
  - three kept lists: **views of the product**, **directions not taken** and **spikes**;
  - coarse **roadmap items**, proposed at a session's end.
- **Nothing in it is a formal decision.** What Lee says is input, and his "soft decisions" (leans) are carried forward to the discussion that formalises them.
- **Small work never waits on the product talk.** A bug, a fix or a feature brought in words goes to a quick **type call**, which keeps no log of its own.
- **Starting work.** When the talk comes to rest on a piece of work, Claude may softly offer to move on. The **start this work** gate puts the work's kind and name to Lee, and his yes creates the unit.
- **An epic** then has its own discovery, which shapes a **map of topics** with a **brief** for each. That level is what the areas design retires: no epic discovery, no map, no briefs. In their place the work gets one **starting page**, and discussion runs a main thread straight away.
- **Which source wins.** Soul.md, dated 30 Nov, and the latest conversation supersede the October design and the areas design where they conflict.

Lee, 2 Dec: "the Discovery session now can go on for weeks or months. Everything is recorded before the work unit is created. That's all essentially at the product level… I think the Ledger design was really where I wanted it to go." **[T 2 Dec 13:48]**

---

## 1. Ledger's intended discovery, end to end

### 1.1 What discovery is for

- **The shaping conversation is the strongest part of the workflows.** "The person talks the product through, for as long as the product lives, and the conversation becomes the record the topics come out of." (R10; §8.1.1)
- **Discovery is where the product is talked through, explored and shaped before any work is committed to.** It is as important as any phase, and settling the work's type is only its last step. (§8.1.7, ruled 22 Oct.) Lee: "it's a very important phase, arguably one of the most important" (R10, 22 Oct).
- **It goes as deep as Lee takes it, and it is never rushed.** Ideas get thrown around; designs and code are spiked; frameworks and moving parts are explored. "It could go on for hours, days, or weeks before you're ready to actually proceed into a topic-based exploration." (R10, §8.3.1, §8.3.6)
- **It records from its first exchange.** Nothing talked about is lost when the work comes. (§8.3.8, §8.14.1)
- **It is not where decisions are formalised.** "Nothing in discovery is a decision" (§8.3.4, 19 Oct). This later softened, without being reversed, to "not where decisions are made, though none is banned" (23 Nov; `docs/discovery.md:3`). Claude follows Lee into detail but never asks a question to settle a point (§8.3.1).
- **The field is the widest in Ledger.** "Product discovery is widest: just talk, not where decisions are made, though they aren't banned." (memory `project_ledger_stays_out_of_the_way`, 23 Nov.) Soul §3 corrects how this is read: the field is "small" in the sense that Claude "explores with the person and never goes off alone" (soul §2, §3).
- **The trust matrix stays out.** Discovery raises nothing: "discovery is a lot looser in terms of tool set. It doesn't really use the trust matrix… I don't think it uses it at all." **[T 29 Nov 14:55]** It also loads no `raising-a-call.md` (§2.10.6, per PLAN line 8469).

### 1.2 The product's conversation

**One home, one thread, never finished.** (R10, 26 Oct; §8.2.7, §8.2.8)
- There is one product conversation per project, at project level in `.ledger/.product/`.
- Anything not yet committed to as work belongs to it. A new project's first sessions are simply the product's conversation with an empty roadmap.
- Two subjects are two parts of it, in session order, "never two threads side by side".
- Lee, rejecting a first proposal that nested the product talk inside its first epic: "I should always be able to have product discovery… even if there are epics going on and features and bug fixes… to add or enrich or expand the roadmap for what the product's doing, how we're moving it forward, what we're discovering with market testing." **[T 26 Oct 11:37]**

**Ways in.** (§8.2.9, §8.2.14–8.2.17; §18.2.13–18.2.16)
- **`s/start`** is the default. Product talk brought there carries the product's conversation on "with no announcement", and a piece of work goes to the type call.
- **`p/product`** on the start menu is always there, with a session count and last date. The roadmap has its own `p` too.
- **Plain conversation.** Talk that turns to the product itself, at length, in any conversation in a Ledger project, is carried into the product's conversation by the start skill, with no menu and no banner. A remark in passing is kept by the keep skill instead. (Lee's board ruling, 19 Nov: "talk about the product enters the product conversation by itself".)
- **Start comes first.** 's/start' is the first lettered row and 'p/product' the second (Lee, 23 Nov ~17:00, PLAN line 8344). The row reads "Start — say what's on your mind: something new, or the product".

**Sessions and the log.** (§8.1.4, §8.14.2–8.14.12)
- **Where it lives.** Each sitting is logged at `.ledger/.product/sessions/session-NNN.md`.
- **What it holds.** Claude keeps the log as the talk goes, recording everything relevant: what was explored at any depth, Lee's leans, false paths, open questions, research with its sources, and a link to every spike and shared file.
- **How it is written is Claude's.** Lee: "Claude is pretty good now at documenting stuff, so we don't need to over-prescribe how, as long as everything gets done. But just record everything that's relevant so that we can come back and build from it. Decisions, false paths, all the same stuff." **[T 22 Oct 15:43]**
- **Its shape.** The log is written under headings named for what they cover, so that a roadmap item, a brief or new work can point at a section.
- **When it is checked.** It is re-read against the conversation before each step that moves things on: the roadmap round, start this work, approve the map, a move to another level. It is checked again at a session's end. It ends on a line saying where the talk got to.
- **Who wrote it.** Every log names the conversations that wrote it, with their session id and transcript path. After a compaction, or on a return after a session that ended without its check, Claude catches the log up from the transcript (agreed 26 Oct). Lee's question that led there: "Have we built discovery to handle compaction well?… Do we reference the transcripts at all?" **[T 26 Oct 11:00]**. Catch-up later spread to every phase (board 24 Nov 12:22, #1791).
- **A return** reads the two most recent sessions that hold talk in full, plus the roadmap and the picture, and opens with where the conversation had got to (§8.2.10).
- **Several windows.** They can talk in it at once. A keep from another window lands under that window's header. The last one out ends the session (§8.14.11). The per-conversation product log was proposed and withdrawn on 19 Nov: "one product conversation, logs per sitting" (memory).
- **When a session ends.** Lee ends it. Start this work also ends it, but only for work that leaves the conversation (a feature, a bugfix, an epic) and only when no other live window is in it. A quick-fix's yes never ends it (19 Nov, the loosening).
- **Lee's words on it being real:** "When we get into discovery, that moment, something is real. We're creating a log, we're talking about something, so there should be something real." **[T 26 Oct 11:24]**

**The product picture.** It was added on 22 Nov for bringing f8x in, PR #1771. (`docs/discovery.md:24`; skill "The Product Picture")
- **What it is.** `.ledger/.product/picture.md` is where the product stands now. The log is the journey there.
- **What it holds.** It holds what no started work holds yet:
  - Lee's views, linked to the log;
  - points from before, with their ids and files (it is the only place the product's are kept);
  - open questions, with the leans on them;
  - shared files, each with its mark;
  - pointers to product-record entries, never decisions restated.
- **How it is kept.** It is rewritten in place, re-read first, and brought up to date before a session ends, before start this work and before a move to an epic. Claude starts it "once there is something to hold".
- **How it thins.** At start this work's yes, the started work's detail moves out to the work and a pointer is left behind.
- **Lee's ask that led to it:** "How would this idea of building up a current view work? Would that sit only at the product level…?" **[T 22 Nov 10:22]**, then Go on "a current picture of the product" **[board 22 Nov 10:25]**. On 24 Nov he floated it again for the roadmap question: "Rather than logging it into the roadmap, we build up a bit of a picture until the session ends." **[board 24 Nov 09:31]**
- **It is the conduit areas builds on.** Areas makes the picture's detail the work's starting page (§3 below).

**Views of the product, directions not taken, spikes.** (§8.14.12, §8.9.15; Lee's ruling 19 Nov)
- These are three engine-kept lists in the product's session logs: `## Views of the product`, `## Not taken`, `## Spikes`. An epic's discovery logs keep the same three.
- Each line is written by its door (`discovery-log view|not-taken|spike`), from the product's conversation or from any other conversation in the project. A write where no product session is open opens one.
- Every topic's opening reads them beside the product record, as input. A view is the position Claude opens with in the first topic it bears on.

**Spikes and research.** (§8.11, §8.3.7)
- Discovery may spike as far as it needs, "full code examples included" (22 Oct). Files go in `.product/spikes/{NNN}-{slug}/`, with builds in the cache, and what a spike showed goes on the spikes list.
- **Claude suggests a spike unprompted**, as a line and never a gate, and Lee's yes runs it. Lee: "I shouldn't necessarily have to ask for it. As and when it's appropriate, Claude should suggest doing that." **[T 26 Oct 11:00]**
- Lee on spiking before any epic exists: "I'd probably want to spike out some of the fintech stuff before we even get into the epic world… I want to make sure… that the code goes in the right place, that it's deterministic, so it always goes into the same place." **[T 26 Oct 11:00]**
- Research (online, reading, surveying) is input, logged with its sources.

**Shared files and the record from before.** (22 Nov, #1771; skill "The Record", "A Shared File")
- A shared file lands whole as an asset, and a folder lands whole. A `CLAUDE.md` inside a shared folder is renamed so that it never loads as instructions.
- Each file is marked *reference* (searched when a point needs it, never read whole unless asked) or *to read* (read when the talk reaches it).
- **A record from before** is Lee's work from before Ledger. Its points are where he had got to, cited by the record's own ids, and become his view only once he takes them up here.
- **It is context, not an agenda.** The 23 Nov f8x run took the next open question the record named and drove through it point by point. The fix (Go, **[board 23 Nov 16:46]**): after it lands, say what came across and ask where to take it; a position only where it moves the talk.
- **Big imports are understood before the talk.** Lee: "if there are big imports and stuff, that has to be understood first. That's an exception to the rule, though." (soul §5)

**The product record.** (§8.9; R10)
- It is the product-wide ledger entries: what the product is, who it is for, what it values, the standing rules. It is rendered to `.ledger/.knowledge/product.md`.
- **Discovery feeds it and decides nothing.** A principle said in the product's conversation is Lee's stated view, carried as input, and decided in the first topic it bears on (Lee, 19 Oct). The record is never a phase, and Claude never asks to fill it.

### 1.3 Code research on a first read (brownfield)

(§8.12; R17 "brownfield assessment folds into the product's conversation", Lee 22 Oct)

- **Whether a product gets Ledger is Lee's call, made by installing it.** "I don't think it's the workflow's responsibility to decide if the workflows are required. It'll be me." (12 Oct)
- **A v1 built fast happens outside Ledger.** A later install comes in through the product's conversation: "an existing codebase is that conversation started from code".
- **The offer is made once per project, at setup.** "Have the existing code read first?" A decline, or a project that grew up on Ledger, is remembered.
- **What a yes does.**
  - The **product researcher** agent reads the code once.
  - What it observes lands as **findings on the ledger**, at place `product`, phase `discovery`, no topic, indexed so any later work can find them (§8.12.12, Lee 19 Nov).
  - Its **open questions open the conversation**, and what still stands at the session's end is proposed as roadmap items (§8.12.14).
- **While the research is owed,** the next entry to the product's conversation runs it, and the `p` row says the research is owed (§8.12.13).
- **The old baseline skill goes.** Its agendas, interview procedure and status fields go with it, because "discovery's conversation is a field".
- **Code findings are the exception to "nothing from discovery on the ledger".** Lee's board ruling, 26 Nov 14:26: "what the code shows stays a finding on the ledger; the rule keeps your leans, questions and decisions off it" (areas 2.3.5). This covers Claude's own code reads during discovery too (skill door `ledger find {home}.discovery`).

### 1.4 What already waits, and putting things aside

**The roadmap.** (R17, §18.8; PR for its roots)
- **What it is.** The level above the units, holding everything decided on but not started: ideas, bugs and quick-fixes alike. MI R5 reversed PR's "bugs bypass the roadmap" on 9 Oct. Lee: "brand new project, you talk it through, huge discovery, and then that feeds the roadmap… Once a product is running effectively, then you're putting things into the inbox… Those items then get triaged." **[T 9 Oct 14:04, f8a01984]**
- **Horizons.** Items sit on horizons named in Lee's own staging words (launch, v1, someday). Order is meaning, and the first is next. A horizon he calls Backlog is the backlog. **The horizon is always his**: named, or asked, even when only one exists. Claude never names one (16 Oct).
- **It stays coarse.** An item is an area a piece of work could start from, never a task, and a placeholder that can change until work starts. PR decision 4 gives the test: "whatever chunk you'd move around a roadmap as one thing".
- **How items land.**
  1. **At a session's end**, when Lee calls for it, the capabilities named in the picture and the log and not yet on the roadmap are proposed on one screen, each on a horizon he names. They land on his yes. With nothing to propose there is no screen (§18.8.18; tightened by #1787 on 24 Nov).
  2. **"Roadmap it", from anywhere,** lands at once with a one-line report, without opening the roadmap (§18.8.1). Lee: "I told you to roadmap it … without invoking the whole ceremony" (Folio, 21 Sep).
  3. **From triage.**
  4. **A postponed topic.**
- **No offers mid-session.** Lee first said yes, hesitantly: "anything that's put on the roadmap during early discovery could easily change… the risk here… is that the map could end up being a dumping ground of massive chunks of work… the roadmap is meant to be quite coarse." **[board 24 Nov 09:31]** He then approved the opposite: "no roadmap offers mid-session; settled things gather in the picture, and the session-end round proposes coarse items → Go" **[board 24 Nov 09:33]**. Soul §5 holds the latter.
- **Pointers and seeds.**
  - Each item keeps pointers to the log sections that shaped it, and its note travels with it.
  - Work started from items reads each item's note and the sections its pointers name, and only those (§18.8.15).
  - Started items leave the roadmap as the work's seeds; cancelling puts them back (Lee, 21 Oct).
  - An idea can join an epic in progress as a new topic through that epic's discovery (§18.8.4).

**The inbox.** (R17, §18.6–18.7)
- **A backlog of undecided ideas, bugs and quick-fixes,** "never a place for current knowledge" (Lee, 19 Nov).
- **Captures.** Each capture commits its own file and works from any project.
- **Triage** shows items by kind with their age. Claude names items that fit together. The choices are `w` work them now as one unit through discovery, `r` roadmap on Lee's horizon, `a` archive, and `c` change the set.
- **Finished work closes the items it resolved,** listed in the finish report.
- **Nothing goes to the inbox by default.** Lee: "What I want is if I come to Claude with an idea or a bug, I want a discussion, and then I don't mind Claude saying, 'Do you want this logged for later, or should we work on it now?'… If I say later, then it gets logged as a piece of work in the inbox, but that shouldn't happen by default. I want a brief conversation and then a decision: do we work on it now or do we log it for later?" **[T 26 Nov 16:08]**. He had said earlier: "I don't want it automatically logged into the inbox, and this is never what I asked for" **[WLA, 26 Nov 16:06]**. Shipped as #1805 (`ledger-keep`: inbox "on their word"); soul §5 holds it.

**Putting something aside.** (§18.8.14)
- Words that place a thing on the timeline ("that's a v2 thing") send it to the roadmap.
- An undecided thing goes to the inbox.
- Words that only put it aside ("backlog that", "not now") get a question: roadmap or inbox. Claude never chooses. This reverses PR decision 12's "when ambiguous, inbox".

**What already waits: matching new work.** (§8.1.6; PR decision 14)
- As new work takes shape, Claude matches it against waiting roadmap items and the inbox. A match earns one question offering to take the item in as a seed; a miss earns silence.
- A topic the map proposes that matches a waiting roadmap item takes that item in, never a twin beside it.

### 1.5 The type call, start this work, and briefs

**The kinds.** (R10, §8.2.3, §8.4)
- **Today there are four:** feature (one topic), epic (several), bugfix (cause unknown) and quick-fix. The roadmap is a fifth outcome: the product across time, where nothing is created until an item is pulled.
- **Cross-cutting is gone as a type** (R22).
- **Discovery leans one topic.** The work becomes an epic only when the conversation shows parts that each need their own decisions. The feature/epic call is light, because a feature that grows pivots (Lee, 13 Oct).
- **A quick-fix was widened on 8 Nov:** settled work of any size, logic included, needing nothing beyond a quick call. Lee: "a quick fix is now something. Doesn't necessarily have to just be simple and mechanical. It can involve logic changes… But if it requires discussion beyond just the basic level of discussion that's happened in the discovery, then that would be a feature." **[T 8 Nov 14:38]**
- **Kinds are told apart by the work, never by how much talk has happened** (board 26 Nov 16:15, "Change it"; #1805). Lee: "where we have to be careful is not slipping, not merging the definition between quick fix and feature" (26 Nov 14:56, areas 9.1.5). Soul §5: "talking first can never turn a feature into a quick-fix".
- **Two shaping rules** (13 Oct): an inbox item that already pins cause and fix is confirmed in one line, not shaped again; a known cause with a mechanical fix is a quick-fix.

**The type call.** (§8.2.9, §8.2.8; the loosening, 19–22 Nov, #1770)
- **What reaches it.** Work brought at Start, in plain words in any conversation, or from the inbox or roadmap goes to the type call.
- **What it does not do.** It opens no product session, holds nothing and keeps no log. "A fix asked for in one window never stops, reads or ends the product talk going on in another." (`docs/discovery.md:30`)
- **What it reads.** The work's seeds, the roadmap and the inbox for a match, and for a quick-fix, one knowledge query.
- **Where what was said goes.** It lands in the unit's own record at the yes: its description, a feature's or bugfix's brief, and the seeds. Talk left before the yes is kept through the keep skill.
- **Lee's founding ask for entry from words:** "I should just be able to start a conversation with Claude in a project that has the workflows installed, and Claude can just reach for the appropriate structure without me necessarily reaching for it… after a brief conversation, once Claude is sure where we're going, you can invoke the necessary commands." **[T 8 Nov 12:07]**

**Offering to move on.**
- **Lee:** "It's okay for Claude to make a suggestion and say, 'Sounds like we're at a point where we could move into whatever the next phase might be.' It should always be soft. We should be able to continue chatting if I want to… We don't need to make it mechanical… This is a space for talking and discovery. The goal isn't to race in to build… The assistant should notice that we're converging… [and] respect the human's choice." **[T 24 Nov 08:29]**
- **Earlier:** "One of the annoying things from the previous discovery was that Claude kept trying to start work." **[T 24 Nov 08:16]**
- **The skill sentence** (restored by #1809): "Discovery is for talking, never a race to build: the talk goes on until it is clear what the piece of work is, and the start gate is where its kind and name are put to the person… you may say so and offer to move it on; the person may keep talking instead."

**The start this work gate.** (§8.8.1, §8.8.2, §8.8.13, §8.8.18, §8.8.22)
- **An authority gate, never automatic.** Claude never creates work on its own reading. In the evidence, 14 of 16 answers were yes and both others were questions about the type (13 Oct).
- **The screen** shows the description, the kind with its reason, and what the yes does. Its rows are "y/yes — create it" and "Keep shaping". For an epic, a feature or a bugfix, Claude says the read and its signals before the screen. For a quick-fix, the screen is the read.
- **The yes:**
  - creates the unit, with its name derived and never asked;
  - moves the seeds in;
  - links the product log sections that shaped it (`shaped_by`);
  - writes a feature's or bugfix's brief;
  - thins the picture.
- **Then the work carries on in the same conversation, by its kind:** a feature into discussion, a bugfix into investigation, an epic into its own discovery, a quick-fix into its fixes (`docs/discovery.md:37`).
- **Lee kept the gate:**
  - At first he questioned it: "Why am I being asked to approve it's a feature? This could happen in conversation, couldn't it?… Am I over-stripping?", then agreed it stays **[WLA, 26 Nov 16:23–16:24]**.
  - After #1804 cut the move-on sentence and the next Mint run asked "Should I start it as a feature?" in its first reply: "That's the whole point of the discovery: that we talk until it's clear what the piece of work is, and then you hand off, and that's what the gate is for… the handoff into Ledger from the initial conversation isn't necessarily always enough to define its type… I think actually you made the mistake in changing what was already there, and you've made it worse." **[T 26 Nov 19:49]**

**Briefs.** (R10, §8.3.5, §8.7; `docs/discovery.md:47`)
- **What a brief is.** Discovery's handover to a topic's discussion, or a bugfix's investigation.
- **What it carries.** What was said, as input: Lee's leans (soft decisions, the lean beside each), rejected paths, open questions, the detail explored and what a spike showed. Each point links the log section it came from. Points from before are marked by id and file. Shared files that bear on the topic are listed with their marks.
- **Nothing in it is a decision.** It is not the list of questions Lee will be asked.
- **When it is written.** As a topic lands on the map. A feature's or bugfix's at start this work. Once the topic has started, later input reaches it as a message, never as a rewritten brief.
- **Briefs come once, from the whole chain.** PR decision 8 rejected item briefs at the product level as "summary-of-a-summary-of-a-summary".
- **Lee on carrying soft decisions through:** "you just pull through what's in discovery through the brief, I guess, and through reference. And I can just say, 'Okay, Yea, I'm happy with what we already discussed in discovery about this. Let's ratify that. Let's lock it in.'" **[T 26 Oct 08:55]**

### 1.6 Epic discovery and approving the map: today's design

(R10, R17, R41; §8.2.13, §8.6, §8.8.3–8.8.21, §8.10, §8.11.2–8.11.3)

- **A conversation in its own right.** An epic's discovery runs at any depth and for as long as Lee wants while its topics are in discussion: about the epic as a whole, how its topics fit, or a topic's subject from outside that topic's frame. It stays open until the spec, and nothing is decided there. Lee: "There's a small sliver of space between product and epics, topics. I think we need to make that real as well." **[T 26 Oct 11:58]**
- **Which level takes the depth is Lee's.** Lee: "It really depends on the product… how clear I am… how big it is… Is it for a client? Is it a scrappy thing…?" **[T 26 Oct 11:58]**
- **Shaping.** Claude names no topics while the epic is explored and proposes the map when Lee calls for it. Convergence earns one passing nudge, "never a forced harvest" (§8.8.19).
- **Granularity.** A topic is the unit of a future discussion, never of the build. Two parts whose work keeps needing each other are one topic.
- **Order.** Topics go foundations first: research others rest on comes first (R41).
- **Lee on the shape:** "we start a discovery, it's nice and wide. That's on purpose… you just talk nice and wide, casually across the whole thing. And then the shaping process happens, it goes on the roadmap, the topics get created." **[T 14 Oct 15:56]**
- **Approve the map** is one authority gate. It shows the topics in order and the parks with their horizons, and after the sweep before the spec, any candidate with its reason. Its rows are yes, Keep shaping, and strike for a candidate. The old park gate, horizon pick, name gate and first-phase gate fold in or go (Lee, 13 Oct).
- **Changing the map** goes through the epic menu's `d` row until the spec: a new topic, cancel, postpone, pull forward, reactivate, reopen. A change Lee asks for in words is done and reported in one line, with no confirm; only cancel confirms. A change Claude would make goes onto approve the map, or is put to him (merge, split).
- **No routing.** Every topic goes to discussion (13 Oct).
- **An epic-wide spike** happens in epic discovery. Its result lands as a new topic, messages, a direction not taken, or product-record input (agreed 13 Oct, via `d`).
- **Messages.** Something that bears on a started topic reaches it as a message.

How areas changes all of this is §3.

### 1.7 Product level against epic level, and moving between them

- **One skill, with the two levels clearly apart.** Lee: "if it's the same thing, we probably need to separate the product discovery from epic. Not necessarily into different skills if they are combined, but maybe they need to be more demarcated because they are quite different. One is talking about the product where anything goes, and one's talking about an epic where we've set a smaller scope." **[T 24 Nov 08:29]** Then: "I think I agree with option 1. One skill, but let's make it a little clearer perhaps without losing anything there." **[T 24 Nov 08:38]** Soul §5 holds it.
- **They are not the same process.** "there's a difference between initial discovery and then when it forks into epic-level discovery. It's not the same process." **[T 26 Oct 11:37]**
- **Claude moves the conversation to the level it has reached,** product to epic and back, in the same session. It says so in one line, and the log ends on a pointer to where the talk went (§8.2.11). Lee's idea: "if I were to come back to a project and just continue with product discovery, and Claude realises that I'm actually talking about an epic, maybe that could direct the conversation into the appropriate place… in the same way that if I did the opposite, he would redirect it back to the product level." **[T 26 Oct 11:58]**
- **Never into or out of a topic.** "I would never actually want to go into a topic automatically from discovery. That would be something that we pick from the menu." **[T 26 Oct 12:04]** (§8.2.12)
- **An epic past its spec has no discovery left.** Talk about it stays in the product's conversation and becomes roadmap items (§8.2.11).

---

## 2. Lee's rulings on discovery, in date order

Each line gives the date, his words, and what it settled.

**Before Ledger: the product road and the July workflows**
- **15 Aug** (PR design): "im feeling some tention around the product shaping then moving into the epic shaping. the discovery process works well right now after a lot of work to get it into this shape." This led to PR's one-conversation-two-homes model.
- **16 Aug:** he keeps the Claude-app route: "I still might want to have a conversation with Claude outside of the w[orkflows]… [and] seed documents". Imports stay first-class.
- **31 Aug:** "Experiment should never be a route from discovery. It doesn't make any sense." Experiment is never a topic's first phase.
- **19 Sep:** "just start with the S command, so just start talking… Product discovery will happen. Baseline will happen if it's an existing project… Roadmaps will get built, epics get built."

**October: the design (R10, R17)**
- **9 Oct** (f8a01984): "brand new project, you talk it through, huge discovery, and then that feeds the roadmap. But that's just the process of initial discovery. And then you get on with the work." The roadmap holds every kind, and the inbox is triaged onto it.
- **12 Oct:** "I don't think it's the workflow's responsibility to decide if the workflows are required. It'll be me." (R12)
- **12 Oct 15:13:** "what happens early on in discovery and product discussions, you set the direction. And the whole cone of collaboration thing applies here more than ever before, because those early discussions are very collaborative. It's not Claude just making decisions." Discovery stays conversation, and Claude never decides there alone (§8.2.6).
- **13 Oct 11:49:** "I can just start the workflow and use the 'start' option that takes me straight into just talking… Claude will very quickly decide, 'Is this an epic? Is this a feature? Is this a quick fix?' etc, and will route accordingly… If we decide that it's product level as well, the discovery process essentially just continues… To me, that still all feels like discovery." This made discovery one phase at any level (R10).
- **13 Oct 13:36** (board): agreed discovery's gates. Starting work becomes his (start this work), parks fold into the map, no confirms on what he asked for.
- **13 Oct 16:01:** "spiking at discovery is valid. It's something that can happen early to decide the direction of travel." **18:37** (board): epic-level spikes happen in discovery.
- **13 Oct:** feature and epic stay two types, the call between them light. Portal's theming: "It might seem like multiple features, but I think really it just comes down to one feature." (R10)
- **13 Oct:** no routing; every topic goes to discussion (R10).
- **14 Oct 15:56:** "we start a discovery, it's nice and wide. That's on purpose… then the shaping process happens… That whole process works really well." Topics stay as the way to split the deciding.
- **14 Oct 21:19:** "at shaping, like at the discovery phase, we can't really know necessarily what's going to come out of a decision process… Maybe it's better just to go for it and then split it as the issues actually present themselves." Discovery shapes an epic by judgement, never a formula.
- **16 Oct 15:57:** "if I think I want to talk about something that fits across everything in an application… maybe that is a conversation in the product roadmap sort of conversation, or we go into discovery." Product-wide talk is the product's conversation (R22).
- **16 Oct:** the start menu has one Start row with discovery finding the type; triage gets `w/r/a`; the roadmap rules (horizon always his, roadmapping one step from anywhere, work from the roadmap through discovery) (R17).
- **19 Oct 14:35:** "Nothing during discovery is a decision. That's the whole point, discovery is about discovery, decision phase is about decision." (§8.3.4)
- **19 Oct:** a conversation about the whole product is discovery and decides nothing; principles are carried as input (§8.9.6).
- **21 Oct:** roadmap items leave the roadmap when work starts from them, and cancelling puts them back.
- **22 Oct 15:18:** "I don't necessarily think it's bad to go into detail… I don't think we should be making firm decisions. That's what the discussion phase is for… At discovery, we're throwing ideas around. We're spiking out design, we're spiking out even full code examples… going into detail maybe on the frameworks, all the moving parts of it." Any depth, nothing firm (§8.3.1).
- **22 Oct 15:32:** "How do we actually go from, let's say, a week of discovery?… What happens to that artefact, especially if it spreads between prototype V1 and V2?" Product sessions stay at product level, and units point back (§8.14.3).
- **22 Oct 15:36:** "the discovery process was originally put in purely as a discussion with Claude just to identify: 'Am I working on a feature, an epic, or a bug fix…' Now, I want discovery to be way more… I want to be able to have a conversation and know that things are being recorded properly, and know that when it comes to doing the work, nothing's lost." This is discovery's record rule (§8.14).
- **22 Oct 15:43:** "Claude is pretty good now at documenting stuff, so we don't need to over-prescribe how, as long as everything gets done." How the log is written is Claude's.
- **22 Oct:** brownfield folds into the product's conversation (§8.12.3).
- **26 Oct 08:55:** "there's a difference between completely open-ended or brand new discussion, and then later on in discovery, you can get close to decisions, and actually, you can make decisions. It's just they're not formalised at the discovery stage… I could write something on my whiteboard. That doesn't make it a decision, but it could end up being a fact." This is the soft-decision idea.
- **26 Oct 11:00:** "[discovery] could go on for hours, days, or even weeks. In fact, a project could start and actually never leave discovery… The real goal… is the workflows are meant to kind of get out of the way. They're meant to just facilitate starting a conversation with a loose bit of structure around it, but with limited barriers… It's just like talking to you right now… Claude should suggest [spiking]." This settled compaction and transcript catch-up, and spikes suggested unprompted.
- **26 Oct 11:24:** "When we get into discovery, that moment, something is real… I definitely want to be able to continue a discovery for the product if we're mid-discovery." A first proposal had made discovery a unit from its first exchange. This rejected it, and led to the one product home.
- **26 Oct 11:37:** "I should always be able to have product discovery… there's a difference between initial discovery and then when it forks into epic-level discovery. It's not the same process… Putting the discovery in a folder called 'FAX Client Gifting,' well, that's an epic." Two levels, each with one home (R10).
- **26 Oct 11:58:** P for product, not D; Start with product talk "would just carry on… He would read the product discovery log and then carry on"; "the product discovery never finishes"; rename `.roadmap/` to `.product/`; epic discovery made real as a conversation while topics run; Claude may move the talk between levels.
- **26 Oct 12:04:** "I would never actually want to go into a topic automatically from discovery." (§8.2.12)

**November: build, loosening, cut, put-back, areas, soul**
- **8 Nov 12:07:** entry from plain words; Claude reaches for Ledger after "a brief conversation" (§8.2.14).
- **8 Nov 14:38:** the quick-fix widened, as quoted in 1.5 (§8.4.6).
- **19 Nov 11:52:** "I can start a session and talk for weeks inside of the discovery process at the product level before starting any type of epic or anything, including spiking out designs or code, and just having a conversation with Ledger, really almost not being mentioned. It just stays out of the way… I guess we don't have decisions at the product stage." This is the yardstick for the helps-or-hinders review.
- **19 Nov 16:05** (board): talk about the product enters the product conversation by itself (§8.2.17).
- **19 Nov:** Ledger is the ledger of record; the inbox is a backlog; the per-conversation product log is withdrawn and the one product conversation stays, with logs per sitting (memory; §2.14, §8.14.12).
- **20 Nov 11:02:** "I expect to stay in discovery for days if not weeks so this works for me."
- **22 Nov 09:50:** "Can decisions be made at the discovery stage, at the product stage, that then are soft decisions effectively? They're documented decisions that aren't put into the ledger because that happens during discussion, but they can be fed through from discovery… it keeps reaching for making decisions… locking those decisions in, and I think we're too early for locking in." Soft decisions, carried and not locked.
- **22 Nov 09:59:** "does that then mean that if we don't re-discuss it in discovery, that it won't get carried through? Because I wouldn't want that either… import files for reference… not necessarily consumed in full." The record-from-before rules and reference marks.
- **22 Nov 10:25** (board): Go on the record from before, and a current picture of the product.
- **23 Nov 16:42:** "I've started the product conversation, but Claude has just immediately gone into decision-making mode… I was expecting more of a conversation, not just dropping into exactly what it was before with the workflows where it was just one point after another, after another… It's exhausting." **16:46** (board): a record brought in is context, not an agenda, and no fork-and-lean every turn.
- **23 Nov 17:09** (board): logging at pauses approved, then withdrawn the same evening. "Stop over-prescribing everything… the corridor versus the field." (memory `feedback_fix_prescription_by_deleting`)
- **23 Nov 17:18:** "Right now, we're in this product discovery field. We're just talking. Claude can record stuff, but for me and for the human and the agent, we're just talking about this product. When we're ready, we can move forward… we try to get out of the way of the creative process."
- **23 Nov 17:24:** "For product-level discussions, discovery, very high level, very limited in terms of description, just talk. What we do need to make clear, I suppose, is the fact that we're not necessarily making decisions right now. Then again, that's not banned… really, it's about following what the user wants and documenting it using the system we've provided."
- **~17:00, 23 Nov** (PLAN line 8342–8344): Start is the default way in for anything, `p` is the direct route for product talk already going, and Start sits first on the menu.
- **23 Nov 19:10:** "is there a value for Product still? When would I use one over the other?… Have we duplicated anything?" This is open; see conflict 9.
- **23 Nov 21:28:** "There are times when we really want to be nice and wide, hands-off, like discovery. It's just chatting. Really as little guidance as possible. It's just a matter of having a chat and record stuff here. Here are some tools to record things. Please use them." This framing was later superseded by soul (conflict 13).
- **23 Nov 22:43:** "a positive find about realizing that we over-trimmed Discovery… The worst thing that can happen here is that we trim so much that… ledger become[s] useless. On the other hand, we don't want to continue over-prescribing."
- **24 Nov 08:16:** "How does it end? Does Claude ever suggest that it end, or is it purely up to the user…? I'm fine with that… One of the annoying things from the previous discovery was that Claude kept trying to start work." He also asked for a flowchart, "an architectural diagram or a software architect's flowchart", which never came.
- **24 Nov 08:29:** the soft move-on offer (quoted in 1.5); demarcate product from epic; "At what point does it turn into something other than just a log?"
- **24 Nov 08:38:** one skill, clearer; terse but unambiguous; "I thought that work feeds the roadmap… product discovery leads to filling out the roadmap… What happens to the things that we've talked about thoroughly and are quite clear on? Surely they belong on the roadmap too." The round now proposes every capability named, not loose ends.
- **24 Nov 09:31 → 09:33** (board): roadmap offers mid-session, first a hesitant yes and then "no roadmap offers mid-session; settled things gather in the picture, and the session-end round proposes coarse items → Go".
- **24 Nov ~15:20** (PLAN line 8469): "yes to both questions". Discovery's log line comes back, "written as the talk goes", and experiments are offered first (in discussion).
- **24 Nov 12:22** (board): every phase picks up from the previous conversation's transcript, as discovery does.
- **25 Nov 15:33:** "let's assume that we've already had a large discovery session at the product level. That's maybe gone on for a week or two weeks… the product-level discovery could have actually softly decided quite a lot. We could pull that through. But the discussion is where we actually start researching, experimenting, and then locking in our decisions." This began the areas conduit.
- **25 Nov 15:51:** "If we get rid of briefs, how does that knowledge come through in a way that's coherent?… I'm fine with not having… the briefs… because we're just creating another step, but we still need that conduit. We don't want knowledge to be lost in discovery… these documents can reach very large artefacts when combined." This led to the starting page.
- **25 Nov 16:27:** "these product discovery sessions can go on over weeks… we shouldn't be filling the ledger with stuff from discovery. It's too early. There are soft decisions made, but the whole point of the discussion process is that that knowledge then gets formalised through subsequent discussion… I don't think things should go into the ledger until we're in the discussion phase." (areas 2.3.1)
- **25 Nov 16:55:** "the moment we have enough, which usually would be immediately, we start creating shapes, and they're loose… these shapes become just labels." Areas lands for him.
- **26 Nov 14:22** (board): "a lean from discovery that the discussion never disputes → It stands without asking: recorded as your decision when the talk builds on it, the untouched ones listed once at the close" (areas 6.4.2, 7.2.7). Superseded by soul; see conflict 2.
- **26 Nov 14:26** (board): code findings from discovery stay on the ledger (areas 2.3.5).
- **26 Nov 14:56:** "not merging the definition between quick fix and feature". **16:15** (board): kinds are defined by the work.
- **26 Nov 16:06 / 16:08:** an idea or bug is a conversation first, then now or later; never the inbox by default (#1805).
- **26 Nov 16:23–16:24:** the start gate stays **[WLA]**. **19:49:** "that's what the gate is for… you've made it worse" (#1809).
- **26 Nov** (areas, his rulings): one kind of work called "feature"; "epic" goes everywhere; after the commit the work goes straight into discussion; no map and no briefs; work started from a conversation carries on in it, and "The handoff is for clearing context at the start menu, not for clearing context from a conversation" (areas 4.6.2).
- **29 Nov 11:54:** "We started stripping back the discussion skill. We've also done the same with the discovery skill. It didn't help. It made it worse."
- **29 Nov 14:55:** "discovery is a lot looser in terms of tool set. It doesn't really use the trust matrix." Discussion is rebuilt first, discovery next.
- **29 Nov 17:06:** "If the discovery session has gone on for weeks, then a lot of the decisions might be softly made. But still, we should try to get into the conversation pretty quickly and through conversation try to consolidate. Because we still need to talk about this stuff before we lock it in." **[WLA]** Soft decisions are talked through (soul §5).
- **30 Nov 22:52:** "I don't want a mechanized process for me… I want a collaborative process, especially early in the discovery and discussion."
- **30 Nov** (soul §5, Discovery, "held already"): two levels clearly apart in one skill; the roadmap stays coarse; an idea or bug is a conversation first; the type is what the work is.

**December**
- **2 Dec 13:41,** the opening he wants: "I picked 'Start' off the Start menu, and it's put me into a discovery session, which is correct, but it's blurbed out a load of stuff at me… What I really wanted is what used to happen: the discovery session would open up into a conversation. At this stage, Ledger or Claude doesn't know what I want to talk about. What used to happen is it would ask Claude, and we would start a conversation. Then we'd either stay in discovery for a while at the product level, or we would really quickly route into a feature or a bug fix."
- **2 Dec 13:48:** "I think the Ledger design was really where I wanted it to go… the Discovery session now can go on for weeks or months. Everything is recorded before the work unit is created."

### How a session should open and feel, gathered

- **Open into a conversation.** On a bare Start, Claude doesn't know what Lee wants to talk about, so it asks and the talk begins. No wall of output (2 Dec). Soul §2: "Into the conversation quickly… never met by a wall of process… Speed isn't the most important thing." A short look round first is fine.
- **Not an interview.** No point-after-point drive through an agenda (23 Nov 16:42). A record brought in is context, not an agenda (23 Nov). "A partner, not an interviewer… One thread at a time; no lists of questions; no monologues." (soul §2)
- **Ledger stays out of sight.** Talk for weeks "really almost not being mentioned" (19 Nov). "It's just like talking to you right now… We don't have any structure… we talk, you document, we collaborate, we go back and forth." (26 Oct 11:00) Ledger is "someone sitting quietly in the corner observing and recording" (29 Nov).
- **Collaborative and wide.** The cone is widest at a blank page (12–13 Oct). "Collaborative early… In discovery and discussion Claude explores with the person and never goes off alone." (soul §2)
- **Never rushed, never pressured.** The move-on offer is soft and can recur. "This is a space for talking and discovery. The goal isn't to race in to build." (24 Nov)
- **Spikes suggested when seeing would beat talking,** as a line, never a gate (26 Oct).
- **Fun is a requirement.** "If it's not fun, it won't be done." (soul §1)
- **Lee knows where he is.** Whether a phase opens with a title line is still open (soul §8).

---

## 3. What the areas design changes or retires in discovery

**Status.** The areas design was approved with its build plan on 26 Nov, and nothing is built. `feat/areas` is not on the remote; the build briefly started on 26 Nov before the soul reversal. Soul §5 sets the order: "Areas (a topic's conversation broadened) replaces only the entry, the close, the topic requests and epic discovery, and comes after each phase has its soul back."

**Unchanged at the product level.**
- Areas 6.1.1: "Product discovery is as it is today: each session writes its log in named sections, keeps the product picture current, and proposes roadmap items with notes and links to the log." (Lee: "That sounds good", 25 Nov)
- Areas-plan: "Epic level deleted; product level untouched."
- The commit is unchanged: Lee picks roadmap items ("we're taking the financial part forward") and says yes at the start screen (areas 6.2.1).

**Retired.**
- **Epic discovery as a level.** The epic branches of `enter discovery`, `--move`, `discovery-session close`, the `discovery-log` doors at epic level and `from-before.md` all go. So do discovery's "An Epic's Discovery", `approving-the-map.md`, `changing-the-map.md` and `a-message-to-a-topic.md`, and the feature part of `writing-a-brief.md` (areas-plan inventory).
- **The map of topics approved up front, and a brief for each topic** (areas 8.1.1). Lee: "I'm fine with not having… the briefs… we're just creating another step" (25 Nov).
- **Messages and mailboxes** (areas 8.1.2). A point for a piece of work that arrives from the product's conversation, or from a keep in any other conversation, joins the work's **starting page** as a point under its area (areas 4.4.6). The keep skill's "message to a topic" becomes a starting-page point (areas-plan).
- **The epic type.** Feature and epic become one kind, "feature", so the type call has three outcomes: feature, bugfix, quick-fix (areas 9.1, 10.1.13). "Epic" goes from screens, docs and engine. The feature/epic judgement in the type call disappears; its length is "a consequence of the work, never a label chosen at the start" (9.1.3).
- **Pivot** (feature → epic), and with it the safety net R10 relied on for a light feature/epic call (areas 8.1.4).
- **Removing a topic, reopening, a topic's close, and cancel as a state** (areas 8.1).

**New: the conduit from discovery to discussion.**
- **The starting page** replaces the briefs as the conduit (areas 6.3).
  - It is one page per piece of work, never per area: the picture's detail moved over, holding Lee's leans, paths dropped and why, open questions, and what spikes showed.
  - Each point links the log section it came from and has an engine-tracked id.
  - Reader agents read every linked log section in full against the page, since "no session holds weeks of discovery", and report what it misses.
  - An engine link check lists any `shaped_by` section neither cited nor marked "carries nothing".
  - It is installed by start this work's yes as `{wu}/start.md` (areas-plan).
- **After the commit the work goes straight into discussion** (areas 4.6.1): "no cut of topics, no map to approve." The first conversation is the main thread's first session. Where the work started from a conversation, that conversation carries on with nothing cleared (4.6.2).
- **Areas form in the discussion, not in discovery.** At the first sitting, Claude proposes a first grouping in the talk from what the starting page holds (3.2.2). Where little came across, areas form from the talk (3.2.4). This replaces §8.8.19 ("Claude names no topics while an epic is explored") and R41's foundations-first ordering at the map: Claude instead suggests where to start, "by what the others rest on" (3.4.1).
- **A small piece of work is one area that is the whole**: the item taken from the roadmap (3.5.4).

**Discovery's soft decisions and the ledger.**
- **Nothing from discovery goes on the ledger** (areas 2.3.1, Lee 25 Nov): "The ledger is what discussion formalises." Code findings are the exception (2.3.5, 26 Nov).
- **Starting-page points carry their label where the engine tracks them, never on the ledger** (3.3.4). "A point reaches the ledger only when the talk takes it up" (6.4.2).
- **Areas' treatment of leans** (6.4.2, 6.4.6, 7.1.4, 7.2.7, Lee's board ruling 26 Nov 14:22):
  - a lean the talk builds on unchanged is recorded as Lee's decision, "given in discovery", without asking;
  - untouched leans are listed once at the close of the whole, and his yes carries them;
  - open questions from discovery hold the spec.
  - Soul.md overrides this; see conflict 2.

**Moving levels.** With no epic level, the product↔epic move goes. Talk about a piece of work under way reaches it as a starting-page point (4.4.6).

**What this means for the rebuild.** The discovery skill would shrink to the product's conversation, the type call and start this work, with the starting page as start this work's main new output. The epic-discovery half of today's skill is what areas deletes.

---

## 4. Conflicts between sources, and which wins

The rule (soul §4): soul.md and the latest conversation supersede `workflows-reshaped.md` and `areas.md` where they conflict; those designs hold where nothing since has changed them.

1. **"Nothing in discovery is a decision" (19 Oct; R10; §8.3.4) against soft decisions (26 Oct whiteboard; 22, 23 and 25 Nov).** These reconcile rather than clash. Nothing is formalised or put on the ledger in discovery, and Claude never asks to settle a point. Decisions are not banned, and leans are carried as soft decisions. **The latest wording wins:** "not where decisions are made, though none is banned" (23 Nov; `docs/discovery.md:3`; skill line 15). The spec's flat §8.3.4 now reads as "not formalised".

2. **How discussion treats discovery's soft decisions.** Areas 6.4.2/7.2.7 (Lee's board ruling, 26 Nov) says an undisputed lean stands without asking and untouched ones are listed once at the close. Soul §5 says they "go on the map with discovery's lean, and always reach the person: talked through, often confirmed while the shape is agreed, landing as the person's"; the engine marks them `always`. Lee, 29 Nov: "we still need to talk about this stuff before we lock it in." **Soul wins** (later, and soul supersedes areas). Both agree they stay off the ledger until discussion: soul puts them on the map at the discussion's entry.

3. **Ideas and bugs said in passing.** The spec (§18.11.2, scenario 18.S86, 19 Nov) captures them to the inbox unasked with a one-line receipt. Lee on 26 Nov: a brief conversation, then "now or later", "that shouldn't happen by default". **26 Nov wins** (soul §5; #1805, `ledger-keep` "on their word"). `docs/tracking.md:47` still reads "whether you asked or it came up in passing" and looks stale.

4. **Roadmap offers mid-session.** Hesitant yes at 09:31 on 24 Nov, then "no roadmap offers mid-session" at 09:33. **09:33 wins** (soul §5; #1787).

5. **The August product-road design (PR) against Ledger.** **Ledger wins on each point:**
   - PR's pull created the unit; in Ledger the pull goes through discovery and start this work creates it (§18.8.3; §8.1.8).
   - PR's "when ambiguous, inbox"; in Ledger Claude asks roadmap or inbox and never chooses (§18.8.14).
   - PR's "bugs bypass the roadmap"; in Ledger the roadmap holds every kind (MI R5, R17).
   - PR put the product road in a separate `workflow-roadmap` skill; in Ledger the product's conversation lives in `ledger-discovery`, and `ledger-roadmap` is only the roadmap's menu.
   - PR's "harvest" is Ledger's end-of-session round.
   - What survives from PR: coarse items, briefs once from the whole chain, pointers instead of copies, recognition at shaping, anti-twin, horizons as Lee's words.

6. **Epic discovery.** R10 and §8 (epic discovery as a conversation in its own right, approve the map, briefs), Lee's 24 Nov "kept clearly apart, one skill" and soul §5 all keep it. Areas retires it. **Both hold, in sequence:** soul says areas comes after the soul pass and replaces epic discovery, so today's epic discovery stands until areas is built. **Open for Lee:** whether the discovery soul pass rebuilds the epic half in July's form, only to delete it in the areas build, or builds the product conversation, the type call and start this work now and leaves the epic half as it stands until areas. WLA D3 flagged the same: "Areas removes epic discovery, but the discovery soul pass needs to know about it."

7. **Feature and epic.** R10 and §8.4 (13 Oct) keep two types with a light call. Areas (26 Nov) makes one kind, "feature". Areas is not built and soul is silent on epics, so **today's four kinds stand until areas lands.** Soul's "a piece of work's type is what the work is" holds either way.

8. **Who first names the units of discussion.** §8.8.19 (Claude names no topics while an epic is explored; the map when Lee calls for it) against areas 3.2.2 (Claude proposes a first grouping at the first discussion sitting). **Areas wins once built.** Until then, §8.8.19.

9. **Start against p.** On 26 Oct, `p` was added for product talk and Start for a piece of work, with product talk at Start carried on "with no announcement". On 23 Nov, Start became the default for anything and sits first. Lee then asked on 23 Nov 19:10 whether `p` still has value. PLAN records Claude's answer (`p` is the direct route for product talk already going) but no ruling. **The two-row menu stands;** the question is unanswered.

10. **The type call keeps no log** (§8.2.8–8.2.9, the loosening of 19–22 Nov, Claude's C59/C60 under Lee's "small work stays small" goal) against R10's "everything in it is recorded from its first exchange" (22 Oct). **Reconciled in the spec** (§8.3.8): a type call's talk lands in the unit's own record through start this work's payload, and talk left before the yes goes through the keep. Lee's 2 Dec memory of July ("record the sessions, and then move through") is about the old workflows, not a ruling against this.

11. **The brief's open questions.** R10 and §8.7.4: the brief "is not the list of what the person will be asked". Soul §5 (discussion's entry): the brief's open questions and each soft decision go on the map in one ask. **Soul wins**, on the discussion side. Discovery's brief is still never a question list put to Lee in turn.

12. **The log's cadence.**
    - §8.14.2 (22 Oct): "as the conversation goes".
    - 23 Nov: the f8x stall (2.5–4 minute turns), a "at pauses" fix approved, then withdrawn as more prescription.
    - 24 Nov: the line comes back. Lee: "Log the conversation as the talk goes or at appropriate breaking points" (memory); "yes to both questions".
    - **Current wording stands:** "written as the talk goes, at the points where it makes sense" (skill line 47).

13. **How much the skill prescribes.** The 23–26 Nov strip ("discovery: just talk, plus the tools to record"; "as little guidance as possible"; #1782, #1804) against the 29–30 Nov soul reversal: a skill defines the session first, conduct as concrete as the tools, in July's form. **Soul wins.** The memory marks the strip "SUPERSEDED 29–30 Nov". Lee: "We've also done the same with the discovery skill. It didn't help. It made it worse." What still holds from the strip: never answer a problem with a counter-rule, and keep a phase's purpose and trigger sentences.

14. **July as the template against Ledger's scope.** Soul §4 says each part starts from July's shape (`git show e4869c14a^:skills/workflow-…`, 20 Jul). July's `workflow-discovery` was "The universal first phase. Shape the work… confirm what kind of work it is, sketch its outline — then persist it and route", with two modes (new; existing epic). It had no product-level conversation. Lee on 2 Dec: Ledger's design, with discovery running for weeks or months at the product level, "was really where I wanted it to go." **Both hold:**
    - July is the template for form, for the opening and for the type call's quick route.
    - Ledger's design is the scope.
    - For the product conversation, the nearest pre-engine-form template is October's `workflow-roadmap` (at `a677cc011`: `session-loop.md`, `harvest.md`, `conclude.md`, `document-review.md`, `roadmap-guidelines.md`, `session-template.md`), plus October's `workflow-discovery` (`opener-pattern.md`, `session-loop.md`, `continuity-load.md`, `harvest-nudge.md`, `discovery-guidelines.md`).

15. **R10's heading "Product-level discovery writes the product record"** against its body and §8.9.3 ("discussion writes… product-level discovery feeds it and decides nothing"). **The body and the spec win.**

16. **Areas 2.3.1 "Nothing from discovery goes on the ledger"** against §8.12.5/8.12.12 (code findings at place `product`). **Settled by Lee on 26 Nov** (areas 2.3.5): code findings stay; leans, questions and decisions stay off.

17. **What a bare Start does.** The skill says: "Where it is `start`, what the person brings decides, asked for only where they have said nothing yet." On 2 Dec Lee got "a load of stuff" on a bare Start. On 23 Nov a fix for "Start with nothing said" was withdrawn as an edge case of a reset (PLAN line 8346). The cause of the 2 Dec output was not traced in this pass. It may be the entry's DATA being read out (picture, roadmap, research owed), or §8.12.14's "the product researcher's open questions open the conversation" where research was owed. **Lee's 2 Dec words win:** a bare Start opens into a conversation that asks what he wants to talk about.

---

## 5. Points to settle with Lee before the rebuild

- **Epic discovery in this pass or not** (conflict 6): rebuild its soul now, or leave the epic half for areas to replace.
- **Whether `p/product` stays beside Start** (conflict 9; his 23 Nov question).
- **What a bare Start opens with** when research is owed, or when the picture and roadmap hold a lot (conflict 17). His words point to: ask, then talk, then read what the talk needs.
- **The template for the product conversation's loop** (conflict 14): July has none; October's roadmap session loop and harvest are the nearest.
- **Stale lines** to fix with the rebuild:
  - `docs/tracking.md:47` (capture in passing);
  - spec scenario 18.S86;
  - CLAUDE.md's map line for Discovery, which still says the product's conversation "creates its unit at start this work";
  - the Principle line, which WLA K4 notes must follow the 29 Nov reversal.
- **The flowchart** Lee asked for on 24 Nov ("an architectural diagram or a software architect's flowchart") was never picked up. Soul §4 now says the skills themselves are the flowchart.

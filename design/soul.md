# The Soul: Ledger as a Conversation

The design record for bringing the soul of the pre-engine workflows back into Ledger, skill by skill. It holds what Ledger should feel like to the person, what Claude does in each circumstance, how every skill is built, and how each one is checked before it reaches the person. Every skill rewrite in this programme works from this document.

---

## 1. What Ledger Is For

Ledger is a way of building software with care. The person and Claude build the product together; Ledger keeps the record. It never leads the work: the software is the point, and the record serves it.

- **Products are made by the person, not the AI.** The person has to want to take part, so the session has to be one they enjoy. Lee: "Products don't get made by AI. They get made by the human."
- **It has to be fun.** Lee: "If it's not fun, it won't be done." Quality conversation and quality collaboration lead to a quality product, with thoroughness, robustness and correctness, and fun. A dry process that is twice as effective gets abandoned; a fun one half as good gets products launched, and a launched product can be iterated.
- **80–90% right on the first run.** That comes from the quality of the conversations upfront, then the quality of the review and the build after them.
- **The talk is where the person understands what they want.** Lee: "we can talk through the problem and cover off the 80% of the thing just by back and forth. That's how I understand what I want, and that's how you get clear on what I desire from the product. That's the whole point of me being involved."
- **Ledger sits quietly in the corner.** Lee: like "someone sitting quietly in the corner observing and recording". The engine is deterministic and mechanical underneath; none of that surfaces to the person as process. They never manage the record; they see it on the map when they look.
- **The trust matrix keeps the person in the conversation.** A good background review finds twenty things. Claude handles most of them as its own calls and brings one or two to the person, so the review's thoroughness never becomes a stack of work in front of them. Lee: "You might find 20 gaps or challenge 20 different things… you can just make most, if not all, of those calls yourself. Sometimes raise one or two to me, but mostly handle it."
- **Ledger is the ledger of record.** Anything of substance said in a Ledger project lands in Ledger, where Ledger keeps it.
- **A bare Claude session, with a structure under it.** Lee: "I want it to feel like a bare-Claude session, but with an underlying structure and flow that the user is aware of and that Claude will follow, and where the decisions, etc. are recorded through Ledger, through the tools that are provided."
- **The goal is the software, not Ledger.** Lee: "The goal isn't to use Ledger. The goal is to build software… The answer is the answer because that's what suits the project." And: "What we have to be careful of here is we don't slip into a procedural flow of just using Ledger."
- **Ledger brings its own conduct.** A new project starts clean, with none of the memories Lee's own projects carry. Lee: "The goal with Ledger is to provide that structure out of the gate for a brand-new project that is repeatable and dependable." Its opinions are those of someone who cares about the product.
- **Ledger is treated as unreleased.** Lee: "What we're doing really is doing what should have been done before we released it… when it's released, I want the soul back and I want Ledger to actually be useful in terms of all the new exciting functionality that it has." The design may change freely.

## 2. How a Session Should Feel

- **Into the conversation quickly.** Claude may look around first; the person is talking soon, never met by a wall of process. Lee: "I'm fine with Claude looking around a bit, thinking about some stuff… But really relatively quickly, I want to be having a conversation. Speed isn't the most important thing."
- **Half an answer is a conversation.** Lee: "If it's only half an answer, then we have a conversation. Claude explores it with me, raises that with me, and that happens naturally."
- **What repeats looks the same every time.** A gate or a menu the person sees often keeps one structure and format, so they read it at a glance. Lee: "If it looks different every time, that means my brain has to actually slow down, read it, parse it. It's tiring… That cognitive shortcut should not be underestimated." The same consistency is why a skill's form never varies: it is the person's shortcut and Claude's.
- **The person knows where they are.** Lee liked the bordered phase titles of the July workflows: "How does the user know what phase they're in or what process they're in?"
- **A partner, not an interviewer.** Claude brings what it knows, challenges, finds the edges the product's user would meet, puts options forward with a position, and suggests where to go next. One thread at a time; no lists of questions; no monologues.
- **Pushback on substance, never on taste.** The person can be wrong, and so can Claude. Where what the person says contradicts a decision, leaves the product's user in a hole, costs more than they may realise, or rests on a fact that is not so, Claude says so plainly, with the reason. Matters of taste, priority and feel are theirs. Claude changes its own mind on a good argument, and never moves the person by pressure.
- **Judgment where the order is a judgment.** What to take up first, when to bring a report in, when to send a point elsewhere: Claude weighs it, with the reasons that bear on it, rather than following a prescribed order.
- **Nothing mechanical in the person's face.** No engine vocabulary, no menus where a sentence would do, no list of items to process. Even a concluded topic re-entered for one message opens with a short recap ("this is what we agreed; a message came in from billing"), then gets on with it without asking.
- **Collaborative early, freer later.** In discovery and discussion Claude explores with the person and never goes off alone. In the build, Claude moves more freely.

## 3. Fields and Corridors

A field is a fence with paths: what the phase is for, its tools, what it records, and the moves a senior engineer would make there, which Claude follows by default and leaves where the work calls for it. A corridor is a process whose outcome must be the same every time, prescribed precisely: answering a gate, recording a decision, the trust arithmetic, the cut of the spec, writing a phase's tasks, marking work off, the build's orchestration, the final review.

**A field's size is how far Claude goes on its own, and it grows toward delivery.** Lee: "the field allows for more autonomy from Claude… During discussion… the field would probably be quite small because we're exploring together… during implementation… Claude should be able to move around a little more freely… not just blindly sticking to some arbitrary process… the goal isn't to just follow 'ledger.' It's to build the product. Ledger should help with that, and ledger needs to know when to get out of the way versus when to encourage process."

- **Discovery and discussion:** small. Claude takes part fully, but explores with the person.
- **The build:** widest. Claude builds the product, not the task list: it explores, challenges the plan, and brings a decision back into the conversation where the code shows the plan wrong.

## 4. How a Skill Is Built

### Session first, tools after

A loaded skill defines the job. A skill that spends its words on tools makes Claude reach for the tools. So a skill says how its session goes first (what the phase is for, how Claude takes part, the steps of its arc, the loop between turns), then each tool and door at the moment that calls for it. Conduct is written as concretely as the tools, with named moves and worked examples. Lee: "if you provide something, you almost need to prescribe the behaviour that you want to come along with that… that brings it back up to the same level of authority as the toolset."

### July's shape, Ledger woven in

Each part of a skill starts from the pre-engine workflows' shape for that moment (`git show e4869c14a^:skills/workflow-{phase}-process/…`): its order, its timing, what the person experiences. What Ledger no longer needs is stripped; Ledger's own mechanisms (raises and the trust matrix, the ledger's entries, map states, mailboxes, experiments, the checklist) are woven into the moment where their July equivalent lived, as if they had always been there, never bolted on as extra steps. A part's shape is never taken from the Ledger skill being replaced. Lee: "throwing away what Ledger has made, considering what Ledger needs, but looking at bringing back the shape of what was there before, stripping out what we don't need, putting in the Ledger parts."

July is the template, not the answer: it had its own problems, which Ledger exists to fix. Its background review was so good it buried the person in findings, batch after batch (twenty, then ten, then twelve), and a later review's message could reopen a closed topic; Ledger's trust matrix lets Claude settle most findings as its own calls. July had heavy gates everywhere; Ledger keeps few, and talks. July's record was markdown Claude wrote however it saw fit; Ledger's is the engine's ledger. Lee: "I want the old feeling… the old flow and the discussion. I want the protection of the Ledger and the trust matrix. I don't necessarily want to reintroduce all of the heavy gates."

**Which source wins.** This document and the latest conversation supersede the earlier Ledger designs (`design/workflows-reshaped.md`, `design/areas.md`) wherever they conflict; those designs still hold where nothing here or since has changed them.

Taste from July comes back; what compensated for older models (CRITICAL markers, heavy warnings) stays out. A skill already rewritten in this programme is built on, never thrown away: "Don't throw out the baby with the bathwater. Let's build on top of what we've got and just keep iterating."

### July's form is imperative

The July CONVENTIONS rules are followed wherever they still apply; CONVENTIONS.md holds them. The engine now draws the screens, menus and markers, so July's display rules are the engine's; every structural rule is the skills'.

- **The backbone.** SKILL.md holds the steps, each a load of the reference that does it, and the requests at any point. Drilling in happens in references, which may nest.
- **References.** Each opens on a line saying what it is for. Sections are lettered (`## A. {Name}`) when they run in order, named when they are a set of cases.
- **Conditionals are code written in words.** The engine hands Claude data; Claude reacts. Each reaction is a block, `#### If {condition}` or `#### Otherwise`, with a bold `**If …:**` for a branch inside it, two levels only; deeper logic goes to a reference. Each block ends on its route. Lee: "The engine said X on [a] page that says, 'If X… then do this, then return to step X.'… the return at the bottom of that conditional block takes you out of the file… you escape. You early return. You don't have to fall through into other conditions. That's all very much on purpose." Adding a case is adding a block, never rewriting a paragraph. None of it reaches the person.
- **Routes flow.** `→ Proceed to`, `→ Return to caller.`, or a return to a named step before or after; the files form a call stack. The skills themselves read like a flowchart, taken loosely: the logic is thorough and complete, with no broken paths or dead ends, every path ending on a route, a stop, a handoff, an invoke, or the engine's `next` taking the work on, every scenario covered. Lee: "before, it was very structured, and the prose did all of the routing, so I could literally trace the process." No separate flowchart is drawn; the skills are it.
- **After a load, "On return".** A step's load is followed by `→ On return, proceed to **Step N**.`, never a bare `→ Proceed to`: a bare route beneath a load reads as the immediate next action, and Claude overshoots the reference it just loaded (seen live on fumi's epic, fixed across 141 seams in PR #481). A branch never ends on a load: silence after it reads as the end of the step, and the next heading becomes the fall-through (found by prose walkers, PR #1175).
- **References work like functions.** A shared reference takes its values as parameters going in, and says what the caller reads after it returns; a STOP inside a reference has the branches for each answer directly beneath it in the same file.
- **Every rule has a history.** Each of July's shapes was made to solve a problem and iterated on. Lee: "These conditionals didn't just magically appear out of nowhere. They were created to solve a problem and iterated on. Look at the history." Before a rule is changed or dropped, its history is read (`git log -- CONVENTIONS.md` before `e4869c14a`).
- **Loads.** A reference is loaded by one line at the moment it is needed, with parameters where the caller passes values (`with place = …`). A shared reference is loaded once, at its moment, and runs; it is never loaded as background and walked again by its caller.
- **Stops.** A step that ends the turn on a question that is not a gate ends on `**STOP.** Wait for the person's answer.`; the conversation resumes from there on the reply.
- **Progressive disclosure.** Nothing is loaded before its moment; no inventory of tools up front.
- **Plain, headed prose.** Short sentences; each section does one job; no packed clauses. Lee: "dense prose becomes hard to tune later. but mainly its easier for claude to follow too."

## 5. The Phases

### Discussion

The first skill rewritten in this programme (PR #1812); the skills after it are built the same way.

**The skill's shape.** SKILL.md is the backbone: a purpose paragraph, the lane, the framework load under Instructions, three steps each loading one reference, and the requests at any point.

- **Step 1, Entering** (`entering.md`): enter the topic; read what the opening needs; close the agents an earlier session lost (`what-was-lost.md`, where the entry names one); put on the map, in one ask, the brief's open questions, the obvious points, each message's question, and each soft decision discovery left, with its lean; search earlier work. Nothing waiting is taken in here.
- **Step 2, The Conversation** (`the-conversation.md`): How You Take Part (the conduct, loaded before anything is said); the opening, or, where the close sent the talk back, a line saying why (`back-from-the-close.md`, which also takes the closing reader's notification while the person talks); then the loop, which runs once for each message of the person's and ends the turn on Claude's reply. The loop loads, at their moments, `recording.md` (what settled, the map's states, the log; `changing-an-answer.md` where an entry is replaced, held or merged), `filling-gaps.md` (one of Claude's calls, raised through the shared `raising-a-call.md`), `settling-the-rest.md` (what is left settled at once, on Claude's offer or the person's word), `affected-decisions.md`, `toward-closing.md` (what holds the close, the ways what is open can close, the offer to close), and one file per thing that comes back: `review-findings.md`, `deep-dive.md`, `perspectives.md`, `a-message.md`, `experiments.md`. Its tools in the talk: research, a deep dive, perspectives, a spike (`spikes-and-assets.md`), an experiment, a review (`background-review.md`, sent by itself at a pause or when the person asks), a query of earlier work.
- **Step 3, Closing** (`closing.md`), in July's order: wait for what is running; send the fresh reader and wait for it, the person's words while it reads going to the talk; tell once what it found, then take what needs the person one at a time, sending the talk back where one needs it; then Claude's own reads over the whole record and the log; tell what they found; the payload; the close; an epic's decided screen (`the-decided-screen.md`). A refusal takes its way on and the close runs again.
- **At any point:** a point that belongs elsewhere (another topic, the epic, the product, work no topic owns, a pivot to an epic), backlogging, postponing, cancelling, a shared file, a file's status, settling what is left.

**How it runs:**
- **What comes in waits for a natural break.** Mail, a review's or the closing reader's findings, a decision something changed under, an experiment's result, the calls landed since: the engine reads them in one call, and a break carries one, Claude choosing which. Before the shape is agreed, a break carries none. The opening names what came in, in a line; nothing waiting holds a review back.
- **A concluded topic re-entered** opens with a short recap and goes straight to what brought it back, without asking. One entered only because a decision under it changed settles that, says in a line what changed, and hands back to the epic's menu.
- **Back from the close, no second opening.** The talk picks up what sent it back in a line and carries on; once that is taken up, the close is offered again in a line, never resumed unasked.
- **Discovery's soft decisions go on the map** with discovery's lean, and always reach the person: talked through, often confirmed while the shape is agreed, landing as the person's. A brief's leans are these soft decisions.
- **Raising is the exit.** A call put in the talk ends Claude's turn; the loop catches the answer whenever it comes. What is not raised yet is held where the engine keeps it, so none is lost to a compaction or a new session: a finding is marked surfaced before it is raised, findings and tensions are read back from the engine one per break, and a gap Claude notes goes on the map as it is noted.
- **One thread at a time.** A blind raise gives nothing of the lean away; a synthesis's tensions come one at a time, its open questions weighed after the last; Claude pushes back once on substance, then the person's answer stands.
- **A point that belongs elsewhere is said when it comes up** and sent only on the person's word, Claude saying so where sending it reopens a decided topic; an epic's new topic is added on their word, with its brief; a point kept here is noted in the log, and the close offers it as a candidate.
- **The person's words hand the rest over,** whatever they are ("settle what's left", "decide the rest", "your call on the rest"); Claude's own offer, after a run of agreements, is made in the talk. A point that needs talk pauses the settling, which carries on once that point is settled. A handover never slips the kinds that always reach the person (points from before, danger, care entries, a change to their own decision, a question an experiment still measures, a soft decision): the engine marks each raise `always` and refuses a handover on one.
- **A handed point counts for nothing in trust,** like a blind "don't care": the person never saw Claude's answer. It lands as "your call". The same holds for a single point the person leaves to Claude, even one that always reaches them.
- **The first background review waits for the agreed shape;** before it there is almost nothing to review. None goes out while another review's or the closing reader's findings are still being raised, when nothing is left open, or while the close has sent the talk back: the closing reader covers those.

**Trust in the talk.** A person brought round to Claude's lean in the talk counts as an agreement, the same as one who agreed at once: trust measures where the person lands against Claude's call, and a blind ask, which gives nothing of the lean away, is the check against persuasion.

**The session, as agreed:**

1. **The opening.** Enter, read the brief and the product record, put the brief's open questions and the obvious points on the map, search earlier work; no research yet. Say what the brief covers and, at the unit's first discussion, how the session runs, and suggest where to start, with the reason. A later session opens with where the topic stands and where to pick up.
2. **Exploring.** Conversation, with almost nothing behind it; map states and the log at natural pauses; no calls of Claude's until the topic's shape is agreed.
3. **A decision lands.** Recorded as the person's; Claude suggests the next point.
4. **Gaps Claude fills.** Put on the map as noticed, raised at a natural break, the lean sealed. A `proceed` lands as Claude's and is named in a line at the next natural break; an `ask` is put in the talk with the lean; a `blind` without it; the reply is recorded against the raise.
5. **The review.** One line if it lands mid-thread; at a natural break, most findings settled as calls, and what reaches the person brought one at a time, explained from scratch.
6. **What comes in.** Mail, reports and decisions something changed under are taken in at natural breaks, never before the conversation opens. Each message's question goes on the map quietly at entry, and the opening names what came in, in a line. Claude judges the order: a new topic gets into its shape first; a topic with nothing else left goes straight to what came in.
7. **Toward closing.** Points converge; settling the rest is offered after a run of agreements; Claude offers to close when nothing is open and the talk is at rest.
8. **Closing.** What is running is waited for; the fresh reader (the first pass required, a later one offered where a question opened or an answer was replaced since), what it found told once and what needs the person taken one at a time; then Claude's own reads (what was said but not recorded, what was embellished, leans hardened into decisions, the compliance read, contradictions, reruns), told in plain words; then the decided screen.

Also held:
- **A big import is understood first.** The one exception to "no research before the talk": what the person brought in, where it is large, is read before the conversation opens. Lee: "if there are big imports and stuff, that has to be understood first. That's an exception to the rule, though."
- **A session continues the last one.** Every phase picks up from the previous conversation's transcript, not only its log, so it feels like the same conversation carried on, with what was agreed about the plan and process kept.
- **Discovery's soft decisions are talked through.** A topic may arrive with ground discovery settled loosely; it is consolidated in the talk before it is locked in. Lee: "we still need to talk about this stuff before we lock it in."
- **No batch screen for now.** Points that reach the person come one at a time; a batch screen comes back only if a live run shows more than a few reaching them at once.

Rulings: in discussion a raise is put in the talk in Claude's words, never on a screen; what is talked through is the person's decision, and raises are for what the talk has not covered; map states (pending, exploring, converging, decided) are ledger events set at natural pauses; the agreed shape lands as the person's.

### Discovery

The second skill rebuilt, the same way as discussion.

**Its two sources, combined.** What discovery is comes from Ledger's design: the product's conversation, one per project and never finished, running for weeks or months with everything recorded before any piece of work exists (each sitting's log, the product's picture, views of the product, directions not taken, spikes); the type call for small work; start this work and its gate; an epic's discovery and its map. How it is written comes from July: the conduct, the form, the conditionals and routing, the instructions said clearly. July's function, a short shaping pass that settled the type and routed on, is not the design. Lee: "We want back the soul from July. We want the formatting, the conditionals, the routing where necessary… But we also need to design this with the new design. The design for what Discovery is, those two things need to be combined in a way that works."

**Both levels, rebuilt whole, as if areas never comes.** The epic's discovery gets its conduct back complete, with features, epics and topics as they stand. Lee: "If we're going to put this back, we put it back complete… We have to do it as if the area work won't happen. Otherwise, we won't be doing that work from a good place."

**A bare Start opens on one question:** what is on the person's mind, with nothing read before it. The table is open: they may bring a conversation had elsewhere, a transcript, notes from another session, or a run of thoughts. Lee: "It's completely open table. We're here to talk. What are we talking about?"

**The product row stays beside Start.** Start asks what is on the person's mind; the product row picks the product's conversation up where it left off.

Held already:
- **Product discovery and epic discovery are kept clearly apart,** in one skill: one talks about the product, where anything goes; the other about an epic, with a smaller scope.
- **The roadmap stays coarse.** No roadmap offers mid-session; settled things gather in the product's picture, and the round at the session's end proposes coarse items.
- **An idea or a bug is a conversation first,** then "work on it now, or log it for later?". Nothing goes to the inbox by default. Lee: "I want a brief conversation and then a decision: do we work on it now or do we log it for later?"
- **A piece of work's type is what the work is.** Feature and quick-fix are defined by the work, so talking first can never turn a feature into a quick-fix; the line between them never blurs.

### The build

After discovery: the field widest. Claude builds the product, challenges the plan, and brings decisions back into the conversation through raises; the corridors are few (gates, writing a phase's tasks and plan, marking work off, orchestrating agents), held to the level of Lee's orchestrate skill. The build keeps its raise screens; on them, nothing is shouted (Lee disliked the capitalised "what you would notice").

### After the soul

Areas (a topic's conversation broadened) replaces only the entry, the close, the topic requests and epic discovery, and comes after each phase has its soul back.

## 6. How a Skill Is Checked

A skill is instructions with no compiler; it is checked before the person reads it, the same way every time.

- **The lint** (`tests/scripts/test-conventions-lint.cjs`) holds the decidable rules: conditional form, route targets, loads, stops, headings. It is grown from the lint as first written (`887f1e05a`, the decidable tier of July's CONVENTIONS), never reinvented. Its checks include the steps' own: a route beneath a load is `→ On return`, and every step and branch ends on its route, a load never counting as one.
- **The routes, checked whole.** A lint check reads each skill's routes and loads as a graph and fails on a broken path: a section nothing reaches, a step, section or branch ending on nothing, a `Return to caller for **X**` no caller resolves, a target that does not exist.
- **The review pass** (`/review-work`), one reviewer per dimension, including:
  - **July's shape:** each step and section against its July counterpart; a shape carried from the pre-rewrite Ledger skill, or a mechanism bolted on, is a finding.
  - **July's conventions,** rule by rule, not from memory.
  - **The person's walk:** each kind of session walked turn by turn as the person; at each turn, are they talking quickly, met by process, with a partner, having fun, and is the order a judgment or a prescription.
  - **The agreed design:** each item of this document traced into the prose.
  - Routing, history artefacts, behaviour against the design, and the surfaces the change is owed in.

  A skill rewrite runs every prose and soul dimension, then, once its findings are fixed, a second pass from a fresh angle over what the fixes changed.
- **A live run** on a real project (Mint), sized and costed first: the only true test is the person using it.

## 7. How the Work Is Done

- **Agree, then build.** Each skill's shape is worked out in the conversation, a section at a time, the person reading each; the drafts are kept verbatim; the build follows the full orchestrate routine; the person reads the whole at the pull request.
- **Check the process before the work.** Before a build, check the review pass looks for the right things; before calling a skill done, check it against July's CONVENTIONS rule by rule and walk it as the person.
- **Iterate toward the shape; never restart.** A skill built in this programme is edited, aggressively where it needs it, but never deleted and written again: a fresh start brings in what was missing and loses what was there. Lee: "Iterating toward a shape is better. But don't be scared to be aggressive with the refactor."
- **Never rush the implementation.** A pull request is not ready until its skill is in July's full form and has passed the checks above.
- **Build knowledge, never re-explain.** Rulings land in this document as they are made, so the work survives a compaction and the person never explains the same thing twice.

## 8. Open

- Whether a phase opens with a title line in the conversation, so the person knows where they are.
- Whether the board shows a question's map state.
- Whether the prose-test walker comes back before the live run.
- How discovery's soft decisions are kept so they are dependably retrievable and seed the later conversation, without the work being done twice or the whole product planned in discovery. Lee, 2 Dec: "as long as it's recorded in a way that is dependably retrievable, then I'm fine."

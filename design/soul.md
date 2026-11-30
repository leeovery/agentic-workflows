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

## 2. How a Session Should Feel

- **Into the conversation quickly.** Claude may look around first; the person is talking soon, never met by a wall of process. Speed is not the goal; a real conversation early is.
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

Taste from July comes back; what compensated for older models (CRITICAL markers, heavy warnings) stays out. A skill already rewritten in this programme is built on, never thrown away: "Don't throw out the baby with the bathwater. Let's build on top of what we've got and just keep iterating."

### July's form is imperative

The July CONVENTIONS rules are followed wherever they still apply; CONVENTIONS.md holds them. The engine now draws the screens, menus and markers, so July's display rules are the engine's; every structural rule is the skills'.

- **The backbone.** SKILL.md holds the steps, each a load of the reference that does it, and the requests at any point. Drilling in happens in references, which may nest.
- **References.** Each opens on a line saying what it is for. Sections are lettered (`## A. {Name}`) when they run in order, named when they are a set of cases.
- **Conditionals are code written in words.** The engine hands Claude data; Claude reacts. Each reaction is a block, `#### If {condition}` or `#### Otherwise`, with a bold `**If …:**` for a branch inside it, two levels only; deeper logic goes to a reference. Each block ends on its route. Lee: "The engine said X on [a] page that says, 'If X… then do this, then return to step X.'… the return at the bottom of that conditional block takes you out of the file… you escape. You early return. You don't have to fall through into other conditions. That's all very much on purpose." Adding a case is adding a block, never rewriting a paragraph. None of it reaches the person.
- **Routes flow.** `→ Proceed to`, `→ Return to caller.`, or a return to a named step before or after; the files form a call stack. The routing can be drawn as a flowchart (the July workflow-explorer drew one): no dead ends, every path ending on a route, a stop or a handoff, every scenario mapped.
- **Loads.** A reference is loaded by one line at the moment it is needed, with parameters where the caller passes values (`with place = …`). A shared reference is loaded once, at its moment, and runs; it is never loaded as background and walked again by its caller.
- **Stops.** A step that ends the turn on a question that is not a gate ends on `**STOP.** Wait for the person's answer.`; the conversation resumes from there on the reply.
- **Progressive disclosure.** Nothing is loaded before its moment; no inventory of tools up front.
- **Plain, headed prose.** Short sentences; each section does one job; no packed clauses. Lee: "dense prose becomes hard to tune later. but mainly its easier for claude to follow too."

## 5. The Phases

### Discussion

The session, as agreed:

1. **The opening.** Enter, read the brief and the product record, put the brief's open questions and the obvious points on the map, search earlier work; no research yet. Say what the brief covers and how the session runs, and suggest where to start, with the reason. A later session opens with where the topic stands and where to pick up.
2. **Exploring.** Conversation, with almost nothing behind it; map states and the log at natural pauses; no calls of Claude's until the topic's shape is agreed.
3. **A decision lands.** Recorded as the person's; Claude suggests the next point.
4. **Gaps Claude fills.** Raised first, the lean sealed. A `proceed` lands as Claude's and is named in a line at the next natural break; an `ask` is put in the talk with the lean; a `blind` without it; the reply is recorded against the raise.
5. **The review.** One line if it lands mid-thread; at the pause, most findings settled as calls, and what reaches the person brought one at a time, explained from scratch.
6. **What comes in.** Mail, reports and decisions something changed under are taken in at natural breaks, never before the conversation opens. Each message's question goes on the map quietly at entry, and the opening names what came in, in a line. Claude judges the order: a new topic gets into its shape first; a topic with nothing else left goes straight to what came in.
7. **Toward closing.** Points converge; settling the rest is offered after a run of agreements; Claude offers to close when nothing is open and the talk is at rest.
8. **Closing.** The fresh reader (the first pass required, later ones offered), Claude's own reads (what was said but not recorded, what was embellished, leans hardened into decisions, the compliance read, contradictions, reruns), told in plain words; then the decided screen.

Rulings: in discussion a raise is put in the talk in Claude's words, never on a screen; what is talked through is the person's decision, and raises are for what the talk has not covered; map states (pending, exploring, converging, decided) are ledger events set at natural pauses; the agreed shape lands as the person's.

### Discovery

Next, the same way. The product's conversation and an epic's map of topics: just talk, with the tools to record.

### The build

After discovery: the field widest. Claude builds the product, challenges the plan, and brings decisions back into the conversation through raises; the corridors are few (gates, writing a phase's tasks and plan, marking work off, orchestrating agents), held to the level of Lee's orchestrate skill.

### After the soul

Areas (a topic's conversation broadened) replaces only the entry, the close, the topic requests and epic discovery, and comes after each phase has its soul back.

## 6. How a Skill Is Checked

A skill is instructions with no compiler; it is checked before the person reads it, the same way every time.

- **The lint** (`tests/scripts/test-conventions-lint.cjs`) holds the decidable rules: conditional form, route targets, loads, stops, headings. It is grown from the lint as first written (`887f1e05a`, the decidable tier of July's CONVENTIONS), never reinvented.
- **The route map.** The routes of a skill are extracted and drawn as a graph: every section reachable, every path terminating, every scenario mapped.
- **The review pass** (`/review-work`), one reviewer per dimension, including:
  - **July's shape:** each step and section against its July counterpart; a shape carried from the pre-rewrite Ledger skill, or a mechanism bolted on, is a finding.
  - **July's conventions,** rule by rule, not from memory.
  - **The person's walk:** each kind of session walked turn by turn as the person; at each turn, are they talking quickly, met by process, with a partner, having fun, and is the order a judgment or a prescription.
  - **The agreed design:** each item of this document traced into the prose.
  - Routing, history artefacts, behaviour against the design, and the surfaces the change is owed in.
- **A live run** on a real project (Mint), sized and costed first: the only true test is the person using it.

## 7. How the Work Is Done

- **Agree, then build.** Each skill's shape is worked out in the conversation, a section at a time, the person reading each; the drafts are kept verbatim; the build follows the full orchestrate routine; the person reads the whole at the pull request.
- **Check the process before the work.** Before a build, check the review pass looks for the right things; before calling a skill done, check it against July's CONVENTIONS rule by rule and walk it as the person.
- **Never rush the implementation.** A pull request is not ready until its skill is in July's full form and has passed the checks above.
- **Build knowledge, never re-explain.** Rulings land in this document as they are made, so the work survives a compaction and the person never explains the same thing twice.

## 8. Open

- How CLAUDE.md's Principle is worded, so it states this design rather than the stripped one.
- Whether "decide the rest" still brings the kinds that always reach the person (points from before, danger, care entries, replacing their decision) to them.
- Whether the board shows a question's map state.
- Whether the prose-test walker comes back before the live run.

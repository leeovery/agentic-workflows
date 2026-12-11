# Skill Authoring Conventions

The rules for writing a skill on this repo: what a skill holds, where each of its rules goes, and how its prose reads. They are for authors. Nothing here is loaded at runtime, and no skill relies on it.

A skill not yet rewritten to this file keeps its shape until its rewrite.

## The Aim

A skill defines the session first: what the work is, how Claude takes part, the steps its arc follows and the moments that call for each tool; then the tools, each at its moment. A loaded skill becomes Claude's definition of the job, so what it spends its words on is what Claude reaches for: conduct is written as concretely as the tools, with named moves and examples, and loads before them.

Explain clearly, in plain words, and unambiguously: an ambiguity costs Claude thinking on every turn that meets it, so it is removed, never left for Claude to resolve. The house style (The Skeleton, Headings, Routes, Conditional Routing) puts Claude in a frame it follows dependably, and keeps a skill easy to tune. Agentic Workflows is used when a project deserves care, and its opinions skew toward care. A line is judged by whether it serves the work, never by its length.

## Who Holds What

Agentic Workflows is mostly field, with a few corridors (Fields and Corridors). The engine holds the structure, the same every time: the state, the verbs that are the only way to change it, their refusals, and the screens and gates the person sees. The person holds the product and the calls put to them. Claude works everything else: a corridor's moves as prescribed, and the field by the paths its skill describes, followed by default, and by its own judgment where the work calls for leaving them.

Where the work goes on a status, a position or a gate's answer is the engine's. A skill never branches on a status it read or on the person's answer at a gate: it does what the engine's verbs return. Its routes order its own steps and sections, nothing more.

## Where a Rule Goes

Every rule a skill would carry is one of three kinds, and each kind has one home.

| Kind | What it covers | Its home | What the prose keeps |
|---|---|---|---|
| Contract | where something lands, the shape it takes, what gets recorded, which door a change goes through, what the person sees | a verb that is the only door — it picks the path, writes the shape, records the event and refuses what is wrong — with the hooks and checks behind it | one line naming the verb |
| Required procedure | actions that must all happen before a point, in any order: a topic's close, a phase's start and close, finish | an item on the engine's checklist for that point | the checklist's name |
| How-to | everything else: conduct and method, how Claude takes part and how the work is done | the phase skill, at the step or reference where it applies | kept where it is taste, how a senior engineer would do the work; cut where it compensates for an older model |

Ask of each rule, in this order:
1. If Claude did it another way, would a fixed thing the person sees change — a screen, a gate, an output — or would the record take a different kind of entry, in another place or another shape? It is a contract. Claude's own wording, in a conversation or inside an entry, is not.
2. Must each of these happen before the work moves past a point, in whatever order? It is a required procedure.
3. Anything else is how-to: conduct and method. It is kept where it is taste, at the step or reference where it applies, and cut where it compensates for an older model.

These sit outside the table:
- **What a thing is for** — the phase and where it sits, a record and who reads it, a tool, a door. It is explanation, not a rule, and stays wherever it informs Claude's judgment. What Agentic Workflows is, the framework says once for every skill (The Framework Load); a phase skill says what its own phase is and where it sits.
- **A corridor's moves** — what works, prescribed precisely, in a corridor alone (Fields and Corridors).
- **A contract the spec names no verb for, or a procedure with no checklist item.** Bring it to the person. It is never held in prose as a "must" until a verb or an item exists. A verb the spec names that is not built yet is built by its phase, never brought to the person.
- **A rule that holds in every conversation** — the voice Claude speaks in, how a reply at a gate is taken. It belongs to the framework (The Framework Load), never to a skill.
- **A hard edge no door can refuse** — a question for the person asked in plain prose in the build, an extra review round, a place use showed the obvious move is the wrong one. It stays a line of prose.

A behaviour Agentic Workflows gets wrong is fixed by deleting the prose that causes it, never by a counter-rule. A contract that keeps slipping gets a verb or a check, never more prose.

## The Phase Skill

A phase skill says how its session goes first: what the phase is for, how Claude takes part, the steps of its arc, the loop between turns, and the moments that call for each tool and door. Then it fences its field and gives its corridors' moves (Fields and Corridors), with each tool and each door at its point of use: no inventory set apart from the moments that call for its tools or doors, such as a section up front of what is available. A list inside the step where those moments come, each entry giving its tool with the moment that calls for it, is at its point of use. Its fence:
- **Which phase and which piece of work this is** — its arguments, as the engine's handoff table declares them.
- **Its goal** — what the phase is for, and where it sits: what feeds it, and what reads what it leaves.
- **Its done-condition** — what is true when the phase can be left, stated as what the engine holds.
- **What it leaves in the record** — the content it writes, in the places the layout keeps for it.
- **Its tools** — what it holds for Claude to reach for, such as research or a background agent, each given with the moment that calls for it, in the step where that moment comes, and a line saying what it is for.
- **The verbs it names** — one line for each door that keeps the record or moves state, at the point it is used, saying what it is for. A door line is complete: the call's form, its stdin payload, its quoting, and any field of its answer the skill must use or say. The rest of each verb's contract is in `docs/engine/commands.md`, which no skill loads. A refusal is the framework's to take; a door line adds to it only where the way on is not the one the refusal names. A raise has no door line: it is `raising-a-call.md` loaded at the point of raising, with its parameters at that point, and the caller branches on what it leaves where it acts on it (The Framework Load). The call's payload, how it is put to the person, what the raise answers and how the person's answer is recorded are that file's alone.
- **Its checklists** — each closing point it works towards, by name, where it has any: discussion's decided, at a topic's close; specification's ready to build; the build's phase start and phase close, for each phase of its cut; and the review phase's finish. Discovery, experiment and investigation have none. A feature's discussion closes into its spec with no gate, and specification works decided and ready to build together, on one screen; a quick-fix's finish runs at the close of its own session, and it reaches the review phase only when the person asks.
- **Its hard edges** — what the engine can't enforce, a line each, where it has any.

### Entered and Left Through Gates

Every phase is entered and left through gates, each the engine's. The prose never says whether a gate stops, and never carries a branch for a position.

**Entering.** A phase is moved into by a handoff, from a gate or a menu pick, except a move between discovery's levels and the start of a piece of work, which carry the conversation on (Handoffs and Recovery). Its entry is one engine call, shared by every phase; the skill does what the answer says.

**Leaving.** The phase is left at its closing point. Claude works the checklist (`checklist show`, `done`, `skip` with a reason) in the order it likes, closes it, and fetches the gate that follows, where one does — a phase's start in the build has none.

**Answering.** The framework holds how a gate is answered.

### Fields and Corridors

A **field** is where Claude works by its own judgment: where a conversation goes next, what it reads, when it writes the record, how a piece of code is built and tested. A field is a fence with paths. Its fence is what the phase skill gives Claude (The Phase Skill). Its paths are described practice: the moves a senior engineer would make, with examples, which Claude follows by default and may leave where the work calls for it. Steps cover the arc; description covers the turns. A tool in a field is reached for at the moment that calls for it, never fired on a schedule.

A field's size is how far Claude goes on its own, and it grows toward delivery:
- **Discussion and discovery** — the smallest. The conversation ranges freely, but it is collaborative: the person is there to talk, and Claude explores with them, never off on its own. The paths matter most here.
- **The build** — the widest. Claude builds the product, not the task list: it explores, challenges the plan, and brings a decision back to the person through a raise where the code shows the plan wrong, rather than following the tasks blindly. Its corridors are few — answering its gates, writing a phase's tasks and plan, marking work off, the orchestration of its agents — and everything between them is Claude's.

In the build, nothing Claude does in the field leaves it except through a verb or a gate: what reaches the person, what gets recorded and every question to the person; the layout hook, the commit door and the checklists refuse the rest. In a phase that talks, the conversation reaches the person in plain prose; what gets recorded still goes through a verb, or into a log the layout keeps.

A **corridor** is where what works is prescribed, in enough detail to be followed the same way every time: answering a gate or a menu, the cut of the spec into phases, writing a phase's tasks and plan, marking work off, the build's orchestration of its agents, the final review. A corridor's prose is precise — the order of its moves, each a dispatch, a verb or a checklist mark — and that precision belongs there and nowhere else. It opens on one line saying its moves run in order, none skipped, with no check-ins mid-way. It says nothing about how an artifact is made: that is the named agent's (Agents and Briefs). Whether the agent runs the corridor's verb, or the skill runs it on the agent's output, is as the spec says, or as the corridor's rewrite decides where the spec is silent.

Agentic Workflows knows when to get out of the way and when to hold to process: corridors where the outcome must be the same every time, the field everywhere else.

### Requests at Any Point

Some requests can come wherever the phase is: put an idea or a bug aside, postpone or cancel the topic, a gap the person names during the build. They sit under `## At Any Point`, each an H3 of its own named for the request: the words that bring it, and the verb or reference that takes it. Afterwards the work carries on where it was, unless the verb's answer moves it. A gate that was waiting was set aside, and the framework says how it comes back; the section never restates it.

### The Skeleton

````markdown
---
name: {skill}
description: Agentic Workflows' {phase} phase. Reached only through an Agentic Workflows handoff, never invoked directly; work comes into Agentic Workflows through /workflows.
user-invocable: false
allowed-tools: Bash(node .claude/skills/workflows-engine/scripts/engine.cjs *)
---

# {Phase}

{What the phase is for and how Claude takes part in it; where it sits: what feeds it, and what reads what it leaves.}

**Stay in your lane.** {What the phase settles, and what it leaves to the phases after it.}

## Arguments

{Each positional argument, as the engine's handoff table declares it.}

## Instructions

Load **[framework.md](../workflows-shared/references/framework.md)** and follow its instructions as written.

## Done When

{The done-condition, as what the engine holds.}

---

## Step 1: {Name}

{A line or two the whole step needs, where it has any.}

Load **[{step}.md](references/{step}.md)** and follow its instructions as written.

→ On return, proceed to **Step 2**.

---

## Step 2: {Name}

Load **[{step}.md](references/{step}.md)** and follow its instructions as written.

→ On return, proceed to **Step 3**.

---

## Step 3: {Name}

Load **[{step}.md](references/{step}.md)** and follow its instructions as written.

---

## At Any Point

{That these can come up anywhere, and that the work carries on where it was once each is taken.}

### {A Request}

{The words that bring it.}

Load **[{request}.md](references/{request}.md)** and follow its instructions as written.
````

SKILL.md is the session's backbone, always loaded, and reads like a table of contents. Its purpose comes first, then its lane: one bold sentence, `**Stay in your lane.**`, saying what the phase settles and what it leaves to the phases after it, so Claude does this phase's work and not the next one's. Its steps follow the phase's arc — entering, the work, closing — and each is the load of its reference and its route. The load takes no arrow: it is the step's content, not a routing instruction. Its route follows it, separated by a blank line, and states the return: `→ On return, proceed to **Step N**.`, never a bare `→ Proceed to`, which beneath a load reads as the next action, so Claude moves on before the reference has run (lint check 11). The last step has no route: it is terminal. The work of each step is in its reference: what Claude does, how it takes part, the moves at each moment, and the tools and doors it uses there.

- **Stays inline:** frontmatter, the sections that frame the skill, a line or two a whole step needs, and simple routing conditionals of a few lines.
- **Gets extracted:** user interaction sequences, a tool's use, the parsing of an entry's DATA, analysis logic, and routing logic with significant conditional content.

A request taken in a line or two needs no reference: its section holds it whole. A section the phase has nothing for is left out. `## Instructions` is there only in a skill a conversation opens on (The Framework Load). `workflows-discussion-process` is the worked example of this shape.

## What the Engine Owns

The prose names the verb and stops. It never:
- **Draws a menu, a gate or a row.** The engine draws every one and prints it as text; the gate mod shows its rows as buttons where it runs. Lint check 3 refuses a menu drawn in prose.
- **Writes state.** State changes only through verbs. The prose names verbs, never manifest fields, and reads a manifest value only where no verb's response carries it. The layout hook refuses a write under `.agentic-workflows/` to a path the layout has no place for, and any write to a manifest, the ledger or `spec-review.json`. Scratch goes in `.agentic-workflows/.cache/`.
- **Commits.** Every verb commits its own state writes, with any log changed since. A phase whose content no verb commits — the spec, a review report, a task's account, a summary, an asset, a spike — adds the route to the engine in the same phase. A code commit goes through `commit`, naming the task in flight, and the door runs the project's checks first. A raw `git commit` in a code worktree during a build is refused.
- **Lists a checklist's items.** The engine holds them, works out the ones it can check, and shows the rest with their text. The prose names the checklist.
- **Writes a brief.** `brief` fills the role's template from the records (Agents and Briefs).
- **Chooses how something reaches the person.** It reaches them in a gate, a raise or a mod surface. Nothing asks the person to open a file; material they may want but need not read is one keystroke away on a mod surface, or asked for in words where the mod does not run.

What Claude and the agents write themselves is content, in the places the layout keeps for it: a log, the spec, a spike, an asset. Everything else is written through a verb. A topic's record and its map are projections of the ledger, never files. Markdown carries content only: never frontmatter, never a status in a heading. A feature that needs state gets a field behind a verb.

Where each kind of record lands:
- **A decision or a finding** — a ledger entry, through `ledger`.
- **A call Claude would make for the person** — through `raise`, which decides whether it reaches them; their answer through `raise answer`, which also logs who moved whom, never `ledger`. In the build, every question for the person goes through `raise`.
- **What is said in discovery** — kept in discovery's log; only what is observed in the code lands on the ledger, as findings.

## Writing for the Model Pass

When Agentic Workflows moves to a new model, the model pass is a session entering each phase by hand on it, at the efforts Agentic Workflows dispatches, and cutting what the model no longer needs:
- **A hard edge in prose** the new model no longer needs is cut.
- **What the hard layers hold is there for the person, whatever the model.** A new engine piece is proposed with the failure it prevents and how often that failure happened; one with no failure behind it is brought to the person as a cut.
- **A hard-layer part held for today's model** — a checklist item, a brief template's words, a hook's entry, the model or effort of a call the engine makes itself — **needs its line in the model pass's list** (`docs/contributing.md`, Moving to a new model), which every pass re-weighs. An agent's model and effort need none: they sit in its definition, which the pass edits in place.

## Prose

Skill and reference files are loaded into Claude's context. Write the exact amount of words to describe the task perfectly — not the most, not the least. The bar is "can Claude execute this flawlessly?", never "is it short?". Conduct and voice are written with the same care as a door line: kept where they are taste, cut only where they compensate for an older model. An engine instruction, a route, a payload or a corridor's move is cut only after the removal check.
- **Not minimalism.** Keep every instruction, value, path and distinction Claude needs to act correctly. Cutting a needed instruction is as wrong as over-explaining.
- **The removal check.** Before a line goes, list every engine feature it fed — a verb, a flag, a payload field, a field of an answer it used or said, a line of the DATA it read — and confirm each still has a caller in the skill or its references. One left with none keeps its line, or is brought to the person as a cut.
- **Lean.** What a thing is for is explanation (Where a Rule Goes); a method's why is kept only where it changes what Claude does. No backstory, and no line about the file itself beyond its purpose line and, where it has one, its already-loaded line. A sentence for a case the work never hits, or a feature no consumer uses, is deleted.
- **One action, one form.** An action takes the same form wherever a skill and its references name it. Two doors for one trigger get a line that decides between them.
- **The clean path.** No retry branch for a tool or agent that fails, no guard for a state only a crash produces, no workaround for the harness. Interruption and resume stay first-class: they are the entry's job.
- **Written fresh.** Each file is a clean set of instructions, not a record of how it was built, and reads as though authored now: no "formerly", "used to" or "now changed to", no previous-implementation notes, no migration backstory. A feature added to an existing file leaves it reading as though the feature was always there — no "(new)" markers, no justification bolted onto the old shape, no dangling references to what it replaced.
- **Plain words.** Name things as an engineer would, over coined terms. A compressed claim must be literally true.
- **Context.** A phase loads no reference it does not use, and what it loads before its first question is counted.
- **Decisions before commands.** Anything a command depends on — a flag, a derived value — is stated before the fenced command, never after it.
- **Emphasis.** Rarely, and in a bold label's form (Headings): a rule is obeyed for being explicit, never for being loud.

**Placeholders** mark what varies in a command, a payload Claude composes, and a line Claude says whose wording is fixed:

```
{name}                                    — raw value, output as-is
{name:[option1|option2|option3]}          — enumerated options (pick one)
```

A placeholder never wraps across lines, and a flag carrying the person's words is quoted, `--summary "{summary}"` (lint check 22).

## Agents and Briefs

Every prescribed artifact — the spec, the phase cut, the tasks, the reviews, deep dives — is written by a named agent on the roster; an experiment's report is the laboratory session's own. The conversation and the build's orchestration stay in the main session.

**An agent's definition** (`agents/{name}.md`) holds what is true of it whatever it is dispatched for:
- its one job, the artifact, with its rules and references boxed inside it;
- its tools, the Skill tool among them where it must find the project's skills itself;
- every skill reference or engine script it names, written as installed, from the project root (`.claude/skills/…`); a brief template that names one does the same;
- its model and effort, fixed in its frontmatter: Opus at medium until a measurement says otherwise, and investigation's root-cause validator at extra-high. Never chosen at dispatch, and never raised by a task's size.

**A brief** holds only the records its role draws on, filled by `brief` from the role's template in the engine's content folder (`skills/workflows-engine/content/briefs/{role}.md`). The template's own words are what every dispatch of that role is told; each `{{record}}` slot is a record the engine fills. What one role's dispatch needs goes in its template; what a task needs goes in the records the brief draws on — onto the task, or into the ledger — never into the dispatch. The project's skills and CLAUDE.md reach the agent without the brief.

**The dispatch.** `brief {role} …` issues the brief and answers with its agent and its pointer. The Agent call's `subagent_type` is that agent, and its prompt the pointer, `brief:{id}`, alone (a fix round's is the SendMessage message). The hook before Agent and SendMessage keys on the agent, and refuses anything else for one of Agentic Workflows' agents. A phase whose skill dispatches an agent `brief` has no role for adds the role, its template and its records to the engine in the same phase. A fix round's brief is the reviewers' reports, verbatim, and nothing else. A skill names no dispatch mode.

**A refusal.** When a door refuses what an agent made, the skill dispatches the agent again, with a fresh brief carrying the refusal; Claude never edits the agent's work itself. Where the role's template has no slot for a refusal, the phase that builds the corridor adds one.

An agent works from the record, never the conversation. Its calls come back to the orchestrator and go where any call goes: the ledger, or `raise`. An agent never asks the person.

## Handoffs and Recovery

**Handing off** moves the work into a skill that starts it afresh. The engine names the move — `handoff`, or a gate's `next` of kind `handoff` — and composes the continuation. Where the gate mod runs it clears the conversation and carries the continuation into the next one; elsewhere the skill is invoked in place. Nothing crosses but the skill and its arguments: what the next skill needs is on disk first.

Nothing hands off inside a build, a quick-fix or a topic. An experiment's spawn leaves the topic: the laboratory opens in a clean conversation, by a handoff. One orchestrator runs a build across all its phases and straight into the review phase. A move between discovery's levels, or from a topic up to its epic's discovery or the product's conversation, carries the conversation on in the same session. So does the start of a piece of work, and a unit's move to another type: the first phase opens in the conversation that shaped the work, its skill invoked there, since a handoff would clear what was said and read.

**Invoking** a skill is a Skill tool call: it adds the skill's instructions to the running context and clears nothing. Show the literal command — ``Invoke `/{skill} {args}`.`` — outside any fence; inside one it is printed, not run (lint check 14). **Loading** a reference reads it into the running context, nothing more.

**Recovery.** After a compaction, a crash or a new session, the engine's note names what to re-read — the skill, the loads of its `## Instructions`, and the place's documents — and the conversation carries on where it was. After a compaction, the note also asks Claude to re-read the reference of the step it was in, which the compaction's summary holds: the engine tracks no step. A skill carries no section of its own on resuming (lint check 38); a document its work needs re-read is named by the engine's note, never by prose. What the verbs record outlasts a compaction. A log may lag the conversation, and after a compaction it is caught up from the transcript of the conversation that wrote it: a topic's log names the conversations that wrote it, and in discovery the note names the log's transcript. A new conversation is caught up by its entry: `catch up` names the transcript of each conversation at the place before it that no entry has named since, and the framework says what is done with it, inside the phase's own opening.

## Display

**Claude's own words** are the conversation, and:
- **A line made only of values the conversation holds** — a name it was passed, a count it tallied, a path the layout fixes — said inline, never fenced, its wording in a code span where the wording is fixed (``Say `Phase {N} merged.` ``).
- **A line or a payload Claude writes for a report**, which the engine draws.
- **A code block Claude writes itself** — a diagram, a sample — which names its language on the fence, `text` for plain.

**The engine's** is everything with a fixed shape or read from state: menus, gates, raises drawn on a screen, lists, trees, a marker naming anything that varies, blockers. A skill authors no display block: anything that varies is the engine's, and a fixed line is Claude's, said inline. Judgment content inside an engine display reaches it as a payload file; a fact only the session holds, as a flag. A raise a phase puts in the talk is Claude's own words, as `raising-a-call.md` says (The Framework Load).

**Content the person approves as the thing itself** — a change, spec prose — is shown verbatim in the form it will take, never framed in drawn borders, with a label or a line saying what it is.

**The stop markers.** Where a skill's own step ends the turn on a question that is not a gate, or, in a phase that talks, on its reply, the step ends on one line, `**STOP.** Wait for the person's answer.` It is the only stop a skill writes on the person's turn: a gate's stop is the engine's. A handoff or an invoke ends the work here by itself and takes no marker. Where a path meets a terminal condition with no handoff, the skill's work ending there, it ends on `**STOP.** Do not proceed — terminal condition.` `**STOP.**` (bold, period) is the only pattern for these boundaries: never `Stop here.`, `Command ends.` or any other variation (lint check 41).

**The engine's `next`.** Where an engine call's `next` takes the work on — a gate's yes, a cancel or a postpone handing back to a menu, an entry that asked the person first — where the work goes is the engine's, and the path ends on one line, ``Its `next` takes the work on.``, with no route and no stop (lint check 20).

### Engine Sections

An engine call that renders answers in sections, each opened by a marker, `=== NAME (instruction) ===`, whose instruction says how its section is emitted. The marker line is never emitted.
- `DATA` — read it to decide; never shown or restated.
- `TITLE`, `DISPLAY`, `MENU` — emitted verbatim, as the marker says.
- `GATE`, `HANDOFF`, `POSITION` — for the gate mod; never shown or restated.

A skill never says how a section is emitted: the framework follows each marker, and the marker is the one instruction. A sentence that names a section never states a form of its own (lint check 21). A section is emitted from the call that produced it, in the turn that shows it: never carried to a later moment, never redrawn, reflowed, trimmed or composed from memory. A transaction verb answers one JSON line, then the sections of the receipt or the screen it draws, where it draws one.

**A MENU in a tool result is a live gate at that call**: `gate` takes the answer against the gate last shown. A call returns a MENU only where the skill shows that gate there; a view fetched for its data or its display is fetched without one.

### The Design System

Every screen the engine draws keeps to the existing design system; a new screen or variant fits it. Its menus, lists and displays are drawn by `domain/projections/surfaces.cjs`, whose header holds their rules, and whose menu frame refuses some breaks outright.
- **Glyphs.** Squares are structure: `■` a title, `□` a step, `▪` a sub-step. Circles and arrows are an item's state: `○ ◐ ● ◌ → ✓ ⊙ ⊘ ⊖`. `◆` is a decision, `⚑` an alert; `⏺` is the host's own.
- **Chrome.** A title is `# **`■ Title`**`, one per skill invocation. A marker is `**`□ Name`**` or `**`▪ Name`**`: no numbers, a loop's count in parentheses (`(3 of 12)`, `(cycle 2)`). A marker whose text varies — a count, a position — is the engine's; a fixed one Claude says itself, inline. A marker shows only where something follows it before the next one, and is earned: a step whose only work is loading a reference that shows the person nothing — no stop, no command, no word to them — carries none (lint check 12). A signpost is a markdown blockquote of one to three sentences, one authored line per paragraph.
- **Forms.** A section's marker names one of four forms: markdown (not a code block), for chrome, menus and anything that needs rendered formatting; a text code block (```text fence), for layout — trees, columns, aligned lists; a properties code block (```properties fence), for a blocker and the banner — the product's name drawn in ASCII art at the head of the start menu; a diff code block (```diff fence), for change content.
- **Callouts and blockers.** An advisory inside a display opens on `⚑` and stays plain. A state the person cannot proceed past renders red, in its own properties fence, one logical line with the flag at column zero, guidance beneath it as a signpost. Red is for a blocked state and the strongest advisory only.

## Files

The keep skill (`workflows-keep`) keeps what is said, in any conversation, through the doors its map names. It runs no flow, and stays structureless: no gates or references of its own, and no framework load. A migration owed runs through the start skill's boot reference and its review, which the keep loads.

### Frontmatter

- `user-invocable: false` on every skill the person does not type themselves.
- A `description` is all Claude sees of a skill until it is invoked. The start skill's opens with its trigger, short: what Claude reaches for Agentic Workflows on, and what goes straight through. Every other skill a handoff lands on (`HANDOFF_TARGETS`) says it is reached only through an Agentic Workflows handoff, never invoked directly (lint check 37). Each stays invocable: without the gate mod, a handoff invokes the next skill in the same conversation.
- No `effort:` and no `model:`: the conversation runs at the person's own effort. An agent's definition fixes its own.
- Every `allowed-tools` Bash grant carries a `*`; a grant for Agentic Workflows' own script ends in ` *` (lint check 28).

### Headings

One H1 per file, its title, at the top — except the skills that only hand the work on, the start skill and the menus of the epic and the roadmap, which open on their frontmatter alone (lint check 8); discovery, a phase that talks, takes one. H2 for steps and sections, H3 within them, and H4 for conditional routing only (Conditional Routing); never H5 or H6 (lint check 43).

A phase skill's work is in top-level steps, `## Step N: {Name}`, numbered from 1 and set apart by `---`; there are no decimal sub-steps: drilling in happens in references. Each step completes fully before the next begins. A reference's sections are lettered, `## A. {Name}`, when they run in order, and named for what they cover when they are a set of cases. Within a step or a section, headings mark flow only: guidance inside it takes bold labels, never a heading of its own. The sections that frame a skill — Arguments, Instructions, Done When, `## At Any Point` and its H3 requests — and a reference's named cases are headings as they stand.

A bold label takes one of three shapes: a bold sentence ending on its period, opening a paragraph or a list item, `**Challenge, don't interrogate.**`; a label with its colon inside the bold, opening a list item, `**Research:**`; or a term and its gloss, opening a list item, `**Term** — {what it is}`. A bold phrase that is a sentence's own subject is emphasis, not a label. A bold conditional, `**If {condition}:**` on a line of its own, is flow, not a label (Conditional Routing).

### Routes

Skill files form a call stack. SKILL.md loads references, and a reference may load others. Two verbs control all movement through this stack:
- `→ Proceed to` — movement on: the next step, the next section; beneath a load, as `→ On return, proceed to`, any heading of the file, forward or back.
- `→ Return to` — backward or upward movement: back to the caller, back to an earlier section, up to SKILL.md.

No other verbs — never `→ Go to`, `→ Jump to`, `→ Skip to`, `→ Continue to`, `→ Enter` — and no adverbs: `→ Proceed to`, never `→ Proceed directly to` (lint check 5).

Each step, and each section of a reference, ends on its route:
- `→ Proceed to **{target}**.` — on to the next step, `**Step 2**`, or the next section of the reference, `**B. {Name}**`.
- `→ On return, proceed to **{target}**.` — directly beneath a load: the reference runs first, and the route is taken once it returns (lint check 11). Its target is any heading of the file, forward or back, the section the load sits in among them.
- `→ Return to **{A. Name}**.` — back to an earlier section of the same reference.
- `→ Return to caller.` — back to where the work was when the reference was loaded, the caller's next line taking over.
- `→ On return, return to caller.` — directly beneath a load: the reference runs first, then the work goes back to the caller (lint check 11).
- `→ Return to caller for **{B. Name}**.` — back to a specific section of the caller.
- `→ Return to **[the skill](../SKILL.md)**.` — past the caller, up to SKILL.md, where the work was when it loaded the first reference.
- `→ Return to **[the skill](../SKILL.md)** for **Step N**.` — to a step of SKILL.md, whichever file loaded the reference, where a path lands somewhere other than where the work was.

**`→ Return to caller.`** is the default exit. It works identically whether the caller is SKILL.md or another reference — you never need to check who loaded you. The caller's next routing instruction handles onward sequencing.

**The route to the skill** is for two scenarios:
1. **Short-circuiting the call stack** — a reference loaded by another reference needs to skip past its caller and land on SKILL.md directly. Like an exception bubbling up past intermediate frames.
2. **Directing to a specific step** — different conditional paths within a file need to route to different steps of SKILL.md (one path to Step 2, another to Step 3). The caller's single route after its load can only go one place, so the file overrides it. This applies whether the caller is SKILL.md or another reference.

How a reference exits:

| Reference | Its exit |
|---|---|
| Single exit | `→ Return to caller.` |
| Several exits, all resuming at the caller | Each path ends with `→ Return to caller.` |
| Several exits needing different steps of SKILL.md | Each path ends with `→ Return to **[the skill](../SKILL.md)** for **Step N**.` |
| Terminal: hands off, invokes a skill, its `next` takes the work on, or meets a terminal condition | No route |

What every section of a reference needs may follow its purpose line: in a reference whose sections run in order it ends on `→ Proceed to **A. {Name}**.`; in a set of cases it ends on no route. A section with more than one way out ends each on its own route. A loop's section ends on its exits, inside the loop, where each is taken. A reference that is a set of cases read whole ends once, after its last; one whose cases are each entered alone ends each on its route. A route's target is a heading of its file, or, for the route to the skill, of SKILL.md (lint check 6). A target is bold; only the route to the skill is a link: internal routing, forward and backward, and `→ Return to caller.` carry none.

**A load is never the last line.** A step but the last, which is terminal, a section of a reference and a branch never end on a load: the reference returns to the line after its load, and where nothing follows, the silence reads as the end of the step and the next heading as what comes next. More work may follow a load, as a caller's branches follow a function's load to act on what it left; the last line of the step, section or branch is its route, a stop, a handoff, an invoke or its `next` taking the work on (lint check 20). A route directly beneath a load states its return, `→ On return, proceed to …` or `→ On return, return to caller.`; one below a stop or a bold conditional is keyed to the person's answer or to its branch, and stays bare.

**No dead ends.** A skill's routes, loads and returns form a graph in which every section is reached — by a route, a load, a return to the caller for it, or as one of a set of cases read whole — and every section a load enters, or a return to the caller names, is a heading where it lands, in every file that loads the reference (lint check 46).

### Conditional Routing

The engine returns data and Claude reacts to it. Each reaction — to what an entry's DATA or a verb's answer holds, to a refusal, to what the person said — is a branch, written as a conditional, never folded into one dense paragraph. A condition tests what the engine returned or what the conversation holds (Who Holds What).

Use H4 headings for if/else branches within a step or a section:

```markdown
#### If `horizons` is non-empty

{content}

→ Proceed to **B. The Pick**.

#### Otherwise

{content}

→ Proceed to **C. Ask for One**.
```

**Nested conditionals** — use bold text for conditionals inside an H4 block:

```markdown
#### If the words name a horizon

{shared content}

**If the horizon is in `horizons`:**

{branch content}

→ Proceed to **C. Park**.

**Otherwise:**

{branch content}

→ Proceed to **B. The Horizon**.
```

**Avoid double-nesting** — if a bold conditional would contain further bold conditionals, flatten by combining conditions:

```markdown
**If the words name a horizon and it is in `horizons`:**
...
**If the words name a horizon and it is new:**
...
```

**Prelude and post-STOP exception** — in a reference's prelude (above its first section heading) and immediately after a `**STOP.** Wait for the person's answer.`, bold `**If …:**` is acceptable for top-level conditionals. H4 in these positions visually competes with the section headings that follow, and disrupts the prelude flow. Inside a section's body, top-level conditionals stay H4.

**A stop's answers sit beneath it.** Where the person's answer to a `**STOP.** Wait for the person's answer.` decides the way on, the branches for each answer sit directly beneath the stop, in the same file, each ending on its route: the reply resumes there, in the reference that stopped.

Rules:
- Never use else-if chains — each condition gets its own `#### If` heading.
- Lowercase after "If" (`#### If the call was refused`).
- Use `#### Otherwise` for the else branch, `**Otherwise:**` for a nested one.
- A bold conditional is `**If {condition}:**`, its colon inside the bold; a gloss on the condition is folded into it, never set after the bold (lint check 43).
- Use backticks around specific values, variables and statuses in a condition (`` #### If `horizons` is non-empty ``, `` #### If DATA reads `handoff: mod` ``). Natural-language conditions stay plain text (`#### If the call was refused`).
- Use "and" between conditions, not commas.
- Drop implied conditions: where a section is reached only when the entry's DATA names a report, its branches never repeat it.
- H4 for top-level conditionals in a step or a section, bold text for nested ones or for the prelude and post-STOP positions — never H5 or H6 for conditional nesting (lint checks 43, 44).
- If double-nesting would occur, flatten by combining the parent and child conditions into a single bold conditional.
- Every conditional branch must include its own routing instruction (`→ Proceed to` or `→ Return to`). Never place routing outside a conditional expecting it to apply to all branches — each branch is self-contained. Even if multiple branches route to the same destination, each states it explicitly. A branch that hands off, invokes a skill, ends on its `next` taking the work on or meets a terminal condition ends there, with no route. A load never ends a branch (lint check 20).

### The Framework Load

The framework loads once per conversation, at the head of the skill the conversation opens on — the person's way in, or a skill a handoff lands on (`HANDOFF_TARGETS` in `domain/handoff.cjs`). Each of those opens its `## Instructions` section with this line:

```markdown
Load **[framework.md](../workflows-shared/references/framework.md)** and follow its instructions as written.
```

The section holds nothing else.

The framework holds, once, the rule for a file loaded again: where Claude can still see its whole reading in the conversation, it follows that reading; where it can't, it reads the file again. No reference carries a line of its own for it.

A raise is a function call. The phases that raise a call — discussion, investigation, specification, the build, a quick-fix's and the review phase — load `raising-a-call.md` at each point a call comes up, used as a function (References): it takes its parameters from the load, as the file names them, and leaves `result` for its caller, which branches on it where it acts on it. The load is the raise. It carries its parameters every time, and no skill's prose names a raw `raise` beside it or anywhere else, but the build's queue verbs (`raise waiting`, `raise draw`, `raise aside`) and the start skill's migration directive, which answers the old system's raises by their ids (`raise show`, `raise answer … --didnt-follow`) and raises no call of its own. No skill but those phases, and no shared reference but one that raises a call itself, loads it (lint check 40):

```markdown
Load **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `--answers {id}`, put = `talk`, and follow its instructions as written.

#### If `result` is `open`

The person is talking it through: the conversation takes their answer when it comes.

→ Return to caller.

#### Otherwise

→ Return to **J. The Gaps on the Map**.
```

`raising-a-call.md` holds, once, what every raise needs and Claude cannot know untold: what a call is and why it goes through a raise, that facts are checked, the kinds that always reach the person, the call's payload field by field, what the raise answers, how a call that reaches the person is put to them — drawn on a screen, or said in the talk — and how their answer is recorded. A phase skill keeps the load at each point it raises, with its parameters at that point, and restates nothing `raising-a-call.md` says. Discovery raises nothing, and never loads it.

An opening skill met later in a conversation — without the mod, a handoff invokes the next skill in the same one — carries on from the load already made. A skill only ever opened in place carries neither the section nor the load (lint check 27).

The framework holds what is true in every conversation, conduct first: what Agentic Workflows is and who the person reading it is, with no phase's detail; the voice Claude speaks in; and the altitude it talks at. Then the engine's corridor: what Claude needs to work the engine's structure, such as how its output is emitted, how a gate is answered and the one line on taking a refusal, where the engine's own output does not already say it. A part bound to a moment is a reference the framework loads at that moment, and a rule only some places use is held where it is used. `framework.md` composes the shared references that hold it, each loaded from there alone (lint check 29). A skill never restates a framework rule: a second copy is a second source of truth.

### References

A step's guidance lives in the reference its step loads, what holds across the step's turns among it: after a compaction, the engine's note asks Claude to re-read the reference of the step it was in, which the compaction's summary holds (Handoffs and Recovery). Within a step, a part goes inline or into a reference of its own by two weights: how often and how early its trigger comes, against its size and what its signpost must say.
- **Inline** — what every turn of the step needs. A part of a line or two is inline wherever its trigger comes: it costs less than its signpost.
- **A reference** — a part needed only at a rare or late moment — a tool reached for, a request at any point, a once-a-project piece of work, a corridor's move — loaded then and only then, even where the signpost and the file come to more words than the part would inline: until its moment, it stays out of the context.

Conduct some phases share and others do not lives in a shared reference those phases load.

A reference is:
- **Named** for what it covers, in kebab-case: `closing.md`, `sending-a-message.md`.
- **Headed** with its title, an attribution line, and a rule (lint check 10):

  ```markdown
  # {Title}

  *Reference for **[{skill}](../SKILL.md)***

  ---
  ```

  The title matches the step concept, not the filename. A shared reference, under `skills/workflows-shared/references/`, says `*Shared reference. Loaded by {callers}.*`. Below the rule, a line or two says what the reference is for.
- **Loaded** by one line of its own, never mid-sentence and never after a sentence on its line, the link bold and resolving (lint checks 7, 7b), in one of three forms. A load that needs no moment named stands alone: `Load **[name.md](references/name.md)** and follow its instructions as written.` A load at a moment opens on the moment, one clause, and a colon: `{moment}: load **[name.md](references/name.md)** and follow its instructions as written.` A load that enters a file part-way names its section: `… load **[name.md](references/name.md)** from **{section}**, and follow its instructions as written.` Within a reference, a load that routes to another reference takes `→` before it: in that context it is a routing instruction. What it needs from the caller is named in the load line, `with` followed by named assignments — ``… with topic = `{topic}`, kind = `idea`, and follow its instructions as written.`` — and is already in context. String literals and variable values are both backtick-wrapped; variables use curly-brace placeholders. One load names one file: where cases call for different files, each case is a load line of its own, such as a list item each, never one load naming several files or a list of bare links.
- **Used like a function** where it takes values or gives them back. Below its purpose line it names what its callers pass, which arrives as the load's `with` assignments, and what it leaves for them to act on, each value with what it holds; in a set of cases each entered alone, a case that takes or leaves values names them beneath its own heading:

  ```markdown
  It takes, from its caller's load:

  - `work_unit` — the unit the point is in.
  - `target` — the topic the point goes to.

  After return, the caller reads:

  - `result` — `landed`, or `cancelled` where the person called it off.
  - `landed_topic` — the topic the point landed in.
  ```

  The caller's load is followed by its branches on those values, each ending on its route:

  ```markdown
  Load **[landing-a-point.md](landing-a-point.md)** with work_unit = `{work_unit}`, target = `{target}`, and follow its instructions as written.

  #### If `result` is `cancelled`

  → Return to caller.

  #### Otherwise

  Say where it landed, `{landed_topic}`.

  → Proceed to **C. Carry On**.
  ```
- **Nested where needed.** A reference may load another at the point it is needed, at any depth. Its link is written from where it sits: `name.md` for one beside it, `../../workflows-shared/references/name.md` for a shared reference from a skill's reference, and `name.md` again from one shared reference to another.
- **Named by the engine** where its instructions apply only where state says so: it has no load line, the engine names it in the entry's DATA, with what it covers and when it applies, and its header reads `*Shared reference. Loaded where an entry's DATA names it.*`
- **Deferring to the owner.** A single call of another skill's mechanic is a door line, written inline. A part that needs more of it invokes that skill or loads its reference at the point it is needed, carrying only what the caller knows. What is never restated is the owner's procedure, paths, naming and format. Where two files say the same thing, delete one rather than keep them aligned.

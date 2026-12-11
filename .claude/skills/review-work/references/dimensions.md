# Review Dimensions

One finder agent per dimension. Each agent gets its dimension's checks
verbatim, the file and commit scope, and the design source.

The prose dimensions are **A–E**; the soul dimensions, **I–K**, check a
skill against the session it was designed to run. Pick the dimensions the
diff can actually violate — a change that touches no code does not need
**F** or **H**; a change that touches no skill prose does not need **A–C**
or **I–K**. When in doubt, dispatch it.

---

## A. Convention adherence

Read **CLAUDE.md and CONVENTIONS.md in full** before reading the diff —
CLAUDE.md for the standing rules of working on this repository,
CONVENTIONS.md for skill authoring. CONVENTIONS.md is dense, exact, and
frequently updated; pattern-matching from sibling files has repeatedly
shipped silently non-compliant work.

**Rule by rule, never from memory.** Run the conventions lint first
(`node --test tests/scripts/test-conventions-lint.cjs
tests/scripts/test-route-graph.cjs tests/scripts/test-load-checks.cjs
tests/scripts/test-raise-checks.cjs`) and take its failures as found. Then
walk CONVENTIONS.md section by section, and hold every file in scope to
each rule in turn, quoting the rule beside the breach. The lint decides the
mechanical half of a rule; the read is for the half it cannot decide —
whether a paragraph is a branch folded into prose, whether a stop is the
right kind, whether a load is at its moment.

The rules the read checks, each against its section of CONVENTIONS.md:

- **The backbone** — SKILL.md opens on its purpose: what the phase is for
  and where it sits; then its lane, `**Stay in your lane.**`, what the
  phase settles and what it leaves to the phases after it. Then its steps,
  each the load of its reference and its route, separated by `---`,
  numbered from 1, each completing before the next begins; and the
  requests at any point. What stays inline and
  what is extracted follows the two lists under The Skeleton: a user
  interaction sequence, a tool's use or routing with significant
  conditional content left in SKILL.md is a finding.
- **The load directive** — no arrow before a step's load (it is the step's
  content); `→` before a load inside a reference (there it routes); a load
  opens its own line, standing alone or after its moment, one clause and a
  colon, never after a sentence on the same line; one load names one file;
  the link bold and resolving.
- **"On return" beneath a load.** A route directly beneath a load opens on
  `On return,` — `→ On return, proceed to **…**.`, to any heading of the
  file, forward or back, or `→ On return, return to caller.` — never a
  bare route, which reads as the next action and lets Claude move on
  before the reference has run. A route below a stop or a bold
  conditional is keyed to the answer or the branch, and stays bare.
- **A load is never the last line of a branch, a step or a section.** More
  work may follow it, as a caller's branches follow a function's load to
  act on what it left; the last line is a route, a stop, a handoff, an
  invoke or ``Its `next` takes the work on.``. A branch whose last line
  is a load falls through into the next heading when the reference
  returns.
- **Parameters.** A reference that takes values names them below its
  purpose line (`It takes, from its caller's load:`), and what it leaves
  (`After return, the caller reads:`), each with what it holds. Every load
  of it passes them with `with name = \`{value}\``; the caller branches on
  what comes back, each branch on its route. A value the reference uses
  that no caller passes, a value passed that it never reads, or a value it
  leaves that no caller acts on is a finding.
- **The conditional form.** Each reaction to what the engine returned, a
  refusal or what the person said is a branch — `#### If {condition}` and
  `#### Otherwise` at the top level, bold `**If …:**` nested, at the
  prelude or straight after a stop — never folded into a dense paragraph.
  Two levels only, a third flattened by combining conditions; no else-if
  chains; lowercase after "If"; values, variables and statuses in
  backticks; "and" between conditions, not commas; implied conditions
  dropped. Every branch carries its own route, even where several share a
  destination; a case added is a block added, never a paragraph rewritten.
- **Stops.** `**STOP.** Wait for the person's answer.` only where a
  skill's own step ends the turn on a question that is not a gate, or, in
  a phase that talks, on its reply;
  `**STOP.** Do not proceed — terminal condition.` only where the work ends
  with no handoff; where an engine call's `next` takes the work on, the
  path ends on ``Its `next` takes the work on.``, never a stop or a route.
  A stop invented where the work should carry on, or a gate's stop written
  in prose, is a finding. **A stop's answers sit
  beneath it**: where the reply decides the way on, the branch for each
  answer is directly below the stop, in the same file, each on its route.
- **Routes.** Two verbs, `→ Proceed to` and `→ Return to`, no others and
  no adverbs. Each step and each section of a reference ends on its route.
  The exit fits the table under Routes: `→ Return to caller.` is the
  default; the route to the skill only for its two scenarios (short-
  circuiting the call stack, directing to a specific step). Targets bold;
  only the route to the skill is a link.
- **Reference structure.** The header (title, attribution line, rule); the
  title matches the step concept, not the filename; the name kebab-case
  for what it covers. **The purpose line**: below the rule, a line or two
  saying what the reference is for. Sections lettered (`## A. {Name}`)
  where they run in order, named where they are a set of cases; within a
  section, headings mark flow only and guidance takes bold labels, in one
  of the three shapes Headings allows.
- **Progressive disclosure.** Nothing loaded before its moment; no
  inventory of tools or doors set apart from the moments that call for
  them; inline or a reference by the two weights under References; a phase
  loads no reference it does not use. A shared reference is loaded once,
  at its moment, and runs: one loaded as background and then walked again
  by its caller, or a file Claude must read pointed at with "see" instead
  of loaded, is a finding.
- **The session first** — a phase skill says how its session goes before
  its tools: what the phase is for, how Claude takes part, the steps of its
  arc, the loop between turns, and the moments that call for each tool and
  door. Then it fences its field (which phase and piece of work, what it is
  for and where it sits, its tools, what it records, its verbs, its hard
  edges) and gives its corridors' moves, each corridor opening on its one
  line that its moves run in order, none skipped. An inventory set apart
  from the moments that call for its tools or doors, such as a section up
  front of what is available, is a finding; a list inside the step where
  those moments come, each entry giving its tool with the moment that calls
  for it, is not. A counter-rule added to fix a behaviour is a finding too:
  the fix deletes the prose that caused it.
- **Plain, headed prose.** Short sentences; each section does one job; no
  packed clauses. A line Claude could read two ways is a finding: an
  ambiguity costs thinking on every turn that meets it.
- **Prose economy** — the exact words to describe the task perfectly. The
  why cut where the what suffices, and no instruction, path, or
  distinction the agent needs removed in the name of brevity. Examples are
  load-bearing: an example trimmed from a rule to save words is a finding.
- **Emphasis.** Rare, and in a bold label's form. CRITICAL and IMPORTANT
  markers, capitals and heavy warnings compensate for an older model and
  are findings; taste — conduct, voice, named moves — is kept.
- **Explanation** — a skill explains what Claude cannot know untold: what
  its phase is and where it sits, what each record, tool and door is for
  and who reads it. What Agentic Workflows is belongs to the framework's paragraph,
  never to a skill. A missing explanation is a finding; a method's why is
  kept only where it changes what Claude does.
- **Removal** — conduct and voice are kept where they are taste, and cut
  only where they compensate for an older model. A removed engine
  instruction, route, payload or corridor move is a finding unless every
  engine feature it fed still has a caller, or the cut was brought to the
  person (the removal check). A door line is complete: form, stdin payload,
  quoting, and any answer field the skill uses or says.
- **One action, one form** — an action takes the same form wherever a
  skill and its references name it, and two doors for one trigger get a
  line that decides between them.
- **Refusals** — a refusal is the framework's to take. A door line that
  restates the framework's refusal line is a finding; one adds to it only
  where the way on is not the one the refusal names.
- **The framework load** — `## Instructions` holds the framework's load
  and nothing else, only in a skill a conversation opens on;
  `raising-a-call.md` loaded as a function at each point a call comes
  up, with its parameters at that point, its caller branching on what it
  leaves where it acts on it; no raw `raise` beside it or anywhere in a
  skill's prose but the build's queue verbs and the migration directive's
  answers to the old system's raises, and no load of it in a skill
  that never raises; no framework rule restated in a skill.
- **Presentation register** — the line between what Claude says to the
  person and what it writes into the record: the conversation in Claude's
  own words, a record's content in the shape its place keeps.
- **Display** — who draws what: the engine's sections and their markers,
  and the design system — glyphs, chrome (titles, markers earned, signposts),
  forms, menus, lists, callouts and blockers. A skill authors no display
  block; decisions are stated before the fenced command that depends on
  them.
- A tool a driver wraps is named **only** in the places CLAUDE.md's Tool
  Names allows. Anywhere else is a violation.
- No convention invented for the occasion. This project is mature and
  usually already has one. Where a genuinely new pattern seems needed, that
  is a finding for the user to agree, not a decision to make in the diff.

**July's rules behind today's.** The structural rules of the skills before
the engine (`git show e4869c14a^:CONVENTIONS.md`) are followed wherever
they still apply, and CONVENTIONS.md is meant to hold them; their display
rules are the engine's now. Read July's Structural Conventions and Skill
File Structure against today's file. A July structural rule today's file
does not carry, and `design/soul.md` does not retire, is a finding against
CONVENTIONS.md, brought to the user with July's text quoted.

## B. Historical artefacts and meta-information

Skill and reference files are instructions Claude executes, not a record of
how they were built. Every file must read as though authored fresh, right
now, with the current behaviour the only behaviour it has ever had.

- Historical references — "formerly", "used to", "previously", "now
  changed to", "this replaces", "no longer", "as of", "renamed from".
- Change markers — "(new)", "(updated)", "note:" additions explaining that
  something changed, rationale bolted on to justify a shape against its
  predecessor.
- Migration backstory and changelog narration inside instruction prose.
- Dangling references to what was replaced — a pointer to a deleted
  section, a removed file, a renamed step, a retired manifest field, or a
  behaviour that no longer exists.
- Stale vocabulary a rename missed — the old term surviving in prose,
  headings, examples, engine strings, test fixtures, or golden snapshots
  while the code moved on.
- Commentary addressed to a human reviewer rather than to the executing
  agent.
- Guard piles: defensive prose stacked to protect against the old
  behaviour, where the new design already makes the case impossible.

## C. Routing, reachability, and dead ends

Walk the prose as a graph and prove every path terminates somewhere real.
The route graph's lint (`tests/scripts/test-route-graph.cjs`) decides
targets and reachability; run it, take its failures as found, and spend
the read on what it cannot decide.

- Every `Proceed to`, `Return to`, and load target exists and is spelled as
  the destination writes itself, the step a route to the skill names among
  them.
- Every section has at least one inbound edge. Unreachable prose is a
  finding regardless of how correct it reads.
- Every path ends on a route, a stop, a handoff or an invoke — every step,
  section and branch — and a `→ Return to caller for **X**` resolves in
  every file that loads the reference.
- Every branch set covers its cases, first-match-wins ordering intact, no
  gap where none of the conditions hold. Where branches test a value the
  engine returns, the set covers every value it can return.
- Every gate has an exit on each answer, including the refusal and the
  ambiguous answer.
- Every loop has a termination condition that the loop body can reach, and
  passes through the person's turn: no loop runs without them.
- A step reached from two callers reads correctly for both — a section
  edited for one entry path is the classic way this breaks.
- No step whose only exit is back into a step that routed to it.

## D. Behaviour, regressions, and the agreed design

Compare against the design source, not against plausibility.

- Everything agreed is implemented; nothing implemented was not agreed.
- Nothing removed silently. A capability, branch, option, or guard that
  disappeared from the diff without being discussed is a finding.
- Changes are additive or strictly better. A change that keeps behaviour
  identical is fine; a change that narrows it needs to have been agreed.
- No unexpected breakage in a surface the change was not aiming at.
- Ambiguities and false paths — instructions an agent could reasonably
  execute two different ways, and instructions that describe a path the
  system cannot take.
- Behaviour that only works because of a coincidence — an ordering, a
  leftover field, a default that happens to be right.

## E. Cross-surface consistency

A change lands in one place and is owed in several. Enumerate them.

- Prose in every skill and reference that names the changed thing, not just
  the one edited — the shared references and the framework among them.
- The prose surfaces beside the skills: each menu's help
  (`skills/workflows-engine/scripts/domain/projections/{menu}.help.md`), the
  walkthrough and its reference cards
  (`skills/workflows-engine/content/walkthrough/`), the brief templates
  (`skills/workflows-engine/content/briefs/`), the agents' definitions
  (`agents/`), and the glossary
  (`skills/workflows-shared/references/glossary.md`).
- Engine code, its render surfaces, and the strings it emits.
- Tests, fixtures, goldens, and the pipeline simulation.
- The conventions lint, where the change alters a rule it holds: the check
  moves with the rule, citing its CONVENTIONS.md section.
- Migrations, where the change moves stored state.
- README, `docs/`, and CONVENTIONS.md, where the change alters what they
  document — CONVENTIONS.md's worked example among them, where the skill it
  names changed; `docs/engine/commands.md` and the module headers where it
  alters an engine contract. Documentation is owed where the user's primary
  action lives.
- CLAUDE.md's map — The System and the gates under Tests — where the change
  adds, renames or removes a path, a skill, a phase or a gate it names.
  Beyond the map, CLAUDE.md never describes system behaviour — a change
  that writes its behaviour there is a finding.
- Terminology consistent across all of the above, in both directions: the
  new term everywhere it is owed, and the old term nowhere.

## F. State, engine, and gate contracts

- State is engine-owned. Durable state in the work-unit manifest, ephemeral
  session machinery in the per-topic cache `state.json`. No state in
  frontmatter, none encoded in prose or headings, none in a file marker.
- Every manifest field the prose reads or writes exists in the engine's
  field surface, at the right access level for its dot-path depth.
- Every engine verb invoked exists, with the arguments and the response
  shape the prose then consumes.
- Values that zsh would interpret are single-quoted in every documented
  call.
- No prose says whether a gate stops: the engine decides, a process gate
  learned from the trust log.
- Migrations read and write `manifest.json` directly and never call
  `engine manifest`. A shipped migration is repaired by a new numbered
  migration, and improved in place only as CLAUDE.md (Migrations) allows.

## G. Test and gate coverage

- The pipeline simulation is updated for any new engine verb, changed prose
  call sequence, new phase ordering, or new manifest field. A red
  simulation is a decision to make, never something to paper over.
- A test lands alongside any change to engine scripts (the knowledge
  base's among them), adapters, migrations, or the gate mods
  (`skills/workflows-gates*/`, whose gate is `npm run test:mod`).
- New `.cjs` migrations have a matching node:test suite, registered in
  `package.json`, covering happy path, skip, idempotency, content
  preservation, and every defensive guard.
- A golden moved by the change is rewritten in the same change, its new
  render read against the design — never a failure's actual output pasted
  in unread (`tests/README.md`, Goldens).
- Where a finding in any other dimension describes a failure the gates
  would not have caught, the missing case is itself a finding.

## H. Code structure

The code surfaces carry established conventions of their own — the engine's
two rings, the knowledge subsystem, the migrations, the tests. Read
`skills/workflows-engine/SKILL.md` before the diff; it is where the
architecture is stated.

**Layering.** Kernel is mechanism and the manifest's on-disk contract;
domain is the workflow ontology. Code sits in the ring that owns it —
workflow semantics leaking into `kernel/`, or render mechanism
reimplemented in `domain/`, is a finding.
Derivations may require reads; never the reverse.

**Single home.** Each mechanism exists once. The wrap budget lives in the
render kernel so a gutter-overflow bug can exist in only one place; every
manifest writer flows through `manifest-io.cjs` for its read, its atomic
write, and its lock; `manifest-schema.cjs` is the sole vocabulary of legal
work types, phases, and statuses. A second implementation of any of these
is a finding even when it is correct today.

**Reuse over reimplementation.** A derivation, read, or projection that
already exists in the domain is called, not rewritten locally. Two functions
computing the same thing from the same state will diverge.

**Doors and directions.** Skill prose reaches the engine through the CLI
alone. `DATA` is for reasoning and is never displayed; `DISPLAY` and
`MENU` are emitted verbatim and never parsed for a decision. Anything
parameterised or state-branching renders in code, not in prose. The engine
never parses markdown artifacts to populate a render — address-backed
values are JSON state, judgment content is a validated payload file.

**Locking and ordering.** Every load → mutate → save holds the manifest
lock. Knowledge syncs and commits run after the lock is released, never
inside it.

**Failing loudly.** Bad input fails where it is detected rather than
producing a silently wrong result — the width primitive throwing on an
impossible gutter is the pattern. Look for swallowed errors, empty catch
blocks, and defaults substituted for a value that should have been an error.

**Types.** JSDoc annotations are real contracts here — `checkJs` and
`strictNullChecks` are on. A new export without them, or an `any` widening
that hides a nullable, weakens the one mechanical check this code has.

**Migrations.** Read and write `manifest.json` directly, never through
`engine manifest`. Outcome is signalled only through `reportUpdate` and
`reportSkip` — never stdout. Idempotent; a shipped migration is edited in
place only as CLAUDE.md (Migrations) allows.

**Knowledge.** The knowledge base is engine modules — mechanism in
`kernel/knowledge/`, the workflow side in `domain/knowledge/` — reached by
skill prose through one door, `engine knowledge`, and by the transactions
in process. Only the verbs whose job is talking to the embedding provider
wait on it: a transaction or boot that waits on embedding, or a second
home for the indexed artifacts, the terminal statuses or the store's file
names, is a finding.

**Dead weight.** Code the diff orphaned — an export nothing imports, a
branch nothing reaches, a parameter every caller passes the same value for,
a helper left behind by the change that replaced it.

## I. July's shape

A skill starts from the shape the skills before the engine gave each
moment, with Agentic Workflows' mechanisms woven into the moment where their July
equivalent lived. Read `design/soul.md` §4 (July's shape, Agentic Workflows woven in)
first.

The sources: July's skill, `git show e4869c14a^:skills/workflow-{phase}-process/…`,
its entry skill (`workflow-{phase}-entry`) where it had one, and its shared
references under `skills/workflow-shared/references/`; the
Agentic Workflows skill the rewrite replaced, at the commit the caller names, only to
recognise what was carried over from it.

For every step and section of the skill:

- Name its July counterpart — the step, section or rule that handled the
  same moment — and compare the shapes: when it happens, in what order,
  what the person experiences, what Claude judges and what is prescribed.
- **A shape carried from the pre-rewrite Agentic Workflows skill where July had its
  own is a finding.** Say which July shape it should follow, quoting both.
- **A mechanism bolted on is a finding**: an extra step, section or
  ceremony July's moment did not have, where the Agentic Workflows mechanism (a raise,
  a ledger entry, a map state, a mailbox, an experiment, the checklist)
  should live inside the moment its July equivalent held.
- **A July moment with no counterpart** is either lost on purpose — a
  ruling in `design/soul.md` or the session says so, and the finding names
  it — or a finding.
- **July is the template, not the answer.** Where July's shape is one the
  design fixes (findings brought in batches, heavy gates, a record written
  freehand), following July there is the finding.
- A July shape dropped or changed has a history: read it (`git log` of the
  file before `e4869c14a`) and say whether the change brings back the
  failure the shape was made to solve.
- A step or section that would read better split, merged or moved, judged
  against July's equivalent.

## J. The person's walk

The skill is a session the person lives through. Walk it as the person,
turn by turn, writing what they see and hear at each turn.

**Walk the prose as written.** At each turn, do what Claude reading this
file would do — start at the beginning, read every load whole, follow each
route literally, never repair or improve the prose. Where the prose would
lead Claude somewhere other than the session `design/soul.md` describes,
quote the line that leads it there.

**The sessions.** Name each kind of session the skill meets before walking
any — from the skill's section of `design/soul.md` and July's skill — and
walk each. Among them, where the skill has them: a first session; a return
part-way, with something landed since (a review, a message, a decision
something changed under); a place re-entered after it closed; each kind of
call Claude makes, going ahead, put to the person, and asked blind; the
person pushing back, and Claude pushing back; handing the rest to Claude;
the close.

At each turn, ask:

- **Talking quickly?** Is the person in a real conversation soon, or met
  by process first?
- **Met by process?** Engine vocabulary, a verb's name, a status, an id, a
  list of items to work through, a menu where a sentence would do, being
  asked what Claude could judge — anything mechanical surfacing in the
  person's face is a finding.
- **A partner?** Does Claude bring a view, put options with a position,
  push back on substance and never on taste, suggest where to go next, and
  explain from scratch? One thread at a time: a list of questions or a
  monologue is a finding.
- **Fun?** Would the person want to carry on? Dry, procedural,
  interrogating or slow is a finding.
- **Judgment or prescription?** Where the order or timing is a judgment —
  what to take up first, when to bring a report in, when to send a point
  elsewhere — is it left to Claude with the reasons that bear on it, or
  prescribed?
- **Where are they?** Does the person know which phase and place they are
  in, and does what repeats look the same each time it comes?

A finding names the session, the turn, what the person sees, and the line
of prose that produces it.

## K. The design

`design/soul.md` is the design every skill in this programme is built
from, and it and the session's latest rulings supersede the earlier Agentic Workflows
designs wherever they conflict.

- Trace each item of `design/soul.md` that bears on the skill into the
  prose, quoting the line that carries it: what Agentic Workflows is for (§1), how a
  session should feel (§2), the field's size for its phase (§3), how a
  skill is built (§4), and the skill's own section of §5 — its shape, what
  its rewrite does, the session as agreed, and its rulings. Then each
  ruling the caller passes from the session.
- An item with no home in the prose, an item the prose contradicts, or an
  item carried as a mechanism the person sees where the design has it
  quiet, is a finding.
- A finding that rests on an earlier design (`design/workflows-reshaped.md`,
  `design/areas.md`) where `design/soul.md` or a later ruling decides
  otherwise is not a finding.
- An item §8 holds open is no finding against the prose; prose that
  settles it silently is a finding for the user.

# Review Dimensions

One finder agent per dimension. Each agent gets its dimension's checks
verbatim, the file and commit scope, and the design source.

Pick the dimensions the diff can actually violate — a change that touches
no code does not need **F** or **H**; a change that touches no prose does
not need **B** or **C**. When in doubt, dispatch it.

---

## A. Convention adherence

Read **CLAUDE.md and CONVENTIONS.md in full** before reading the diff —
CLAUDE.md for the standing rules of working on this repository,
CONVENTIONS.md for skill authoring. CONVENTIONS.md is dense, exact, and
frequently updated; pattern-matching from sibling files has repeatedly
shipped silently non-compliant work.

- Display conventions — who draws what, the engine's sections and their
  markers, and the design system: glyphs, chrome, forms, menus, lists,
  callouts and blockers.
- Structural conventions — heading hierarchy, routes, conditional routing,
  reference file headers and structure, what the engine owns (the prose names the verb and stops),
  gates entered and left through the engine.
- Skill file structure — the skeleton (steps, each a load and its route;
  requests at any point as H3s under `## At Any Point`), the
  `## Instructions` load directive pointing at `framework.md`, load
  directive format (a load at a moment opens on the moment and a colon; one
  load names one file), reference file naming and its opening purpose line,
  lettered or named sections each ending on its route (a set of cases read
  whole ending once, after its last), inline or reference by the two
  weights, `raising-a-call.md` loaded by each file that raises or by every
  file that loads that file.
- The session first — a phase skill says how its session goes before its
  tools: what the phase is for, how Claude takes part, the steps of its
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
- Explanation — a skill explains what Claude cannot know untold: what its
  phase is and where it sits, what each record, tool and door is for and
  who reads it. What Ledger is belongs to the framework's paragraph, never
  to a skill. A missing explanation is a finding; a method's why is kept
  only where it changes what Claude does. A line Claude could read two
  ways is a finding: an ambiguity costs thinking on every turn that meets
  it.
- Removal — conduct and voice are kept where they are taste, and cut only
  where they compensate for an older model. A removed engine instruction,
  route, payload or corridor move is a finding unless every engine feature
  it fed still has a caller, or the cut was brought to the person (the
  removal check). A door line is complete: form, stdin payload, quoting,
  and any answer field the skill uses or says.
- One action, one form — an action takes the same form wherever a skill
  and its references name it, and two doors for one trigger get a line
  that decides between them.
- Refusals — a refusal is the framework's to take. A door line that
  restates the framework's refusal line is a finding; one adds to it only
  where the way on is not the one the refusal names.
- A tool a driver wraps is named **only** in the places CLAUDE.md's Tool
  Names allows. Anywhere else is a violation.
- No convention invented for the occasion. This project is mature and
  usually already has one. Where a genuinely new pattern seems needed, that
  is a finding for the user to agree, not a decision to make in the diff.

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

- Every `Proceed to`, `Return to`, and load target exists and is spelled as
  the destination writes itself, the step a route to the skill names among
  them.
- Every section has at least one inbound edge. Unreachable prose is a
  finding regardless of how correct it reads.
- Every branch set covers its cases, first-match-wins ordering intact, no
  gap where none of the conditions hold.
- Every gate has an exit on each answer, including the refusal and the
  ambiguous answer.
- Every loop has a termination condition that the loop body can reach.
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
  the one edited.
- Engine code, its render surfaces, and the strings it emits.
- Tests, fixtures, goldens, and the pipeline simulation.
- Migrations, where the change moves stored state.
- README, `docs/`, and CONVENTIONS.md, where the change alters what they
  document; `docs/engine/commands.md` and the module headers where it alters an engine
  contract. Documentation is owed where the user's primary action lives.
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
  (`skills/ledger-gates*/`, whose gate is `npm run test:mod`).
- New `.cjs` migrations have a matching node:test suite, registered in
  `package.json`, covering happy path, skip, idempotency, content
  preservation, and every defensive guard.
- Where a finding in any other dimension describes a failure the gates
  would not have caught, the missing case is itself a finding.

## H. Code structure

The code surfaces carry established conventions of their own — the engine's
two rings, the knowledge subsystem, the migrations, the tests. Read
`skills/ledger-engine/SKILL.md` before the diff; it is where the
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

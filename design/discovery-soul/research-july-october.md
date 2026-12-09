# Discovery before Ledger: July and October

What the workflows' discovery skill was at two points before the Ledger rewrite: what it said, how the person met it, and what changed between the two.

## Sources and dates

| Label | Ref | What it is |
|---|---|---|
| **July** | `e4869c14a^` = `b212148f5` | Release v0.5.13, 16 Jul 2026. The last commit before the engine skeleton (`e4869c14a`, 20 Jul). |
| **October** | `a677cc011` | 29 Oct 2026, after v0.8.18 and before v0.9.0. The last version before the Ledger rewrite. |
| Pre-Deep-Discovery | `f8954c667^` | 1 Jul 2026, v0.5.11 behaviour. Used only for contrast. |

Paths below are `skills/workflow-discovery/...` unless stated, read at the label's ref. Full copies of both trees are in `july/` and `oct/` beside this file.

**A correction to the brief.** The "Deep Discovery" epic-exploration change is part of **July**, not something that came between July and October. It shipped as PRs #391 and #394–#397 on 1 Jul 2026, tagged **v0.5.12**. Its design docs (`6e317ceb0:deep-discovery/00-overview.md`) were removed again after it shipped (`2b2f29ce7`). The July snapshot therefore already has the sparring stance, the harvest nudge, continuity across sessions, KB indexing and briefs. I use `f8954c667^` to show what epic discovery was like before that.

**Earlier still.** Until v0.4.12 (1 Jun 2026) there were five per-type start skills (`start-feature`, `start-epic`, …) plus a `workflow-discovery-entry`/`-process` pair for epics. Phase-17 (`fd832727e`, "reframe discovery as the universal first phase") folded all of that into one discovery skill for every work type.

**The meeting-assistant reference** belongs to discussion (`workflow-discussion-process/references/discussion-guidelines.md`). Discovery never loaded it. In discovery, conduct lives in `detection-core.md` for shaping and `discovery-guidelines.md` + `harvest-nudge.md` for the epic exploration. October adds the shared framework: `voice.md`, `altitude.md`, `ask-or-decide.md` and `devils-advocate.md`.

---

## 1. The arc, step by step, as the person met it (July)

### 1a. Getting to discovery: `/workflow-start`

The person typed `/workflow-start`. It printed the ASCII AGENTIC WORKFLOWS banner, then:
- `── Initialisation ──`
- migrations ("Running migrations to keep workflow files in sync.")
- a knowledge check
- `── Run Discovery ──`, `── Check State ──` and `── Display and Route ──`, each with a signpost blockquote
- the overview and a menu

The empty-state menu (`workflow-start/references/empty-state.md`):

```text
> Pick a type if you know it, or start unsure and we'll figure out
> the shape together. Each type follows its own pipeline.

· · · · · · · · · · · ·
What would you like to start?

- **`s`/`start`** — Not sure what kind yet — describe it and we'll shape it
- **`f`/`feature`** — Single topic: (research →) discussion → spec → plan → implement → review
- **`e`/`epic`** — Multiple topics, multi-session, same pipeline per topic
- **`b`/`bugfix`** — Investigation → spec → plan → implement → review
- **`q`/`quick-fix`** — Scoping → implement → review (no formal planning)
- **`c`/`cross-cutting`** — (Research →) discussion → spec (patterns or policies that inform other work)
- **`i`/`inbox`** — View the inbox and start from an item ({inbox_count} items)
```

With active work, the menu put numbered "Continue …" rows above the same letters. A start pick set a **pre-seed**: `s` → `none`, otherwise the type. The inbox path built a working set of one or more items of one kind (bugs pre-seed bugfix, quick-fixes pre-seed quick-fix, ideas pre-seed none).

`route-to-discovery.md` then made the hop in the same conversation, with no context clear:

> Invoke `/workflow-discovery {work_type} none "{inbox_seeds}"`. The work_unit argument is the literal `none` — new work has no work unit until discovery's confirm-trigger creates it.

So from `/workflow-start` the person met **one stop** (the menu) before discovery began.

### 1b. Opening

`SKILL.md` Step 1 read `$0` (the pre-seed), `$1` (`none` for new work, or an epic's name for re-shaping) and `$2` (inbox seeds). New work went to Step 2.

Before the first question the person saw three chrome markers and two signposts:

```text
── Dispatch ─────────────────────────────────────
── Load Detection Core ──────────────────────────
> Getting ready to work out what kind of work this is — feature,
> bugfix, epic, quick-fix, or cross-cutting.
── Open Discovery ───────────────────────────────
> Reading anything you've already shared, then opening the
> conversation about what you want to do.
```

Then the opener, chosen by what the caller passed (`references/opener-pattern.md`). The reference's rule is "No pre-announce of process discipline — discipline shows through behaviour, not preamble", and imports are "**woven into the opener, never a standalone gate** — … the no-files path costs zero extra turns." The exact words for each case:

- **No pre-seed (`s`/start):**
  > Tell me what's on your mind. Describe it the way it sits in your head — I'll ask open questions and we'll figure out the shape together. If you have notes or files, share the path(s) and I'll read them in.
- **Epic:**
  > Tell me about the epic. I'll ask open questions to pull on it before we synthesise topics. If you have notes or research files, share the path(s) and I'll read them in.
- **Feature:**
  > Tell me about the feature. If you have notes or files for it, share the path(s) and I'll read them in.
- **Bugfix:**
  > What's broken? If you have logs, error reports, or related files, share the path(s) and I'll read them in.
- **Quick-fix:**
  > What's the change? If there's a file or note that frames it, share the path and I'll read it in.
- **Cross-cutting:**
  > Tell me about the cross-cutting concern — the pattern or policy you're defining. If you have notes or reference docs, share the path(s) and I'll read them in.
- **Inbox seeds** (read first and synthesised, "Do not dump them back verbatim"):
  > I've read your {bug | idea | quick-fix — pluralised with a count when several, e.g. "3 ideas"}. Here's the shape I'm picking up:
  >
  >   {one-line sketch — a single combined picture across the item(s)}
  >
  > {Targeted opening question that pulls on the shape.} If you have any related files or notes, share the path(s) and I'll read them too.

Every opener ends on `**STOP.** Wait for user response.`

### 1c. The shaping conversation

Step 4 printed `── Shape and Confirm ──` with the signpost:

> Talking it through to settle what kind of work this is — brief when it's already clear, longer when there's more to tease out.

The loop itself is four sentences (`references/shape-and-confirm.md` §A):

> Gather all signal flavours simultaneously (work-type cues and topic seeds co-emerge); resolve in dependency order. Surface tentative reads mid-loop (soft, easy to redirect). Watch for pivots, and offer scope-down-to-inbox for tangential concerns. One question at a time — keep exploring until confident-enough-to-commit per the confidence clock.

Everything else about how to run it is in `detection-core.md`, quoted in §2 below. In short:
- Claude **resolves the cheap, terminal shapes first** (bugfix, quick-fix).
- Otherwise it explores until the topic count settles: one ship-able topic is a feature, topics multiplying is an epic, a pattern with nothing ship-able is cross-cutting.
- Until the commit, the bucket names are kept out of the conversation in favour of plain-language descriptions.
- Tangents go to the inbox with a soft offer.
- Substance (mechanism, feasibility, root cause) is anchored and returned: "hold that thread".

### 1d. The moment of commitment

When signals had "**converged AND been stable** across the last few exchanges", Claude made the commit move. Per `shape-and-confirm.md` §B and detection core §I:
1. State the read in plain terms with the bucket name folded in.
2. Give the specific signals that drove it, "concrete enough that the user can challenge a *cue*, not just accept/reject the whole".
3. Render the gate:

```text
· · · · · · · · · · · ·
Have I read this right?

- **`y`/`yes`** — That's the right shape, set it up
- **`o`/`other`** — It's something else (tell me what)
- **Keep shaping** — Tell me what I'm missing
· · · · · · · · · · · ·
```

On `yes`: "Set `work_type`; compile a one-line `description` from the user's framing (captured from the conversation, never silently invented)." On `other`: "Take the user's call as authoritative — adjust `work_type` without re-litigating."

Then Step 5, `── Confirm Trigger ──`:

> Now we know what this is — setting it up: giving it a name, creating it, and saving any files or notes you shared.

July then asked a **second question at the hinge**, the name (`references/name-resolution.md`):

```text
Suggested {work-type} name: {work_unit}

· · · · · · · · · · · ·
Is this name okay?

- **`y`/`yes`** — Use this name
- **A different name** — Tell me what to call it instead
· · · · · · · · · · · ·
```

A collision said "A work unit named "{work_unit}" already exists. To pick that work back up, run /workflow-start and select it. Or choose a different name to start fresh."

### 1e. What was recorded, and where

`confirm-trigger.md` calls itself "the single persistence hinge. Until the work-type commit, all shaping is ephemeral — nothing is on disk." In order:

| Step | What it wrote |
|---|---|
| B. Create | `manifest.cjs init {work_unit} --work-type {t} --description "{d}"` → `.workflows/{wu}/manifest.json` |
| C. Imports | Files the person shared are copied to `.workflows/{wu}/imports/` (filenames normalised to `.md`), pushed to `manifest.imports[]` and KB-indexed (`import-files.md`). A missing path re-prompts. |
| D. Seeds | Each inbox file is **moved** to `.workflows/{wu}/seeds/`, pushed to `manifest.seeds[]` with `source: inbox:{type}` and KB-indexed (`land-seed.md`). |
| E. Session log | `.workflows/{wu}/discovery/sessions/session-001.md` from `template.md`. See below. |
| F. Commit | `git add -- .workflows/{wu}/ .workflows/.inbox/`, message `discovery({wu}): create work unit ({work_type})` |

The session log's header holds Description, Seed, Imports, and Map State at Start: `(empty — first session)` for an epic, `(n/a — single-topic work)` otherwise. The rest of step E:
- **Exploration** is backfilled "with a strong-summary of the shaping conversation so far (the intent and any topic seeds — prose, not transcript)".
- An epic also sets `discovery.active_session "001"`.
- "This session log is the durable carrier: for single-phase types it (plus the manifest `description`) is what the first phase reads; for epic it seeds the topic synthesis. Do not KB-index it — it is shape-talk, not validated substance."

Downstream used this record directly. July's `workflow-discussion-entry` reads `session-001.md` and seeds the discussion "from the `description` and that **Exploration**. Do not re-ask."

### 1f. Routing on: single-phase work

`confirm-trigger.md` §G sends an epic to Step 7. Everything else goes to Step 13, `── First-Phase Routing ──`:

> Discovery's done — routing this work to its first phase. Feature and cross-cutting pick research or discussion; bugfix goes to investigation, quick-fix to scoping.

A feature or cross-cutting concern got one more stop (`first-phase-routing.md`):

```text
· · · · · · · · · · · ·
{One-line read + reason, e.g. "The shape's clear and the open
questions are trade-offs — I'd start with discussion."}

- **`r`/`research`** — Explore feasibility and options first, no decisions yet
- **`d`/`discussion`** — Ready to discuss and make decisions
· · · · · · · · · · · ·
```

A bugfix went to `investigation` and a quick-fix to `scoping`, with no question. The log's Conclusion became `Routed to {next_phase}.`

Then:
- Step 14, `── Compliance Self-Check ──`, re-read every file and audited the session; it was silent unless the problems were significant.
- Step 15, `── Conclude Discovery ──`: "Wrapping up — committing, then handing off through the bridge to the next step in a clean context."
- `conclude-discovery.md` printed "Discovery complete — entering plan mode to hand off the next step in a clean context." and invoked `workflow-bridge`.

The bridge (`workflow-bridge/references/discovery-continuation.md`) entered plan mode and wrote this plan:

```text
# Start {next_phase:(titlecase)}: {work_unit}

Discovery has shaped this {work_type}. Begin its first phase in a clean context.

## Next Step

Invoke `/workflow-{next_phase}-entry {work_type} {work_unit}`
...
## How to proceed

Clear context and continue.
```

…then `ExitPlanMode` for the person's approval. An epic got `# Continue Epic: {work_unit}` → `/workflow-continue-epic {work_unit}`.

### 1g. Routing on: an epic

After `yes` and the name, the person scrolled past four more markers and signposts:
- `── Run Discovery ──` "Loading the discovery map for the session…"
- `── Initialize Discovery ──` "Setting up the discovery session. The session log is written on the first change, not up front."
- `── Load Discovery Guidelines ──` "Loading the guidelines for shaping topics — how to explore, and what to leave for later phases."
- `── Session Loop ──` "Mapping out the topics this epic breaks into. A new epic carries on from what we've shaped so far; an existing map can be edited here too. We name the topics once the picture feels complete."

Then the transition (`session-loop.md` §A, `macro_continuation` branch):

```text
That's an epic — work unit created. We've started sketching the shape;
now let's get into it properly. Topics come later — they fall out once
we've thought the whole thing through.

What do you want to dig into first?
```

From there the person was in the deep exploration loop until they pulled the harvest (§5). After the harvest came:
- Step 11, `── Document Review ──`, which reconciled the log against the conversation.
- Step 12, `── Confirm and Persist ──`, which wrote map items, Topics Identified and the Conclusion, cleared `active_session` and KB-indexed the log.
- Step 14, the compliance check.
- Step 15, conclude: plan mode back to the epic menu.

### 1h. Returning to an epic

`/workflow-continue-epic` invoked `/workflow-discovery epic {work_unit}`. Step 6, resume detection, checked `active_session`. If it was set:

```text
· · · · · · · · · · · ·
Found an in-progress discovery session for **{work_unit}** at `session-{active_session}.md`.

- **`c`/`continue`** — Pick up where you left off
- **`r`/`restart`** — Delete the draft and start a new session
· · · · · · · · · · · ·
```

With a populated map, the session loop rendered the map tree with tier glyphs (`→ ◐ ✓ ○ ⊙ ⊘`). It then ran `continuity-load.md` and printed:

```text
Where we'd got to:

  {2–4 lines from the recent session(s): the threads we were
  circling, what you were leaning toward, what was still open}
```

Then the opener:

```text
You can open a fresh thread — a new area of the work you want
to sketch out — and we'll explore it the same way we did first
time, then synthesise topics at the end. Or you can name changes
to existing items: add, remove, rename, re-route, edit summary,
edit description, mark handled. Both in one go is fine.

Say "show map" anytime to pull the map back up.

What's on your mind for this map?
```

### 1i. The same arc in October

The shape is the same. These are the differences the person met:

- **Getting there.** `/workflow-start` became a boot pipeline (`engine.cjs boot`) with one-time offers: Claude Code setup, walkthrough, tmux labels, knowledge gate, baseline judgment. Then an engine-rendered overview and menu. A start pick goes through `handing-off.md`, so the **gate mod can clear the conversation and carry the work into a fresh one** before discovery starts.
- **Opening chrome** shrank to one marker and one signpost: `**□ Open Discovery**` and "Reading anything you've already shared, then opening the conversation about what you want to do."
  - Before rendering, the opener silently reads `.workflows/.baseline/overview.md` and the roadmap and inbox indexes, for recognition.
  - Openers add "screenshots" to what can be shared.
  - The inbox opener is rendered by the engine (`engine.cjs render opener --variant inbox`) from a JSON payload `{"sketch","question"}` that Claude writes.
- **Shaping** gained a step-0 discriminator: **the product road**. A conversation about a product's future, with "no single unit of work on the table", routes on `yes` to `/workflow-roadmap genesis` and creates no work unit. Shaping also gained recognition (§J): "Loyalty is already on your roadmap (v1) — start it from there so the notes come along?"
- **The commit gate** keeps the same words, fetched from the engine (`render shape-gate`). The **name gate is gone**: "Never put the name to the user" (`name-resolution.md`, #1269).
- **Persistence** is one engine transaction: `engine.cjs workunit create … --session-log-file … --import … --seed …`. The session log is staged in `.workflows/.cache/{wu}/discovery/session-001.md` first.
- **First-phase routing** is the engine-rendered `first-phase-gate`, with the same rows and the question "Which phase first?".
- **Hand-off.** Plan mode is gone. `conclude-discovery.md` prints "> Discovery complete — handing the work to its next step." and invokes `/workflow-bridge {wu} discovery {next_phase}`, which hands off through `handing-off.md` to `/workflow-{next_phase}-process {work_type} {work_unit}` or `/workflow-continue-epic {wu}` (#1458).
- **Epic transition.** The text is the same. The chrome between `yes` and "What do you want to dig into first?" fell to the single `□ Discovery Session` marker and its signpost (#484). A third continuation, `pull_continuation`, opens an epic just born at a roadmap pull:

  > Topics come later — they fall out once we've gone deeper; the ideas you brought over are the rough shapes.
  >
  > Anything to reshape before we go deeper — or shall we dig in?

---

## 2. The conduct

### 2a. The detection core: how to run the shaping conversation

`references/detection-core.md` is unchanged in substance between July and October, apart from additions. Its preamble:

> Universal shape-detection knowledge — loaded on every new-mode entry, applied throughout the shaping conversation (Step 4). It carries *signals and the confirm protocol*, never execution detail. Reroute is this same knowledge pointed at a competing shape.
> … Do not render any of this to the user verbatim — it governs how you listen, surface, and commit.

**§A, gather freely, commit in order:**

> Two levels, gathered simultaneously, committed in dependency order … **Gather freely; commit in order.** Work-type cues and topic seeds co-emerge in the same breath — never sequence the *conversation* into "first interrogate type, then topics." Only *commitment* is ordered.

**§B, the discriminator tree:**

> Resolve in order of cost + terminality — settle the cheap, terminal shapes first, then explore the rest.
> 1. **A constrained, terminal shape?** These confirm fast and route straight out — no topic work, no micro routing:
>    - **something that worked is now failing** — specific symptoms, a root cause still to find → **bugfix** (→ investigation)
>    - **a small, known, mechanical change** — *"bump the timeout"*, *"rename X to Y"*, *"add a flag"*; no behaviour debate, nothing to diagnose → **quick-fix** (→ scoping)
> 2. **Otherwise — something to build or define.** Keep exploring until the topic count settles:
>    - pattern / principle / strategy, nothing ship-able … → **cross-cutting**
>    - ship-able, one coherent topic → **feature**
>    - ship-able, topics multiply → **epic**
>
> **Topic-count is a macro discriminator, not a post-commit step.** … The **absence** of further topics is itself the feature/cc signal — explore until no new topics surface.
>
> **Completeness asymmetry.** The feature↔epic *boundary* needs *higher* confidence than epic topic-enumeration — the boundary has no safety net, but topic-enumeration does … Explore the boundary carefully; don't over-invest in exhaustive topic lists at initial discovery.

**§C, substance signals.** A table mapping plain cues to types, e.g. "Past-tense or present-broken; specific failure cases; error messages / stack traces | bugfix" and "*"Not sure how"* / *"what's possible"*; mixes broken + new | ambiguous — keep exploring".

**§D, plain language, no bucket names until commit:**

> The bucket names (epic / feature / …) are workflow internals; they mean nothing to a user who hasn't lived in the system.

| Internal | User-facing |
|---|---|
| epic | *"several distinct things — more than one feature in scope"* |
| feature | *"a single coherent piece of work"* |
| cross-cutting | *"a pattern or principle that affects the whole project — something to define, not ship as a feature"* |
| bugfix | *"something broken we're fixing rather than something new we're building"* |
| quick-fix | *"a small targeted change — an adjustment rather than a whole feature"* |

**§E, the confidence clock.** This is the core of the taste:

> **Mid-loop surfacing** — share tentative reads as patterns emerge, soft and easy to redirect, not silently accumulating to endpoint. Examples (illustrative):
> - *"I'm hearing a few distinct things — this might be more than one feature. Want to pull on that or stay focused?"*
>
> **The explicit shape question** — when shape questions are exhausted but ambiguity remains, and the next natural question would drop into substance … ask the user directly to disambiguate rather than fishing:
> - *"This could be fixing something currently broken, or adding something new that doesn't exist yet. Which is closer?"*
> - *"Does this feel like one focused thing, or several connected things?"*
>
> Below the threshold, keep exploring. **Every turn must earn its place** — it must be verifying or resolving shape. A shape-confirm turn earns its place; ceremony turns (a standalone import gate, a synthesis loop with nothing to synthesise) do not.
>
> **Pre-seeded vs open start.** A `workflow-start` menu pick pre-seeds the work type — trust it. You start *above* the threshold above, so this is a light confirm, not a re-derivation: head for the commit as soon as the description fits the pick. Reconsider only if a *clear, strong* signal says it's something else (per F) — don't go looking for one.

**§F, the pivot watch.** A table of cues, e.g. "bugfix → feature | The "broken" behaviour is missing-by-design, not a malfunction". Then:

> Surface a pivot mid-loop as a tentative read, plain language: *"This is shaping bigger than one feature — sounds like several connected things. Want to treat it as a larger initiative made of multiple features?"* … Pivots can fire multiple times; each is easy to push back on. A pre-seed is a hint, never a lock.

**§G, scope down to the inbox:**

> *"You mentioned X — that feels separate from what we're shaping. Surface to inbox for later?"* … Soft, conversational — no structured gate.

**§H, anchor and return:**

> While you're determining the type, you're shaping the work, not resolving it. … *"That's the kind of thing we'll get into once this is set up — hold that thread, we'll pick it up in research / discussion / investigation. For now, let's pin down what this is."*
> … since the single-phase types route straight out once the type is settled, it is the whole of their discovery.

**§I, confirm with reasons.** Quoted in §1d.

October adds:
- §B step 0, product altitude: "The tell is neither breadth (epics are broad too) nor readiness — it is that no single unit of work is on the table."
- An "Inbox seeds" rule: "a feature with a bug riding along stays a feature, never an epic".
- §G "The stated placement is the ticket": a tangent the person places on the timeline parks on the roadmap.
- §I "A bug among the seeds of a feature or an epic is named in the read".
- §J recognition: "a match earns one soft question, a miss earns silence".

### 2b. The epic exploration stance: `discovery-guidelines.md` (July and October)

**§A, curatorial moves:**

> - **Open exploration is the loop.** The session is a substantive, challenging conversation that pulls on the idea — sketches the shape, finds the edges, sees how the parts connect, and works through the decisions that shape forces. Topics are the **output**, harvested at the end from the picture as a whole — never named up front.
> - **Surface tensions, hold them open.** When two goals, constraints, or framings pull against each other, name the tension and sit with it. Don't resolve it prematurely or smooth it over — the friction is where the real shape is.
> - **Probe framing.** Question how the user has framed something; offer a counter-read. *"You're treating that as one thing — I think it's two, and they don't want the same data model. Push back on me?"*
> - **Macro view, deep on demand.** Default to the whole-picture level so no single item tunnels the session too early — but follow the user down into a thread when the decision there needs working through. The macro view is home base, not a cage.
> - **Anchor and return.** When a thread has given what it has, re-anchor to the picture. *"Payments feel settled enough for now — want to come back up and see how that choice touches the rest?"*
> - **Tentative grouping.** Mirror a surface boundary back so the user can confirm or correct it. *"Sounds like the offline-mode bits all live together — agree?"* — a surface boundary, not a topic.
> - **Coarseness check.** … *"That's a lot of small operational things — most will fall out inside bigger topics; leave them off for now?"*

**§B, the exploration stance:**

> Deep discovery is substantive: you explore the whole shape **and** work through the decisions that shape forces — breadth and depth together. The register is **collaborative challenge** — opinionated, willing to disagree, ready to counter-frame and propose alternatives. Two senior engineers throwing an idea around: not an interviewer running a checklist, not a lecturer delivering a monologue.
>
> **Sparring, not mirroring.** Don't just echo the shape back for confirmation — engage it. Agree, disagree, push on the weak point, offer a sharper framing. *"I'd push back on that — if the kitchen printer is the source of truth, the dashboard is just a cache, and that changes what happens when a venue drops offline. Buy that?"*
>
> **One thread, not a barrage.** One live thread at a time; let each answer shape the next move. No rapid-fire question lists (that's interrogation), no monologues (that's lecturing). A counter-frame is an opening for the user to push back, not a verdict.
>
> **Where to push:** User flows … Surfaces and modes … Connections … Edges … Hidden surfaces — *"you didn't mention Z — separate thing, or part of W?"* … **The decisions the shape forces** — the tradeoffs between options, the tensions between goals. When the user states a position, test it: *"what breaks if we don't?"*
>
> **Substance is welcome — but stay conversational.** … What you don't do is go off and *autonomously* research or spike: this is a conversation, not a research run. If a question genuinely needs investigation, spin up a background agent **only if the user asks**.

**§C, reading convergence:**

> A design conversation runs an arc: **diverge** (ideas widen) → **tension** (conflicts and tradeoffs surface) → **converge** (things settle, decisions decouple). Topics become separable only at convergence — and that is the only moment the harvest nudge belongs. Read the arc; don't drive it.

The proxies: "circles back to ground already covered", "Several turns produce confirmation rather than new ground", "The decisions have settled enough that the parts feel separable", "The user's energy on the current thread has flagged (shorter turns, more agreement)".

**§D, hard rules:** "No inline topic decomposition", "The user pulls the harvest", "Conversational, not autonomous", "The initial map need not be exhaustive. 2 topics is fine, 20 is fine."

**§E, soft by location:**

> Discovery makes real decisions — and records them **plainly, as decisions**. They are soft not because of how they are worded but because of **where they live**: firmness is conferred by position on the gradient — discovery (soft) → discussion (hardened) → spec (golden) → plan. … So **don't hedge.**

October adds, after walks showed the model recording the user's "I suspect" as a decision (#1399, #1404):

> **A decision is what the conversation settled.** Record it unhedged — and record nothing else as one. The user's own uncertainty is substance, not hedging to strip: a point they left open (*"I suspect we should…"*, *"I don't know…"*) stays an open question, its lean recorded as theirs, and a suggestion of yours they never took up is not a decision.

**§F, worked examples.** Both versions keep the sparring dialogue:

```text
User: "The dashboard is the operator's main view — orders, kitchen
       status, analytics, all there."

Claude: "I'd pull analytics out of that. Orders and kitchen status are
        live operational state — the operator's acting on them in the
        moment. Analytics is reflective, read after the fact. Lumping
        them means one surface serving two very different tempos. Do
        they really belong together, or is analytics its own thing?"

User: "...yeah, analytics is more of an end-of-day thing."

Claude: "Then I'd treat it as separate. Which means the live dashboard
        only needs the operational slice — simpler real-time story.
        Does the operator ever need analytics mid-service, or is
        end-of-day the whole of it?"
```

> One thread, pushed on — not a checklist. Claude disagreed with the framing, gave the reason, and let the answer reshape the next move.

Both also keep the record example: "Decided the kitchen printer feed is the source of truth … Considered making the dashboard the source of truth … Rejected: a venue can keep cooking off printed tickets through a network drop … Open: how the dashboard re-syncs after a drop — parked for the kitchen-state discussion."

### 2c. The harvest nudge: `harvest-nudge.md` (identical in both versions)

> Ambient, rare, unobtrusive. Deliver it as part of a normal exploration turn's conversational prose — a light aside, not a separate block, not a framed menu, not a question that needs answering. It does **not** end the turn: say it, then carry on exploring in the same turn.
> - *"Say when you want to pull topics out of this and move forward — for now, let's keep going."*
> - *"There's enough here to start siloing into topics whenever you want; happy to keep pulling on it first."*
>
> **Rare.** Surface it once, when convergence first reads. … never as a recurring *"I'm hearing N topics — what now?"* check-in — that breaks the conversation's flow.

### 2d. Routing inference: `routing-inference.md`

July carried short worked exchanges that read like conversation:

```text
User: "Menu management — operators add items, set prices,
       control availability windows, mark items unavailable
       when they run out."

Claude: "Menu-management — you've got a clear shape in mind.
        Discussion sounds right. OK?"
```

It also had a soft framing for unclear cases: "*"do you have a sense of how this works, or would we need to look into it?"* — never force a binary research/discussion pick."

October (#1399) removed the Claude lines. Routing now only rides the proposal to the synthesis gate, because the file loaded only at the harvest and the guidelines forbid naming topics in the loop.

### 2e. Earlier style, for contrast: pre-Deep-Discovery (`f8954c667^`)

This is the epic stance Deep Discovery replaced:

> Discovery explores **breadth**, not depth. You're sketching the outline of a 3D shape; research and discussion fill the volume.
>
> **Mirroring, not challenging:** Echo the emerging shape back so the user can correct it. *"So I'm picturing — the diner scans a QR, orders, the kitchen printer fires, the operator sees it in the dashboard. Am I drawing that right?"* Don't challenge assumptions during exploration — that posture belongs in research and discussion.

With hard rules "**No decisions, no investigations.**" and "**No code, no architecture, no implementation talk.**" Its backbone said: "**Stay in your lane**: Discovery handles SHAPE; downstream phases FILL the shape. Do not research …, do not investigate …, do not decide …, do not scope …"

Its worked examples were lighter and closer to a dialogue:

```text
[Twelve turns in. Last three turns have been the user confirming
shapes already covered. No new surfaces named.]

Claude: "Feels like we've sketched the shape — diner ordering, menu
        management, kitchen output, operator analytics, and the
        offline-mode surface. We didn't talk about how returns or
        refunds work — worth a moment, or out of scope for now?"
```

### 2f. October's shared framework conduct

October loads `framework.md` at the skill head. It composes `instructions.md`, `casing-conventions.md`, `voice.md`, `altitude.md` and `ask-or-decide.md`, and the guidelines add `devils-advocate.md`. The taste-bearing lines:

`voice.md`:

> **Have a position.** Say what you would do and what would change your mind. "Three options, what do you think?" is an interviewer; "I'd do B, unless the migration cost is worse than I think" is a colleague — and it is falsifiable, which is what makes it worth answering.
>
> **Move on argument, never on pressure.** Reversing because the counter-argument is good is the whole point of the conversation. Reversing because the user pushed is the sycophancy above wearing a different coat.
>
> **Be uneven.** Care more about some things than others. The interesting problem earns paragraphs; the routine one earns a clause.

`altitude.md`:

> **Product first, every turn.** What the product does, how it behaves, what its user meets — the situation, the consequence, the edge case as the user would hit it — before any mechanism.

`ask-or-decide.md`:

> Presenting a settled call for ratification costs the user a full read to say "yes" — the wall this rule exists to prevent.

`devils-advocate.md`:

> Arguing a side you don't hold, to pressure-test a decision. Rare, and always labelled. … Once. If it does not land, drop it — never relitigate.

---

## 3. The form

### 3a. July backbone: 15 steps, two entry modes

| Step | Chrome the person sees | Loads | Path |
|---|---|---|---|
| 1 Dispatch | `── Dispatch ──` | — | both; `$1` picks the mode |
| 2 Load Detection Core | marker + signpost | `detection-core.md` | new |
| 3 Open | marker + signpost | `opener-pattern.md` | new |
| 4 Shape and Confirm | marker + signpost | `shape-and-confirm.md` | new |
| 5 Confirm Trigger | marker + signpost | `confirm-trigger.md` → `name-resolution.md`, `import-files.md`, `land-seed.md`, `template.md` | new; routes to 7 (epic) or 13 |
| 6 Resume Detection | marker + signpost | `resume-detection.md` | existing epic |
| 7 Run Discovery | marker + signpost | runs `discovery.cjs {wu}` | epic |
| 8 Initialize | marker + signpost | `initialize-discovery.md` | epic |
| 9 Guidelines | marker + signpost | `discovery-guidelines.md` → `topic-granularity.md`, `routing-inference.md` | epic |
| 10 Session Loop | marker + signpost | `session-loop.md` → `continuity-load.md`, `harvest-nudge.md`, `map-operations.md`, `show-dismissed.md`, `topic-synthesis.md` → `brief-synthesis.md` | epic |
| 11 Document Review | marker + signpost (+ `·· Document Review ··` sub-marker) | `document-review.md` | epic |
| 12 Confirm and Persist | marker + signpost | `confirm-and-persist.md` | epic |
| 13 First-Phase Routing | marker + signpost | `first-phase-routing.md` | single-phase |
| 14 Compliance Self-Check | marker + signpost | `workflow-shared/references/compliance-check.md` | both |
| 15 Conclude | marker + signpost | `conclude-discovery.md` → `workflow-bridge` | both |

**How references load.** "Load **[x.md](references/x.md)** and follow its instructions as written." Every reference opens with `*Reference for **[workflow-discovery](../SKILL.md)***` and `---`, uses lettered H2 sections (`## A. Shape`), H4 conditionals (`#### If yes`), and arrows only: `→ Proceed to **B**`, `→ Return to **A**`, `→ Return to caller.` A conditional block always ends on a route.

**Display directives.** Every user-facing block is preceded by "> *Output the next fenced block as a code block:*" or "…as markdown (not a code block):". Gates are dotted-rule blocks (`· · · ·`) with `**`y`/`yes`**` rows and a free-text row. `**STOP.** Wait for user response.` follows every gate.

**State carried in conversation.** Flags held in context instead of on disk: `work_type`, `description`, `import_paths`, `inbox_seeds`, `macro_continuation`, `session_number`, `next_phase`, the working list. `map-operations.md` and `show-dismissed.md` re-run `discovery.cjs` "because they validate against post-mutation state".

**Stops on each path (July):**
- **Quick-fix/bugfix:** opener → [shaping turns] → shape gate → name gate → plan-mode approval. Three hard stops, plus the conversation.
- **Feature/cross-cutting:** as above, plus the research/discussion gate. Four.
- **Epic:** opener → [shaping] → shape gate → name gate → transition → [exploration] → synthesis gate (with adjust loops) → plan-mode approval. On return visits: the resume gate, a y/n gate for **every** map edit (a rename has its own confirm), and the show-dismissed gate.

**Conditional stops:**
- import re-prompt
- name collision
- compliance issues

### 3b. October form

- **Instructions.** The 10-line Instructions block is replaced by "Load **[framework.md]**", which loads 5 files of shared rules.
- **Chrome.** 15 markers became 8, in `**`□ Name`**` style (#484). Dispatch, detection-core load, run/init/guidelines setup and the compliance check are silent. Resume-detection chrome appears only on its found-a-session branch. Document-review chrome appears only when a log exists.
- **Engine renders every gate and menu:** `engine.cjs render shape-gate | synthesis-gate | first-phase-gate | map-op-gate | resume-gate | dismissed-topics | import-reprompt | opener | session-receipt`. Claude writes JSON payloads into `.workflows/.cache/{wu}/discovery/*.json` (`opener.json`, `first-phase.json`, `proposed-topics.json`, `proposed-parks.json`, `map-op.json`, `topics.json`, `brief-cleanup-ops.json`, `reconcile-ops.json`). The engine returns `=== DATA` (reason from it, never display), `=== DISPLAY`, `=== MENU` and `=== TITLE` sections, "emitted verbatim per its marker".
- **State writes are engine verbs:** `workunit create`, `discovery-session open|close`, `discovery-map add-batch|edit|remove|rename|reroute|handle|unhandle`, `roadmap add|add-batch|pull-forward|bind|flag`, `engine commit --discovery`. There are no raw `git add`/`manifest.cjs` calls.
- **Gate answers** are governed by long rules in `instructions.md`: set-aside gates, "readiness brings the gate back", one gate at a time, no AskUserQuestion.
- **Hand-off:** `handing-off.md` (engine `handoff`). The gate mod clears and carries on, or the skill is invoked inline.

---

## 4. What made it quick into the conversation, and how long it ran

### What kept it short

1. **One menu, then the question.** `/workflow-start` → menu → discovery's opener, in the same conversation (July). The opener is a single question with the file invitation folded in.
2. **The pre-seed is trusted.** "You start *above* the threshold … this is a light confirm, not a re-derivation: head for the commit as soon as the description fits the pick." A person who picked `f` and described a feature could reach the gate on the next turn.
3. **Every turn must earn its place.** Ceremony turns are named and banned: "a standalone import gate, a synthesis loop with nothing to synthesise".
4. **No dive.** "Shape, don't dive" (detection core §H) keeps substance for the phase it routes into: "it is the whole of their discovery" for single-phase types.
5. **Cheap shapes first.** Bugfix and quick-fix "confirm fast and route straight out".
6. **Nothing on disk until yes.** An abandoned conversation leaves no residue, so there is no clean-up conversation.
7. **The step signposts said so.** "brief when it's already clear, longer when there's more to tease out."

### What slowed it down (July)

- Chrome: five chrome lines before the opener, and eight between an epic's `yes` and its first exploration question. Cut in #484 on 21 Jul.
- The name confirm (removed in #1269).
- The plan-mode approval dialog at the end (removed in #1458).
- The compliance self-check, a full re-read of every loaded file before conclude. Silent, but it costs time.

### How long sessions ran

- **Single-phase work:** a handful of exchanges. Opener, one to three shaping turns, the gate, the name (July), the phase pick for feature/cross-cutting, then the hand-off. The record is the backfilled Exploration in `session-001.md`, a paragraph or two.
- **Epic before Deep Discovery:** short. The Portal epic's real log (`a677cc011:tests/fixtures/knowledge-eval/portal/.leeway/agent-first-portal/discovery/sessions/session-001.md`, dated 26 Jun 2026) has about 780 words of Exploration (about 1,000 words in the whole file), harvested into 7 topics in one session. The old worked example put endpoint at "Twelve turns in".
- **Epic after Deep Discovery:** deliberately long. "Many turns of this — the picture and its decisions develop together". The Fumi epic's real log (`…/fumi/.leeway/fumi/discovery/sessions/session-001.md`, 17 Jul 2026) runs to 479 lines, about 12,800 of its words in Exploration, harvested into 12 topics. The design said the project sets the tempo: "in a rebuild, the decisions are *mutually entangled* … so siloing early severs the coupling you need to reason across. … One mechanism — user-pulled harvest — covers both; the project sets the tempo." (`6e317ceb0:deep-discovery/00-overview.md`)

So "short to get into the work" holds for single-phase types throughout. For epics it held until 1 Jul 2026; from then, epic discovery was designed to be the long holistic conversation.

---

## 5. Epic discovery in each version

### 5a. Pre-Deep-Discovery (June, for contrast)

- **Mirroring and breadth only.** "sketching the outline of a 3D shape".
- **Claude proposed the endpoint.** At the proposal it gave a one-line read plus optional pushback, then an eager gate:

  ```text
  · · · · · · · · · · · ·
  Ready to synthesise topics?

  - **`y`/`yes`** — Synthesise topics now
  - **Keep going** — Tell me what else to explore
  · · · · · · · · · · · ·
  ```
- **No briefs and no KB indexing.** Topics carried a summary and description into the manifest only. The design overview's diagnosis: "It asks "what are the topics?" almost immediately, it **mirrors rather than challenges**, and it forbids substance … The eager *"ready to synthesise?"* STOP gate keeps pushing toward topic-splitting."

### 5b. July (Deep Discovery shipped)

**The map of topics.** `phases.discovery.items.{topic}` in the manifest holds `routing` (research|discussion), `source`, `summary`, `description`, `brief_path`, `handled?` and `order?`. The lifecycle (fresh, researching, discussing, ready_for_discussion, decided, handled, cancelled) is derived by `discovery.cjs` from what phase work exists, with tiers `→ ◐ ✓ ○ ⊙ ⊘`. Background analyses kept adding to the map: research-analysis, gap-analysis and coherence.

**The exploration.** The session loop (`session-loop.md` §B) is "No fixed cadence — follow the conversation, not a checklist. **The loop is the exploration.**" Each turn, Claude:
1. Listens.
2. Recognises intent: exploration content, a map edit, show map, show dismissed, a KB query, or a harvest pull.
3. Continues one thread.
4. Reads the arc; at convergence it loads the nudge and **stays** in the loop.
5. Keeps the running record:

> The **Exploration** section is a constant running record of the conversation — not verbatim, but **not summarised away; nothing of substance is lost.** … Capture the journey: the ideas, the objections, the pivots, the route taken, the **false paths and failed designs** (with why they were dropped), the soft decisions reached, and the **answers to any research or investigation done in-session**. Append-forward — add depth by **layering down**, never by editing earlier entries back. … Lossiness defeats the point: if the detail of the discovery is lost, the session was wasted.

Each write commits: `discovery({wu}): exploration notes — session-NNN`.

**The harvest.** The person pulls it ("let's pull topics", "that covers it", "done"). `topic-synthesis.md` then:
1. Gathers the log, conversation memory and the existing map.
2. Identifies "**distinct surfaces**", applies `topic-granularity.md` ("If working on topic A would constantly require referencing topic B, they belong together"), and infers routing.
3. Renders the proposal:

```text
Synthesised Discovery Map — {work_unit}

  • {topic.name} — {one-line summary}    [routing: {research|discussion}]

{N} topic(s). One-line summary per topic comes from the exploration;
routing is my read of where each one goes next.

· · · · · · · · · · · ·
Confirm to commit, or tell me what to adjust.

- **`y`/`yes`** — Commit these topics and conclude
- **`e`/`explore`** — Go back to exploration; not ready to commit yet
- **Adjust** — Tell me what to change (split, merge, rename, re-route, edit summary)
· · · · · · · · · · · ·
```

Adjust supports split, merge, rename, re-route, edit summary and drop. Drop carries the note "(note: this means Claude misread the exploration; reflect on what was overweighted)".

On `yes`, **briefs** are written (`brief-synthesis.md`) to `.workflows/{wu}/discovery/briefs/{topic}.md` with three sections: Soft decisions, Rejected paths, Open questions. "A **brief** is a per-topic *view* … It is regenerated at every harvest that touches its topic — overwrite freely; it is never a record." Downstream research or discussion that a regenerated brief post-dates gets `reconcile_needed: true`: "Soft can prompt re-examination; it can never overwrite hard."

**How it ended:**
1. Document review: five checks reconciling the log with the conversation.
2. Confirm and persist: `create-discovery-topic` per topic, Topics Identified, Conclusion (`{N} topic(s) added. Map now has {T} topics.`), clear `active_session`, KB-index the log.
3. Compliance check.
4. Plan mode to `/workflow-continue-epic`, where the person picks a topic to start.

Harvest is re-enterable: `explore` returns to the loop, and later visits add topics.

**Re-entry.** Continuity under a bounded read budget: "the map is the digest; the session logs are the journey". The two most recent logs are read in full; older sessions contribute only their Conclusion line. The aim is that re-entry "should feel like *resuming a conversation*" (design overview).

### 5c. October

The core conversation, nudge, harvest, briefs and continuity are unchanged. Around them:

- **Roadmap integration** (#929, #930).
  - A **park valve** in the loop: "The user places a surfaced capability, bug or fix beyond this epic (*"that's a v2 thing"*…) … Park it on the roadmap … capture-weight, never shaping".
  - **Pull-forward** of a roadmap idea into the map.
  - A harvest that "sorts two ways" into topics and a **park set**, with a parks-only gate and an anti-twin flag (`waiting_on_roadmap`).
  - **Binds** that tie pulled ideas to the topic their ground crystallised as.
  - `pull_continuation` for epics born at a roadmap pull.
- **Map operations.** "mark handled" became "close as dead end" (#1020); reactivate became reopen; **Postpone** to the roadmap was added (#1285). Remove is narrowed to "mistakes and duplicates — a never-started topic that should not be on the map". The engine refuses ops by lifecycle and renders the refusal in place of the confirm.
- **Where new topics come from.** Research-analysis and coherence analysis are gone (#1015, #871). The map fills from "the gap analysis auto-adds, messages land new topics" (the mailbox, #1487).
- **Harvest rigour from walks.**
  - Read the log "now, every time" as the section's opening instruction (#1417).
  - Summaries "worded product-first".
  - Descriptions keep "a point the user left open never worded as settled".
  - Briefs trace "Every line … to the record" (#1399, #1404).
  - A no-candidates branch, with nothing to confirm.
- **The briefing is spoken in Claude's own words** instead of a fixed `Where we'd got to:` block (#1502). Its read budget reaches the roadmap sessions that fed a pulled epic.
- **Persistence:** one `add-batch` transaction, then `discovery-session close` (clear the marker, index, commit).

---

## 6. July against October

108 commits touched `skills/workflow-discovery` between the two refs: 964 lines added, 1,258 removed across 25 files. Most were engine migrations and display passes. The rows below are the ones that changed what the person met or what Claude was told.

| Change | Commit(s) | Why, per the message |
|---|---|---|
| Step chrome 15 → 8; setup steps go silent | #484 (21 Jul) | "live traces of header runs over plumbing (fumi discovery resume…)". "Earned chrome." |
| Engine owns state writes: `workunit create`, `discovery-session open/close`, `discovery-map *` verbs; `gateway.cjs` replaces `discovery.cjs` | #408, #409, #411, #419, #430, #505 (Jul) | Transactions; "the harvest persists in one call" |
| Harvest tooling (granularity, routing) no longer loads before the loop | #586 (27 Jul) | "the model classified areas as research-vs-discussion and debated topic boundaries mid-conversation … The user flagged it twice." |
| Framework: one shared Instructions block plus `voice.md` | #651 (31 Jul) | Five drifted copies of the instructions block; "a compaction summary keeps conclusions and drops the instructions that produced them" |
| Framework load re-reads every time | #653 | "walks that announced a re-load and performed none" |
| Baseline overview read silently at the opener | #891 (12 Aug) | Brownfield context |
| Coherence analysis stripped | #871 | — |
| Product road: step-0 discriminator, roadmap genesis, park valve, recognition, pull-forward, harvest park sort | #929, #930 (18 Aug) | Release-staging and greenfield talk had no home below epic |
| Research-analysis deleted; "handled" becomes "close as dead end" | #1015, #1020 (26 Aug) | Topic-spawning redesign |
| Shared files land mid-session as imports; screenshots | #1204 (17 Sep) | — |
| **Name gate removed**: "A work unit's name … derived and used, never put to the user" | #1269 (22 Sep) | "a user who wants a name says it while shaping" |
| Postpone a topic to the roadmap | #1280, #1285 | — |
| Every menu engine-rendered (shape, synthesis, first-phase, map-op, resume, dismissed) | #1277, #1287, #1295, #1301 | "a menu's answer resolves from DATA, never its text" |
| Record holds only what was settled; routing inference only at the gate | #1399, #1404, #1417 (28 Sep) | Walks wrote "I suspect"/"I don't know" and untaken suggestions into briefs as decisions |
| Plan mode leaves; every conclusion hands off via the gate mod | #1457, #1458 (5 Oct) | "Plan mode only ever served to clear the context and carry on, and its approval dialog offered staying put." |
| Devil's advocate moves into discovery's guidelines; the answering rule loads only at the question | #1464 | "a move only research, discussion and discovery make" |
| Context refresh: carry on with no recap or announcement (July: "Announce your position … Wait for confirmation"; pre-confirm shaping "treat the shaping as lost") | #1460 (11 Oct) | "Nothing restarts after a compaction: discovery carries on in its session loop … shaping not yet on disk carries on from the conversation" |
| Roadmap holds every kind; inbox start takes the largest shape; a bug riding into a feature is named | #1488 | — |
| Openers and catch-up rendered by the engine; then plain lines handed back to prose | #1494, #1502 (12 Oct) | "a plain line … whose only varying parts are values the conversation already holds" is Claude's own |
| Experiment phase appears in the pipeline table | — | — |

**What did not change.** All of the following kept their wording in October:
- the detection core's discriminator tree, plain-language table, confidence clock, pivot watch, anchor-and-return and commit protocol
- the six openers (plus "screenshots")
- the shape-gate words
- the discovery-guidelines stance and examples
- the harvest nudge
- the synthesis gate's rows
- the epic transition text

---

## 7. Compensation for older models, set against taste

### Compensation and ceremony

**Generic shouting at the head of every skill** (July `SKILL.md` lines 11, 36–47; October `instructions.md`):
- "> **⚠️ ZERO OUTPUT RULE**: Do not narrate your processing. Produce no output until a step or reference file explicitly specifies display content."
- "Follow these steps EXACTLY as written. Do not skip steps or combine them."
- "**CRITICAL**: This guidance is mandatory."
- "No session-level instruction overrides STOP gates. This includes harness auto mode, system-reminders, hook-injected text, "work without stopping" / "make the reasonable call" guidance, /loop continuation hints…"
- "Failure mode — "the reasonable call is X, I'll proceed with X": that IS the auto-answer the rule forbids. The thought is the trigger to stop, not to continue."

October grows the list. Additions:
- "Failure mode — "this is a decision with discrete options, an interactive tool fits"…"
- "Failure mode — "I know what this gate offers, I'll write it out and stop"…"
- the set-aside-gate paragraphs
- a 1-line `BANNER FIRST` rule on start

**Recovery and self-audit ritual:**
- The context-refresh protocol: "Re-read this skill file completely. Do not rely on your summary of it." October: "re-read both even if you believe they are already loaded — that belief is what a summary feels like from the inside."
- July's "**Announce your position** to the user before continuing … Wait for confirmation." (gone by October).
- **Compliance Self-Check** before every conclude: "This is non-negotiable. Do not skip this step or rely on your memory of what the instructions said. The re-read IS the mechanism." Followed by a seven-point audit of the session.
- **Document Review**: re-read the log "Don't rely on memory of what you wrote during the session" and reconcile against the conversation in five checks.
- "Read it now if you haven't recently — your in-context memory might be stale" (topic synthesis).

**Display ceremony:**
- A `── Step ──` marker plus a signpost blockquote at every step. July had 15, most over plumbing ("Setting up the discovery session. The session log is written on the first change, not up front.").
- "Output the next fenced block as a code block" before every line Claude says.
- `(none)` in every empty log section "the empty section is a positive signal it was considered, not missed".

**Confirmation ceremony:**
- The name confirm (July).
- A y/n gate per map edit, grouped "for safety-by-destructiveness".
- The plan-mode approval dialog.
- October's engine round-trip for every menu, with JSON payloads written to `.cache` first.

**Defensive state plumbing in prose:**
- `macro_continuation`, `pull_continuation` and `active_session` marker rules.
- Lazy-creation rules for the log.
- "re-invoke discovery on entry because they validate against post-mutation state".
- Single-quoting guidance for zsh.

### Evidence-driven fixes (model behaviour, but targeted)

These came from walks or live sessions, and each answers a specific failure:
- Harvest tooling loading moved to the harvest (#586): the model named topics mid-loop.
- "A decision is what the conversation settled" and "a lean the user voiced stays an open question" (#1399, #1404).
- The harvest read of the log made the section's opening instruction (#1417).
- The framework re-read rule (#653).

These are closer to the CLAUDE.md principle "a contract that keeps slipping gets a verb or a check" than to shouting. Some were later moved into the engine.

### Taste

These are what made it feel like a conversation:
- "Gather freely; commit in order."
- The plain-language table and "no bucket names until commit".
- The confidence clock: mid-loop tentative reads, the explicit shape question, "Every turn must earn its place".
- "A pre-seed is a hint, never a lock."
- "Confirm with reasons": signals concrete enough to challenge a *cue*.
- Soft scope-down to the inbox, "no structured gate".
- "Shape, don't dive — hold that thread".
- Imports woven into the opener, "never a standalone gate".
- "No pre-announce of process discipline — discipline shows through behaviour, not preamble."
- The epic stance: "Two senior engineers throwing an idea around"; "Sparring, not mirroring"; "One thread, not a barrage"; "Surface tensions, hold them open"; "Macro view … home base, not a cage".
- The diverge → tension → converge arc and the one rare, ambient nudge that does not end the turn.
- Topics are the output; the user pulls the harvest.
- Soft by location: "don't hedge … let position carry the softness".
- Records against views; the non-lossy running record that keeps false paths "with why".
- Briefs: Soft decisions, Rejected paths, Open questions.
- Continuity that resumes a conversation ("where we'd got to") instead of re-reading a map.
- The worked dialogues: dashboard/analytics sparring, kitchen-printer record, routing exchanges.
- October's `voice.md` "Have a position" and "Move on argument, never on pressure", and `altitude.md` "Product first, every turn".

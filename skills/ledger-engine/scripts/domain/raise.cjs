'use strict';

// ---------------------------------------------------------------------------
// Domain ring: a raise (6.1.5, 16.9) — a call Claude has a lean on, put
// through the decision point (decision-point.cjs) and drawn for the person
// by the engine (projections/raise.cjs), never by prose alone (16.9.1); and
// the person's answer to it, recorded by one command in the ledger and the
// trust log (16.13.3).
//
// - The draw: `raise <unit>.<phase>[.<topic>] --answers <question>
//   [--relies-on <id> …] [--always <mark>]`, Claude's call on stdin as one
//   JSON object: the
//   question as the person reads it; its rows, each `{key, name, text,
//   notice}` — the key, a short name for what the person would notice, the
//   answer's text and what they would notice; the lean, a row's key; why
//   Claude leans so; the sort, `one` or `several` (16.3.7); the mechanism,
//   behind the screen's toggle; whether the answer is product-wide; and,
//   where Claude stepped back from the problem before setting out its rows,
//   what that found (`stepped_back`, 19.4.13, 19.4.21), lines drawn above
//   the lean — never in the build, whose park keeps the call's own fields
//   alone in the ledger, nor at an investigation's place, where it makes the
//   screen the fix direction's, while the root cause points at no current
//   entry (investigation-log.cjs). Claude's call landing as Claude's —
//   proceeding, or left to Claude by the person's "don't care" — carries it
//   as its evidence (5.1.1); the fix direction's log line takes it as its
//   body from there, else from the seal (`steppedBackSealed`). Every field
//   of text is one line but the mechanism, drawn as written; nothing else
//   is taken.
// - A raise on a replacement (16.5.7, 29.19.2): `raise <unit>.<phase>[.<topic>]
//   --replaces <entry> --reason <reason> [--cause <id>] [--relies-on <id>
//   …] [--always <mark>]`, the same call on stdin, its rows Claude's
//   proposed answers in place of the decision's, the lean one of them. The
//   screen adds a row of its own, `keep`, keeping the decision as it
//   stands, its answer as the draw found it, which the seal holds.
//   `--always built-otherwise` (21.6.16) is a replacement's alone, of a
//   decision from before Ledger, its session the migration's: the lean may
//   be keep, Claude's own read that the decision should stand — so the
//   person's keep agrees with it, and their pick of a proposal stands over
//   it. Without the mark, such a decision, no keep of the person's on it
//   since, is replaced as any call is, whoever its line says made it: the
//   ask rule decides whether it reaches the person. The keep row says
//   keeping the decision has the build change the code to match under the
//   mark, and wherever the decision stands from before Ledger and the
//   raise's cause is a finding relying on it — a park's draw reading both
//   from the ledger as it stands then — else that nothing changes.
// - It refuses, drawing nothing: no session; no state; a place or a link
//   `ledger decide` refuses — `ledger replace`, on a replacement — read and
//   checked by that code before any lock (ledger-write.cjs), since the answer
//   lands as that write; a question answered already, merged into another's
//   answer, or moved to the roadmap as later — after a `/clear` or a
//   compaction Claude can raise one again — whether or not the conversation
//   holds its seal; an entry replaced that is no decision, whose answer the
//   rows give; `--always` given twice, naming no mark, or with `--fact`;
//   `--always built-otherwise` on a question's answer, or on a replacement of
//   a decision made in Ledger; a call of another shape; fewer than two rows —
//   on a replacement, no proposal; a key the trust log cannot key, one two
//   rows share, or one that is the screen's own word in any case (`t`, `e`,
//   `technical`, `explain`, `comment`, and `keep` on every raise, so a raise
//   event's `keep` always means a keep); a lean naming no row of Claude's,
//   but keep under `--always built-otherwise`; a proposal whose answer is the
//   decision's as it stands; and a row holding several rules. The
//   one-decision check (ledger-one-decision.cjs) judges each of Claude's rows
//   as the entry it would land as — its answer, and the other rows of
//   Claude's as what it rules out — every row's call put at once; the seal
//   names the rows it judged to hold one rule, and a row the call cannot
//   judge is drawn all the same. The why is not judged with them, so every
//   decision a raise lands lands unchecked, for the late check to judge whole
//   at the next start (ledger-late-check.cjs): the seal's rows judged are the
//   record of what the draw judged, and no call is made at the answer. Beside
//   the checks the labeller labels the call (labeller.cjs) from its question
//   and its rows, each its answer and what the person would notice, null
//   where its call fails: the label is sealed with the call, in the
//   conversation or on its park, so a raise is labelled once — never at
//   `raise show`, a `raise draw` or the answer, and never a fact (16.3.8).
// - A fact (16.3.8): `raise <unit>.<phase>[.<topic>] --answers <question>
//   [--relies-on <id> …] --fact`, a fact Claude cannot check and only the
//   person holds. The call on stdin is the question, its rows, the
//   mechanism and whether the answer is product-wide, and no sort; where
//   Claude has a lean, the row's key and why, the two given together, the
//   lean naming a row. Its rows may be none or any number, each checked as
//   a call's row is. Nothing of Claude's is in it to judge or to decide, so
//   neither the one-decision check nor the decision point is reached: it
//   always asks, never blind, its reason its own, its lean drawn as a
//   call's is. Its answer lands as the person's decision, sealing no lean
//   and moving no one, and logs nothing in the trust log, its "I don't
//   follow" included: a fact takes no label, adds no evidence and meets no
//   threshold (16.3.2). It refuses `--replaces`: a fact that changes is the
//   person's to say, and the decision it changes is replaced as any other.
//   While the migration runs, its raises at the records directive's end are
//   drawn so — a point its sources from before Ledger leave unsettled, a
//   decision the person's alone to make — and why it asks says that, never
//   that it is a fact.
// - The seal (16.1.2): the call as given, sealed before the person answers, so
//   its lean cannot change — `raise-shown.json` in the conversation's folder
//   (conversation.cjs), each raise drawn there by its id, with a version of
//   its own: the call; the place; the question it answers, null on a
//   replacement, and the entries it relies on, by full id; on a replacement,
//   the decision it replaces by full id, the reason and the cause, and the row
//   keeping the decision as it stands, so the answer needs nothing more;
//   whether it is a fact; the id, minted at the draw, which is the id its line
//   lands as; the menu it is declared as, `raise — <id>`; the rows whose
//   answer and what it rules out the check judged one rule; the label, null
//   for a fact; the model the call was decided under, null for a fact; what
//   the decision point decided it from that the label does not hold
//   (`DecidedFrom`); the decision point's reason; when it was shown; its
//   answer once given — when, and the row's key, null for the person's own
//   words — null until then; and how many times the person did not follow
//   it. It is written before the command answers, and one that cannot be
//   written refuses the raise. Every write to the seals holds a lock of
//   their own beside them, reads them again under it and changes its own
//   raise alone, so raises drawn, answered and not followed at once in one
//   conversation — Claude makes its calls in parallel — keep each other's.
//   A raise of a question, or of a replacement of a decision, the
//   conversation holds an open seal for — the same place, and
//   the same question or the same decision — draws that seal, the call it is
//   given set aside, and says it drew it again: the pick is measured against
//   the first lean — and so does a draw whose seal another, drawn at once,
//   wrote while it waited. A seal of another version is never matched, and
//   stays as written. The layout hook refuses Claude's own writes to it
//   (layout-hook.cjs). A seal waits on the person in the conversation that
//   drew it alone, where it can be shown and answered: a bug's investigation
//   under way, at its topic and its own level, and a quick-fix's fixes under
//   way, at its build and its review, are where a raise of no parked
//   question waits (`raisePlaces`; board-investigation.cjs,
//   board-quick-fix.cjs, waits.cjs).
// - The decision point decides from the call and, beside it (E1): its label;
//   where it is made, and whether it blocks build work — made in the build
//   for a task, which a question asked parks; whose the entry a replacement
//   would replace is — given `carried` where it stands from before Ledger,
//   whoever its line says made it; else who decided it, read from the
//   entry, or the person where a keep of theirs stands on it since (16.5.7,
//   `whoseReplaced`); the mark Claude gives
//   a question that always asks, `--always design-problem`, `--always
//   live-server` or `--always built-otherwise` (19.4.22, 19.4.20, 21.6.16),
//   which a fact, always asked, never takes; whether the question it
//   answers is a point from before, and discovery's lean where it is a soft
//   decision, as the question carries each in any of its wordings
//   (`marksIn`), never given at a raise — its event in the trust log saying
//   so, read from the ledger as the answer lands; the experiment of the
//   unit holding the question it answers, still running or reported with
//   its result not yet taken in, said by its title (9.1.11,
//   experiment-question.cjs `holding`); the question's id
//   the blind draw hashes, the first entry of its chain, none for a
//   replacement (16.17.4); whether the conversation sent the raise to check
//   already; the project, by its state root and its name; the model of the
//   session making the call, read once; and the time.
// - The model is the call's (16.4.4): the one it was decided under, sealed
//   with it — in the conversation's seal, or on the park, copied to a task
//   joining it — so every event about the call is logged under it, never
//   under the model of whoever runs the command logging it: a proceed's
//   call, and the person's answer, a keep and "I don't follow", drawn in
//   the conversation though a builder made the call. So is what the
//   decision point decided it from that its label does not hold — whether
//   it blocks build work, whose the decision it would replace is, Claude's
//   mark, the experiment measuring its question and the question's id its
//   blind draw hashes — sealed beside it and logged on its raise event, so
//   a replay of the rule over the trust log decides as it did, and draws it
//   blind as the draw did: a task joining a park logs the first park's.
// - The decision point's answer is the response's, with its reason, and
//   whether the ask rule always puts the call to the person, `always`
//   (ask-rule.cjs `alwaysReason`): a point from before, danger, a kind
//   under a care entry, a replacement of the person's own decision, a
//   question an experiment holds, Claude's mark — and a fact, which only
//   the person holds; read for a raise drawn again, or waiting in the
//   build, from its call as sealed, the experiment holding its question and
//   the care entries as they stand.
//   One that proceeds or checks is never so. An ask draws the screen. A proceed lands Claude's call, drawing nothing and
//   sealing nothing: Claude's decision answering the question — the lean
//   row's answer, the other rows what it rules out, and its why — through
//   the lock `ledger decide` lands through, the question checked open under
//   it; on a replacement, Claude's replacement of the decision, through the
//   write `ledger replace` takes, dropping the decision's answer as it
//   stood; either logged as a call carrying the sort, and the label and
//   kind its decision takes. A check draws, seals, parks, lands and logs
//   nothing, and its reason tells Claude to find the answer out (16.3.1):
//   the conversation keeps the raise that was checked — by the question
//   it answers, or the decision it would replace, and the task raising it,
//   none where no task does — as sent to check (`raise-checked.json` in its
//   folder, under a lock of its own), so that task's raise of it again, in
//   any words, is decided as one sent to check already, and asks (16.11.7),
//   and another task's raise of it is not.
// - A blind question (16.17): a call on a question the decision point
//   would let proceed — never a replacement, whose rows set Claude's
//   proposals beside the decision as it stands — drawn blind by the
//   question's id, the root of its chain, so every raise of it draws alike
//   (16.17.4, decision-point.cjs). It is sealed and drawn as an ask is, its
//   seal marked blind, its call's rows in the order the question's id gives
//   them and keyed by their places, so neither the order Claude wrote them
//   in nor their keys tells anything (`inBlindOrder`), the screen holding
//   Claude's answer back until the person's is given (16.17.2,
//   projections/raise.cjs), and its draw logged in the trust log, naming
//   the ledger line that holds Claude's call — the line the person's
//   answer lands at — never again on a seal drawn again (16.17.5).
//   In the build it parks as an ask does, the park marked blind and its
//   draw logged as it lands, naming the park; but on a question whose label
//   says a later change would not reach beyond the piece (16.17.6), Claude's
//   call lands for its task as a proceed lands, then the blind question
//   parks on that call, `asked-blind`, naming the task the call went ahead
//   for (`went_ahead`) and parking none, so it blocks none, its draw naming
//   the call. The person's answer to it — a pick of the row holding the
//   call's answer, or their own words read as it — keeps the call, moving
//   no one, its raise event naming the call it agrees with, so a later
//   reversal of the call cancels the agreement (trust-evidence.cjs); any
//   other replaces it for that task, standing over it, as the replacement
//   of a task's call does: the task changed, its pair reading it again
//   (round-report.cjs), and what relied on the call affected
//   (ledger-affected.cjs). A blind raise's answer, as it lands, is revealed
//   (16.17.7): what the person gave, what Claude would have picked, and how
//   often Claude picked as they did on its kind in the project, of the last
//   answers (P9, trust-counts.cjs) — but their "don't care" (below).
// - A raise is no gate (gate.cjs): drawing it clears the gate shown.
// - In a topic's discussion a raise is put in the talk, drawn on no screen
//   (`inTheTalk`), decided as it is sealed and kept on its seal (`talk`), so
//   it is said the same way however long it waits: one that asks, blind or
//   not, and a fact answer with what Claude says in its own words — the
//   question, its ways in the order they are put, numbered as a pick reads
//   them, a blind question's in its seal's order, and the lean by its
//   number, with Claude's why, where it is shown (`talkedRaise`) — and leave
//   the gate shown standing; `raise show` says it again so. A blind one's
//   answer gives its reveal as data, drawn on no screen (`revealedOn`). It
//   is sealed, answered and logged in the trust log as any raise is, the
//   sealed lean, the counts and who moved whom alike: never pressed, so
//   every answer typed. While the migration runs, its raises are drawn, a
//   discussion's place among them.
// - In the build (12.13) — and at a quick-fix's places for a question its
//   task's builder asks, `--parks` naming the task; one Claude raises in the
//   quick-fix's conversation, naming none, is drawn as anywhere else,
//   parking nothing (19.5.25, E5) — a raise at a build
//   place, `<unit>.implementation` or `<unit>.review`, names the task it is
//   for, `--parks <phase>.<n>`, where it is made in one — the tracker
//   holding it, not yet ended (task-parks.cjs) — and takes it nowhere else;
//   it takes no `--task`, the flag `ledger` takes there. A call made outside
//   any task — the task writer's, the consolidation agent's, the phase
//   review's — names none (12.5.5, 12.12.12). A proceed lands Claude's call for its task, or
//   for none; a check parks nothing. One that asks, and a fact (16.3.8), which always asks and
//   never meets the decision point, draw nothing and seal nothing in the
//   conversation: each parks its task (12.13.2, 12.13.9), or, with none,
//   waits in the build's queue parking none (12.8.4) — one `parked` line in
//   the ledger holding the question's subject and links, the task or null,
//   its number minted under the writer lock (questions.cjs), and the call
//   sealed with the rows the check judged, the decision point's reason, the
//   label, the model and what it was decided from (12.13.4, 16.1.2) — and
//   answers the one line Claude says (12.13.3). The task stays in progress,
//   held; what depends on it is what the tracker's links hold back. A task
//   parked is raised to the person, so a stop its builder made comes off it
//   (position.cjs). Raised while a
//   question already waits on its subject, it judges no row and asks nothing:
//   where that question parks its task, or it names none — a rerun after a
//   kill among them — it parks nothing and answers that question; else its
//   task joins the question, parked under its number with its first park's
//   call as sealed — its label, its model and what it was decided from
//   among it — copied under the writer lock. Its line, and the one an
//   `already` answers, say the question as it is worded now, and, where it
//   names no task, the tasks the question parks. While a question
//   waits, any raise on its subject outside the build — one asking as one
//   proceeding — is refused, naming its raise: before a row is judged, under
//   the lock as a proceed or an answer lands, and at "I don't follow", for a
//   park that came after it was drawn (questions.cjs).
// - `raise draw <unit> <question>` (12.13.10, 12.13.20): a question waiting,
//   by its number or a park's id, raised in full once the person says they
//   are ready — sealed in the conversation from its first park alone, never
//   from Claude's words, so after a `/clear` it draws as it was sealed; its
//   question as it is worded now, sealed and shown where it was reworded
//   since. A seal of that question the conversation holds open, on the same
//   wording, is drawn again, holding the tasks it parks now; a seal is
//   matched to a question waiting by its park alone. Its screen is headed by
//   its number and the tasks it parks (16.9.5, 12.12.5), and it is answered
//   as any raise is, a fact's as a fact is, sealing no lean and logging
//   nothing in the trust log. The tasks it parks are read as its answer
//   lands, under the writer lock, and as "I don't follow" is checked — a
//   task that joined it since the draw among them, one a close took off it
//   since not: its answer carries the first of them, none where it parks
//   none, and frees them;
//   and the answer, or "I don't follow", answers the receipt (questions.cjs).
//   A call's trust log event, its "I don't follow"'s too, says whether it
//   blocked build work as the decision point decided it at the first park,
//   never as the parks stand at the answer (16.4.7). A call's answer
//   other than its lean marks each of them changed after the last round of
//   that task's review reported, so its pair reads it again before its
//   account (round-report.cjs, 12.1.4). A question waiting no
//   longer refuses the draw, and its answer, under the lock, with nothing
//   recorded (20.6.10).
// - `raise show <id> [--technical]` draws a raise again from its seal
//   alone, never from Claude's words; `--technical` shows the mechanism.
// - `raise answer <id> (--pick <n> | --own | --dont-care |
//   --didnt-follow)`: the person's answer, in the conversation that drew
//   the raise, found by its seal — the id or a prefix of it; a raise it
//   never drew, after a `/clear` or a resume under a new session, is
//   raised again. A pick names the row by the number the screen draws it
//   under (projections/raise.cjs), or by its own key, which a call may make
//   a number only where it is the row's place (`checkEachRow`); the row's
//   own key is what every record of the answer holds. A row picked, or the
//   person's own words, lands as the person's decision at the id the draw
//   minted, where the raise was drawn, answering its question and relying
//   on what it relies on — on a replacement, as their replacement of the decision for the
//   reason and cause sealed, dropping its answer as it stood: a pick's text
//   is the row's, and what it rules out the other rows' of Claude's; their
//   own words bring their text, and what they rule out where Claude gives it,
//   none else, since their words may blend rows. Claude's account of the
//   person's reason, the why, comes on stdin with either. The sealed answer
//   is the lean row's text; whether it is product-wide is the call's; its
//   kind and whether it is hard to undo are the sealed label's.
// - The keep row, picked on a replacement, takes the why on stdin as a pick
//   does: the person's keep of the decision as it stands lands at the id the draw
//   minted, where the raise was drawn — the decision, the reason and the
//   cause sealed, the why, and the lean row's text, Claude's proposal, sealed
//   in it (ledger-events.cjs) — standing over the proposal as the departure
//   rule holds (ledger-verdicts.cjs); where Claude leaned to keep, under the
//   built-otherwise mark, the keep is the lean, sealed so, moving no one.
//   Nothing it relies on changes: no replacement lands, so nothing is
//   affected; and where the decision is affected by the replacement the keep
//   names as its cause, keeping it confirms it still holds against it
//   (ledger-affected.cjs).
// - `--dont-care [--handed [--named]]`, nothing on stdin: the person's "don't care"
//   settles this question alone (16.5.4), Claude's lean landing at the id the draw minted
//   as the builder's (9.2.14) — Claude's line, given `dont-care`, holding the
//   lean row's answer, the other rows' as what it rules out and Claude's why,
//   as a call that proceeds lands, moving no one. A fact refuses it: its
//   answer is the person's alone, Claude's lean given or not. On a blind
//   question Claude's sealed answer lands so too, the person never having
//   seen it: no reveal, but Claude's
//   answer named as the builder's — by the receipt in the build, by a line of
//   the reveal's display outside it — and its raise event carries no weight
//   (trust-evidence.cjs); on Claude's call gone ahead, the call stands as
//   built, kept as a keep keeps it, given `dont-care`, its task never marked
//   changed; and where Claude leaned to keep the decision, it is kept so,
//   given `dont-care`, moving no one. Where the call's kind stands under a
//   care entry in this project, and the person's "don't care" answers to it
//   now run a multiple of three in a row, blind or not (person.cjs), the
//   response cues Claude to propose dropping the entry (16.5.6).
// - `--handed`: the person handed the call over to Claude without seeing
//   Claude's answer — the rest of the topic, or, with `--named`, this one
//   point they named — so Claude's lean lands as its call, given
//   `your-call`, and its raise event, marked `handed`, carries no weight, as
//   a blind one's does: Claude's answer was never shown them
//   (trust-evidence.cjs). Handed over with the rest, it is refused, nothing
//   written, on a call the ask rule always puts to the person (`always`),
//   read as it stands — whether its question is a point from before or a
//   soft decision from the ledger, the experiment holding it, and the care
//   entries now: such a call is
//   theirs to see, whatever they handed over with the rest. Named, the
//   person handed that one point over themselves, so it lands whatever
//   always puts it to them. What the ledger's read said on the way comes
//   back as warnings.
// - The person's own words on Claude's call are read before anything lands
//   (answer-reader.cjs): the separate call reads their text against
//   Claude's rows for the one it picks, so the entry and the event agree on
//   whether it took the lean (16.19.1). They are read only where the answer
//   would land: first, read as the landing reads under the lock, a raise
//   the ledger holds the answer to is answered already, its words unread,
//   and one no longer answerable — its question closed, its decision
//   replaced, its park gone — is refused as the landing refuses it. A
//   keep, a pick and a fact's words are never read.
// - Who moved whom is the engine's alone (5.3.10): a pick other than the
//   lean, the person's own words read as another row or as none, and a keep,
//   where Claude leaned to a proposal, stood over it; own words read as the
//   lean's row move no one, and a pick of the lean none, or the person come
//   round to it where Claude says so on stdin — never on a blind question,
//   whose lean they never saw. Any other value given refuses the answer.
//   Claude proposed the replacement, so no answer to it is the person's
//   reversal of an agreement of theirs: none logs a reversal.
// - The same command lands the trust log's raise event (16.13.3,
//   ledger-write.cjs): the line it landed — an entry, or a keep — the sort,
//   the lean's key and the answer's — null for the person's own words, free
//   text, typed, with the row the separate call read from them, null for
//   none (16.19.1, 16.19.8); a "don't care", the lean's — how it came,
//   whether the person didn't follow, whether it was their "don't care",
//   and whether they handed it over,
//   the sealed label and its kind, and what the call was decided
//   from beyond its label, as sealed — whether it blocked build work
//   (16.4.7), whose the decision it would replace was (16.5.7), Claude's
//   mark (19.4.20, 19.4.22) — under the sealed model; never a word of the
//   question, the rows, the why or the person's words. An answer was
//   pressed where the gate mod announced itself and its last press sent
//   that row from this raise's menu after the raise was drawn (gate.cjs);
//   anything else was typed.
// - Once (E3): under the writer lock, a ledger holding the minted id means
//   the raise is answered: a rerun, after a kill past the append or once
//   the answer landed, writes no second line and logs no second event, and
//   says the raise was answered already, with the row the line holds — a
//   keep's `keep`, an entry's the row whose text it holds, else the
//   person's own words — so Claude knows its own answer did not land. A
//   rerun after a kill before the append lands its own answer, the event
//   the killed run kept let go (trust-log.cjs). Else the question must
//   still be open, or the decision a replacement proposes to replace still
//   current, or nothing is recorded, the person's answer staying in the
//   conversation: a decision replaced since is named with what replaced it,
//   to raise again on. The seal is marked answered after the commit, with
//   the answer the ledger holds, and keeps the first it was marked with:
//   the ledger, not the seal, says whether a raise is answered.
// - Once the person's answer to Claude's call lands in a topic's
//   discussion — never a fact's, nor one answered already — the decision
//   point is asked whether Claude offers to settle the rest of the topic
//   (16.8.1, decision-point.cjs `convergenceDue`); where it is due, the
//   response carries the cue: the unit, the topic and the agreements in a
//   row there (convergence.cjs).
// - "I don't follow" logs a raise event in the trust log alone — no entry,
//   no answer, no reading (16.9.3, 16.12.3) — and counts it on the seal;
//   the raise stays open, to be shown again. On a raise the ledger holds
//   the answer to — an old screen's press — it logs and counts nothing,
//   and says the raise was answered already, with the row the line holds.
// - The draw, `raise draw` and `show` take no writer lock: each writes the
//   conversation's folder alone, its seal under the seals' own lock. The
//   answer, a proceed's landing and a park take it around their ledger
//   write, as `ledger` does.
// ---------------------------------------------------------------------------

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { messageOf, stdinObject } = require('../kernel/call.cjs');
const { LOCK_TIMEOUT_MS, isObject, writeJsonAtomic, withStateLockFile } = require('../kernel/manifest-io.cjs');
const { handedSession } = require('../kernel/process.cjs');
const { findStateRoot, stateRoot } = require('../kernel/state-root.cjs');
const { BUILD_PHASES } = require('../kernel/manifest-schema.cjs');
const { conversationDir } = require('./conversation.cjs');
const { newId, shortId } = require('./ledger-ids.cjs');
const { carrying } = require('./ledger.cjs');
const { ROW_FIELDS, CALL_FIELDS: CALL_SHAPE, ASKED_BLIND, CARRIED_SESSION, entryKind } = require('./ledger-events.cjs');
const { ID_FACTS, readFolded, foldLedger, questionStands, laterOf, answersOf, notCurrent, factsOf, replacementsOf, keptOf, whoseDecision } = require('./ledger-fold.cjs');
const { liveness, manifestOf } = require('./ledger-units.cjs');
const { holding } = require('./experiment-question.cjs');
const { topicTitle, quickFixBuild, investigationUnderWay, fixesUnderWay } = require('./derivations.cjs');
const { verbUsage, writePlaced, landRaised, callLogged, staleness } = require('./ledger-write.cjs');
const { OVER_THE_LEAN, BACK_TO_THE_LEAN, derivedMove } = require('./ledger-verdicts.cjs');
const { judgeDecisionAsync } = require('./ledger-one-decision.cjs');
const { labelledBeside, questionText, kindOf, hardToUndo } = require('./labeller.cjs');
const { readOnRaise } = require('./answer-reader.cjs');
const { type, TEXT, LINE, ALWAYS_MARKS, listOf } = require('./event-fields.cjs');
const { isShownTask, parseShownTask } = require('./task-id.cjs');
const { markChanged, beingRead } = require('./round-report.cjs');
const { stepTurn } = require('./task-verbs.cjs');
const { clearStop } = require('./position.cjs');
const { withStateLock, migrationRuns } = require('./state-worktree.cjs');
const { record, modelOf, projectId } = require('./trust-log.cjs');
const { careEntries, dropCue } = require('./person.cjs');
const { projectName } = require('./state-checks.cjs');
const { RAISE_SHOWN, raiseMenu, clearGateShown, isPressed } = require('./gate.cjs');
const { drawnRows, drawnNumber, rowDrawn, keepingRow, leanShown, raiseScreen, revealScreen, leftScreen } = require('./projections/raise.cjs');
const { evidenceOf } = require('./trust-evidence.cjs');
const { alikeOn } = require('./trust-counts.cjs');
const decisionPoint = require('./decision-point.cjs');
const { alwaysReason } = require('./ask-rule.cjs');
const questions = require('./questions.cjs');
const { assertRootCauseAt } = require('./investigation-log.cjs');

/** @typedef {import('./event-fields.cjs').Type} Type */
/** @typedef {import('./decision-point.cjs').Decision} Decision */
/** @typedef {import('./ask-rule.cjs').By} By */
/** @typedef {import('./experiment-question.cjs').Holding} Holding */
/** @typedef {import('./decision-point.cjs').At} At */
/** @typedef {import('./event-fields.cjs').Always} Always */
/** @typedef {import('./ledger-events.cjs').DecidedBy} DecidedBy */
/** @typedef {import('./ledger-fold.cjs').Folded} Folded */
/** @typedef {import('./ledger-write.cjs').Landed} Landed */
/** @typedef {import('./labeller.cjs').Label} Label */
/** @typedef {{key: string, name: string, text: string, notice: string}} Row */
/**
 * Claude's call, as the draw takes it on stdin.
 * @typedef {{question: string, rows: Row[], lean: string, why: string, sort: 'one'|'several', mechanism: string, product_wide: boolean, stepped_back?: string[]}} Call
 */
/**
 * A fact only the person holds, as the draw takes it on stdin: no sort, and
 * Claude's lean and why only where it has one.
 * @typedef {{question: string, rows: Row[], mechanism: string, product_wide: boolean, lean?: string, why?: string}} Fact
 */
/** @typedef {import('./ledger-write.cjs').Place} Place */
/** @typedef {import('./ledger-write.cjs').Linked} Linked */
/** @typedef {import('./ledger-write.cjs').Lands} Lands */
/** @typedef {'pressed'|'typed'} Via */
/**
 * The replacement a raise proposes: the decision it replaces, the reason
 * and the cause, by full id; and the row keeping that decision as it
 * stands, its answer as the draw found it — drawn only where no row of
 * Claude's holds that answer (projections/raise.cjs, `drawnRows`).
 * @typedef {{entry: string, reason: string, cause: string|null, keep: Row}} Replacing
 */
/**
 * What a raise is about: the question it answers — null on a replacement —
 * the entries it relies on, and the replacement it proposes, or null.
 * @typedef {{answers: string|null, relies_on: string[], replaces: Replacing|null}} Target
 */
/** The person's answer as the seal keeps it: when, and the row's key, null for their own words. @typedef {{at: string, answer: string|null}} Answered */
/** @typedef {import('./questions.cjs').Parks} Parks */
/**
 * What every raise's seal holds.
 * @typedef {object} Sealed
 * @property {number} v
 * @property {string} id the raise's, and its entry's
 * @property {string} menu the menu it is declared as
 * @property {Place} place
 * @property {string|null} answers the question's id, null on a replacement
 * @property {string[]} relies_on
 * @property {Replacing|null} replaces
 * @property {string[]} rows_judged the rows whose answer and what it rules out the one-decision check judged one rule
 * @property {Label|null} label the labeller's, null where it gave none — a fact's always
 * @property {string|null} model the model the call was decided under, by its id: null where it was unread, and a fact's always
 * @property {boolean} blocks_build whether it blocks build work, as the decision point decided it (`DecidedFrom`)
 * @property {DecidedBy|null} replaced_by whose the decision it would replace is, null on a question
 * @property {Always|null} always Claude's mark that it always asks, null for none
 * @property {string|null} measured the experiment holding its question, by its id, null for none
 * @property {string|null} chain the question's id its blind draw hashes, the first entry of its chain — on a blind question drawn on Claude's call gone ahead, the chain of the question that call answers — null on any other replacement
 * @property {string} reason
 * @property {By} by which part of the ask rule sent it: a rule that always asks it, whose reason its face says (16.9.2), or the counts — a fact's always the rule
 * @property {boolean} blind whether it is asked blind, Claude's answer held back until the person's is given (16.17.2)
 * @property {string} at when it was shown
 * @property {string} raised when its call was decided: as it was sealed, or, drawn from the build, as its question parked
 * @property {Answered|null} answered
 * @property {number} didnt_follow
 * @property {Parks|null} parks the question waiting in the build it was drawn from, or null
 * @property {boolean} talk whether it is put in the talk, drawn on no screen, as decided when it was sealed (`inTheTalk`)
 */
/** A raise of Claude's call, as sealed. @typedef {Sealed & {call: Call, fact: false}} CallSeal */
/** A raise of a fact, as sealed. @typedef {Sealed & {call: Fact, fact: true}} FactSeal */
/** A raise as sealed in the conversation's folder. @typedef {CallSeal|FactSeal} Seal */
/**
 * What a draw did: the raise sealed and drawn — asked, or asked blind — or
 * the conversation's open seal of the question, or of the replacement,
 * drawn again; Claude's call landed, the decision point letting it
 * proceed; or Claude sent to check.
 * @typedef {Asked & {seal: Seal, redrawn: boolean, warnings: string[]} | {decision: 'proceed', reason: string, always: false, landed: Landed} | Checking} Drawn
 */
/** Claude sent to find the answer out, nothing drawn. @typedef {{decision: 'check', reason: string, always: false, warnings: string[]}} Checking */
/**
 * A raise that asks: asked, or asked blind, why, and whether the ask rule
 * always puts it to the person — so no answer the person handed over with
 * the rest of the topic, without seeing it, lands it (`--handed`).
 * @typedef {{decision: 'ask'|'blind', reason: string, always: boolean}} Asked
 */
/**
 * What a raise in the build did that asks, or asks blind: its task parked,
 * or its question waiting parking none — the question's number, the task or
 * null, the park's short id, its commit, and the line Claude says — or found
 * parked already; and, where Claude's call went ahead while its blind
 * question waits (16.17.6), the call landed.
 * @typedef {Asked & {parked: string, task: string|null, id: string, committed: string|null, line: string, landed?: Landed, already?: true, note?: string, warnings?: string[]}} Parked
 */
/**
 * The person's answer as its entry and its event hold it: the entry's
 * text, why, what it rules out and who moved whom; the event's answer — the
 * row's key, null for the person's own words — whether it came as free
 * text, how, and the row the separate call read from free text, null for
 * none.
 * @typedef {{text: string, why: string, rules_out: string[], who_moved_whom: string, answer: string|null, with_text: boolean, via: Via, reading: string|null}} Given
 */
/**
 * How a raise lands, and what is checked under the lock before its links
 * resolve: its write, its links as sealed, what its content holds beyond
 * the answer, and the check.
 * @typedef {{lands: Lands, linked: Linked, content: Record<string, unknown>, checkRead: import('./ledger-write.cjs').ReadCheck}} Landing
 */
/**
 * The person's answer as its raise event holds it: the row's key — `keep`
 * for a keep, null for their own words — how it came, whether it came as
 * free text, the row the separate call read from free text, null for none,
 * whether it was their "don't care", and whether that "don't care" was
 * handed over, the call never seen.
 * @typedef {{answer: string|null, via: Via, with_text: boolean, reading: string|null, dont_care: boolean, handed: boolean}} Logged
 */
/** The person's answer as they gave it: the row's answer, or their own words. @typedef {{text: string, own: boolean}} Yours */
/**
 * A blind raise's reveal: what the person gave, Claude's lean, whether they
 * took it, and on the question's kind, none for none, how often Claude
 * picked as they did, `alike` of the last `of`.
 * @typedef {{yours: Yours, lean: string, took: boolean, kind: string|null, alike: number, of: number}} Reveal
 */
/**
 * The person's answer as it lands: its landing, its line's content, the
 * row's key it answers with — null for the person's own words — what its
 * raise event holds of it, null for a fact's, which logs none, and the
 * answer as they gave it; where its raise event names an entry other
 * than the line it lands, that entry (`kept`); and what a read on the way
 * said, its warnings.
 * @typedef {Landing & {answer: string|null, logged: Logged|null, yours: Yours, names?: string, warnings?: string[]}} Answering
 */
/** How the person handed a call over: not at all, with the rest of the topic, or by naming this one point. @typedef {'none'|'rest'|'named'} Handover */

const SEAL_VERSION = 1;
const SAID = 'raise';
const ANSWER_SAID = 'raise answer';

/** Why the person's "don't care" keeps Claude's call gone ahead, as the keep holds it. */
const LEFT_TO_THE_BUILDER = 'They don\'t mind which: left to the builder.';
const DRAW_SAID = 'raise draw';
// What a raise takes no flag for, of the write its answer lands as: the
// task, which a raise in the build names by what it parks.
const NO_TASK = ['task'];
const PARKS = '--parks';
const PARKS_USAGE = `[${PARKS} <phase>.<n>]`;
const ALWAYS = '--always';
const BUILT_OTHERWISE = 'built-otherwise';
const ALWAYS_USAGE = `[${ALWAYS} ${ALWAYS_MARKS.join('|')}]`;
const QUESTION_ALWAYS_USAGE = `[${ALWAYS} ${ALWAYS_MARKS.filter((mark) => mark !== BUILT_OTHERWISE).join('|')}]`;
const QUESTION_USAGE = `${verbUsage('decide', SAID, NO_TASK)} ${PARKS_USAGE} ${QUESTION_ALWAYS_USAGE}   (the call as JSON on stdin)`;
const REPLACE_USAGE = `${verbUsage('replace', SAID, NO_TASK)} ${PARKS_USAGE} ${ALWAYS_USAGE}   (the call as JSON on stdin)`;
const FACT = '--fact';
const FACT_USAGE = `${verbUsage('decide', SAID, NO_TASK)} ${FACT}   (the fact's question as JSON on stdin)`;
const SHOW_USAGE = 'raise show <id> [--technical]';
const HANDED = '--handed';
const NAMED = '--named';
const ANSWER_USAGE = `raise answer <id> (--pick <n> | --own | --dont-care [${HANDED} [${NAMED}]] | --didnt-follow)   (a pick's or own words' answer as JSON on stdin)`;
const DRAW_USAGE = 'raise draw <work-unit> <question>   (by its number, Q{n}, or its park\'s id)';
const RAISE_USAGE = [QUESTION_USAGE, REPLACE_USAGE, FACT_USAGE, SHOW_USAGE, ANSWER_USAGE, DRAW_USAGE, questions.ASIDE_USAGE, questions.WAITING_USAGE].join('\n');
// The sub-verbs, each a word where a draw names a place, `<unit>.<phase>`.
const SUB_VERBS = Object.freeze(['show', 'answer', 'draw', 'aside', 'waiting']);
const ONLY_YOU_KNOW = 'Only you know this: it\'s a fact I can\'t check.';
// Why a point the migration raises asks: a decision its sources from before
// Ledger left unsettled, the person's alone to make — never a fact.
const YOURS_TO_DECIDE = 'Only you can decide this: nothing from before Ledger settles it.';
// The key of the row a raise on a replacement draws for keeping the decision.
const KEEP = 'keep';
// The screen's own words, which no row's key may be in any case: the
// mechanism's toggle, "I don't follow", the comment, and keeping a decision
// as it stands — kept on every raise, so a raise event's `keep` always
// means a keep.
const SCREEN_KEYS = ['t', 'e', 'technical', 'explain', 'comment', KEEP];
const SEALS_LOCK = { timeoutMs: LOCK_TIMEOUT_MS, name: 'the lock on the conversation\'s raises' };
// What the conversation sent to check, each by the raise checked (`checkedAs`).
const RAISE_CHECKED = 'raise-checked.json';
const CHECKED_LOCK = { timeoutMs: LOCK_TIMEOUT_MS, name: 'the lock on what the conversation sent to check' };
// The word the screen's "I don't follow" row is sent as (projections/raise.cjs).
const EXPLAIN = 'explain';
// A pick naming a row by the number the screen draws it under.
const NUMBER = /^\d+$/;

const ROWS = type('a list of rows', Array.isArray);
// Who moved whom as stdin gives it: whatever it holds, the engine rules on it (`movedBy`).
const MOVED = type('who moved whom', () => true);

/** What the call holds, each field's type: its rows checked one by one (`checkEachRow`). @type {Readonly<Record<string, Type>>} */
const CALL_FIELDS = Object.freeze({ ...CALL_SHAPE, rows: ROWS });

/** What the call may hold besides: what Claude's step back found. @type {Readonly<Record<string, Type>>} */
const CALL_MAY = Object.freeze({ stepped_back: type('a list of lines, one at least', (v) => Array.isArray(v) && v.length > 0 && v.every((line) => LINE.test(line))) });

/** What a fact holds, each field's type. @type {Readonly<Record<string, Type>>} */
const FACT_FIELDS = Object.freeze({ question: CALL_SHAPE.question, rows: ROWS, mechanism: CALL_SHAPE.mechanism, product_wide: CALL_SHAPE.product_wide });

/** What a fact may hold besides: Claude's lean and why, given together. @type {Readonly<Record<string, Type>>} */
const FACT_MAY = Object.freeze({ lean: CALL_SHAPE.lean, why: CALL_SHAPE.why });

/**
 * What the answer on stdin holds, by how the person answered — `fact` a
 * pick on a fact, which moves no one; `blind` a pick on a blind question,
 * whose lean the person never saw, so never came round to: the fields it
 * needs, and those it may give.
 * @type {Readonly<Record<'pick'|'own'|'keep'|'fact'|'blind', {needs: Readonly<Record<string, Type>>, may: Readonly<Record<string, Type>>}>>}
 */
const ANSWER_FIELDS = Object.freeze({
  pick: { needs: { why: TEXT }, may: { who_moved_whom: MOVED } },
  own: { needs: { text: TEXT, why: TEXT }, may: { rules_out: listOf(TEXT) } },
  keep: { needs: { why: TEXT }, may: {} },
  fact: { needs: { why: TEXT }, may: {} },
  blind: { needs: { why: TEXT }, may: {} },
});

/**
 * Refuse a value holding a field neither `fields` nor `optional` names,
 * lacking one of `fields`, or holding one of another type, `where` saying
 * where.
 * @param {Record<string, unknown>} value @param {Readonly<Record<string, Type>>} fields @param {string} where
 * @param {Readonly<Record<string, Type>>} [optional]
 */
function checkFields(value, fields, where, optional = {}) {
  const all = { ...fields, ...optional };
  const names = Object.keys(all);
  const stray = Object.keys(value).find((name) => !Object.hasOwn(all, name));
  if (stray !== undefined) throw new Error(`${where} has no field ${stray} — it holds ${names.join(', ')}`);
  for (const name of names) {
    if (!Object.hasOwn(value, name)) {
      if (Object.hasOwn(fields, name)) throw new Error(`${where} needs ${name}`);
    } else if (!all[name].test(value[name])) {
      throw new Error(`${where}'s ${name} is not ${all[name].is}`);
    }
  }
}

/**
 * Refuse a row of another shape, and a key two rows share, the screen
 * keeps, or that is a number other than the row's place from 1: a pick
 * reads a number as the row drawn under it, and Claude's rows are drawn
 * first in the call's order, so a key that is its place names one row
 * either way. A blind question draws its rows in another order, and holds
 * all the same, its seal keying each row by its place (`inBlindOrder`).
 * @param {Row[]} rows
 */
function checkEachRow(rows) {
  rows.forEach((row, i) => {
    if (!isObject(row)) throw new Error(`raise: the call's rows[${i}] is not a row — {${Object.keys(ROW_FIELDS).join(', ')}}`);
    checkFields(row, ROW_FIELDS, `raise: the call's rows[${i}]`);
    if (SCREEN_KEYS.includes(row.key.toLowerCase())) throw new Error(`raise: the call's rows[${i}] takes the key ${row.key}, which the screen keeps for itself — ${SCREEN_KEYS.join(', ')} are its own, in any case`);
    if (NUMBER.test(row.key) && row.key !== String(i + 1)) throw new Error(`raise: the call's rows[${i}] takes the key ${row.key}, a number other than its place — a row keyed by a number is keyed by its place among the rows, ${i + 1}, as the screen numbers it, since a pick of a number is the row drawn under it`);
    if (rows.findIndex((other) => other.key === row.key) !== i) throw new Error(`raise: the call's rows share the key ${row.key} — each row's key is its own`);
  });
}

/**
 * Refuse rows that offer no choice — fewer than two, or on a replacement no
 * proposal, keeping the decision being the screen's own row — a row
 * `checkEachRow` refuses, and a lean naming no row of Claude's, but keep on
 * a replacement under the mark `always` names built-otherwise, where
 * Claude's own read may be that the decision should stand.
 * @param {Call} call @param {boolean} replacing @param {Always|null} always
 */
function checkRows({ rows, lean }, replacing, always) {
  if (replacing && rows.length === 0) throw new Error('raise: the call proposes no answer — a raise on a replacement proposes one at least, beside keeping the entry as it stands');
  if (rows.length < 2 && !replacing) throw new Error(`raise: the call has ${rows.length} row${rows.length === 1 ? '' : 's'} — a raise offers the person a choice of two at least`);
  checkEachRow(rows);
  if (lean === KEEP && replacing && always === BUILT_OTHERWISE) return;
  if (replacing && lean === KEEP) throw new Error(`raise: the call leans to ${KEEP}, the entry as it stands — a raise on a replacement leans to one of its proposals, but under ${ALWAYS} ${BUILT_OTHERWISE}, where the code was built otherwise than the decision`);
  checkLean(rows, lean);
}

/** Refuse a lean naming no row of `rows`. @param {Row[]} rows @param {string} lean */
function checkLean(rows, lean) {
  if (!rows.some((row) => row.key === lean)) throw new Error(`raise: the call leans to ${lean}, and no row has that key — its rows: ${rows.length === 0 ? 'none' : rows.map((row) => row.key).join(', ')}`);
}

/**
 * The call on stdin, checked whole — as a raise on a replacement's where
 * `replacing`, under the mark `always`.
 * @param {string} stdin @param {boolean} replacing @param {Always|null} always
 * @returns {Call}
 */
function callOf(stdin, replacing, always) {
  const call = stdinObject(stdin, SAID, 'the call');
  checkFields(call, CALL_FIELDS, 'raise: the call', CALL_MAY);
  checkRows(/** @type {Call} */ (call), replacing, always);
  return /** @type {Call} */ (call);
}

/**
 * The fact on stdin, checked whole: its rows, where it gives any, each
 * checked as a call's row is; and Claude's lean, where it gives one, with
 * its why, naming a row.
 * @param {string} stdin
 * @returns {Fact}
 */
function factOf(stdin) {
  const fact = stdinObject(stdin, SAID, 'the call');
  checkFields(fact, FACT_FIELDS, 'raise: the call', FACT_MAY);
  checkEachRow(/** @type {Row[]} */ (fact.rows));
  if (Object.hasOwn(fact, 'lean') !== Object.hasOwn(fact, 'why')) throw new Error('raise: a fact\'s lean comes with its why — give both, or neither');
  if (Object.hasOwn(fact, 'lean')) checkLean(/** @type {Row[]} */ (fact.rows), /** @type {string} */ (fact.lean));
  return /** @type {Fact} */ (fact);
}

/**
 * The draw's argv without `--fact`, and whether it was given. Refuses it
 * given twice, and given with `--replaces`.
 * @param {string[]} args
 * @returns {{fact: boolean, rest: string[]}}
 */
function factFlag(args) {
  const rest = args.filter((arg) => arg !== FACT);
  const given = args.length - rest.length;
  if (given > 1) throw new Error(`raise takes ${FACT} once — Usage: engine ${FACT_USAGE}`);
  if (given === 1 && rest.includes('--replaces')) throw new Error(`raise ${FACT} takes no --replaces: a fact that changes is the person's to say, and the decision it changes is replaced as any other — Usage: engine ${FACT_USAGE}`);
  return { fact: given === 1, rest };
}

/**
 * The draw's argv without `--parks` and its task, and the task, or null
 * where it is not given. Refuses it given twice or with no task, a task not
 * as screens show one, and `--task` — a raise names its task by what it
 * parks.
 * @param {string[]} args
 * @returns {{parks: string|null, rest: string[]}}
 */
function parksFlag(args) {
  if (args.includes('--task')) throw new Error(`raise takes no --task — a raise in the build names its task with ${PARKS} <phase>.<n>, which a call that proceeds lands for — Usage: engine ${QUESTION_USAGE}`);
  const at = args.indexOf(PARKS);
  if (at === -1) return { parks: null, rest: args };
  if (args.indexOf(PARKS, at + 1) !== -1) throw new Error(`raise takes ${PARKS} once — Usage: engine ${QUESTION_USAGE}`);
  const task = args[at + 1];
  if (!isShownTask(task)) throw new Error(`raise: ${PARKS} takes the task it parks, as screens show it, <phase>.<n> — not ${task === undefined ? 'nothing' : `"${task}"`}`);
  return { parks: task, rest: [...args.slice(0, at), ...args.slice(at + 2)] };
}

/**
 * The draw's argv without `--always` and its mark, and the mark, or null
 * where it is not given. Refuses it given twice, with no mark or one of
 * none, and on a fact, which always asks.
 * @param {string[]} args @param {boolean} fact
 * @returns {{always: Always|null, rest: string[]}}
 */
function alwaysFlag(args, fact) {
  const at = args.indexOf(ALWAYS);
  if (at === -1) return { always: null, rest: args };
  if (fact) throw new Error(`raise ${FACT} takes no ${ALWAYS}: a fact always asks — Usage: engine ${FACT_USAGE}`);
  if (args.indexOf(ALWAYS, at + 1) !== -1) throw new Error(`raise takes ${ALWAYS} once — Usage: engine ${QUESTION_USAGE}`);
  const mark = /** @type {Always} */ (args[at + 1]);
  if (!ALWAYS_MARKS.includes(mark)) throw new Error(`raise: ${ALWAYS} takes ${ALWAYS_MARKS.slice(0, -1).join(', ')} or ${ALWAYS_MARKS.at(-1)} — not ${mark === undefined ? 'nothing' : `"${mark}"`}`);
  return { always: mark, rest: [...args.slice(0, at), ...args.slice(at + 2)] };
}

/**
 * Why a raise at the place parks nothing, drawn in the conversation as
 * anywhere else, or null where it is made in the build, which parks: a
 * place outside the build.
 * @param {Place} place @returns {string|null}
 */
function unparkedAt({ phase }) {
  return BUILD_PHASES.includes(phase) ? null : `${phase} is none of its phases — ${BUILD_PHASES.join(' or ')}`;
}

/**
 * Whether a raise parks, as one made in the build does (`unparkedAt`):
 * at a quick-fix's places, only one naming the task it parks, its builder's
 * question — one Claude raises in the quick-fix's conversation is drawn
 * there, parking nothing (19.5.25). Refused where it names a task it parks
 * outside the build, and where the task it parks is one the tracker lacks
 * or that has ended.
 * @param {string} cwd @param {Place} place @param {string|null} parks
 * @returns {boolean}
 */
function checkBuildPlace(cwd, place, parks) {
  const unparked = unparkedAt(place);
  if (unparked !== null && parks !== null) throw new Error(`raise ${PARKS} parks a task in the build, and ${unparked}`);
  if (parks !== null) require('./task-parks.cjs').checkParkable(cwd, place.unit, parks, SAID);
  if (unparked !== null) return false;
  const manifest = /** @type {Record<string, any>} */ (manifestOf(/** @type {string} */ (findStateRoot(cwd)), place.unit));
  return parks !== null || !quickFixBuild(manifest);
}

/**
 * Refuse a proposal whose answer is the decision's as it stands, which
 * `short` names: keeping it is the screen's own row.
 * @param {Call} call @param {Replacing} replacing @param {string} short
 */
function checkProposals({ rows }, { keep }, short) {
  const same = rows.find((row) => row.text === keep.text);
  if (same !== undefined) throw new Error(`raise: the call's row ${same.key} proposes ${short}'s answer as it stands — a replacement changes it, and keeping it is the screen's own row`);
}

/**
 * The row keeping a decision as it stands, its answer `text`: where the
 * code was built otherwise than the decision (`builtOtherwise`), keeping it
 * has the build change the code.
 * @param {string} text @param {boolean} changesCode @returns {Row}
 */
function keepRow(text, changesCode) {
  if (changesCode) return { key: KEEP, name: 'Keep it as decided', text, notice: 'the build changes the code to match' };
  return { key: KEEP, name: 'Keep it as it stands', text, notice: 'nothing changes' };
}

/**
 * The row the call leans to: one of its own, or under the built-otherwise
 * mark the row keeping the decision, which `replaces` holds.
 * @param {Call} call @param {Replacing|null} [replaces] @returns {Row}
 */
function leanRow({ rows, lean }, replaces = null) {
  if (lean === KEEP) return /** @type {Replacing} */ (replaces).keep;
  return /** @type {Row} */ (rows.find((row) => row.key === lean));
}

/** The answers of the call's rows but `row`: what that row rules out. @param {Call|Fact} call @param {Row} row */
function othersOf(call, row) {
  return call.rows.filter((other) => other !== row).map((other) => other.text);
}

/**
 * What the one-decision check judges of a row: its answer, and the other
 * rows as what it rules out; the why comes with the person's answer.
 * @param {Call} call @param {Row} row
 */
function entryOf(call, row) {
  return { text: row.text, why: null, rules_out: othersOf(call, row) };
}

/**
 * Every row judged by the one-decision check, the calls put at once, each
 * run logged as `run` says. Answers the keys of the rows it judged to hold
 * one rule; refuses where any row holds several, naming each such row and
 * its rules.
 * @param {Call} call @param {import('./ledger-one-decision.cjs').Run} run
 * @returns {Promise<string[]>}
 */
async function checkedRows(call, run) {
  const judged = await Promise.all(call.rows.map((row) => judgeDecisionAsync(entryOf(call, row), run)));
  const several = call.rows.flatMap((row, i) => {
    const one = judged[i];
    return 'rules' in one && one.rules.length > 1 ? [{ row: row.key, rules: one.rules }] : [];
  });
  if (several.length > 0) {
    const listed = several.map(({ row, rules }) => `  row ${row}:\n${rules.map((rule, n) => `    ${n + 1}. ${rule}`).join('\n')}`).join('\n');
    const err = new Error(`raise: ${several.length === 1 ? `row ${several[0].row} holds` : `rows ${several.map((s) => s.row).join(', ')} each hold`} several rules, and the entry a row lands as holds one — nothing drawn. Make each row one answer to the question, and raise what else it decides as a question of its own:\n${listed}`);
    throw carrying(Object.assign(err, { payload: { several } }), run.warnings);
  }
  return call.rows.filter((_, i) => 'rules' in judged[i]).map((row) => row.key);
}

/** What the labeller reads of a call: its question, and its rows, each its answer and what the person would notice. @param {Call} call */
function labelledText({ question, rows }) {
  return questionText(question, rows.map((row) => `${row.text} — ${row.notice}`));
}

/**
 * Every row judged by the one-decision check (`checkedRows`), and the call
 * labelled beside them: the keys of the rows judged one rule, and the
 * label, null where the labeller gave none.
 * @param {Call} call @param {import('./ledger-one-decision.cjs').Run} run
 * @returns {Promise<{judged: string[], label: Label|null}>}
 */
async function judgedAndLabelled(call, run) {
  const { done: judged, label } = await labelledBeside(checkedRows(call, run), labelledText(call));
  return { judged, label };
}

/** The conversation's seals file. @param {string} session */
function sealFile(session) {
  return path.join(conversationDir(session), RAISE_SHOWN);
}

/**
 * What a file of the conversation's raises keeps by id, as written; none
 * where there is no file. Refuses one that does not read, or holds nothing
 * by id, `what` saying what it holds.
 * @param {string} file @param {string} what
 * @returns {Record<string, unknown>}
 */
function readById(file, what) {
  if (!fs.existsSync(file)) return {};
  let held;
  try {
    held = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    throw new Error(`raise: ${what}, ${file}, cannot be read — ${messageOf(err)}`);
  }
  if (!isObject(held)) throw new Error(`raise: ${what}, ${file}, hold no raise by its id`);
  return held;
}

/**
 * `change` run holding the lock `lock` names beside the conversation's
 * `file`, its folder made where it is not: its answer.
 * @template T
 * @param {string} file @param {{timeoutMs: number, name: string}} lock @param {() => T} change
 * @returns {T}
 */
function lockedIn(file, lock, change) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return withStateLockFile(`${file}.lock`, change, lock);
}

/**
 * Every raise sealed in the conversation, by id, each as written — a seal
 * another release wrote among them.
 * @param {string} session
 * @returns {Record<string, unknown>}
 */
function readSeals(session) {
  return readById(sealFile(session), 'the conversation\'s raises');
}

/** @param {unknown} value @returns {value is Seal} */
function isSeal(value) {
  return isObject(value) && value.v === SEAL_VERSION;
}

/**
 * The question's chain in `folded`: the question, every wording of it, and
 * each decision that answered it or replaced one that did.
 * @param {Folded} folded @param {string} question @returns {{root: string, decisions: Set<string>}}
 */
function questionChain(folded, question) {
  const root = factsOf(folded, question).root;
  const answered = factsOf(folded, root).answered_by;
  return { root, decisions: new Set([...answered, ...answered.flatMap((id) => replacementsOf(folded, id))]) };
}

/**
 * Whether a raise is down the question's chain: one answering the question,
 * any wording of it, or one replacing a decision of its chain.
 * @param {Folded} folded @param {string} question @returns {(seal: Seal) => boolean}
 */
function downChain(folded, question) {
  const { root, decisions } = questionChain(folded, question);
  return (seal) => (seal.answers !== null && folded.facts.get(seal.answers)?.root === root)
    || (seal.replaces !== null && decisions.has(seal.replaces.entry));
}

/**
 * What the step back found, as the calling conversation's latest raise down
 * the question's chain sealed it; null where the conversation sealed none
 * holding it, or no conversation is handed.
 * @param {Folded} folded @param {string} question @returns {string[]|null}
 */
function steppedBackSealed(folded, question) {
  const session = handedSession();
  if (session === null) return null;
  const down = downChain(folded, question);
  const sealed = Object.values(readSeals(session))
    .filter((seal) => isSeal(seal) && !seal.fact && seal.call.stepped_back !== undefined && down(seal))
    .sort((a, b) => /** @type {Seal} */ (a).at.localeCompare(/** @type {Seal} */ (b).at));
  const latest = /** @type {CallSeal|undefined} */ (sealed.at(-1));
  return latest?.call.stepped_back ?? null;
}

/**
 * Every raise the conversation sealed at `place`, oldest first, read
 * without the seals' lock, as the board reads them: a seal of another
 * version passed over.
 * @param {string} session @param {Place} place @returns {Seal[]}
 */
function sealsAt(session, { unit, phase, topic }) {
  return /** @type {Seal[]} */ (Object.values(readSeals(session)).filter((seal) => isSeal(seal) && seal.place.unit === unit && seal.place.phase === phase && seal.place.topic === topic))
    .sort((a, b) => a.at.localeCompare(b.at));
}

/** A bug's investigation's places: its topic, and its own level. @param {string} unit @returns {Place[]} */
const investigationPlaces = (unit) => [unit, null].map((topic) => ({ unit, phase: 'investigation', topic }));

/** A quick-fix's fixes' places: its build, and its review. @param {string} unit @returns {Place[]} */
const fixPlaces = (unit) => BUILD_PHASES.map((phase) => ({ unit, phase, topic: null }));

/** The places a raise of no parked question waits at in the unit now (the header's). @param {Record<string, any>} manifest @returns {Place[]} */
function raisePlaces(manifest) {
  if (investigationUnderWay(manifest)) return investigationPlaces(manifest.name);
  return fixesUnderWay(manifest) ? fixPlaces(manifest.name) : [];
}

/**
 * Whether a raise the conversation sealed still waits on the person:
 * unanswered, its question open, or the decision it would replace current.
 * @param {import('./ledger-fold.cjs').Folded} folded @param {Seal} seal
 */
function sealWaits(folded, seal) {
  if (seal.answered !== null) return false;
  return seal.answers !== null ? questionStands(folded, seal.answers) === 'open' : notCurrent(folded, /** @type {NonNullable<Seal['replaces']>} */ (seal.replaces).entry) === null;
}

/**
 * The open seal of the question, or of the replacement of the decision,
 * `target` names: drawn for the question waiting in the build whose first
 * park is `park`, or, where it is null, raised at `place` for no question
 * waiting; or null.
 * @param {Record<string, unknown>} seals @param {Place} place @param {Target} target @param {string|null} park
 * @returns {Seal|null}
 */
function openSeal(seals, place, { answers, replaces }, park) {
  const open = Object.values(seals).find((seal) => isSeal(seal) && seal.answered === null && seal.answers === answers
    && (seal.replaces?.entry ?? null) === (replaces?.entry ?? null) && (seal.parks?.park ?? null) === park
    && seal.place.unit === place.unit && seal.place.phase === place.phase && seal.place.topic === place.topic);
  return /** @type {Seal|undefined} */ (open) ?? null;
}

/**
 * Change the conversation's raises holding a lock of their own, read again
 * as they stand under it, so raises drawn, answered or not followed at once
 * in one conversation keep each other's: `change` is given them, and `put`,
 * which writes one seal beside the rest. Answers what `change` answers.
 * @template T
 * @param {string} session @param {(seals: Record<string, unknown>, put: (seal: Seal) => void) => T} change
 * @returns {T}
 */
function changeSeals(session, change) {
  const file = sealFile(session);
  return lockedIn(file, SEALS_LOCK, () => {
    const seals = readSeals(session);
    return change(seals, (seal) => writeJsonAtomic(file, { ...seals, [seal.id]: seal }));
  });
}

/**
 * `seal` kept beside the conversation's raises, drawn; or, where an open
 * seal of its question or replacement was sealed while the draw waited, that
 * one, drawn again — a question waiting in the build holding the tasks it
 * parks as `seal` read them now. Refuses the raise where it cannot be
 * sealed.
 * @param {string} session @param {Place} place @param {Target} target @param {Seal} seal
 * @returns {{seal: Seal, redrawn: boolean}}
 */
function sealDrawn(session, place, target, seal) {
  try {
    return changeSeals(session, (seals, put) => {
      const open = openSeal(seals, place, target, seal.parks?.park ?? null);
      if (open === null) {
        put(seal);
        return { seal, redrawn: false };
      }
      if (seal.parks === null) return { seal: open, redrawn: true };
      const now = { ...open, parks: seal.parks };
      put(now);
      return { seal: now, redrawn: true };
    });
  } catch (err) {
    throw new Error(`raise: the raise could not be sealed in the conversation's folder — nothing drawn: ${messageOf(err)}`);
  }
}

/**
 * Where the question `answers` is no longer open — answered, merged into
 * another's answer, or moved to the roadmap as later — the question and
 * what closed it, said; null while it is open.
 * @param {string} answers @param {Folded} read
 * @returns {string|null}
 */
function notOpen(answers, read) {
  const stands = questionStands(read, answers);
  if (stands === 'open') return null;
  const short = (/** @type {string} */ id) => shortId(id, read.facts.keys());
  if (stands === 'later') return `${short(answers)}, which is moved to the roadmap as later, ${laterOf(read, answers)}`;
  const by = answersOf(read, answers).map(short).join(', ');
  return `${short(answers)}, which is ${stands === 'merged' ? `merged into the answer ${by}` : `answered by ${by}`}`;
}

/**
 * Refuse a raise of a question that is no longer open, naming what answers
 * it.
 * @param {string} answers @param {Folded} read
 */
function checkOpen(answers, read) {
  const stands = notOpen(answers, read);
  if (stands !== null) throw new Error(`raise --answers names ${stands} — a raise asks an open question`);
}

/**
 * Refuse, under the writer lock, the answer to a raise whose question is no
 * longer open, naming what answers it: nothing is recorded.
 * @param {string} answers @param {Folded} read
 */
function checkStillOpen(answers, read) {
  const stands = notOpen(answers, read);
  if (stands !== null) throw new Error(`${ANSWER_SAID}: the raise answers ${stands} now — nothing recorded: a raise answers an open question, and the person's answer stays in the conversation`);
}

/**
 * Refuse, under the writer lock, the answer to a raise on a replacement
 * whose decision is no longer current, naming the decision, what became of
 * it and what is current now, and the way on: raising it again. Nothing is
 * recorded.
 * @param {string} entry @param {Folded} read
 */
function checkStillCurrent(entry, read) {
  const why = notCurrent(read, entry);
  if (why === null) return;
  const short = (/** @type {string} */ id) => shortId(id, read.facts.keys());
  throw new Error(`${ANSWER_SAID}: the raise proposes replacing ${short(entry)}, ${staleness(read, entry, why, short)} — nothing recorded: raise it again on what is current, where it still calls for a change, and the person's answer stays in the conversation`);
}

/** The calling conversation's session id; refuses a command handed none. @param {string} said */
function sessionOf(said) {
  const session = handedSession();
  if (session === null) throw new Error(`${said}: no conversation to raise it in — Claude Code hands every command it runs a session id, and this one has none`);
  return session;
}

/**
 * What a raise's landing checks under the lock, in the words of the command
 * landing it: the question it answers still open; the decision it replaces
 * still current.
 * @typedef {{open: (answers: string, read: Folded) => void, current: (entry: string, read: Folded) => void}} Stands
 */

/** A proceed's, at the draw: a decision replaced since is `ledger replace`'s own refusal, in the draw's words. @type {Stands} */
const AT_THE_DRAW = Object.freeze({ open: checkOpen, current: () => {} });

/** The person's answer's. @type {Stands} */
const AT_THE_ANSWER = Object.freeze({ open: checkStillOpen, current: checkStillCurrent });

/**
 * How what a raise is about lands, the person's answer or Claude's call it
 * lets proceed, made for `task` in the build, else null: answering its
 * question, checked still open under the lock; or replacing the decision
 * for the reason and cause sealed, dropping its answer as it stood, checked
 * still current — each by `stands`.
 * @param {Target} target @param {Stands} stands @param {string|null} task
 * @returns {Landing}
 */
function landsAs({ answers, relies_on: reliesOn, replaces }, stands, task) {
  if (replaces === null) {
    const question = /** @type {string} */ (answers);
    return { lands: 'decide', linked: { answers, relies_on: reliesOn, task }, content: {}, checkRead: (read) => stands.open(question, read) };
  }
  const { entry, reason, cause, keep } = replaces;
  return { lands: 'replace', linked: { replaces: entry, reason, cause, relies_on: reliesOn, task }, content: { drops: [keep.text] }, checkRead: (read) => stands.current(entry, read) };
}

/**
 * Claude's answer as its line holds it, beyond what its landing holds
 * (`content`): Claude's, moving no one, the lean row's answer, the other
 * rows what it rules out, Claude's why, whether it is product-wide, and
 * what its step back found as its evidence (5.1.1), where it stepped back.
 * @param {Call} call @param {Record<string, unknown>} content
 */
function claudesAnswer(call, content) {
  const lean = leanRow(call);
  return {
    by: 'claude', who_moved_whom: 'none', ...content, text: lean.text, why: call.why, rules_out: othersOf(call, lean), product_wide: call.product_wide,
    ...(call.stepped_back === undefined ? {} : { evidence: call.stepped_back }),
  };
}

/**
 * Claude's call landed where the decision point lets it proceed: Claude's
 * decision answering the question, or its replacement of the decision —
 * the lean row's answer, the other rows what it rules out, and Claude's
 * why, its kind the label's — made for its task in the build, else for
 * none, logged as a call carrying its sort and label, and whether it
 * blocked build work, under the model it was decided under; at `id` where
 * one is minted for it, else at its own.
 * @param {string} cwd @param {Raising} raising @param {Call} call @param {Label|null} label @param {string[]} warnings @param {string|null} [id]
 * @returns {Landed}
 */
function proceeded(cwd, raising, call, label, warnings, id = null) {
  const { place, target, task, model } = raising;
  const { lands, linked, content, checkRead } = landsAs(target, AT_THE_DRAW, task);
  const { landed } = landRaised(cwd, {
    said: SAID,
    place,
    lands,
    linked,
    content: claudesAnswer(call, content),
    label,
    id,
    logs: callLogged(call.sort, model, decidedFrom(raising).blocks_build),
    checkRead: (read) => {
      checkRead(read);
      questions.checkUnparked(read, subjectOf(target), SAID);
    },
  }, warnings);
  return landed;
}

/** What a raise is about, as a question waiting in the build can be: the question it answers, or the decision it would replace. @param {Target} target */
function subjectOf({ answers, replaces }) {
  return { answers, replaces: replaces?.entry ?? null };
}

/**
 * A raise of Claude's call as drawn, beyond the call: the conversation, where
 * it is made and what it is about, whose the entry it would replace is,
 * the mark it always asks by, what the question it answers is marked in
 * the ledger (`Marks`), the task it is made for in the build, null where none, the
 * model of the session making the call, read once — the
 * model the call is decided under, sealed with it — the question's id a
 * blind draw hashes, the first entry of its chain, the same on every raise
 * of it, none for a replacement (`questionId`), and the experiment
 * holding the question it answers, as it stands, none for a replacement
 * (9.1.11, experiment-question.cjs `holding`).
 * @typedef {{session: string, place: Place, target: Target, replacedBy: DecidedBy|null, always: Always|null, marks: Marks, task: string|null, model: string|null, chain: string|null, measured: Holding|null}} Raising
 */
/**
 * What the question a raise answers is marked in the ledger, in any of its
 * wordings: whether it is a point from before, and discovery's lean where
 * it is a soft decision, null for none — neither on a replacement, which
 * answers no question.
 * @typedef {{from_before: boolean, lean: string|null}} Marks
 */
/**
 * What a raise asked seals beside its call: the rows the one-decision check
 * judged one rule, the label, the model the call was decided under — none
 * of each for a fact — the decision point's reason, which part of the rule
 * gave it, and whether it is asked blind.
 * @typedef {{rows_judged: string[], label: Label|null, model: string|null, reason: string, by: By, blind: boolean}} Asking
 */
/**
 * What the decision point decides a call from that its label does not hold
 * (E1), sealed with the call — in the conversation, or on its park — and
 * logged on its raise event, so a replay of the rule over the trust log
 * decides as it did: whether it blocks build work, made in the build for a
 * task (16.4.7); whose the decision it would replace is (16.5.7); Claude's
 * mark that it always asks (19.4.20, 19.4.22); the experiment holding the
 * question, by its id (9.1.11); and the question's id its
 * blind draw hashes, the first entry of its chain (16.17.4) — each null
 * where there is none.
 * @typedef {{blocks_build: boolean, replaced_by: DecidedBy|null, always: Always|null, measured: string|null, chain: string|null}} DecidedFrom
 */

/** What `raising`'s call is decided from beyond its label (`DecidedFrom`). @param {Raising} raising @returns {DecidedFrom} */
function decidedFrom({ task, replacedBy, always, measured, chain }) {
  return { blocks_build: questions.blocksBuild(task === null ? [] : [task]), replaced_by: replacedBy, always, measured: measured?.experiment ?? null, chain };
}

/**
 * Why the ask rule always puts a call of `unit` sealed as `sealed` to the
 * person (ask-rule.cjs `alwaysReason`), or null: its label and what it was
 * decided from as sealed, what its question is marked, `marks`, the
 * experiment holding it, `measured`, and the care entries as they stand
 * now.
 * @param {string} cwd @param {string} unit @param {{label: Label|null} & DecidedFrom} sealed @param {Marks} marks @param {Holding|null} measured
 * @returns {string|null}
 */
function alwaysWhy(cwd, unit, { label, replaced_by: replacedBy, always }, marks, measured) {
  const root = stateRoot(cwd);
  return alwaysReason({ label, replaced_by: replacedBy, measured, always, ...marks, care: careEntries(), project: { id: projectId(root), name: projectName(cwd) } });
}

/**
 * Whether a raise always reaches the person, as its response says
 * (`always`): a fact, which only they hold; else as `alwaysWhy` reads its
 * call of `unit` as sealed.
 * @param {string} cwd @param {string} unit @param {{label: Label|null} & DecidedFrom} sealed @param {boolean} fact @param {Marks} marks @param {Holding|null} measured
 */
function alwaysAsked(cwd, unit, sealed, fact, marks, measured) {
  return fact || alwaysWhy(cwd, unit, sealed, marks, measured) !== null;
}

/** The file of what the conversation sent to check. @param {string} session */
function checkedFile(session) {
  return path.join(conversationDir(session), RAISE_CHECKED);
}

/**
 * What the conversation sent to check: when, by the raise that was checked
 * (`checkedAs`).
 * @param {string} session @returns {Record<string, unknown>}
 */
function readChecked(session) {
  return readById(checkedFile(session), 'the conversation\'s raises sent to check');
}

/**
 * A raise marked as sent to check in the conversation, by the raise that was
 * checked, under the lock on what it sent, read again under it.
 * @param {string} session @param {string} checked
 */
function markChecked(session, checked) {
  const file = checkedFile(session);
  lockedIn(file, CHECKED_LOCK, () => writeJsonAtomic(file, { ...readChecked(session), [checked]: new Date().toISOString() }));
}

/**
 * The raise that was checked, as the conversation keeps it sent to check:
 * by the question it answers, or the decision it would replace, by its id,
 * and the task raising it, `<id> for <task>` — `for no task` where none
 * does — so only a raise whose own check came back is decided as one sent
 * to check already (16.11.7), whatever its words.
 * @param {Target} target @param {string|null} task
 */
function checkedAs({ answers, replaces }, task) {
  return `${answers ?? replaces?.entry} for ${task ?? 'no task'}`;
}

/**
 * Claude's call, labelled `label`, put through the decision point with what
 * it decides from (E1), blocking build work where it is made in the build
 * for a task: its answer. Where it sends Claude to check, the conversation
 * keeps the raise as sent to check.
 * @param {string} cwd @param {Raising} raising @param {Call} call @param {Label|null} label
 * @returns {import('./decision-point.cjs').Decided}
 */
function decided(cwd, raising, call, label) {
  const { session, place, target, task, model } = raising;
  const checked = checkedAs(target, task);
  /** @type {At} */
  const at = {
    label, place, ...decidedFrom(raising), measured: raising.measured, ...raising.marks,
    checked: Object.hasOwn(readChecked(session), checked),
    project: { root: /** @type {string} */ (findStateRoot(cwd)), name: projectName(cwd) }, model, now: Date.now(),
  };
  const answer = decisionPoint.decide(call, at);
  if (answer.decision === 'check') markChecked(session, checked);
  return answer;
}

/**
 * Where a raise is drawn and what it is about, its argv read and checked as
 * the write its answer lands as checks it before the lock — `ledger
 * replace`'s where it names `--replaces`, else `ledger decide`'s — in the
 * raise's words: a question it answers still open; a decision it replaces
 * a decision, its answer as it stands kept for the screen's own row, worded
 * for code built otherwise than it (`builtOtherwise`), and whose it is —
 * given `carried` where it stands from before Ledger, else who decided it,
 * or as the person's keep of it since was given, theirs or their "don't
 * care" (`whoseReplaced`). Its usage is a fact's where `fact`.
 * @param {string} cwd @param {string[]} args @param {string[]} warnings @param {boolean} fact @param {Always|null} always
 * @returns {{place: Place, target: Target, replacedBy: DecidedBy|null, short: (id: string) => string, read: import('./ledger-fold.cjs').Folded}}
 */
function placedRaise(cwd, args, warnings, fact, always) {
  const verb = args.includes('--replaces') ? 'replace' : 'decide';
  if (verb === 'decide' && always === BUILT_OTHERWISE) throw new Error(`raise: ${ALWAYS} ${BUILT_OTHERWISE} marks the replacement of a decision from before Ledger, and a raise answering a question replaces none — Usage: engine ${REPLACE_USAGE}`);
  const usage = `Usage: engine ${fact ? FACT_USAGE : { decide: QUESTION_USAGE, replace: REPLACE_USAGE }[verb]}`;
  const { at, linked, read, replacing } = writePlaced(cwd, verb, args, SAID, usage, warnings, NO_TASK);
  const place = { unit: at.unit, phase: at.phase, topic: at.topic };
  const short = (/** @type {string} */ id) => shortId(id, read.facts.keys());
  const reliesOn = /** @type {string[]} */ (linked.relies_on);
  if (replacing === null) {
    const answers = /** @type {string} */ (linked.answers);
    checkOpen(answers, read);
    return { place, target: { answers, relies_on: reliesOn, replaces: null }, replacedBy: null, short, read };
  }
  const entry = /** @type {string} */ (linked.replaces);
  const kind = entryKind(replacing);
  if (kind !== 'decision') throw new Error(`raise --replaces names ${short(entry)}, a ${kind} — a raise replaces a decision, the person picking its answer`);
  if (always === BUILT_OTHERWISE && replacing.session !== CARRIED_SESSION) throw new Error(`raise: ${ALWAYS} ${BUILT_OTHERWISE} marks code built otherwise than a decision the migration brought across, and ${short(entry)} was decided in Ledger, its session not the migration's`);
  const cause = /** @type {string|null} */ (linked.cause);
  const keep = keepRow(/** @type {string} */ (replacing.text), builtOtherwise(read, { entry, cause, replacing, always }));
  const replaces = { entry, reason: /** @type {string} */ (linked.reason), cause, keep };
  return { place, target: { answers: null, relies_on: reliesOn, replaces }, replacedBy: whoseReplaced(read, entry, replacing), short, read };
}

/**
 * Whether the decision `entry`, its line `replacing`, stands from before
 * Ledger as a raise to replace it reads it (21.6.16): its line the
 * migration's, whoever that line says made it, and no keep of the person's
 * on it since.
 * @param {Folded} read @param {string} entry @param {Record<string, unknown>} replacing
 */
function standsFromBefore(read, entry, replacing) {
  return replacing.session === CARRIED_SESSION && keptOf(read, entry).length === 0;
}

/**
 * Whose the decision `entry`, its line `replacing`, is as a raise to replace
 * it reads it (16.5.7, 21.6.16): given `carried` where it stands from before
 * Ledger (`standsFromBefore`), whoever its line says made it, so the ask
 * rule decides its replacement as any call's, and only the built-otherwise
 * mark always asks it; else as it stands decided (`whoseDecision`), the
 * person's own, made or kept in Ledger, always asking.
 * @param {Folded} read @param {string} entry @param {Record<string, unknown>} replacing
 * @returns {DecidedBy}
 */
function whoseReplaced(read, entry, replacing) {
  return standsFromBefore(read, entry, replacing) ? 'carried' : whoseDecision(read, entry);
}

/**
 * Whether a raise replacing the decision `entry`, its line `replacing`, is
 * about code built otherwise than it, so keeping it has the build change
 * the code: under the built-otherwise mark; or where the decision stands
 * from before Ledger (`standsFromBefore`) and the raise's cause is a
 * finding relying on it.
 * @param {Folded} read @param {{entry: string, cause: string|null, replacing: Record<string, unknown>, always: Always|null}} raising
 */
function builtOtherwise(read, { entry, cause, replacing, always }) {
  if (always === BUILT_OTHERWISE) return true;
  if (cause === null || !standsFromBefore(read, entry, replacing)) return false;
  const found = factsOf(read, cause);
  return found.kind === 'finding' && found.relies_on.includes(entry);
}

/**
 * What the question a raise about `answers` answers is marked in the
 * ledger, in any of its wordings (`Marks`); nothing for a replacement's,
 * which answers none.
 * @param {{facts: Folded['facts']}} read @param {{answers: string|null}} target @returns {Marks}
 */
function marksIn({ facts }, { answers }) {
  const question = answers === null ? undefined : facts.get(answers);
  return { from_before: (question?.from_before ?? null) !== null, lean: question?.lean ?? null };
}

/**
 * The id a blind draw hashes for a raise about `target` (16.17.4): the
 * root of its question's chain, so a rewording draws as the question did;
 * none on a replacement, which is never drawn blind.
 * @param {Folded} read @param {Target} target @returns {string|null}
 */
function questionId(read, { answers }) {
  return answers === null ? null : factsOf(read, answers).root;
}

/**
 * The experiment holding the question a raise about `target` answers, as
 * it stands (experiment-question.cjs `holding`), null for none or for a
 * replacement (9.1.11).
 * @param {string} cwd @param {Place} place @param {{answers: string|null}} target @param {string[]} warnings @returns {Holding|null}
 */
function measuredOn(cwd, { unit }, { answers }, warnings) {
  return answers === null ? null : holding(cwd, unit, answers, warnings);
}

/**
 * Claude's call on a blind question, and the rows the one-decision check
 * judged, `judged`, its rows in the order its question's id gives them —
 * each by the SHA-1 of the id and its key — and keyed by their places, 1
 * on, the lean and the rows judged keyed alike: so every draw of the
 * question draws them alike, and neither the order Claude wrote them in,
 * its lean most often first, nor their keys tells anything (16.17.2).
 * @param {Call} call @param {string[]} judged @param {string} question
 * @returns {{call: Call, judged: string[]}}
 */
function inBlindOrder(call, judged, question) {
  const rank = (/** @type {Row} */ row) => crypto.createHash('sha1').update(`${question}\n${row.key}`).digest('hex');
  const rows = [...call.rows].sort((a, b) => rank(a).localeCompare(rank(b)));
  const placed = new Map(rows.map((row, i) => [row.key, String(i + 1)]));
  const keyOf = (/** @type {string} */ key) => /** @type {string} */ (placed.get(key));
  return { call: { ...call, rows: rows.map((row) => ({ ...row, key: keyOf(row.key) })), lean: keyOf(call.lean) }, judged: judged.map(keyOf) };
}

/**
 * Claude's call as a raise decided `decision` seals it, with the rows the
 * one-decision check judged: in the order and the keys its question's id
 * gives them where it is asked blind (`inBlindOrder`), else as given.
 * @param {Call} call @param {string[]} judged @param {Decision} decision @param {Raising} raising
 */
function sealedCall(call, judged, decision, raising) {
  return decision === 'blind' ? inBlindOrder(call, judged, /** @type {string} */ (raising.chain)) : { call, judged };
}

/**
 * A blind question's draw as the trust log holds it (16.17.5), under the
 * model its call was decided under: the ledger line holding Claude's call,
 * by its full id, and the call's kind.
 * @param {string} entry @param {Label|null} label @param {string|null} model
 */
function drawEvent(entry, label, model) {
  return { type: 'blind-draw', fields: { entry, kind: kindOf(label) }, model };
}

/**
 * Whether a raise at `place`, sealed now, is put in the talk, drawn on no
 * screen: one in a topic's discussion, but while the migration runs, whose
 * raises at its records directive's end are drawn.
 * @param {string} root the state root @param {Place} place
 */
function inTheTalk(root, { phase }) {
  return phase === 'discussion' && !migrationRuns(root);
}

/**
 * The conversation's gate shown cleared as `seal` is drawn, so one screen
 * shows at a time; a raise put in the talk draws none, and leaves it
 * standing.
 * @param {string} session @param {Seal} seal
 */
function screenShown(session, seal) {
  if (!seal.talk) clearGateShown(session);
}

/**
 * A raise put in the talk, as Claude says it: what it asks; its ways in the
 * order they are put, each numbered as `raise answer --pick` reads it — the
 * screen's order, a blind question's as its seal holds it and a
 * replacement's keep row last — each with what the person would notice; the
 * lean by its number and Claude's why, where it is shown (`leanShown`); and
 * the mechanism where asked for. A row's own key is never said.
 * @param {Seal} seal @param {{technical?: boolean}} [opts]
 * @returns {{question: string, ways: {pick: string, name: string, text: string, notice: string}[], lean?: string, why?: string, mechanism?: string}}
 */
function talkedRaise(seal, { technical = false } = {}) {
  const lean = leanShown(seal);
  return {
    question: seal.call.question,
    ways: drawnRows(seal).map(({ name, text, notice }, i) => ({ pick: String(i + 1), name, text, notice })),
    ...(lean === null ? {} : { lean: drawnNumber(seal, lean), why: /** @type {string} */ (seal.call.why) }),
    ...(technical ? { mechanism: seal.call.mechanism } : {}),
  };
}

/**
 * What a raise drawn from what was sealed answers: asked, or asked blind,
 * why, and whether it always reaches the person (`alwaysAsked`).
 * @param {{blind: boolean, reason: string}} sealed @param {boolean} always
 * @returns {Asked}
 */
function askedAs({ blind, reason }, always) {
  return { decision: blind ? 'blind' : 'ask', reason, always };
}

/**
 * A raise asked: sealed, with what it was decided from, and drawn — or put
 * in the talk (`inTheTalk`) — or the conversation's open seal of its
 * question or replacement, sealed while the draw waited, drawn again; a
 * blind one's draw logged where it is sealed here.
 * @param {string} cwd @param {Raising} raising
 * @param {{call: Call, fact: false} | {call: Fact, fact: true}} what what is asked, and whether it is a fact
 * @param {Asking} asking @param {string[]} warnings
 * @returns {Drawn}
 */
function askedRaise(cwd, raising, what, asking, warnings) {
  const { session, place, target } = raising;
  const id = newId();
  const at = new Date().toISOString();
  /** @type {Seal} */
  const seal = {
    v: SEAL_VERSION, id, menu: raiseMenu(id), place, ...target,
    ...what, ...asking, ...decidedFrom(raising), at, raised: at, answered: null, didnt_follow: 0, parks: null, talk: inTheTalk(stateRoot(cwd), place),
  };
  const drawn = sealDrawn(session, place, target, seal);
  screenShown(session, drawn.seal);
  if (!drawn.redrawn && seal.blind) {
    const { type, fields, model } = drawEvent(id, asking.label, asking.model);
    record(type, fields, { cwd, warnings, model });
  }
  return { ...askedAs(drawn.seal, alwaysAsked(cwd, raising.place.unit, drawn.seal, drawn.seal.fact, raising.marks, raising.measured)), ...drawn, warnings };
}

/**
 * The park of a question in the build: its links — what it is about, what
 * its answer relies on, and the task, or none — checked as the answer it
 * waits for is; the task Claude's call went ahead for, where a blind
 * question was drawn on it, else none; and, set under the lock, its number
 * and its call as sealed: where a question waits on what it is about,
 * which its task joins, that question's, else the next number and
 * `sealed`. It logs what `logs` gives as it lands — a blind question's
 * draw — else nothing.
 * @param {Place} place @param {Target} target @param {import('./questions.cjs').Sealed} sealed
 * @param {{task: string|null, wentAhead?: string|null, logs?: import('./ledger-write.cjs').Logs|null}} parks
 * @returns {import('./ledger-write.cjs').Raised}
 */
function parking(place, target, sealed, { task, wentAhead = null, logs = null }) {
  const { answers, relies_on: reliesOn, replaces } = target;
  const { checkRead } = landsAs(target, AT_THE_DRAW, task);
  return {
    said: SAID,
    place,
    lands: 'park',
    linked: { question: answers, replaces: replaces?.entry ?? null, reason: replaces?.reason ?? null, cause: replaces?.cause ?? null, relies_on: reliesOn, task },
    content: { ...sealed, went_ahead: wentAhead },
    id: null,
    logs,
    checkRead,
    mints: (read, entryAt) => questions.parkedUnder(read, entryAt, place.unit, subjectOf(target), sealed),
  };
}

/**
 * The line Claude says as a task parks on the question `name`, which asks
 * `asks` — naming each path a quick-fix's park set aside, `aside` — or, for
 * a raise naming no task, as the question waits parking the tasks it does,
 * `tasks` — the build or the review carrying on, as its place `phase` is
 * the one or the other (12.13.3).
 * @param {string|null} task @param {string} name @param {string} asks @param {string[]} tasks @param {string} phase @param {string[]} aside
 */
function parkedLine(task, name, asks, tasks, phase, aside) {
  if (task === null) return `${name} waits for you, parking ${questions.parkedTasks(tasks)}: ${asks} The ${phase === 'review' ? 'review' : 'build'} carries on.`;
  const kept = aside.length === 0 ? '' : ` What its worktree held not committed is set aside until it starts again: ${aside.join(', ')}.`;
  return `Task ${task} parks on ${name}, waiting for you: ${asks}${kept} The other tasks carry on.`;
}

/** A fact as its park seals it: as a call with no sort, its lean and why null where it gives none. @param {Fact} fact */
function parkedFact({ question, rows, lean, why, mechanism, product_wide: productWide }) {
  return { question, rows, lean: lean ?? null, why: why ?? null, sort: null, mechanism, product_wide: productWide };
}

/**
 * A task parked: the park landed, and what it answers — asked, or asked
 * blind, the question's number, the task, the park's id and commit, and
 * the line Claude says, the question as it is worded now.
 * @param {string} cwd @param {import('./ledger-write.cjs').Raised} park @param {Asked} asked @param {string[]} warnings
 * @returns {Parked}
 */
function parkLanded(cwd, park, { decision, reason, always }, warnings) {
  const task = /** @type {string|null} */ (park.linked.task);
  const aside = task === null ? [] : setAsideFor(cwd, park.place.unit, task);
  const { landed, line } = landRaised(cwd, park, warnings);
  if (task !== null) clearStop(sessionOf(SAID), park.place.unit, task);
  const { name, asks, tasks } = questions.parkedQuestion(cwd, park.place.unit, /** @type {string} */ (/** @type {Record<string, unknown>} */ (line).id), warnings);
  const { id, committed, ...rest } = landed;
  return { decision, reason, always, parked: name, task, id, committed, line: parkedLine(task, name, asks, tasks, park.place.phase, aside), ...rest, ...(aside.length === 0 ? {} : { set_aside: aside }) };
}

/**
 * What a quick-fix's fix had not committed, set aside as a question parks
 * it while it holds the worktree, so the next fix starts on a clean one
 * (fix-aside.cjs): each path, from the project — none where the task holds
 * no worktree, a parked or freed fix waiting behind another, where none is
 * laid out, or for any task of a unit that is no quick-fix.
 * @param {string} cwd @param {string} unit @param {string} task @returns {string[]}
 */
function setAsideFor(cwd, unit, task) {
  const turn = turnNow(cwd, unit);
  if (turn === null || !turn.checkout || turn.inFlight !== task) return [];
  const { root } = require('./fix-branch.cjs').fixWorktree(cwd, unit);
  return fs.existsSync(root) ? require('./fix-aside.cjs').setAside(root, parseShownTask(unit, task), SAID) : [];
}

/**
 * A raise in the build, for its task, or for none. Where a question already
 * waits on what it is about, no row is judged and nothing asked: a question
 * parking the task already, or any with no task named, is answered as it
 * stands, parking nothing; else the task joins it, parked under its number
 * with its first park's call as sealed. Else a fact parks with it as asked;
 * a call's rows are judged and the call put through the decision point —
 * landed as Claude's for the task where it proceeds, Claude sent to check
 * where it checks; drawn blind, landed while its question waits where it
 * goes ahead (`goesAhead`), else parked with it, as one asked is.
 * @param {string} cwd @param {Raising} raising
 * @param {{call: Call, fact: false} | {call: Fact, fact: true}} given what is raised, and whether it is a fact
 * @param {string[]} warnings
 * @returns {Promise<Parked|Drawn>}
 */
async function parkedRaise(cwd, raising, given, warnings) {
  const { place, target, task } = raising;
  const waiting = questions.waitingOn(cwd, place.unit, subjectOf(target), warnings);
  if (waiting !== null) {
    const { name, id, tasks, asks } = waiting;
    const sealed = questions.sealedOf(waiting.line);
    const asked = askedAs({ blind: sealed.blind, reason: sealed.why_asking }, alwaysAsked(cwd, place.unit, sealed, sealed.call.sort === null, raising.marks, raising.measured));
    if (task === null || tasks.includes(task)) return { ...asked, parked: name, task, id, committed: null, line: parkedLine(task, name, asks, tasks, place.phase, []), already: true, ...(warnings.length > 0 ? { warnings } : {}) };
    return parkLanded(cwd, parking(place, target, sealed, { task }), asked, warnings);
  }
  if (given.fact) return parkLanded(cwd, parking(place, target, { call: parkedFact(given.call), rows_judged: [], why_asking: ONLY_YOU_KNOW, asked_by: 'rule', label: null, model: null, blind: false, ...decidedFrom(raising) }, { task }), { decision: 'ask', reason: ONLY_YOU_KNOW, always: true }, warnings);
  const { call } = given;
  const { judged, label } = await judgedAndLabelled(call, { cwd, unit: place.unit, verb: 'raise', warnings });
  const { decision, reason, by } = decided(cwd, raising, call, label);
  if (decision === 'check') return { decision, reason, always: false, warnings };
  if (decision === 'proceed') return { decision, reason, always: false, landed: proceeded(cwd, raising, call, label, warnings) };
  const blind = decision === 'blind';
  const asked = sealedCall(call, judged, decision, raising);
  const sealed = { call: asked.call, rows_judged: asked.judged, why_asking: reason, asked_by: by, label, model: raising.model, blind, ...decidedFrom(raising) };
  if (blind && goesAhead(task, label)) return wentAhead(cwd, raising, sealed, warnings);
  /** @type {import('./ledger-write.cjs').Logs|null} */
  const logs = blind ? ({ id }) => drawEvent(/** @type {string} */ (id), label, raising.model) : null;
  return parkLanded(cwd, parking(place, target, sealed, { task, logs }), { decision, reason, always: alwaysAsked(cwd, place.unit, sealed, false, raising.marks, raising.measured) }, warnings);
}

/**
 * Whether a blind question drawn in the build lets Claude's call go ahead
 * for its task while it waits (16.17.6): it is made for a task, and its
 * label says a later change would not reach beyond the piece. Made for
 * none, it parks none, so it blocks nothing as it waits.
 * @param {string|null} task @param {Label|null} label
 */
function goesAhead(task, label) {
  return task !== null && hardToUndo(label) === false;
}

/**
 * A blind question drawn in the build on a call cheap to undo (16.17.6):
 * Claude's call landed for its task as a proceed lands, at an id minted
 * for it, then the question parked on that call, `asked-blind` — Claude's
 * rows, the call's own among them, holding what the call was decided from
 * as sealed — naming the task the call went ahead for and parking none,
 * its draw logged as it lands, naming the call; the call landed beside
 * the park.
 * @param {string} cwd @param {Raising} raising @param {import('./questions.cjs').Sealed & {call: Call}} sealed @param {string[]} warnings
 * @returns {Parked}
 */
function wentAhead(cwd, raising, sealed, warnings) {
  const { place, target } = raising;
  const task = /** @type {string} */ (raising.task);
  const entry = newId();
  const landed = proceeded(cwd, raising, sealed.call, sealed.label, warnings, entry);
  /** @type {Target} */
  const asked = { answers: null, relies_on: target.relies_on, replaces: { entry, reason: ASKED_BLIND, cause: null, keep: keepRow(leanRow(sealed.call).text, false) } };
  const logs = () => drawEvent(entry, sealed.label, sealed.model);
  const parked = parkLanded(cwd, parking(place, asked, sealed, { task: null, wentAhead: task, logs }), askedAs({ blind: true, reason: sealed.why_asking }, false), warnings);
  return { ...parked, landed };
}

/**
 * `raise <place> (--answers <question> | --replaces <entry> --reason
 * <reason> [--cause <id>]) [--relies-on <id> …] [--parks <phase>.<n>]
 * [--always <mark>]`: the call on stdin put through the decision point and,
 * where it asks, sealed in the conversation and drawn — or the
 * conversation's open seal of the question or the replacement drawn again,
 * said redrawn; in the build, parked with its task; where it proceeds,
 * landed as Claude's; where it checks, nothing drawn. With `--fact`, the
 * fact on stdin is asked, the decision point never reached.
 * @param {string} cwd @param {string[]} args @param {() => string} stdin
 * @returns {Promise<Drawn|Parked>}
 */
async function drawRaise(cwd, args, stdin) {
  const session = sessionOf(SAID);
  if (findStateRoot(cwd) === null) throw new Error('raise: there is no Ledger state here — the question a raise answers is in the ledger, which the state holds');
  /** @type {string[]} */
  const warnings = [];
  const { fact, rest: unfact } = factFlag(args);
  const { parks, rest: unparked } = parksFlag(unfact);
  const { always, rest } = alwaysFlag(unparked, fact);
  const { place, target, replacedBy, short, read } = placedRaise(cwd, rest, warnings, fact, always);
  const raising = { session, place, target, replacedBy, always, marks: marksIn(read, target), task: parks, model: modelOf(cwd), chain: questionId(read, target), measured: measuredOn(cwd, place, target, warnings) };
  const inBuild = checkBuildPlace(cwd, place, parks);
  if (!inBuild) questions.checkUnparked(read, subjectOf(target), SAID);
  const given = fact ? factOf(stdin()) : callOf(stdin(), target.replaces !== null, always);
  if (inBuild && 'stepped_back' in given) throw new Error('raise: a raise in the build takes no stepped_back — its call parks in the ledger, which keeps the call\'s own fields alone');
  if (place.phase === 'investigation' && 'stepped_back' in given) assertRootCauseAt(cwd, place.unit, SAID, warnings);
  if (target.replaces !== null) checkProposals(/** @type {Call} */ (given), target.replaces, short(target.replaces.entry));
  if (inBuild) return parkedRaise(cwd, raising, fact ? { call: /** @type {Fact} */ (given), fact: true } : { call: /** @type {Call} */ (given), fact: false }, warnings);
  const open = openSeal(readSeals(session), place, target, null);
  if (open !== null) {
    screenShown(session, open);
    return { ...askedAs(open, alwaysAsked(cwd, place.unit, open, open.fact, raising.marks, raising.measured)), seal: open, redrawn: true, warnings };
  }
  if (fact) {
    const reason = migrationRuns(/** @type {string} */ (findStateRoot(cwd))) ? YOURS_TO_DECIDE : ONLY_YOU_KNOW;
    return askedRaise(cwd, raising, { call: /** @type {Fact} */ (given), fact: true }, { rows_judged: [], label: null, model: null, reason, by: 'rule', blind: false }, warnings);
  }
  const call = /** @type {Call} */ (given);
  const { judged, label } = await judgedAndLabelled(call, { cwd, unit: place.unit, verb: 'raise', warnings });
  const { decision, reason, by } = decided(cwd, raising, call, label);
  if (decision === 'check') return { decision, reason, always: false, warnings };
  if (decision === 'proceed') return { decision, reason, always: false, landed: proceeded(cwd, raising, call, label, warnings) };
  const asked = sealedCall(call, judged, decision, raising);
  return askedRaise(cwd, raising, { call: asked.call, fact: false }, { rows_judged: asked.judged, label, model: raising.model, reason, by, blind: decision === 'blind' }, warnings);
}

/**
 * `raise draw <unit> <question>`: a question waiting in the build, by its
 * number or a park's id, sealed in the conversation from its first park
 * alone — its question as it is worded now, which it shows where it was
 * reworded since — and drawn; or the conversation's open seal of that
 * question, on that wording, drawn again, said redrawn. Refuses a question
 * waiting no longer.
 * @param {string} cwd @param {string[]} args
 * @returns {{seal: Seal, redrawn: boolean, warnings: string[]}}
 */
function drawParked(cwd, args) {
  if (args.length !== 2) throw new Error(`Usage: engine ${DRAW_USAGE}`);
  const session = sessionOf(DRAW_SAID);
  /** @type {string[]} */
  const warnings = [];
  const { question, line, asks, answers, replacing, read } = questions.foundPark(cwd, args[0], args[1], DRAW_SAID, DRAW_USAGE, warnings);
  const place = { unit: line.unit, phase: line.phase, topic: null };
  const { replaces: entry, reason, cause, always } = line;
  /** @type {Target} */
  const target = {
    answers,
    relies_on: line.relies_on,
    replaces: replacing === null ? null : { entry, reason, cause, keep: keepRow(replacing.text, builtOtherwise(read, { entry, cause, replacing, always })) },
  };
  const id = newId();
  const { lean, why, sort, ...fact } = line.call;
  /** @type {Seal} */
  const seal = {
    v: SEAL_VERSION, id, menu: raiseMenu(id), place, ...target,
    ...(sort === null ? { call: { ...fact, ...(lean === null ? {} : { lean, why }), question: asks }, fact: true } : { call: { ...line.call, question: asks }, fact: false }),
    rows_judged: line.rows_judged, label: line.label, model: line.model, ...questions.decidedFromIn(line),
    reason: line.why_asking, by: line.asked_by, blind: line.blind, at: new Date().toISOString(), raised: line.at, answered: null, didnt_follow: 0,
    parks: { park: question.park, number: question.number, tasks: question.tasks, went_ahead: line.went_ahead }, talk: false,
  };
  const drawn = sealDrawn(session, place, target, seal);
  clearGateShown(session);
  return { ...drawn, warnings };
}

/**
 * The raise a prefix of its id names among the conversation's, refused in
 * the words of `said`, the command asking.
 * @param {Record<string, unknown>} seals @param {string} prefix @param {string} said
 * @returns {Seal}
 */
function sealNamed(seals, prefix, said) {
  const named = Object.keys(seals).filter((id) => id.startsWith(prefix));
  if (named.length === 0) throw new Error(`${said}: this conversation has drawn no raise ${prefix} — a raise is answered in the conversation that drew it, so after a /clear, or a resume under a new session, raise the question again`);
  if (named.length > 1) throw new Error(`${said}: "${prefix}" begins the ids of ${named.length} raises this conversation drew — give more of the id`);
  const seal = seals[named[0]];
  if (!isSeal(seal)) throw new Error(`${said}: ${named[0]} was sealed by a release this engine does not read`);
  return seal;
}

/**
 * `raise show <id> [--technical]`: a raise the conversation drew, from its
 * seal alone, the mechanism shown with `--technical` — or, put in the talk,
 * said again (`talkedRaise`).
 * @param {string[]} args
 * @returns {{seal: Seal, technical: boolean}}
 */
function showRaise(args) {
  const [prefix, ...flags] = args;
  if (prefix === undefined || prefix === '' || prefix.startsWith('--') || flags.some((flag) => flag !== '--technical') || flags.length > 1) {
    throw new Error(`Usage: engine ${SHOW_USAGE}`);
  }
  const session = sessionOf('raise show');
  const seal = sealNamed(readSeals(session), prefix, 'raise show');
  screenShown(session, seal);
  return { seal, technical: flags.length === 1 };
}

/**
 * `raise answer`'s argv read: the raise's id or a prefix of it, how the
 * person answered, the row a pick names, and how a "don't care" was handed
 * over unseen.
 * @param {string[]} args
 * @returns {{prefix: string, form: 'pick'|'own'|'dont-care'|'didnt-follow', key: string|null, handed: Handover}}
 */
function answerArgs(args) {
  const [prefix, flag, ...rest] = args;
  if (prefix !== undefined && prefix !== '' && !prefix.startsWith('--')) {
    if (flag === '--pick' && rest.length === 1 && rest[0] !== '' && !rest[0].startsWith('--')) return { prefix, form: 'pick', key: rest[0], handed: 'none' };
    if (flag === '--own' && rest.length === 0) return { prefix, form: 'own', key: null, handed: 'none' };
    if (flag === '--dont-care') {
      const handed = handoverOf(rest);
      if (handed !== null) return { prefix, form: 'dont-care', key: null, handed };
    }
    if (flag === '--didnt-follow' && rest.length === 0) return { prefix, form: 'didnt-follow', key: null, handed: 'none' };
  }
  throw new Error(`Usage: engine ${ANSWER_USAGE}`);
}

/**
 * How a "don't care" was handed over, by the flags after it: none, `--handed`
 * alone, the rest of the topic, or `--handed --named`, the one point named;
 * null for any other flags.
 * @param {string[]} flags @returns {Handover|null}
 */
function handoverOf(flags) {
  if (flags.length === 0) return 'none';
  if (flags[0] !== HANDED) return null;
  if (flags.length === 1) return 'rest';
  return flags.length === 2 && flags[1] === NAMED ? 'named' : null;
}

/**
 * How the person's answer `sent` came — a row's, as its number — pressed,
 * where the mod's last press sent it from this raise's menu after the
 * raise was drawn; else typed.
 * @param {string} session @param {Seal} seal @param {string} sent
 * @returns {Via}
 */
function cameBy(session, seal, sent) {
  return isPressed(session, (declared) => declared === seal.menu, sent, seal.at) ? 'pressed' : 'typed';
}

/**
 * Who moved whom on the person's pick of `key` (5.3.10), the engine's
 * alone: the person stood over the lean where the row is not it; else none,
 * or the person came round to it where Claude says so. Refuses any other
 * value `given`.
 * @param {string} lean @param {string} key @param {unknown} given undefined where stdin gives none
 * @returns {string}
 */
function movedBy(lean, key, given) {
  if (key !== lean) {
    if (given !== undefined) throw new Error(`${ANSWER_SAID}: who_moved_whom is the engine's — row ${key} is not the lean, ${lean}, so the person's answer stood over it: ${OVER_THE_LEAN}`);
    return OVER_THE_LEAN;
  }
  if (given === undefined) return 'none';
  if (given !== BACK_TO_THE_LEAN) throw new Error(`${ANSWER_SAID}: on a pick of the lean who_moved_whom is none, which the engine gives, or ${BACK_TO_THE_LEAN} where the person came round to it — not ${JSON.stringify(given)}`);
  return BACK_TO_THE_LEAN;
}

/**
 * The answer on stdin, checked for how the person answered.
 * @param {keyof typeof ANSWER_FIELDS} form @param {string} stdin
 * @returns {Record<string, any>}
 */
function answerOn(form, stdin) {
  const given = stdinObject(stdin, ANSWER_SAID, 'the answer');
  checkFields(given, ANSWER_FIELDS[form].needs, `${ANSWER_SAID}: the answer`, ANSWER_FIELDS[form].may);
  return given;
}

/**
 * The row's own key a pick names: the row drawn under it, for a number;
 * any other, as given. Refuses a number no row is drawn under.
 * @param {Seal} seal @param {string} pick
 * @returns {string}
 */
function keyPicked(seal, pick) {
  if (!NUMBER.test(pick)) return pick;
  const row = rowDrawn(seal, pick);
  if (row === undefined) throw new Error(`${ANSWER_SAID}: the raise draws no row ${pick} — ${rowsSaid(seal)}`);
  return row.key;
}

/** The rows a refused pick is told of, as the screen numbers them. @param {Seal} seal */
function rowsSaid(seal) {
  const drawn = drawnRows(seal).length;
  return drawn === 0 ? 'it draws none' : `its rows are numbered 1 to ${drawn}`;
}

/**
 * The row `key` among the raise's own. Refuses a key that is no row.
 * @param {Seal} seal @param {string} key
 * @returns {Row}
 */
function rowOf(seal, key) {
  const row = seal.call.rows.find((r) => r.key === key);
  if (row === undefined) throw new Error(`${ANSWER_SAID}: the raise has no row ${key} — ${rowsSaid(seal)}`);
  return row;
}

/**
 * The person's pick of the row `key`, one of Claude's: its answer, the
 * other rows of Claude's what it rules out, the why on stdin, who moved
 * whom as the engine rules, and how it came.
 * @param {string} session @param {CallSeal} seal @param {string} key @param {string} stdin
 * @returns {Given}
 */
function picked(session, seal, key, stdin) {
  const { call } = seal;
  const row = rowOf(seal, key);
  const { why, who_moved_whom: moved } = answerOn(seal.blind ? 'blind' : 'pick', stdin);
  return {
    text: row.text, why, rules_out: othersOf(call, row), who_moved_whom: movedBy(call.lean, key, moved),
    answer: key, with_text: false, via: cameBy(session, seal, drawnNumber(seal, key)), reading: null,
  };
}

/**
 * The person's pick of the row `key` on a fact: its answer, the other rows
 * what it rules out, and the why on stdin.
 * @param {FactSeal} seal @param {string} key @param {string} stdin
 */
function factPicked(seal, key, stdin) {
  const row = rowOf(seal, key);
  const { why } = answerOn('fact', stdin);
  return { text: row.text, why, rules_out: othersOf(seal.call, row) };
}

/**
 * The person's own words: their text and why, and what they rule out where
 * Claude gives it.
 * @param {string} stdin
 * @returns {{text: string, why: string, rules_out: string[]}}
 */
function ownWords(stdin) {
  const { text, why, rules_out: rulesOut = [] } = answerOn('own', stdin);
  return { text, why, rules_out: rulesOut };
}

/**
 * Whether the person's answer to `seal` is still to land, read as the
 * landing reads under the lock: false where the ledger holds its answer
 * already, or no state is found, either of which the landing says itself.
 * Refuses, as the landing would, an answer it would refuse. The landing
 * reads the ledger again, and its warnings are the ones said.
 * @param {string} cwd @param {Seal} seal
 */
function stillToLand(cwd, seal) {
  const root = findStateRoot(cwd);
  if (root === null) return false;
  return questions.readQuestions(root, [], (read) => {
    if (read.facts.has(seal.id)) return false;
    questions.checkAnswerable(read, seal.parks, subjectOf(seal), ANSWER_SAID);
    landsAs(seal, AT_THE_ANSWER, null).checkRead(read);
    return true;
  });
}

/**
 * The person's own words on Claude's call — free text, typed — read by the
 * separate call against Claude's rows, the keep row never offered, before
 * anything lands, where `toLand` says it will: read as the lean's row, an
 * agreement, moving no one; read as another, or as none, standing over the
 * lean. Claude's rows are drawn first, in the seal's order, so each is
 * offered under the number the screen drew it under.
 * @param {CallSeal} seal @param {string} stdin @param {() => boolean} toLand
 * @returns {Given}
 */
function ownWordsOn({ call }, stdin, toLand) {
  const words = ownWords(stdin);
  const reading = toLand() ? readOnRaise(call.question, call.rows, words.text) : null;
  return { ...words, who_moved_whom: reading === call.lean ? 'none' : OVER_THE_LEAN, answer: null, with_text: true, via: 'typed', reading };
}

/**
 * The raise's event in the trust log, about the call it sealed, so logged
 * under the model the call was decided under (16.4.4): its entry, or null
 * where the person didn't follow; the decision it would replace — on a
 * blind question drawn on Claude's call gone ahead, that call — null for a
 * question's answer; the kind of its sealed label, and the label; its
 * sort; the lean's key and the answer's; how it came, and the row read
 * from free text; whether it was the person's "don't care"; what the call
 * was decided from beyond its label, as sealed (`DecidedFrom`); when it
 * was decided, as sealed; whether it was asked blind, so an answer given
 * cold reads as one on its own (16.17.5); whether its question is a point
 * from before or a soft decision, `marks`, as the ledger holds it; and whether the
 * "don't care" was handed over, the call never seen.
 * @param {CallSeal} seal @param {Logged & {entry: unknown, didnt_follow: boolean}} answer @param {Marks} marks
 * @returns {{type: string, fields: Record<string, unknown>, model: string|null}}
 */
function raiseEvent(seal, { entry, answer, via, with_text: withText, reading, didnt_follow: didntFollow, dont_care: dontCare, handed }, marks) {
  const { call, label, model, replaces, raised, blind } = seal;
  return {
    type: 'raise',
    fields: {
      entry, replaces: replaces?.entry ?? null, kind: kindOf(label), label, sort: call.sort, sealed: call.lean, answer,
      via, with_text: withText, reading, didnt_follow: didntFollow, dont_care: dontCare, ...questions.decidedFromIn(seal), raised, blind, from_before: marks.from_before, handed, soft: marks.lean !== null,
    },
    model,
  };
}

/**
 * The row the line `held` landed by: a keep's, the row keeping the
 * decision (`keepingRow`); an entry's, the row of the raise's call whose
 * answer it holds, by its text — its key, or null for the person's own
 * words.
 * @param {Seal} seal @param {Record<string, unknown>} held
 * @returns {string|null}
 */
function heldAnswer(seal, held) {
  if (held.event === 'kept') return /** @type {Row} */ (keepingRow(seal)).key;
  return seal.call.rows.find((row) => row.text === held.text)?.key ?? null;
}

/**
 * The raise `id` marked answered with `answer`, where it is not already:
 * the first answer marked stands.
 * @param {string} session @param {string} id @param {string|null} answer
 */
function markAnswered(session, id, answer) {
  changeSeals(session, (seals, put) => {
    const seal = seals[id];
    if (isSeal(seal) && seal.answered === null) put({ ...seal, answered: { at: new Date().toISOString(), answer } });
  });
}

/**
 * The line the ledger holds at a raise's id — its answer, landed — or null
 * where it holds none.
 * @param {string} cwd @param {string} id @param {string[]} warnings
 * @returns {Record<string, unknown>|null}
 */
function heldLine(cwd, id, warnings) {
  const root = findStateRoot(cwd);
  if (root === null) return null;
  return readFolded(root, ID_FACTS, warnings, (facts, entryAt) => {
    const facted = facts.get(id);
    return facted === undefined ? null : entryAt(facted.place);
  });
}

/**
 * A raise the ledger holds the answer to, answered again: the seal marked
 * with the row the line holds, where it is not; that row, said.
 * @param {string} session @param {Seal} seal @param {Record<string, unknown>} held
 */
function answeredAlready(session, seal, held) {
  const answer = heldAnswer(seal, held);
  markAnswered(session, seal.id, answer);
  return { already: /** @type {const} */ (true), answer };
}

/**
 * The person's answer as it lands: their decision answering the raise's
 * question, or their replacement of its decision — `moved` who moved whom,
 * `sealed` Claude's lean, whether it is product-wide the call's — its task
 * set as it lands (`recordAnswer`).
 * @param {Seal} seal @param {{text: string, why: string, rules_out: string[]}} answer @param {string} moved @param {string|null} sealed
 * @returns {Landing}
 */
function answerLanding(seal, { text, why, rules_out: rulesOut }, moved, sealed) {
  const { lands, linked, content, checkRead } = landsAs(seal, AT_THE_ANSWER, null);
  return {
    lands, linked, checkRead,
    content: { by: 'person', who_moved_whom: moved, ...content, text, why, rules_out: rulesOut, product_wide: seal.call.product_wide, sealed },
  };
}

/**
 * The person's row or own words, on Claude's call, as they land — the lean
 * row's text sealed — and its raise event.
 * @param {CallSeal} seal @param {Given} given
 * @returns {Answering}
 */
function answeredWith(seal, given) {
  const { answer, via, with_text: withText, reading } = given;
  return {
    ...answerLanding(seal, given, given.who_moved_whom, leanRow(seal.call, seal.replaces).text),
    answer, logged: { answer, via, with_text: withText, reading, dont_care: false, handed: false }, yours: { text: given.text, own: withText },
  };
}

/**
 * The person's "don't care" on Claude's call, as it lands: Claude's lean,
 * the builder's (the header's) — handed over, `handed`, Claude's call, given
 * `your-call` — and its raise event naming the lean, typed, marked a "don't
 * care", and `handed` where they handed it over — but on a blind question
 * drawn on Claude's call gone ahead, `asked-blind`, the call kept as it
 * stands, as a keep keeps it. A fact refuses it; handed over with the rest,
 * so does a call that always reaches the person (`checkHanded`).
 * @param {string} cwd @param {Seal} seal @param {Handover} handed
 * @returns {Answering}
 */
function leftToTheBuilder(cwd, seal, handed) {
  if (seal.fact) throw new Error(`${ANSWER_SAID}: a fact is the person's to give — "don't care" leaves the call to me, and a fact's answer is never mine to land, my lean or none`);
  const warnings = handed === 'rest' ? checkHanded(cwd, seal) : [];
  const { call, replaces } = seal;
  /** @type {Logged} */
  const logged = { answer: call.lean, via: 'typed', with_text: false, reading: null, dont_care: true, handed: handed !== 'none' };
  const yours = { text: leanRow(call, replaces).text, own: false };
  const said = warnings.length > 0 ? { warnings } : {};
  if (replaces?.reason === ASKED_BLIND) return { ...kept(seal, replaces, keptMove(ASKED_BLIND), LEFT_TO_THE_BUILDER, logged, yours), ...said };
  if (call.lean === KEEP) return { ...kept(seal, /** @type {Replacing} */ (replaces), 'none', LEFT_TO_THE_BUILDER, logged, yours), ...said };
  const { lands, linked, content, checkRead } = landsAs(seal, AT_THE_ANSWER, null);
  return { lands, linked, checkRead, content: { ...claudesAnswer(call, content), given: handed === 'none' ? 'dont-care' : 'your-call' }, answer: call.lean, logged, yours, ...said };
}

/**
 * Refuses a "don't care" handed over with the rest of the topic on a call
 * the ask rule always puts to the person (`alwaysWhy`), what its question
 * is marked in the ledger and the experiment holding it read as they stand:
 * such a call is theirs to see, whatever they handed Claude. Answers what
 * the ledger's reads said.
 * @param {string} cwd @param {CallSeal} seal
 * @returns {string[]}
 */
function checkHanded(cwd, seal) {
  /** @type {string[]} */
  const warnings = [];
  const marks = marksIn({ facts: foldLedger(stateRoot(cwd), ID_FACTS, warnings) }, subjectOf(seal));
  const why = alwaysWhy(cwd, seal.place.unit, seal, marks, measuredOn(cwd, seal.place, subjectOf(seal), warnings));
  if (why !== null) throw carrying(new Error(`${ANSWER_SAID}: ${HANDED} lands my answer on a call the person never saw, and this one always comes to them — ${why} Put it to them, or, where they named this point and handed it over, ${HANDED} ${NAMED}.`), warnings);
  return warnings;
}

/**
 * The person's answer to a fact, their own words or a row picked, as it
 * lands: their decision, sealing no lean and moving no one, logging nothing
 * in the trust log.
 * @param {FactSeal} seal @param {'pick'|'own'} form @param {string|null} key @param {string} stdin
 * @returns {Answering}
 */
function factAnswered(seal, form, key, stdin) {
  const own = form === 'own';
  const given = own ? ownWords(stdin) : factPicked(seal, /** @type {string} */ (key), stdin);
  return { ...answerLanding(seal, given, 'none', null), answer: own ? null : key, logged: null, yours: { text: given.text, own } };
}

/**
 * The person keeping the decision a raise on a replacement proposed to
 * replace, as it stands: a keep of it, for the reason and cause sealed,
 * the why given, the lean row's text sealed in it, `moved` who moved whom,
 * given as their own or, for their "don't care", so, handing the decision
 * over (9.2.16); what its event holds, and the answer as they gave it. On
 * a blind question drawn on Claude's call gone ahead, `asked-blind`, the
 * keep is the person agreeing with that call, or leaving it to Claude, so
 * its raise event names the call: a later reversal of it cancels the
 * agreement, as a reversal cancels the answer whose entry it reverses
 * (16.12.2, trust-evidence.cjs).
 * @param {CallSeal} seal @param {Replacing} replacing @param {string} moved @param {string} why @param {Logged} logged @param {Yours} yours
 * @returns {Answering}
 */
function kept(seal, { entry, reason, cause }, moved, why, logged, yours) {
  return {
    lands: 'keep',
    linked: { entry, reason, cause },
    content: { by: 'person', who_moved_whom: moved, why, sealed: leanRow(seal.call, seal.replaces).text, given: logged.dont_care ? 'dont-care' : 'own' },
    checkRead: (read) => checkStillCurrent(entry, read),
    answer: logged.answer, logged, yours,
    ...(reason === ASKED_BLIND ? { names: entry } : {}),
  };
}

/**
 * The person's pick of the row keeping the decision a raise on a
 * replacement proposed to replace (`keepingRow`), the why on stdin, who
 * moved whom as the departure rule holds it for the replacement's reason:
 * the screen's own row, standing over Claude's proposal; or, on a blind
 * question drawn on Claude's own call, `asked-blind`, the row holding that
 * call's answer, Claude's sealed answer, moving no one.
 * @param {string} session @param {CallSeal} seal @param {Replacing} replacing @param {Row} row @param {string} stdin
 * @returns {Answering}
 */
function keeping(session, seal, replacing, row, stdin) {
  const { why } = answerOn(seal.blind ? 'blind' : 'keep', stdin);
  const moved = seal.call.lean === KEEP ? 'none' : keptMove(replacing.reason);
  return kept(seal, replacing, moved, why, { answer: row.key, via: cameBy(session, seal, drawnNumber(seal, row.key)), with_text: false, reading: null, dont_care: false, handed: false }, { text: row.text, own: false });
}

/** Who moved whom on the person's keep, as the departure rule holds it for the replacement's reason `reason`. @param {string} reason */
function keptMove(reason) {
  return /** @type {string} */ (derivedMove({ event: 'kept', by: 'person' }, null, reason, null));
}

/**
 * In step or in a quick-fix, the task in flight and those waiting behind
 * it, read as any read of the tracker is (task-verbs.cjs, `stepTurn`); null
 * in auto.
 * @param {string} cwd @param {string} unit
 */
function turnNow(cwd, unit) {
  const root = /** @type {string} */ (findStateRoot(cwd));
  return withStateLock(root, () => stepTurn(cwd, unit, /** @type {Record<string, any>} */ (manifestOf(root, unit))));
}

/**
 * The person's answer landed at the raise's id, its raise event with it,
 * naming that line or the entry the answer names (`kept`) — none for a
 * fact — then the seal marked answered. Before anything lands,
 * under the lock, it is checked answerable (questions.cjs): where its
 * question waited in the build, still waiting, the unit's parks waiting
 * noted, and the tasks it parks then — a task that joined it since the
 * draw among them, one a close took off it since not — read for its line,
 * which a decision or a replacement lands for the first of them, and for
 * the tasks an answer against the lean marks changed — on a blind question
 * whose call went ahead, the person's replacement of the call landing for
 * the task it went ahead for, and marking it changed (`changedBy`), but
 * where a close took the task off the question, which leaves it closed; its
 * event logs what the call was decided from, as sealed. Where that question
 * holds the task open with no park written naming it (questions.cjs,
 * `heldOpen`), the park is written first (`holdWritten`). The response adds
 * the receipt of what the answer freed, or did to the task the call went
 * ahead for. Where the ledger held the line already, the seal
 * is marked with the answer it holds, and the response says the raise was
 * answered already, and with which row.
 * @param {string} cwd @param {string} session @param {Seal} seal @param {Answering} answering
 * @returns {Landed & {raise: string, already?: true, answer?: string|null, receipt?: string}}
 */
function recordAnswer(cwd, session, seal, { lands, linked, content, checkRead, answer, logged, names, warnings: said = [] }) {
  const warnings = [...said];
  const { parks } = seal;
  const wentAhead = parks?.went_ahead ?? null;
  /** @type {string[]} */
  let waitedBefore = [];
  /** @type {string[]} */
  let parked = [];
  let closed = false;
  /** @type {Marks} */
  let marks = { from_before: false, lean: null };
  const holding = questions.heldUnwritten(cwd, parks, warnings);
  if (holding !== null) holdWritten(cwd, /** @type {CallSeal} */ (seal), holding, warnings);
  const { landed, held } = landRaised(cwd, {
    said: ANSWER_SAID,
    place: seal.place,
    lands,
    linked,
    content,
    label: seal.label,
    id: seal.id,
    logs: logged === null ? null : ({ id }) => raiseEvent(/** @type {CallSeal} */ (seal), { ...logged, entry: names ?? id, didnt_follow: false }, marks),
    checkRead: (read) => {
      marks = marksIn(read, subjectOf(seal));
      waitedBefore = questions.checkAnswerable(read, parks, subjectOf(seal), ANSWER_SAID);
      parked = questions.parkedOn(read, parks);
      closed = wentAhead !== null && factsOf(read, /** @type {Parks} */ (parks).park).unparked_by.length > 0;
      checkRead(read);
    },
    mints: () => (Object.hasOwn(linked, 'task') ? { task: parked[0] ?? wentAhead } : {}),
  }, warnings);
  if (held !== null) return { raise: seal.id, ...landed, ...answeredAlready(session, seal, held) };
  markAnswered(session, seal.id, answer);
  if (parks === null) return { raise: seal.id, ...landed };
  const changed = closed ? [] : changedBy(seal, lands, answer, parked);
  for (const task of changed) markChanged(cwd, parseShownTask(seal.place.unit, task));
  const ahead = wentAhead === null ? null : { task: wentAhead, changed: changed.length > 0, held: parked.includes(wentAhead), closed };
  const left = seal.blind && logged?.dont_care ? leanRow(/** @type {CallSeal} */ (seal).call).text : null;
  const receipt = questions.answeredReceipt(cwd, seal.place.unit, parks, waitedBefore, warnings, () => turnNow(cwd, seal.place.unit), (task) => beingRead(cwd, parseShownTask(seal.place.unit, task), session), { ahead, left });
  return { raise: seal.id, ...landed, receipt, ...(warnings.length > 0 ? { warnings } : {}) };
}

/**
 * The park holding open the task Claude's call went ahead for, its blind
 * question waiting at the task's done point (questions.cjs, `heldOpen`),
 * written as the person's answer is about to land, so the answer frees the
 * task as it frees any park's, the ledger's line of it where the task went
 * back in flight (task-verbs.cjs, `stepTurn`): joining the question, about
 * the call, for its reason, `asked-blind`, relying on nothing — a link it
 * held to what the call relies on, replaced since, would refuse the answer —
 * refused once it waits no longer.
 * @param {string} cwd @param {CallSeal} seal @param {string} task @param {string[]} warnings
 */
function holdWritten(cwd, seal, task, warnings) {
  const parks = /** @type {Parks} */ (seal.parks);
  const replaces = /** @type {Replacing} */ (seal.replaces);
  const sealed = { call: seal.call, rows_judged: seal.rows_judged, why_asking: seal.reason, asked_by: seal.by, label: seal.label, model: seal.model, blind: seal.blind, ...questions.decidedFromIn(seal) };
  landRaised(cwd, {
    said: ANSWER_SAID,
    place: seal.place,
    lands: 'park',
    linked: { question: null, replaces: replaces.entry, reason: ASKED_BLIND, cause: null, relies_on: [], task },
    content: { ...sealed, went_ahead: null },
    id: null,
    logs: null,
    checkRead: (read) => questions.checkStillWaiting(read, parks, ANSWER_SAID),
    mints: (read, entryAt) => questions.parkedUnder(read, entryAt, seal.place.unit, { replaces: replaces.entry }, sealed),
  }, warnings);
}

/**
 * The tasks an answer to a question waiting in the build changes (12.1.4,
 * round-report.cjs): those it parks, where the answer is a call's answered
 * other than its lean; on a blind question whose call went ahead, the task
 * the call went ahead for, where the person's answer replaces the call.
 * @param {Seal} seal @param {Lands} lands @param {string|null} answer @param {string[]} parked
 * @returns {string[]}
 */
function changedBy(seal, lands, answer, parked) {
  const wentAhead = seal.parks?.went_ahead ?? null;
  if (wentAhead !== null) return lands === 'replace' ? [wentAhead] : [];
  return seal.fact || answer === seal.call.lean ? [] : parked;
}

/**
 * "I don't follow": a raise event in the trust log alone — none for a
 * fact — logging what the call was decided from, as sealed, and the count
 * on the seal; the raise stays open, and where its question waited in the
 * build, the receipt says so. On a raise the ledger holds the answer to — an old screen's press —
 * nothing is logged or counted, and the raise is said answered already,
 * with the row the line holds. It is refused as an answer is where it is
 * not answerable (questions.cjs).
 * @param {string} cwd @param {string} session @param {Seal} seal
 * @returns {{raise: string, open: true, receipt?: string, warnings?: string[]} | {raise: string, already: true, answer: string|null, warnings?: string[]}}
 */
function didntFollow(cwd, session, seal) {
  /** @type {string[]} */
  const warnings = [];
  const said = (/** @type {object} */ answer) => ({ raise: seal.id, ...answer, ...(warnings.length > 0 ? { warnings } : {}) });
  const held = heldLine(cwd, seal.id, warnings);
  if (held !== null) return said(answeredAlready(session, seal, held));
  questions.answerable(cwd, seal.parks, subjectOf(seal), ANSWER_SAID, warnings);
  if (!seal.fact) {
    const marks = marksIn({ facts: foldLedger(/** @type {string} */ (findStateRoot(cwd)), ID_FACTS, warnings) }, subjectOf(seal));
    const { type, fields, model } = raiseEvent(seal, { entry: null, answer: null, via: cameBy(session, seal, EXPLAIN), with_text: false, reading: null, didnt_follow: true, dont_care: false, handed: false }, marks);
    record(type, fields, { cwd, warnings, model });
  }
  changeSeals(session, (seals, put) => {
    const sealed = seals[seal.id];
    if (isSeal(sealed)) put({ ...sealed, didnt_follow: sealed.didnt_follow + 1 });
  });
  if (seal.parks === null) return said({ open: true });
  return said({ open: true, receipt: questions.explainedReceipt(cwd, seal.place.unit, seal.parks, warnings) });
}

/**
 * How the person's answer lands: their "don't care", `handed` as they
 * handed it over; an answer to a fact; their own words — on a replacement,
 * read as the row keeping the decision, a keep of it; on a replacement, a
 * pick of that row, a keep; else their pick of a row.
 * @param {string} cwd @param {string} session @param {Seal} seal @param {'pick'|'own'|'dont-care'} form @param {string|null} key @param {() => string} stdin @param {Handover} handed
 * @returns {Answering}
 */
function answering(cwd, session, seal, form, key, stdin, handed) {
  if (form === 'dont-care') return leftToTheBuilder(cwd, seal, handed);
  if (seal.fact) return factAnswered(seal, form, key, stdin());
  const keeps = keepingRow(seal);
  if (form === 'own') {
    const given = ownWordsOn(seal, stdin(), () => stillToLand(cwd, seal));
    if (keeps === null || given.reading !== keeps.key) return answeredWith(seal, given);
    const { answer, via, with_text: withText, reading } = given;
    return kept(seal, /** @type {Replacing} */ (seal.replaces), given.who_moved_whom, given.why, { answer, via, with_text: withText, reading, dont_care: false, handed: false }, { text: given.text, own: true });
  }
  if (keeps !== null && key === keeps.key) return keeping(session, seal, /** @type {Replacing} */ (seal.replaces), keeps, stdin());
  return answeredWith(seal, picked(session, seal, /** @type {string} */ (key), stdin()));
}

/**
 * The cue to propose dropping the care entry on the kind of `seal`'s label
 * in this project, of the care entries `care`, once the person's "don't
 * care" has landed (the header's): none where the answer was answered
 * already, or no cue stands.
 * @param {string} cwd @param {Seal} seal @param {{already?: true}} recorded @param {import('./person.cjs').Care[]} care
 */
function dropCued(cwd, seal, recorded, care) {
  const root = findStateRoot(cwd);
  if (recorded.already || root === null) return {};
  const cue = dropCue(root, { id: projectId(root), name: projectName(cwd) }, kindOf(seal.label), care);
  return cue === null ? {} : { care_drop: cue };
}

/**
 * The cue to offer to settle the rest of the topic, once the person's answer
 * to Claude's call has landed in a topic's discussion (the header's): the
 * unit, the topic and the agreements in a row there, where the decision
 * point says the offer is due; none where the answer was answered already,
 * or no offer is due.
 * @param {string} cwd @param {Seal} seal @param {{already?: true}} recorded
 */
function convergenceCued(cwd, { fact, place: { unit, phase, topic } }, recorded) {
  if (recorded.already || fact || phase !== 'discussion' || topic === null) return {};
  const agreements = decisionPoint.convergenceDue(cwd, unit, topic);
  return agreements === null ? {} : { convergence: { unit, topic, agreements } };
}

/**
 * The reveal of a blind raise answered (16.17.7): what the person gave,
 * whether it was Claude's sealed answer, and on the question's kind in the
 * project how often Claude picked as they did (`alikeOn`), read once the
 * answer has landed.
 * @param {string} cwd @param {CallSeal} seal @param {Answering} answering
 * @returns {Reveal}
 */
function revealOf(cwd, seal, { yours, logged }) {
  const { answer, reading } = /** @type {Logged} */ (logged);
  const kind = kindOf(seal.label);
  const { alike, of } = alikeOn(evidenceOf(stateRoot(cwd)).answers, kind);
  return { yours, lean: leanRow(seal.call).text, took: (answer ?? reading) === seal.call.lean, kind, alike, of };
}

/**
 * What a blind raise's answer that landed now reveals (16.17.2): its reveal;
 * for the person's "don't care", Claude's answer left as the builder's
 * outside the build, the receipt naming it in the build. Null for any
 * other.
 * @param {string} cwd @param {Seal} seal @param {'pick'|'own'|'dont-care'} form @param {Answering} given @param {{already?: true}} recorded
 * @returns {{reveal: Reveal}|{left: string}|null}
 */
function revealedOn(cwd, seal, form, given, recorded) {
  if (seal.fact || !seal.blind || recorded.already) return null;
  if (form !== 'dont-care') return { reveal: revealOf(cwd, seal, given) };
  return seal.parks === null ? { left: leanRow(seal.call).text } : null;
}

/**
 * What a blind raise's answer gives of its reveal: put in the talk, as data
 * on the answer, for Claude to say — what the person gave and whether they
 * said it in their own words, Claude's lean, whether they took it, and on
 * the question's kind how often Claude picked as they did; or, for their
 * "don't care", Claude's lean left to the builder — else drawn as a display.
 * @param {string} cwd @param {Seal} seal @param {{reveal: Reveal}|{left: string}|null} revealed
 * @returns {{said: Record<string, unknown>, screen: string|null}}
 */
function revealGiven(cwd, seal, revealed) {
  if (revealed === null) return { said: {}, screen: null };
  if ('left' in revealed) return seal.talk ? { said: { reveal: { lean: revealed.left, dont_care: true } }, screen: null } : { said: {}, screen: leftScreen(revealed.left) };
  const { yours, lean, took, kind, alike, of } = revealed.reveal;
  if (seal.talk) return { said: { reveal: { gave: yours.text, own: yours.own, lean, same: took, kind, alike, of } }, screen: null };
  return { said: {}, screen: revealScreen({ ...revealed.reveal, project: projectName(cwd) }) };
}

/**
 * `raise answer <id> (--pick <n> | --own | --dont-care [--handed
 * [--named]] | --didnt-follow)`: the person's answer to a raise this
 * conversation drew — a row, by its number or its own key (`keyPicked`),
 * the keep row on a replacement among them, their own words, their "don't
 * care", handed over with the rest, by name or not, or that they didn't
 * follow — and what a blind
 * raise's answer reveals
 * (`revealGiven`). A "don't care" reads the care entries before anything
 * lands, so care entries that do not read refuse it with nothing
 * written. An answer to Claude's call in a topic's discussion cues the
 * convergence offer where it is due (`convergenceCued`).
 * @param {string} cwd @param {string[]} args @param {() => string} stdin
 * @returns {{answered: Record<string, unknown>, screen: string|null}}
 */
function answerRaise(cwd, args, stdin) {
  const { prefix, form, key: pick, handed } = answerArgs(args);
  const session = sessionOf(ANSWER_SAID);
  const seal = sealNamed(readSeals(session), prefix, ANSWER_SAID);
  if (form === 'didnt-follow') return { answered: didntFollow(cwd, session, seal), screen: null };
  const care = form === 'dont-care' ? careEntries() : null;
  const given = answering(cwd, session, seal, form, pick === null ? null : keyPicked(seal, pick), stdin, handed);
  const recorded = recordAnswer(cwd, session, seal, given);
  const { said, screen } = revealGiven(cwd, seal, revealedOn(cwd, seal, form, given, recorded));
  return { answered: { ...recorded, ...(care === null ? {} : dropCued(cwd, seal, recorded, care)), ...convergenceCued(cwd, seal, recorded), ...said }, screen };
}

/** Whether `raise` with `args` answers later: the draw, which waits on the one-decision check. @param {string[]} args */
function raiseWaits([verb]) {
  return !SUB_VERBS.includes(verb);
}

/**
 * Of the points a migration directive raises at its end, each still to
 * raise: its question in the ledger and open, and no raise of it sealed in
 * the calling conversation — drawn, answered or left open. Each answers
 * with its question's short id; and each of its `candidates`, where it has
 * any, by its own, with its text, `raised` where this conversation drew it,
 * and the answers it holds already, `answered`, each by its short id and
 * text. A point `settled_on` a record's own log keeps there each decision
 * still current; once answered, it is listed while any is, its `answered`
 * beside it, until the person's answer is recorded on that record too, or
 * the session marks that it agrees. Raised and left open, it is raised, and
 * listed no more: the record's own log keeps its answer.
 * @template {{place: string, answers: string, text: string, candidates?: {place: string, answers: string, text: string}[], settled_on?: {place: string, decisions: {id: string, text: string}[]}[]}} P
 * @param {string} cwd @param {P[]} points
 * @returns {P[]}
 */
function unraised(cwd, points) {
  const root = findStateRoot(cwd);
  if (root === null || points.length === 0) return [];
  return readFolded(root, ID_FACTS, [], (facts, entryAt) => {
    const read = { facts, live: liveness(root) };
    const session = handedSession();
    const sealed = new Set(Object.values(session === null ? {} : readSeals(session)).filter(isSeal).map((seal) => seal.answers));
    const short = (/** @type {string} */ id) => shortId(id, facts.keys());
    const answer = (/** @type {string} */ id) => ({ id: short(id), text: String(entryAt(factsOf(read, id).place).text ?? '') });
    const standing = (/** @type {P} */ point) => (point.settled_on ?? [])
      .map(({ place, decisions }) => ({ place, decisions: decisions.filter(({ id }) => facts.has(id) && !notCurrent(read, id)).map(({ id, text }) => ({ id: short(id), text })) }))
      .filter(({ decisions }) => decisions.length > 0);
    const stands = (/** @type {P} */ { answers }) => (facts.has(answers) ? questionStands(read, answers) : null);
    const listed = (/** @type {P} */ point) => (stands(point) === 'open' && !sealed.has(point.answers)) || (stands(point) === 'answered' && standing(point).length > 0);
    return points.filter(listed).map((point) => ({
      ...point,
      answers: short(point.answers),
      ...(stands(point) === 'answered' ? { answered: answersOf(read, point.answers).map(answer) } : {}),
      ...(point.settled_on === undefined ? {} : { settled_on: standing(point) }),
      ...(point.candidates === undefined ? {} : {
        candidates: point.candidates.map(({ place, answers, text }) => {
          const answered = answersOf(read, answers).map(answer);
          return { place, answers: short(answers), text, ...(sealed.has(answers) ? { raised: true } : {}), ...(answered.length === 0 ? {} : { answered }) };
        }),
      }),
    }));
  });
}

/**
 * The topic a raise's screen is titled with: its place's; at a place of no
 * topic while the migration runs, the topic of the question it answers — a
 * point the records directive raises at a building unit's specification is
 * a topic's (21.6.11).
 * @param {string|null} root @param {Seal} seal @returns {string|null}
 */
function titledTopic(root, seal) {
  if (seal.place.topic !== null || root === null || seal.answers === null || !migrationRuns(root)) return seal.place.topic;
  return foldLedger(root, ID_FACTS, []).get(seal.answers)?.topic ?? null;
}

/**
 * The raise's screen, titled with its topic (`titledTopic`) by the name it
 * goes by, but a unit's of one topic, its own (8.8.17).
 * @param {string} cwd @param {Seal} seal @param {{technical?: boolean}} [opts]
 * @returns {string}
 */
function raiseScreenOf(cwd, seal, { technical = false } = {}) {
  const root = findStateRoot(cwd);
  const manifest = root === null ? null : manifestOf(root, seal.place.unit);
  const topic = titledTopic(root, seal);
  return raiseScreen(seal, { technical, topic: topic === null || topic === seal.place.unit ? null : topicTitle(manifest ?? {}, topic), ruled: seal.by === 'rule' ? seal.reason : null });
}

module.exports = { RAISE_USAGE, drawRaise, drawParked, showRaise, answerRaise, raiseWaits, unraised, raiseScreenOf, talkedRaise, steppedBackSealed, downChain, sealsAt, sealWaits, investigationPlaces, raisePlaces };

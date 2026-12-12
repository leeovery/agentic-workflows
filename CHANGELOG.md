# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.9.9] - 2026-12-12

Ledger is now Agentic Workflows, with existing projects migrated automatically on first boot.

💥 Breaking
- Ledger is renamed Agentic Workflows — the command is now `/workflows` (was `/ledger`), skills and agents are `workflows-*`, and the state moves to `.agentic-workflows/` on the `agentic-workflows-state` branch; boot migrates projects automatically, but update scripts, setup commands and CI that use the old names.
- `LEDGER_*` environment variables, including `LEDGER_CONFIG_DIR`, are now `AGENTIC_WORKFLOWS_*` — scripts reading the old variables must switch.
- Config moves from `~/.config/ledger/` to `~/.config/agentic-workflows/` — it is copied over automatically and the old folder is left in place.
- Code commits now carry `Workflows-Task:` and `Workflows-Additions:` trailers in place of `Ledger-Task:` and `Ledger-Additions:` — tools reading the old trailers need updating.
- Hooks and permission rules in `.claude/settings.json` that name `ledger-engine` or `.ledger/` are rewritten to the new names — other tooling that reads them must follow.
- Install with `npx agntc add leeovery/agentic-workflows` — the old `leeovery/ledger` package is replaced.

✨ Added
- Automatic migration off the old Ledger names on first boot — moves the state, renames branches, refs, worktrees and settings, and copies your config, with a review before anything is committed.
- A stop screen when the move can't safely carry work in flight, such as a unit in progress with tasks committed under the old names — it tells you what to finish first.

🔧 Changed
- The start banner, board pane tab, screens, help, messages and walkthrough all say Agentic Workflows instead of Ledger.

## [0.9.8] - 2026-12-01

Discussions now run as a conversation between two engineers, with the record kept quietly beside the talk.

## ✨ Added

- Questions on a topic's map show where the talk has them — pending, exploring or converging, then decided once answered.
- Soft decisions — where discovery leaned to an answer, the topic's brief carries the lean and the discussion puts it to you to confirm or change rather than building on it.
- Settle what's left by saying "settle what's left", "decide the rest" or "your call on the rest" — each point is still raised, and the ones that always come to you still do.
- Claude offers to close the topic once nothing is left open, or names what remains and offers to settle it, put it on the roadmap, or keep talking.
- Discovery offers to move the talk on once it seems to have come to rest on a piece of work, and you can keep talking instead.
- A new point that no topic owns can become a topic of its own in an epic, added mid-talk on your word.
- Several points put off at once go on the roadmap together, sharing one item and one horizon, and a horizon you name as you pick it is never asked for again.
- Experiments are named by their title, and the map marks a question as reported or abandoned until you have taken the result in.

## 🔧 Changed

- Discussions open in a few lines and get you talking, instead of meeting you with a wall of process.
- Claude writes down what was settled at natural pauses rather than on every turn, and names the calls it made at the next natural break.
- Questions raised in a discussion are put in Claude's own words rather than drawn as screens.
- Until a topic's shape is agreed, Claude makes no calls on its own and works every point through with you; background reviews start only after that.
- Messages, reports, experiment results and changed decisions are taken in one at a time at natural breaks instead of at the opening.
- Saying "your call" before hearing Claude's view hands that point over and counts for nothing in the trust evidence; after hearing it, it counts as agreement.
- Closing a topic now has Claude read the record against the conversation both ways, and tell you once what was missing and what changed.
- After the first closing pass, another is offered only if the topic opened something since, and it runs on your yes.
- A decided topic that comes back opens with a short recap and goes straight to what brought it back.
- Investigation questions start with what matters most instead of a barrage.
- After a compaction, the note also tells Claude to re-read the part of the skill the work was in.
- Closing a topic waits on any experiment that has reported until its result is taken in.

## 🐛 Fixed

- Pressing or typing a gate row works in either case, such as `Yes` or `yes`.
- Citations given as `.ledger/…` paths now resolve to the same file as plain state paths.
- Migration helper agents can write the files they compose.

## [0.9.7] - 2026-11-26

🔧 Changed
- Starting a feature or bugfix now carries on in the same conversation, with nothing cleared, instead of handing off to a fresh one.
- The "start this work" and move confirmation questions now name the work type, such as "Start it as a feature?", so you can see what your yes agrees to.
- Discussion no longer adds the brief's open questions to the map as the conversation opens; only a question on the map holds the topic's close.

🐛 Fixed
- Session-end hooks are given 10 seconds to finish, so presence cleanup and conversation recording are no longer cancelled on a busy machine.

## [0.9.6] - 2026-11-26

🔧 Changed
- Discovery now sorts work by whether it takes deciding: a feature is work whose shape takes decisions, and a quick-fix is work that takes no deciding, even where the talk settled it beforehand — work you and Claude had to decide is now treated as a feature.
- Ledger now captures an idea, bug or fix to the inbox only when the person puts it off for later, rather than whenever one comes up.

## [0.9.5] - 2026-11-26

🔧 Changed
- Claude no longer offers to move a conversation on to a piece of work when talk seems to have come to rest — work now starts only on your yes or when you ask for it.
- Claude no longer offers to close a discussion topic when talk seems to have come to rest — the close runs on your yes, your asking, or the settle-the-rest yes.
- Claude no longer waits for "natural pauses" to draw the discussion map, take up review findings, raise mail, or propose entries for your record — it acts as things come up.
- Investigation no longer limits itself to asking about symptoms most-important-first, and no longer opens by announcing kept branches and kept work — those are now simply named in what Claude reads.
- Settling the rest of a discussion's open points is offered only after eight agreements in a row, not on your word as well.

## [0.9.4] - 2026-11-26

Discussions now work as a conversation: what you settle with Claude is recorded as yours, and handing points over is recorded as Claude's.

🔧 Changed
- Discussions no longer require the topic's shape to be agreed before Claude can make calls — what you settle in the talk, in your own words or by agreeing Claude's view, is recorded as yours.
- Saying "your call" or "decide the rest" hands points to Claude, and each is recorded as Claude's, handed over by you, without coming back to you.
- Ticking a line in the spec page with the `t` key now brings up the next line still to tick, matching the tick button.

## [0.9.3] - 2026-11-26

Raised-question menus are easier to read and answer: the explanation prints in the chat above the buttons, and answers are numbered.

💥 Breaking
- `raise answer --pick` now takes the row's number as the screen shows it (1, 2, 3) — scripts passing a row key that is a number other than the row's place are refused, so key such rows by their place.

🔧 Changed
- Raised-question answers are numbered 1, 2, 3 in the order drawn, the keep row last, and the buttons ask the question itself instead of a short stand-in.
- Gate menus print their explanation, and for a raised question its whole account, in the chat directly above the buttons, so it scrolls and wraps like any message.
- A question too long for the button area is cut with `…` so the rows still show, with the chat above holding it whole.
- Fix-direction options on the investigation board are numbered to match the raise screen.
- On a replacement, if one of Claude's rows already holds the decision's current answer, it stands as the keep row in its own place.
- A pick that matches no drawn row is refused with a message saying the rows are numbered 1 to N.
- Typed answers to a raise are matched against the numbered rows as drawn.

## [0.9.2] - 2026-11-24

Discussion reviews hunt for more gaps while a topic is still being talked through, and topics now close when you say so.

✨ Added
- Claude offers to close a topic once no question is open and the talk has come to rest — you can keep talking, or ask for the close yourself at any time.
- Roadmap or inbox: say "inbox it" to send work no topic owns to the inbox instead of the roadmap.
- Review reports now carry an Observations section for nits and preferences that fail the bar, so they are noted without being raised as findings.

🔧 Changed
- The background discussion review hunts more widely — untouched ground, security and error-handling concerns, each decision's why and trade-offs, every decided mechanism at its edges, and unchecked assumptions — and holds nothing back to spare you.
- The review no longer re-raises findings you already struck or removed.
- The closing-pass reader now carries the full gap review where none has run since the last decision, so a quick topic gets the same scrutiny as a long one.
- Asking to close with questions still open now answers each one first, one at a time or by settling the rest.
- "Your call" or "don't care" said at a question on screen is now treated as that question's "don't care", with Claude's lean recorded as Claude's decision.
- Changing your own decision, or overruling one of Claude's, is recorded as yours and counts as a reversal in the trust evidence where the old answer was Claude's.
- Experiments are now offered in the conversation first, with a quick measurement as the alternative, since an experiment holds the topic's close until it reports.
- Every call Claude would make now goes on the map as a question and is raised at a natural pause, and the shape you agree for a topic is recorded as yours.
- Topic openings are shorter, and the brief's open questions go on the map as the conversation starts so none are missed at the close.
- Earlier work is searched each time a topic opens, building on decisions that still hold and replacing, never duplicating, those that must change.
- The closing checklist no longer has a separate "replacements checked" step — that check is now part of the closing pass reader's work.

## [0.9.1] - 2026-11-24

A new conversation picks up what the last one said, so you no longer have to recap after leaving mid-thought.

## 💥 Breaking

- The `asset legacy`, `asset keep` and `asset discard` commands are removed, along with the start menu's and epic menu's "Sort the legacy files from the migration" row — legacy files now stay in `assets/legacy/` for Claude to look in when the work needs them.

## ✨ Added

- Catch-up on the previous conversation at a place — a new conversation reads what earlier ones there said after the work was last written down, and opens with a short reminder of where things had got to.
- `engine help <verb> [<sub>]` prints one verb's forms alone, and a refused unknown sub-verb now points to it.
- Claude is told when a piece of work or the product holds legacy files from before Ledger, and where to find them.
- Claude is pointed to guidance on code built otherwise than a decision carried over from before Ledger, wherever the work holds such a decision.
- Say you don't care at a question and Claude's lean lands as its own call, settling that one question.

## 🔧 Changed

- The start menu's `s/start` row now takes whatever you bring — a new piece of work or talk about the product — and sits before `p/product`, which goes straight to the product's conversation.
- Every call Claude would make for you now goes through the ask rule, the obvious ones included, rather than being settled alone.
- Where the code has moved on from a decision carried over from before Ledger, Claude may replace the decision itself when the code plainly stands and the change is easy to undo; otherwise it asks before the build changes the code.
- Discovery is gentler about moving on: Claude offers to start work only once the talk seems to have come to rest, and never records its own suggestions as your views.
- Session-resume hooks are now installed in every Ledger project, not only those with session labels on, so a resumed conversation is recorded where it was.
- Discovery's product picture, briefs and shared-file handling are simplified: each shared file is marked as reference or to read.
- Putting a topic's changes on the map: a merge or split Claude would make on its own is put to you first and made at your word.
- The shell hook now refuses only hand commits in the state worktree, raw commits while a build task is in flight, and shell writes to engine-only files.
- The layout hook now guards only the state under `.ledger/`, no longer files at user level.

## 🐛 Fixed

- Keeping a decision carried over from before Ledger now correctly says the build will change the code to match when the code was built otherwise.

## [0.9.0] - 2026-11-23

Agentic Workflows is now Ledger: a rebuilt flow that records every decision, builds each phase's tasks side by side, and proves them by running the product.

💥 Breaking
- The product is renamed from Agentic Workflows to Ledger — install with `npx agntc add leeovery/ledger` and start with `/ledger` in place of `/workflow-start`; the `workflow-*` skills, agents and engine paths are gone, so update any commands, hooks, settings or permission rules that name them.
- Project state moves from `.workflows/` to `.ledger/`, a worktree of its own `ledger-state` branch — boot migrates existing projects and commits the result on your yes.
- User config and environment variables are renamed (`LEDGER_CONFIG_DIR`, `LEDGER_GATE_SURFACE`, `LEDGER_HANDOFF`, `LEDGER_HARNESS_REPLACED`), and knowledge provider keys are now read from `~/.config/ledger/credentials.json` instead of `~/.config/workflows/credentials.json`.
- Research, planning, scoping and baseline are no longer separate phases or skills — research is a tool inside discussion, scoping becomes the quick-fix flow, and planning becomes a phase cut made from the specification.
- Work types are now epic, feature, bugfix and quick-fix; cross-cutting is no longer a type.
- `manifest resolve`, writes to gate modes, and the old staging, tracking and storage-path fields are gone from the manifest field commands, and writes to engine-owned landing records or `project_id` are refused.
- Setting `approved_at` or `concluded_at` now requires an ISO-8601 UTC time.

✨ Added
- A record of every question, finding and decision, with an ask rule that learns from your answers which calls Claude makes for you and which it brings to you.
- Records live on their own `ledger-state` branch shared by every worktree, so pull requests never carry them, with a writer lock for concurrent sessions.
- Specifications are written by area from the records, each statement citing its decisions, cut into build phases, and approved at a single ready-to-build screen.
- A review page for the spec: tick lines, leave comments, and have Claude read the marks back before the build starts.
- The build writes each phase's tasks as the phase starts and runs them side by side in their own worktrees, with independent reviewers, a phase review and a review phase that holds the whole change to the spec.
- Tasks are proven by driving the running product through a verify setup, with the verdict written by a script rather than Claude's account.
- Tasks land as stacked pull requests on GitHub or as local branches elsewhere, through pluggable task and landing drivers with `drivers check` and `drivers set`.
- Board pane and banner beside the conversation with tabs for this session, the unit's page and all work, showing what waits on you.
- Start menu with inbox, triage, roadmap and matrix screens, plus a product conversation for work not yet started, each with built-in help.
- `/ledger` with words routes straight into the piece of work you name, carries on the one unit in progress, or offers a pick.
- A trust log and `render matrix` show how often you overruled Claude per question kind, and `render matrix-replay` previews a new ask threshold before you set it.
- Blind questions hide Claude's answer until you answer, then reveal how often Claude picks as you do.
- Questions raised in the build park only the task that depends on them, with a numbered queue and a receipt of what the answer freed.
- Ready to discuss queues waiting questions and sends them to Claude in one message.
- Environment setup (run commands, preparation, linters, concurrency limits, verify setup) is confirmed once at the first ready to build and enforced at every code commit.
- Checklists at every closing point, worked with `checklist show|done|skip|close`.
- Bugfixes prove their bug first with a reproducing test that fails on the unfixed code, and investigations close into the spec with root-cause and fix validation.
- Quick-fixes build in their own worktree with a short record per fix and an optional review at the close, and `workunit move` promotes them to a feature or bugfix.
- `inbox capture` and `ledger-keep` log ideas, bugs, facts and instructions wherever they come up, and review out-of-scope findings are filed to the inbox.
- Background agents for discussions: deep dives, gap reviews, opposing-lens perspectives and a closing-pass reader.
- An experiment laboratory with designed-before-run experiments, run tallies, concurrent controls and verdicts reported back to the discussion.
- A first-run offer to have a researcher read an existing codebase before the product's first conversation.
- Guided migration with a legacy research split and the cutting of in-progress builds into phases.
- A shell guard refuses commands that would lose the state branch, bypass the commit door or write engine-only files, and a state merge screen settles fields two machines changed.
- Boot stops clearly when git is older than 2.40 or the folder is not in a git repository.
- Offers to set GitHub's branch rule and squash default for the project's repositories.
- Knowledge setup ends with a "Knowledge base ready" line, and `knowledge query` remembers the last search for follow-ups.
- New README, logo, screenshots and docs pages on trust, verification, the build and state and git.

🔧 Changed
- The specification is one spec joined by area with a sweep across topics and review passes until one changes nothing.
- Quick-fixes skip scoping and are built and reviewed fix by fix in one conversation.
- The roadmap archives items instead of removing them, and `move` brings them back.
- The epic menu leads with what waits on you and shows tallies and topics held in other sessions.
- The knowledge base runs on Ledger's state root, names files by absolute path, and ranks results by decay and boosts only.
- Knowledge records decay and prune by work unit alone, with no exemption for specifications.
- Unknown `knowledge` verbs answer with a one-line JSON usage error.
- A handoff into a fresh conversation carries the engine's boot stamp, so work carries on booted.
- The walkthrough is titled "How Ledger works" and its offer carries on into the walk.

🗑️ Removed
- The baseline assessment, bridge, scoping, planning, continue-epic, continue-linear and help skills, the legacy research-split tool and the knowledge REPL script.
- Roadmap `pull`, `bind` and `flag` commands, replaced by the pull-forward and menu flow.

## [0.8.18] - 2026-10-14

✨ Added
- The task's executor is now recorded when it's dispatched — the gate mod hands its agent id to the new `engine conversation executor` command, which stores it beside the task in flight.

🔧 Changed
- A compaction's note in implementation now names the task's executor agent — the next round continues that agent, which still holds what it learned, instead of a fresh one.
- Re-running `task start` for the task in flight, or re-labelling the same implementation, keeps the recorded executor; completing the task clears it.
- The compliance check now re-reads each file in full, never with an offset or limit.
- The mods' `typecheck:mod` gate is dropped — `npm run test:mod` is now the only gate for the gate mods, and the docs, `CLAUDE.md` and `.worktreeinclude` follow.

🐛 Fixed
- The gate mod's band tests no longer fail on the plugin attribution Claude Code tags onto rendered output.

## [0.8.17] - 2026-10-13

✨ Added
- Nested-repo support — code living in clones, submodules, or git-ignored folders holding their own `.git` inside the project is now found automatically, with nothing to configure.
- `engine code log`, `engine code diff` and `engine code status` — read a topic's task commits, the committed change, and uncommitted work across every repo, with paths named from the project.
- Design record for child repos (`design/child-repos.md`).

🔧 Changed
- One code commit now lands in every repo it touches, deepest first, under the same message — a submodule's moved pointer is recorded in its parent.
- The checkpoint and review clean-tree gates, the baseline assessment signal, and the implementation and review agents now see code in all repos instead of only the root's.
- Commit paths are taken literally — files like `app/[id]/page.tsx` are committed as that file, never matched as a pattern.
- Every skill's `allowed-tools` Bash grant now ends in a wildcard so calls with arguments are matched, and grants for raw `git` and `mkdir` commands are dropped in favour of the engine.
- The review's do-now apply commit subject now carries the topic and cycle, so one cycle's commit is never mistaken for another's.
- Investigation guidance now says to run history commands in the nested repo that holds the file (`git -C {folder}`).

🐛 Fixed
- Task commits no longer fail with "ignored by .gitignore" when code lives in a nested repo.
- Analysis, consolidation, task verification and change-set verification no longer get an empty scope when the code sits outside the root repo.
- The clean-tree gate no longer passes over uncommitted work in a nested repo.
- The baseline assessment no longer reads a near-empty project when the code lives in nested repos.

## [0.8.16] - 2026-10-12

🔧 Changed
- Engine now draws more of the workflow displays — step openers, plan progress, the blocked-tasks list, checkpoint file lists, dependency graphs, scoping questions and view-plan summaries — so layout and counts stay consistent and no longer drift.
- Plain one-line confirmations and receipts are now said inline rather than drawn from fenced templates.
- The map-operation gate now answers a refused remove, rename, re-route, close or reopen with a plain refusal naming the topic's state and the way forward, instead of a confirm that can't land.
- Backing out of the code-session gate now returns to the epic menu on an epic, or the start menu otherwise, instead of ending the session.
- The experiment skill's "nothing entered" path now returns to the start menu instead of dead-ending.
- Finding-announce takes the agent's kind and finding count from its row, and finding-batch screens open on their lane heading when marked as a drain's first screen.
- Format-version checks now pass the work unit, phase and topic, and a missing tool is reported distinctly from an outdated one.
- Knowledge-base docs corrected to match what the code does: the store is local, text is sent to an embedding service only when one is configured, baseline and roadmap material never decays, and a result's date is the source file's modified time.
- Hard blocks are documented as three — research before discussion, open sources before specification, an unsettled specification before planning.
- `CLAUDE.md` is slimmed to working rules plus a short system map, with behaviour deferred to the skills, engine reference and `docs/`.
- `CONVENTIONS.md` now states what the engine renders versus what Claude says inline, and holds the phase-skill contract and Step 0 order.

✨ Added
- Design record for the knowledge-base programme (`design/`), covering the eval harness, our own store, local-embedding measurements, the move into the engine, excerpts, lifecycle ranking and the dropped catalogue.
- Contributor docs for writing a migration in `docs/contributing.md`, and for where the knowledge-base modules live.
- New render surfaces for plan progress, step openings, openers, summary-backfill proposals, change-set tree checks, scoping questions, plan summaries and inbox restore/delete receipts.

🐛 Fixed
- The summary-backfill edit loop no longer offers to edit a topic whose summary is already populated, and sets its description when edited.
- Closing a topic as a dead end is refused consistently while messages wait in its mailbox.
- The pre-analysis checkpoint no longer stops to ask when no unexpected files are dirty.
- Choosing the single blocking dependency now auto-selects it instead of showing a one-item menu.

🗑️ Removed
- The standalone `spec-corrections` render surface, replaced by a plain inline line.

## [0.8.15] - 2026-10-11

✨ Added
- Roadmap items now carry a kind (idea, bug or quick-fix), so bugs and quick-fixes can wait under a horizon beside the features they compete with.
- Inbox triage can put a set of notes on the roadmap under one horizon — each note moves with its item, with a confirm gate before anything is written.
- Starting work from the roadmap or inbox now takes any mix of kinds — quick-fixes alone become a quick-fix, bugs without an idea a bugfix, and ideas an epic or feature, with bugs riding along as material.
- Pulling bugs or quick-fixes from the roadmap hands straight into investigation or scoping.
- Migration 071 moves existing triage queues into mailboxes, and migration 072 gives every roadmap item a kind and relocates archived notes into the roadmap's own notes.

🔧 Changed
- The per-topic "triage queue" is now a mailbox and its queued "concerns" are messages — topics send, receive and forward them, and the cue reads "mail waiting".
- The backlog prompt now asks where something should wait — the roadmap for what you've decided to do, the inbox for what you haven't — and every park names its kind.
- Roadmap refusals now name each pulled item's actual way back to waiting, and a flag that reaches no topic says so instead of silently doing nothing.
- Pull-forward and topic binding take ideas only, since a bug or quick-fix is never a topic.
- Removing a waiting roadmap item sends its note to the inbox archive, so the archive holds declined items only.
- Add-to-horizon gate only appears when a horizon has members in an epic underway, and is silent otherwise.
- Docs, glossary, walkthrough screens and design notes updated for mailbox and inbox-to-roadmap triage vocabulary.

🐛 Fixed
- Inbox notes moving to or from the roadmap are rolled back cleanly if a move fails, so no note is ever left unaccounted for.

## [0.8.14] - 2026-10-11

✨ Added
- Gate mod now compacts workflow conversations with a note appended — Claude re-reads the skill and the topic's documents, then carries on without a recap.
- After a `/compact`, the mod sends a short continuation so work resumes without typing anything.
- The spinner names the phase you're in — `Discussing`, `Specifying`, `Implementing task 2.3`, `Shaping` — instead of Claude Code's random word.
- Claude is blocked from editing workflow manifests directly — it's pointed to `engine manifest` instead.
- New `engine conversation position` command reports what a conversation should re-read to carry on from where it was working.
- A compaction's note shows as one dim line (`⟳ Compacted · carrying on in …`) rather than a prompt you never typed.

🔧 Changed
- The conversation's position is now recorded on every `session label` call, whether or not tmux labels are on, and the task in flight is tracked during implementation.
- After a context refresh, phase skills carry on from where they were with no recap or "announce your position" wait.
- The handoff toast stays up for eight seconds.
- Mod type-checking uses the declarations Claude Code lays when it loads a mod, replacing the `mod:types` fetch.

🐛 Fixed
- Session boot and `session repair` now drop the start menu's stale position even when tmux labels are off.

## [0.8.13] - 2026-10-09

🔧 Changed
- Plan titles now use the topic name's proper casing, in both the planning and quick-fix flows.
- The shared framework no longer reloads when a skill opens later in the same conversation — it carries on from the earlier load, unless context was refreshed.

## [0.8.12] - 2026-10-07

🔧 Changed
- Phase entry skills are gone — each phase's own skill now checks its prerequisites, resumes or starts, and runs any opening interview itself, so a phase start reads its state once instead of twice.
- One `workflow-continue-linear` menu replaces the separate feature, bugfix, quick-fix and cross-cutting continue skills — it reads the work type from the unit and drops the unreachable pick-a-unit step.
- The specification grouping now runs inside the epic menu's `s/spec` row — scenario, analysis, groupings and completed-specs menus, and unify — and hands off straight to the picked specification.
- A specification works out its own incorporation of earlier specifications, whichever menu starts it — the start records what it takes in and completion supersedes them, with a confirm shown only where the pick didn't make that clear.
- The `d`/`r` doors on the epic menu now ask for the topic name and land it on the map before handing off; a name already on the map explains the way back and returns to the menu rather than ending the session.
- Planning asks for added context and cross-cutting references as part of its own start and records both in the plan file, so they survive a resume.
- The framework loads once per conversation, at the skill the conversation opens on, instead of at every skill.
- `workflow-start` loads its rarely-used branches (migration review, mod notice, walkthrough offer, session-label prompt, baseline judgment) only when they fire, making a typical start lighter.
- Discussion no longer asks a focus question on resume, since its answer was never used.
- The bridge hands linear work off along routes built by the engine, including routes to each moved discussion of a promoted unit.

✨ Added
- Epic and linear continue menus have a `b/back` row that returns to the start menu.
- Promoting an epic specification now marks its source discussions as promoted: the epic stops offering them for regrouping and shows the topic as decided, naming the new unit, while the new cross-cutting unit keeps them as the specification's sources.
- Revisiting a promoted cross-cutting unit reaches each moved discussion by name instead of starting an empty one.
- `engine topic incorporations` reads which started specifications a specification incorporates.
- Migrations 068–070 remove consult references, settle cancelled experiment series, and record past promotions.

🗑️ Removed
- Consult references are retired — a sibling discussion that changed something a grouping depends on is now noted as a tension on that grouping, raised during construction rather than checked at sign-off.
- The old per-series experiment cancel state, the `analysis-rerun` scenario, review's single/multi/all scope, and the `storage_paths` backfill checks are removed.
- `engine workunit create --no-session-log` is removed.

🐛 Fixed
- Cancelling or postponing a topic whose discussion moved with a promoted specification is now refused with an explanation, instead of acting on a topic that continues in another unit.
- Reopening or writing a status onto a promoted item is refused with a pointer to the cross-cutting unit it moved to.

## [0.8.11] - 2026-10-06

🐛 Fixed

- The epic summary backfill commit message now says it backfills discovery summary fields, rather than the inaccurate "provenance" wording.

## [0.8.10] - 2026-10-05

✨ Added
- Mod-driven handoffs — when a phase concludes or you pick work from a menu, the workflow-gates mod clears the conversation and starts the next step in a fresh context, with a toast saying where the work went.
- `engine handoff` command that validates every move into work (target skill and arguments) and composes the continuation, so nothing but the skill and its arguments crosses the clear.
- Epic menu now opens with a banner for the phase that just concluded or paused, and offers to complete the epic once all work is done.
- A specification that pauses on a gap it routed now hands off through the bridge as a pause, naming the sources it awaits.
- Migrations can hand back a notice for the person, shown in the migration summary at `/workflow-start`.

🔧 Changed
- Plan mode is gone from the workflows — a conclusion rolls straight on to the next phase with no approval dialog to dismiss.
- Without the mod, handoffs fall back to invoking the next skill in the same conversation.
- Pausing from research, discussion or an experiment spawn now first checks for background agents still running and offers to wait, as a conclusion does.
- Closing recaps now appear above the conclusion gate, so you read them while the gate waits.
- The gate-rows mod draws a handoff's continuation as a line naming where the work went (e.g. `→ Discussion · note-window`).
- `none` is now a reserved work-unit name.
- The framework loads less at every session start — the "how it works" answering rules load only when a question arrives, and the devil's-advocate guidance loads only in research, discussion and discovery.

🗑️ Removed
- The `showClearContextOnPlanAccept` project setting — a new migration removes it from `.claude/settings.json` and tells you if your project had it committed.

## [0.8.9] - 2026-10-02

🔧 Changed
- The gate mod now runs in the Claude Desktop app's Code tab as well as the terminal — menus draw as buttons above the prompt there too.
- Claude Code mods are on by default from 2.1.287, so the workflows no longer write `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS` into your Claude Code settings or ask for a restart on first run.
- If the mod isn't running, `/workflow-start` now shows a notice naming the likely causes and carries on with typed menus instead of stopping.
- The minimum Claude Code version for the gate mod is now 2.1.287; `/workflow-start` stops with update instructions on anything older.
- Messages you send from the Desktop app now count as yours, so they clear the gate they answer.

🗑️ Removed
- A migration removes the `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS` line earlier releases wrote into your user-level Claude Code settings, since 2.1.287 ignores it.

## [0.8.8] - 2026-10-01

🔧 Changed
- Knowledge queries now order each topic's records specification first, then the discussion or investigation it was built from, then research — the decision of record leads while the reasoning stays in view.
- `query --explain` reports where a topic's order moved a result, with a `Topic order: moved from N by score to M` line.
- Knowledge usage guidance describes discussion results as the journey to a decision, pointing readers to the entry under the Decision heading as its current form.

## [0.8.7] - 2026-10-01

🔧 Changed
- The gate mod's function-hooks flag now goes into your own Claude Code settings (`~/.claude/settings.json`, or `CLAUDE_CONFIG_DIR`) instead of the project's `.claude/settings.json`, which Claude Code no longer honours for it.
- The first `/workflow-start` in Claude Code's terminal app now names the settings file it changed and asks for one restart.
- `/workflow-start` now stops in the terminal app with a clear message when the mod isn't running, your settings file can't be read or written, or Claude Code is older than 2.1.282.
- Boot's session-hook and worktree-include commits now wait for the reviewed migration commit when migrations changed files, so a migration's edits are never committed under boot's message.
- Docs and README now state that the workflows target Claude Code 2.1.282+ in its terminal app, with soft support on the web and in IDE extensions.

🐛 Fixed
- Settings writes now follow symlinks and keep the file's existing permissions.
- Test scripts no longer touch your real Claude Code settings, because they now use an isolated config directory.

🗑️ Removed
- A new migration (065) removes the function-hooks flag the workflows previously wrote into the project's `.claude/settings.json`.

## [0.8.6] - 2026-09-29

🐛 Fixed
- A topic with no discovery brief now seeds research and discussion from its map summary when its description is empty — previously such topics started with no context.

## [0.8.5] - 2026-09-29

✨ Added
- Query results now show the passage that best matches the question, with the headings it sits under and its line range in the source file (`path:L3-39`) — instead of the whole chunk.
- Results whose topic has been reopened are marked `| reopened`, so a stale conclusion is visible at a glance.

🔧 Changed
- Keyword search now also matches on a chunk's headings, so a passage deep in a section is found by the words its headings name.
- Existing indexes re-cut themselves on the next start to record heading paths, reusing stored vectors so nothing is re-embedded.
- Knowledge-usage guidance and cross-cutting context lookup now read results as excerpts with line ranges, following up in the source file only when a passage looks load-bearing.
- Local embedding model guidance in the docs is simplified to name the best and worst performers.

## [0.8.4] - 2026-09-29

🐛 Fixed

- Absorbing a feature into an epic now carries its queued triage concerns along with the discussion and research — they're no longer lost when the feature is deleted.
- Absorbing a feature now rewrites roadmap item sources to where the files landed, or drops them when the deletion took the file — sources no longer point at missing paths.
- Promoting a specification to a cross-cutting unit now carries roadmap sources to their new paths — items keep pointing at the specification and discussions after the move.

🔧 Changed

- Prose-test orchestrators now record their verdicts to a file the collation reads, so a hand-back forced early no longer spends the result on a placeholder.

## [0.8.3] - 2026-09-29

✨ Added
- Background vector fill — a finished document is searchable by keyword at once and gets its meaning-based vectors moments later, so phase closes and starts never wait on the embedding service.
- `engine commit --migrations` — the reviewed migration commit takes every path the workflows own, including removals a migration staged.
- Migration summary and knowledge query-failure screens now render from the engine, with the failed query's error output and the `knowledge status` diagnosis shown above the retry/skip menu.
- Documentation for running an embedding model on your own machine, including which local models held up in measurement.
- Discovery harvest proposals now show a short description under each topic's summary.

🔧 Changed
- The knowledge base now lives inside the engine — call it as `engine knowledge <verb>`; the separate `workflow-knowledge` skill and its bundled CLI are gone, and there is no build step before release.
- Setup keeps your tuning overrides when you change embedding provider, rewriting only provider, model, dimensions and base URL.
- A mistaken knowledge config setting (unknown key, out-of-range tuning value) is ignored and named in query notes, `status` and boot warnings instead of stopping the knowledge base.
- Boot indexes by keyword and compacts only, so starting a session no longer waits on embedding; a fill that fell short is reported at the next query and start.
- Agent paths in skill prose are written as installed (`.claude/agents/…`, `.claude/skills/…`) rather than relative to the instruction file.
- Gate replies that set a gate aside now ask in conversation whether the person is ready before putting the gate back.
- Postponing or cancelling a topic is taken as said, and first writes what the sitting discussed into the document so nothing is lost with the exit.
- Discovery briefs record a point the user left open as an open question, never as a decision.
- Roadmap sources must already exist on disk and must not carry a leading `.workflows/`; discovery and roadmap sessions open their log before an op that cites it.
- Implementation setup treats absent `project_skills` and `linters` as "never asked" and stores `[]` only once confirmed.
- Corrigenda on specifications now record what settled each correction.

🐛 Fixed
- Resumed discovery sessions no longer open a second session log over the interrupted one.
- Parking an idea from a session with no record yet no longer records a source that doesn't exist.
- Resumed research and discussion sessions greet as resumed rather than as fresh starts.
- Investigations no longer fill Symptoms fields the interview never reached.
- A prior record's queued concern is seeded without its full case being copied into the new phase's document.
- Specification with nothing left to construct no longer re-announces construction, and an existing Dependencies section is re-checked instead of rewritten.

🗑️ Removed
- The `workflow-knowledge` skill, the esbuild bundle (`knowledge.cjs`), `npm run build`, and the `esbuild` dev dependency.
- Retired `store.msp` handling in runtime code, replaced by migrations 063 (retire the old store file and worktree-include line) and 064 (untrack the knowledge directory).
- Migration 062 clears the empty `project_skills`/`linters` arrays that unstarted implementations carried.

## [0.8.2] - 2026-09-28

✨ Added
- Added `query --explain` to print exactly how a result ranked — its score in every framing and the arithmetic behind the final figure.
- Search now runs on words alone even without a vector — whatever keeps a query from one (missing key, rate limit, provider down or dropped, mismatched store), it still returns results and says why in a one-line note.
- Configuring an embedding provider over an existing keyword-only store now upgrades it automatically at the next start — no `knowledge rebuild` needed, nothing re-embedded that hasn't changed.
- The keyword side now stems words and drops common stop words, so a search for "limit" also finds "limiting" and noise words like "the" or "of" no longer skew results.

🔧 Changed
- The knowledge store moved off Orama and MessagePack to a purpose-built binary format (`store.bin`, replacing `store.msp`) with no external dependencies, cutting reliance on third-party libraries for a core piece of infrastructure.
- Indexing now writes a document's text immediately, searchable by keyword, and embeds its vector afterward — so a slow or failing embedding call no longer blocks a document from being found.
- Ranking now blends keyword and vector scores per search term, cut and merged per-query, rather than a single combined hybrid search.
- `knowledge status` now reports why a query would run keyword-only and how many chunks are still awaiting their vectors.
- Failed embeddings on a file no longer fail the whole file silently — the CLI now names which file, why, and that its vectors will retry at the next start.

🐛 Fixed
- Long unbroken runs of characters (base64 blobs, minified code) no longer need artificial splitting to avoid crashing the indexer — removed along with the tokenizer that required it.
- `.worktreeinclude` now correctly migrates a reference to the old `store.msp` file to the new `store.bin`, so worktrees keep getting a working copy of the index.

## [0.8.1] - 2026-09-27

✨ Added

- The first-run walkthrough offer is now its own screen — one line about the guide, then a yes/skip/ask choice, before the eight-screen walk begins.

🔧 Changed

- Screen 1 of the walkthrough dropped its intro paragraph now that the offer covers it, and every screen after the first gained a back option regardless of how the walk was entered.

## [0.8.0] - 2026-09-27

✨ Added
- Buttons above the prompt — where Claude Code's terminal app supports it, workflow menus render as clickable rows instead of plain text, with click-to-pick and click-to-send.
- A settings-only sign-off gate on the investigation findings, retelling the root cause and fix in product terms before fix exploration begins.

🔧 Changed
- The workflows come with a Claude Code mod that turns on the buttons UI automatically on first run, and stops with restart instructions if a restart is needed.
- Menus now always ask an explicit question, and every gate can be set aside for a clarifying question or comment and re-presented once the person is ready to move on, rather than requiring an immediate pick.
- Dispatches to background agents now always state whether they run in the background or foreground, and end the turn on a single, consistent status sentence.
- Session state that belongs to a single conversation (tmux label positions, gate state) now lives in a per-conversation folder next to the workflows' config, rather than mixed into shared caches, and is cleaned up automatically once the conversation is gone.
- Display output now consistently distinguishes plain text, markdown, properties, and diff renderings, so code blocks and colored callouts render correctly instead of blending into the default text color.
- The specification entry flow's confirmation screens (create, continue, refine, unify) are now driven by a single shared engine surface instead of hand-authored per-scenario text.
- The plan output-format picker, complexity checks, and first-phase (research vs discussion) choice are now rendered by the engine instead of authored inline in skill prose.
- Migrations now include one to move tmux label positions into the new per-conversation folder structure.

🐛 Fixed
- Selection menus across the continue-* skills (bugfix, feature, epic, quick-fix, cross-cutting) now number items consistently against a fresh index read, closing a gap where a stale list could produce indices that no longer matched.
- The epic menu's "in-session" and held-topic rows are now built from the same shared row-building logic as the read-only menu key list, preventing drift between what a gate refuses and what the menu displays.

## [0.7.80] - 2026-09-26

✨ Added
- Retrieval quality now has a measured baseline — `knowledge-eval.cjs` scores keyword and hybrid search against judged real-world cases, with a pinned baseline that catches regressions.

🔧 Changed
- A rate-limited embedding request now waits out the delay the provider names (capped at a minute) instead of failing outright, retrying up to five times before giving up.
- An account that's out of quota now fails immediately with a clear message instead of being retried like a transient error.
- Cross-cutting plan context checks now skip the knowledge base query entirely when no cross-cutting spec has actually completed, rather than querying and finding nothing.
- Filtered knowledge-base reads now size themselves to the store's actual document count instead of using a fixed oversized limit.

🐛 Fixed
- Setup and query error messages for rate limits and quota issues now point at the right remedy (billing/plan limits vs. waiting) instead of a generic "wait and retry" hint.

## [0.7.79] - 2026-09-25

✨ Added
- The knowledge base now bulk-reindexes at every start — new and changed artifacts are indexed and stale ones removed automatically, without a manual `rebuild`.
- `.worktreeinclude` is kept in sync so a new git worktree starts with a copy of the knowledge store instead of rebuilding it from scratch.
- Chunker now splits oversized sections by heading, paragraph, and line to keep every chunk within the embedding provider's input limit, instead of an arbitrary line-count cap.
- OpenAI embedding requests are now batched by character budget and time out after 60s instead of hanging indefinitely.

🔧 Changed
- The knowledge store (index, metadata, and per-project config) is no longer committed to git — it's rebuilt locally in each checkout, and any already-tracked copies are automatically untracked.
- Knowledge indexing/removal failures no longer use a pending retry queue; they're retried by the next bulk index at start instead, simplifying failure recovery.
- `knowledge check` now reports a `buildable` state (set up but no store yet) so boot can build the store automatically when the machine's configuration allows it.
- `knowledge index` (bulk mode) now reports new/changed/removed/unchanged counts and treats content-hash changes as reindex triggers, rather than only catching up on artifacts that were never indexed.
- `--keyword-only` setup now always pins the project to keyword-only search regardless of the machine's system configuration, so the choice travels correctly with the project.

🐛 Fixed
- Fixed a warning-message inconsistency where cancelled/postponed/reactivated items claimed knowledge cleanup was "queued for retry" when no such queue existed — now correctly states it happens on the next start.

## [0.7.78] - 2026-09-23

✨ Added
- Postpone a topic to the roadmap — send an epic topic to a later release instead of cancelling it, and pull it forward again whenever you're ready.
- A pull-forward menu on the epic dashboard brings a postponed topic back into the epic that sent it away, restoring it exactly as it left.
- An approved gap-analysis candidate now gets its own discovery brief automatically, and can be postponed straight to the roadmap from the same gate.
- A topic pulled from the roadmap into a new epic now reads its prior epic's brief, research, discussion, and queued concerns as inherited context.

🔧 Changed
- Discovery map operations, the epic menu, and every phase's session now recognise "postpone" alongside remove, cancel, and reactivate, with matching guidance when an operation is blocked by a postponed topic.
- The epic dashboard drops postponed topics from the map tree and shows them instead in a compact summary line naming their horizon.
- `roadmap remove` on an item born from a postponed topic now cancels that topic's row in the same transaction, closing the loop for "actually never."

## [0.7.77] - 2026-09-22

🔧 Changed

- Discovery no longer asks you to confirm or rename the work-unit name — it's derived from your description or a single inbox seed's filename, and a name collision derives another automatically instead of prompting.
- New epic/discussion topic names are derived and re-derived on collision instead of being confirmed or asked from you.
- Absorbing a feature into an epic uses the feature's own name as the topic automatically, deriving a fresh name on any clash instead of prompting for one.

🗑️ Removed

- Removed the name-confirmation and collision-retry gates from discovery, topic creation, and feature absorption (`name-gate`, `topic-collision-gate`, `absorb-name-gate` and their prompts) — naming now happens silently.

## [0.7.76] - 2026-09-21

✨ Added
- Executor block gate — when an implementer hits a genuine product fork mid-build, it now stops with numbered options (recommended first) and a comment field instead of a bare retry/skip/stop menu.
- Implementation gains a three-tier gap resolver — a blocked task's question is checked against the record first (silent fix), then the user (answer lands on the task), and only escalates to a discussion queue when real discussion work is needed.

🔧 Changed
- Planning tasks no longer author a mechanism the specification didn't decide — the "how" of the code is now the implementer's call, made with the code in front of them, not the planner's.
- Acceptance criteria are now scenarios (starting state, action, observable outcome) instead of free-form pass/fail checkboxes, and Tests/Edge Cases fields are dropped from the task template — the executor derives and names tests from the criteria.
- The executor only stops on product intent now; how to build something is never a reason to stop, and a failed task is retried rather than offered a skip or a stop.
- Task authoring, phase design, and dependency-graphing agents are reframed as "a product owner who knows the shape of the codebase" rather than "an expert technical architect."
- Planning and specification review findings that amount to an invented mechanism are now removed outright rather than justified as the planner's "honest call."

## [0.7.75] - 2026-09-21

✨ Added
- Walkthrough diagrams now lay themselves out at your terminal's actual width instead of being fixed at 65 columns.
- Three walkthrough screens now show live samples of the real start menu, roadmap, and epic dashboard instead of hand-drawn approximations.

🔧 Changed
- Walkthrough screen text rewritten throughout for a clearer, more direct explanation of how the workflows work.
- The Help row now sits at the bottom of the start menu, below Manage.

## [0.7.74] - 2026-09-21

✨ Added

- Plan output formats now declare a required tool version, checked automatically before the first command against a plan — Tick requires `>=0.3.*`, Linear and local-markdown declare nothing to check.

🔧 Changed

- Tick task reads and writes now use `--field description` and the create/update command's own echoed record instead of `--json` and follow-up `tick show` calls, and `tick ready` alone now finds the next task (dropping the separate in-progress check).

## [0.7.73] - 2026-09-21

🔧 Changed
- Interrupting a phase to backlog an idea or cancel a topic now re-presents any gate that was pending on return, instead of silently dropping it.
- The `storage_paths` check across planning, implementation, review, and scoping now correctly treats an empty array as present, only triggering on a genuinely missing field.

## [0.7.72] - 2026-09-21

✨ Added

- Say "roadmap it" or "inbox it" from any phase — research, discussion, investigation, scoping, specification, planning, implementation, or review — and the idea is filed there, no separate roadmap session needed.
- Ambiguous backlog requests ("backlog that", "push it back") now prompt a quick roadmap-or-inbox choice instead of guessing.

## [0.7.71] - 2026-09-21

🔧 Changed
- The test suite runs offline and in-process — no network calls, no shared config leakage, and `npm test` drops from ~9 minutes to ~1 minute on a warm cache.
- The engine CLI gained an in-process entry point (`engine.run`) so test harnesses can drive it by argv without spawning a process per call.
- Prose-test snapshot rebuilds now cache locally and fan out across worker threads instead of rebuilding every world serially on each run.

## [0.7.70] - 2026-09-21

🔧 Changed
- Planning review now converges on its own — under `auto` it stops as soon as findings start churning or at the five-cycle cap, showing the same convergence diagnostic instead of asking you to keep going.
- Specification review's `auto` mode also concludes itself on churn or cap without a re-loop prompt.
- The convergence diagnostic's trend descriptions now describe what's happening instead of recommending what to do next, and its "growing" wording adapts to whichever document is under review (specification or plan).
- Planning review reviewers now see every earlier cycle's findings, so a fix already landed can't be re-opened or re-litigated by a fresh cycle.
- Planning review findings must now clear a "would the implementer actually build this wrong" bar — smaller points move to an Observations list, and calls that are genuinely the builder's to make (not the plan's) are declined rather than raised.

## [0.7.69] - 2026-09-20

✨ Added

- A short, skippable walkthrough teaches how the workflows work on first run — eight screens covering the whole system, offered once and re-runnable anytime from `h/help` on the start menu.
- Nine reference cards under `h/help` → topics cover kinds of work, phases, epics, the roadmap, gates, the knowledge base, the inbox, reshaping work, and parallel sessions.
- Any session can now answer a plain-language question about how the system works, then put your previous menu back.

🔧 Changed

- `workflow-start`'s first-run setup sequence now opens with the walkthrough offer before the session-label, knowledge, and baseline gates (renumbered accordingly).

## [0.7.68] - 2026-09-20

🔧 Changed

- Resume-detection prompts now state exactly which step continuing or restarting a session lands on, in discussion, research, and specification workflows.
- A raised concern that only questions or extends a recorded decision, without correcting or re-deciding it, now routes as new ground instead of being folded into the existing block.
- The review-agent dispatch check now explicitly applies to mid-session dispatches triggered by loaded references (e.g. a triage absorb), not just the main session loop.
- Position statements no longer surface a tuned figure from the record or state the size of a rejected alternative's cost, and an option the record already ruled out is left out of the case entirely unless the user raises it.

## [0.7.67] - 2026-09-20

✨ Added
- Planning now handles specification gaps in place instead of dumping them on the user unanswered — record-settled gaps land as silent corrections, product forks stop for a quick decision, and only genuine open questions get routed back to a discussion, pausing the plan until answered.
- Plans now wait on their specification when the underlying discussion has been reopened, showing as held on menus and dashboards until the record settles.
- Specification review can now verify code citations directly — reading the cited lines and checking the claim against them, not just running commands.

🔧 Changed
- The `[needs-info]` flag is gone from planning and its output formats — a spec gap is now always resolved or routed, never just flagged and left.
- Findings that a design, source document, or stated rule already answers are now always treated as real findings, never quietly downgraded to observations because they're small.

## [0.7.66] - 2026-09-19

✨ Added
- Specification review's gap exit now offers three destinations on an epic — reopen the source discussion, spin up a new topic the spec waits on, or park the gap on the roadmap — instead of only the reopen.

🔧 Changed
- Specification review no longer stops for a veto on every self-made call — settled calls land as a batch you can scan and auto-approve, and only genuine either-or choices still stop for your pick.
- A specification is now blocked from entry not just by a source discussion back in-progress, but also by one still parked as a new topic the gap exit opened.
- The discussion reviewer now also hunts the user-visible edges of mechanisms you've already decided — empty/malformed inputs, unavailable dependencies, boundaries, failure modes — so more gaps get caught before specification instead of surfacing there as unowned findings.

## [0.7.65] - 2026-09-19

🔧 Changed
- Roadmap prompts, menus, and confirmations now speak in plain words instead of workflow jargon like "pull", "slice", "fence", and "commit" — items are now "started" or "brought over" rather than "pulled into delivery".
- New worktrees now copy `node_modules/` in automatically instead of requiring a fresh install.

## [0.7.64] - 2026-09-18

✨ Added
- Cancel a topic from inside its own working session — every phase (research, discussion, investigation, specification, planning, implementation, review) offers cancellation without leaving for the epic menu; delivery phases direct you to the work-unit cancel instead.

🔧 Changed
- A topic cancel now releases the cancelling session's own presence heartbeat on each item it took, so it no longer reads as held after cancellation.
- Cancel gate's "no" option now reads "Keep it" instead of "Return to menu".

## [0.7.63] - 2026-09-18

✨ Added
- Specification review gains a fourth finding lane, `decide` — product-level calls the record leaves open are made by the reviewer and presented as a batch you scan and veto, landing first in the source document and then the spec.
- Review and convergence surfaces now recognize a "churning" spec review (findings replaced at the same rate each cycle) and stop under auto mode to ask you, instead of grinding to the five-cycle cap.
- Specification review findings must now clear a floor — each must name what goes wrong for the product's user if the implementer guesses — with sub-floor points logged as unwalked "Observations" instead of raised as findings.
- Gap analysis now carries settled directions across cycles — a finding that only refines or repeats an already-landed rule from an earlier cycle is dropped, curbing self-feeding review growth.

🔧 Changed
- "Settled" now means the record actually determined the answer (a source states it, or it's uniquely derivable) rather than merely being consistent with precedent or analogy — tightening what specification review can auto-apply.
- Duplication and content-restatement findings only fire where diverging copies would silently change what gets built, not whenever the same fact is stated twice.
- Gap analysis targets 90–95% specification coverage rather than exhaustiveness, treating mechanism-level "builder's calls" as the planner's job rather than a spec gap.
- The convergence diagnostic's wording now frames unchecked review growth as "the review deciding for the user" rather than a vaguer self-feeding warning.

## [0.7.62] - 2026-09-18

🔧 Changed

- Roadmap and baseline "back" now return to the start menu itself instead of just leaving things unchanged with a message to re-run `/workflow-start`.
- Concluding a roadmap session drops the stop-or-pull prompt and goes straight back to the roadmap home, since the map keeps everything either way.

## [0.7.61] - 2026-09-17

✨ Added
- Share a file with a research, discussion, or investigation session at any point, not just at discovery's opener — screenshots, logs, exports, and documents now land as imports mid-conversation and link into the document.
- Non-markdown imports (screenshots, PDFs, etc.) are now supported — they land in `imports/` and are tracked, even though they aren't searchable in the knowledge base.

🔧 Changed
- Every import now records where it came from (discovery, research, discussion, or investigation), so its origin is always known.
- Absorbing a feature into an epic now renames colliding import files instead of failing, and fixes up the links to them in the moved documents.
- Promoting a specification to a cross-cutting work unit now carries along any imported files it references, instead of leaving them behind.
- A failed file import now shows a clearer re-prompt with the option to skip the missing paths and continue.

🐛 Fixed
- Importing a `.txt` file no longer produces a broken `file.txt.md` name that failed to index — plain-text and markdown-like files now land and index correctly.

## [0.7.60] - 2026-09-17

🔧 Changed

- Comment discipline now targets zero comments by default — each one must earn its place against that bar, and doc comments are skipped when the exported symbol's signature already says enough.
- Comments may no longer restate what the code does or carry reasoning the spec or plan already holds — only the conclusion, never the argument.

## [0.7.59] - 2026-09-17

🔧 Changed

- Implementation tasks no longer edit `.workflows/` artifacts — the executor writes code and tests only, and a wrong specification is corrected through the dedicated correction flow instead.
- The orchestrator can now land its own context onto an in-flight task, not just user-supplied additions, with dispatches clearly marking whether an addition came from the user or the orchestrator.
- Agent dispatches are now strictly bounded to their enumerated inputs — executors and reviewers ignore any extra notes riding alongside and report what arrived instead.
- Task acceptance criteria and tests can no longer require reasoning, rejected alternatives, or design arguments to be recorded in code or comments.
- Correcting a completed specification from another work unit no longer skips its confirmation step when executed as part of an approved plan task.

## [0.7.58] - 2026-09-16

🐛 Fixed
- Boot now commits a leftover migration-ledger update on its own — previously, a migration that ran but changed no document left the tracking file dirty with no commit to carry it, which could snowball into repeated "pending" states on every future boot.

## [0.7.57] - 2026-09-16

🔧 Changed

- Review's out-of-scope findings are now decided before the review closes on every path, pass or fail, instead of only being offered as an option after a pass.
- The review completion menu now names where finishing lands — back to the epic board, or the feature/bugfix/quick-fix finishing outright — instead of a generic "complete" label.

## [0.7.56] - 2026-09-16

🔧 Changed
- Merged the "proceed to review" and "revisit an earlier phase" prompts between pipeline phases into one combined gate.
- Concluding an implementation or plan now offers to answer questions about it instead of a dead-end "no".

🐛 Fixed
- Resuming a session after implementation analysis converged with no new findings no longer gets stuck re-entering the analysis loop.

## [0.7.55] - 2026-09-16

✨ Added
- Topic cancel is now unit-level per stage — cancelling a topic takes its research, discussion, and open experiments together, and a specification cancel takes it with its plan — instead of cancelling one phase item at a time.
- A never-started topic can now be cancelled from the epic menu, closing the gap where it had no cancel row at all.
- The cancel and reactivate menus now list every topic and specification, including locked ones, each showing why it can't be picked.
- Reactivating a specification now checks that its source topics are still available, refusing with the reason when a source is cancelled or has been claimed by another specification.
- A research or discussion conversation that pauses on an experiment or wait now hands off through the pipeline bridge into plan mode instead of telling the user to `/clear` and restart manually.

🔧 Changed
- The epic menu now shows a held discussion's row (struck through) beneath the research it's waiting on, instead of hiding it while a session has it open.
- Wait-gate and experiment-spawn messaging now distinguishes pausing to the epic menu (epics) from pausing straight into the laboratory or next step (linear work types).
- A research or discussion session now checks for and surfaces landed research/experiment evidence mid-session (not just at entry), and `topic complete` refuses to conclude while that evidence is unread.
- `engine topic cancel`/`reactivate` no longer take a `--cascade` flag — cancelling a unit now handles everything under it (open experiments abandoned, proposed groupings discarded) in one transaction.
- Removing a topic from the discovery map is now explicitly framed as being for mistakes/duplicates, with cancel as the way to record "not doing this."

🐛 Fixed
- The manifest field surface now refuses status writes and deletes on cancelled phase items, closing a path where a grouping analysis or reconcile could silently corrupt a cancelled item's stashed state.
- A landing (triage) onto a cancelled or dead-ended topic is now refused instead of silently succeeding onto a closed row.
- A migration (058) restores planning/implementation/review items that were left cancelled by the old per-phase cancel flow, since delivery items are never meant to be cancelled directly.

## [0.7.54] - 2026-09-15

🐛 Fixed
- A discussion re-entered mid-session now always runs the full closing ceremony from the top — calls flush, wait gate, map gate — instead of possibly skipping steps on repeat entries.
- Folded rerouted concerns now carry their full original text into the record instead of a paraphrase.
- The announcement when a concern moves to another phase's queue now states every relevant fact (flags raised, research dependency) in one line, and confirms nothing about the concern is left behind in the current document.

## [0.7.53] - 2026-09-15

🔧 Changed
- Reference hand-offs in the discussion, research, and specification skills now explicitly resume the calling step after returning, preventing a session from stalling mid-flow.
- The next raise after an absorb now opens by naming what the previous one settled and how many remain.

## [0.7.52] - 2026-09-15

🔧 Changed
- Consent gates now answer with `y/yes` consistently across the engine's menus, replacing verb-synonym keys like `approve`, `continue`, `proceed`, `conclude`, `next`, `pull`, and `review` — one predictable keypress everywhere a yes/no decision comes up.
- Every consent gate's diamond line is now a real question ("Commit these topics?", "Delete it?", "Walk them now?") instead of a trailing "or tell me what to adjust" statement.
- The engine now enforces menu consent conventions itself — a `y/yes` row must sit under a glyphed question, and any `n/no` row must pair with a `y/yes` row — refusing malformed menus.
- The archived inbox sub-view's action and delete-confirm menus moved from hand-authored prose to engine-rendered surfaces.
- The knowledge base setup gate and the legacy research-split dialog's gates and displays moved from hand-authored prose to engine-rendered surfaces.

## [0.7.51] - 2026-09-15

✨ Added
- tmux session labels now apply at every place a session works — a work unit's own menu, the roadmap, and the baseline — not only inside a phase.
- A resumed session (`claude --resume`) gets its tmux label put back automatically.
- A discussion that settles or gets interrupted mid-close now resumes the close on its own instead of waiting for you to say "done" again.

🔧 Changed
- The discussion close now enters as soon as the map settles, in the same turn — no more waiting on a prose question to notice.
- A rerouted concern queued during discussion is now raised before the closing gates instead of blocking them outright.
- Triage's queue and offer text are now read fresh each time rather than reused from an earlier check, so a peer session's landed concern isn't missed.
- Raised findings and triage offers no longer name a work unit's or topic's internal slug — they speak only in product terms.
- An alternative option in a raised choice now gets a one-clause cost, not two.

🐛 Fixed
- The tmux label-restore hook no longer strands labels for sessions that were only `/clear`'d or resumed, not fully exited.

## [0.7.50] - 2026-09-15

🔧 Changed

- Rerouted concerns are now raised as an opener — problem, position, then what reply is wanted — instead of a bare breakdown, matching how findings from a review walk are already presented.
- The decision-raise dispose now re-reads the actual code and plan/spec criteria at the neighbouring surface before settling a fork, rather than trusting context already in hand or a bare recommendation marker.

## [0.7.49] - 2026-09-14

🔧 Changed

- Every implementation phase now takes the consolidation boundary and BANK deposits — the machinery-phase exemption for analysis-cycle and review-remediation phases is gone, so their tasks report cross-scope consolidation opportunities like any other phase.
- Review remediation proposals are now weighed against directions settled in earlier review passes, not just implementation ones, so a later fix can't quietly reverse a call review already made.
- An abandoned review restart now closes out any partially-built remediation phase properly — draining its bank, dropping its boundary walk, and marking it consolidated — instead of leaving it in limbo.
- Knowledge base tuning (similarity threshold, decay pruning/pace/weights) is now documented as explicit config-file keys you can set yourself, with project settings overriding machine-wide ones.

## [0.7.48] - 2026-09-14

🔧 Changed
- The convergence diagnostic display now wraps its heading, resolved/recurring/new-cycle lists, and hypothesis notes to the terminal width instead of overflowing narrow panes.

## [0.7.47] - 2026-09-14

🔧 Changed

- The knowledge base's default vector-similarity threshold dropped from 0.8 to 0.3, fixing relevant results being silently filtered out of hybrid search.
- Setup no longer freezes `similarity_threshold`/`decay_prune_below` into the system config at write time, so future tuning changes take effect instead of being locked to the values in place when setup ran.
- `decay_prune_below: null` no longer disables compaction — use `false` instead.

## [0.7.46] - 2026-09-14

🐛 Fixed
- Session cleanup on exit (restoring your tmux session name, clearing in-progress markers) now actually runs — it was silently never firing because Claude Code ignores SessionEnd hooks declared inside skill files.

🔧 Changed
- tmux session-label opt-in is now asked and remembered per project instead of once globally.

## [0.7.45] - 2026-09-13

🔧 Changed

- The asserter now reads its prompt from a file in the test world instead of receiving it relayed by the orchestrator — long walk records no longer get silently truncated before judging.

## [0.7.44] - 2026-09-13

🔧 Changed
- Discussion close now shows a dedicated gate when a review is already in flight, telling you plainly that answering "yes" just waits for it rather than starting a new one.
- The mandatory pre-conclusion review gate drops its dynamic reason text in favour of fixed per-case wording, so what "yes" does is always unambiguous.
- Research sign-offs that leave a topic open (e.g. "picking this up later") are now treated as a pause rather than a completion signal, and resuming skips redundant context-gathering.
- A follow-up question that reshapes an existing research thread now updates that thread instead of adding a duplicate row.

🐛 Fixed
- Discovery session logs are now read with the proper file-reading tool instead of being treated as plain text, avoiding truncation on large logs.

## [0.7.43] - 2026-09-12

🔧 Changed
- Research deep-dive fold answers now carry every condition, threshold, and alternative the report gave, not just its headline substance.
- A research thread the user is carrying out to their own conclusion is handed off rather than re-offered a dive.
- A reframed research thread updates in place instead of leaving a stale learned row beside the new one.
- The triage queue check always re-reads the queue directly instead of reusing a count from resume detection or a prior iteration.

🐛 Fixed
- Discussion raises no longer omit a second cost the alternative carries, closing a gap in the pre-send altitude check.
- A measurement thread with nothing left to ask now folds into Open Threads at the conclusion gate instead of stalling mid-session.

## [0.7.42] - 2026-09-12

🔧 Changed
- Session labels now stash their original tmux name per checkout (`.workflows/.cache/.session-labels/`) instead of a machine-global store — restores no longer collide across projects sharing the same tmux server.
- The SessionEnd hook resolves the project root the same way for both presence and session-label cleanup, so cleanup fires reliably even when the hook runs from a drifted working directory.

## [0.7.41] - 2026-09-12

🔧 Changed

- Planning now settles its own how-forks — phase ownership, task grouping, internal bounds — on the planner's honest call instead of stopping to ask, reserving stops for genuine gaps in what the product does.
- Traceability review checks only that product content ties back to the spec, no longer flagging planner-owned implementation mechanics as hallucinated.

## [0.7.40] - 2026-09-12

✨ Added
- Research now has a thread register showing what a topic set out to learn and where each question stands (open, digging, learned, or parked).
- Research deep dives come in five kinds — survey, read, feasibility, landscape, and verify — and report full sourced answers plus what they opened, rather than a generic finding list.
- Discussion decisions can now be offered a two-lens perspective debate through a dedicated menu, matching the deep-dive offer's presentation.
- Concluding research with open questions is now a supported path — unresolved and parked threads are written into the document's Open Threads for discussion to read.

🔧 Changed
- Research no longer runs a background reviewer or gap-analysis pass — its only instrument is the deep dive, which now folds findings straight into the document instead of surfacing them for review.
- Absorbing a feature into an epic now carries every field of its discussion and research state across (including the new thread register), instead of a hand-picked list that could silently drop data.
- Tree-style displays can now wrap long, sentence-like row titles instead of clamping them, with the tag column reserved so it still lines up.
- Review-related shared references (background agent surfacing, composing a raise, the final-review menu) moved into discussion's own skill folder, since discussion is now the only phase that uses them.

🗑️ Removed
- The dedicated research-review agent and its final-review flow are gone, along with the research review agent's shared review lanes.

## [0.7.39] - 2026-09-12

🐛 Fixed
- Resolved source documents could still leak references to the specification, a review, or a tracking file inside a new decision's own Decision line — the rule now covers every sentence, parenthetical, and reference in the section, not just the surrounding prose.

## [0.7.38] - 2026-09-11

🔧 Changed
- Specification review findings now hold to a stricter "choice" bar — only forks that change what the product does or how it behaves, that nothing in the record already settles, and where a side visibly costs the user, stop for a decision; everything else is settled automatically or declined with a reason.
- The specification session, not just the reviewer, now has final say on each finding's classification — it can promote a settled finding to a choice or resolve/decline a choice, in both directions, before presenting it.

## [0.7.37] - 2026-09-11

🔧 Changed
- Presence tracking now reports a single "held" status per session instead of separate held/live states, and shows idle time as an informational "last active" age instead of treating idle sessions as stale — a session left open no longer gets silently deprioritized just because it's been quiet.
- Analyses and gates that used to wait only on "live" (recently active) sessions now defer to any held session, however long it's been idle, so background work never runs over material a paused-but-open session still owns.
- Discussion/research review gates and prompts now say "review" instead of "final review" and offer y/n instead of skip, since a review pass may not be the last one.
- Process start-time comparisons are now pinned to a fixed timezone/locale so presence checks stay correct across sessions running in different timezones.

🐛 Fixed
- The epic map and deferral messages now show which session is holding a topic and how long ago it was last active, instead of only a vague "in session" marker.
- A presence heartbeat with no process identity is no longer treated as held, preventing an unverifiable record from blocking other sessions indefinitely.

## [0.7.36] - 2026-09-11

🔧 Changed

- Outstanding research now holds a discussion shut at its door, not just at conclusion — every work type must land the topic's research before its discussion can be entered or reopened.
- The epic menu carries one row per topic instead of a separate research row above the discussion — outstanding research is now the topic's own row until it lands.
- Epic soft-gate messaging and cues updated to name discussion-blocked-by-research alongside the existing spec-blocked cue.
- A discussion session already in progress when its research is reopened underneath it keeps running and meets the hold only at its conclusion, instead of being interrupted mid-session.

## [0.7.35] - 2026-09-11

🐛 Fixed
- Review reports no longer silently pass phase acceptance criteria that were never actually measured — unmeasured criteria are now explicitly disclosed instead of checked off.

🔧 Changed
- The review process's change-set cycle count is now derived with an explicit command, correctly reading zero for a topic with no prior review cycles.

## [0.7.34] - 2026-09-11

✨ Added
- Review now runs a second detection layer after per-task checks — a change-set verification pass that holds the whole delivered diff against each specification section, running project linters/build/tests where conventions allow and reporting a coverage map of what it checked.
- Review's presentation now surfaces a "Not measured" count for acceptance criteria that neither per-task reading nor the change-set pass could settle.
- A blocking issue with a fix confined to one site is now corrected automatically during review and reported as "blocking and corrected," instead of always failing the review.

🔧 Changed
- The review assessor now also judges whether a comment-only fix is really the right remedy, and re-routes it to a code fix when the underlying defect is behavioural.
- Review coverage tracking is now recorded after every batch of task verifiers instead of only at the end, so a crash or rate limit no longer loses already-completed verification work.
- Quick-fix specifications now share the same numbered-section body format used by every other work type, instead of a bespoke four-heading layout.

🐛 Fixed
- Review crash-resume now correctly re-enters when verification finished but the report was lost, instead of mishandling that state.

## [0.7.33] - 2026-09-10

✨ Added
- Analysis and consolidation findings now name the concrete failure they prevent, and comment-only fixes are corrected in place instead of becoming tasks.
- A single "Corrections" task now bundles one-line fixes from a pass instead of spawning a separate task per line.
- A later analysis or consolidation pass no longer reverses a direction an earlier pass already approved unless a measurement, the spec, or a project rule proves it wrong.
- Consolidation tasks that route call sites through a shared helper now measure and convert the complete set, and review re-checks the count.

🔧 Changed
- Cross-task consolidation opportunities are now banked only while a plan phase's own tasks are running, and get cleared out cleanly at the phase boundary instead of carrying forward as residue.
- The end-of-implementation analysis loop's cycle cap now counts across the topic's whole lifetime instead of resetting every session, so restarting a session no longer dodges the convergence check.
- Test files are now flagged in review only for genuine failure risks (broken guards, flaky tests, isolation holes) — not for naming, symmetry, or reuse preferences.

## [0.7.32] - 2026-09-07

🐛 Fixed
- The "triage waiting" cue on a topic reopened by a rerouted concern now shows correctly, instead of only cueing topics that hadn't started yet.
- Resuming an implementation task that was left mid-fix-round now returns you straight to the pending fix gate with the recorded findings, instead of re-dispatching the executor from scratch.

## [0.7.31] - 2026-09-06

✨ Added

- Discussions now wait on the topic's research — a discussion can't conclude while research on it is still in flight or parked, and the epic menu surfaces that research as the way in first.

🔧 Changed

- The blocked-conclusion gate (`experiment-wait-gate`) is now a unified `wait-gate` covering both experiment evidence and outstanding research, with clearer messaging on what's owed and how to release it.
- Reconciliation advisories for reopened research now distinguish landed, still-outstanding, and closed-without-landing research, so downstream work only re-reads what actually moved.
- Decision proposals and raises now require a side that visibly costs the user before qualifying as a real decision — forks where every option serves the user fine are settled by convention instead of raised as a choice.
- The "Stakes" line in decision raises must be backed by evidence from the tree, not a hypothetical cost.
- Raises now open on the user's situation before mentioning the report or agent that found it, and tuning numbers (weights, thresholds, windows) stay out of the composed question.
- Research conversations now voice a lean on open questions instead of staying neutral, while still leaving the decision to discussion.

## [0.7.30] - 2026-09-05

✨ Added
- The first `/workflow-start` in a project now judges whether the codebase predates the workflows by reading its own commit history and tree, instead of asking — a project that grew up on the workflows is recorded `native` and never prompted again.
- Review, research, and discussion findings now open every raise at product altitude — what the product does and what its user meets — with code and mechanism kept as supporting evidence underneath.

🔧 Changed
- The baseline offer's boot check and menus now recognize the new `native` status alongside `none`/`in-progress`/`completed`/`skipped`.
- The migration confirm gate and tmux session-label opt-in in `/workflow-start` now render through the engine instead of hardcoded prose.

## [0.7.29] - 2026-09-02

✨ Added
- The epic menu's `d`/`r` free-text doors now refuse a topic name already on the map, telling you where it currently stands instead of letting you accidentally start a duplicate.

🔧 Changed
- The specification soft-gate warning no longer nags about in-progress research when moving toward discussion — only in-progress discussions are flagged ahead of specification.
- Starting research or discussion on an epic topic now goes through the discovery map's own routing, so the phase you land in always matches what the map says is next.

## [0.7.28] - 2026-09-02

✨ Added
- Bounded auto for implementation task and fix gates — `b/bounded` approves everything for the rest of the current plan phase, then asks again, instead of committing to auto for the whole session.

🔧 Changed
- Fix-gate menu no longer offers a redundant auto option once it's already in an auto mode and stopped only because the retry threshold was hit.

## [0.7.27] - 2026-09-01

🔧 Changed
- An abandoned or concluded experiment's awaiting note now records a dated entry when the wait settles, instead of leaving stale present-tense text behind.

## [0.7.26] - 2026-09-01

🐛 Fixed
- Presence reads (`topic queue`, `agent scan`) on another session's topic no longer manufacture a false hold — they now only refresh a heartbeat this session already owns.

## [0.7.25] - 2026-09-01

🔧 Changed
- A surviving product-fork decision is now raised as a conversational, product-terms explanation (before/after, worked examples, two end states) instead of a technical wall of text, with a `t/technical` option to see the underlying record.
- Decision sides are now written and stored as product end states ("what the product is if this side wins") rather than task lists.
- Task and decision proposals now show blank lines between Problem/Solution/Outcome for easier reading.

🐛 Fixed
- Model-authored menu text (like a long decision question) can no longer misalign a menu's option arrows.
- Decisions dependent on an earlier approval in the same review walk are now re-checked against fresh context before being presented, avoiding stops over already-settled forks.

## [0.7.24] - 2026-09-01

🔧 Changed

- Experiment design docs now measure setup facts broadly (instrument behaviour, sample size, environment) rather than just instrument/sample, while explicitly excluding outcomes the run itself is meant to measure.
- Experiment hand-off notes in session documents are now dated entries rather than untimed notes.

## [0.7.23] - 2026-09-01

🔧 Changed
- Triage folds absorbed into a discussion topic (`topic absorb --subtopic`) no longer count as review-arming movement — a sitting that only drains the queue won't trigger an early review, leaving that duty to the closing pass.

## [0.7.22] - 2026-09-01

✨ Added
- New Experiment phase — research and discussion conversations can spawn a controlled, pre-registered measurement (a laboratory) when a decision hinges on a number talking alone can't settle.
- Experiment series and register per topic — every experiment a topic's conversations ever spawned, tracked from conceived through designed, approved, running, to concluded or abandoned.
- Sub-experiments (splits) — a running experiment that discovers its question decomposes can spin off nested sub-experiments whose verdicts roll up into the parent's.
- Epic dashboard now surfaces topics with queued experiments as a dedicated, top-ranked menu row.
- Feature absorption into an epic now carries the feature's experiment series (records, verdicts, and any open evidence wait) along with the discussion and research.
- New `docs/experiments.md` chapter explaining the laboratory, the offer, and who decides.

🔧 Changed
- A research or discussion conversation that spawns an experiment is locked from concluding until the experiment's evidence lands (or is abandoned).
- Cancelling a topic with open experiments now offers a softer cascade: releasing the waiting conversation(s) and abandoning the open records instead of silently orphaning them.
- Absorbing a feature into an epic now shows a fuller pre-confirm summary and post-absorption continuation menu, including experiment counts when a series moves.
- Discussion's closing gates (review offers, findings-owed, wrap-up) are now rendered by the engine instead of hardcoded in skill prose.

## [0.7.21] - 2026-09-01

🔧 Changed
- Spec source-repair now revises a Decision block's dated timeline entry against the failed measurement instead of overwriting its recorded value in place.

## [0.7.20] - 2026-08-31

🔧 Changed
- Consolidation and review-synthesis proposals now argue their stakes before staging a decision — each fork states both sides' consequences, why nothing else settles the tie, and leads with a recommended side.
- Decisions are now reserved for irreducible product-level forks; anything a derivation or measurement can settle is resolved automatically instead of being put to a vote.
- Specification review now derives an answer from precedent, measurement, or sibling documents before asking a question, and states what it searched when it still has to ask.
- Spec-source conflicts get a wider range of automatic repairs — derivable gaps and record-supported corrections land silently, with only genuinely open product-intent calls stopping for input.

## [0.7.19] - 2026-08-30

🔧 Changed
- Sibling-knowledge checks in research and discussion reviews now recognize deferred/triaged questions as settled, so leans a sibling topic already deferred no longer get flagged as owed corrections.

## [0.7.18] - 2026-08-30

✨ Added
- Linter setup now handles projects with no candidate linters — proceeds without linting during TDD instead of stalling.

## [0.7.17] - 2026-08-30

🔧 Changed
- Confirming a previously-approved set of project skills or linters now shows a compact count-and-name list instead of the full detail table, since it's already been approved once.
- Re-confirming project skills or linters at topic level no longer re-asks or clears the stored set — it's reused directly.

## [0.7.16] - 2026-08-29

✨ Added
- New `workflow-implementation-task-author` agent expands approved consolidation, analysis, and review proposals into full task bodies only after you've approved them at the walk.
- Consolidation, analysis, and review synthesis findings can now propose an open decision — presented as a numbered menu of sides instead of a bare approve/decline.
- Findings that indict the specification itself are now reported and routed — settled corrections land silently, code-wrong or open calls come back as proposals for you to approve.

🔧 Changed
- Consolidation, analysis, and review synthesis now stage lightweight proposals (problem + direction) for the approval walk instead of full task bodies — you decide on the shortlist before the detail is written.
- A completed implementation phase now clears its in-flight task pointer automatically instead of leaving it stale.
- Renamed "phase" to "cycle" in analysis commit messages and task counts to match what's actually being tracked.

## [0.7.15] - 2026-08-29

🔧 Changed
- Implementation and review now take turns on a checkout — starting one while the other holds a topic stops with who's holding it and how long ago, with an override if you're sure it's done.
- Task commits during implementation and review's zero-risk fixes now name their files explicitly and report back anything left uncommitted, so nothing another session had in flight gets swept in.
- Cross-phase task deferrals must now be named in the phase overview and carried into the receiving phase's acceptance criteria, so planning and review no longer miss work deferred across phases.
- Research review no longer flags an option landscape with no decision yet as a gap — that's discussion's job, not research's.

## [0.7.14] - 2026-08-27

✨ Added
- Concurrent document sessions — run any number of sessions across discovery, research, discussion, investigation, scoping, specification, and planning at once; commits stage only each topic's own files, so nothing gets swept into someone else's record.
- Code sessions (implementation, review) are now gated to one at a time per checkout — a second session meets a red stop naming who holds the slot, with an override and a `presence clear` release for a wedged session.
- `engine commit --paths` — a validated, confined way to commit code changes, reporting any files left uncommitted (`left_dirty`) so nothing is silently dropped.

🔧 Changed
- Engine-made commits (discovery, specification, planning, investigation, scoping, and implementation/review artifacts) are now scoped to exactly the paths each action wrote, instead of sweeping the whole work unit.
- Session presence heartbeats are now stamped automatically by the engine as a side effect of a session's own actions, rather than relying on prose-issued beats.
- Analysis passes (grouping, gap analysis, build-order sequencing) now defer while a live research or discussion session holds the material they'd read, instead of overwriting it.
- Epic menu rows held by another session now show who holds them and distinguish a code-phase hold from a same-topic hold.

🐛 Fixed
- Discovery sessions no longer risk committing over a concurrent research or discussion session's half-written work.
- The research-analysis "fan-out" gate — an unclear, easily-misread offer that could silently drop a topic from an epic's completion tracking — is removed; unrouted research threads now route to their owning topic (existing or newly created) via the same triage mechanism discussion already uses.
- Rejecting a raised review finding no longer forces a choice between silence and permanent record — "not now" drops it for possible re-surfacing, "dismiss" records it as a standing decision that suppresses future re-raising.

## [0.7.13] - 2026-08-26

✨ Added
- Research topics can now close as a dead end when a thread doesn't pan out — the topic stays on the map as record instead of waiting on an unneeded discussion.
- Review agents can flag concerns that belong to no existing topic — the routing creates a new topic instead of dropping the finding.
- Discussion, research, and deep-dive findings can be dismissed for good with a one-line reason — dismissed findings stop resurfacing in future reviews.
- Discovery map items can be closed and reopened as dead ends via plain-language commands ("close X as a dead end" / "reopen X").
- Options in confirmation menus now state their consequences plainly instead of leaving them implied.

🔧 Changed
- The separate research-analysis pass is retired — completed research now feeds its topics directly, and gap analysis is the sole boot-time analysis.
- "Marked handled" topics are now called "closed as dead end" throughout — clearer wording for the same non-destructive map marker.
- Off-topic concerns in epic research and discussion sessions now share one reroute flow instead of two separate implementations, and threads that grow into their own topic route through the same triage queue rather than a dedicated file-splitting flow.
- Deep-dive findings promoted into their own topic now land in that topic's triage queue instead of creating a research file directly, so the target topic's own session works them in context.
- Rejecting a raised finding no longer writes an "Open Threads" note into the document — a soft no just drops it, and only an explicit dismissal is remembered.
- Analysis candidate approval, deep-dive offers, in-flight-agent waits, and several discovery-map confirmation prompts now render through the shared engine rather than ad hoc prose, keeping their wording and layout consistent.
- The "defer" option on analysis candidate review is removed — candidates are reviewed to completion each time they're presented.

## [0.7.12] - 2026-08-25

✨ Added
- Epics now carry a build order — a suggested sequence for specifying, planning, and implementing topics, assigned automatically when discussions are grouped and re-derived as work progresses.
- The epic menu gets a re-sequence option (`o/order`) to manually redo the build order at any time.
- A blocked implementation plan now has a dedicated unblock menu — pick the plan and dependency to mark as satisfied externally.

🔧 Changed
- The epic dashboard, specification menu, and epic menu entries now sort by build order within each phase, so the queue reads work-first, then build-first.
- Soft gates when planning or implementing out of turn now name the specific topics that are ahead and still unplanned or unbuilt, instead of a generic in-progress count.
- A dependency-blocked implementation plan no longer shows as a selectable-but-refusing menu row — it's removed from the menu, with a tree cue and key-line explanation in its place.
- Cancelling or reactivating a specification topic now correctly stashes and restores its own build-order position, separate from the discovery map's order.

🐛 Fixed
- Cancelling a specification topic no longer strips the discovery map's execution order from the same-named topic.

## [0.7.11] - 2026-08-24

✨ Added

- Wrong-side triage concerns can now be moved to the topic's other phase-side (research↔discussion) instead of being worked where they landed.

🔧 Changed

- A correction lands wherever the source material was already recorded, not automatically on the discussion side.

## [0.7.10] - 2026-08-24

🔧 Changed
- Specification review findings now inline the substance of a referenced section instead of citing its number — findings read clearly without needing to open the spec.

## [0.7.9] - 2026-08-24

🔧 Changed
- Walk raise push-back invitations now point at the reason already given in the opener instead of introducing a new pivot point.

## [0.7.8] - 2026-08-24

🔧 Changed
- Session labels now survive a tmux server restart — the original terminal name resolves correctly instead of compounding into repeated suffixes.
- Boot now runs a stranded-label repair pass, restoring a terminal's true original name when its session label was left behind by a session that never cleaned up.
- Research and deep-dive findings that converge on a design call now record the options as material for discussion instead of asking the user to settle it during research.
- Background-agent raises now always close by stating what response (if any) is expected — a question, an invitation to push back, or an explicit "nothing to decide" — rather than trailing off after stating a position.

## [0.7.7] - 2026-08-24

🔧 Changed
- The task-approval gate's skip option is now "decline" — declining a task marks it as work that won't be built, wording that matches what the keystroke actually does.

🐛 Fixed
- Cancelling or reactivating a specification topic no longer strips a same-named discussion or research topic's position on the discovery map.

## [0.7.6] - 2026-08-24

🔧 Changed
- Review findings across planning and specification now name a "move" — settled findings apply automatically with a stated rationale, genuine choices always stop for your pick, and any finding can be discussed, adjusted, or declined instead of silently skipped.
- Declining a finding now records a reason through conversation instead of a bare one-key skip.
- Whole proposed content is now hidden behind a "view" option instead of dumped inline, while short diffs render directly in the finding.
- Auto-approval mode now announces explicitly when it's overridden for a call that still requires your input.
- Gap-analysis findings gain a dedicated "Contradiction" category for passages that support two incompatible readings.
- Interrupted review cycles now recover orphaned tracking files left behind by a crash, not just ones already recorded in the manifest.
- Source-incoherence resolutions now sweep every restatement of a corrected claim across a document, not just the first occurrence.

## [0.7.5] - 2026-08-22

🔧 Changed
- Fix direction validation now always runs after agreement instead of being an optional offer — the pressure-test is automatic, not opt-in.
- Validation verdicts (root cause and fix) now show what was checked, a summary, and the analysis path on every result, not just when issues are found.
- Root cause validation dropped the `fix` variant on `validation-gate`, since fix validation is no longer separately offered.
- Prose instructions across many skills switched from "code block" to "markdown" rendering, so multi-line guidance renders without stray leading indentation.

## [0.7.4] - 2026-08-22

✨ Added
- Investigation's hypothesis board, fix-direction comparison, validation reports, and implementation's project-skills/linter setup are now rendered by the engine at any pane width, instead of hand-wrapped in fixed-width fences.
- Background agent returns are announced with an explicit engine-rendered gate instead of hand-authored menu text.

🔧 Changed
- Investigation hypotheses now carry permanent ids (H1, H2, …) so a resolved check-in can name exactly which claims it settled.
- Conversational opener questions across work types now render as reflowable markdown instead of fixed-width fences.
- Discussion and review-findings write-ups land as one edit and one commit per call, never batched together.

## [0.7.3] - 2026-08-20

✨ Added

- Discussion background reviews now pace themselves to how much the Discussion Map has actually moved instead of firing on a fixed conversation rhythm — quiet topics stop getting reviewed on churn alone, and you can still request a review directly at any time.

🔧 Changed

- The final review before a discussion concludes is now explicitly marked as the mandatory closing pass, bypassing the new movement gate so it always runs.

## [0.7.2] - 2026-08-20

✨ Added
- Specification review adds a third pass that measures the spec's factual claims against the actual codebase before checking source fidelity or standalone quality.
- Discussion and research documents now measure fact-shaped claims against the codebase at the moment they're written, not just at document review — catching false premises before decisions form on top of them.
- Specification review can now flag content that traces to no source at all, routing it back to the owning discussion instead of letting it sit unvalidated in the spec.
- Specification documents now carry stable numbered sections (`§3.2`) so references and edits target a fixed address instead of a shifting position.
- The review escalation diagnostic now tracks document word growth across spec-review cycles and warns when growth pairs with churning findings — a sign later cycles are reviewing earlier cycles' writing instead of the sources.

🔧 Changed
- Specification's source-incoherence resolution flow now also fires when a review finding indicts a source, not just during construction — routing the fix to the owning document either way.
- Several previously hand-written specification and research menus (review continuation, completion sign-off, convergence diagnostics, carry-note landing) now render through the shared engine surface instead of hardcoded prose, keeping wording consistent.
- Subagent dispatches must now carry exactly the inputs their prompt prescribes — no prior-cycle summaries, exclusion lists, or steering — so agents can't be biased toward re-confirming a session's own earlier mistakes.
- A specification can no longer carry open "Decision required" or "TBD" markers — these now route back to the source record instead of parking unmade decisions in the document.

🐛 Fixed
- The "held document" gate's wording no longer implies moving to another topic abandons the current one — it now says the resolution is queued and work continues here.
- A gap finding now still stops for user input even when auto-approve mode is active, since a gap is a question rather than a correction that can be auto-applied.

## [0.7.1] - 2026-08-18

🐛 Fixed
- Discovery and roadmap session logs now get their real session number written into the file header instead of a literal `{NNN}` placeholder.
- Ad hoc task writes to planning files no longer get skipped when the project's existing artifacts made it look unnecessary — the record is now written on every run.
- New task tables no longer carry a stray leftover `status: draft` line.

🔧 Changed
- Background-agent findings that need a decision now open as a short stated position with one reason, rather than a scripted three-beat case, and the conversation carries the depth from there.
- Roadmap harvest now splits a narrated multi-step launch into its separate pullable capabilities instead of bundling them into one roadmap item.

## [0.7.0] - 2026-08-18

✨ Added

- The product roadmap — a project-level layer above work units for holding product conversations, staging capabilities into user-named horizons, and pulling slices into delivery as fenced epics or features.
- Discovery now recognises product-altitude conversations ("lay out the next few months") and routes them to the roadmap instead of forcing a work unit into existence.
- A park valve lets any epic discovery session or discussion defer a surfaced capability straight to the roadmap with a stated horizon (`"that's a v2 thing"`), instead of only the inbox.
- A recognition pass at the shaping gate offers to pull a matching waiting roadmap item, or read in a matching inbox capture, instead of letting a fresh work unit twin an existing record.
- The `workflow-start` menu and empty-state screen gain a roadmap section and an `r/roadmap` row, including a dedicated "harvested but nothing pulled yet" state.
- The knowledge base now indexes product-roadmap session logs and imports, gradable and queryable like discovery session logs.

🔧 Changed

- Every remaining static menu across discovery and discussion is now engine-rendered rather than hand-authored in prose, closing out the "static menus stay in prose" carve-out.
- Cancelling a work unit or topic that holds a pulled roadmap item now reverts that item back to waiting instead of leaving a dangling join; absorbing a feature into an epic re-aims its joins instead of orphaning them.
- Report writing now leads with the condition before the fact ("If X, then Y") for easier scanning, and prose voice guidance now explicitly bans minimizing ("just", "simply") and marketing inflation ("powerful", "seamless").

## [0.6.70] - 2026-08-17

✨ Added
- Task-loop reviews and results now offer an `s/show` option that draws the mechanism as ASCII diagrams, alongside the existing technical retelling.
- Diagram views can escalate to an interactive browser page on request, when a publishing tool is available in the session.

🔧 Changed
- Task briefs, findings summaries, and result summaries in the implementation task loop now render as labeled sections (Before/Now/Decisions/Fixed on the way/Watch/Tests) instead of flowing narrative, for faster scanning.

## [0.6.69] - 2026-08-17

✨ Added
- Implementation phases now close through a consolidation sweep — an agent reads what a phase's tasks built side by side and proposes fixes for duplication, near-miss helpers, dead code, and drift the plan couldn't have foreseen, gated for your approval like any other task.
- Executors and reviewers can now bank cross-task consolidation opportunities they spot mid-task instead of silently dropping or overstepping scope — these feed the new phase-boundary sweep and the end-of-implementation analysis.
- A disputed review finding can now be challenged rather than only fixed or skipped — a fresh reviewer adjudicates the challenge against the code and your argument, and the verdict updates accordingly.

🔧 Changed
- The end-of-implementation analysis loop now also verdicts any leftover banked consolidation opportunities, even when the review agents themselves come back clean.
- Approved task results now show "after N needs-changes rounds" instead of the more ambiguous "N fix rounds".
- Creating a new open task under a completed tick parent now automatically reopens that parent (and its completed ancestors) instead of leaving the hierarchy inconsistent.

🗑️ Removed
- The fix-gate "skip" option is gone — a needs-changes review is now resolved only by fixing or by challenging the finding, never by silently overriding it.

## [0.6.68] - 2026-08-15

🔧 Changed
- Review "Corrected in this session" reports now derive from the apply commit and diff instead of trusting a status claim, so the record matches what was actually applied.
- A do-now apply with nothing successfully applied now reports zero applied with reasons instead of writing a commit.

## [0.6.67] - 2026-08-14

✨ Added
- Review findings now go through a verification pipeline before anything happens to them — every finding is checked against the code, the code standard, architectural guards, and other findings before it's acted on.
- Contained, low-risk fixes are applied and verified automatically during review, so only genuinely blocking work reaches you.
- Out-of-scope findings surfaced during review can now be filed straight to your inbox as ideas, bugs, or quick-fixes.
- Engine-rendered menus now wrap long option labels at the terminal width instead of overflowing.

🔧 Changed
- Review verdicts are now a straightforward pass/fail instead of Approve/Request Changes/Comments Only — a fail means something must be planned before the work counts as delivered.
- The review report and its closing menu were restructured around what was corrected, what needs planning, and what's out of scope, replacing the old do-now/quick-fix/idea/bug recommendation categories.
- Task verifiers now report only genuine problems — with their failure, scope, and blast radius — instead of categorizing every non-blocking note.
- Findings whose entire fix is a comment or doc-text change no longer block a review.

🐛 Fixed
- Verifiers now re-check line numbers, symbol names, and counts before citing them, preventing findings that point at the wrong code or break the build if applied literally.

## [0.6.66] - 2026-08-12

🔧 Changed
- Task-loop briefs and results now share one header definition, so the ▪ task marker and its (current of total) ordinal render identically in both moments — text mismatches between the pre-dispatch announcement and the outcome can no longer drift.
- Task-loop payloads now carry the task's title and ordinal directly instead of relying on manifest state, keeping the display in sync with the plan format's own listing.

## [0.6.65] - 2026-08-12

✨ Added

- Off-topic concerns in single-topic work (research) get a proper log/pivot/ignore menu, matching the epic reroute experience.
- The review Q&A gate is now engine-rendered, so its options adapt cleanly to whichever report contents are actually present.

🔧 Changed

- Menu arrow columns now align against the rendered width of keys and labels rather than their authored markup, fixing misaligned columns in mixed command/prompt menus.

## [0.6.64] - 2026-08-12

✨ Added

- Baseline assessment — on a codebase that predates the workflows, `/workflow-start` now offers a one-time brownfield assessment: researcher agents survey the code area by area, then an interview captures the intent and history only you can supply, landing as docs the knowledge base surfaces in every later phase.
- The baseline stays resumable, pausable, and expandable — pick up an interrupted interview from the start menu, or add/deepen areas on a finished baseline from the manage menu.
- The knowledge base and its consuming phases now surface baseline context as low-confidence `[baseline | …]` reference material, never a settled decision.

🔧 Changed

- Discovery reads a completed baseline's overview in full as silent ambient context when opening new work or resuming an epic session.

## [0.6.63] - 2026-08-12

✨ Added
- Opt-in tmux session labels — your terminal session renames to show your working position (`project · epic · phase · topic`) as you move through phases, restoring the original name when the session ends.
- `workflow-start` asks once, the first time you're in tmux, whether to turn session labels on — the choice applies across all your projects and a project can opt out on its own.

🔧 Changed
- The shared system config file (`~/.config/workflows/config.json`) now safely holds settings from multiple subsystems — writing knowledge or session-label settings no longer risks clobbering the other's.

## [0.6.62] - 2026-08-12

🐛 Fixed
- Task commit subject format clarified with a concrete example — prevents malformed commit tokens that break review's task-detection.

## [0.6.61] - 2026-08-12

✨ Added
- Discussion sessions can now settle their own derivable calls in-flight — the record or first principles decide, queued and landed via a scannable batch screen instead of stopping the conversation with a question.
- Review agents (discussion, and the shared background-agent surfacing protocol) gained a `decide` lane — calls the record settles are presented for a scan and veto, separate from the walked `ask` lane and the auto-applied `apply` lane.
- A pulled or discussed `decide` finding gets raised as a real question, with its derivation on the table and any dependent survivors pulled along with it.

🔧 Changed
- Batch review screens (apply/decide/route) now paginate at five items per screen instead of dumping an entire lane at once, with a running count of what's left.
- The discussion review agent's `decide` lane was renamed `ask` to distinguish "needs the user's choice" from the new `decide` lane's "record already settles this."
- Discussion guidelines, meeting-assistant, and voice/framework docs now point questions only at genuine forks, deferring to the new ask-or-decide rule for anything the record already determines.

## [0.6.60] - 2026-08-12

✨ Added
- Implementation tasks now open with a pre-dispatch brief — a short summary of what's about to change and a watch list of what to check when it lands, shown before the executor starts.

🔧 Changed
- The blocked-tasks skip option now skips only the first blocked task and re-checks the rest, instead of ending the whole loop.
- Sibling-topic consultation now also triggers when re-deciding previously settled ground, not just when naming something undefined locally, and the check is now recorded either way (including a "no overlap found" outcome).
- Citing a term from another topic's decision no longer counts as defining it locally — a new decision on that term still requires the sibling check.

## [0.6.59] - 2026-08-11

✨ Added
- Specification construction now resolves conflicts between source discussions in the flow of writing the spec — timeline supersessions and derivable repairs are settled silently, small ambiguities get a quick conflict-menu question, and genuine gaps route back to the owning discussion with the spec paused until it's re-concluded.
- Cancelling a discussion or investigation that a live specification is built from now warns you which spec(s) collapse and lets you cancel them together in one step (`--cascade`), instead of silently orphaning the spec.
- Investigations can now receive rerouted concerns via the triage queue, same as research and discussion, and the conclusion gate blocks until the queue is drained.

🔧 Changed
- The epic coherence analysis (background conflict-hunting across completed discussions, with its own review gate) has been removed — its value is now folded into specification construction instead of running as a separate reopening cycle.
- Specification entry now hard-blocks while any discussion is still open or a spec's own source discussion has gone back in-progress, rather than just warning — groupings and specs can no longer be built from an unsettled record.
- `topic complete` now refuses to complete a specification while any source is still pending extraction or stale from a reopened discussion, enforced by the engine rather than left to prose discipline.
- Epic menu and display surfaces now show blocked specification items explicitly, naming which reopened discussion(s) are holding them up.

## [0.6.58] - 2026-08-10

✨ Added
- Ad hoc plan changes during implementation — when unplanned work surfaces mid-build (a bug hit while testing, a gap, a change of mind), it can now be handed off to be scoped, drafted as tasks, and approved through the normal task gate, or captured to the inbox if out of scope, rather than freelanced.

🔧 Changed
- The plan task writer now places new tasks per-task into an existing open phase or a fresh one (not just one shared phase per batch), so ad hoc and review/analysis tasks land where they actually belong, with priority and dependencies set via each format's own graph adapter.

## [0.6.57] - 2026-08-10

🔧 Changed
- Corrigenda now live in a `## Corrigenda` section at the bottom of a specification instead of a blockquote under the title — keeps the intro chunk clean for search and lets each correction stand as its own indexed chunk.
- Only specifications get corrected after a work unit completes — research, discussion, and investigation are left as-written and simply age out of the knowledge base instead of being edited.
- A large correction to a completed spec can now be reviewed before applying — the confirmation prompt gains a `v/view` option to see the full list of changes first.
- A mechanical rename or path change spanning many lines now records as one corrigendum entry (old → new) instead of one entry per edited line.

🐛 Fixed
- Existing specifications with corrigenda under the title are automatically migrated to the new bottom-section format on upgrade.

## [0.6.56] - 2026-08-10

✨ Added
- Task loop results now render as a single header — verdict, fix rounds, phase, and position — shown at every approved, needs-changes, blocked, and failed moment.
- Tick-format plans show the tick id alongside the internal task id in task result displays.

🔧 Changed
- The old fix-threshold callout is folded into the new result header instead of appearing as a separate line.
- Task and fix approval prompts drop the redundant task id since the result header above them already names the task.

## [0.6.55] - 2026-08-10

🔧 Changed

- Spec review status is now held in session context rather than written to the manifest — phase statuses stay ephemeral until the branch below decides what to do with them.

## [0.6.54] - 2026-08-09

🔧 Changed
- Discussion sessions no longer add a map entry for a concern the user rules out of scope on the spot — it's just acknowledged and the conversation moves on.
- The discussion and research review triggers now skip dispatching a fresh review once the user has signalled they're wrapping up, leaving that final review to the closing gate.
- Task-executor continuation now tracks the agent by id and resumes it directly, only falling back to a fresh dispatch when the send actually fails.
- Gate menus are now explicitly re-emitted from their live surface in the turn they're shown, closing a gap where a remembered menu could drift from the real options.

## [0.6.53] - 2026-08-09

✨ Added
- New design log tracks a programme to speed up implementation without weakening review gates, starting from a transcript analysis of a 9-day Portal feature build.

🔧 Changed
- The implementation task executor now runs at medium reasoning effort instead of inheriting the full session effort — faster task execution since spec and plan already carry the design decisions.
- Discussion review gates now recognize when background findings are already owed and route straight to walking them instead of asking to run "another" review.
- Perspective-agent triggers now look at whether the user actually disputes and remains unsettled on a challenge, rather than treating any disagreement or known competing-paradigm topic as a trigger on its own.

## [0.6.52] - 2026-08-09

🔧 Changed
- Discussion, research, and specification review agents no longer suggest artifacts state their own pipeline position (readiness declarations, decided/subtopic counts, review-cycle tallies) — that state stays in the manifest, keeping documents focused on substance.
- Discussion and research document review now sweeps for pipeline-position statements already in a document and strips them, preserving any genuine substance underneath.
- Discussion templates and shared prose-writing rules now explicitly forbid recording readiness declarations, decided counts, or review-cycle tallies in work artifacts.
- Specification review cycle commits now use an explicit `engine commit` call with a descriptive message instead of an unspecified commit step.

## [0.6.51] - 2026-08-09

✨ Added
- Review-findings overviews, task-cycle overviews, and the triage agenda now render as trackable worklists — walked findings/tasks show strikethrough and a remaining count, so resuming a review or triage shows what's already settled.

🔧 Changed
- Interrupted spec/plan review and specification review-findings passes now resume without re-presenting or re-applying already-settled findings.
- Route entries in surfacing batches and carried-over discussion notes now carry their own title instead of just a target and detail.

## [0.6.50] - 2026-08-07

🔧 Changed
- Topic granularity now treats how a source framed material (a user's "split them", a document's section breaks) as input to the independence test, not a verdict — genuine overrides route through the confirmation gate instead of being taken at face value.

## [0.6.49] - 2026-08-07

✨ Added
- Discussion sessions now surface an inline note when completed research is found and read in for context.
- Deferred discovery-map analyses (research, gap, coherence) show a note distinguishing reused deferred candidates from a fresh re-read.
- Discussion documents record a References list (brief, research, seed) so a resumed session can trace what seeded it.

🔧 Changed
- Durable phase inputs (seed, discovery brief, carrier description, completed research) are now read by each processing skill at its own initialisation instead of being gathered and relayed through the entry skill's handoff.
- Epic backfill recovery no longer forces a session restart when nothing was actually written — it only advises `/clear` when recovery work landed, and continues straight to the dashboard otherwise.
- Discovery's document review step now shows its progress marker only when there's an active session log to reconcile.

🐛 Fixed
- Analysis approval gates (discovery, coherence) now confirm "nothing new to review" instead of silently returning when there are no candidates.

## [0.6.48] - 2026-08-07

✨ Added — none

🔧 Changed
- `/review-work` is now documented as the standing review pass for checking convention adherence and regressions, dispatching one review agent per dimension and landing fixes as new PR layers or commits.
- Task fix rounds and gate comments now continue the same executor agent instead of dispatching a fresh one, preserving its context of the task and code already written.
- Every review dispatches a fresh reviewer agent — even re-reviews after a fix — so verification stays independent of prior findings.
- The reviewer now also receives the executor's structured report, treating its claims as unverified until checked against the code.

## [0.6.47] - 2026-08-07

🐛 Fixed

- A killed final review no longer masks later discussion or research changes — movement checks now anchor on the last review that actually completed, not a review closed without ever running.

## [0.6.46] - 2026-08-06

🔧 Changed
- Discussion review-gate wording now consistently calls the optional pass "another final review" instead of a "fresh" one, matching the fact that a full review has already run.

## [0.6.45] - 2026-08-06

✨ Added
- Task-loop, transaction, and menu gates now fetch their own render surface at the moment they display, instead of carrying a section forward from an earlier response.
- Discussion and research topic conclusion now blocks on a non-empty triage queue, pointing you to absorb rerouted concerns before closing out.
- Review dispatch refuses when rerouted concerns are still queued, so a review never analyzes a document about to change.

🔧 Changed
- Rerouted triage entries with multiple independent asks are now split one-per-file and walked one at a time instead of landing as a single bundled entry.
- `workunit complete`/`cancel`/`reactivate`/`pivot` and `topic complete`/`cancel`/`reactivate` now answer with plain JSON — their confirmation banners and warnings are fetched separately via `engine render`.
- Navigation gateways (bugfix, feature, epic, cross-cutting, quick-fix) always re-run their index/state dump before emitting a selection or menu, rather than reusing a previously fetched snapshot.
- Prescribed gates and menus must be rendered as their verbatim block, never routed through an interactive picker tool.

## [0.6.44] - 2026-08-06

✨ Added
- The workflow-start banner now stamps the shipped version directly into the ASCII art, right-aligned beneath the WS of WORKFLOWS.
- A new triage-announce surface gives a fresh session a one-line, count-only heads-up about queued concerns instead of a full agenda.

🔧 Changed
- Discovery's confirmation prompts and README's example screens render as plain code blocks instead of bolded/backtick-styled markdown, matching what actually appears on screen.
- A rerouted concern raised mid-discussion is now delivered through the assistant's own breakdown rather than quoted verbatim from the queue file.
- Queued triage concerns are now announced only once a session finds its footing on its own material, rather than offered immediately at the start of every sitting.

## [0.6.43] - 2026-08-06

✨ Added
- Task reviewers now flag stale or incorrect code comments as standalone corrections, applied automatically without triggering a fix round.
- The comment discipline for implementation work is now documented — what earns a comment, what never belongs in one, and when to fix a stale one.
- Task authors are now barred from dictating comment text in task steps — comments stay the executor's call, keeping rationale in the task record instead.

🔧 Changed
- The rerouted-concerns triage queue now renders as a numbered list with per-item origin details instead of a flat callout.

## [0.6.42] - 2026-08-05

🔧 Changed
- Epic, spec, and inbox pick-menus (Completed Topics, Cancellable Topics, Cancelled Topics, Completed Specifications, Working Set) now render a distinct title heading above their list, separate from the display body.
- Empty-state messages ("No completed topics.", "No cancellable topics.", "No cancelled topics.") now show instead of a blank list when there's nothing to pick from.
- Discovery map, working set, and topic-count headers now use correct singular/plural wording for a count of one.
- List displays across the epic dashboard, working set, manage view, and completed/cancelled snapshots were restyled with consistent tree-style branch glyphs and column alignment.
- Seed and import callouts on work-unit and epic status screens are now grouped under a single "MATERIAL" header instead of appearing as loose bullets.

## [0.6.41] - 2026-08-05

🔧 Changed
- Recut the workflow-start banner as two-tone block art, rendered via a `properties` code fence instead of `yaml`.
- Task-verifier aggregation now requires each report file to actually be read before its findings are cited, rather than allowing paraphrase from dispatch summaries.

## [0.6.40] - 2026-08-05

🔧 Changed
- Task and fix-round gates in auto mode now print a visible confirmation line before moving on, so the loop never advances silently.
- Product-lens reports (findings, review summaries, task summaries) render as tighter, glanceable summaries instead of exhaustive point-by-point retellings — full detail stays one click away via the technical/raw views.

## [0.6.39] - 2026-08-05

🔧 Changed
- Surfacing turns now end on any open ask rather than one lane per turn — an approved batch confirms in a single line and rolls straight into the next lane instead of stopping.
- A drained finding row now closes out loud with a one-line summary and hands the conversation back, instead of ending silently.
- Batch and delivery confirmations are now a single summary line instead of a per-finding or per-delivery recap.

## [0.6.38] - 2026-08-05

✨ Added
- Chrome (phase titles, step/sub-step markers, menus) now renders as coloured markdown instead of hand-drawn boxes and dividers — the display adapts to your actual terminal width instead of wrapping at a fixed 65 columns.
- Yes/no menu prompts now carry a visible `◆` decision glyph and ask their question directly, rather than burying the ask in a statement.
- Tree rows now show their status on a right-aligned `[term]` column or a `↳` state line beneath the row, instead of inline brackets that stretched with long names.
- Blocked states (missing spec, missing plan, unmet prerequisites) now render as a red flagged message with separate guidance underneath, so "you can't proceed" reads clearly at a glance.

🔧 Changed
- The `workflow-start` overview is now a flat inventory of names — per-item status (phase, progress) moved into the menu options themselves rather than cluttering the list.
- Inbox pickup items are now grouped by type (ideas, bugs, quick fixes) with per-group numbering instead of one flat list.
- The working-set view now shows a rendered summary tree for each held item instead of a plain listing.
- Menu option keys and their word form are now merged into a single `key/word` span (e.g. `y/yes`) instead of two separate backtick-wrapped pieces.
- Signpost guidance blockquotes are now written as a single reflowing line instead of manually wrapped at ~70 characters.
- The `workflow-start` boot sequence now emits its banner before any other output or tool call, closing a gap where narration or tool calls could jump ahead of it.

🐛 Fixed
- The epic dashboard's discovery legend no longer misfires on topic names that happen to contain a colouring keyword (e.g. "private").
- Mixed menus (command options plus a free-text option) now align their arrows into one column instead of drifting apart.

## [0.6.37] - 2026-08-04

✨ Added
- Discussion and specification documents now carry a visible revision history — re-decided points and corrected sources are amended in place with a dated note rather than silently rewritten.
- New per-topic session presence heartbeat — the epic view marks topics open in another session, skips them as recommendations, and confirms before letting you open a second session on the same topic.
- Epic specifications can now cite a sibling discussion's decision as a consult reference during grouping, without absorbing its content wholesale.
- Reopening a discussion, spec, or implementation now flags the downstream phase that was built on it as "input moved," with routing and menus steering you back to reconcile before moving on.
- A background coherence check re-reads an epic's decided discussions for contradictions and stale references, surfacing findings one at a time for reroute into the discussion that needs to change.
- Corrections to a finished document can now be made in place, with the knowledge base re-indexed to serve the corrected text.
- Commits are now scoped per topic, so parallel work on different topics no longer gets swept into the same commit.

🔧 Changed
- Review agents (discussion and research) now grade what counts as a finding by how mature the document is — early sessions get exploratory leads instead of being held to the "final review" bar.
- The off-topic reroute flow in discussions now renders through the engine's menu system instead of hand-written prompts, and offers/candidate lists carry structured payloads.
- The specification's standalone-read review can now flag duplicated content for removal, not just gaps.
- Findings from background reviews are now applied and committed one at a time rather than as a single bulk write.

🐛 Fixed
- The rule for judging whether a rerouted concern lands in research or discussion is now defined once and referenced everywhere, replacing several drifting copies.

## [0.6.36] - 2026-08-04

✨ Added
- Staleness hops — when a discussion, research topic, or other completed phase reopens, the engine flags the next downstream phase for reconciliation, so you're never routed past known-stale input.
- Discovery maps, epic dashboards, and work-unit status now show an `input moved` cue wherever a completed item needs reconciling, with a matching legend entry explaining it.
- Specification sources re-decided after extraction are marked `stale` and surfaced separately from `pending` sources, with a guided reconciliation flow to update the spec against the revision.
- Reconcile advisories now fire on entry to specification, planning, implementation, and review — not just research and discussion — each pointing at exactly what moved upstream (research, investigation, discussion, spec, scoping, planning, or implementation).
- Early-completion gate now names any pending reconcile flags so skipping review is an informed choice.

🔧 Changed
- Triage landings and background-agent findings now report when they've flagged a specification as stale (`sources_staled`), not just when they've flagged a discussion.
- Refining a completed specification now prompts you to reopen the source discussion instead, since a decision change belongs there and will automatically flag the spec to reconcile.
- Pipeline phase ordering is now defined once in the manifest schema and reused everywhere (bridge, epic detail, dashboards), replacing several duplicated phase lists.

## [0.6.35] - 2026-08-03

✨ Added
- Background review agents (discussion, research) now classify findings by lane — apply, decide/explore, or route — and batch-apply/batch-route lanes present the whole set on one screen instead of one finding at a time.
- Carry-note routing in discussion document review moved onto the same batch screen as rerouted findings, so all misdirected notes are handled in one pass.

🔧 Changed
- `agent surface` accepts a comma-separated batch of finding ids in one call, validated all-or-nothing before any are recorded.
- The background-agent surfacing protocol now routes by lane before falling back to the one-at-a-time walk, with promotion allowed only toward more user attention, never away from it.
- `agent scan` no longer computes a `next` suggestion — picking the next row and finding is now the surfacing protocol's own judgment.

## [0.6.34] - 2026-08-03

✨ Added
- Epic dashboard now flags topics another live session already has open, with a confirm-before-proceed gate if you pick one anyway.

🔧 Changed
- Presence tracking now verifies the actual owning process (pid + start time), so a topic reads as held for as long as that session truly runs, not just for 15 minutes of inactivity.
- Session cleanup now also fires on session end (`/clear`, logout) via a hook, sweeping any presence heartbeats that session owned across all work units.

## [0.6.33] - 2026-08-03

🔧 Changed — Work artifacts (discussion, discovery sessions) now stay strictly in-topic — no process notes, doc-convention advice, or session commentary leak into recorded content.
🔧 Changed — Rerouted concerns now route to the subtopic they actually correct, not just the one their title names.
🔧 Changed — Pure corrections in discussion (stale citations, no new decision) are folded as dated in-place amendments instead of new sections.

## [0.6.32] - 2026-08-03

✨ Added
- Rerouted-concern absorption is now a single engine transaction (`engine topic absorb`) — deletes the queue file and commits the fold in one atomic, action-scoped step.

🔧 Changed
- Absorbing a rerouted concern no longer pauses the discussion or research session — it flows straight to the next raise instead of stopping and waiting.
- Discussion and research sessions now read seed/brief context once at entry instead of re-loading it during initialization, avoiding a redundant read.

## [0.6.31] - 2026-08-02

🔧 Changed
- The triage queue for discussion and research topics no longer waits for a bulk drain — it's now checked and offered continuously through the session loop, at natural breaks and before the first question.
- Rerouted concerns are presented and folded one at a time with clearer scoping: a discussion or proposal can no longer implicitly span another queued concern.
- Triage agenda, concern, and blocking displays now render through the engine (`render triage-offer`, `render concern`, `render triage-block`) instead of being hand-written in each skill.
- Gates now only cover material already shown at that gate — a "shall I do all N?"-style question can no longer be used to pre-approve items not yet surfaced.

## [0.6.30] - 2026-08-02

🐛 Fixed
- Drain-triage and document-review concern presentations now render as formatted markdown instead of a plain code block.
- Concern breakdowns in drain-triage now walk through the problem in plain language before asking the user anything, instead of jumping straight to a question.

## [0.6.29] - 2026-08-02

🔧 Changed
- Presence beats now fire before the gated findings checks in discussion and research sessions — prevents a missed beat when a check ends the turn early.
- Discussion triage folds into an existing subtopic now create the section if one was never written, instead of only appending to it.

🐛 Fixed
- Discussion initialization no longer seeds the map from the triage queue — parked concerns now enter only through the session drain.

## [0.6.28] - 2026-08-02

✨ Added
- Document review in discussion and research now catches notes meant for a sibling topic and routes them through triage, reopening the target if it's already decided — instead of leaving stray cross-topic asides stranded in the wrong document.
- Sibling-consult step: decisions that touch another topic's ground now get a quick cross-check (and a recorded `Sibling check:` line) before being written down, so conflicting or superseding decisions get routed as corrections rather than silently landing in the wrong place.
- Triage reopens a decided or deferred discussion subtopic automatically when a queued concern names it, keeping the map's state honest while the re-decision happens.
- Topic-discovery sessions now sweep for uncommitted bookkeeping (staging files, gate state, cache/knowledge dirt) at the end of a run and commit it, instead of leaving it loose in the working tree.

🔧 Changed
- Clearing a processed coherence-analysis gate now also deletes its on-disk staging file, not just the manifest state, avoiding orphaned files after processing.

## [0.6.27] - 2026-08-02

✨ Added
- Migrations can now hand off natural-language checks for the assistant to verify after a run, closing gaps automatic parsing can't catch.
- Off-topic concerns rerouted between discussion topics now land in a per-topic triage queue instead of a shared document section, so they surface one at a time in conversation instead of getting silently batch-folded.
- Concurrent discussion sessions on the same epic are now safe — commits, triage delivery, and cross-topic analyses are scoped to avoid stepping on a peer session's work.

🔧 Changed
- `engine commit` gains a `--topic` mode that commits only a single topic's files, leaving other sessions' in-progress work untouched.
- Git commits made by the engine now retry briefly on lock contention and degrade to a "commit pending" note instead of failing outright.
- Rerouted concerns are now routed to research or discussion based on their nature (open question vs. decision), rather than always following the origin topic's phase.
- The completed-idea index no longer keeps closed rows — finished ideas are removed and deleted rather than struck through and archived in place.

🐛 Fixed
- A race where two sessions committing at once could silently steal or lose each other's uncommitted changes is closed by scoping commits to the acting topic's files.

## [0.6.26] - 2026-07-31

✨ Added

- Discussion guidelines now favor leading with a concrete worked example before generalising to the abstract mechanism.
- Background finding raises rebuild the scene with a concrete worked example, diagram, or walkthrough before asking the question, so users returning after a break can picture the problem instantly.
- Finding raises stay within an already-reconstructed scene, exhausting related findings there before moving to a new part of the document.
- A settled finding's raise now states a concrete proposal and its cost instead of surveying options.

## [0.6.25] - 2026-07-31

🔧 Changed
- Discussions now carry decisions already reached in earlier phases (discovery briefs, seeds) forward as working ground instead of re-asking them as open questions.
- Research sessions treat prior-phase decisions the same way — exploring adjacent territory instead of re-litigating settled scope.

🐛 Fixed
- Marking a discussion subtopic "deferred" is now restricted to the concluding step, fixing a bug where parking a topic mid-session skipped the close-out gate and silently dropped it from Open Threads.
- Review dispatch no longer fires on the internal commit that records a deferral, avoiding a review running in flight before the conclusion step it was meant to gate.

## [0.6.24] - 2026-07-31

🔧 Changed
- Spec review now flags duplication — the same fact restated in more than one section — not just gaps and contradictions.
- Spec review findings renamed "Proposed Addition" → "Proposed Change" and gained a Duplication category, since findings can now revise content, not just append it.
- Spec construction and review now enforce a one-home rule — every fact lives in exactly one section, with other mentions referencing it instead of restating it.
- Convergence diagnostics report per-stream finding counts (e.g. input review vs gap analysis) and detect a new "churning" trend — resolved and new findings offsetting each other at the same rate, signaling the edits themselves are generating findings.
- Specification format now defines placeholders as non-content and requires topic sections to nest under `## Specification` as `###` headings rather than sibling `##` headings.

## [0.6.23] - 2026-07-31

✨ Added
- Every flow skill's `## Instructions` section now loads a shared `framework.md`, which composes STOP-gate rules, casing conventions, and a new `voice.md` — a consistent, distraction-free conversational style across all workflow skills.

🔧 Changed
- STOP-gate/casing instructions and context-refresh recovery are now defined once in shared references instead of duplicated across every skill, keeping behaviour consistent as it evolves.
- `workflow-start`'s Step 0 folds casing conventions into the boot step, dropping a redundant sub-step.
- Discussion and research closing-gate checks now recognize a `(deferral)` commit marker so a conclusion's own bookkeeping isn't mistaken for new work needing re-review.
- Background-agent surfacing in discussion and research sessions now skips only when no agents have actually been dispatched, rather than assuming based on iteration count — fixing incorrect skips on resumed sessions.

## [0.6.22] - 2026-07-30

✨ Added
- Coherence analysis — epics now scan completed discussions for contradictory or stale decisions and route confirmed findings back into the affected discussion for re-decision.
- Discussion decisions can now be revised over time — re-deciding a prior call adds a dated entry to its history instead of overwriting it, so the reasoning trail survives.
- The specification menu now flags when discussions have changed since the last coherence check or when coherence findings are still awaiting review.

🔧 Changed
- Commits that resolve a background review finding now tag the finding's ID in the commit subject, making it easier to trace which commit addressed which finding.
- Discussion and research conclusion checks are more lenient about what counts as "nothing new since the last review" — bookkeeping commits (reconciliation, triage draining, deferral notes) no longer force an unnecessary re-review.
- Undrained triage entries found during document review are now left in place for the normal conclude-and-drain flow instead of being folded in early.
- A rerouted concern that lands on ground a discussion already resolved now reopens that decision for reconsideration instead of being silently merged in.

## [0.6.21] - 2026-07-30

🐛 Fixed
- Bare finding/tension ids (like `F5` or `T2`) no longer show up as labels in background-agent conversational prose — findings are now named by their report title instead.

## [0.6.20] - 2026-07-29

🔧 Changed
- Implementation's task-start and environment-setup commits now go through `engine commit` instead of raw git, keeping their scope limited to `.workflows`.
- Project-skills discovery scans `.claude/skills/` for project-specific directories up front rather than branching purely on empty/non-empty, so the found/not-found messaging is clearer.
- Per-task implementation commits now explicitly stage the plan format's task-state files (not just `storage_paths`) and must list paths explicitly rather than using `git add -A`/`git add .`.

## [0.6.19] - 2026-07-29

Maintenance release — no notable source changes
## [0.6.18] - 2026-07-29

🔧 Changed
- Planning and spec review re-loop steps (auto follow-up and gated confirmation) now only trigger when findings were actually surfaced, preventing an empty-findings pass from re-looping.
- Planning review integrity and traceability agents skip writing a tracking file when the review is clean.
- The compliance self-check now treats an "unchanged since last read" response as confirmation the earlier read is still valid, rather than forcing a re-read.

## [0.6.17] - 2026-07-29

🔧 Changed
- Planning loops that resume after the last phase already completed now finish cleanly instead of stalling.

## [0.6.16] - 2026-07-28

🐛 Fixed
- Spec review now resolves a source referencing its own topic to the correct artifact instead of misrouting it as an incorporated spec.

## [0.6.15] - 2026-07-28

🔧 Changed
- Background finding raises now open with plain-language context before any assessment, and end in a single proposal or option sketch sized to how settled the finding is — easier to follow when returning to a session after a break.

## [0.6.14] - 2026-07-28

🔧 Changed
- Discussion and research session handoffs now carry the work type through, so off-topic concerns reroute between topics on epics but log or pivot on single-topic work instead.
- Research entry now clearly separates the interview-gathered and carrier-seeded (brief/seed) context paths when priming a new session, so the Starting Point section fills correctly either way.

## [0.6.13] - 2026-07-28

✨ Added
- Off-topic concerns raised mid-discussion on an epic can now be rerouted to an existing or brand-new sibling topic, with the target resolved automatically and only surfaced to you when genuinely ambiguous.

🔧 Changed
- Discussion conclusion now runs through a single unified closing flow regardless of whether it's triggered by natural convergence or by you saying you're done, so the review and wrap-up prompts behave consistently either way.
- Declining a final gap review at the closing gate now sticks for that conclusion attempt instead of being re-offered immediately.
- Deferring multiple undecided subtopics when wrapping up a discussion now happens in a single batched write instead of one call per subtopic.

## [0.6.12] - 2026-07-27

🔧 Changed
- Knowledge-base corrections to a completed work unit's artifacts now follow a standard protocol — in-place edit, corrigendum note, and re-index, gated by confirmation and the owning unit's status.
- Planning and scoping tasks that edit another work unit's completed files now fold the correction protocol into their steps and acceptance criteria automatically.

## [0.6.11] - 2026-07-27

✨ Added
- Prose tests — a new end-to-end test layer that walks skill prose against real materialised project states, with a `/prose-test` skill to run cases on demand.
- Discussion, research, and investigation now close each session with a narrative recap of what was explored, decided, and how the work shaped up.
- Contributing guide added (`docs/contributing.md`) covering setup, test gates, prose tests, and known gotchas.

🔧 Changed
- Discussion's final gap review now explains why it's needed and offers to proceed or keep going, instead of forcing a review dispatch silently.
- Discussion no longer requires a review cycle to have already run before it can conclude — the closing probe decides whether one is owed.
- Investigation's symptom gathering skips re-asking questions the carrier already answered, and only prompts for what's genuinely missing.
- Quick-fix scoping now reads the discovery session's Exploration notes before asking its context questions, avoiding redundant asks.
- Discussion Map and epic dashboard rows now render decided/settled items first, with active and not-yet-started items following.
- README and docs reorganised to point new contributors at the contributing guide.

🐛 Fixed
- Removed a redundant environment-setup check from implementation entry that could silently no-op against the processing skill's own setup handling.
- Fixed several phase-entry skills that gathered context but never actually invoked the next processing skill.
- Discussion entry now passes through the actual session source instead of always hardcoding "fresh".

## [0.6.10] - 2026-07-24

✨ Added
- Rerouted concerns can now park on a topic that hasn't started yet, shown with a "triage waiting" cue on the epic map instead of falsely appearing in progress.

🔧 Changed
- Background agent bookkeeping (which critics ran, what they found) now lives in tracked engine state instead of annotations on report files, so a crashed agent leaves a clean, retirable record rather than a phantom.
- Restarting a review now explicitly discards any queued remediation, marking it skipped and disclosing it in the report rather than letting it execute unseen.
- Session resumption now tracks answered questions and interrupted work precisely, so nothing already answered is re-asked and nothing half-done is silently rerun or dropped.

🐛 Fixed
- Topics that only held parked triage concerns could be mistaken for genuinely started work — resumed into, removed, renamed, or rerouted as if real research or discussion had happened; a migration repairs existing projects.

## [0.6.9] - 2026-07-24

✨ Added
- Background-agent lifecycle now lives in a new `engine agent` store instead of hand-edited cache-file frontmatter — dispatch, scan, acknowledge, announce, surface, and incorporate are all engine verbs, and agent report files are pure markdown with no frontmatter to hand-edit or corrupt.
- Manifest `set`/`push`/`apply` now validate staging, tracking, and analysis-candidate gate state, refuse writes to spent shadow-tree paths, and support a batched `apply` op — plan/review/analysis approvals move out of file frontmatter and into the manifest, closing off a whole class of silent state drift.
- Migration 051 automatically carries in-progress work units' live frontmatter state (agent lifecycle, staging decisions, candidate gates, tracking flips) forward into the new engine-owned stores.

🔧 Changed
- Fix-tracking history for implementation tasks now lives in the committed `implementation/{topic}/` directory alongside analysis reports instead of the gitignored cache, so it survives as a real project record.
- Completing a task only resets its fix-attempt counter when that task was the one actually in flight, preventing an out-of-band task completion from silently wiping another task's live fix-retry count.
- Review, research, discussion, and investigation background-agent workflows (review, deep-dive, perspective/synthesis councils, root-cause and fix validation) all read and write lifecycle state through the new engine store rather than cache-file frontmatter, including safer crash-resume handling for dead or half-completed agent dispatches.
- Analysis and review synthesis loops (implementation analysis, review remediation) now track per-task approve/skip/reject decisions in the manifest instead of staging-file frontmatter, with hardened crash-resume so approved tasks are never lost or duplicated when a session dies mid-cycle.
- Plan task authoring now supports precise amendment runs — only the specifically rejected tasks are rewritten, with resume-safe tracking so an interrupted amendment never re-authors already-approved text.
- Review's restart flow now clears synthesis staging, task-map state, and any partially-executed remediation phase in the correct order so a restart can't leave orphaned or partially-run work behind.
- Plan-completion review now explicitly excludes deliberately skipped or cancelled tasks from coverage checks, and discloses them rather than silently treating them as unreviewed.

## [0.6.8] - 2026-07-23

✨ Added
- Findings, reviews, and task results are now retold in plain product terms first — what you'd see happen, why, and what it touches — with a `t`/`technical` option to hear the same report from the code's perspective, and `v`/`view` to see the raw record.
- Review and investigation-findings gates gain `t`/`technical` and `v`/`view` options; task approval and fix-review gates gain a `t`/`technical` option.

🔧 Changed
- Discovery topic summaries, research/discussion-gap topic summaries, and inbox item summaries are now worded product-first — the capability at stake, not the mechanism.
- Investigation check-in and pivot gates, and the convergence diagnostic, open with a plain-language sentence explaining what was found before showing the details.
- Validation risk/gap summaries for investigation now lead with what could go wrong in behaviour terms, with code references as supporting anchors rather than the headline.

## [0.6.7] - 2026-07-23

🔧 Changed
- Discovery briefs now trigger the reconcile flag whether they're written for the first time or regenerated, not just on regeneration.
- Manifest writes are transactional at every scale — a single field, a batched update, or a whole harvest lands as one atomic write.
- Promoting a stalled quick-fix into the feature or bugfix pipeline now starts that pipeline fresh, with the feature path getting its own research-or-discussion choice.
- The engine now rejects manifest dot-paths with empty segments and work-unit-level writes that alias a phase name, preventing shadow state trees from typos.

🐛 Fixed
- A first-written discovery brief for an existing topic now gets its pointer backfilled at the harvest, matching regenerated briefs.

## [0.6.6] - 2026-07-23

✨ Added
- `manifest apply --file` batches set/delete ops across a work unit in one atomic write, and `discovery-map add-batch` persists a whole topic set in one call — replaces error-prone shell loops with single, all-or-nothing writes.
- `engine commit --plan` stages a plan's declared external storage (e.g. tick's `.tick/`) alongside the work unit in one scoped commit, so planning/scoping/review no longer need raw multi-path `git add`.
- A permanent pipeline simulation suite drives every work type end-to-end through its call sequences (reopen, supersession, cancel/reactivate, pivot, absorb, promotion, restarts), auditing manifest state after every mutation.
- Quick-fix promotion to feature/bugfix now routes through first-phase selection (research vs. discussion) and hands off via the pipeline bridge instead of a hardcoded jump.

🔧 Changed
- Phase-to-phase handoffs (bridge invocations, skill-to-skill handoffs) now use explicit positional-argument commands and Skill-tool invocations instead of free-text "invoke the X skill" instructions.
- Discovery briefs are reconciled and their pointers backfilled at every harvest, and downstream research/discussion flagged whenever a brief is first-written or regenerated — not just on regeneration.
- `manifest set` now enforces one consistent grammar per call — a single field or a uniform batch of `field=value` pairs, never mixed.
- Cancelling a topic preserves its execution order for restoration on reactivate, instead of losing it.
- A promoted specification's status is now excluded from phase-status aggregation so it no longer skews sibling topics' displayed state, and topics/phases can no longer be started, completed, or superseded once promoted.
- Review's "reviewed tasks" count now de-duplicates, so a crash-resume re-run doesn't inflate the unreviewed-task count.
- Removed the special-cased "superseded research" reroute path in triage in favor of the standard supersession flow.

🐛 Fixed
- Several crash-resume gaps closed: interrupted analysis cycles, task-loop bookkeeping drift, review-verifier double-recording, review-synthesis re-dispatch, and author-tasks re-authoring duplicate external tasks.
- `manifest`/`engine` no longer silently writes to the wrong manifest or wipes the whole `.workflows` tree on an empty or malformed path/work-unit argument.
- Creating a work unit that already exists under a different work type now fails loudly instead of silently corrupting its type.
- A topic whose only attempted phase item is cancelled now correctly renders as cancelled instead of falling through to "fresh."
- Writing a phase-shadowing field directly at the work-unit level (bypassing the phases tree) is now refused instead of silently creating an unreachable shadow field.

## [0.6.5] - 2026-07-22

🔧 Changed
- Completing, cancelling, or absorbing a work unit now clears its scratch cache — reactivating one rebuilds it on demand.
- Interactive menus, gates, and status messages are now generated by the same deterministic engine core as the dashboards, so what you see always matches the real state.

🐛 Fixed
- Existing installs get a one-time migration that purges leftover scratch caches from work units closed before this cleanup existed.

## [0.6.4] - 2026-07-22

✨ Added
- New `engine render` surface catalogue — shared runtime rendering for gates, menus, task lists, findings, and confirmations, generated in code instead of assembled per-skill.
- Conventions gained a templated-fence ratchet lint (check 13) that fails the test suite if a new hand-assembled menu/display fence sneaks in.

🔧 Changed
- Diff and content presentations (findings, plan resurfacing) now render inside plain fenced code/diff blocks instead of hand-drawn box borders — no more clipped or misaligned frames on narrow terminals.
- Resume, revisit, early-completion, and epic-all-done gates across all work types (feature, bugfix, quick-fix, cross-cutting, epic) now render consistently through the shared engine surface rather than duplicated prose templates.
- Work-unit and topic selection menus (continue-feature/bugfix/quickfix/cross-cutting/epic) are now generated from a single shared projection instead of five near-duplicate hand-written templates.
- Completion, cancellation, reactivation, pivot, absorb, and promote confirmations (including knowledge-base warnings) now render as structured sections appended to the engine's transaction response.
- Planning task lists, phase-structure trees, and task-authoring gates now render via the engine, including one-line task summaries with `·`-marked edge cases instead of prose dumps.
- Entry-phase prerequisite checks (planning, implementation, review, specification) now derive their blocker/clear verdict from manifest state via the engine instead of long manual if/else chains in each skill.
- `workunit complete` gained a `--pipeline` flag so bridge completions render the full "{Type} Completed" banner distinct from the plain one-line confirmation used elsewhere.

## [0.6.3] - 2026-07-21

🔧 Changed

- Investigation resumes now skip the symptom interview and recon pass when a plan already exists, re-rendering the agreed hypotheses board instead of starting over.
- Resuming an investigation plan asks to confirm or revise the existing hypotheses, depth, and trace lines rather than re-running recon from scratch.

## [0.6.2] - 2026-07-21

✨ Added
- Investigation now includes a collaborative fix-exploration phase — after root cause sign-off, the agent proposes fix options and discusses direction with you before an independent agent pressure-tests it for side effects and risks.
- Investigation gains an upfront planning step — a quick recon pass proposes hypotheses and a checkpoint depth (straight-through or check-ins) for you to confirm before deep tracing starts.
- A live hypothesis ledger tracks each suspected cause through `suspected` → `tracing` → `confirmed`/`ruled-out` as the investigation proceeds, with optional check-in gates when a hypothesis resolves.
- Findings now get a dedicated sign-off step, separated from the fix discussion that follows it.

🔧 Changed
- Step markers (the `── Name ──` headers) now appear only on steps with real user-facing activity — pure plumbing steps render silently, cutting visual noise from routing-heavy skills.
- Root cause validation is now a standalone agent focused solely on the root cause, run before findings sign-off — fix-direction risk assessment moved to the new dedicated fix-validation agent that runs after a direction is agreed.
- Step routing footers now distinguish "on return" hand-offs (after a loaded reference completes) from immediate next-step transitions, clarifying control flow across nearly every skill.

## [0.6.1] - 2026-07-20

✨ Added
- New docs pages: capture and the inbox, the collaboration model, investigation and scoping, lifecycle operations, and how the system stays reliable.
- Epic dashboard now offers discovery as a menu option in every state, including a resume prompt when a discovery session was left open mid-flight — no more dead-ending on a map-less epic.

🔧 Changed
- Documentation rewritten wholesale in a warmer, second-person voice aimed at the person using the system rather than the system's internals.
- The engine, agents, discovery, and other reference pages trade exhaustive technical detail for a narrative walkthrough of what each part does and why.
- `docs/timeline.md` merged into a shortened `docs/history.md`; `docs/inbox-and-capture.md`, `docs/lifecycle-tools.md`, and `docs/output-formats.md` split and folded into the new capture, lifecycle, and configuration pages.

🐛 Fixed
- A brand-new epic with no discovery map no longer shows a dead-end "No work started yet." message — it now points you at running discovery.
- The start-page work list no longer misreports a map-less, phase-less epic as ready for its first empty phase; it correctly shows it as still in discovery.

## [0.6.0] - 2026-07-20

✨ Added
- Added a full documentation site under `docs/`, covering the engine, the knowledge base, every phase, and all 23 agents.
- Knowledge base setup can now run non-interactively (`--from-system`, `--keyword-only`, `--provider`, `--key-only`) — `/workflow-start` can walk you through setup in chat instead of dropping to a terminal wizard.
- Discussion Map subtopics can now be marked `deferred` — a discussion can conclude with items explicitly set aside instead of forced to a decision.

🔧 Changed
- Replaced the manifest CLI and a scattered set of per-skill state scripts with a single deterministic engine — dashboards, maps, and menus now render consistently every time.
- Off-topic concerns raised mid-discussion now land in the target topic's queue instead of automatically spawning a new discussion.
- `/workflow-start` boots faster — migrations, the knowledge-base check, and store compaction now run as a single step.
- Feature-to-epic pivot, absorption, and specification promotion are now atomic engine transactions — an interruption can no longer leave things half-migrated.
- README trimmed to a quick pitch, with full detail moved into the new documentation site.

🗑️ Removed
- Removed the standalone `workflow-manifest` skill — its state management now lives in the workflow engine.

🐛 Fixed
- Fixed a crash when indexing files containing very long unbroken text runs, like base64 blobs or minified code.
- Fixed cross-cutting work units failing to enter the specification phase correctly.
- Fixed a race condition that could let two writers acquire the same workflow-state lock at once.
- Fixed a task's fix-attempt count sometimes leaking into a different task during implementation.
- Fixed review incorrectly flagging quick-fix tasks for missing acceptance criteria they were never meant to have.
- Fixed embedding-provider setup to catch model/dimension mismatches immediately instead of failing later mid-index.

🔒 Security
- Fixed upstream API error responses being able to leak bearer tokens into error messages — they're now redacted.
- Fixed indexed file content with terminal escape sequences being echoed unescaped into knowledge-base search output.
- API keys can no longer be passed as a command-line flag to knowledge base setup, closing off a path where they'd land in shell history.

## [0.5.13] - 2026-07-16

🔧 Changed
- Removed the now-dead `Write(.workflows/**)` permission rule that triggered a startup warning after Claude Code changed how file permission rules are matched.

## [0.5.12] - 2026-07-01

✨ Added

- Discovery now synthesizes a per-topic "brief" at harvest time — soft decisions, rejected paths, and open questions — read in full by that topic's research or discussion session so context carries forward instead of starting cold.
- Epic discovery conversations are now indexed into the knowledge base, so past discovery sessions are searchable alongside research and discussions.

🔧 Changed

- Discovery conversations go deeper — sparring, challenging framing, and working through real decisions — before topics are harvested, rather than lightly sketching a map.
- Resuming a discovery session now briefs you on the prior sessions' thinking, not just the current topic map.
- If a discovery brief is regenerated after downstream research or discussion has already started, that work is now flagged to reconcile against the new context instead of drifting silently.
- Simplified the README's getting-started flow and condensed the knowledge-base setup instructions.

🗑️ Removed

- The interactive Workflow Explorer visualization and its GitHub Pages deploy workflow.

## [0.5.11] - 2026-06-17

🔧 Changed

- The hand-rolled `release` script is replaced by `mint release` — the script now delegates entirely to the `mint` CLI.
- A `.mint.toml` configuration file is added to tune mint for this project — raises the diff limit to 60 000 lines, excludes the knowledge bundle and lockfile from AI diffs, and runs `npm ci && npm run build` before tagging to keep the shipped knowledge bundle fresh.

## [0.5.10] - 2026-06-11

✨ Added

- Sub-agents now write report-shaped files as `.txt` then rename to `.md` — works around the harness block on direct `.md` writes from background agents.
- New `Bash(mv .workflows/:*)` permission rule added automatically via migration 044, allowing sub-agents to perform the rename without triggering a permission prompt.

## [0.5.9] - 2026-06-11

✨ Added

- All background agents now carry a "never lose your work" durability guarantee — if a file write fails, agents quote the error verbatim rather than silently dropping output, with full content fallback as a last resort.

## [0.5.8] - 2026-06-10

🐛 Fixed

- Epics with one topic through review no longer appear as pipeline-complete when other topics are still mid-pipeline — completion now requires explicit status, not phase aggregation.
- The bridge's all-done check now validates the full set of conditions (no in-progress topics, no pending next phases, settled convergence state) rather than checking review status alone.

## [0.5.7] - 2026-06-10

🐛 Fixed

- A completed implementation now satisfies cross-topic dependencies even when the referenced task ID is absent or stale — prevents topics from being incorrectly blocked at the implementation gate.
- Dependency resolution for epic topics now reads from the current manifest instead of loading a separate manifest per dependency topic, fixing a broken lookup when dep topics live in the same work unit.

## [0.5.6] - 2026-06-10

✨ Added

- Proposed specification groupings — grouping analysis now persists results as `proposed` manifest items immediately, so pending specs appear in the epic tree, map, and menu without waiting for the user to start them.
- Epic menu now lists proposed groupings as numbered "Start specification" entries, ranks them ahead of planning in the recommendation, and gates planning with a soft warning when ungrouped specs remain.
- Completed specifications move to a `c`/`completed` submenu in the spec menu, keeping the primary list focused on actionable work.
- `b`/`back` replaces numbered Back options in all phase-revisit and submenu flows — consistent keyword navigation across every work type.

🔧 Changed

- `unaccounted_discussions` now means discussions not yet grouped into any spec item (proposed or started), rather than not yet in a created spec file.
- The `s`/`spec` epic command is relabelled "Analyze / regroup discussions" and remains available even when all discussions are grouped, enabling re-analysis or regrouping at any time.
- Specification items with status `proposed` are excluded from phase-completion and next-phase-ready aggregation, so a phase of only proposed items reads as not started.
- Planning's soft gate now fires when any specification items are in-progress or proposed, with updated copy reflecting the broader condition.
- Grouping analysis writes the checksum to the manifest last, after all reconcile mutations, so a mid-run crash leaves the cache stale rather than falsely valid.

## [0.5.5] - 2026-06-09

✨ Added

- Specification consult references — a sibling discussion that owes a correction to another spec can now be declared as a consult reference, read narrowly for just that slice, and tracked to completion without being extracted as a full source.
- Knowledge-base advisory query at specification entry surfaces candidate consult references across groupings before the user confirms inputs.
- Consult reference status (`pending`/`addressed`) is shown in the grouping and spec menus, and blocks spec sign-off until every owed correction is reconciled.

🔧 Changed

- Specification handoffs now include a `Consult references` block alongside sources, propagated through all four handoff paths (create, continue, continue-completed, create-with-incorporation); unify absorbs them wholesale and emits no separate block.
- Spec entry's `allowed-tools` now includes the knowledge CLI to support the new advisory query step.
- The KB usage rule for the specification phase is narrowed — the blanket "do not query" becomes "do not query while authoring," with a documented exception for the single intake-time advisory query.

## [0.5.4] - 2026-06-09

✨ Added

- New `create-discovery-topic` manifest CLI command — atomically spawns a topic onto an epic's discovery map and optionally seeds its initial phase item in a single write, eliminating the half-built-topic hazard of the previous multi-command sequence.
- New `## Triage` section in research and discussion artefact templates — a fixed landing zone where off-topic concerns rerouted from other topics accumulate until the target topic's next session drains them.
- Triage drain at session start — concerns rerouted into a topic are folded into its working content (Discussion Map subtopics or research threads) before the session loop runs, then the section resets to `(none)`.
- Conclusion gate blocks finishing a topic while its `## Triage` section is non-empty, ensuring no rerouted concern is silently abandoned.
- New `reroute` off-topic flow in research and discussion sessions — surfaces a menu when a concern belongs to a different topic, letting the user send it to an existing topic, a new topic, or the inbox instead of burying it in the wrong artefact.
- New `triage-landing.md` shared reference — classifies a target topic as new, fresh, or existing and writes the rerouted concern into its `## Triage` section, reopening a concluded target as needed.
- New `create-discovery-topic.md` shared reference — wraps name validation, dismissed-list clearing, and the atomic CLI call into a single reusable sequence for all interactive topic-spawn sites.
- New `pivot-to-epic.md` shared reference — extracts the feature→epic conversion core so off-topic pivot flows and the manage menu share one implementation.

🔧 Changed

- Topic-splitting and discussion elevation migrated onto `create-discovery-topic` — six previously scattered multi-command spawn sequences replaced with the atomic CLI call.
- `analysis-approval-gate.md` and `absorb-into-epic.md` updated to use `create-discovery-topic` for their discovery-item writes.
- `ensure-discovery-item.md` similarly consolidated to the atomic CLI call.
- `manage-work-unit.md` pivot now delegates to `pivot-to-epic.md` rather than inlining the conversion steps.
- Topic elevation (`elevate` verb, `↑ Elevated:` map markers) replaced by `reroute` — off-topic concerns are sent to a Triage section rather than spawning a sibling discussion mid-session.
- Discovery gap analysis drops the "elevated but uncreated" gap category, now that elevation no longer creates `↑ Elevated:` markers.
- `reroute:{origin}` added as a valid discovery-map provenance value, rendering as "from {origin}" in map displays.

## [0.5.3] - 2026-06-07

🔧 Changed

- Resume detection for research, discussion, investigation, and specification phases is now handled by a shared `resume-detection.md` reference — consistent continue/restart behaviour across all phases.
- Planning and review resume prompts now render as markdown with bold topic names, matching the style of other phases.
- Specification entry no longer resets gate mode on resume — the redundant manifest writes before loading the process skill have been removed.
- In-progress specification entry no longer offers a "start fresh" option — resuming an existing spec goes straight to continuing it.

## [0.5.2] - 2026-06-06

✨ Added

- Specification construction now supports an `a`/`auto` gate mode — approve the first topic and all remaining topics log automatically without further stops.

## [0.5.1] - 2026-06-06

🔧 Changed

- Absorbed features now have their `source` field explicitly set to `discovery` on the map item — prevents the value from being lost when summary-backfill runs next session.
- Feature-to-epic pivot registers the absorbed topic on the discovery map immediately, with routing derived from whether the feature had prior research.

## [0.5.0] - 2026-06-05

✨ Added

- Knowledge base chunks are now stamped with the source document's modification date rather than index time — query result headers show when the work was authored, not when the store was last built.
- Knowledge base decay now uses a progress clock instead of wall-clock time — context ages by how much work has completed since, so a dormant project keeps its context sharp indefinitely.
- Soft down-rank in query results: older context sinks in relevance as the project moves forward rather than being deleted, and specifications never decay.
- `compact` is now a storage backstop rather than a TTL sweep — it prunes only chunks whose retrievability has fallen below a configurable floor (`decay_prune_below`), replacing the old `decay_months` setting.
- Significance-weighted progress clock: quick-fixes, bugfixes, features, and epics each advance the clock at different rates, so trivial work doesn't over-age older context.

🔧 Changed

- `decay_months` config key replaced by `decay_prune_below` (a 0–1 retrievability floor) and `decay_base_stability` (controls decay speed in feature-equivalents).
- `compact --dry-run` output now reports retrievability threshold rather than a month count.
- Research-review agent boundary clarified in ideas backlog: flagging an unmade decision as a research gap is out of scope for that agent.

## [0.4.24] - 2026-06-04

✨ Added

- The epic dashboard now groups all phases under three stage dividers — DISCOVERY, DEFINITION, and DELIVERY — so the arc of an epic is clear at a glance.
- Knowledge base chunk timestamps now derive from the source document's modification time rather than index time, preventing bulk or fresh indexing from stamping every legacy document with today's date.
- `.claude/worktrees/` is now gitignored.

🔧 Changed

- Discovery map callouts (seed, imports, new arrivals) moved to sit between the stage divider and the topic header, and the convergence state is now encoded in the topic-count suffix rather than as a separate callout line.
- Phase headers in the epic dashboard are now uppercased (`SPECIFICATION`, `PLANNING`, etc.) and the tree indentation rules are unified across all branches of the display.
- The README documents the three-stage grouping (Discovery, Definition, Delivery) and how it maps to the phases.

## [0.4.23] - 2026-06-04

✨ Added

- New `⊙` (handled) tier for discovery map topics — marks a research umbrella that has fanned out into differently-named discussions as terminal, stopping it from prompting for a next action without removing it from the map as historical anchor.
- `mark handled` and `reactivate` map operations in discovery sessions — say "mark X handled" or "reactivate X" to toggle the marker, with confirmation gates and per-item commits.
- Analysis approval gate for research-analysis and gap-analysis — candidate topics are now staged for per-topic review before landing on the discovery map, with options to approve, skip, defer the whole batch, or auto-approve the remainder.
- Migration 043 backfills the handled marker on legacy migration-seeded research umbrellas and re-stamps missing analysis caches for epics that are past the planning phase, eliminating stale-nag re-fires on reopened epics.

🔧 Changed

- Convergence and sequencing logic now treat `handled` topics as terminal — they count toward "settled" state and are excluded from the needs-sequencing check, the same as cancelled.
- Discovery map tier breakdown and summary counters now include a `handled` bucket alongside decided, in-flight, ready, fresh, and cancelled.
- Analysis-approval-gate fan-out offer prompts to mark the parent research topic handled when research-analysis derives a candidate from it, so the umbrella stops prompting to be discussed.
- Sequence discovery map skips handled topics when building the execution order, the same as cancelled.

## [0.4.22] - 2026-06-03

✨ Added

- The release script now creates a GitHub Release automatically after pushing the tag — no manual `gh release create` step needed.
- A preflight check verifies the GitHub CLI is installed and authenticated before any mutation, so a missing or unauthenticated `gh` aborts loudly before any tag is created.
- Git operations during release now survive contended or stale lock files — the script waits out a live lock and removes a stale one rather than aborting mid-release.

## [0.4.21] - 2026-06-03

✨ Added

- Epic discovery maps now auto-sequence topics — when a new topic arrives without an execution order, Claude assigns a suggested numbered order across all live topics before display.
- Topic cancellation now clears the discovery map order so reactivation renumbers cleanly.

🔧 Changed

- Discovery map sort within a tier now follows suggested execution order instead of alphabetical — topics with no order assigned sort last.

## [0.4.20] - 2026-06-03

🔧 Changed

- Work-type confirmation gate now shows the plain read above the prompt box rather than inside it, and simplifies the gate to a static "Have I read this right?" question.

## [0.4.19] - 2026-06-03

🔧 Changed

- Discussion and research entry skills now correctly seed from the discovery map description for epic topics, and fall back to gathering context when the session log's Exploration is absent or the topic was started fresh via `direct-start`.

## [0.4.18] - 2026-06-03

✨ Added

- Background sub-agents can now write to `.workflows/` without triggering permission prompts — a new migration adds scoped allow-rules to `.claude/settings.json` automatically.

🔧 Changed

- The review task verifier agent no longer attempts to run the test suite — it judges test adequacy by reading test code only.

## [0.4.17] - 2026-06-03

🔧 Changed

- Inbox working set accepts natural-language commands in addition to shorthand keys — e.g. "add 2 and 4" or "drop the bug" routes directly without re-prompting.
- Named items in add/drop messages are resolved immediately against the working set, skipping the numbered picker when the reference is unambiguous.
- Single-item working sets no longer render a dangling `└─` connector — the branch prefix is omitted entirely for lone items.
- Mixed-type flag (`⚑`) now has consistent spacing above and below regardless of whether it renders.
- Summary sub-lines indent two columns past the title text to read as subordinate content rather than a peer.

## [0.4.16] - 2026-06-03

✨ Added

- Review findings now support a `[do-now]` category — zero-risk fixes (docs, wording, comment edits) can be applied immediately from the review menu without routing through the pipeline.
- New `d`/`do-now` review menu action applies all zero-risk fixes in place, runs linters and tests, and reverts any item that fails verification (demoting it to `[quickfix]`).
- Discovery map idea #31 captured — covers legacy `exploration` catch-all terminal state, analysis approval gating, and past-discovery suppression for mature epics.

🔧 Changed

- Review classifier now distinguishes `[do-now]` (zero-risk, no executable logic) from `[quickfix]` (mechanical but logic-touching), with concrete decision rules for each boundary call.
- Non-blocking notes must propose a concrete change to survive — pure observations with no action ("acceptable as-is", "worth confirming") are dropped before categorization.
- Recommendations in the review display now include `file:line` references and preserve sub-bullet detail so users can judge each item without opening the report.
- Review recommendations are clustered by target file or theme before numbering, collapsing related notes into one item with sub-bullets and source tags.
- Surfacing a `[do-now]` item to the inbox files it as a quick-fix, since the user chose to defer rather than apply it immediately.
- Review report template and produce-review logic updated to include `### Do now` as the first recommendations subsection.

## [0.4.15] - 2026-06-03

✨ Added

- Inbox working set — select one or more items of the same type to promote together into discovery as combined seed material.
- Archived inbox view — items can be archived out of the inbox, then restored or permanently deleted from a dedicated archived view in `/workflow-start`.
- Multi-seed discovery — promoting several inbox items at once passes all of them as seeds into the work unit, with a combined opening sketch and description-derived name suggestion.

🔧 Changed

- Inbox promotion is now single-type gated — archiving works across types, but starting work requires all selected items to share one type since different types route to different pipelines.
- Discovery's `$2` argument renamed from `inbox_seed` to `inbox_seeds` and now accepts a comma-joined list of paths, enabling multi-item promotion from a single working set.

## [0.4.14] - 2026-06-02

🔧 Changed

- All navigation skills renamed from `continue-{type}` to `workflow-continue-{type}` — skill names, script paths, internal references, and test files updated consistently across epic, feature, bugfix, quick-fix, and cross-cutting work types.

## [0.4.13] - 2026-06-02

✨ Added

- Discovery is now the universal first phase for every work type — `/workflow-start` routes all new work (feature, epic, bugfix, quick-fix, cross-cutting) through discovery, which shapes the work, confirms its type, and routes it into the pipeline.
- Promoted inbox items now become the work unit's **seed** — moved to `seeds/`, tracked in `manifest.seeds[]`, and KB-indexed under a new `seeds` phase so verbatim captured content travels with the work through every downstream phase.
- New `s`/`start` option in the `/workflow-start` menu starts work without knowing the type up front — discovery classifies it conversationally.
- Inbox ideas can now resolve to any work type (including bugfix and quick-fix) rather than only feature, epic, or cross-cutting.
- Knowledge base now indexes `seeds/` artifacts alongside research, discussion, and other phases.
- New `seed-context.md` shared reference lets research, discussion, investigation, and scoping processing skills read the work unit's seed as their opening context.

🔧 Changed

- `/workflow-start` is now the sole user-invocable entry point — `start-feature`, `start-epic`, `start-bugfix`, `start-quickfix`, and `start-cross-cutting` are removed; all new work flows through discovery.
- `continue-epic`, `continue-feature`, `continue-bugfix`, `continue-quickfix`, and `continue-cross-cutting` are now model-only (`user-invocable: false`) with trimmed Step 0 — migrations and knowledge-check run once at `/workflow-start`, not on every re-entry.
- `workflow-discovery-entry` and `workflow-discovery-process` are collapsed into a single `workflow-discovery` skill with two modes: new work (from `workflow-start`) and existing-epic map refinement (from `continue-epic`).
- The epic display now shows a "seeded from the inbox" callout when `seeds_count > 0`, and the imports callout wording changes from "imported seeds" to "imports".
- `continue-epic` delegates all conversational map-shaping to the discovery skill rather than implementing it internally.
- The `can_start_discussion` gating flag (which required completed research) is removed — discussion can now begin without prior research.
- First-phase entry skills (discussion, research, investigation, scoping) now read the discovery session log and manifest description as a durable seed carrier instead of re-gathering context from scratch.
- Feature absorption (`absorb-into-epic`) now moves the feature's seed alongside its discussion, research, and imports.
- The `workflow-bridge` discovery-continuation reference handles both epic (return to menu) and single-phase (hand off to first phase) in plan-mode so each starts in a clean context.

🗑️ Removed

- `skills/start-bugfix`, `skills/start-epic`, `skills/start-feature`, `skills/start-quickfix`, `skills/start-cross-cutting` — all five per-type start skills are deleted; their responsibilities are absorbed by `workflow-discovery` and `workflow-start`.
- `skills/workflow-discovery-entry` and `skills/workflow-discovery-process` — replaced by the unified `workflow-discovery` umbrella skill.
- The `latest_session` field from the discovery script output — callers read session logs directly; the field is no longer needed.
- The `import` source branch for research entry (`source = import` path in `research-gating.md`) — imports are now folded into the discovery opener universally.

## [0.4.12] - 2026-05-29

✨ Added

- New `openai-compatible` embedding provider supports any local or self-hosted OpenAI-compatible `/v1/embeddings` endpoint (LM Studio, Ollama, vLLM, LiteLLM) — the API key is optional for open servers.
- The `knowledge setup` wizard now presents a numbered provider menu and collects `base_url`, model, and dimensions for the `openai-compatible` path, with a test-embed validation and retry loop.
- Release script now writes a `CHANGELOG.md` entry (Keep a Changelog format) on every release, prepending the AI-generated bullet list above prior entries.

🔧 Changed

- Knowledge base wire logic extracted into a shared `OpenAIEmbeddingsEngine` so the cloud `OpenAIProvider` and the new `openai-compatible` driver share a single implementation — `openai-compatible` omits the `dimensions` request param and makes the API key optional.
- Release diff now excludes the minified knowledge bundle (`knowledge.cjs`), eliminating token budget waste from the generated file and raising the diff size limit to 60,000 lines.
- `resolveProvider` no longer silently degrades to keyword-only mode when `provider: openai-compatible` is configured but `base_url` is missing — it throws a clear configuration error instead.
- Setup toolkit refactored so each provider driver owns its own `SETUP_DESCRIPTOR` with a `collect()` function, making it possible to add new providers without touching the setup orchestrator.

## [0.4.11] - 2026-05-29

✨ Added

- Analysis cycle counter is now split into two fields — `analysis_cycle_total` tracks file naming monotonically across sessions while `analysis_cycle_session` resets on each resume, preventing findings files from being overwritten when re-entering implementation.

🔧 Changed

- Migration 041 upgrades existing manifests to the new two-counter model, inferring the true total from on-disk findings files when a prior completion had reset the stored value to zero.

## [0.4.10] - 2026-05-29

✨ Added

- Final review menu — a new shared `final-review-menu.md` reference presents a three-option review/skip prompt at phase conclusion, replacing the generic background-agent surfacing protocol with a dedicated end-of-phase interaction flow.

🔧 Changed

- Research and discussion final-review references now delegate to the new `final-review-menu.md` instead of loading the generic surfacing protocol directly — findings are still raised one at a time, but the menu wording is tailored to phase conclusion.
- The `acknowledged` state description is simplified: the "announce menu / user picked later" path is removed now that the dedicated menu handles that case explicitly.

## [0.4.9] - 2026-05-28

✨ Added

- The Discussion Map now renders as a structured tree with branch glyphs (`┌─` `├─` `└─` `│`), state glyphs per subtopic (`○` `◐` `→` `✓`), a header showing total subtopic count, and an optional state breakdown — giving a precise, scannable snapshot of discussion progress at a glance.

🔧 Changed

- Elevated subtopics are now marked with `↑ Elevated:` instead of `→ Elevated:`, preserving their original slot and branch position in the tree rather than appearing as a loose footer entry.
- Discussion file template updated to match the new structured map format, including inline state glyphs on state definitions and a connected tree example with elevation marker.

## [0.4.8] - 2026-05-28

🔧 Changed

- The first phase of an epic is now called **Discovery** instead of Inception — the name better reflects what the phase builds (the discovery map) and avoids the awkwardness of re-entering an "inception" phase in later sessions.
- A migration (`040-rename-inception-to-discovery`) automatically renames `phases.inception` to `phases.discovery` in all existing manifests, moves the `inception/` session directory to `discovery/`, renames the `inception-gap-analysis.md` state cache to `discovery-gap-analysis.md`, and rewrites `source` provenance values from `inception` to `discovery`.
- Skills no longer invent stops — unprescribed pauses between tasks, courtesy check-ins, and mid-loop summaries that end the turn are now explicitly prohibited alongside the existing gate rules.

## [0.4.7] - 2026-05-28

🔧 Changed

- Implementation review agents are now dispatched with clean context only — prior cycle findings and summaries are explicitly excluded to prevent cross-cycle bias.

## [0.4.6] - 2026-05-27

🔧 Changed

- Discovery Map header now shows a tier breakdown only when topics span multiple states — a single-state map renders as `Discovery Map (N topics)` without the redundant breakdown.
- Topic rows now use square brackets around the lifecycle label and a `┌─/├─/└─` branch prefix, with a single space between segments instead of two.
- Summary text in topic rows is now hard-wrapped at 65 characters, with a continuous `│` gutter on non-last topics so the tree never breaks across multi-line summaries.
- The imports callout is now suppressed when every topic is itself an import, since per-row provenance already conveys this on every line.

## [0.4.5] - 2026-05-27

✨ Added

- New `topic-synthesis.md` reference — inception sessions now synthesise topics as a dedicated endpoint ceremony rather than incrementally during the loop.
- New `topic-discovery-dispatch.md` shared reference — extracts the cache-status check and conditional analysis dispatch into one reusable reference loaded by both `continue-epic` and `workflow-bridge`.

🔧 Changed

- Inception sessions no longer distinguish between "first" and "refinement" modes — every entry runs the same unified loop; the session detects its own state (empty map, populated map, or resumed session) at Step 0.
- Resume detection now uses a manifest `active_session` marker instead of reading session log file contents — the marker is set lazily on first state change and cleared at conclusion.
- Session logs are created lazily on the first state change (exploration note, edit, or synthesis) rather than up-front at session start; browse-only sessions leave no file.
- The epic menu command for entering inception is now `i`/`inception` (was `f`/`refine`) — label updated everywhere including the routing table and display reference.
- `map-operations.md` no longer handles Add operations — new topics are synthesised at endpoint only, not added mid-loop as discrete operations.
- Inception guidelines rewritten to emphasise open exploration and endpoint observation, with topic decomposition deferred to synthesis rather than surfaced inline during the loop.
- Session log template unified across all session numbers; `Exploration` (narrative) and `Edits` (structured) replace the former `Considered and Discarded` and `Changes` sections.
- `discovery.cjs` now surfaces `active_session` from the manifest and drops the `is_refinement`, `is_in_progress`, and `conclusion_text` fields from `latest_session`.

🗑️ Removed

- `first-session-resume.md` and `refinement-session.md` — superseded by the unified session loop in `session-loop.md`.
- `refinement-template.md` — merged into the single `template.md` which now covers all session numbers.

## [0.4.4] - 2026-05-27

✨ Added

- Epic discovery map now shows each topic's summary as a sub-line in the continue-epic display — visible directly under the topic name, above the provenance line.

🔧 Changed

- Discovery script exposes `summary_present` and `description_present` boolean flags per map item so the backfill check can filter reliably without the agent reading underlying files.
- Continue-epic backfill step now filters by `summary_present`/`description_present` instead of checking raw field nullability — eliminating the stalling behaviour where agents went searching for data the script never surfaced.

## [0.4.3] - 2026-05-26

🔧 Changed

- Legacy research split now warns that the source file is replaced on apply — every piece of content must be transcribed into a theme or it is lost.
- Theme identification now follows the source's natural structure (headings, subject shifts, seams) rather than a generic "identify distinct themes" instruction.
- Topic granularity guidance no longer anchors to a two-to-six topic target — the source's actual structure determines the count.

## [0.4.2] - 2026-05-26

✨ Added

- Legacy research split backfill now advises a `/clear` + `/workflow-start` restart after committing recovery work — prevents a context-heavy backfill pass from bleeding into the normal epic flow.

🔧 Changed

- Legacy research split topics always route to `research` — per-theme routing selection is removed, and all themes split from a legacy file are seeded at research stage regardless of their source content.

## [0.4.1] - 2026-05-26

✨ Added

- New `workflow-legacy-research-split` skill decomposes migration-seeded broad research files into topic-scoped files via a user-guided session, then removes the source from the discovery map.
- Inception gap analysis (`inception-gap-analysis.md`) replaces the former discussion-gap-analysis, now reading both completed research and completed discussion files and assigning per-candidate routing.
- New `routing-decision.md` and `topic-granularity.md` shared references extract routing and granularity guidance so all three analysis paths apply the same criteria consistently.
- Migration 039 drops the legacy `phases.discussion.gap_analysis_cache` field and deletes the on-disk `discussion-gap-analysis.md` cache file; analyses repopulate at their new location on next run.

🔧 Changed

- `manifest.cjs get` now returns empty stdout with exit 0 for missing work units, fields, and wildcard matches — callers detect absence by checking output instead of catching exit code 2.
- Research-analysis and gap-analysis now self-gate on completed material: analyses are skipped entirely (no cache stamp, no manifest writes) when no completed research or discussion items exist.
- Per-candidate routing replaces the hardcoded `routing: discussion` in research-analysis and gap-analysis — each surfaced theme is independently routed to research or discussion based on content depth.
- `continue-epic` Step 5 now runs the legacy-bridge check and summary backfill before topic-discovery analyses, so analyses see richer map state and legacy epics are normalised first.
- `superseded` added as a valid research phase status; superseded items are excluded from phase aggregation and do not count as in-progress.
- Gap-analysis cache checksum is now computed from completed research and discussion files only, no longer including the `research-analysis.md` cache file.
- "Self-Healing" renamed to "Topic Discovery" throughout skill prose, session log templates, and commit messages.
- Research topic-split trigger changed from "distinct threads emerging" to "sustained off-topic content over multiple exchanges" — splitting now requires observed drift, not clean thematic separation.
- Investigation findings review restructured: findings are now presented first with a confirmation gate before the synthesis-validation offer, and a feedback loop allows corrections before agreeing on fix direction.

🐛 Fixed

- Analysis caches no longer report `stale` when completed input files are absent — they now correctly report `absent`, preventing analyses from firing when there is nothing to analyse.
- Legacy epics with migration-seeded broad research files no longer trigger a category-error research-analysis run that produces domain-decomposition topics hardcoded to `routing: discussion`.
- Knowledge base `remove` and `getWorkUnitMeta` callers updated to handle the new empty-stdout-on-miss contract instead of catching exit code 2.

## [0.4.0] - 2026-05-23

- Add inception phase and discovery map for epics — curatorial first phase that names topics, classifies routing (research/discussion), and drives auto-routing across the pipeline
- Add `workflow-inception-entry` and `workflow-inception-process` skills with initial-session and refinement-session flows
- Replace open-mode research with per-topic scoped research; drop `e`/`explore` and `route-first-phase`
- Add self-healing analyses (research-analysis, discussion-gap-analysis) that auto-add topics to the map with `source` provenance and dismissed-list filtering
- Add imports machinery: `.workflows/{wu}/imports/` directory, manifest `imports[]` field, KB indexing on import, surfaced via contextual query
- Add two-tier provenance (`summary` + `description`) on inception items; entry skills load description as opening context
- Add topic-splitting and elevation that write inception items alongside per-phase artefacts with collision validation
- Add direct-entry auto-add: `d`/`discuss` and `r`/`research` for unmapped topics auto-create inception items with `source: direct-start`
- Add migration 038 to seed inception items for legacy in-progress epics
- Index research-analysis and gap-analysis caches into knowledge base as `analysis` phase (low confidence)
- Add `continue-epic` discovery map render with tier ordering (→ ◐ ✓ ○ ⊘), summary backfill, and convergence signal
- Add `workflow-bridge` inception-continuation handoff back to `/continue-epic`
- Handle imports in feature absorption flow with KB chunk rewriting under target identity
- Surface `imports_count` in `continue-feature` display
- Add `base_url` config support for OpenAI-compatible embedding providers (LM Studio, Ollama)

## [0.3.3] - 2026-05-09

🔧 Changed

- Skill authoring conventions (display, structural, file layout, navigation) extracted from CLAUDE.md into a standalone CONVENTIONS.md — CLAUDE.md now references it rather than inlining the full ruleset.
- Pending discussion topics menu now shows the source of each item (`[from research]` or `[from gap analysis]`) inline on the option rather than in a separate list above.

🐛 Fixed

- STOP gate override protection hardened across all workflow skills — "work without stopping" session instructions, system-reminders, hook-injected text, and `/loop` continuation hints no longer allow the agent to auto-answer a gate on the user's behalf.
- Stored manifest values (project defaults, prior preferences) are now explicitly excluded as justification for skipping a STOP gate — stored values are suggestions, not consent for the current run.
- After rendering a gate block the turn must end immediately; no further tool calls are permitted in the same turn before the user responds.

✨ Added

- New idea file documenting STOP gate override protection — includes root cause analysis of a real failure, the three concrete edits applied, and a sample failure transcript for future reference.

## [0.3.2] - 2026-04-30

🔧 Changed

- Auto mode in Claude Code's harness can no longer bypass workflow STOP gates or select menu options (including `a`/`auto`) — the only permitted skip mechanism is the manifest `auto` field, scoped to the specific gate and topic it was set on.

## [0.3.1] - 2026-04-28

✨ Added

- Perspective agents now operate as polarity pairs drawn from a fixed lens table — matching on decision keywords guarantees orthogonal, non-redundant angles rather than ad-hoc positions.
- Each perspective agent must restate the decision through its lens before arguing — a Problem Restate Gate that forces wrong-question detection before any tradeoff analysis begins.
- Synthesis now opens with an `Unresolved Questions` section so readers see what the council could not answer before what it concluded.
- Synthesis runs a framing check across perspective restatements and surfaces significant scope divergence as a `T1: Framing alignment` tension, ensuring wrong-question failures are caught before the user acts.

🗑️ Removed

- Dropped three deferred idea docs — Dynamic Discovery Engine, Loop-Based Surfacing Nudge, and Project Memory — along with their Phase 5 grouping in the ideas index.

## [0.3.0] - 2026-04-27

✨ Added

- Knowledge base — every completed research, discussion, investigation, and specification is automatically indexed into a local semantic-search store; phases query it as you work to surface prior decisions, rejected approaches, and cross-work-unit context without manual hunting.
- OpenAI embedding provider — configure `text-embedding-3-small` (or any OpenAI model) for hybrid vector + keyword search; stub/keyword-only mode (BM25) is available when no API key is provided.
- `knowledge setup` wizard — interactive first-run setup handles system config, credentials (stored at `~/.config/workflows/credentials.json`, mode 0600), project initialisation, and initial indexing in one flow.
- `knowledge query` — natural-language search across the store with `--boost:<field>` re-ranking, hard filters (`--work-unit`, `--phase`, `--topic`, `--work-type`), batch multi-term queries, and a two-step retrieval pattern that keeps context lean.
- `knowledge index`, `remove`, `compact`, `rebuild`, `status`, and `check` commands — full CLI for managing the store, with a pending-queue for transient failures and TTL-based decay that exempts specifications.
- All entry-point and processing skills now gate on `knowledge check` in Step 0 and index completed artifacts at phase conclusion — the knowledge base is live infrastructure, not an add-on.
- Migrations 036 and 037 backfill `completed_at` on completed work units so TTL-based compaction has dates to work with.
- Release script now runs `npm ci` and `npm run build` before tagging, committing the `knowledge.cjs` bundle when it changes — installed projects get a fresh bundle at every tagged release with no build step required.
- `--help` / `-h` / `help` subcommand added to the knowledge CLI — exits 0 so scripts can probe usage without treating help as a failure.

🔧 Changed

- Step 0 in all entry-point skills is now decomposed into numbered sub-steps (0.1 Casing Conventions, 0.2 Migrations, 0.3 Knowledge Check) with explicit routing arrows between them.
- Cross-cutting context in planning now uses a semantic KB query (`--work-type cross-cutting --phase specification`) instead of reading every completed spec file, so only genuinely relevant specs surface.
- `--work-unit` on `knowledge query` is now a hard filter (consistent with `--phase`, `--topic`, `--work-type`); proximity re-ranking is now expressed via `--boost:work-unit <name>` — cross-work-unit context is preserved by default.
- `manifest.cjs` exit codes now distinguish expected misses (exit 2) from real errors (exit 1) — knowledge-base helpers and callers can tell a "key not found" from a corrupt manifest without parsing stderr text.
- Corrupt project manifests now abort with a clear error rather than silently returning an empty object and clobbering all registered work units.
- Lock acquisition in the knowledge store is now async (event-loop-yielding sleep instead of a busy spin), and the timeout has been raised to 30 seconds.
- Store enumeration in `status` and `compact` is now paginated, replacing a fixed `limit: 100000` cap that silently truncated very large stores.
- `removeByFilter` passes `batchSize = ids.length` to Orama's `removeMultiple` so the returned count is accurate for batches larger than 1000.
- Migration test scripts 001–028 standardised to `set -euo pipefail`.

🐛 Fixed

- `knowledge index` with no arguments now runs bulk mode (discovers all unindexed completed artifacts) instead of printing usage and exiting 1.
- Empty and whitespace-only `knowledge query` terms are now rejected with a clear error instead of silently returning arbitrary chunks via Orama's wildcard behaviour.
- Bulk index now validates provider/dimension consistency before the per-file loop, preventing a silent "N already indexed" no-op when the config has drifted from the stored schema.
- Setup no longer writes `provider: openai` to disk before the API key is validated — a bad key no longer produces a misleading "provider/model changed, run rebuild" error on the next index.
- Partial-state recovery (store present, metadata absent) is now detected and surfaces a `knowledge rebuild` prompt instead of writing mismatched metadata.
- `knowledge status` orphan detection now resolves source file paths relative to the project root rather than `process.cwd()`, so invoking status from a subdirectory no longer reports every chunk as orphaned.
- OpenAI 401/403 responses now throw `AuthError` and bypass `withRetry` — a bad or expired API key no longer burns 7 seconds of backoff before surfacing.
- `cmdRebuild` now renames existing store and metadata to `.bak` before the bulk-index pass and restores them on failure, so a transient error (network outage, Ctrl-C) no longer leaves the user with no index.
- `pending_removals` was missing from the `writeMetadata` whitelist, causing it to be silently stripped on every metadata write — the field now round-trips correctly.

## [0.2.18] - 2026-04-14

✨ Added

- Cancel and reactivate individual topics within an epic — use `a`/`cancel` and `e`/`reactivate` from the epic menu to pause a topic without losing its history, restoring it later to its prior status.

🔧 Changed

- Cancelled topics are excluded from phase aggregation, gating flags, next-phase-ready logic, and discussion/specification entry discovery — they stay visible in the display but no longer block progress.
- Phase status headers now show `cancelled` alongside other counts when cancelled items are present.

## [0.2.17] - 2026-04-13

✨ Added

- Absorb a feature into an existing epic — the feature's discussion and research move into the epic as a new topic and the feature work unit is removed.

## [0.2.16] - 2026-04-13

✨ Added

- Import existing research files at phase start — choose `i`/`import` when starting a feature or epic to ingest files verbatim into the research phase without summarization or restructuring.

## [0.2.15] - 2026-04-12

🔧 Changed

- Discovery format output now includes a `=== GAP CACHE ===` section alongside the existing cache sections.

## [0.2.14] - 2026-04-12

✨ Added

- Discussion gap analysis for epics — after discussions complete, the system holistically reads all of them to surface cross-discussion themes, integration gaps, elevated-but-uncreated topics, and emergent concerns that research alone couldn't anticipate.
- Gap analysis topics appear in the epic menu and pending topics list alongside research-surfaced topics, with separate source labels and skip routing per origin.
- Knowledge base `index`, `query`, and `check` commands are now implemented — index workflow artifacts into the store, search with keyword or hybrid semantic mode, and verify readiness.
- `manifest resolve` command maps a dot-path (`work_unit.phase[.topic]`) to the artifact file path on disk, used by the knowledge CLI for artifact discovery.
- Two-level config system for the knowledge base — system config (`~/.config/workflows/config.json`) and project config (`.workflows/.knowledge/config.json`) merge with project values taking precedence.

🔧 Changed

- Re-indexing a file replaces its previous chunks rather than duplicating them, and preserves the `pending` retry queue in metadata across re-index operations.
- The refresh action in the discussion options menu now clears both the research analysis cache and the gap analysis cache, and routes back to the correct step depending on whether research exists.
- Pending topic counts in the epic menu and soft gate warnings now include topics from gap analysis alongside research-sourced topics.

## [0.2.13] - 2026-04-12

✨ Added

- New shared `background-agent-surfacing.md` protocol centralises how background-agent findings are presented — enforcing a two-phase announce-then-raise flow so findings are never dumped as walls of text.
- New shared `natural-breaks.md` reference defines when it is and isn't safe to interrupt the conversation with a background-agent result.
- Review and deep-dive agent output files now carry stable finding IDs (`F1`, `F2`, …) in both frontmatter and section headings — the surfacing protocol uses these IDs to track exactly which findings have been raised across turns.

🔧 Changed

- Final-review steps in research and discussion now raise one finding at a time via the shared protocol and bounce back to the session, rather than dumping all findings and forcing an immediate proceed/explore decision.
- Background-agent check-for-results sections in research and discussion session loops now delegate entirely to the shared surfacing protocol instead of surfacing findings inline.
- Review-agent trigger now blocks dispatch while any prior review is undrained (`status: incorporated` required), preventing stale analysis from overlapping with an in-progress findings conversation.
- Synthesis and perspective-agent files updated to use stable tension IDs (`T1`, `T2`, …) and the shared surfacing protocol for presenting synthesis findings.

## [0.2.12] - 2026-04-11

✨ Added

- Knowledge base subsystem — a new retrieval-augmented store backed by Orama + MsgPack that chunks, embeds, and indexes completed workflow artifacts so Claude can query prior work during future phases.
- Markdown chunking engine driven by per-phase JSON configs — splits workflow artifacts at H2/H3 boundaries, handles `own-chunk`/`skip`/`merge-up` special sections, and preserves content verbatim through merge operations.
- `StubProvider` embedding implementation with deterministic hash-based vectors — enables fully offline testing without an embedding API.
- Orama store layer with fulltext (BM25), vector, and hybrid search — includes metadata filtering, file-locking, atomic MsgPack persistence, and `metadata.json` tracking for provider/model/dimensions.
- `npm run build` pipeline using esbuild — bundles the knowledge CLI into a single committed `knowledge.cjs` file so AGNTC installs it from git tags with no build step required.
- `knowledge-repl.js` dev scratchpad — a Node REPL pre-loaded with a fresh in-memory store and fixture corpus for interactive exploration.
- Phase task files and implementation planning docs under `knowledge-base/`.

🔧 Changed

- Research and discussion conclusion steps now run a **document review** pass that reconciles the session conversation against the saved file to catch substance discussed but never captured — added as a mandatory step before the compliance check in both phases.
- `knowledge rebuild` confirmation changed from a yes/no prompt to a type-the-word-`rebuild` gate, matching the Terraform destroy / GitHub repo deletion pattern.
- Provider mismatch detection now also blocks `knowledge query` (not just `knowledge index`), since querying embeds the search term and a mismatch would produce garbage results or crash on dimension differences.
- Cancelled work-unit removal failures now surface a clear error with a manual recovery command rather than silently queuing for retry — the cancellation itself still completes.
- Memory decay boundary corrected to `<=` (chunks expire on their expiry date, not the day after).
- `KNOWLEDGE-BASE-DESIGN.md` moved to `knowledge-base/design.md`.

## [0.2.11] - 2026-04-07

✨ Added

- New `KNOWLEDGE-BASE-DESIGN.md` design document capturing the full architecture, decisions, and implementation plan for the upcoming RAG-based knowledge base feature — covering storage (Orama + MsgPack), phase-aware chunking, embedding providers, CLI commands, retrieval integration, memory decay, and a phased rollout plan.

## [0.2.10] - 2026-04-06

🔧 Changed

- Pending topics menu now lists each topic as a numbered option so you can start a discussion directly — no more two-step select-then-action flow.
- Skipping a pending topic now prompts you to name which topic to remove rather than acting on a pre-selected item.

## [0.2.9] - 2026-04-06

✨ Added

- Mandatory final gap review before concluding research or discussion phases — dispatches a fresh review agent if the session has progressed since the last one, with a choice to explore gaps or proceed with them noted.
- Epic dependency map view (`m`/`map` command) — shows a summary matrix and phase-by-phase tree of cross-phase progress across all pipelines in an epic, with insights for critical path, unassigned discussions, and blocked plans.
- Convergence diagnostic at review/fix cycle escalation thresholds — instead of a plain "escalating" message, shows resolved vs. recurring vs. new findings with a trend assessment (converging, stable, or diverging) and a root-cause hypothesis for recurring items.

🔧 Changed

- Epic menu restructured into numbered items (topic-targeting actions) and lettered command options (`s`/`spec`, `d`/`discuss`, `p`/`pending`, `r`/`research`, `c`/`completed`) — the recommended action always appears first regardless of section.
- Review agent dispatch in research and discussion sessions is now a mandatory checkpoint after every commit, not an optional consideration — the session loop blocks responding to the user until the dispatch check is complete.
- Fix tracking cache is persisted across attempts and cleared per task at start, giving the convergence diagnostic the data it needs to classify recurring vs. new issues.
- Specification sources stored in object format are now normalised to arrays in the epic discovery script, fixing unaccounted-discussion tracking and format output for older manifests.

## [0.2.8] - 2026-04-05

✨ Added

- Specification review findings now capture a **Current** field for Enhancement findings, enabling before/after comparison when resurfacing changes.
- Plan review findings now show inline diffs (with 2 lines of context) for task-level changes, and a `v`/`view full` option to expand the full content on demand.
- Specification review findings now show inline diffs for Enhancement findings that include a Current field, with the same `v`/`view full` escape hatch.

🔧 Changed

- Resurfacing already-logged specification topics during extraction now presents changes as a focused diff view rather than re-presenting the full updated topic — with `y`/`view full`/feedback options inline.
- After user feedback on a plan or spec review finding, the finding is re-presented in its original format (diff or full) rather than always showing full content.

## [0.2.7] - 2026-04-04

✨ Added

- Discussion entry now offers a `f`/`fresh` shortcut to start a topic not derived from research, and a `b`/`back` shortcut to return to the epic menu.

🔧 Changed

- Item-level statuses throughout the UI now use square brackets `[term]` instead of parentheses `(term)` — parentheses are reserved for phase-level count summaries like `(3 completed, 1 pending)`.
- Phase headers in the epic state display now include a count summary — e.g., `Discussion (3 completed, 1 pending)`.
- Tree connectors in item lists now use proper `├─` / `└─` grammar instead of `└─` for every item.
- Advisory and gating callouts inside code blocks are now prefixed with `⚑` and indented, visually separating them from data lines.
- Planning items in the epic display now show format separated by a middle dot — `[in-progress] · linear` — instead of brackets after status.

## [0.2.6] - 2026-04-03

🔧 Changed

- Migration is skipped when already run earlier in the same conversation — resuming any work type no longer re-runs migrations redundantly.
- All entry skills now explicitly instruct the model to continue after migration completes rather than stopping, preventing a common stall after a no-op migration run.

## [0.2.5] - 2026-04-03

✨ Added

- Quick-fix work type is now fully represented in the Workflow Explorer — sidebar navigation, pipeline overview, and phase timeline all include `/start-quickfix`, `/continue-quickfix`, and the Scoping phase.
- Research and discussion background agents (review, deep-dive, perspective, synthesis) are now browsable in the Explorer with flowcharts and descriptions.
- `status` and `view-plan` utility commands are now linked in the Explorer sidebar.

🔧 Changed

- Selection menus across all work types now use `- **`N`** —` formatting for numbered items, giving them a unified visual style with command options — prompts no longer say "enter number".
- Discussion topic display condenses each research topic's summary to a single line and unifies topics and standalone discussions into one numbered list, simplifying how you pick what to discuss next.

## [0.2.4] - 2026-04-03

✨ Added

- Research phase now runs two background agents — a periodic review agent that scans for coverage gaps and unvalidated assumptions, and a deep-dive agent that investigates independent threads (competitor analysis, API feasibility, market landscape) in parallel while the main conversation continues.
- Two new agent definitions ship with the system: `workflow-research-review` and `workflow-research-deep-dive`, bringing the total specialized agent count to 23.
- Epic dashboard now surfaces pending discussion topics identified during research under the Discussion heading, and recommendations account for them — specification is not suggested while pending topics remain.
- Investigation phase gains an optional synthesis agent (`workflow-investigation-synthesis`) that independently traces code, validates the root cause hypothesis, checks symptom coverage, and explores alternative explanations before findings review.
- Workflow Explorer updated with full flowcharts for the quick-fix pipeline: `start-quickfix`, `continue-quickfix`, the scoping phase entry, and the scoping processing skill — alongside the new investigation synthesis agent.

## [0.2.3] - 2026-04-02

✨ Added

- Review findings are now categorized as quick-fixes, ideas, or bugs — non-blocking notes are tagged by type so reviewers can act on them without conflating severity with category.
- Surface non-blocking recommendations directly to the inbox from the review verdict screen — select by number, and each item is written as a ready-to-promote inbox file.
- Discussion skill now documents background agent dispatch — review, perspective, and synthesis agents are explicitly part of the session loop, with convergence detection and topic elevation for epics.

🔧 Changed

- Review report template splits Recommendations into three subsections (`### Quick-fixes`, `### Ideas`, `### Bugs`), with items numbered sequentially across all categories.
- Epic dashboard "Stop here" option removed from the standing menu — use `/workflow-start` to resume at any time.
- "Start new discussion topic" menu item now shows `(from research)` when research exists, clarifying the source of pending topics.
- Epic dashboard key display indented consistently to align with surrounding code block content.
- Workflow Explorer discussion flowchart updated to reflect the agent-assisted session loop with convergence and elevation paths.
- Workflow Explorer planning flowchart updated to show cycle management and re-loop gate between integrity review and sign-off.

## [0.2.2] - 2026-04-02

✨ Added

- Research analysis now tracks surfaced discussion topics in the manifest — the epic menu shows how many are pending and offers a "Manage Pending" screen to discuss or skip them one by one.
- A soft gate warns before starting specification if research-identified topics have not yet been discussed.
- Manifest CLI gains a `pull` command to remove the first occurrence of a value from an array field at work-unit, phase, or topic level.

🔧 Changed

- Research analysis instructions restructured into labeled steps (A–E) with explicit guidance to prefer fewer, coarser discussion topics over fine-grained per-theme splits.
- Discussion entry display labels topics with no discussion as "pending from research" instead of "(no discussion)".
- Soft gate messages are now self-contained sentences; count prefixes are composed into the message rather than prepended by the display template.

## [0.2.1] - 2026-03-31

✨ Added

- Phase title boxes — bullet-bordered frames (`●──…──●`) replace plain text headers across all skills, giving each skill invocation a clear top-level anchor.
- Step markers — em-dash progress indicators (`── Step Name ──────`) appear at every step boundary in every skill, labelling Claude's visible activity even when no explicit output follows.
- Sub-step markers — lighter dot-framed indicators (`·· Sub-step ··`) for stages within a step.
- Signpost blockquotes — markdown blockquotes appear after phase titles, before menus, and at phase transitions to explain what's happening and why.
- Workflow banner upgrade — the `/workflow-start` ASCII art banner now uses the bullet-border convention, widened to fit the art.
- Context-setting blurbs added to research/discussion routing menus — a short signpost now explains the difference between research and discussion before asking the user to choose.
- Work-type menu descriptions now include the full pipeline sequence so users can see exactly what each work type entails before selecting.

🔧 Changed

- All `Specification Overview`, `Discussion Overview`, `Workflow Overview`, `Manage`, `Inbox`, and similar status displays now open with a phase title box instead of a plain first line.
- Old `Output Formatting` sections (which instructed `── ── ── ── ──` separators) removed from all process skills; step markers embedded directly at each step boundary replace them.
- Spacing rules updated: one blank line after the closing phase title border, no `---` separators between sequential code blocks.
- Empty-state and active-work menu option labels now show the pipeline steps inline rather than a short description phrase.
- Scoping `write-tasks` reference now sets `external_id` at the plan level in addition to per-task entries, and clarifies where both IDs come from.

## [0.2.0] - 2026-03-29

✨ Added

- New `quick-fix` work type for trivially scoped mechanical changes (find-and-replace, API renames, syntax updates) — follows a three-phase Scoping → Implementation → Review pipeline.
- `/start-quickfix` and `/continue-quickfix` entry-point skills to begin and resume quick-fix work.
- `/workflow-log-quickfix` capture skill to log quick-fixes to the inbox for later promotion.
- Scoping phase collapses context gathering, specification, and planning into a single pass — producing 1-2 tasks directly without agents or review cycles.
- Complexity check during scoping automatically promotes to feature or bugfix if the change turns out to be more involved than expected.
- Verification workflow for quick-fix implementation — baseline tests before the change, systematic application, regression check after — replacing TDD for mechanical changes.
- Quick-fix inbox category at `.workflows/.inbox/quickfixes/` with full support in `/workflow-start` for promotion, archival, and restore.

🔧 Changed

- Implementation task executor and reviewer now support both TDD and verification workflow modes, dispatching based on work type.
- `workflow-start` dashboard, empty state, and manage menu now surface quick-fix work units alongside features, bugfixes, and epics.
- Manifest CLI now accepts `quick-fix` as a valid work type and `scoping` as a valid phase with `in-progress`/`completed` statuses.
- Pipeline completion for feature, bugfix, and quick-fix all offer early completion after implementation (skip review).
- Idea for routing review agents to Codex when available added to the project ideas backlog.

## [0.1.5] - 2026-03-28

✨ Added

- Discussion phase now has a live Discussion Map that tracks subtopics through `pending → exploring → converging → decided` states, giving you a real-time picture of what's settled and what's still open.
- Subtopics can be elevated to sibling discussion topics when they grow beyond the scope of the current discussion — Claude detects this and prompts you to promote them (epic work types only).
- Convergence is now detected automatically when all subtopics reach `decided`, offering a natural conclusion prompt rather than requiring manual wrap-up.

🔧 Changed

- Discussion sessions follow organic conversation flow rather than a rigid question-by-question checklist — threads branch, converge, and circle back naturally while the Discussion Map maintains coverage.
- Background review and perspective agents now feed findings back as `pending` Discussion Map subtopics instead of appending to a flat questions list.
- Context-refresh recovery now renders the current Discussion Map state before asking you to confirm position, so you can orient immediately.
- When concluding with unresolved subtopics, Claude shows which items are still `pending` or `exploring` and lets you proceed anyway or continue — unresolved items are recorded in the Summary's Open Threads section.
- The discussion file template replaces the `## Questions` checklist with a `## Discussion Map` section and structured subtopic documentation.
- Tick is now listed first in the plan output format ordering, reflecting it as the primary option.

## [0.1.4] - 2026-03-28

✨ Added

- Investigation synthesis agent — an independent agent validates root cause hypotheses by tracing code fresh, catching flawed reasoning before it propagates into the fix.
- Synthesis gaps surface in the findings review — if the synthesis agent identifies issues, they appear alongside the root cause summary so the user can weigh them before proceeding.

🔧 Changed

- Investigation phase gains a new Step 5 for root cause validation before the existing findings review, shifting the compliance check and conclusion to Steps 7 and 8.
- Agent count rises from 17 to 21, with discussion and investigation now each contributing dedicated subagents for review, perspective, synthesis, and root cause validation.

## [0.1.3] - 2026-03-28

✨ Added

- Background review agent dispatches during discussion sessions to identify gaps, shallow coverage, and missing edge cases — findings surface as practical questions in the discussion.
- Parallel perspective agents argue for competing technical approaches when a decision has genuine ambiguity, followed by a synthesis agent that maps tradeoffs and decision criteria without picking a winner.
- Three new agent definitions (`workflow-discussion-review`, `workflow-discussion-perspective`, `workflow-discussion-synthesis`) in a new `agents/` directory.

🔧 Changed

- Discussion session loop now checks for completed agent results at each natural break and prompts to wait or proceed when agents are still in flight at conclusion time.

## [0.1.2] - 2026-03-25

✨ Added

- All 7 processing skills now run a compliance self-check before concluding — the model re-reads its own instructions and audits the session for skipped steps, manifest errors, and artifact correctness, surfacing any significant issues before the phase closes.

## [0.1.1] - 2026-03-25

✨ Added

- New `ideas/` directory with 13 sequenced improvement proposals — covering quality gates, discussion evolution, UX visibility, implementation improvements, and infrastructure changes.

🔧 Changed

- Review resume flow now checks actual coverage before prompting — shows unreviewed task count and offers targeted continue vs full restart, rather than a generic continue/restart choice.
- Review initialization logic inlined directly into the skill, removing the separate `initialize-review.md` reference file.
- Task filter in `invoke-task-verifiers` now keys off `unreviewed_tasks` being set rather than a `review_mode` string, simplifying the branching logic.
- Implementation skill and task loop now explicitly enforce that the analysis loop runs after every task loop completion, not just the first pass.
- All entry-point and continue skills now include an explicit `→ Proceed to Step 1` navigation after migration, removing implicit flow-through.
- Skip-step parentheticals removed from navigation directives — `→ Proceed to Step N` is now used without annotations.

## [0.1.0] - 2026-03-22

Initial release.

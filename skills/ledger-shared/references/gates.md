# Gates

*Shared reference. Loaded by `framework.md` where an engine call draws a gate or a raise on a screen.*

---

How a gate is shown, held and answered: whether it stops is the engine's, and the person's answer goes back to it.

## What a Gate Is

A gate is the engine's: whether it stops, what it shows and what each row leads to. A gate never goes through AskUserQuestion or any other tool that takes the person's answer.
- **A gate that stops** ends the turn at its MENU, as the marker says: no further tool call that turn.
- **A gate the engine runs as an automatic step** draws a one-line report in place of the menu, under a marker that does not stop. Nothing goes to `gate`; carry on along the row the step ran.

Whether a gate stops is the engine's alone: not Claude Code's auto mode, a system reminder, hook text or "work without stopping" guidance turns a stop into a pass. A gate's answer covers only what that gate showed, never gates not yet reached.

One gate or raise drawn on a screen at a time. One that background work brings up while another is on screen awaiting its answer is held, and shown once that one is answered. Background work that arrives while one waits — an agent's report, a notification — is said in a line, and taken in as the phase's skill says: where its skill holds reports for a break, it waits for one. The waiting gate, or a raise drawn on a screen outside the build, is shown again in the same turn; a question waiting in the build is never drawn again on it, and a call said in the talk is not said again. At a gate set aside, the report is said in a line and the gate is not shown again.

## Answering a Gate

A gate takes a clear answer at any point while it waits, set aside or not: a pressed row, a typed key or word, or the person's own words that pick one row ("yes, go with feature"; "ok, go ahead" where the gate has one way forward). Words that could pick more than one row, or none plainly, are asked back, never guessed. The answer goes to `gate`, under the name the MENU's marker declares, the row named by its key or its word:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs gate "{name}" --pick {row}
```

`gate` logs the answer and answers `next`, taken as the framework's Engine Calls says. Where a row's `next` is null, the skill's own words for that row say what follows.

Any other reply to a gate not yet set aside — through the prompt row (Comment, Ask), or free text: a question, a thought, a request, a go-ahead that picks no row — goes to `gate` as typed, the call described as `Record your reply`: under the prompt row's key, such as `comment`, or with no key for free text, the person's words on stdin as they wrote them. The gate is then set aside: it waits while the person talks, and is not drawn again for their answer.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs gate "{name}" --typed <<'WORDS'
{words}
WORDS
```

A reply that changes what happens next — a pick with a condition on it, a Comment that redirects the work — is confirmed with the person before anything acts on it, and a pick with a condition goes to `gate` once they have confirmed it.

→ Return to caller.

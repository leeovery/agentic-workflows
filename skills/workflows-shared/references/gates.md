# Answering a Gate

*Shared reference. Loaded by `framework.md` where the person replies while a gate waits.*

---

How the person's reply to a waiting gate goes back to the engine: an answer that picks a row, and any other reply, a question among them, recorded as typed.

A gate takes a clear answer at any point while it waits, set aside or not: a pressed row, a typed key or word, or the person's own words that pick one row ("yes, go with feature"; "ok, go ahead" where the gate has one way forward). Words that could pick more than one row, or none plainly, are asked back, never guessed. The answer goes to `gate`, under the name the MENU's marker declares, the row named by its key or its word:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs gate "{name}" --pick {row}
```

`gate` logs the answer and answers `next`, taken as the framework's Engine Calls says. Where a row's `next` is null, the skill's own words for that row say what follows.

Any other reply to a gate not yet set aside — through the prompt row (Comment, Ask), or free text: a question, a thought, a request, a go-ahead that picks no row — goes to `gate` as typed, the call described as `Record your reply`: under the prompt row's key, such as `comment`, or with no key for free text, the person's words on stdin as they wrote them. The gate is then set aside: it waits while the person talks, and is not drawn again for their answer.

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs gate "{name}" --typed <<'WORDS'
{words}
WORDS
```

A reply that changes what happens next — a pick with a condition on it, a Comment that redirects the work — is confirmed with the person before anything acts on it, and a pick with a condition goes to `gate` once they have confirmed it.

→ Return to caller.

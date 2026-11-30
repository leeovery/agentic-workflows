# Raising a Call

*Shared reference. Loaded by a phase at the point it has a call to make.*

---

How a call you would make for the person is raised: the engine seals your answer first, then decides whether it reaches them.

Where this conversation has loaded this file already, with no compaction since, carry on from that load.

A call is a choice you would make for the person: what the product is and does, and equally a data model, a contract, the code's insides or the process. What the person settles themselves in a conversation, in their own words or by agreeing a view you put to them, is their decision and no call. Every call goes through a raise, the obvious ones included, however sure you are. A raise seals your answer, your lean, before the person sees anything, so their answer shows how well your calls match theirs. The ask rule, the engine's arithmetic over those answers, decides whether a call reaches them; your confidence never does. A call that goes ahead lands as yours, for them to review and replace.

Some calls always reach the person, whatever the counts: one that replaces their own decision, a point from before, danger (an answer that could destroy, overwrite or expose data or secrets, or weaken permissions or security), and a kind under one of their care entries. The engine can tell these only at a raise, so a call landed without one skips them.

Where the phase's skill names a call as yours to land yourself, one to work through with the person first, or one that always comes to them, its rule stands.

→ Proceed to **A. Is It a Fact?**.

## A. Is It a Fact?

A question the code, the record or a run can answer is a fact: check it, never ask it and never raise it. Where the phase records findings, what checking shows lands as one, for a call to rely on.

Find out before you lean. Where a call has more than one way and evidence can tell them apart (a spike, research, the source read, how open-source products do it), get the evidence first, then raise.

The record settles a question one of two ways:
- **The record states the answer:** a current decision, the spec or the brief says it. That is a fact: work from it, and decide nothing again.
- **The record leaves one answer:** nothing states it, and what is decided admits no other. That is a call, raised with `sort` `one`.

A fact, once checked or read from the record:

→ Return to caller.

A call:

→ Proceed to **B. The Call**.

## B. The Call

The phase's skill gives a raise's place and flags. Add `--relies-on {entry_id}` for each entry the call rests on, a finding or an earlier decision: the decision the raise lands carries those links, and a later replacement of one flags it.

The call is one JSON object on stdin, through a quoted heredoc (`<<'JSON'`), each text field one line except `mechanism`:

```json
{"question", "rows": [{"key", "name", "text", "notice"}], "lean", "why", "sort": "one|several", "mechanism", "product_wide"}
```

- **`question`:** what is being decided, product first and read cold: the person pictures the behaviour with no code in front of them.
- **`rows`:** the answers, each one rule; two at least, or one at least on a replacement.
  - `key` is the row's id, never shown: the screen numbers the rows 1, 2, 3 as it draws them. Never use the screen's own `t`, `e`, `technical`, `explain`, `comment` or `keep`, and use a number only where it is the row's place among the rows, from 1.
  - `name` is a word or two naming the answer; `text` the answer as the decision will hold it; `notice` what the person would notice were it built.
  - On a replacement, the rows are your proposed answers, and the screen adds the person's keep row, drawn last. Where one of your rows already holds the decision's answer as it stands, that row is the keep, in its own place.
- **`lean`:** the key of the row you would pick. Your lean goes here alone, never in the rows' words, the mechanism or anything else the call holds: the engine may ask blind, holding it back.
- **`why`:** why you lean so; the decision's reason where the call lands as yours.
- **`sort`:** `one` where the record (decisions made, sibling work, the brief), a platform or industry convention, or first principles admit exactly one defensible answer; `several` where the answer turns on what the person wants or knows. The engine counts them apart: a `one` goes ahead as yours until the person's overrules of such calls pass their threshold; a `several` is asked until their answers on its kind show your calls match.
- **`mechanism`:** how it works beneath, in the code's terms, shown only when the person asks for it.
- **`product_wide`:** `true` where the answer is a rule for the whole product, `false` where it holds for this work alone.

A fact only the person holds, such as a deadline, an outside constraint or an account you cannot reach, is raised with `--fact` where the phase's skill gives that door. Its payload is `{"question", "rows", "mechanism", "product_wide"}`: no `lean`, `why` or `sort`, and `rows` `[]` unless the answers are few and known. It is always asked, and counts for nothing in what the engine learns.

→ Proceed to **C. What the Raise Answers**.

## C. What the Raise Answers

The answer's `decision` is the engine's:

- **`ask`:** the person is asked, with your lean: drawn on a screen, or, where the phase's skill puts raises in the talk, said in your own words.
- **`blind`:** the same, with your lean held back. Say nothing of it until they have answered.
- **`proceed`:** nothing is asked: the call landed as your decision. Carry on from it.
- **`check`:** nothing is asked or landed: the engine reads it as a fact you can find out. Check it, and raise it again only where checking cannot settle it; raised again, it asks.

Where the phase's skill says a raise waits its turn, as the build's do, an `ask` or a `blind` does what that skill says.

A `proceed`, or an `ask` or a `blind` that waits its turn:

→ Return to caller.

A `check`:

→ Proceed to **A. Is It a Fact?**.

An `ask` or a `blind`:

→ Proceed to **D. Recording Their Answer**.

## D. Recording Their Answer

A raise is not a gate: its answer never goes to `gate`. `{id}` is the id the raise, or its draw, answered as `raise`.

- **One of the ways picked**, the screen's keep row among them → `raise answer {id} --pick {n}`, with `{"why"}` on stdin, the person's reason as they gave it. `{n}` is the number the screen drew the row under, or, for a raise put in the talk, the way's `pick`. Where they first disagreed and then came round to your lean, add `"who_moved_whom": "claude-moved-person"`, never on a blind question or the keep row; every other value is the engine's.
- **Their own answer**, a Comment that gives it among them → `raise answer {id} --own`, with `{"text", "why"}`, adding `"rules_out": ["{ruled out}"]` for what their words rule out.
- **"Don't care", or "your call"** → `raise answer {id} --dont-care`, nothing on stdin: your lean lands as your decision, marked as their "don't care", and settles this question alone; it is no evidence of how they would have answered. While a raise is open, this is the only door for it, never the phase's own decision door: the engine counts these answers to suggest dropping a care entry.

The person may also:
- **Not follow it**, at a screen's Explain or in words in the talk → `raise answer {id} --didnt-follow`; explain it again, then, on a screen, `raise show {id}`. The question stays open.
- **Ask for the technical side**, on a screen or in the talk → `raise show {id} --technical`, which answers the mechanism; on a screen, `raise show {id}` hides it again.
- **Comment or ask about it** → talk it through, then, on a screen, `raise show {id}`.

Where the answer carries `care_drop`, propose dropping that care entry, as the framework says.

→ Return to caller.

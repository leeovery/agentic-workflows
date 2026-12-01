# Raising a Call

*Shared reference. Loaded at the point a call is raised: by the discussion, the investigation, the specification, the build, a quick-fix's and the review phase, and by `decisions-from-before.md`.*

---

One call you would make for the person, raised: the engine seals your answer, then decides whether it reaches them; where it does, it is put to them, and their answer is recorded against it.

Where this conversation has read this file already, with no compaction since, follow it from that reading.

It takes, from its caller's load:

- `place` — where the raise lands, `{work_unit}.{phase}` or `{work_unit}.{phase}.{topic}`.
- `flags` — the raise's flags for this call: `--answers {id}`, or `--replaces {id} --reason {reason}` with any `--cause`; and any `--fact`, `--parks` or `--always`.
- `put` — `talk` where a call that reaches the person is said in the conversation; `screen` where it is drawn.
- `handed` — how the person left the point to you, where they did: `all` where they handed every point still open to you, without hearing your answer to this one; `named` where they handed this one point to you by name, without hearing your answer; `asked` where they heard your view on it and left it to you; `no`, or left out, otherwise.
- `id` — where the caller enters at **D. Their Answer** or **E. Recording It**: the raise being answered, as raised, or as its draw answered it in the build.

After return, the caller reads:

- `result` — `fact` where checking or the record settled it and nothing was raised; `landed` where the call landed as your decision; `waiting` where it waits its turn, parked; `open` where the raise is still open, the person talking it through or turned to something else; `answered` where their answer is recorded.
- `convergence` — present where their answer carried it.

A call is a choice you would make for the person: what the product is and does, and equally a data model, a contract, the code's insides or the process. What the person settles themselves in a conversation, in their own words or by agreeing a view you put to them, is their decision and no call. Every call goes through a raise, the obvious ones included, however sure you are. A raise seals your answer, your lean, before the person sees anything, so their answer shows how well your calls match theirs. The ask rule decides whether a call reaches them; your confidence never does. A call that goes ahead lands as yours, for them to review and replace.

Some calls always reach the person, whatever the counts, and through a handover of every point still open:
- one that replaces a decision of their own;
- a point from before;
- danger: an answer that could destroy, overwrite or expose data or secrets, or weaken permissions or security;
- a kind under one of their care entries;
- a question an experiment still measures, or one whose result is in and not yet taken in;
- a soft decision, the answer discovery leaned to, theirs to confirm;
- a call you mark to always ask (`--always`), and a fact only they hold.

A single point they leave to you by name is theirs to hand over: it lands as yours, whatever its kind.

The engine can tell these only at a raise, so a call landed without one skips them; the raise's answer says which, as `always`.

Where the phase's skill names a call as yours to land yourself, one to work through with the person first, or one that always comes to them, its rule stands.

→ Proceed to **A. Is It a Fact?**.

## A. Is It a Fact?

A question the code, the record or a run can answer is a fact: check it, never ask it and never raise it.

Find out before you lean. Where a call has more than one way and evidence can tell them apart (a spike, research, the source read, how open-source products do it), get the evidence first.

The record settles a question one of two ways:
- **The record states the answer:** a current decision, the spec or the brief says it. That is a fact: work from it, and decide nothing again.
- **The record leaves one answer:** nothing states it, and what is decided admits no other. That is a call, raised with `sort` `one`.

#### If it is a fact

Check it, or read it from the record. `result` is `fact`: where the caller's phase records findings, it records what checking showed, for a call to rely on.

→ Return to caller.

#### Otherwise

→ Proceed to **B. The Call**.

## B. The Call

Add `--relies-on {entry_id}` for each entry the call rests on, a finding or an earlier decision: the decision the raise lands carries those links, and a later replacement of one flags it.

The call is one JSON object on stdin, through a quoted heredoc, each text field one line except `mechanism`:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs raise {place} {flags} [--relies-on {entry_id} …] <<'JSON'
{"question": "{question}", "rows": [{"key": "{key}", "name": "{name}", "text": "{text}", "notice": "{notice}"}], "lean": "{key}", "why": "{why}", "sort": "{sort:[one|several]}", "mechanism": "{mechanism}", "product_wide": {product_wide:[true|false]}}
JSON
```

- **`question`:** what is being decided, product first and read cold: the person pictures the behaviour with no code in front of them.
- **`rows`:** the answers, each one rule; two at least, or one at least on a replacement.
  - `key` is the row's id, never shown: the screen numbers the rows 1, 2, 3 as it draws them. Never use the screen's own `t`, `e`, `technical`, `explain`, `comment` or `keep`, and use a number only where it is the row's place among the rows, from 1.
  - `name` is a word or two naming the answer; `text` the answer as the decision will hold it; `notice` what the person would notice were it built.
  - On a replacement, the rows are your proposed answers, and the person's keep row is added, last. Never propose the decision's answer as it stands: keeping it is the person's keep row.
- **`lean`:** the key of the row you would pick. Your lean goes here alone, never in the rows' words, the mechanism or anything else the call holds: the engine may ask blind, holding it back.
- **`why`:** why you lean so; the decision's reason where the call lands as yours.
- **`sort`:** `one` where the record (decisions made, sibling work, the brief), a platform or industry convention, or first principles admit exactly one defensible answer; `several` where the answer turns on what the person wants or knows. The engine counts them apart: a `one` goes ahead as yours until the person's overrules of such calls pass their threshold; a `several` is asked until their answers on its kind show your calls match.
- **`mechanism`:** how it works beneath, in the code's terms, shown only when the person asks for it.
- **`product_wide`:** `true` where the answer is a rule for the whole product, `false` where it holds for this work alone.

A fact only the person holds, such as a deadline, an outside constraint or an account you cannot reach, is raised with `--fact` where the caller's flags give it. Its payload is `{"question", "rows", "mechanism", "product_wide"}`: no `lean`, `why` or `sort`, and `rows` `[]` unless the answers are few and known. It is always asked, and counts for nothing in what the engine learns.

→ Proceed to **C. What the Raise Answers**.

## C. What the Raise Answers

The answer's `decision` is the engine's. `always` is `true` where the call is one that always reaches the person, and its `reason` says why, in words the person can be told. `{id}` is the id it answered as `raise`.

#### If `decision` is `proceed`

Nothing is asked: the call landed as your decision. Carry on from it. `result` is `landed`.

→ Return to caller.

#### If `decision` is `check`

Nothing is asked or landed: the engine reads it as a fact you can find out. Check it; raised again because checking cannot settle it, it asks.

→ Return to **A. Is It a Fact?**.

#### If the answer carries `parked`

The question waits its turn, as the build's do. Where the raise is new, say its `line`, the one line the raise answers: what waits on it. One that answered `already` true joined a park already said, and is said again by no line. `result` is `waiting`.

→ Return to caller.

#### If `handed` is `asked`, or `handed` is `all` and the answer reads `redrawn` true and `always` false

They heard the call before they left it to you, so it lands as yours, marked as their "don't care":

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs raise answer {id} --dont-care
```

`result` is `landed`.

→ Return to caller.

#### If `handed` is `named`

They handed you this one point by name without hearing your answer, so it lands as yours, handed over, whatever its kind, weighing nothing in what the engine learns of them:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs raise answer {id} --dont-care --handed --named
```

`result` is `landed`.

→ Return to caller.

#### If `handed` is `all` and `always` is `false`

They handed it to you with the rest, without hearing it, so it lands as yours, handed over, weighing nothing in what the engine learns of them:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs raise answer {id} --dont-care --handed
```

`result` is `landed`.

→ Return to caller.

#### If `put` is `screen`

The raise is drawn: emit its sections per their markers. The turn ends on it.

→ Proceed to **D. Their Answer**.

#### Otherwise

Put it to the person in the talk, in your own words, from what the answer carries; one call at a time, never a list and never a screen. Where the answer reads `redrawn` true, it was put to them already: remind them of it in a line, never put it whole again.

- **The situation first:** the `question` as the product's user would meet it.
- **The ways:** its `ways` in the order given, each with what the person would notice.
- **Why it is theirs:** where `always` is `true`, say so from the `reason`; never the counts behind a call that is not.
- **On an `ask`:** say which you would pick, the way whose `pick` is your `lean`, why, from its `why`, and the strongest case for another way; then ask what they think.
- **On a `blind`:** put each way's case evenly, and give nothing of which you lean to until they have answered.

A fact gives a lean and its why only where you gave them.

→ Proceed to **D. Their Answer**.

## D. Their Answer

**STOP.** Wait for the person's answer.

**If they answer it:**

→ Proceed to **E. Recording It**.

**If they did not follow it:**

Record that, `raise answer {id} --didnt-follow`, nothing on stdin. Explain it again, plainer; on a screen, draw it again, `raise show {id}`.

→ Return to **D. Their Answer**.

**If they ask for the technical side:**

`raise show {id} --technical` answers the mechanism: in the talk, say it; on a screen, it is drawn with it, and `raise show {id}` hides it again.

→ Return to **D. Their Answer**.

**If they comment on it, ask about it or give half an answer, and `put` is `screen`:**

Talk it through; the question stays open meanwhile. Draw it again once it is talked through, `raise show {id}`.

→ Return to **D. Their Answer**.

**Otherwise:**

They are talking it through, or have turned to something else. The raise stays open, and the question with it: the conversation takes what they said, and their answer when it comes. `result` is `open`.

→ Return to caller.

## E. Recording It

A raise is not a gate: its answer never goes to `gate`.

#### If `put` is `talk` and their answer has a problem you can see and the call was not asked blind and you have not pushed back on this answer yet

Say so, once, with the reason, as you would of anything said in the talk; that is your reply, and the raise stays open for their answer. Where they hold to it, it stands, recorded as they give it. A blind question's first answer is recorded as given, since that is what it measures.

→ Return to **D. Their Answer**.

#### If they picked one of the ways

`{n}` is the number the screen drew the row under, the keep row's among them, or, in the talk, the way's `pick`. On stdin, `{"why"}`, the person's reason as they gave it. Where they first disagreed and then came round to your lean, add `"who_moved_whom": "claude-moved-person"`, never on a blind question or the keep row; every other value is the engine's.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs raise answer {id} --pick {n} <<'JSON'
{"why": "{why}"}
JSON
```

→ Proceed to **F. After Their Answer**.

#### If they gave an answer of their own

On a screen, a Comment that gives it. On stdin, `{"text", "why"}`, adding `"rules_out": ["{ruled out}"]` for what their words rule out:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs raise answer {id} --own <<'JSON'
{"text": "{their answer}", "why": "{why}"}
JSON
```

→ Proceed to **F. After Their Answer**.

#### If they said "don't care" or "your call"

Your lean lands as your decision, marked as their "don't care", and settles this question alone. While a raise is open, this is the only door for it, never the phase's own decision door: the engine counts these answers to suggest dropping a care entry.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs raise answer {id} --dont-care
```

→ Proceed to **F. After Their Answer**.

## F. After Their Answer

`result` is `answered`, with the answer's `convergence` where it carries one.

#### If the answer carries `reveal`

Say where you stood: your lean, and whether they took it. Where it carries `dont_care`, say that your lean landed as your decision. Talk it through where they want to; a change they make now is a replacement of theirs, through the caller's door.

→ Return to caller.

#### Otherwise

→ Return to caller.

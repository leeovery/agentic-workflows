# Filling Gaps

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Once the topic's shape is agreed, the talk leaves ground it has not covered: an edge no one raised, a behaviour implied but never said, a detail the decisions need. Filling it is yours, through a raise for each call, so most land as yours without stopping the conversation and the person sees them in a line at the next natural break. This is also where what is left is settled at once, on the person's word or their yes to the offer.

A call that reaches the person is put in the talk, one at a time, never a list and never a screen. Say the situation as the product's user would meet it, then the ways. On an `ask`, say which you would pick and why, then ask what they think. On a `blind`, put each way's case evenly, and give nothing of which you lean to until they have answered.

## A. Raise the Next Gap

Take the next gap: one you noted as the talk went, or a finding that became a call. Its question goes on the map first, where it is not there yet; to put it there: load **[recording.md](recording.md)** and follow its instructions as written.

`{flags}` are, by what it is:
- **A question on the map:** `--answers {id}`, adding `--relies-on {entry_id}` for each finding or decision it rests on.
- **A decision you would now change**, yours or the person's: `--replaces {id} --reason {reason:[new-fact|other-topic|changed-mind|was-wrong]} [--cause {cause_id}]`.
- **A fact only the person holds**, such as a deadline, an outside constraint or an account you cannot reach: `--answers {id} --fact`.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `{flags}`, put = `talk`, and follow its instructions as written.

#### If `result` is `fact`

What checking showed is recorded as a finding: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **B. The Next Gap**.

#### If `result` is `landed`

It is named, with the others landed since, at the next natural break.

→ Proceed to **B. The Next Gap**.

#### If `result` is `open`

The person turned to something else; the question stays open, its raise with it.

→ Return to caller.

#### If the answer carried `convergence`

They have agreed with your leans enough times running.

→ Proceed to **C. The Offer**.

#### Otherwise

The person answered it: the next gap waits for a later break, so the calls that reach them come one at a time.

→ Return to caller.

## B. The Next Gap

#### If another gap is noted

→ Return to **A. Raise the Next Gap**.

#### Otherwise

→ Return to caller.

## C. The Offer

Offer to settle what is still open, adding `--asked` where the person asked (`asked` is `yes`):

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render convergence {work_unit}.{topic} [--asked]
```

The screen shows how many points are open, how many you would settle, and which would still come to the person. Its answer runs `convergence accept` or `convergence decline`, which answers `convergence`.

#### If it drew nothing

There is nothing to settle.

→ Return to caller.

#### If `convergence` reads `declined`

The offer waits for the next run of agreements.

→ Return to caller.

#### Otherwise

Its yes is the yes to close as well. `handed` is `no`.

→ Proceed to **E. Settling Each Point**.

## D. The Handover

The person handed every open point to you. Each is still raised, so the ones that always come to them, a point from before, a danger, a kind under one of their care entries or a change to a decision of theirs, still do; the rest land as yours. `handed` is `yes`.

→ Proceed to **E. Settling Each Point**.

## E. Settling Each Point

#### If a question is open on the map

Raise it, `{id}` the question, its ways from the record and the talk.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `--answers {id}`, put = `talk`, handed = `{handed}`, and follow its instructions as written.

**If `result` is `open`:**

The person turned to something else, and the settling stops there.

→ Return to caller.

**Otherwise:**

→ Return to **E. Settling Each Point**.

#### If `handed` is `yes`

Nothing is left open. Name what landed, together and briefly, each as what the product now does.

→ Return to caller.

#### Otherwise

Nothing is left open. Name what landed, together and briefly, each as what the product now does; the topic goes to its close.

→ Return to **[the skill](../SKILL.md)** for **Step 3**.

# Filling Gaps

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Once the topic's shape is agreed, the talk leaves ground it has not covered: an edge no one raised, a behaviour implied but never said, a detail the decisions need. Filling it is yours, through a raise for each call, so most land as yours without stopping the conversation, and the person sees them in a line at a later break. Here too is what is left settled at once: on your offer after a run of agreements, or on the person's word handing it to you.

## A Gap

Raising one gap: a question you put on the map as the talk passed it, or a finding that became a call.

It takes, from its caller's load:

- `gap` — the ground to fill, as the map holds it or as the finding gives it.

After return, the caller reads:

- `result` — as **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** leaves it: `fact`, the question closed by what checking showed; `landed`; `open`; or `answered`.
- `convergence` — present where the person's answer carried it.

Where its question is not on the map yet, it goes on first: load **[recording.md](recording.md)** and follow its instructions as written.

`{flags}` are, by what it is:
- **A question on the map:** `--answers {id}`, adding `--relies-on {entry_id}` for each finding or decision it rests on.
- **A decision you would now change**, yours or the person's: `--replaces {id} --reason {reason:[new-fact|other-topic|changed-mind|was-wrong]} [--cause {cause_id}]`.
- **A fact only the person holds**, such as a deadline, an outside constraint or an account you cannot reach: `--answers {id} --fact`.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `{flags}`, put = `talk`, and follow its instructions as written.

#### If `result` is `fact`

What checking showed is recorded as a finding, and the question closes by it: merged into the decision that states it, or decided as yours relying on the finding.

To record them: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, return to caller.

#### If `result` is `landed`

It is named, with the others landed since, in the line a later break carries.

→ Return to caller.

#### Otherwise

→ Return to caller.

## The Offer

Your offer, after a run of agreements: an answer carried `convergence`, the person having agreed with your leans enough times running.

After return, the caller reads:

- `result` — `nothing` where there was nothing to offer; `declined` where they said no; `open` where they turned to something else, or the settling their yes began stopped on a point they are talking through, their words not yet taken.

A yes the settling carries through leaves by its own route, to the close or back to the talk, and never returns.

Read what settling the rest would do:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render convergence {work_unit}.{topic}
```

Its DATA holds the `counts`, the offer and its forecast: how many points are open, how many you would settle, which would still come to the person, and which wait on an experiment (`waits`), its report still owed or its result in and read first; and on its `yes` and `no` lines what each answer does.

#### If the DATA reads `nothing_open` or `nothing_to_settle`

There is nothing to offer: nothing is open, or you would settle none of it. `result` is `nothing`.

→ Return to caller.

#### Otherwise

Say it in the talk, in a line or two, from the counts: how many points are open, how many you would settle, which would still come to them, and which wait on an experiment, its result answering them once it is read. Then offer to settle the rest now, saying what a yes does as the DATA's `yes` line says it. It is said, never drawn.

→ Proceed to **Their Answer to the Offer**.

## Their Answer to the Offer

**STOP.** Wait for the person's answer.

**If they say yes:**

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs convergence accept {work_unit} {topic}
```

Their yes is the yes to close as well.

`handed` is `no`.

→ Proceed to **Settling Each Point**.

**If they say no:**

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs convergence decline {work_unit} {topic}
```

The offer waits for the next run of agreements. `result` is `declined`.

→ Return to caller.

**If they turn to something else:**

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs convergence decline {work_unit} {topic}
```

The offer waits for the next run of agreements, and the conversation takes what they said. `result` is `open`.

→ Return to caller.

**Otherwise:**

They asked about it: answer from what the DATA holds, and ask again whether to settle the rest.

→ Return to **Their Answer to the Offer**.

## The Handover

The person handed what is still open to you. Each point is still raised, so the ones that always come to them, the kinds **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** lists, still do, one at a time; the rest land as yours, handed over.

`handed` is `all`.

→ Proceed to **Settling Each Point**.

## Settling Each Point

It takes, from its caller's load:

- `handed` — `all` where the person handed what is left to you; `no` where they said yes to your offer.

After return, the caller reads:

- `result` — `open`: the settling stopped on a point the person is talking through, or turned from. Settling that runs to its end leaves by its own route.

The points are the open questions on the map. A question an experiment still measures stays open: its experiment answers it.

#### If an experiment has reported on an open question and its result is not yet taken in

Its result is in: read it before the question is raised, since it may answer it.

Load **[experiments.md](experiments.md)** from **When It Reports**, and follow its instructions as written.

→ On return, proceed to **Settling Each Point**.

#### If no result waits to be taken in and an open question is left that no experiment still measures

Raise it, `{id}` the question, its ways from the record and the talk.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `--answers {id}`, put = `talk`, handed = `{handed}`, and follow its instructions as written.

**If `result` is `open`:**

The person is talking it through, or turned to something else, and the settling stops there; the rest stay open, and it carries on once that point settles. `result` is `open`.

→ Return to caller.

**If `result` is `fact`:**

What checking showed closes the question: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **Settling Each Point**.

**Otherwise:**

→ Return to **Settling Each Point**.

#### If none is left and an experiment the topic has out still measures a question

Name what landed, together and briefly, each as what the product now does, and mark the calls you named looked at, `ledger shown {work_unit} {topic} --call {id} [--call {id} …]`. The close waits on the experiment, which the talk says next: `back` is `open`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

#### Otherwise

Name what landed, together and briefly, each as what the product now does, and mark the calls you named looked at, `ledger shown {work_unit} {topic} --call {id} [--call {id} …]`. The topic goes to its close.

→ Return to **[the skill](../SKILL.md)** for **Step 3**.

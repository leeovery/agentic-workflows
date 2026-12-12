# Settling What Is Left

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

What is still open settled at once: on your offer after a run of agreements, or on the person's word handing it to you. Each point is still raised, one at a time.

## The Offer

Your offer, after a run of agreements: an answer carried `convergence`, the person having agreed with your leans enough times running.

After return, the caller reads:

- `result` — `nothing` where there was nothing to offer; `declined` where they said no; `open` where they turned to something else, or the settling their yes began stopped on a point they are talking through, their words not yet taken.

A yes the settling carries through leaves by its own route, to the close or back to the talk, and never returns.

Read what settling the rest would do:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render convergence {work_unit}.{topic}
```

Its DATA holds the `counts` and the forecast, `waits` naming the points an experiment holds, its report still owed or its result in and read first; its `yes` and `no` lines say what each answer does.

#### If the DATA reads `nothing_to_settle`

There is nothing to offer: you would settle none of what is open. `result` is `nothing`.

→ Return to caller.

#### Otherwise

Say it in the talk, in a line or two, from the counts: how many points are open, how many you would settle, which would still come to them, and which wait on an experiment, its result answering them once it is read. Then offer to settle the rest now, saying what a yes does as the `yes` line says it. It is said, never drawn.

→ Proceed to **Their Answer to the Offer**.

## Their Answer to the Offer

**STOP.** Wait for the person's answer.

**If they say yes:**

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs convergence accept {work_unit} {topic}
```

Their yes is the yes to close as well.

`handed` is `no`.

→ Proceed to **Settling Each Point**.

**If they say no:**

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs convergence decline {work_unit} {topic}
```

The offer waits for the next run of agreements. `result` is `declined`.

→ Return to caller.

**If they turn to something else:**

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs convergence decline {work_unit} {topic}
```

The offer waits for the next run of agreements, and the conversation takes what they said. `result` is `open`.

→ Return to caller.

**Otherwise:**

They asked about it: answer from what the DATA holds, and ask again whether to settle the rest.

→ Return to **Their Answer to the Offer**.

## The Handover

The person handed what is still open to you. Each point is still raised, so the ones that always come to them, the kinds **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** lists, still do, one at a time; the rest land as yours, handed over.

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

Load **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `--answers {id}`, put = `talk`, handed = `{handed}`, and follow its instructions as written.

**If `result` is `open`:**

The person is talking it through, or turned to something else, and the settling stops there; the rest stay open, and it carries on once that point settles. `result` is `open`.

→ Return to caller.

**If `result` is `fact`:**

What checking showed closes the question: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **Settling Each Point**.

**Otherwise:**

→ Return to **Settling Each Point**.

#### Otherwise

None is left to raise. Name what landed, together and briefly, each as what the product now does, and mark the calls you named looked at, `ledger shown {work_unit} {topic} --call {id} [--call {id} …]`.

**If an experiment the topic has out still measures a question:**

The close waits on the experiment, which the talk says next: `back` is `open`.

→ Return to **[the skill](../SKILL.md)** for **Step 2**.

**Otherwise:**

The topic goes to its close.

→ Return to **[the skill](../SKILL.md)** for **Step 3**.

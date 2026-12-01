# Decisions Something Changed Under

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Settling the decisions that rested on something since replaced, `ledger affected {work_unit} {topic}`: the DATA's `affected` at the entry. Each still holds, or is replaced; none is decided afresh beside it.

It takes, from its caller's load:

- `settle` — `one` at a natural break, where the first that reaches the person ends the break; `all` where they are the session, the topic entered for them alone.

After return, the caller reads:

- `result` — `open` where, settling one, the person turned from what was put to them, their words not yet taken; `taken` otherwise.
- `convergence` — present where an answer carried it.

→ Proceed to **A. The Next One**.

## A. The Next One

Take the next decision that rests on something replaced, and weigh it against the replacement: `{id}` the decision, `{replacement_id}` the entry that replaced what it rested on.

#### If none is left

`result` is `taken`.

→ Return to caller.

#### If it is yours and still holds

It stands: record that it does.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger hold {work_unit}.discussion.{topic} --entry {id} --after {replacement_id} <<'JSON'
{"by": "claude", "who_moved_whom": "none"}
JSON
```

→ Return to **A. The Next One**.

#### If it is yours and has to change

Raise its replacement, which goes where the ask rule sends it. `{reason}` is `new-fact` where a finding caused it, `{cause_id}` that finding, or `other-topic` where another topic's decision did, `{cause_id}` that decision.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `--replaces {id} --reason {reason} --cause {cause_id}`, put = `talk`, and follow its instructions as written.

→ On return, proceed to **C. After Each**.

#### Otherwise

It is the person's, and is settled with them: say what changed under it, and whether you think it still holds.

→ Proceed to **B. Their Word on It**.

## B. Their Word on It

**STOP.** Wait for the person's answer.

**If they say it stands:**

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger hold {work_unit}.discussion.{topic} --entry {id} --after {replacement_id} <<'JSON'
{"by": "person", "who_moved_whom": "none"}
JSON
```

→ Proceed to **C. After Each**.

**If they give it a new answer of their own:**

It is their replacement, recorded as theirs: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **C. After Each**.

**If they agree it has to change and leave the answer to you:**

Raise its replacement, `{reason}` and `{cause_id}` as for one of yours. It always comes to them, and they handed it to you by name: their word answers it at once, never asking twice.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** with place = `{work_unit}.discussion.{topic}`, flags = `--replaces {id} --reason {reason} --cause {cause_id}`, put = `talk`, handed = `named`, and follow its instructions as written.

→ On return, proceed to **C. After Each**.

**If `settle` is `all`:**

They are weighing it: talk it through, then ask again whether it stands.

→ Return to **B. Their Word on It**.

**Otherwise:**

They are talking it through, or turned to something else: the decision stays as it is, for a later break, and the conversation takes what they said. `result` is `open`.

→ Return to caller.

## C. After Each

Where an answer carried `convergence`, it goes back to the caller with `result`.

#### If `result` is `fact`

What checking showed is recorded as a finding, and the decision is weighed again on it: load **[recording.md](recording.md)** and follow its instructions as written.

→ On return, proceed to **A. The Next One**.

#### If `settle` is `all` and a raise of yours is still open

They are talking your replacement through: talk it through with them, then take their answer, `{raise}` the raise as raised.

Load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** from **D. Their Answer**, with id = `{raise}`, put = `talk`, and follow its instructions as written.

→ On return, proceed to **C. After Each**.

#### If `settle` is `one` and a raise of yours is still open

They are talking your replacement through, or turned to something else: the conversation takes what they said, and their answer when it comes. `result` is `open`.

→ Return to caller.

#### If `settle` is `one` and the decision reached the person

A decision of theirs, or your replacement put to them and answered: the break ends here, and the rest wait for a later one. `result` is `taken`.

→ Return to caller.

#### Otherwise

→ Return to **A. The Next One**.

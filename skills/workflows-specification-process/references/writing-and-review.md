# Writing and Review

*Reference for **[workflows-specification-process](../SKILL.md)***

---

The writer assembles `spec.md` from the records alone; `spec land` checks it and commits it; a review pass reads what changed against the records and the code; what a pass finds goes to the writer, the ledger or the person; and the loop runs until a pass changes nothing. Each agent is briefed, then called, and the work waits on its result. Every change to `spec.md` is the writer's, never yours.

## The Writer

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs brief spec-writer {work_unit}
```

A refused brief names what holds it and the way on: take it. Once the writer reports, land what it wrote:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs spec land {work_unit}
```

A land refused for what `spec.md` says goes back to the writer: brief it again, and call it again. A refusal naming another move is that move's: take it. A land lists the lines that do not trace (`invented`); the next pass takes them up. Each gap the writer's status names is a gap (**Gaps**).

While the person's review page is open, each land is pushed to it: load **[review-page.md](review-page.md)** and follow its instructions as written, from **Pushing a Change**, where this conversation has not loaded it already.

## A Review Pass

After each land, a pass reads what changed. Dispatch it, then brief it, `--agent` taking the id the dispatch answers, `{dispatch_id}`:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs agent dispatch {work_unit} specification {work_unit} --kind spec-review
node .claude/skills/workflows-engine/scripts/engine.cjs brief spec-reviewer {work_unit} --agent {dispatch_id}
```

A refused brief names the way on, and you take it.

## A Pass's Report

Once the pass reports, `agent scan {work_unit} specification {work_unit}` takes its report in; one it lists under `refused` does not read, and another pass goes, its brief carrying the refusal. Read the report, then acknowledge it with every finding it holds, `agent ack {work_unit} specification {work_unit} {dispatch_id} --findings {F1,F2}`, or `--clean` where it found none. Take each finding by its lane:
- **rewrite** — the writer's, whole: its next brief carries the report, and the writer judges each finding against the records.
- **gap** — re-derive it from the record; one it holds is a gap (**Gaps**). Once raised, surface it by its label in the report, `{finding}`: `agent surface {work_unit} specification {work_unit} {dispatch_id} {finding}`, adding `--question {question_id}` where it was asked as that question, or `--replaces {decision_id} --reason {reason}` where it was raised as that decision's replacement.
- **fact** — re-derive it from the record: a measurement or the code shows a finding on the ledger wrong. Replace that entry, `ledger replace {work_unit}.specification --replaces {entry_id} --reason was-wrong`, a finding's content with the new result on stdin — the replacement stands on the entry's topic. Then confirm each decision relying on it (`ledger hold {work_unit}.specification`) or replace it, a decision of the person's raised as its replacement (**Gaps**), and surface the report's finding.

A gap or a fact the record shows wrong, or already answers, is declined: left unsurfaced. Once the rest are surfaced, `agent incorporate {work_unit} specification {work_unit} {dispatch_id}` closes the pass, whatever it held.

Then the writer goes again with what waits for it, and its land takes the next pass.

## Gaps

A gap is a detail the build would meet that no entry decides, two entries that contradict each other, an invariant naming no check, or a why a statement needs that no record holds. It is decided at the spec, as any call is. A raise's question and rows never name a spec section by its number. Decide its route first:
- **It changes a decision already made** — its replacement is raised, standing on that decision's topic; a replacement answers no question, so ask none: load **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** with place = `{work_unit}.specification`, flags = `--replaces {decision_id} --reason {reason}`, put = `screen`, and follow its instructions as written.

  A review's finding raised so is surfaced with the decision (**A Pass's Report**); a gap the writer's status or the cut's names comes back in its next status while the records still leave it open.
- **It decides something afresh** — its question goes on the ledger, `ledger ask {work_unit}.specification` with `{"text", "by": "claude|review", "who_moved_whom": "none"}` on stdin — `review` for a pass's finding — and is raised: load **[raising-a-call.md](../../workflows-shared/references/raising-a-call.md)** with place = `{work_unit}.specification`, flags = `--answers {question_id}`, put = `screen`, and follow its instructions as written.

→ On return, return to caller.

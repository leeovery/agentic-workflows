# Recording as It Settles

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Writing to the record through its doors when something settles, not on every turn. The ledger holds the outcomes: each question, finding and decision as an entry of its own. The log holds the story of how they were reached. Find what applies below, then return: at a pause, several often do.

**Only what the person agreed is theirs.** A decision is the person's when they made it or took yours up. A lean they floated, or a suggestion of yours they never took up, is not a decision: the point stays open.

**A changed mind is a new entry, never an edit.** It replaces the old one and names why.

Each call's content is one JSON object on stdin in a quoted heredoc, `<<'JSON'`, each text field one line. Each write answers the entry's short `id`, which the log and later writes point at.

## A New Point

It goes on the map as a question, pending until it is talked about. A point that an answer leaves unsettled is a question of its own, under the first, in a call of its own, since `--part-of` links every point of a call. A point from before, which a brief or a message marks with its id, adds `"from_before": "{id}"`; a lean of the person's the brief carries, a soft decision, adds `"lean": "{the answer discovery leaned to}"`; each always comes to the person. Several at once go as one JSON array, which answers their ids in order.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger ask {work_unit}.discussion.{topic} [--part-of {id}] <<'JSON'
{"text": "{question}", "by": "{by:[person|claude|review]}", "who_moved_whom": "none"}
JSON
```

#### If the ask is refused because the topic is decided

The topic stays decided, entered only for what changed under its decisions: a new point reaches it as a message sent to it, which opens it again, and goes only on the person's word. Once it is sent, the topic is open, and any other point of this pause goes on as above.

Load **[sending-a-message.md](sending-a-message.md)** and follow its instructions as written.

→ On return, proceed to **A New Point**.

## Where Points Stand

At a natural pause, move the points the talk has taken up to exploring, and those narrowing to one answer to converging, several in one call. A point is pending until then, and decided once a decision answers it. It takes nothing on stdin:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger state {work_unit}.discussion.{topic} {id}={state:[exploring|converging]} [{id}={state} …]
```

## The Shape

Once the person agrees the topic's shape, what it covers and how it broadly works, it lands as theirs: one question on the map, and each rule of the shape a decision answering it, `"by": "person"`, so the map shows where the topic turned. Ask the question (A New Point), then record each rule as A Decision says, `--answers` that question. A lean of theirs from discovery confirmed or changed while agreeing the shape lands on its own question, never the shape's: its own element in the same array, answering it.

## A Decision

A question with a raise open on it is answered through that raise, never through `ledger decide`, a "your call" or "don't care" said to it among them. Nor is a point the person leaves to you decided here: it is raised as the talk meets it (the conversation's loop), and, where they leave every point still open, settled by the handover (the skill's **Settling What Is Left**), which raises each.

On a point with no raise open:
- **The person makes one, or takes up yours:** it is theirs, `"by": "person"`.
- **The code or a run answers the question:** it is yours, `"by": "claude"`, relying on the finding.

A decision holds one rule:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger decide {work_unit}.discussion.{topic} --answers {id} [--relies-on {entry_id} …] <<'JSON'
{"text": "{decision}", "why": "{why}", "rules_out": ["{ruled out}"], "by": "{by:[person|claude]}", "given": "own", "who_moved_whom": "none"}
JSON
```

Several at once go as one JSON array in one call, with no flags: each element carries its own links in place of them, `answers` the question it answers and `relies_on` the entries it rests on; the third, `task`, is the build's alone.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger decide {work_unit}.discussion.{topic} <<'JSON'
[{"answers": "{id}", "relies_on": ["{entry_id}"], "text": "{decision}", "why": "{why}", "rules_out": ["{ruled out}"], "by": "{by:[person|claude]}", "given": "own", "who_moved_whom": "none"}, …]
JSON
```

## A Finding

What checking the code, a source or a run showed, and how it is known. `documented` names its source in `how`. `measured`, from an experiment, and `exploratory`, without one, each add `"command"` and `"result"`.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger find {work_unit}.discussion.{topic} [--relies-on {entry_id} …] <<'JSON'
{"text": "{finding}", "how": "{how}", "known": "{known:[read|documented|spike|measured|exploratory]}", "by": "claude", "who_moved_whom": "none"}
JSON
```

## A Changed Answer

The person changes their own decision, or overrules a call of yours: it is theirs, `"by": "person", "given": "own"`. A lean of theirs from discovery that landed as yours, confirmed by them now, is theirs the same way, in the same words, `--reason was-wrong`: the record had it as the wrong person's. A decision you would change yourself is never replaced here: it is raised as its replacement, a gap of yours to fill. A finding shown wrong is replaced here by you, `"by": "claude"`, `--reason was-wrong`.

`drops` lists each part of the old answer it no longer holds. The cause is the finding behind a new fact, the other topic's decision, or the question a message raised:
- **A new fact or another topic's decision caused it:** `"who_moved_whom": "none"`.
- **They changed their mind or found a mistake:** leave `who_moved_whom` out and the engine works it out, unless they came round to your earlier lean, `"claude-moved-person"`, or still stand against it, `"person-moved-claude"`.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger replace {work_unit}.discussion.{topic} --replaces {id} --reason {reason:[new-fact|other-topic|changed-mind|was-wrong]} [--cause {cause_id}] <<'JSON'
{…the content of the kind it replaces…, "drops": ["{part}"]}
JSON
```

An entry that still stands after a replacement is recorded as standing, `--after` the replacement:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger hold {work_unit}.discussion.{topic} --entry {id} --after {replacement_id} <<'JSON'
{"by": "{by:[person|claude]}", "who_moved_whom": "none"}
JSON
```

A question that a decision already answers, here or in another topic, is merged into it, never decided twice:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger merge {work_unit}.discussion.{topic} --question {id} --into {decision_id} <<'JSON'
{"by": "{by:[person|claude]}", "who_moved_whom": "none"}
JSON
```

## The Log

The DATA's `log` is the topic's story: the options weighed, the false paths and why they were dropped, the reversals, the person's thinking and why minds changed. It is documented, never summarised, and appended, never rewritten. Tell each point as its context, the options considered, the journey and the decision: a guide, not a form. It records the product's story, never the session's workings. Point at entries by their short id. The first write of a session opens with the DATA's `log header` line.

Write it at natural pauses, as the talk goes. It is brought up to date before any way out of the topic (a handoff, a postpone, a cancel, a move up, an experiment worked now, the close) and before the turn ends on the person signing off.

→ Return to caller.

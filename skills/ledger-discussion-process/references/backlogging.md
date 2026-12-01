# Backlogging

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Putting something off for later: on the roadmap, or in the inbox.

The roadmap is the person's timeline: placed on it, on a horizon they name, the item goes there now, from an epic's topic or a single-topic unit's alike. The inbox holds what is not yet decided, an idea, a bug or a quick-fix, for the person to triage later. A point of this topic goes on the roadmap: its question on the map, asked first where it is not, moves there, closing here. Several put off at once are taken together: those that belong together go to one item, each question moved to it, and one horizon is asked for them all, a horizon each only where the person splits them.

→ Proceed to **A. Where It Goes**.

## A. Where It Goes

#### If their words say the roadmap, for some or all of them

→ Proceed to **B. The Items**.

#### If their words say the inbox

→ Proceed to **F. In the Inbox**.

#### Otherwise

Ask them: the roadmap, or the inbox.

**STOP.** Wait for the person's answer.

**If they say the roadmap, for some or all of them:**

→ Proceed to **B. The Items**.

**If they say the inbox:**

→ Proceed to **F. In the Inbox**.

**If they leave it where it is:**

Nothing is put off.

→ Return to caller.

**Otherwise:**

Their words take neither way: answer what they said.

→ Return to **A. Where It Goes**.

## B. The Items

Name each item going on the roadmap: a kebab-case `{item}`, one the roadmap does not hold yet, and a one-line `{summary}` saying it in the product's terms; `--kind` where it is a bug or a quick-fix. `{items}` is their names, comma-joined. The horizon is the person's.

#### If they named a horizon for them

→ Proceed to **E. On the Roadmap**.

#### Otherwise

→ Proceed to **C. The Pick**.

## C. The Pick

Offer the roadmap's horizons, once for all the items:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render horizon-pick --park {items}
```

#### If the pick was refused, the roadmap holding no horizon to pick

→ Proceed to **D. Ask for One**.

#### If they picked a new horizon

→ Proceed to **D. Ask for One**.

#### Otherwise

The horizon picked, or the one the person names, is every item's; where they name one for each, splitting them, each takes its own.

→ Proceed to **E. On the Roadmap**.

## D. Ask for One

Ask in the talk which horizon they go on, in the person's own staging words — launch, v1, someday: one for all of them.

**STOP.** Wait for the person's answer.

**If they name one:**

That label is every item's horizon.

→ Proceed to **E. On the Roadmap**.

**If they split them, naming one for each:**

Each item takes the label named for it.

→ Proceed to **E. On the Roadmap**.

**If they leave them where they are:**

They stay here.

→ Return to caller.

**Otherwise:**

Their words name no horizon: answer what they said.

→ Return to **D. Ask for One**.

## E. On the Roadmap

Add each item, on its horizon:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs roadmap add {item} --horizon "{horizon}" --summary "{summary}" [--kind {kind:[bug|quick-fix]}] --origin park:{work_unit} --source {work_unit}/topics/{topic}
```

Say the line its answer's `said` holds. Where it holds a question of this topic's, move each to the item:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs ledger move {work_unit}.discussion.{topic} --question {id} --to roadmap:{item} <<'JSON'
{"by": "person", "who_moved_whom": "none"}
JSON
```

#### If some were put off for the inbox

→ Proceed to **F. In the Inbox**.

#### Otherwise

→ Return to caller.

## F. In the Inbox

Capture each, an H1 title over what it is, where it came up and why it matters, on stdin:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs inbox capture {kind:[idea|bug|quick-fix]} <<'ITEM'
{text}
ITEM
```

→ Return to caller.

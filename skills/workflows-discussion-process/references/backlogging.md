# Backlogging

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Putting something off for later: on the roadmap, or in the inbox.

The roadmap is the person's timeline: placed on it, on a horizon they name, the item goes there now, from an epic's topic or a single-topic unit's alike. The inbox holds what is not yet decided, an idea, a bug or a quick-fix, for the person to triage later. A point of this topic goes on the roadmap: its question on the map, asked first where it is not, moves there, closing here. Several put off at once are taken together: those that belong together go to one item, each question moved to it, and one horizon is asked for them all, a horizon each only where the person splits them.

After return, the caller reads:

- `result` — `put` where something was put off; `nothing` where the person left it where it is.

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

Nothing is put off. `result` is `nothing`.

→ Return to caller.

**Otherwise:**

Their words take neither way: answer what they said.

→ Return to **A. Where It Goes**.

## B. The Items

Name each item going on the roadmap: a kebab-case `{item}`, one the roadmap does not hold yet, and a one-line `{summary}` saying it in the product's terms; its `kind` where it is a bug or a quick-fix. `{items}` is their names, comma-joined. The horizon is the person's.

#### If they named a horizon for them

→ Proceed to **E. On the Roadmap**.

#### Otherwise

→ Proceed to **C. The Pick**.

## C. The Pick

Offer the roadmap's horizons, once for all the items:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render horizon-pick --park {items}
```

#### If the pick was refused, the roadmap holding no horizon to pick

→ Proceed to **D. Ask for One**.

#### If they picked a new horizon and named it in the same words

That label is every item's horizon: it is never asked for again.

→ Proceed to **E. On the Roadmap**.

#### If they picked a new horizon and named none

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

They stay here. `result` is `nothing`.

→ Return to caller.

**Otherwise:**

Their words name no horizon: answer what they said.

→ Return to **D. Ask for One**.

## E. On the Roadmap

Write every item, each on its horizon, to `.agentic-workflows/.cache/{work_unit}/discussion/{topic}/roadmap-items.json`, then add them all in one call:

```json
[{"name": "{item}", "horizon": "{horizon}", "summary": "{summary}", "kind": "{kind:[bug|quick-fix]}", "origin": "park:{work_unit}", "sources": ["{work_unit}/topics/{topic}"]}]
```

`kind` is left out of an idea's entry.

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs roadmap add-batch --file .agentic-workflows/.cache/{work_unit}/discussion/{topic}/roadmap-items.json
```

#### If the batch is refused

Nothing landed. Put right what the refusal names, a name the roadmap already holds taking another, and write the file again.

→ Return to **E. On the Roadmap**.

#### Otherwise

Say the line each item of its answer's `added` holds in `said`. Where an item holds a question of this topic's, move each to it:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs ledger move {work_unit}.discussion.{topic} --question {id} --to roadmap:{item} <<'JSON'
{"by": "person", "who_moved_whom": "none"}
JSON
```

`result` is `put`.

**If some were put off for the inbox:**

→ Proceed to **F. In the Inbox**.

**Otherwise:**

→ Return to caller.

## F. In the Inbox

Capture each, an H1 title over what it is, where it came up and why it matters, on stdin:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs inbox capture {kind:[idea|bug|quick-fix]} <<'ITEM'
{text}
ITEM
```

`result` is `put`.

→ Return to caller.

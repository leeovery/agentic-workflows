# The Decided Screen

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

An epic's topic closes at its decided screen: what it decided, with the product-record lines and the candidates the payload holds, for the person's verdicts and their yes.

It returns to its caller only where the person's comment changes what the topic decided, a candidate or a question; every other way ends on its `next`.

→ Proceed to **A. The Screen**.

## A. The Screen

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render decided {work_unit}.{topic} --file .agentic-workflows/.cache/{work_unit}/discussion/{topic}/decided-payload.json
```

#### If a line is refused for widening a decision the product record already widens

Leave the line out of the payload, and say in a line that it is in the record already.

→ Return to **A. The Screen**.

#### If the screen is refused for anything else

Take the way on it names, saying it in a line where the way is the person's; then draw it again.

→ Return to **A. The Screen**.

#### Otherwise

→ Proceed to **B. Their Answer at the Screen**.

## B. Their Answer at the Screen

The screen waits for the person: it asks a verdict of each call they changed, one at a time, then their yes.

#### If they gave a verdict

Draw the next verdict, or the gate alone:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render decided {work_unit}.{topic} --alone
```

→ Return to **B. Their Answer at the Screen**.

#### If the yes is refused for a product-record line resting on a decision replaced since

Where its rule still holds, put a line widening the replacement in the payload, in the same words; where it should go, withdraw the line.

→ Return to **A. The Screen**.

#### If the yes is refused for anything else

Take the way on it names, saying it in a line where the way is the person's; then draw the screen again.

→ Return to **A. The Screen**.

#### If the person's comment changes a product-record line

It changes the payload: write it again, then the screen is staged again with `--file`.

→ Return to **A. The Screen**.

#### If the person keeps a struck candidate after all

Undo its strike, `decided unstrike {work_unit} {topic} {n}`.

→ Return to **A. The Screen**.

#### If the person asks about the screen

Answer it in the talk. The screen waits, set aside, for their answer; nothing on it changes.

**STOP.** Wait for the person's answer.

→ Return to **B. Their Answer at the Screen**.

#### If the person's comment changes anything else

A comment that changes what the topic decided, a candidate or a question.

→ Return to caller.

#### Otherwise

Their yes lands the topic decided.

Its `next` takes the work on.

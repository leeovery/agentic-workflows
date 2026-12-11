# Choosing a Horizon

*Shared reference. Loaded by [backlogging.md](backlogging.md), the start skill's [triage.md](../../workflows/references/triage.md), [workflows-roadmap](../../workflows-roadmap/SKILL.md) and the cut and the merges' directive, [080-cut-and-merges.md](../../workflows-migrate/scripts/migrations/080-cut-and-merges.md).*

---

The caller needs a horizon for what it is about to land, and names the items going on the roadmap, `{names}`: each item's name, comma-joined. Set `{horizon}` and return.

## The Horizon

The horizon is the user's, never yours to pick, and it is a label — launch, v1, someday; a reason or an aside the user gives with it is not part of it. They have not named one, so the map decides how to ask for it:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs roadmap state
```

#### If `horizons` is non-empty

Render the pick over them (its numbering follows the `horizons` order):

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render horizon-pick --park {names}
```

**If the answer is a number:**

Resolve the number against `horizons` — that is the horizon.

→ Return to caller.

**If the answer is `n/new`:**

The user names one instead: ask in prose which horizon it belongs to — a name is content, not a choice — and **STOP.** Wait for the person's answer.

The label their answer names is `{horizon}`.

→ Return to caller.

**Otherwise:**

The user named a horizon in words rather than picking a row — a label already on the map, or a new one. That label is `{horizon}`.

→ Return to caller.

#### Otherwise

There is no roadmap yet, or it holds no horizons, so there is nothing to pick from. Ask in prose which horizon it belongs to, in the user's own staging words — launch, v1, someday.

**STOP.** Wait for the person's answer.

The label their answer names is `{horizon}`.

→ Return to caller.

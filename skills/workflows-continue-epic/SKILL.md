---
name: workflows-continue-epic
description: Agentic Workflows' menu for an epic. Reached only through an Agentic Workflows handoff, never invoked directly; work comes into Agentic Workflows through /workflows.
user-invocable: false
allowed-tools: Bash(node .claude/skills/workflows-engine/scripts/engine.cjs *)
---

An epic's menu: what waits on the person in it, its topics, and the way on.

## Arguments

- `$0` — **work_unit**: the epic.

## Instructions

Load **[framework.md](../workflows-shared/references/framework.md)** and follow its instructions as written.

## The Menu

Fetch the menu:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs render epic-menu {work_unit}
```

A refusal names the way on: say it in a line.

A `next` that draws the start menu, `render start-menu`, hands the conversation to the start menu: Load **[start-menu.md](../workflows/references/start-menu.md)** and follow its instructions as written.

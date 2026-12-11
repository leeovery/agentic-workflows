# The Phase Cut

*Reference for **[workflows-specification-process](../SKILL.md)***

---

The cut lists the build's phases in order, made from the spec's outline and the graph of what its parts rely on. Its moves:

1. Brief the cut's agent, then make the Agent call and wait for its status:

   ```bash
   node .claude/skills/workflows-engine/scripts/engine.cjs brief phase-cut {work_unit}
   ```

2. Land the cut it staged:

   ```bash
   node .claude/skills/workflows-engine/scripts/engine.cjs cut {work_unit}
   ```

   A refusal goes back to the agent: brief it again, and call it again. The cut is the agent's alone, never yours to amend.

3. Each concern its status names, a line of the spec it could not cut by, is a gap.

   For each: load **[writing-and-review.md](writing-and-review.md)** from **Gaps**, and follow its instructions as written.

   Once it is answered, the writer's land and the review's pass come before the cut again.

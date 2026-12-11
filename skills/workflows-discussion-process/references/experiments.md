# Experiments

*Reference for **[workflows-discussion-process](../SKILL.md)***

---

Handing a measurement to the laboratory, which measures what a decision rests on, and taking in what it reports. This conversation states the problem and hands it over: the question's refinement, the prediction, the decision rule and the method are the laboratory's.

## Handing It Over

1. **Its question.** The question it measures, `{id}`, is on the map.

   Where it is not, ask it first: load **[recording.md](recording.md)** and follow its instructions as written.
2. **State the problem.** Write it to `.agentic-workflows/.cache/{work_unit}/discussion/{topic}/problem.md`: the problem in plain terms (what needs picking or learning, the space around it, what is hoped), closing on where it was born, `Spawned from the "{topic}" discussion, at {the point, in a few words}, on {today}.` No design content: no hypothesis, prediction, decision rule or setup.
3. **Record it**, under a kebab-case slug drawn from the problem. Its answer's `id` is the experiment, `{experiment}`:

   ```bash
   node .claude/skills/workflows-engine/scripts/engine.cjs experiment create {work_unit} {topic} --slug {slug} --from discussion --problem .agentic-workflows/.cache/{work_unit}/discussion/{topic}/problem.md --question {id}
   ```

4. **Bring the log up to date**, since the spawn gate's "now" leaves the topic: load **[recording.md](recording.md)** and follow its instructions as written.
5. **The spawn gate.** Fetch it; it names the experiment by its title, and its "now" leaves the topic for the laboratory:

   ```bash
   node .claude/skills/workflows-engine/scripts/engine.cjs render experiment-spawn-gate {work_unit}.discussion.{topic} --id {experiment}
   ```

#### If the gate's answer carries a `next` that hands the topic to the laboratory

The topic is left for the laboratory.

Its `next` takes the work on.

#### Otherwise

It runs later: the question it measures waits for its result, and the talk carries on.

→ Return to caller.

## When It Reports

An experiment the topic had out has reported or been abandoned, as `topic waiting {work_unit} {topic}` names it, with its `title`: `concluded` with its report's path, or `abandoned`. A report whose question was settled before it came is sent as a message instead, and taken in the same way. A report is its `report.md`, in its folder under `.agentic-workflows/{work_unit}/topics/{topic}/experiments/`; the topic closes only once a finding cites it.

#### If it concluded with a report

Read the report, then take its result in once, as a `measured` finding with its command and result, citing the report, `{report}` its path from the state root (the part after `.agentic-workflows/`) and `{section}` the section that holds the result. The cite is what takes it in: without it, `topic waiting` names the report again.

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs ledger find {work_unit}.discussion.{topic} <<'JSON'
{"text": "{finding}", "how": "{how}", "known": "measured", "command": "{command}", "result": "{result}", "cites": [{"path": "{report}", "section": "{section}"}], "by": "claude", "who_moved_whom": "none"}
JSON
```

Tell the person what it measured and what it found, in the product's terms, and take up the question it was measuring; where that question was settled before it reported, weigh the result against the decision, and where it bears on it, the talk takes that.

→ Return to caller.

#### Otherwise

It was abandoned: the question it held is open again. Say so in a line, naming it by its title; it is said this once, and never again.

→ Return to caller.

## One No One Will Run

An experiment no one will run is abandoned, its question open again:

```bash
node .claude/skills/workflows-engine/scripts/engine.cjs experiment abandon {work_unit} {topic} {experiment} --reason "{reason}"
```

→ Return to caller.

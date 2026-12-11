# Decisions From Before Agentic Workflows

*Shared reference. Loaded where an entry's DATA names it.*

---

A decision whose entry's `session` is `migration` came across from the documents from before Agentic Workflows: it says what they decided, and the migration never read the code for it. The code is the truth of what is built, and it may have moved on since. Code that does not yet do what was decided, in a part the build has not reached, is work still to do. Code that no longer does it, in a part built and changed since, is built otherwise.

Every call is `node .claude/skills/workflows-engine/scripts/engine.cjs {verb} …`, its content one JSON object on stdin through a quoted heredoc (`<<'JSON'`). `{place}` is the address of the work it is loaded in: `{work_unit}.{phase}.{topic}` in a topic's phase, `{work_unit}.{phase}` from the spec on. `--task` and `--parks` are the build's, naming a task. `{put}` is `talk` in a topic's discussion, `screen` everywhere else.

## Built Otherwise

Where the work finds code built otherwise than such a decision, record a finding on the decision, `ledger find {place} --relies-on {decision} [--task {task}]`, `{"text", "how", "known": "read", "by": "claude", "who_moved_whom": "none"}`, `how` naming the file and what in it shows this. The work carries on past the finding unless it turns on which stands, the decision or the code; a build that would undo what the code does always turns on it.

Then weigh which stands: when the decision was made against when the code last changed; whether the change looks deliberate; how easily the call is undone. Agentic Workflows' state has no history from before the migration, so the files a decision cites there all date from it: the decision's own date is in the old record's dates, or in the code repository's git history of `.workflows/`, where the record lived before Agentic Workflows. The code's date is in the git history of the lines that show it.

Either way it is a raise of the decision's replacement, citing the finding.

Whenever the code is brought to match the decision, on the person's keep or by any later work, the work that changes it replaces the finding with what the code then does: `ledger replace {place} --replaces {finding} --reason was-wrong --relies-on {decision} [--task {task}]`, `{"drops": ["{what the finding said}"], "text", "how", "known": "read", "by": "claude", "who_moved_whom": "none"}`.

#### If the code clearly stands and the call is easy to undo

It is your call: raise the replacement with what the code does, `{task}` the one the work is in. The ask rule decides whether it reaches the person, as it does for any call; where it goes ahead, it lands as your call, among those the person sees made without them, and they can replace it.

Load **[raising-a-call.md](raising-a-call.md)** with place = `{place}`, flags = `--replaces {decision} --reason new-fact --cause {finding} [--parks {task}]`, put = `{put}`, and follow its instructions as written.

→ On return, return to caller.

#### Otherwise

Either could be right, the decision looks right and the later code wrong, or the call is hard to undo: the person decides, before the code changes. The raise always asks, parking in the build the task that would change the code, `{task}`. Your lean is your own read of which should stand: one of the proposals, or `keep`.

Load **[raising-a-call.md](raising-a-call.md)** with place = `{place}`, flags = `--replaces {decision} --reason new-fact --cause {finding} --always built-otherwise [--parks {task}]`, put = `{put}`, and follow its instructions as written.

**If `result` is `answered` and the person picked the keep row:**

Their keep holds the decision, and the build changes the code to match.

→ Return to caller.

**Otherwise:**

→ Return to caller.

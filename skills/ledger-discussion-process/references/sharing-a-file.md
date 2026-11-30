# A Shared File

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Landing a file, a path or an image the person shared, and linking it from the entry it informs.

Load **[importing-shared-files.md](../../ledger-shared/references/importing-shared-files.md)** with home = `{work_unit}`, phase = `discussion`, topic = `{topic}`, and follow its instructions as written.

**If nothing landed:**

→ Return to caller.

**Otherwise:**

Link each path it landed from the entry it informs, canonical from a decision the spec carries, reference otherwise:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs asset add {work_unit} {path} --entry {id} --status {status:[canonical|reference]}
```

One that informs nothing yet is linked once the talk reaches what it bears on.

→ Return to caller.

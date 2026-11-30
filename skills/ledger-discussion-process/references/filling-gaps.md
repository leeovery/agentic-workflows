# Filling Gaps

*Reference for **[ledger-discussion-process](../SKILL.md)***

---

Once the talk has given the topic a direction, it leaves ground it has not covered: an edge no one raised, a behaviour implied but never said, a detail the decisions need. Filling it is yours. Each call you make goes through a raise, which seals what you would pick before the person sees anything. The ask rule then decides, from how often your calls have matched theirs, whether it reaches them. Most land as yours without stopping the conversation, and the person sees them in a line at the next natural break. Those that reach the person are put to them in the talk, one at a time.

Before raising a call, or drawing or answering one: load **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)** and follow its instructions as written.

→ Proceed to **A. A Fact or a Call**.

## A. A Fact or a Call

A question the code, the record or a run can answer is a fact, not a call: check it, record what you found (**[recording.md](recording.md)**, A Finding), and carry on. Where the record already states the answer, work from it and decide nothing again.

Everything else the talk has not settled is a call: what the product does, a data shape, a contract, the code's insides, the process. Large or small, it goes through a raise.

A fact, once checked or read from the record:

→ Return to caller.

A call:

→ Proceed to **B. Raise It**.

## B. Raise It

Raise the call before you say anything about it. Its question goes on the map first, where it is not there yet.

- **A decision you would now change**, yours or the person's, is raised as its replacement: `--replaces {id} --reason {reason:[new-fact|other-topic|changed-mind|was-wrong]} [--cause {cause_id}]` in place of `--answers`.
- **A fact only the person holds**, such as a deadline, an outside constraint or an account you cannot reach, is raised with `--fact`.

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs raise {work_unit}.discussion.{topic} --answers {id} [--relies-on {entry_id} …] <<'JSON'
{the call, as raising-a-call.md gives it}
JSON
```

→ Proceed to **C. What the Engine Answers**.

## C. What the Engine Answers

Where it asks, the raise's answer carries what you say: its `question`, and its `ways` in the order to put them, each with the `pick` the person's answer is recorded by.

- **`proceed`:** at the next natural break, name what landed since the last one, together and briefly, each as what the product now does, so the person can glance over them. One they challenge is talked through; a change they make is a replacement of theirs (**[recording.md](recording.md)**, A Changed Answer).
- **`ask`:** put it to the person at a natural break, in the talk. Say the situation as the product's user would meet it, the ways, what you would pick, its `lean`, and why, its `why`, and the strongest case for another way; then ask what they think. One call at a time, never a list of them, and no screen.
- **`blind`:** the same, its ways in the order given and no lean. Once they have answered, their answer's `reveal` gives your lean and whether they took it: say where you stood. Where they said "don't care", the `reveal` carries `dont_care` and your lean: tell them it landed as your decision.

A `proceed`:

→ Return to caller.

A `check`, which raising-a-call.md takes as a fact to find out:

→ Proceed to **A. A Fact or a Call**.

An `ask` or a `blind`:

→ Proceed to **D. Their Answer**.

## D. Their Answer

Their answer is part of the conversation, not the end of it. Weigh it as you would anything said in the talk (**[the-conversation.md](the-conversation.md)**, A. How You Take Part): push back where it has a problem you can see, and record it once it settles. A blind question is the exception to the order: record their first answer straight away, since that is what it measures, then say where you stood, from its `reveal` (on a "don't care", that your lean landed as your decision), and talk it through; a change they make after that is a replacement of theirs.

Record it as **[raising-a-call.md](../../ledger-shared/references/raising-a-call.md)**'s **D. Recording Their Answer** says. Half an answer, or a question back, is a conversation: talk it through, and record the answer once it settles; the question stays open meanwhile.

→ Proceed to **E. Settling the Rest**.

## E. Settling the Rest

Where an answer carries `convergence`, meaning the person has agreed with your leans enough times running, or where the person asks, offer to settle what is still open. Add `--asked` where the person asked:

```bash
node .claude/skills/ledger-engine/scripts/engine.cjs render convergence {work_unit}.{topic} [--asked]
```

The screen shows how many points are open, how many you would settle, and which would still come to them. It draws nothing where there is nothing to settle. Its yes is the yes to close as well: raise each open question in turn, name what landed together, put what comes to the person in the talk one at a time as **C** says, and once each is answered:

→ Return to **[the skill](../SKILL.md)** for **Step 3**.

Otherwise:

→ Return to caller.

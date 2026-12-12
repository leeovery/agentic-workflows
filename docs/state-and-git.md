# State and git

Agentic Workflows keeps everything it records — the ledger, each work unit's manifest, the logs, the specs, the build's accounts, the tracker's tasks — in git, so the history of every decision is as real and recoverable as the history of your code. But it keeps it apart from your code. This page is where that state lives, how it reaches your remote, how it survives a lost branch, and how two machines share it.

## The state branch

Agentic Workflows' state lives on a branch of its own in your repository, `agentic-workflows-state`: an orphan branch, sharing no history with your code, checked out as a git worktree at `.agentic-workflows/` inside the project's main checkout. Every code branch ignores `.agentic-workflows/` — boot keeps the line in the repository's own exclude file, which is never committed, so even a branch cut before Agentic Workflows was set up ignores it — and so code branches and pull requests never carry state, and nothing ever merges it.

The worktrees Agentic Workflows lays out for its own work — a quick-fix's, a one-line task's, a reviewer's scratch — sit in `.claude/worktrees/` of the main checkout, each named `workflows-…`, and the same exclude file keeps them out of your checkout: `git status` never names one, and `git add -A` never takes one.

There is one copy of the state. Every session writes that one copy, whichever worktree it runs in: a builder working in a worktree of its own finds the same `.agentic-workflows/` through the repository's shared git directory, and no code worktree ever holds a `.agentic-workflows/` of its own. What is local to one machine stays off the branch: the knowledge base's store, the session caches, the recordings a verification run keeps by hash.

A project inside a larger repository works the same way, its state in the repository's main checkout. Code can also live in repositories nested inside the project's folder, clones of their own: Agentic Workflows finds them every time, with nothing to configure, and a code commit lands in each one it touches. The state stays in the project's own repository.

## Every action commits

Every change to the state goes through the engine, and every engine action commits what it wrote, together with any conversation log written since, on `agentic-workflows-state`. A state commit is built from a private index, so nothing staged in your checkout is ever swept into it, and it holds each path against the layout Agentic Workflows owns: a file the layout has no place for refuses the commit, naming it. Writes take turns under one lock, so the ledger stays one line of appends on one straight branch.

After every commit the engine pushes the state branch, wherever the project has a remote. A push that fails is a warning, never a stop: the commit stands, and the next boot pushes what was left behind.

Your code is committed through the same engine, by a different door: a code commit names its task, runs the project's tests and linters first, and lands on the task's branch, never on `agentic-workflows-state`. [The build](the-build.md) has how code lands as pull requests.

Boot also makes two small commits of its own on your code, on whatever branch your session has checked out, a feature branch included. One installs Agentic Workflows' hooks in the project's `.claude/settings.json` ("chore: install Agentic Workflows session hooks"), the other adds the line naming `.agentic-workflows/` to the project's `.gitignore` ("chore: ignore .agentic-workflows/ …"). Each is made only where the branch lacks it, so a branch cut before Agentic Workflows was set up gains them the first time a session boots there. Together they are Agentic Workflows' trace in your code, which tells a project that has lost its state from one being set up for the first time.

## What protects it

The state worktree is locked when it is created, with the reason "Agentic Workflows state, do not remove". A hook Agentic Workflows installs in the project's Claude Code settings, before every shell command, refuses committing in the state worktree by hand, and writing by shell to a file only the engine writes, such as a manifest or the ledger. Reading any of them passes. A second hook, before every file write, refuses an edit to those files, and any write under `.agentic-workflows/` outside the layout. Both hold whether or not Agentic Workflows' Claude Code mod runs.

The ledger itself is checked on every read: on disk it must begin, byte for byte, with what the state branch last committed. Anything changed, removed or reordered stops the engine, showing the line it found.

On GitHub, setup offers a rule on the repository refusing the state branch's deletion and any push to it that isn't a fast-forward, for anything run outside Claude Code, and sets it only on your yes. Without a remote, the lock is the protection.

Every git call the engine makes in the state worktree runs with hooks off and git's inherited environment cleared, so a hook in your code repository never fires on a state commit.

## Boot keeps it whole

Boot runs at the start of every Agentic Workflows conversation, and checks the state worktree and branch each time:

- **A fresh clone.** The remote has `agentic-workflows-state` and this clone has no worktree: boot adds it, locked. Nothing is asked.
- **A lost worktree or lock.** Boot re-adds the worktree, or locks it again.
- **A lost local branch.** Boot restores it from the remote.
- **A branch missing from the remote.** Boot pushes it back.
- **Gone everywhere.** The branch is in neither this clone nor the remote, in a repository that shows Agentic Workflows was set up — its hooks in `.claude/settings.json`, or its `.gitignore` line. Boot stops and says so, with two ways on. If another clone still has the branch, run Agentic Workflows there: its boot pushes it back, and this clone restores it next time. Otherwise, on your yes, boot starts a fresh state branch, and the project is met as one whose code predates Agentic Workflows: you are offered a read of the code to rebuild what it can. The earlier decisions, logs and ledger are gone; your code and its history are not.

A new project is told apart from a lost one by that same trace: boot commits its hooks and the `.gitignore` line only after the state branch exists, so a setup cut short never reads as lost state. Agentic Workflows runs only inside a git repository; in a folder in none, boot stops before writing anything, and never offers to make one.

## A second machine

Work on one machine at a time and the state branch never diverges: every commit is pushed, and the next machine's boot fast-forwards to it. It diverges only where a push failed, and then boot merges it before anything writes the state, without asking you to run anything.

The merge is the engine's, never git's, so nothing is installed per clone. It takes one new commit on top of the remote's tip, so nothing pushed is ever rewritten. The ledger is unioned by id, this machine's entries after the remote's, keeping it append-only. Manifests merge field by field against their common ancestor: a field one side changed takes that side's value, and a field both set alike takes it. The tracker's store merges by its own records the same way. A few fields never stop it: the project's id, where the remote's stands, among them. Where both machines changed any other field to different values — say, which horizon a roadmap item sits on — the merge stops and shows the field with each machine's value as a row, and your pick finishes it.

Your record of answers for the [ask rule](trust.md) is per machine, kept at user level rather than on the branch, so each machine counts and judges its own calls.

## What is kept, and where

The state branch holds what the work is built from and what it leaves behind:

- the project manifest: the work units, the roadmap, the drivers, the environment setup;
- the ledger, `.ledger.jsonl`, one entry a line;
- each work unit's manifest, its topics' briefs and logs, its experiments, mail, spikes and the files you shared;
- each work unit's one spec;
- the build's log and notes for later, each task's account with its review rounds' reports, each phase review's reports and the verification runs;
- the review phase's rounds and its report;
- a quick-fix's short record after the work;
- the inbox, and the product's conversation: its logs, its picture, the roadmap items' notes, its files;
- the tracker's own store, kept by its driver.

Off the branch, ignored: `.agentic-workflows/.cache/`, each session's scratch and presence, and `.agentic-workflows/.knowledge/`, the knowledge base's store, rebuilt from the records, and its config, kept per copy of the project. At user level, in `~/.config/agentic-workflows/`: your system config, credentials, the trust log, the record of you, and each conversation's own folder.

## Moving a project across

A project from before the reshape, kept in a `.workflows/` folder on its code branch, is moved onto the state branch by the migration the first time a session boots there after the update. It runs as one sequence, and where a step needs judgment the session carries it out while you wait it out, answering only what it asks: splitting each old document into its decisions and its conversation, writing each topic's record, and cutting the plan of a piece of work whose building had started into phases. A decision whose old documents do not show who made it is carried over, never yours. The migration never reads the code for its records: a record says what its documents decided, and the code is the truth of what is built. Where later work finds the code doing something else than any decision the migration brought across, it records that as a finding on the decision, and settles which stands only when the work in hand turns on it, always before a build would undo what the code does: where the code plainly stands and the change is easy to undo, Claude replaces the decision with what the code does, a call of its own that goes by your [trust](trust.md) counts; where either could stand, the decision looks right and the later code wrong, or the change is hard to undo, it asks you, before the build changes the code. Code that does not yet do what was decided, in a part the build has not reached, is work still to do, not drift; code that no longer does it, in a part built and changed since, counts as built otherwise. At the end you review what it did, and your yes makes the migration's commit: the state branch's first commit, then one on your code branch that takes `.workflows/` out. Files the migration found no place for are kept as they were, under a work unit's `assets/legacy/` or the product's, and Claude is told the folder is there whenever it works in that piece of work, or in the product's conversation. Nothing is committed on your code branch before your yes, and the commit your yes makes there is not pushed: pushing it is yours. Your settings and credentials from before, in `~/.config/workflows/`, are copied into `~/.config/agentic-workflows/`, and the old folder is left as it was, so a project not yet migrated keeps reading it. Agentic Workflows' own settings and credentials are never overwritten: a later project's migration copies only what Agentic Workflows' folder still lacks.

A project from version 0.9.x, whose state is in `.ledger/` on a branch named `ledger-state`, is moved across the same way, the first time a session boots there after the update: the state folder is moved whole to `.agentic-workflows/`, the branch renamed `agentic-workflows-state`, and your settings and credentials copied from `~/.config/ledger/` into `~/.config/agentic-workflows/`, keeping whatever the new folder already holds; the old folder stays for any project on the Mac still on version 0.9.x, for you to delete once none is. Work in flight comes across under the new names: work set aside, a task's or a quick fix's worktree, and a merge into a unit's branch held for its conflicts. What the move can't carry, it names, changing nothing, for you to put right on version 0.9.8: a unit in progress with tasks committed under the old names, which its build reads from the code's history; the move onto the state branch stopped part-way; and a state branch that has moved on in this clone and on the remote both, as it has while a merge of the state waits for your pick. Going back installs version 0.9.8 pinned, which an update never moves, so once each is put right, install this version again with `npx agntc add leeovery/agentic-workflows`. At the end you review what changed, with any of the project's scripts still reading a `LEDGER_` variable named, and your yes commits it. The remote keeps its `ledger-state` branch, and the GitHub rule protecting it where you set one, until you remove them, once every clone of the project has moved across. Branches made before this update still carry version 0.9.x, so take the update there before working on them.

import type {
  On,
  PromptOrigin,
  RenderElement,
  RenderInput,
  RenderSurface,
  SessionMessage,
} from 'claude-code'
import {
  describe,
  expect,
  mock,
  test,
  tier,
  type Engine,
  type MockClock,
  type Mounted,
} from 'claude-code/testing'

import BOARD from './fixtures/board-build.mjs'
import EPIC_MENU from './fixtures/menu-epic.mjs'
import START_MENU from './fixtures/menu-start.mjs'
import STATE_LOST from './fixtures/menu-state-lost.mjs'

tier('user')

const SESSION = {
  cwd: '/work',
  surface: 'terminal' as RenderSurface,
  isInteractive: true,
}

/**
 * The Desktop app's Code tab starting the session: an SDK host, drawing
 * nowhere until the app attaches.
 */
const DESKTOP_SESSION = { cwd: '/work', surface: null, isInteractive: false }

/** The band on a 72 by 24 terminal, not fullscreen: its rows are the terminal's. */
const BAND = {
  hasSurvey: false,
  isWorking: false,
  maxRows: 24,
  bodyColumns: 72,
  scroll: { offset: 0, bodyRows: 23 },
  view: {},
}

const DRAWING: RenderInput<'AbovePrompt', 'terminal'> = {
  surface: 'terminal',
  component: 'AbovePrompt',
  requestId: 'band',
  viewport: { columns: 72, rows: 24 },
  props: BAND,
}

/** What the engine draws in the band beneath the mod. */
const BENEATH: RenderElement = { type: 'Text', children: ['? for shortcuts'] }

const GATE_LINE = '=== GATE (json for a gate surface — never display) ==='

/** A process whose session announced the gate surface before the mod loaded. */
const ANNOUNCING = { AGENTIC_WORKFLOWS_GATE_SURFACE: '1' }

/**
 * The person's home directory, as the process names it — under `/Users`,
 * since the kit's host check refuses macOS's automounted `/home`.
 */
const HOME = '/Users/person'

/** Claude Code's terminal app, as its process holds it: where the mod applies. */
const TERMINAL_APP = { CLAUDE_CODE_ENTRYPOINT: 'cli', HOME }

/** The Desktop app's Code tab, as its process holds it over the terminal app's. */
const DESKTOP_APP = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop' }

/** The screens the band draws on, each as its app starts the session and attaches. */
const BAND_SURFACES = ['terminal', 'desktop'] as const

const APPS = {
  terminal: { env: {}, surfaces: ['terminal'], session: SESSION },
  desktop: { env: DESKTOP_APP, surfaces: ['desktop'], session: DESKTOP_SESSION },
} as const

/** The oldest Claude Code the mod runs on, as the session answers its version. */
const OLDEST = '2.1.287'

/**
 * What a session start that applies sets first, for every child it starts:
 * the gate surface, and the handoff beside it.
 */
const ANNOUNCEMENTS = [
  { name: 'AGENTIC_WORKFLOWS_GATE_SURFACE', value: '1' },
  { name: 'AGENTIC_WORKFLOWS_HANDOFF', value: '1' },
]

/** Agentic Workflows' system config directory, in the person's home. */
const CONFIG = `${HOME}/.config/agentic-workflows`

/** A file in the folder of the conversation `id`, in the directory `config`. */
const inFolder = (id: string, file: string, config = CONFIG) =>
  `${config}/conversations/${id}/${file}`

/** The engine's mark that the conversation `id` runs Agentic Workflows. */
const marker = (id: string) => inFolder(id, 'workflow')

/** Where the conversation `id` keeps its band for a resume. */
const keptAt = (id: string) => inFolder(id, 'gate.json')

/** Where a send leaves what it answered: the conversation's folder. */
const sentAt = (id: string) => inFolder(id, 'sent.json')

/** Where a press leaves the row it sent, for the engine: beside the send's record. */
const pressedAt = (id: string) => inFolder(id, 'pressed.json')

/** Where the engine stamps the conversation `id` as booted. */
const bootedAt = (id: string) => inFolder(id, 'booted.json')

/** A boot stamp's bytes, which the mod carries and never parses: the engine owns its format. */
const STAMP = 'the engine’s own bytes, not JSON the mod could parse\n'

const COMMIT = 'Commit and continue to next task'
const AUTH = 'Continue "Auth"'
const HOLDER = 'in session (last active 4m ago)'

const OPTIONS = [
  {
    key: 'y',
    word: 'yes',
    head: COMMIT,
    tail: null,
    cue: null,
    holder: null,
    detail: null,
    struck: false,
    recommended: true,
  },
  {
    key: '2',
    word: null,
    head: AUTH,
    tail: 'planning',
    cue: null,
    holder: HOLDER,
    detail: null,
    struck: true,
    recommended: false,
  },
]

/** An epic menu: a topic another session holds above the one recommended. */
const HELD_FIRST = [
  {
    key: '1',
    word: null,
    head: AUTH,
    tail: 'discussion',
    cue: null,
    holder: HOLDER,
    detail: null,
    struck: true,
    recommended: false,
  },
  {
    key: '2',
    word: null,
    head: 'Start "Billing"',
    tail: 'planning',
    cue: null,
    holder: null,
    detail: null,
    struck: false,
    recommended: false,
  },
  {
    key: '3',
    word: null,
    head: 'Continue "Search"',
    tail: 'specification',
    cue: null,
    holder: null,
    detail: null,
    struck: false,
    recommended: true,
  },
]

const ANALYZE_DETAIL = 'All discussions are analyzed for natural groupings.'

/** A specification menu: a row with its detail over a back row. */
const DETAILED = [
  {
    key: '1',
    word: null,
    head: 'Analyze for groupings',
    tail: null,
    cue: null,
    holder: null,
    detail: ANALYZE_DETAIL,
    struck: false,
    recommended: true,
  },
  {
    key: 'b',
    word: 'back',
    head: 'Return to the previous menu',
    tail: null,
    cue: null,
    holder: null,
    detail: null,
    struck: false,
    recommended: false,
  },
]

/** A menu taller than a short band: eight topics, the first recommended, then back. */
const LONG = [
  ...Array.from({ length: 8 }, (_, n) => ({
    key: String(n + 1),
    word: null,
    head: `Continue "Topic ${n + 1}"`,
    tail: null,
    cue: null,
    holder: null,
    detail: null,
    struck: false,
    recommended: n === 0,
  })),
  {
    key: 'b',
    word: 'back',
    head: 'Return to the previous menu',
    tail: null,
    cue: null,
    holder: null,
    detail: null,
    struck: false,
    recommended: false,
  },
]

const COMMENT = {
  label: 'Comment',
  description: 'Request changes (triggers a fix round)',
  detail: null,
}

const ASK = {
  label: 'Ask',
  description: 'Ask about it',
  detail: null,
}

/** A question as a raise asks it, too long for a narrow band's one line. */
const LONG_QUESTION = 'Should a note made while offline sync the moment the network is back?'

const RESULT_SECTION = [
  '=== DISPLAY: task result (emit verbatim as a text code block (```text fence)) ===',
  'Task 1.1 — the login form validates',
]

const MENU_SECTION = [
  "=== MENU: task gate (emit verbatim as markdown (not a code block), then STOP for the user's response) ===",
  '· · · · · · · · · · · ·',
  '**`◆ Approve this task?`**',
  '',
  '**`y/yes`** → Commit and continue to next task',
  '',
]

const DRAWN_MENU = [
  '=== MENU: task gate (drawn above the prompt — do NOT emit it; stop and wait) ===',
  "The options are on screen as buttons. The user's answer arrives as their next message — typed by them, or sent for them by the workflows-gates plugin when they press a row. At a menu a row's key or word goes to --pick unchanged; at a raise only a number does, and t and e are its Technical and Explain rows.",
  '',
]

/** The menu as the engine wrote it, the payload taken out. */
const TEXT_MENU = [...RESULT_SECTION, ...MENU_SECTION].join('\n')

const IDLE_FOOTER = 'Click to choose · click again to send · or type'

type Stated = {
  options?: readonly unknown[]
  typed?: readonly unknown[]
  question?: string
  statement?: string
}

/** An engine response stating a gate, as the surface announces it. */
function announced(stated: Stated = {}, after: readonly string[] = []): string {
  const {
    options = OPTIONS,
    typed = [COMMENT],
    question = 'Approve this task?',
    statement = '',
  } = stated

  return [
    ...RESULT_SECTION,
    GATE_LINE,
    JSON.stringify({ gate: 'task gate', question, statement, options, typed }),
    ...MENU_SECTION,
    ...after,
  ].join('\n')
}

/**
 * The engine's response at the gate, as it reads the session's environment:
 * the gate stated where the session announced the surface, the menu as text
 * alone where it did not.
 */
const engineGate = (environment: ReadonlyMap<string, string>) =>
  environment.get('AGENTIC_WORKFLOWS_GATE_SURFACE') === '1' ? announced() : TEXT_MENU

/** The call Agentic Workflows makes at a gate; the mod never reads the command. */
const ENGINE_CALL = {
  tool: 'Bash' as const,
  command:
    'node .claude/skills/workflows-engine/scripts/engine.cjs render finish auth-flow',
}

/** The same call made inside a subagent's loop. */
const SUBAGENT_CALL = { ...ENGINE_CALL, agentId: 'a1' }

/** A call that only reads. */
const READ_CALL = { tool: 'Read' as const, file_path: '/work/README.md' }

/** The same read made inside a subagent's loop. */
const SUBAGENT_READ = { ...READ_CALL, agentId: 'a1' }

/** The engine's boot, as `/workflows` runs it. */
const BOOT_CALL = {
  tool: 'Bash' as const,
  command: 'node .claude/skills/workflows-engine/scripts/engine.cjs boot',
}

/** The same boot run inside a subagent's loop. */
const SUBAGENT_BOOT = { ...BOOT_CALL, agentId: 'a1' }

/** The switch that gives the session Claude Code's SendUserMessage tool. */
const DISPLAY_TOOL = { name: 'CLAUDE_CODE_PEWTER_OWL_TOOL', value: 'true' }

/** The settings an Agentic Workflows session runs under, as the mod writes them. */
const HARNESS_ON = [
  { name: 'CLAUDE_CODE_THINKING_DISPLAY_UPDATES', value: 'false' },
  { name: 'CLAUDE_CODE_SILENT_TURN_REMINDER', value: 'false' },
]

/** The same settings unset, which puts Claude Code's own back. */
const HARNESS_OFF = HARNESS_ON.map(({ name }) => ({ name, value: undefined }))

/** What the mod wrote of those settings, in order. */
const harnessIn = (written: readonly { name: string; value?: string }[]) =>
  written.filter(({ name }) =>
    HARNESS_ON.some(setting => setting.name === name),
  )

/** A person's own values of those settings, set before Claude Code started. */
const OWN = {
  CLAUDE_CODE_THINKING_DISPLAY_UPDATES: '1',
  CLAUDE_CODE_SILENT_TURN_REMINDER: 'true',
}

/**
 * Those settings as the process holds them, and whatever the mod keeps of
 * them there: a name it does not hold is left out.
 */
const harnessHeld = (environment: ReadonlyMap<string, string>) =>
  Object.fromEntries(
    [...environment].filter(
      ([name]) => name.startsWith('AGENTIC_WORKFLOWS_HARNESS') || name in OWN,
    ),
  )

/** How Claude Code names its own tools as it describes them. */
const BUILT_IN = { plugin: 'engine', tier: 'core' as const }

/** The session ending for a /clear, which goes on in the same process. */
const CLEARED = {
  reason: 'clear' as const,
  sessionId: 's0',
  resume: { id: 's0' },
}

/** The conversation a clear the mod runs goes on as. */
const AFTER_CLEAR = 's1'

/** What a handoff sends, and the line naming where the work goes. */
const CONTINUATION = 'Invoke `/workflows-discussion-process feature note-window`.'
const WHERE = '→ Discussion · note-window'

/** What the model reads of a handoff: which way the work goes, and the line. */
const HANDOFF_SECTIONS = [
  '=== DATA (reason from this — never display or parse the sections below) ===',
  'handoff: mod',
  'skill: workflows-discussion-process',
  'args: feature note-window',
  '=== DISPLAY: handoff (emit verbatim as a text code block (```text fence) — do not stop; continue as the skill instructs) ===',
  WHERE,
]

/** A handoff as the engine answers it under the mod's announcement. */
const HANDED_OFF = [
  ...HANDOFF_SECTIONS,
  '=== HANDOFF (json for the gate mod — never display) ===',
  JSON.stringify({
    skill: 'workflows-discussion-process',
    args: 'feature note-window',
    text: CONTINUATION,
    line: WHERE,
  }),
  '',
].join('\n')

/** The call that hands the work on. */
const HANDOFF_CALL = {
  tool: 'Bash' as const,
  command:
    'node .claude/skills/workflows-engine/scripts/engine.cjs handoff workflows-discussion-process feature note-window',
}

/** The same call made inside a subagent's loop. */
const SUBAGENT_HANDOFF = { ...HANDOFF_CALL, agentId: 'a1' }

/**
 * What the mod asks of the world carrying a handoff: the clear, the send's
 * record and the send, then the toast saying where the work went.
 */
const CARRIED = ['clear', 'write', `submit ${CONTINUATION}`, `toast Handed off ${WHERE}`]

/** What the mod asked of the world, the band's redraws left out. */
const askedOf = (calls: readonly string[]) =>
  calls.filter(call => call !== 'invalidate')

/** The main conversation's turn ending with its answer given. */
const TURN_END = {
  answer: 'The gate is on screen.',
  durationMs: 1200,
  isAborted: false,
  turnId: 't0',
  reason: 'answer' as const,
}

/** The main conversation's turn ended by the person's Esc. */
const INTERRUPTED = { ...TURN_END, isAborted: true, reason: 'aborted' as const }

/** The person leaving: the process ends, and a fresh one resumes it. */
const QUIT = {
  reason: 'prompt_input_exit' as const,
  sessionId: 's0',
  resume: { id: 's0' },
}

/** Another conversation resumed in this process in the ending one's place. */
const RESUMED = { ...QUIT, reason: 'resume' as const }

/** A message with no tool call in it. */
const said = (role: SessionMessage['role'], text: string): SessionMessage => ({
  role,
  text,
  toolUses: [],
})

/** A Bash call the model made and its answer, as the transcript holds them. */
const called = (
  id: string,
  command = ENGINE_CALL.command,
): SessionMessage[] => [
  {
    role: 'assistant',
    text: '',
    toolUses: [{ tool_use_id: id, tool: 'Bash', input: { command } }],
  },
  {
    role: 'user',
    text: '',
    toolUses: [],
    toolResults: [{ tool_use_id: id, text: '', isError: false }],
  },
]

/** A conversation at the task gate: its call, then the model's word at the stop. */
const AT_GATE = [
  said('user', '/workflows'),
  ...called('toolu_1'),
  said('assistant', TURN_END.answer),
]

/** The conversation once an answer at the task gate drew the next gate. */
const AT_NEXT_GATE = [
  ...AT_GATE,
  said('user', 'yes'),
  ...called('toolu_2'),
  said('assistant', 'Next.'),
]

/** The conversation once it moved on from the task gate by talk alone. */
const MOVED_ON = [
  ...AT_GATE,
  said('user', 'carry on'),
  said('assistant', 'Carried on.'),
]

/** The conversation once the task gate was answered, before anything more. */
const ANSWERED = [...AT_GATE, said('user', 'yes')]

/** The line Claude Code writes when the person's Esc stops a turn. */
const INTERRUPTION = said('user', '[Request interrupted by user]')

/** The line Claude Code writes when the person's Esc lands during a tool call. */
const INTERRUPTION_MID_TOOL_USE = said('user', '[Request interrupted by user for tool use]')

/** What Claude Code puts in the model's place, resuming after an Esc. */
const NO_RESPONSE = said('assistant', 'No response requested.')

/**
 * A genuine step — the model calls the engine again — whose own words happen
 * to read as the reply Claude Code puts in the model's place after an Esc.
 * No guard mistakes it for that artifact: it still has the call.
 */
const CALLS_WHILE_SAYING_NO_RESPONSE: SessionMessage = {
  role: 'assistant',
  text: 'No response requested.',
  toolUses: [{ tool_use_id: 'toolu_9', tool: 'Bash', input: { command: ENGINE_CALL.command } }],
}

/** Another conversation, at a gate of its own, stopped on the same words. */
const ELSEWHERE_AT_GATE = [
  said('user', '/workflows'),
  ...called('toolu_9'),
  said('assistant', TURN_END.answer),
]

/** A conversation that ran the engine's boot, then came to the task gate. */
const BOOTED = [
  said('user', '/workflows'),
  ...called('toolu_0', BOOT_CALL.command),
  ...called('toolu_1'),
  said('assistant', TURN_END.answer),
]

/** The task gate as the payload states it. */
const TASK_GATE = {
  name: 'task gate',
  question: 'Approve this task?',
  statement: '',
  options: OPTIONS,
  typed: [COMMENT],
}

/** What a turn's end keeps of the conversation at the task gate. */
const KEPT_AT_GATE = {
  stamp: JSON.stringify(['assistant', TURN_END.answer, [], 'toolu_1']),
  gate: TASK_GATE,
}

const YEAR_MS = 365 * 24 * 60 * 60 * 1000

/**
 * What a press on the commit row leaves for the engine: the gate's name, the
 * row's answer, and when it was sent by the mod's clock, which starts at the
 * epoch.
 */
const PRESSED = {
  gate: 'task gate',
  answer: 'yes',
  at: new Date(0).toISOString(),
}

/** The band above the prompt, and the `Client` in it, as the surface mounts them. */
const MOUNT = {
  plugin: 'workflows-gates',
  surface: 'terminal' as const,
  component: 'AbovePrompt' as const,
  requestId: 'band',
  viewport: { columns: 72, rows: 24 },
  props: BAND,
}

/** The band with room for four rows at a time: the long menu on three pages. */
const SHORT_MOUNT = { ...MOUNT, props: { ...BAND, maxRows: 11 } }

/**
 * The world beneath the mod: the session it starts in, the process's
 * environment, the surfaces attached, its transcript, what a Bash call
 * answers, the prompt box, the files under the working directory, and the
 * prompts it submits.
 *
 * `env` is what the process holds at the start over the terminal app's own
 * environment, a name given `undefined` unset; each `$.env.set` changes it
 * and `written` records it, and `environment` holds it as it stands.
 * `version` is the Claude Code the session runs on, the oldest the mod runs
 * on unless given.
 * `calls` is what the mod asked of it, in order, and `toasts` each toast it
 * showed; `fills: false` is a box that refuses the text; `submits: false`
 * takes the submission but never lands it, which is the submit that fails,
 * and `drops` refuses it with that reason; `disk` holds each send's record a
 * second on its clock, which is the clock the mod reads; `lag` is awaited
 * before a read of the transcript, of a kept gate or of the engine's mark is
 * answered. A `clear` the mod runs ends the conversation for a /clear and
 * goes on as `AFTER_CLEAR` with an empty transcript, as core's does, and
 * `clears: false` refuses it. A submission made while idle resolves once the turn it opens
 * has started, as core's does; `engineWrites` changes what the next Bash call
 * answers, `reads` what the transcript holds, `resumesAs` the session's id,
 * and `stopsSubmitting` fails every submission from then on. The prompt box
 * holds what a fill put there until the person `types` over it, and
 * `boxHolds` reads it. `files` holds every file by its path, the folders of
 * the conversations among them: those `marked` by the engine at the start and
 * the gates `kept` for them, by session id, in the system config directory
 * under the person's home; `marks` is the engine marking one later. Every
 * drawing beneath the mod draws `BENEATH`, unless `stubsBeneath: false`
 * leaves each to what Claude Code draws there.
 *
 * @param engine the test's `$`, which opens the turns
 * @param on the test's `on`
 * @param stdout what the engine wrote
 * @param options the process's environment, the surfaces attached, whether the box, a submission and a clear take, the
 *   clock a slow disk writes on, what holds a read up, the conversations marked, the gates kept, and whether the
 *   drawings beneath the mod are stubbed
 */
function world(
  engine: Engine,
  on: On,
  stdout = '',
  options: {
    env?: Readonly<Record<string, string | undefined>>
    version?: string
    surfaces?: readonly RenderSurface[]
    fills?: boolean
    submits?: boolean
    drops?: string
    clears?: boolean
    disk?: MockClock
    lag?: (read: 'transcript' | 'kept' | 'mark') => Promise<void>
    marked?: readonly string[]
    kept?: Readonly<Record<string, unknown>>
    stubsBeneath?: boolean
  } = {},
) {
  const {
    env = {},
    version = OLDEST,
    surfaces = ['terminal'],
    fills = true,
    submits: isSubmitting = true,
    drops,
    clears = true,
    disk,
    lag,
    marked = [],
    kept = {},
    stubsBeneath = true,
  } = options

  const calls: string[] = []
  const filled: string[] = []
  const submitted: string[] = []
  const toasts: { text: string; timeoutMs?: number }[] = []
  const written: { name: string; value?: string }[] = []
  const files = new Map<string, string>([
    ...marked.map(id => [marker(id), ''] as const),
    ...Object.entries(kept).map(
      ([id, value]) => [keptAt(id), JSON.stringify(value)] as const,
    ),
  ])
  const environment = new Map(
    Object.entries({ ...TERMINAL_APP, ...env }).filter(
      (entry): entry is [string, string] => entry[1] !== undefined,
    ),
  )
  const clock = disk ?? mock.clock(on)

  let output = stdout
  let box = ''
  let submits = isSubmitting
  let transcript: readonly SessionMessage[] = []
  let sessionId = 's0'
  let turns = 0

  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.end', ($, e) => ({ sessionId: e.sessionId }))
  on('session.surfaces', () => ({ value: surfaces }))
  on('session.id', () => ({ value: sessionId }))
  on('session.version', () => ({ value: { version } }))

  on('session.messages', async () => {
    await lag?.('transcript')

    return { value: [...transcript] }
  })

  on('fs.exists', async ($, e) => {
    if (e.path.endsWith('/workflow')) {
      await lag?.('mark')
    }

    return { value: files.has(e.path) }
  })

  on('fs.read', async ($, e) => {
    const { path } = e

    if (path.endsWith('/gate.json')) {
      await lag?.('kept')
    }

    const text = files.get(path)

    if (text === undefined) {
      throw new Error(`ENOENT: ${path}`)
    }

    return { value: text }
  })

  if (stubsBeneath) {
    on('ui.render', () => BENEATH)
  }
  on('ui.message', () => ({}))
  on('turn.start', ($, e) => ({ turnId: e.turnId }))
  on('turn.complete', ($, e) => ({ text: e.answer }))

  on('ui.invalidate', ($, e, next) => {
    calls.push('invalidate')

    return next(e)
  })

  on('env.get', ($, e) => ({ value: environment.get(e.name) }))

  on('env.set', ($, e) => {
    written.push({ name: e.name, value: e.value })

    if (e.value === undefined) {
      environment.delete(e.name)
    } else {
      environment.set(e.name, e.value)
    }

    return { value: undefined }
  })

  on('prompt.fill', ($, e) => {
    calls.push(`fill ${e.text}`)
    filled.push(e.text)

    if (fills) {
      box = e.text
    }

    return { isFilled: fills }
  })

  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))

  on('fs.write', async ($, e) => {
    const { path } = e

    calls.push('write')
    files.set(path, e.text)

    if (path.endsWith('/sent.json')) {
      await disk?.sleep(1000)
    }

    return { value: undefined }
  })

  on('prompt.submit', async ($, e) => {
    calls.push(`submit ${e.text}`)
    submitted.push(e.text)

    if (!submits) {
      throw new Error('the prompt could not be sent')
    }

    if (drops !== undefined) {
      return { drop: drops }
    }

    if (e.turnId === undefined) {
      turns += 1
      await engine.turn.start({ text: e.text, turnId: `t${turns}` })
    }

    return { text: e.text, origin: e.origin }
  })

  on('ui.toast', ($, e) => {
    calls.push(`toast ${e.text}`)
    toasts.push({ text: e.text, timeoutMs: e.timeoutMs })

    return { value: undefined }
  })

  on('command.run', { command: 'clear' }, async () => {
    calls.push('clear')

    if (!clears) {
      throw new Error('the conversation could not be cleared')
    }

    await engine.session.end({
      reason: 'clear',
      sessionId,
      resume: { id: sessionId },
    })
    sessionId = AFTER_CLEAR
    transcript = []

    return {}
  })

  on('tool.call', { tool: 'Bash' }, () => ({
    result: { stdout: output, stderr: '', interrupted: false },
  }))

  on('tool.call', { tool: 'Read' }, ($, e) => ({
    result: {
      type: 'text' as const,
      file: {
        filePath: e.file_path,
        content: '',
        numLines: 0,
        startLine: 1,
        totalLines: 0,
      },
    },
  }))

  const engineWrites = (next: string) => {
    output = next
  }

  const reads = (messages: readonly SessionMessage[]) => {
    transcript = messages
  }

  const resumesAs = (id: string) => {
    sessionId = id
  }

  const marks = (id: string) => {
    files.set(marker(id), '')
  }

  const stopsSubmitting = () => {
    submits = false
  }

  const types = (text: string) => {
    box = text
  }

  return {
    calls,
    filled,
    submitted,
    toasts,
    written,
    environment,
    files,
    clock,
    engineWrites,
    reads,
    resumesAs,
    marks,
    stopsSubmitting,
    types,
    boxHolds: () => box,
  }
}

/** The engine answering `engine board` with a build's board, its banner one line. */
function boardAnswered(on: On) {
  on('session.root', () => ({ value: '/work' }))
  on('process.run', () => ({
    value: {
      exitCode: 0,
      stdout: `${JSON.stringify({ ok: true, ...BOARD })}\n`,
      stderr: '',
      isStdoutTruncated: false,
      isStderrTruncated: false,
    },
  }))
}

/** A gate rendered in a main-conversation turn that has since ended. */
async function presented(
  $: Engine,
  session: typeof SESSION | typeof DESKTOP_SESSION = SESSION,
) {
  await $.session.start(session)
  await $.tool.call(ENGINE_CALL)
  await $.turn.complete(TURN_END)
}

/** A submission made while idle from somewhere other than this mod's band. */
const submitFrom = ($: Engine, origin: PromptOrigin, text = 'ping') =>
  $.prompt.submit({ text, wait: false, origin })

/** A submission joining the running turn `turnId`. */
const joinFrom = (
  $: Engine,
  origin: PromptOrigin,
  turnId: string,
  text = 'yes',
) => $.prompt.submit({ text, wait: false, origin, turnId })

/** The person leaving the conversation, then a fresh load resuming it. */
async function quitAndResume($: Engine) {
  await $.session.end(QUIT)
  await $.session.start(SESSION)
}

/**
 * What the last send in the conversation `id` recorded in its folder, read
 * back as the mod wrote it.
 */
function sentIn(files: Map<string, string>, id = 's0'): unknown {
  const text = files.get(sentAt(id))

  expect(text, 'a send record was written').toBeDefined()

  return JSON.parse(text ?? 'null')
}

/** What the last press in the conversation `id` recorded for the engine. */
function pressedIn(files: Map<string, string>, id = 's0'): unknown {
  const text = files.get(pressedAt(id))

  expect(text, 'a press record was written').toBeDefined()

  return JSON.parse(text ?? 'null')
}

/**
 * What the conversation `id` keeps of its band, read back as the mod wrote
 * it; undefined where its folder keeps no gate file.
 */
function keptIn(files: Map<string, string>, id = 's0'): unknown {
  const text = files.get(keptAt(id))

  return text === undefined ? undefined : JSON.parse(text)
}

/**
 * A plugin above the mod that leaves, in `trace.json`, how each of the mod's
 * `tool.call` hooks settled: one that failed reads `caught`.
 */
const OBSERVED = {
  plugins: [
    {
      name: 'observer',
      tier: 'prepend' as const,
      register(on: On) {
        on('tool.call', async ($, e, next) => {
          const result = await next(e)
          const outcomes = next.trace
            .filter(link => link.plugin === 'workflows-gates')
            .map(link => link.outcome)

          await $.fs.write('trace.json', JSON.stringify(outcomes))

          return result
        })
      },
    },
  ],
}

/** How the mod's hooks settle when none of them fails. */
const PASSED = ['returned']

/** How the mod's `tool.call` hooks settled, as the observer left it. */
function outcomesIn(files: Map<string, string>): unknown {
  const [, text] = [...files].find(([path]) => path.endsWith('trace.json')) ?? []

  return JSON.parse(text ?? 'null')
}

/** The Bash result's own record, which is what the mod answers with. */
function stdoutOf(result: { result?: unknown }): string {
  return (result.result as { stdout: string }).stdout
}

/** What the band renders, without the plugin attribution Claude Code tags it with. */
async function rendered($: Engine, input: RenderInput<'AbovePrompt', RenderSurface>) {
  const { part: _, ...shown } = (await $.ui.render(input)) as RenderElement & { part?: unknown }
  return shown
}

/** Whether the band draws a gate over what the engine draws beneath, on `surface`. */
async function isDrawn($: Engine, surface: RenderSurface = 'terminal') {
  return JSON.stringify(await rendered($, { ...DRAWING, surface })) !== JSON.stringify(BENEATH)
}

type Band = Mounted<(typeof BAND_SURFACES)[number], 'AbovePrompt'>

/** What an element of a drawn tree shows, its children's text in order. */
const shownIn = (node: unknown): string =>
  typeof node === 'string'
    ? node
    : ((node as { children?: unknown[] }).children ?? []).map(shownIn).join('')

/** Every line the board drew in its region, top to bottom, as it reads. */
async function linesOf(ui: Band) {
  const board = (await ui.drawn({ in: 'gate' })) as { children: unknown[] }

  return board.children.map(shownIn)
}

/** The line of the region showing `text`: where the pointer lands on it. */
async function lineOf(ui: Band, text: string) {
  return (await linesOf(ui)).findIndex(line => line.includes(text))
}

/** A click on the line showing `text`. */
async function click(ui: Band, text: string) {
  const y = await lineOf(ui, text)

  expect(y, `a line shows ${text}`).toBeGreaterThanOrEqual(0)

  await ui.pointer({ type: 'down', x: 4, y, button: 'left', in: 'gate' })
}

/** The pointer resting on the line showing `text`. */
async function hover(ui: Band, text: string) {
  await ui.pointer({ type: 'move', x: 4, y: await lineOf(ui, text), in: 'gate' })
}

/** The innermost element the board drew showing `text`: a run, not its line. */
async function runOf(ui: Band, text: string | RegExp) {
  return (await ui.findAll({ type: 'Text', in: 'gate', text })).at(-1)
}

/** The background a row's head draws on. */
async function backgroundOf(ui: Band, head: string) {
  return (await runOf(ui, head))?.props.backgroundColor
}

/** What the footer says: the last lines the board drew with words, as one. */
async function footerOf(ui: Band) {
  const lines = (await linesOf(ui)).map(line => line.trim())
  const end = lines.findLastIndex(line => line !== '')
  const start = lines.slice(0, end).findLastIndex(line => line === '') + 1

  return lines.slice(start, end + 1).join(' ')
}

/** The pager as the band draws it: which page shows, of how many. */
async function pagerOf(ui: Band) {
  return (await linesOf(ui)).find(line => line.includes('↓ next'))?.trim()
}

/** A click on the pager's `word`, where the band draws it. */
async function turn(ui: Band, word: string) {
  const lines = await linesOf(ui)
  const y = lines.findIndex(line => line.includes('↓ next'))
  const x = lines[y]?.indexOf(word) ?? -1

  expect(x, `the pager shows ${word}`).toBeGreaterThanOrEqual(0)

  await ui.pointer({ type: 'down', x, y, button: 'left', in: 'gate' })
}

/** The line the cursor mark is on. */
async function cursorOf(ui: Band) {
  return (await linesOf(ui)).find(line => line.startsWith('▌'))?.trimEnd()
}

describe('register', () => {
  test('every session start in Claude Code’s terminal app announces the gate surface and the handoff to every child it starts', async ($, on) => {
    const { written } = world($, on)

    await $.session.start(SESSION)
    await quitAndResume($)

    expect(written).toEqual([
      ...ANNOUNCEMENTS,
      DISPLAY_TOOL,
      ...ANNOUNCEMENTS,
      DISPLAY_TOOL,
    ])
  })

  for (const entrypoint of ['claude-desktop', 'claude-desktop-3p']) {
    test(`every session start in the Desktop app’s Code tab (${entrypoint}) announces the gate surface and the handoff, though it draws nowhere until the app attaches`, async ($, on) => {
      const { written } = world($, on, '', {
        env: { CLAUDE_CODE_ENTRYPOINT: entrypoint },
        surfaces: [],
      })

      await $.session.start(DESKTOP_SESSION)
      await quitAndResume($)

      expect(written).toEqual([
        ...ANNOUNCEMENTS,
        DISPLAY_TOOL,
        ...ANNOUNCEMENTS,
        DISPLAY_TOOL,
      ])
    })
  }

  for (const version of [OLDEST, '2.1.300', '2.2.0', '3.0.0']) {
    test(`a session on Claude Code ${version} announces the gate surface and the handoff, and switches the display tool on`, async ($, on) => {
      const { written } = world($, on, '', { version })

      await $.session.start(SESSION)

      expect(written).toEqual([...ANNOUNCEMENTS, DISPLAY_TOOL])
    })
  }

  const elsewhere: {
    where: string
    env?: Readonly<Record<string, string | undefined>>
    version?: string
    scenario?: string
  }[] = [
    {
      where: 'on Claude Code on the web',
      env: { CLAUDE_CODE_REMOTE: 'true' },
      scenario: ' (6.S30)',
    },
    {
      where: 'in the VS Code extension',
      env: { CLAUDE_CODE_ENTRYPOINT: 'claude-vscode' },
    },
    {
      where: 'in a Desktop cloud session',
      env: { CLAUDE_CODE_ENTRYPOINT: 'remote_desktop' },
    },
    {
      where: 'in the Desktop app on the web',
      env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', CLAUDE_CODE_REMOTE: 'true' },
      scenario: ' (6.S30)',
    },
    {
      where: 'naming no entrypoint',
      env: { CLAUDE_CODE_ENTRYPOINT: undefined },
    },
    { where: 'on a version before 2.1.287', version: '2.1.286' },
    { where: 'on an older minor', version: '2.0.999' },
    { where: 'on an older major', version: '1.9.999' },
    {
      where: 'on a development build',
      version: '2.1.300-dev.20260920.t101500.sha1a2b3c4',
    },
    { where: 'on a version that does not parse', version: '2.1' },
    { where: 'naming no version', version: '' },
  ]

  for (const { where, env, version, scenario = '' } of elsewhere) {
    test(`a session ${where} is left untouched: nothing announced, no display tool, no harness, no band — the model reads the engine’s text${scenario}`, async ($, on) => {
      on('tool.describe', ($, e) => ({ description: e.description }))

      const { written, files, reads, environment, engineWrites } = world($, on, '', {
        env,
        version,
        marked: ['s0'],
        kept: { s0: KEPT_AT_GATE },
      })
      const before = new Map(files)

      reads(AT_GATE)

      await $.session.start(SESSION)

      expect(await isDrawn($), 'the kept gate is not drawn').toBe(false)

      await $.tool.call(BOOT_CALL)

      engineWrites(engineGate(environment))

      expect(stdoutOf(await $.tool.call(ENGINE_CALL))).toBe(TEXT_MENU)

      await $.turn.complete(TURN_END)

      expect(await isDrawn($), 'nor the engine’s gate').toBe(false)
      expect(
        await $.tool.describe({
          tool: 'SendUserMessage',
          description: 'The SendUserMessage tool.',
          provider: BUILT_IN,
        }),
        'the display tool keeps Claude Code’s own place',
      ).toEqual({ description: 'The SendUserMessage tool.' })

      await $.session.end(CLEARED)

      expect(written).toEqual([])
      expect(files).toEqual(before)
    })
  }

  test('a stated gate is cut out of what the model reads, the rest left alone', async ($, on) => {
    world($, on, announced())

    await $.session.start(SESSION)

    expect(stdoutOf(await $.tool.call(ENGINE_CALL))).toBe(
      [...RESULT_SECTION, ...DRAWN_MENU].join('\n'),
    )
  })

  test('a section under the menu stands where the menu stood', async ($, on) => {
    const after = [
      '=== DISPLAY: what follows (emit verbatim as a text code block (```text fence)) ===',
      'Still here.',
    ]
    world($, on, announced({}, after))

    await $.session.start(SESSION)

    expect(stdoutOf(await $.tool.call(ENGINE_CALL))).toBe(
      [...RESULT_SECTION, ...DRAWN_MENU.slice(0, 2), ...after].join('\n'),
    )
  })

  test('output stating no gate is answered as it came', async ($, on) => {
    const plain = [...RESULT_SECTION, ...MENU_SECTION].join('\n')
    world($, on, plain)

    await $.session.start(SESSION)

    expect(stdoutOf(await $.tool.call(ENGINE_CALL))).toBe(plain)
  })

  test('a payload not directly above its menu states no gate, and passes through', async ($, on) => {
    const apart = announced().replace(
      `\n${MENU_SECTION[0]}`,
      `\n\n${MENU_SECTION[0]}`,
    )
    world($, on, apart)

    await $.session.start(SESSION)

    expect(stdoutOf(await $.tool.call(ENGINE_CALL))).toBe(apart)

    await $.turn.complete(TURN_END)

    expect(await isDrawn($)).toBe(false)
  })

  for (const surface of ['vscode', 'mobile'] as const) {
    test(`with neither the terminal nor the Desktop app attached — ${surface} alone — the menu stays text, the payload taken out`, async ($, on) => {
      world($, on, announced(), { surfaces: [surface] })

      await $.session.start(SESSION)

      expect(stdoutOf(await $.tool.call(ENGINE_CALL))).toBe(TEXT_MENU)

      await $.turn.complete(TURN_END)

      expect(await isDrawn($)).toBe(false)
    })
  }

  test('the Desktop app alone gets the band: the gate cut out of what the model reads, drawn once the turn ends', async ($, on) => {
    world($, on, announced(), { env: DESKTOP_APP, surfaces: ['desktop'] })

    await $.session.start(DESKTOP_SESSION)

    expect(stdoutOf(await $.tool.call(ENGINE_CALL))).toBe(
      [...RESULT_SECTION, ...DRAWN_MENU].join('\n'),
    )
    expect(await isDrawn($, 'desktop'), 'nothing draws while the model is still writing').toBe(false)

    await $.turn.complete(TURN_END)

    expect(await isDrawn($, 'desktop')).toBe(true)
  })

  test('the person’s message in the Desktop app — the SDK host’s own — takes the gate it answers off the band', async ($, on) => {
    const { engineWrites } = world($, on, announced(), {
      env: DESKTOP_APP,
      surfaces: ['desktop'],
    })

    await presented($, DESKTOP_SESSION)

    engineWrites('')

    await submitFrom($, { kind: 'sdk' }, 'yes')

    expect(await isDrawn($, 'desktop'), 'down as the turn it opens starts').toBe(false)

    await $.turn.complete(TURN_END)

    expect(await isDrawn($, 'desktop'), 'and nothing put back at its end').toBe(false)
  })

  for (const surface of BAND_SURFACES) {
    test(`with another screen attached beside the ${surface} the menu stays text, so every screen shows it (6.S30)`, async ($, on) => {
      const app = APPS[surface]

      world($, on, announced(), {
        env: app.env,
        surfaces: [surface, 'mobile'],
      })

      await $.session.start(app.session)

      expect(stdoutOf(await $.tool.call(ENGINE_CALL))).toBe(TEXT_MENU)

      await $.turn.complete(TURN_END)

      expect(await isDrawn($, surface), `the ${surface} draws no band for it`).toBe(false)
    })
  }

  test("a subagent's gate stays text, the payload taken out, and nothing is armed", async ($, on) => {
    const { calls } = world($, on, announced())

    await $.session.start(SESSION)

    expect(stdoutOf(await $.tool.call(SUBAGENT_CALL))).toBe(TEXT_MENU)

    await $.turn.complete(TURN_END)

    expect(calls).toEqual([])
    expect(await isDrawn($)).toBe(false)
  })

  test('a refused call passes through untouched, the hook never failing over it', OBSERVED, async ($, on) => {
    const refused = { deny: 'Bash is not allowed here' }

    on('tool.call', { tool: 'Bash' }, () => refused)
    const { files } = world($, on, announced())

    await $.session.start(SESSION)

    expect(await $.tool.call(ENGINE_CALL)).toEqual(refused)
    expect(outcomesIn(files)).toEqual(PASSED)

    await $.turn.complete(TURN_END)

    expect(await isDrawn($)).toBe(false)
  })

  test('an errored call passes through untouched, the hook never failing over it', OBSERVED, async ($, on) => {
    const errored = {
      isError: true as const,
      result: 'Exit code 1',
      text: 'Exit code 1',
    }

    on('tool.call', { tool: 'Bash' }, () => errored)
    const { files } = world($, on, announced())

    await $.session.start(SESSION)

    expect(await $.tool.call(ENGINE_CALL)).toEqual(errored)
    expect(outcomesIn(files)).toEqual(PASSED)

    await $.turn.complete(TURN_END)

    expect(await isDrawn($)).toBe(false)
  })

  test("a subagent's turn ending draws nothing; the conversation's does", async ($, on) => {
    const { calls } = world($, on, announced())

    await $.session.start(SESSION)
    await $.tool.call(ENGINE_CALL)
    await $.turn.complete({ ...TURN_END, turnId: 't1', agentId: 'a1' })

    expect(calls).toEqual([])
    expect(await isDrawn($)).toBe(false)

    await $.turn.complete(TURN_END)

    expect(await isDrawn($)).toBe(true)
  })

  test('the gate waits for the turn to end before it draws', async ($, on) => {
    const { calls } = world($, on, announced())

    await $.session.start(SESSION)

    const ui = await $.ui.mount(MOUNT)

    await $.tool.call(ENGINE_CALL)

    expect(calls, 'nothing redraws while the model is still writing').toEqual([])

    await ui.redraw()

    expect(await ui.find({ type: 'Client', key: 'gate' })).toBeUndefined()

    await $.turn.complete(TURN_END)

    expect(calls).toEqual(['invalidate'])

    await ui.redraw()

    expect(await ui.find({ type: 'Client', key: 'gate' })).toBeDefined()

    await ui.unmount()
  })

  test('an Esc on the turn that rendered a gate discards it, so nothing half-rendered draws', async ($, on) => {
    const { calls } = world($, on, announced())

    await $.session.start(SESSION)
    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(INTERRUPTED)

    expect(calls).toEqual([])
    expect(await isDrawn($)).toBe(false)

    await $.turn.complete(TURN_END)

    expect(await isDrawn($), 'the discarded gate is gone for good').toBe(false)
  })

  for (const surface of BAND_SURFACES) {
    test(`a drawn gate puts its rows in the band, over what was there — ${surface}`, async ($, on) => {
      const app = APPS[surface]

      world($, on, announced(), {
        env: app.env,
        surfaces: app.surfaces,
      })

      await presented($, app.session)

      const ui = await $.ui.mount({ ...MOUNT, surface })

      expect(await ui.find({ type: 'Client', key: 'gate' })).toMatchObject({
        props: { module: 'hooks/board.ts', width: 72, height: 10 },
      })

      expect(await ui.find({ text: '? for shortcuts' })).toBeDefined()

      expect(
        (await linesOf(ui)).map(line => line.trimEnd()),
        'the last line kept for the second row, held, to wrap onto',
      ).toEqual([
        '─'.repeat(72),
        '',
        '◆ Approve this task?',
        '',
        `▌ yes      ${COMMIT} (recommended)`,
        `  2        ${AUTH} — planning · ${HOLDER}`,
        `  Comment  ${COMMENT.description}`,
        '',
        `  ${IDLE_FOOTER}`,
        '',
      ])

      expect(await runOf(ui, COMMENT.description), 'a typed row draws dim').toMatchObject({
        props: { dimColor: true },
      })

      expect(await runOf(ui, AUTH), 'a held row is struck').toMatchObject({
        props: { strikethrough: true },
      })

      expect(
        await runOf(ui, ' (recommended)'),
        'the recommendation is bold in the accent colour',
      ).toMatchObject({ props: { bold: true, color: 'permission' } })

      expect(
        (await runOf(ui, HOLDER))?.props.strikethrough,
        'what holds it stands after the strike',
      ).toBeUndefined()

      expect(await runOf(ui, IDLE_FOOTER), 'the footer is dim').toMatchObject({
        props: { dimColor: true },
      })

      expect(await ui.findAll({ type: 'Button', in: 'gate' })).toEqual([])

      await ui.unmount()
    })
  }

  test('the band opens on the question alone, a long one wrapping level with its text, bold throughout', async ($, on) => {
    world($, on, announced({ question: LONG_QUESTION }))

    await presented($)

    const ui = await $.ui.mount({ ...MOUNT, props: { ...BAND, bodyColumns: 40 } })

    expect((await linesOf(ui)).slice(1, 5).map(line => line.trimEnd())).toEqual([
      '',
      '◆ Should a note made while offline sync',
      '  the moment the network is back?',
      '',
    ])

    expect(await runOf(ui, 'the moment the network is back?')).toMatchObject({
      props: { bold: true },
    })

    await ui.unmount()
  })

  test("a row's detail draws beneath it, dim, level with its label", async ($, on) => {
    world($, on, announced({ options: DETAILED }))

    await presented($)

    const ui = await $.ui.mount(MOUNT)
    const lines = await linesOf(ui)
    const row = await lineOf(ui, 'Analyze for groupings')

    expect(lines[row + 1]?.trimEnd(), 'the cursor bar runs down the whole row').toBe(
      `▌          ${ANALYZE_DETAIL}`,
    )
    expect(lines[row + 1]?.indexOf(ANALYZE_DETAIL)).toBe(
      lines[row]?.indexOf('Analyze for groupings'),
    )

    expect(await runOf(ui, ANALYZE_DETAIL)).toMatchObject({
      props: { dimColor: true },
    })

    await ui.unmount()
  })

  test('the shortcut letter is underlined in its word, and a bare number is not', async ($, on) => {
    world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    expect(await runOf(ui, /^y$/)).toMatchObject({
      props: { underline: true, color: 'permission' },
    })
    expect((await runOf(ui, /^es$/))?.props.underline).toBeUndefined()
    expect((await runOf(ui, /^2$/))?.props.underline).toBeUndefined()

    await ui.unmount()
  })

  test('the region is exactly as tall as the drawing, whatever the footer says', async ($, on) => {
    world(
      $,
      on,
      announced({
        options: DETAILED,
        typed: [ASK],
        question: LONG_QUESTION,
      }),
    )

    await presented($)

    const widths = [
      { columns: 72, row: 'Analyze for groupings', answer: '1' },
      { columns: 36, row: 'Return to the previous', answer: 'back' },
    ]

    for (const { columns, row, answer } of widths) {
      const ui = await $.ui.mount({
        ...MOUNT,
        props: { ...BAND, bodyColumns: columns },
      })
      const height = (await ui.find({ type: 'Client', key: 'gate' }))?.props.height
      const heights = [(await linesOf(ui)).length]

      await click(ui, row)
      heights.push((await linesOf(ui)).length)

      expect(await footerOf(ui), 'a pick is on the footer').toMatch(`${answer} is in your`)

      await click(ui, ASK.description)
      heights.push((await linesOf(ui)).length)

      expect(await footerOf(ui), 'the typed hint is on the footer').toMatch(/prompt$/)
      expect(heights, `${columns} columns: idle, picked, hinted`).toEqual([
        height,
        height,
        height,
      ])

      await ui.unmount()
    }
  })

  test('the band yields to a survey', async ($, on) => {
    world($, on, announced())

    await presented($)

    const drawn = await rendered($, {
      ...DRAWING,
      props: { ...BAND, hasSurvey: true },
    })

    expect(drawn).toEqual(BENEATH)
  })

  test('the band draws on the terminal and the Desktop app alone', async ($, on) => {
    world($, on, announced())

    await presented($)

    for (const surface of BAND_SURFACES) {
      expect(await isDrawn($, surface), surface).toBe(true)
    }

    for (const surface of ['vscode', 'mobile'] as const) {
      expect(await rendered($, { ...DRAWING, surface }), surface).toEqual(BENEATH)
    }
  })

  for (const surface of BAND_SURFACES) {
    test(`a click picks: the answer goes in the prompt box and its row is marked, nothing sent — ${surface}`, async ($, on) => {
      const app = APPS[surface]

      const { calls, filled, submitted } = world($, on, announced(), {
        env: app.env,
        surfaces: app.surfaces,
      })

      await presented($, app.session)

      const ui = await $.ui.mount({ ...MOUNT, surface })

      calls.length = 0

      await click(ui, COMMIT)

      expect(filled).toEqual(['yes'])
      expect(submitted).toEqual([])
      expect(calls).toEqual(['fill yes', 'invalidate'])

      expect(await backgroundOf(ui, COMMIT)).toBe('diffAddedDimmed')
      expect(await footerOf(ui)).toBe(
        'yes is in your prompt · click again to send',
      )
      expect(await runOf(ui, /^yes$/), 'the footer names the pick in bold').toMatchObject({
        props: { bold: true },
      })

      await ui.unmount()
    })
  }

  test('picking another row replaces the box and moves the mark', async ($, on) => {
    const { filled, submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await click(ui, COMMIT)
    await click(ui, AUTH)

    expect(filled).toEqual(['yes', '2'])
    expect(submitted).toEqual([])

    expect(await backgroundOf(ui, AUTH)).toBe('diffAddedDimmed')
    expect(await backgroundOf(ui, COMMIT)).toBeUndefined()
    expect(await footerOf(ui)).toMatch(/^2 is in your prompt/)

    await ui.unmount()
  })

  for (const surface of BAND_SURFACES) {
    test(`a second click on the picked row sends it: the box cleared, the send recorded, then submitted — ${surface}`, async ($, on) => {
      const app = APPS[surface]

      const { calls, files, submitted } = world($, on, announced(), {
        env: app.env,
        surfaces: app.surfaces,
      })

      await presented($, app.session)

      const ui = await $.ui.mount({ ...MOUNT, surface })

      await click(ui, COMMIT)

      calls.length = 0

      await click(ui, COMMIT)

      expect(submitted).toEqual(['yes'])

      expect(calls, 'the turn the answer opens takes the band down').toEqual([
        'fill ',
        'write',
        'write',
        'submit yes',
        'invalidate',
      ])

      expect(sentIn(files)).toEqual({
        answer: 'yes',
        question: 'Approve this task?',
        label: COMMIT,
      })

      await ui.redraw()

      expect(await ui.find({ type: 'Client', key: 'gate' })).toBeUndefined()

      await ui.unmount()
    })
  }

  test("a press records the gate's name, the row's answer and when it was sent by the mod's clock, in a file of its own beside the send's record", async ($, on) => {
    const { files, clock } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await click(ui, COMMIT)
    await clock.set(YEAR_MS)
    await click(ui, COMMIT)

    expect(pressedIn(files)).toEqual({ ...PRESSED, at: new Date(YEAR_MS).toISOString() })
    expect(sentIn(files)).toEqual({
      answer: 'yes',
      question: 'Approve this task?',
      label: COMMIT,
    })

    await ui.unmount()
  })

  test('Enter picks the row the cursor is on, and sends it once picked', async ($, on) => {
    const { filled, submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: 'return', in: 'gate' })

    expect(filled).toEqual(['yes'])
    expect(submitted).toEqual([])

    await ui.key({ key: 'return', in: 'gate' })

    expect(submitted).toEqual(['yes'])

    await ui.unmount()
  })

  test('a box that refuses the answer marks nothing, so the next press picks again', async ($, on) => {
    const { filled, submitted } = world($, on, announced(), { fills: false })

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: 'return', in: 'gate' })
    await ui.key({ key: 'return', in: 'gate' })

    expect(filled).toEqual(['yes', 'yes'])
    expect(submitted).toEqual([])
    expect(await backgroundOf(ui, COMMIT)).toBe('selectionBg')
    expect(await footerOf(ui)).toBe(IDLE_FOOTER)

    await ui.unmount()
  })

  test('a send that fails puts the answer back in the box, so the pick holds and a press retries', async ($, on) => {
    const { files, filled, submitted } = world($, on, announced(), {
      submits: false,
    })

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: 'return', in: 'gate' })
    await ui.key({ key: 'return', in: 'gate' })

    expect(submitted).toEqual(['yes'])
    expect(filled, 'picked, cleared to send, put back').toEqual(['yes', '', 'yes'])
    expect(sentIn(files), 'no send is left recorded').toBeNull()
    expect(pressedIn(files), 'no press is left recorded').toBeNull()
    expect(await ui.find({ type: 'Client', key: 'gate' })).toBeDefined()
    expect(await backgroundOf(ui, COMMIT)).toBe('diffAddedDimmed')
    expect(await footerOf(ui)).toBe(
      'yes is in your prompt · click again to send',
    )

    await ui.key({ key: 'return', in: 'gate' })

    expect(submitted).toEqual(['yes', 'yes'])
    expect(filled.at(-1)).toBe('yes')

    await ui.unmount()
  })

  test('a send a hook drops is no send: the answer goes back in the box and no send is left recorded', async ($, on) => {
    const { files, filled, submitted } = world($, on, announced(), {
      drops: 'held by another plugin',
    })

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: 'return', in: 'gate' })
    await ui.key({ key: 'return', in: 'gate' })

    expect(submitted).toEqual(['yes'])
    expect(filled, 'picked, cleared to send, put back').toEqual(['yes', '', 'yes'])
    expect(sentIn(files)).toBeNull()
    expect(pressedIn(files)).toBeNull()
    expect(await backgroundOf(ui, COMMIT), 'the pick holds').toBe('diffAddedDimmed')

    await ui.key({ key: 'return', in: 'gate' })

    expect(submitted, 'a press retries').toEqual(['yes', 'yes'])

    await ui.unmount()
  })

  test('a press while a send is under way sends nothing more', async ($, on) => {
    const disk = mock.clock(on)
    const { submitted } = world($, on, announced(), { disk })

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.post({ answer: 'yes' }, { in: 'gate' })

    const sending = ui.post({ answer: 'yes' }, { in: 'gate' })

    await disk.settle()

    const again = ui.post({ answer: 'yes' }, { in: 'gate' })

    await disk.settle()
    await disk.advance(1000)
    await Promise.all([sending, again])

    expect(submitted).toEqual(['yes'])

    await ui.unmount()
  })

  test('the arrows move the cursor, and Enter picks the row it is on', async ($, on) => {
    const { filled } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: 'down', in: 'gate' })
    await ui.key({ key: 'return', in: 'gate' })

    expect(filled).toEqual(['2'])

    await ui.unmount()
  })

  test('the arrows wrap round the rows', async ($, on) => {
    const { filled } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: 'up', in: 'gate' })
    await ui.key({ key: 'return', in: 'gate' })

    expect(filled, 'up from the first row lands on the last').toEqual(['2'])

    await ui.key({ key: 'down', in: 'gate' })
    await ui.key({ key: 'return', in: 'gate' })

    expect(filled, 'down from the last row lands on the first').toEqual([
      '2',
      'yes',
    ])

    await ui.unmount()
  })

  test('Enter on arrival picks the recommended row, never a held one above it', async ($, on) => {
    const { filled } = world($, on, announced({ options: HELD_FIRST }))

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: 'return', in: 'gate' })

    expect(filled).toEqual(['3'])

    await ui.unmount()
  })

  test('a redraw of the same gate leaves the cursor where the person put it', async ($, on) => {
    const { filled } = world($, on, announced({ options: HELD_FIRST }))

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: 'up', in: 'gate' })
    await ui.redraw({ ...BAND, scroll: { offset: 4, bodyRows: 12 } })
    await ui.key({ key: 'return', in: 'gate' })

    expect(filled).toEqual(['2'])

    await ui.unmount()
  })

  test('another gate on the same board starts the cursor by its own rows', async ($, on) => {
    const { filled, engineWrites } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: 'down', in: 'gate' })

    engineWrites(announced({ options: HELD_FIRST }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)
    await ui.redraw()
    await ui.key({ key: 'return', in: 'gate' })

    expect(filled).toEqual(['3'])

    await ui.unmount()
  })

  test("a row's own key picks it and takes the cursor there, so Enter then sends it", async ($, on) => {
    const { filled, submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: '2', in: 'gate' })

    expect(filled, 'one with no word answers as its key').toEqual(['2'])

    await ui.key({ key: 'return', in: 'gate' })

    expect(submitted).toEqual(['2'])

    await ui.unmount()
  })

  test("a row's own key picks it where the key column shows a word, wherever the cursor is", async ($, on) => {
    const { filled } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.key({ key: 'down', in: 'gate' })
    await ui.key({ key: 'y', in: 'gate' })

    expect(filled, 'the y of yes').toEqual(['yes'])

    await ui.unmount()
  })

  test('a click lands on the row under it: the second row sits on the sixth line', async ($, on) => {
    const { filled } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.pointer({ type: 'down', x: 4, y: 5, button: 'left', in: 'gate' })

    expect(filled).toEqual(['2'])

    await ui.unmount()
  })

  test('the button coming up after a click does nothing more: a click picks once, never sends', async ($, on) => {
    const { filled, submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)
    const y = await lineOf(ui, COMMIT)

    await ui.pointer({ type: 'down', x: 4, y, button: 'left', in: 'gate' })
    await ui.pointer({ type: 'up', x: 4, y, button: 'left', in: 'gate' })

    expect(filled).toEqual(['yes'])
    expect(submitted).toEqual([])

    await ui.unmount()
  })

  test("a click on a row's detail picks that row", async ($, on) => {
    const { filled } = world($, on, announced({ options: DETAILED }))

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await click(ui, ANALYZE_DETAIL)
    await click(ui, 'Return to the previous')

    expect(filled).toEqual(['1', 'back'])

    await ui.unmount()
  })

  test('the pointer moves the cursor, and the picked row keeps its colour under it', async ($, on) => {
    world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await hover(ui, AUTH)

    expect(await backgroundOf(ui, AUTH)).toBe('selectionBg')
    expect(await backgroundOf(ui, COMMIT)).toBeUndefined()

    await click(ui, AUTH)

    expect(await backgroundOf(ui, AUTH), 'picked, the cursor on it').toBe(
      'diffAddedDimmed',
    )

    await hover(ui, COMMIT)

    expect(await backgroundOf(ui, COMMIT)).toBe('selectionBg')
    expect(await backgroundOf(ui, AUTH)).toBe('diffAddedDimmed')
    expect(await lineOf(ui, '▌ yes'), 'the cursor mark follows').toBeGreaterThan(0)

    await ui.unmount()
  })

  test('a click on a typed row says how to type it, and changes nothing else', async ($, on) => {
    const { calls } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await click(ui, COMMIT)

    calls.length = 0

    await hover(ui, COMMENT.description)

    expect(await footerOf(ui), 'resting on it says nothing').toMatch(
      /^yes is in your prompt/,
    )

    await click(ui, COMMENT.description)

    expect(calls, 'the box and the pick are left alone').toEqual([])
    expect(await footerOf(ui)).toBe(
      'Comment — Esc, then type it in the prompt',
    )
    expect(await backgroundOf(ui, COMMIT)).toBe('diffAddedDimmed')

    await click(ui, AUTH)

    expect(await footerOf(ui), 'the footer follows the last click').toMatch(
      /^2 is in your prompt/,
    )

    await ui.unmount()
  })

  test('a post naming no row of the gate on screen does nothing', async ($, on) => {
    const { filled, submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await ui.post({ answer: 'sudo rm -rf /' }, { in: 'gate' })
    await ui.post({ answer: 'sudo rm -rf /' }, { in: 'gate' })

    expect(filled).toEqual([])
    expect(submitted).toEqual([])

    await ui.unmount()
  })

  for (const surface of BAND_SURFACES) {
    test(`a menu taller than the band shows its rows a page at a time over a pager, the region exactly the band’s height — ${surface}`, async ($, on) => {
      const app = APPS[surface]

      world($, on, announced({ options: LONG }), {
        env: app.env,
        surfaces: app.surfaces,
      })

      await presented($, app.session)

      const ui = await $.ui.mount({ ...SHORT_MOUNT, surface })

      expect(await ui.find({ type: 'Client', key: 'gate' })).toMatchObject({
        props: { height: 11 },
      })

      expect((await linesOf(ui)).map(line => line.trimEnd())).toEqual([
        '─'.repeat(72),
        '',
        '◆ Approve this task?',
        '',
        '▌ 1        Continue "Topic 1" (recommended)',
        '  2        Continue "Topic 2"',
        '  3        Continue "Topic 3"',
        '  4        Continue "Topic 4"',
        '  ↑ previous   ↓ next   page 1 of 3',
        '',
        `  ${IDLE_FOOTER}`,
      ])

      const heights = [(await linesOf(ui)).length]

      await turn(ui, '↓ next')
      heights.push((await linesOf(ui)).length)
      await turn(ui, '↓ next')
      heights.push((await linesOf(ui)).length)

      expect(await lineOf(ui, '↓ next'), 'the pager stays put under a short last page').toBe(8)

      await click(ui, 'Return to the previous')
      heights.push((await linesOf(ui)).length)

      expect(heights, 'first page, second, last, a pick on it').toEqual([11, 11, 11, 11])

      await ui.unmount()
    })
  }

  test('the pager draws its presses in the accent colour, one that goes nowhere dim', async ($, on) => {
    world($, on, announced({ options: LONG }))

    await presented($)

    const ui = await $.ui.mount(SHORT_MOUNT)

    expect(await runOf(ui, '↑ previous')).toMatchObject({ props: { dimColor: true } })
    expect(await runOf(ui, '↓ next')).toMatchObject({ props: { color: 'permission' } })
    expect((await runOf(ui, '↓ next'))?.props.dimColor).toBeFalsy()

    await ui.unmount()
  })

  test('a click on next turns the page and puts the cursor on its first row, and previous turns back', async ($, on) => {
    const { filled } = world($, on, announced({ options: LONG }))

    await presented($)

    const ui = await $.ui.mount(SHORT_MOUNT)

    await turn(ui, '↓ next')

    expect(await pagerOf(ui)).toBe('↑ previous   ↓ next   page 2 of 3')
    expect(await cursorOf(ui)).toBe('▌ 5        Continue "Topic 5"')

    await ui.key({ key: 'return', in: 'gate' })

    expect(filled, 'Enter takes the row the page opened on').toEqual(['5'])

    await turn(ui, '↑ previous')

    expect(await pagerOf(ui)).toBe('↑ previous   ↓ next   page 1 of 3')
    expect(await cursorOf(ui)).toBe('▌ 1        Continue "Topic 1" (recommended)')

    await ui.unmount()
  })

  test('a click on a press that goes nowhere, or on where the pager stands, does nothing', async ($, on) => {
    const { calls } = world($, on, announced({ options: LONG }))

    await presented($)

    const ui = await $.ui.mount(SHORT_MOUNT)
    const first = await linesOf(ui)

    calls.length = 0

    await turn(ui, '↑ previous')
    await turn(ui, 'page 1 of 3')

    expect(await linesOf(ui), 'no page before the first').toEqual(first)

    await turn(ui, '↓ next')
    await turn(ui, '↓ next')

    const last = await linesOf(ui)

    await turn(ui, '↓ next')

    expect(await linesOf(ui), 'no page after the last').toEqual(last)
    expect(calls, 'nothing reaches the prompt').toEqual([])

    await ui.unmount()
  })

  test('the arrows cross pages both ways and wrap round the rows, the page following the cursor', async ($, on) => {
    world($, on, announced({ options: LONG }))

    await presented($)

    const ui = await $.ui.mount(SHORT_MOUNT)

    for (let press = 0; press < 4; press += 1) {
      await ui.key({ key: 'down', in: 'gate' })
    }

    expect(await pagerOf(ui)).toMatch(/page 2 of 3$/)
    expect(await cursorOf(ui)).toBe('▌ 5        Continue "Topic 5"')

    await ui.key({ key: 'up', in: 'gate' })

    expect(await pagerOf(ui)).toMatch(/page 1 of 3$/)
    expect(await cursorOf(ui)).toBe('▌ 4        Continue "Topic 4"')

    for (let press = 0; press < 4; press += 1) {
      await ui.key({ key: 'up', in: 'gate' })
    }

    expect(await pagerOf(ui), 'up from the first row').toMatch(/page 3 of 3$/)
    expect(await cursorOf(ui)).toBe('▌ back     Return to the previous menu')

    await ui.key({ key: 'down', in: 'gate' })

    expect(await pagerOf(ui), 'down from the last row').toMatch(/page 1 of 3$/)
    expect(await cursorOf(ui)).toBe('▌ 1        Continue "Topic 1" (recommended)')

    await ui.unmount()
  })

  test('a row’s own key picks it on whatever page it sits, the page turning to it', async ($, on) => {
    const { filled } = world($, on, announced({ options: LONG }))

    await presented($)

    const ui = await $.ui.mount(SHORT_MOUNT)

    await ui.key({ key: 'b', in: 'gate' })

    expect(filled).toEqual(['back'])
    expect(await pagerOf(ui)).toMatch(/page 3 of 3$/)
    expect(await cursorOf(ui)).toBe('▌ back     Return to the previous menu')

    await ui.key({ key: '6', in: 'gate' })

    expect(filled).toEqual(['back', '6'])
    expect(await pagerOf(ui)).toMatch(/page 2 of 3$/)

    await ui.unmount()
  })

  test('the pointer resting on a row moves the cursor there, the page staying put', async ($, on) => {
    world($, on, announced({ options: LONG }))

    await presented($)

    const ui = await $.ui.mount(SHORT_MOUNT)

    await turn(ui, '↓ next')
    await hover(ui, 'Topic 7')

    expect(await backgroundOf(ui, 'Continue "Topic 7"')).toBe('selectionBg')
    expect(await cursorOf(ui)).toBe('▌ 7        Continue "Topic 7"')
    expect(await pagerOf(ui)).toMatch(/page 2 of 3$/)

    await ui.unmount()
  })

  test('a page of typed rows alone leaves the cursor where it was', async ($, on) => {
    const { filled } = world($, on, announced({ options: LONG }))

    await presented($)

    const ui = await $.ui.mount({ ...MOUNT, props: { ...BAND, maxRows: 10 } })

    await turn(ui, '↓ next')
    await turn(ui, '↓ next')
    await turn(ui, '↓ next')

    expect(await pagerOf(ui)).toMatch(/page 4 of 4$/)
    expect(await cursorOf(ui), 'no row of the page is under the cursor').toBeUndefined()

    await ui.key({ key: 'return', in: 'gate' })

    expect(filled, 'the first row of the page before').toEqual(['7'])

    await ui.unmount()
  })

  test('the board\'s banner takes the band\'s last line, beneath the gate, whose menu lays out whole in the rows it leaves', async ($, on) => {
    const { clock } = world($, on, announced({ options: LONG }), {
      marked: ['s0'],
      stubsBeneath: false,
    })

    boardAnswered(on)
    await presented($)

    const ui = await $.ui.mount(SHORT_MOUNT)

    await clock.settle()

    const { children } = (await ui.drawn()) as { children: RenderElement[] }

    expect(children.at(-1)).toMatchObject({ props: { key: 'banner' } })
    expect(await ui.find({ type: 'Client', key: 'gate' })).toMatchObject({
      props: { height: 10, props: { maxRows: 10 } },
    })
    expect((await linesOf(ui)).map(line => line.trimEnd())).toEqual([
      '─'.repeat(72),
      '',
      '◆ Approve this task?',
      '',
      '▌ 1        Continue "Topic 1" (recommended)',
      '  2        Continue "Topic 2"',
      '  3        Continue "Topic 3"',
      '  ↑ previous   ↓ next   page 1 of 4',
      '',
      `  ${IDLE_FOOTER}`,
    ])

    await ui.unmount()
  })

  test('the turn that answers the gate takes it off the band', async ($, on) => {
    world($, on, announced())

    await presented($)
    await $.turn.start({ text: 'yes', turnId: 't1' })

    expect(await isDrawn($)).toBe(false)
  })

  test('a gate still armed when a turn begins never draws', async ($, on) => {
    world($, on, announced())

    await $.session.start(SESSION)
    await $.tool.call(ENGINE_CALL)
    await $.turn.start({ text: 'yes', turnId: 't1' })
    await $.turn.complete({ ...TURN_END, turnId: 't1' })

    expect(await isDrawn($)).toBe(false)
  })

  test('a /clear takes the gate off the band, leaving no row of it to press', async ($, on) => {
    const { calls } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await click(ui, COMMIT)

    calls.length = 0

    await $.session.end(CLEARED)

    expect(calls).toEqual(['invalidate'])
    expect(await ui.find({ type: 'Client', key: 'gate' })).toBeUndefined()
    expect(await isDrawn($)).toBe(false)

    await ui.unmount()
  })

  test('a background turn after a /clear brings back no gate from before it', async ($, on) => {
    world($, on, announced())

    await presented($)
    await $.session.end(CLEARED)
    await submitFrom($, { kind: 'task-notification' })
    await $.turn.complete(TURN_END)

    expect(await isDrawn($)).toBe(false)
  })

  test('an Esc on the turn a press opened puts its gate back, unpicked', async ($, on) => {
    world($, on, announced())

    await presented($)

    let ui = await $.ui.mount(MOUNT)

    await click(ui, COMMIT)
    await click(ui, COMMIT)
    await ui.unmount()

    expect(await isDrawn($)).toBe(false)

    await $.turn.complete(INTERRUPTED)

    ui = await $.ui.mount(MOUNT)

    expect(await lineOf(ui, 'Approve this task?')).toBe(2)
    expect(await backgroundOf(ui, COMMIT)).toBe('selectionBg')
    expect(await footerOf(ui)).toBe(IDLE_FOOTER)

    await ui.unmount()
  })

  test('an Esc on a turn the person typed puts the gate back', async ($, on) => {
    world($, on, announced())

    await presented($)
    await submitFrom($, { kind: 'composer' }, 'hold on')
    await $.turn.complete(INTERRUPTED)

    expect(await isDrawn($)).toBe(true)
  })

  test('an Esc after the answer rendered the next gate leaves the band empty', async ($, on) => {
    const { engineWrites } = world($, on, announced())

    await presented($)
    await submitFrom($, { kind: 'composer' }, 'yes')

    engineWrites(announced({ options: HELD_FIRST }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(INTERRUPTED)

    expect(await isDrawn($), 'neither the answered gate nor the half-rendered one').toBe(false)
  })

  test('an Esc once the answer called any tool, a read as much as a write, leaves the band empty', async ($, on) => {
    world($, on, announced())

    await presented($)
    await submitFrom($, { kind: 'composer' }, 'yes')
    await $.tool.call(READ_CALL)
    await $.turn.complete(INTERRUPTED)

    expect(await isDrawn($)).toBe(false)
  })

  test("an Esc after a subagent's tool call alone still puts the answered gate back", async ($, on) => {
    world($, on, announced())

    await presented($)
    await submitFrom($, { kind: 'composer' }, 'yes')
    await $.tool.call(SUBAGENT_READ)
    await $.turn.complete(INTERRUPTED)

    expect(await isDrawn($)).toBe(true)
  })

  test('an Esc on a turn anyone else started leaves the band as it is, the pick on it included, whatever the turn called', async ($, on) => {
    world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await click(ui, COMMIT)
    await submitFrom($, { kind: 'task-notification' })
    await $.tool.call(READ_CALL)
    await $.turn.complete(INTERRUPTED)

    expect(await backgroundOf(ui, COMMIT)).toBe('diffAddedDimmed')
    expect(await footerOf(ui)).toMatch(/^yes is in your prompt/)

    await ui.unmount()
  })

  test('an Esc on a turn anyone else started, once it rendered another gate, empties the band: the model is at that gate’s stop', async ($, on) => {
    const { engineWrites } = world($, on, announced())

    await presented($)
    await submitFrom($, { kind: 'task-notification' })

    engineWrites(announced({ options: HELD_FIRST }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(INTERRUPTED)

    expect(await isDrawn($), 'neither the gate it began over nor the half-rendered one').toBe(false)
  })

  test('an Esc on a turn anyone else started, once it rendered the same gate again, leaves the band as it is', async ($, on) => {
    const { engineWrites } = world($, on, announced())

    await presented($)
    await submitFrom($, { kind: 'task-notification' })

    engineWrites(announced())

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(INTERRUPTED)

    const ui = await $.ui.mount(MOUNT)

    expect(await lineOf(ui, COMMIT)).toBeGreaterThan(0)

    await ui.unmount()
  })

  test('a turn anyone else started leaves the band live through it, and its end leaves the band as it was', async ($, on) => {
    const { engineWrites } = world($, on, announced())

    await presented($)

    engineWrites('')

    const others: PromptOrigin[] = [
      { kind: 'task-notification' },
      { kind: 'scheduled-trigger' },
      { kind: 'peer' },
      { kind: 'auto-continuation' },
      { kind: 'plugin', name: 'another-plugin' },
    ]

    for (const origin of others) {
      await submitFrom($, origin)

      expect(await isDrawn($), `${origin.kind}: the band stays through it`).toBe(true)

      await $.turn.complete(TURN_END)

      expect(await isDrawn($), `${origin.kind}: and after it`).toBe(true)
    }
  })

  test('a turn the person started, ending with no gate, puts nothing back', async ($, on) => {
    const { engineWrites } = world($, on, announced())

    // The Desktop app's Code tab runs the session as an SDK host, so the
    // person's message there arrives as the host's own.
    const theirs: PromptOrigin[] = [
      { kind: 'composer' },
      { kind: 'bridge' },
      { kind: 'sdk' },
      { kind: 'plugin', name: 'workflows-gates' },
    ]

    await $.session.start(SESSION)

    for (const origin of theirs) {
      await $.tool.call(ENGINE_CALL)
      await $.turn.complete(TURN_END)

      engineWrites('')

      await submitFrom($, origin, 'yes')
      await $.turn.complete(TURN_END)

      expect(await isDrawn($), origin.kind).toBe(false)

      engineWrites(announced())
    }
  })

  test("the person's press, sent and answered with no gate, puts nothing back", async ($, on) => {
    world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await click(ui, COMMIT)
    await click(ui, COMMIT)
    await ui.unmount()
    await $.turn.complete(TURN_END)

    expect(await isDrawn($)).toBe(false)
  })

  test('a turn no submission opened counts as the person’s', async ($, on) => {
    world($, on, announced())

    await presented($)
    await $.turn.start({ text: '', turnId: 't1' })
    await $.turn.complete(TURN_END)

    expect(await isDrawn($)).toBe(false)
  })

  test('a turn no submission opened after a background one is still the person’s', async ($, on) => {
    const { engineWrites } = world($, on, announced())

    await presented($)

    engineWrites('')

    await submitFrom($, { kind: 'task-notification' })
    await $.turn.complete(TURN_END)

    expect(await isDrawn($), 'the background turn leaves the gate').toBe(true)

    await $.turn.start({ text: '', turnId: 't2' })
    await $.turn.complete(TURN_END)

    expect(await isDrawn($)).toBe(false)
  })

  test('a submission over a running turn does not say who opens the next', async ($, on) => {
    world($, on, announced())

    await presented($)
    await joinFrom($, { kind: 'task-notification' }, 't0', 'done')
    await $.turn.start({ text: 'yes', turnId: 't1' })
    await $.turn.complete(TURN_END)

    expect(await isDrawn($)).toBe(false)
  })

  test('a reply the person sends into a turn anyone else started takes the band down at once, and its end puts nothing back', async ($, on) => {
    const { engineWrites } = world($, on, announced())

    await presented($)

    engineWrites('')

    // The Desktop app's Code tab runs the session as an SDK host, so the
    // person's message there arrives as the host's own.
    const theirs: PromptOrigin[] = [
      { kind: 'composer' },
      { kind: 'bridge' },
      { kind: 'sdk' },
      { kind: 'plugin', name: 'workflows-gates' },
    ]

    for (const [n, origin] of theirs.entries()) {
      await submitFrom($, { kind: 'task-notification' })
      await joinFrom($, origin, `t${n + 1}`)

      expect(await isDrawn($), `${origin.kind}: at the reply`).toBe(false)

      await $.turn.complete(TURN_END)

      expect(await isDrawn($), `${origin.kind}: at the turn's end`).toBe(false)

      engineWrites(announced())

      await $.tool.call(ENGINE_CALL)
      await $.turn.complete(TURN_END)

      engineWrites('')
    }
  })

  test('a submission from anyone else joining that turn leaves the band as it is', async ($, on) => {
    const { engineWrites } = world($, on, announced())

    await presented($)

    engineWrites('')

    await submitFrom($, { kind: 'task-notification' })
    await joinFrom($, { kind: 'task-notification' }, 't1', 'done')
    await $.turn.complete(TURN_END)

    expect(await isDrawn($)).toBe(true)
  })

  test('a send pressed while anyone else’s turn runs is held: the row reads queued, the footer says when it sends, and the prompt box is emptied', async ($, on) => {
    const { filled, submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)

    expect(submitted, 'nothing but the turn’s own').toEqual(['ping'])
    expect(filled, 'picked, then taken out of the box').toEqual(['yes', ''])
    expect(await backgroundOf(ui, COMMIT)).toBe('diffAddedDimmed')
    expect(await lineOf(ui, `${COMMIT} (recommended) · queued`)).toBeGreaterThan(0)
    expect((await runOf(ui, /^ · queued$/))?.props.dimColor, 'plain').toBeUndefined()
    expect(await footerOf(ui)).toBe(
      'yes sends when Claude finishes · click to undo',
    )
    expect(await runOf(ui, /^yes$/), 'the footer names it in bold').toMatchObject({
      props: { bold: true },
    })

    await ui.unmount()
  })

  test('a press on the held row takes it back to a pick, its answer in the box again', async ($, on) => {
    const { filled, submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)
    await click(ui, COMMIT)

    expect(filled).toEqual(['yes', '', 'yes'])
    expect(submitted).toEqual(['ping'])
    expect(await lineOf(ui, '· queued')).toBe(-1)
    expect(await footerOf(ui)).toMatch(/^yes is in your prompt/)

    await $.turn.complete(TURN_END)

    expect(submitted, 'a pick waits for its own send').toEqual(['ping'])

    await ui.unmount()
  })

  test('a press on another row picks it in place of the held one, which never sends', async ($, on) => {
    const { filled, submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)
    await click(ui, AUTH)

    expect(filled).toEqual(['yes', '', '2'])
    expect(await lineOf(ui, '· queued')).toBe(-1)
    expect(await backgroundOf(ui, AUTH)).toBe('diffAddedDimmed')
    expect(await footerOf(ui)).toMatch(/^2 is in your prompt/)

    await $.turn.complete(TURN_END)

    expect(submitted).toEqual(['ping'])

    await ui.unmount()
  })

  test('the turn’s end sends the held answer while the same gate is on the band, recorded as pressed, and the band comes down as that turn starts', async ($, on) => {
    const { files, submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)
    await ui.unmount()
    await $.turn.complete(TURN_END)

    expect(submitted).toEqual(['ping', 'yes'])
    expect(sentIn(files)).toEqual({
      answer: 'yes',
      question: 'Approve this task?',
      label: COMMIT,
    })
    expect(pressedIn(files)).toEqual(PRESSED)
    expect(await isDrawn($)).toBe(false)
  })

  test('a turn that presents the same gate again still sends the held answer', async ($, on) => {
    const { submitted, engineWrites } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)
    await ui.unmount()

    engineWrites(announced())

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)

    expect(submitted).toEqual(['ping', 'yes'])
  })

  test('a turn that draws the same question and rows over another statement is another gate: the held answer is dropped unsent, the statement never drawn on the band', async ($, on) => {
    const { submitted, engineWrites } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)

    engineWrites(announced({ statement: 'The task changed since you read it.' }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)

    expect(submitted).toEqual(['ping'])
    expect(await footerOf(ui)).toBe('yes not sent — the menu changed')
    expect(await lineOf(ui, 'The task changed since you read it.')).toBe(-1)
  })

  test('a turn that draws another gate drops the held answer unsent, and the new gate’s footer says so until a click', async ($, on) => {
    const { submitted, engineWrites } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)

    engineWrites(announced({ options: HELD_FIRST }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)

    expect(submitted).toEqual(['ping'])
    expect(await lineOf(ui, 'Start "Billing"')).toBeGreaterThan(0)
    expect(await footerOf(ui)).toBe('yes not sent — the menu changed')
    expect(await runOf(ui, /^yes$/), 'the answer named in bold').toMatchObject({
      props: { bold: true },
    })

    await click(ui, 'Start "Billing"')

    expect(await footerOf(ui)).toMatch(/^2 is in your prompt/)

    await ui.unmount()
  })

  test('a pick goes with its gate when a turn draws another over it, its answer out of the prompt box', async ($, on) => {
    const { engineWrites, boxHolds } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)

    expect(boxHolds()).toBe('yes')

    engineWrites(announced({ options: HELD_FIRST }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)

    expect(await footerOf(ui)).toBe(IDLE_FOOTER)
    expect(boxHolds(), 'no answer to the old gate left to send to the new one').toBe('')

    await ui.unmount()
  })

  test('a draft the person edited from a pick stays in the prompt box when its gate goes', async ($, on) => {
    const { engineWrites, boxHolds, types } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await ui.unmount()

    types('yes, and add tests')
    engineWrites(announced({ options: HELD_FIRST }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)

    expect(boxHolds()).toBe('yes, and add tests')
  })

  test('a press while the held answer is being sent does nothing', async ($, on) => {
    const disk = mock.clock(on)
    const { filled, submitted } = world($, on, announced(), { disk })

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)

    const ending = $.turn.complete(TURN_END)

    await disk.settle()
    await ui.post({ answer: '2' }, { in: 'gate' })
    await disk.advance(1000)
    await ending

    expect(filled).toEqual(['yes', ''])
    expect(submitted).toEqual(['ping', 'yes'])

    await ui.unmount()
  })

  test('an Esc on anyone else’s turn hands a held answer back to the prompt as a pick, nothing sent', async ($, on) => {
    const { filled, submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)
    await $.turn.complete(INTERRUPTED)

    expect(submitted).toEqual(['ping'])
    expect(filled).toEqual(['yes', '', 'yes'])
    expect(await lineOf(ui, '· queued')).toBe(-1)
    expect(await footerOf(ui)).toMatch(/^yes is in your prompt/)

    await ui.unmount()
  })

  test('an Esc after that turn rendered the same gate again hands a held answer back as a pick, nothing sent', async ($, on) => {
    const { filled, submitted, engineWrites } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)

    engineWrites(announced())

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(INTERRUPTED)

    expect(submitted).toEqual(['ping'])
    expect(filled).toEqual(['yes', '', 'yes'])
    expect(await footerOf(ui)).toMatch(/^yes is in your prompt/)

    await ui.unmount()
  })

  test('an Esc after that turn rendered another gate drops a held answer unsent, the band empty', async ($, on) => {
    const { filled, submitted, engineWrites } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)
    await ui.unmount()

    engineWrites(announced({ options: HELD_FIRST }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(INTERRUPTED)

    expect(submitted).toEqual(['ping'])
    expect(filled, 'never handed back').toEqual(['yes', ''])
    expect(await isDrawn($)).toBe(false)
  })

  test('a pick whose gate an Esc empties from the band leaves the prompt box too, while the box still holds it', async ($, on) => {
    const { engineWrites, boxHolds } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await ui.unmount()

    engineWrites(announced({ options: HELD_FIRST }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(INTERRUPTED)

    expect(boxHolds()).toBe('')
  })

  test('a held answer that fails to send goes back to the prompt as a pick, no send left recorded', async ($, on) => {
    const { files, filled, stopsSubmitting } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)

    stopsSubmitting()

    await $.turn.complete(TURN_END)

    expect(filled).toEqual(['yes', '', 'yes'])
    expect(sentIn(files)).toBeNull()
    expect(await footerOf(ui)).toMatch(/^yes is in your prompt/)

    await ui.unmount()
  })

  test('a reply the person types while an answer is held takes the band down, and the held answer never sends', async ($, on) => {
    const { submitted } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)
    await ui.unmount()
    await joinFrom($, { kind: 'composer' }, 't1', 'hold on')

    expect(await isDrawn($)).toBe(false)

    await $.turn.complete(TURN_END)

    expect(submitted).toEqual(['ping', 'hold on'])
  })

  test('the band holds its height through a pick, a hold, a take-back and a dropped answer', async ($, on) => {
    const { engineWrites } = world($, on, announced())

    await presented($)

    const ui = await $.ui.mount({ ...MOUNT, props: { ...BAND, bodyColumns: 40 } })
    const heightOf = async () =>
      (await ui.find({ type: 'Client', key: 'gate' }))?.props.height
    const heights = [(await linesOf(ui)).length]

    await submitFrom($, { kind: 'task-notification' })

    for (let press = 0; press < 3; press += 1) {
      await click(ui, AUTH)
      heights.push((await linesOf(ui)).length)
    }

    expect(heights, 'idle, picked, held, taken back').toEqual(
      Array(4).fill(await heightOf()),
    )

    await click(ui, AUTH)

    engineWrites(announced({ options: DETAILED }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)

    const dropped = [(await linesOf(ui)).length]

    await click(ui, 'Analyze for groupings')
    dropped.push((await linesOf(ui)).length)

    expect(dropped, 'the dropped note, then a pick').toEqual(
      Array(2).fill(await heightOf()),
    )

    await ui.unmount()
  })

  test('a held answer is not kept: the conversation resumed shows its gate unpicked', async ($, on) => {
    const { reads, submitted } = world($, on, announced(), { marked: ['s0'] })

    reads(AT_GATE)

    await presented($)

    let ui = await $.ui.mount(MOUNT)

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, COMMIT)
    await click(ui, COMMIT)
    await ui.unmount()
    await quitAndResume($)

    ui = await $.ui.mount(MOUNT)

    expect(await lineOf(ui, 'Approve this task?')).toBe(2)
    expect(await lineOf(ui, '· queued')).toBe(-1)
    expect(await footerOf(ui)).toBe(IDLE_FOOTER)
    expect(submitted).toEqual(['ping'])

    await ui.unmount()
  })

  test('a background turn that renders a gate draws its own, and no other gate beside it (6.S27)', async ($, on) => {
    const { engineWrites } = world($, on, announced())

    await presented($)
    await submitFrom($, { kind: 'task-notification' })

    engineWrites(announced({ options: HELD_FIRST }))

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)

    const ui = await $.ui.mount(MOUNT)
    const lines = await linesOf(ui)
    const shown = (text: string) => lines.filter(line => line.includes(text)).length

    expect(
      ['Approve this task?', 'Start "Billing"', AUTH, COMMIT].map(shown),
      'the question and each of its rows once, the last gate’s row gone',
    ).toEqual([1, 1, 1, 0])

    await ui.unmount()
  })

  test('a turn’s end forgets the gate it began over', async ($, on) => {
    world($, on, announced())

    await presented($)
    await submitFrom($, { kind: 'composer' }, 'tell me more')
    await $.turn.complete(TURN_END)
    await $.turn.complete(INTERRUPTED)

    expect(await isDrawn($)).toBe(false)
  })

  test('a turn’s end keeps the gate on the band in the conversation’s folder, stamped where the transcript ends, and one ending on nothing keeps nothing', async ($, on) => {
    const { files, reads, engineWrites } = world($, on, announced(), {
      marked: ['s0'],
    })

    reads(AT_GATE)

    await presented($)

    expect(keptIn(files)).toEqual(KEPT_AT_GATE)

    engineWrites('')
    reads(MOVED_ON)

    await submitFrom($, { kind: 'composer' }, 'carry on')
    await $.turn.complete(TURN_END)

    expect(keptIn(files)).toBeNull()
  })

  test('a conversation the engine has not marked keeps nothing: no folder is written for it', async ($, on) => {
    const { files, reads } = world($, on, announced())

    reads(AT_GATE)

    await presented($)
    await $.session.end(QUIT)

    expect([...files.keys()]).toEqual([])
  })

  test('the lines Claude Code writes around an interrupted turn move no stamp: the gate is kept the same with them as without', async ($, on) => {
    const { files, reads } = world($, on, announced(), { marked: ['s0'] })
    const endings = [
      [],
      [INTERRUPTION],
      [INTERRUPTION, NO_RESPONSE],
      [INTERRUPTION_MID_TOOL_USE],
      [INTERRUPTION_MID_TOOL_USE, NO_RESPONSE],
    ]

    await $.session.start(SESSION)

    for (const ending of endings) {
      reads([...AT_GATE, ...ending])

      await $.tool.call(ENGINE_CALL)
      await $.turn.complete(TURN_END)

      expect(keptIn(files), `${ending.length} lines past the stop`).toEqual(KEPT_AT_GATE)
    }
  })

  test('a step that calls the engine again is kept even where its own words read as the reply left after an Esc', async ($, on) => {
    const { files, reads } = world($, on, announced(), { marked: ['s0'] })

    await $.session.start(SESSION)

    reads([...AT_GATE, said('user', 'again'), CALLS_WHILE_SAYING_NO_RESPONSE])

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)

    expect(keptIn(files)).toEqual({
      stamp: JSON.stringify(['assistant', 'No response requested.', ['toolu_9'], 'toolu_9']),
      gate: TASK_GATE,
    })
  })

  test('a gate on the band when the conversation is left is drawn again, as it was, when it is resumed', async ($, on) => {
    const { reads } = world($, on, announced({ options: DETAILED }), {
      marked: ['s0'],
    })

    reads(AT_GATE)

    await presented($)

    let ui = await $.ui.mount(MOUNT)
    const before = await linesOf(ui)

    await ui.unmount()
    await $.session.end(QUIT)

    ui = await $.ui.mount(MOUNT)

    expect(
      await ui.find({ type: 'Client', key: 'gate' }),
      'leaving takes it down',
    ).toBeUndefined()

    await $.session.start(SESSION)

    expect(await linesOf(ui), 'the band on screen draws it again').toEqual(before)

    await ui.unmount()
  })

  test('an answer taken back with Esc, then the conversation left, draws the gate again when it is resumed', async ($, on) => {
    const { reads } = world($, on, announced(), { marked: ['s0'] })

    reads(AT_GATE)

    await presented($)

    reads(ANSWERED)

    await submitFrom($, { kind: 'composer' }, 'yes')

    reads([...ANSWERED, INTERRUPTION])

    await $.turn.complete(INTERRUPTED)

    expect(await isDrawn($), 'the Esc puts it back').toBe(true)

    await quitAndResume($)

    expect(await isDrawn($)).toBe(true)
  })

  test('an answer taken back while the transcript moves after the Esc is still drawn again, stamped as the conversation is left', async ($, on) => {
    const { reads } = world($, on, announced(), { marked: ['s0'] })

    reads(AT_GATE)

    await presented($)

    reads(ANSWERED)

    await submitFrom($, { kind: 'composer' }, 'yes')
    await $.turn.complete(INTERRUPTED)

    reads(AT_GATE)

    await quitAndResume($)

    expect(await isDrawn($)).toBe(true)
  })

  test('an answer taken back with Esc before any call, then the conversation left, draws the gate again when it is resumed past the lines written around the stop', async ($, on) => {
    const { reads } = world($, on, announced(), { marked: ['s0'] })

    reads(AT_GATE)

    await presented($)

    reads(ANSWERED)

    await submitFrom($, { kind: 'composer' }, 'yes')
    await $.turn.complete(INTERRUPTED)

    reads([...ANSWERED, INTERRUPTION])

    await $.session.end(QUIT)

    reads([...ANSWERED, INTERRUPTION, NO_RESPONSE])

    await $.session.start(SESSION)

    expect(await isDrawn($)).toBe(true)
  })

  test('an answer that drew the next gate: the next gate is drawn when the conversation is resumed', async ($, on) => {
    const { reads, engineWrites } = world($, on, announced(), {
      marked: ['s0'],
    })

    reads(AT_GATE)

    await presented($)
    await submitFrom($, { kind: 'composer' }, 'yes')

    engineWrites(announced({ options: HELD_FIRST }))
    reads(AT_NEXT_GATE)

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)
    await quitAndResume($)

    const ui = await $.ui.mount(MOUNT)

    expect(await lineOf(ui, 'Start "Billing"')).toBeGreaterThan(0)
    expect(await lineOf(ui, COMMIT)).toBe(-1)

    await ui.unmount()
  })

  test('a conversation keeps one gate: the next takes the place of the last', async ($, on) => {
    const { files, reads, engineWrites } = world($, on, announced(), {
      marked: ['s0'],
    })

    reads(AT_GATE)

    await presented($)
    await submitFrom($, { kind: 'composer' }, 'yes')

    engineWrites(announced({ options: HELD_FIRST }))
    reads(AT_NEXT_GATE)

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)

    expect(keptIn(files)).toMatchObject({ gate: { options: HELD_FIRST } })
  })

  test('a conversation that moved on while the mod was not loaded draws nothing when resumed, and what was kept for it goes', async ($, on) => {
    const { files, reads } = world($, on, announced(), { marked: ['s0'] })

    reads(AT_GATE)

    await presented($)
    await $.session.end(QUIT)

    reads(MOVED_ON)

    await $.session.start(SESSION)

    expect(await isDrawn($)).toBe(false)
    expect(keptIn(files)).toBeNull()
  })

  test('a conversation that moved on through a call and came to rest on the same words draws nothing when resumed', async ($, on) => {
    const { reads } = world($, on, announced(), { marked: ['s0'] })

    reads(AT_GATE)

    await presented($)
    await $.session.end(QUIT)

    reads([
      ...AT_GATE,
      said('user', 'again'),
      ...called('toolu_2'),
      said('assistant', TURN_END.answer),
    ])

    await $.session.start(SESSION)

    expect(await isDrawn($)).toBe(false)
  })

  test('a conversation under another session id is another conversation: it draws none of this one’s gate', async ($, on) => {
    const { reads, resumesAs } = world($, on, announced(), { marked: ['s0'] })

    reads(AT_GATE)

    await presented($)
    await $.session.end(QUIT)

    resumesAs('s1')

    await $.session.start(SESSION)

    expect(await isDrawn($)).toBe(false)
  })

  test('each conversation keeps its own gate, and a resume in this process draws the resumed one’s, never the one it left', async ($, on) => {
    const { reads, engineWrites, resumesAs } = world($, on, announced(), {
      marked: ['s0', 's1'],
    })

    reads(AT_GATE)

    await presented($)
    await $.session.end(RESUMED)

    expect(await isDrawn($), 'the one left, still in the transcript').toBe(false)

    resumesAs('s1')
    reads([said('user', 'what next?')])

    expect(await isDrawn($), 'the resumed one kept none').toBe(false)

    engineWrites(announced({ options: HELD_FIRST }))

    await submitFrom($, { kind: 'composer' }, 'go on')
    await $.tool.call(ENGINE_CALL)

    reads(ELSEWHERE_AT_GATE)

    await $.turn.complete(TURN_END)
    await $.session.end(RESUMED)

    resumesAs('s0')
    reads(AT_GATE)

    const ui = await $.ui.mount(MOUNT)

    expect(await lineOf(ui, COMMIT)).toBeGreaterThan(0)
    expect(await lineOf(ui, 'Start "Billing"')).toBe(-1)

    await ui.unmount()
  })

  test('a /clear draws nothing in the new conversation, and the cleared one’s gate comes back when it is resumed', async ($, on) => {
    const { reads, resumesAs } = world($, on, announced(), { marked: ['s0'] })

    reads(AT_GATE)

    await presented($)
    await $.session.end(CLEARED)

    resumesAs('s1')
    reads([])

    expect(await isDrawn($)).toBe(false)

    await $.session.end(RESUMED)

    resumesAs('s0')
    reads(AT_GATE)

    expect(await isDrawn($)).toBe(true)
  })

  test('a transcript not there to read as the session starts is read at a later drawing', async ($, on) => {
    const { reads } = world($, on, announced(), { marked: ['s0'] })

    reads(AT_GATE)

    await presented($)
    await $.session.end(QUIT)

    reads([])

    await $.session.start(SESSION)

    expect(await isDrawn($), 'nothing to read yet').toBe(false)

    reads(AT_GATE)

    expect(await isDrawn($)).toBe(true)
  })

  test('a module loaded into a conversation at a gate, as a reload of its files does, draws the gate at its first drawing', async ($, on) => {
    const { reads } = world($, on, announced(), {
      env: ANNOUNCING,
      marked: ['s0'],
      kept: { s0: KEPT_AT_GATE },
    })

    reads(AT_GATE)

    const ui = await $.ui.mount(MOUNT)

    expect(await lineOf(ui, 'Approve this task?')).toBe(2)

    await ui.unmount()
  })

  const unannounced: Record<string, string>[] = [
    {},
    { AGENTIC_WORKFLOWS_GATE_SURFACE: '0' },
  ]

  for (const env of unannounced) {
    test(`a reload in a session whose environment holds ${JSON.stringify(env)} draws no kept gate`, async ($, on) => {
      const { reads } = world($, on, announced(), {
        env,
        marked: ['s0'],
        kept: { s0: KEPT_AT_GATE },
      })

      reads(AT_GATE)

      expect(await isDrawn($)).toBe(false)
    })
  }

  test('a fresh load announces before it reads back, so a band already on screen draws the kept gate', async ($, on) => {
    const { reads } = world($, on, announced(), {
      marked: ['s0'],
      kept: { s0: KEPT_AT_GATE },
    })

    reads(AT_GATE)

    const ui = await $.ui.mount(MOUNT)

    await $.session.start(SESSION)

    expect(await lineOf(ui, 'Approve this task?')).toBe(2)

    await ui.unmount()
  })

  test('a session that never announced — the module loaded after it started — keeps nothing, and leaves what the folder keeps as it was', async ($, on) => {
    const { files, reads } = world($, on, '', {
      marked: ['s0'],
      kept: { s0: KEPT_AT_GATE },
    })

    reads(AT_GATE)

    expect(await isDrawn($)).toBe(false)

    reads(MOVED_ON)

    await submitFrom($, { kind: 'composer' }, 'carry on')
    await $.turn.complete(TURN_END)
    await $.session.end(QUIT)

    expect(keptIn(files)).toEqual(KEPT_AT_GATE)
  })

  test('a turn that starts while the band is read back takes no gate from before it', async ($, on) => {
    const clock = mock.clock(on)
    let isSlow = false

    const { reads } = world($, on, announced(), {
      disk: clock,
      marked: ['s0'],
      lag: async read => {
        if (isSlow && read === 'transcript') {
          await clock.sleep(1000)
        }
      },
    })

    reads(AT_GATE)

    await presented($)
    await $.session.end(QUIT)

    isSlow = true

    const starting = $.session.start(SESSION)

    await clock.settle()

    isSlow = false

    await submitFrom($, { kind: 'composer' }, 'yes')
    await clock.advance(1000)
    await starting

    expect(await isDrawn($)).toBe(false)
  })

  test('a load in the middle of a turn, its read-back overtaken by the turn’s end, leaves what that turn kept', async ($, on) => {
    const clock = mock.clock(on)
    let isSlow = false

    const { files, reads, engineWrites } = world($, on, announced(), {
      disk: clock,
      marked: ['s0'],
      lag: async read => {
        if (isSlow && read === 'kept') {
          await clock.sleep(1000)
        }
      },
    })

    reads(AT_GATE)

    await presented($)
    await $.session.end(QUIT)

    reads(ANSWERED)
    isSlow = true

    const starting = $.session.start(SESSION)

    await clock.settle()

    isSlow = false
    engineWrites(announced({ options: HELD_FIRST }))
    reads(AT_NEXT_GATE)

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)
    await clock.advance(1000)
    await starting

    expect(keptIn(files)).toMatchObject({ gate: { options: HELD_FIRST } })
  })

  test('a compaction keeps the conversation’s id, so the gate it comes to is kept in the same folder and drawn when it is resumed', async ($, on) => {
    const { files, reads, engineWrites } = world($, on, announced(), {
      marked: ['s0'],
    })

    reads(AT_GATE)

    await presented($)
    await submitFrom($, { kind: 'composer' }, 'yes')

    engineWrites(announced({ options: HELD_FIRST }))
    reads([
      said('user', 'The conversation so far.'),
      ...called('toolu_2'),
      said('assistant', 'Next.'),
    ])

    await $.tool.call(ENGINE_CALL)
    await $.turn.complete(TURN_END)

    expect(keptIn(files)).toMatchObject({ gate: { options: HELD_FIRST } })

    await quitAndResume($)

    const ui = await $.ui.mount(MOUNT)

    expect(await lineOf(ui, 'Start "Billing"')).toBeGreaterThan(0)

    await ui.unmount()
  })

  test('a transcript already holding the next conversation as one ends keeps nothing of the band for it', async ($, on) => {
    const { files, reads, resumesAs } = world($, on, announced(), {
      marked: ['s0', 's1'],
    })

    reads(AT_GATE)

    await presented($)

    resumesAs('s1')
    reads(ELSEWHERE_AT_GATE)

    await $.session.end(RESUMED)

    expect(keptIn(files, 's1'), 'nothing kept for the next').toBeUndefined()

    await quitAndResume($)

    expect(await isDrawn($), 'nothing drawn in the next').toBe(false)

    resumesAs('s0')
    reads(AT_GATE)

    await quitAndResume($)

    expect(await isDrawn($), 'the one that ended keeps its own').toBe(true)
  })

  test('a kept gate has no expiry: a conversation resumed a year on draws it', async ($, on) => {
    const { reads, clock } = world($, on, announced(), {
      marked: ['s0'],
      kept: { s0: KEPT_AT_GATE },
    })

    reads(AT_GATE)

    await clock.set(YEAR_MS)
    await $.session.start(SESSION)

    expect(await isDrawn($)).toBe(true)
  })

  test('a session starts with the display tool switched on, the one moment Claude Code reads the switch (6.S28)', async ($, on) => {
    const { written } = world($, on)

    await $.session.start(SESSION)

    expect(written).toContainEqual(DISPLAY_TOOL)
  })

  test('the display tool waits behind ToolSearch before the conversation runs Agentic Workflows and after, and every other tool keeps its place', async ($, on) => {
    on('tool.describe', ($, e) => ({ description: e.description }))
    const { marks } = world($, on)

    const placing = (tool: string) =>
      $.tool.describe({
        tool,
        description: `The ${tool} tool.`,
        provider: BUILT_IN,
      })
    const deferred = {
      description: 'The SendUserMessage tool.',
      isDeferred: true,
    }

    await $.session.start(SESSION)

    expect(await placing('SendUserMessage')).toEqual(deferred)

    marks('s0')

    await $.tool.call(BOOT_CALL)

    expect(await placing('SendUserMessage')).toEqual(deferred)
    expect(await placing('Bash')).toEqual({ description: 'The Bash tool.' })
  })

  test('the conversation’s own call, once the engine has marked it, sets Agentic Workflows’ harness; a call before the mark sets nothing (6.S28)', async ($, on) => {
    const { written, marks } = world($, on)

    await $.session.start(SESSION)
    await $.tool.call(ENGINE_CALL)

    expect(harnessIn(written), 'not marked yet').toEqual([])

    marks('s0')

    await $.tool.call(ENGINE_CALL)

    expect(harnessIn(written)).toEqual(HARNESS_ON)
  })

  test('the mark is read in the folder the engine names, by the session id’s safe characters alone', async ($, on) => {
    const { written, resumesAs } = world($, on, '', { marked: ['a1b2'] })

    resumesAs('a1/../b2')

    await $.session.start(SESSION)
    await $.tool.call(ENGINE_CALL)

    expect(harnessIn(written)).toEqual(HARNESS_ON)
  })

  const configs = [
    {
      where: 'the directory AGENTIC_WORKFLOWS_CONFIG_DIR names',
      env: { AGENTIC_WORKFLOWS_CONFIG_DIR: `${HOME}/elsewhere` },
      config: `${HOME}/elsewhere`,
    },
    {
      where: 'the home’s .config/agentic-workflows while AGENTIC_WORKFLOWS_CONFIG_DIR is empty',
      env: { AGENTIC_WORKFLOWS_CONFIG_DIR: '' },
      config: CONFIG,
    },
  ]

  for (const { where, env, config } of configs) {
    test(`the folder is found by the session id in ${where}, wherever the session has moved: the mark read, the gate kept and the send recorded there`, async ($, on) => {
      const { files, reads, written } = world($, on, announced(), { env })

      files.set(inFolder('s0', 'workflow', config), '')
      reads(AT_GATE)

      await $.session.start({ ...SESSION, cwd: '/work/src/lib' })
      await $.tool.call(ENGINE_CALL)
      await $.turn.complete(TURN_END)

      expect(harnessIn(written), 'at the read-back and after the call').toEqual([...HARNESS_ON, ...HARNESS_ON])
      expect(JSON.parse(files.get(inFolder('s0', 'gate.json', config)) ?? '0')).toEqual(KEPT_AT_GATE)

      const ui = await $.ui.mount(MOUNT)

      await click(ui, COMMIT)
      await click(ui, COMMIT)

      expect(JSON.parse(files.get(inFolder('s0', 'sent.json', config)) ?? '0')).toEqual({
        answer: 'yes',
        question: 'Approve this task?',
        label: COMMIT,
      })

      await ui.unmount()
    })
  }

  test('a send is recorded in the folder of the conversation it answers in, found by its id', async ($, on) => {
    const { files, reads, resumesAs } = world($, on, announced(), {
      marked: ['s1'],
    })

    resumesAs('s1')
    reads(AT_GATE)

    await presented($)

    const ui = await $.ui.mount(MOUNT)

    await click(ui, COMMIT)
    await click(ui, COMMIT)

    expect(sentIn(files, 's1')).toEqual({
      answer: 'yes',
      question: 'Approve this task?',
      label: COMMIT,
    })
    expect(files.has(sentAt('s0'))).toBe(false)

    await ui.unmount()
  })

  for (const [how, home] of [['unset', undefined], ['empty', '']] as const) {
    test(`a process whose home is ${how}, with no AGENTIC_WORKFLOWS_CONFIG_DIR, gives the conversation no folder: no mark read, nothing kept or recorded — and a press still sends`, async ($, on) => {
      const { calls, files, reads, written, submitted } = world($, on, announced(), {
        env: { HOME: home },
        marked: ['s0'],
      })

      reads(AT_GATE)

      await presented($)

      const ui = await $.ui.mount(MOUNT)

      await click(ui, COMMIT)
      await click(ui, COMMIT)
      await $.session.end(QUIT)

      expect(submitted).toEqual(['yes'])
      expect(harnessIn(written)).toEqual([])
      expect(calls).not.toContain('write')
      expect([...files.keys()]).toEqual([marker('s0')])

      await ui.unmount()
    })
  }

  test('a command that only mentions the engine sets no harness: the mark counts, never the words', async ($, on) => {
    const { written } = world($, on)

    await $.session.start(SESSION)
    await $.tool.call({
      tool: 'Bash',
      command: 'grep -n "engine.cjs boot" .claude/skills/workflows/SKILL.md',
    })
    await $.tool.call(BOOT_CALL)

    expect(harnessIn(written)).toEqual([])
  })

  test('a subagent’s call sets no harness, the conversation marked or not', async ($, on) => {
    const { written } = world($, on, '', { marked: ['s0'] })

    await $.session.start(SESSION)
    await $.tool.call(SUBAGENT_BOOT)

    expect(harnessIn(written)).toEqual([])
  })

  test('a call that failed is read all the same: the engine marks the conversation whatever its exit', async ($, on) => {
    on('tool.call', { tool: 'Bash' }, () => ({
      isError: true as const,
      result: 'Exit code 1',
      text: 'Exit code 1',
    }))
    const { written } = world($, on, '', { marked: ['s0'] })

    await $.session.start(SESSION)
    await $.tool.call(BOOT_CALL)

    expect(harnessIn(written)).toEqual(HARNESS_ON)
  })

  test('the conversation’s end puts Claude Code’s own harness back', async ($, on) => {
    const { written } = world($, on, '', { marked: ['s0'] })

    await $.session.start(SESSION)
    await $.tool.call(BOOT_CALL)
    await $.session.end(CLEARED)

    expect(harnessIn(written)).toEqual([...HARNESS_ON, ...HARNESS_OFF])
  })

  test('the conversation’s end puts Claude Code’s own harness back even where keeping the band fails', async ($, on) => {
    const { written } = world($, on, '', {
      marked: ['s0'],
      lag: async read => {
        if (read === 'transcript') {
          throw new Error('the transcript could not be read')
        }
      },
    })

    await $.session.start(SESSION)
    await $.tool.call(BOOT_CALL)
    await $.session.end(CLEARED)

    expect(harnessIn(written)).toEqual([...HARNESS_ON, ...HARNESS_OFF])
  })

  test('a plain conversation’s /clear leaves the person’s own values untouched', async ($, on) => {
    const { written, environment } = world($, on, '', { env: OWN })

    await $.session.start(SESSION)
    await $.tool.call(ENGINE_CALL)
    await $.session.end(CLEARED)

    expect(harnessIn(written)).toEqual([])
    expect(harnessHeld(environment)).toEqual(OWN)
  })

  test('an Agentic Workflows conversation’s /clear puts back exactly what the person had: their value, or none (6.S28)', async ($, on) => {
    const own = { CLAUDE_CODE_THINKING_DISPLAY_UPDATES: '1' }
    const { environment } = world($, on, '', { env: own, marked: ['s0'] })

    await $.session.start(SESSION)
    await $.tool.call(BOOT_CALL)

    expect(harnessHeld(environment)).toMatchObject({
      CLAUDE_CODE_THINKING_DISPLAY_UPDATES: 'false',
      CLAUDE_CODE_SILENT_TURN_REMINDER: 'false',
    })

    await $.session.end(CLEARED)

    expect(harnessHeld(environment)).toEqual(own)
  })

  const againOn = [
    { how: 'a second call', again: ($: Engine) => $.tool.call(BOOT_CALL) },
    {
      how: 'a reload of the module’s files',
      again: ($: Engine) => $.session.start(SESSION),
    },
  ]

  for (const { how, again } of againOn) {
    test(`the harness put on again by ${how} still puts the person’s own values back`, async ($, on) => {
      const { environment, reads } = world($, on, '', {
        env: OWN,
        marked: ['s0'],
      })

      reads(BOOTED)

      await $.session.start(SESSION)
      await again($)
      await $.session.end(CLEARED)

      expect(harnessHeld(environment)).toEqual(OWN)
    })
  }

  test('a conversation the engine marked gets Agentic Workflows’ harness back when a fresh load resumes it', async ($, on) => {
    const { written, reads } = world($, on, '', { marked: ['s0'] })

    reads(BOOTED)

    await $.session.start(SESSION)

    expect(harnessIn(written)).toEqual(HARNESS_ON)
  })

  test('a conversation the engine never marked, resumed by a fresh load, keeps Claude Code’s own harness — its transcript holding the boot’s command or not', async ($, on) => {
    const { written, reads } = world($, on)

    reads(BOOTED)

    await $.session.start(SESSION)

    expect(harnessIn(written)).toEqual([])
  })

  test('a conversation the engine marked, resumed in this process, gets Agentic Workflows’ harness back at the next drawing', async ($, on) => {
    const { written, reads, resumesAs } = world($, on, '', { marked: ['s1'] })

    reads(MOVED_ON)

    await $.session.start(SESSION)
    await $.session.end(RESUMED)

    resumesAs('s1')
    reads(BOOTED)

    await isDrawn($)

    expect(harnessIn(written)).toEqual(HARNESS_ON)
  })

  test('a plain conversation resumed in this process after a marked one keeps Claude Code’s own harness', async ($, on) => {
    const { written, reads, resumesAs } = world($, on, '', { marked: ['s0'] })

    reads(BOOTED)

    await $.session.start(SESSION)
    await $.session.end(RESUMED)

    resumesAs('s1')
    reads(ELSEWHERE_AT_GATE)

    await isDrawn($)

    expect(harnessIn(written)).toEqual([...HARNESS_ON, ...HARNESS_OFF])
  })

  test('a /clear gets no harness back from the conversation it cleared while the transcript still holds it', async ($, on) => {
    const { written, reads } = world($, on, '', { marked: ['s0'] })

    reads(BOOTED)

    await $.session.start(SESSION)
    await $.session.end(CLEARED)
    await isDrawn($)

    expect(harnessIn(written)).toEqual([...HARNESS_ON, ...HARNESS_OFF])
  })

  test('a read-back a conversation’s end overtakes gives the next conversation no harness', async ($, on) => {
    const clock = mock.clock(on)
    let isSlow = false

    const { written, reads } = world($, on, '', {
      disk: clock,
      marked: ['s0'],
      lag: async read => {
        if (isSlow && read === 'transcript') {
          await clock.sleep(1000)
        }
      },
    })

    reads(BOOTED)
    isSlow = true

    const starting = $.session.start(SESSION)

    await clock.settle()

    isSlow = false

    await $.session.end(CLEARED)
    await clock.advance(1000)
    await starting

    expect(harnessIn(written)).toEqual([])
  })

  test('a handoff is cut out of what the model reads, the line and the skill to invoke left', async ($, on) => {
    world($, on, HANDED_OFF)

    await $.session.start(SESSION)

    expect(stdoutOf(await $.tool.call(HANDOFF_CALL))).toBe(
      [...HANDOFF_SECTIONS, ''].join('\n'),
    )
  })

  test('the turn a handoff ended clears the conversation, records the continuation in the new one’s folder and sends it, then says where the work went', async ($, on) => {
    const { calls, files, submitted, toasts, clock } = world($, on, HANDED_OFF)

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)

    expect(askedOf(calls), 'nothing runs inside the hook the turn waits on').toEqual([])

    await clock.settle()

    expect(askedOf(calls)).toEqual(CARRIED)
    expect(toasts).toEqual([{ text: `Handed off ${WHERE}`, timeoutMs: 8_000 }])
    expect(submitted).toEqual([CONTINUATION])
    expect(sentIn(files, AFTER_CLEAR)).toEqual({ answer: CONTINUATION, line: WHERE })
    expect(files.has(sentAt('s0')), 'the conversation it left records nothing').toBe(false)
    expect(files.has(pressedAt(AFTER_CLEAR)), 'a handoff is no press').toBe(false)
  })

  test('a handoff carries the engine’s boot stamp into the new conversation’s folder byte for byte, before the send records anything, the one it left keeping its own', async ($, on) => {
    const { files, submitted, clock } = world($, on, HANDED_OFF)

    files.set(bootedAt('s0'), STAMP)

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)
    await clock.settle()

    const kept = [...files.keys()]

    expect(files.get(bootedAt(AFTER_CLEAR))).toBe(STAMP)
    expect(files.get(bootedAt('s0'))).toBe(STAMP)
    expect(kept.indexOf(bootedAt(AFTER_CLEAR)), 'carried before the send').toBeLessThan(kept.indexOf(sentAt(AFTER_CLEAR)))
    expect(submitted).toEqual([CONTINUATION])
  })

  test('a send the session drops leaves the carried boot stamp standing, as it waits in the prompt box', async ($, on) => {
    const { files, filled, clock } = world($, on, HANDED_OFF, {
      drops: 'the prompt was queued',
    })

    files.set(bootedAt('s0'), STAMP)

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(filled).toEqual([CONTINUATION])
    expect(files.get(bootedAt(AFTER_CLEAR))).toBe(STAMP)
  })

  test('a clear that fails carries no boot stamp: the work goes on in the conversation that holds it', async ($, on) => {
    const { calls, files, clock } = world($, on, HANDED_OFF, { clears: false })

    files.set(bootedAt('s0'), STAMP)

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(askedOf(calls)).toEqual(CARRIED)
    expect(files.has(bootedAt(AFTER_CLEAR))).toBe(false)
  })

  test("a subagent's handoff is cut out of what it reads, and never carried", async ($, on) => {
    const { calls, clock } = world($, on, HANDED_OFF)

    await $.session.start(SESSION)

    expect(stdoutOf(await $.tool.call(SUBAGENT_HANDOFF))).toBe(
      [...HANDOFF_SECTIONS, ''].join('\n'),
    )

    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(askedOf(calls)).toEqual([])
  })

  test("a subagent's turn ending carries nothing; the conversation's carries the handoff", async ($, on) => {
    const { calls, clock } = world($, on, HANDED_OFF)

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete({ ...TURN_END, turnId: 't1', agentId: 'a1' })
    await clock.settle()

    expect(askedOf(calls)).toEqual([])

    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(askedOf(calls)).toEqual(CARRIED)
  })

  test('an Esc on the turn that handed off carries nothing, then or at the next turn’s end: Esc means stop', async ($, on) => {
    const { calls, clock } = world($, on, HANDED_OFF)

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(INTERRUPTED)
    await clock.settle()

    expect(askedOf(calls)).toEqual([])

    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(askedOf(calls)).toEqual([])
  })

  test('a handoff armed when the conversation ends goes with it', async ($, on) => {
    const { calls, clock } = world($, on, HANDED_OFF)

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.session.end(CLEARED)
    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(askedOf(calls)).toEqual([])
  })

  test('Agentic Workflows’ harness stays on through the clear a handoff runs, and the person’s own values come back as the new conversation ends', async ($, on) => {
    const { written, environment, clock } = world($, on, HANDED_OFF, {
      env: OWN,
      marked: ['s0'],
    })

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(harnessIn(written)).toEqual(HARNESS_ON)
    expect(harnessHeld(environment)).toMatchObject({
      CLAUDE_CODE_THINKING_DISPLAY_UPDATES: 'false',
      CLAUDE_CODE_SILENT_TURN_REMINDER: 'false',
    })

    await $.session.end({
      ...CLEARED,
      sessionId: AFTER_CLEAR,
      resume: { id: AFTER_CLEAR },
    })

    expect(harnessHeld(environment)).toEqual(OWN)
  })

  test('a send the session drops waits in the prompt box for Enter, no send left recorded, and the toast says where the work went', async ($, on) => {
    const { filled, submitted, files, toasts, clock } = world($, on, HANDED_OFF, {
      drops: 'the prompt was queued',
    })

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(submitted).toEqual([CONTINUATION])
    expect(filled).toEqual([CONTINUATION])
    expect(files.get(sentAt(AFTER_CLEAR))).toBe('null')
    expect(toasts).toEqual([{ text: `Handed off ${WHERE}`, timeoutMs: 8_000 }])
  })

  test('a send that fails waits in the prompt box for Enter all the same', async ($, on) => {
    const { filled, toasts, clock } = world($, on, HANDED_OFF, { submits: false })

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(filled).toEqual([CONTINUATION])
    expect(toasts).toEqual([{ text: `Handed off ${WHERE}`, timeoutMs: 8_000 }])
  })

  test('a continuation neither sent nor taken by the prompt box stays on screen in a toast for the person to send, never the toast that says it went', async ($, on) => {
    const { calls, toasts, clock } = world($, on, HANDED_OFF, {
      submits: false,
      fills: false,
    })

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(askedOf(calls)).toEqual([
      'clear',
      'write',
      `submit ${CONTINUATION}`,
      'write',
      `fill ${CONTINUATION}`,
      `toast Not handed off ${WHERE} — send this to carry on: ${CONTINUATION}`,
    ])
    expect(toasts).toEqual([
      {
        text: `Not handed off ${WHERE} — send this to carry on: ${CONTINUATION}`,
        timeoutMs: 30_000,
      },
    ])
  })

  test('a clear that fails sends in place, so the work still goes on, and a later clear still takes the harness off', async ($, on) => {
    const { calls, files, written, clock } = world($, on, HANDED_OFF, {
      clears: false,
      marked: ['s0'],
    })

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(askedOf(calls)).toEqual(CARRIED)
    expect(sentIn(files)).toEqual({ answer: CONTINUATION, line: WHERE })

    await $.session.end(CLEARED)

    expect(harnessIn(written)).toEqual([...HARNESS_ON, ...HARNESS_OFF])
  })

  test('a handoff is carried even where the turn’s end cannot read the transcript to keep the band', async ($, on) => {
    let isFailing = false

    const { calls, submitted, clock } = world($, on, HANDED_OFF, {
      lag: async read => {
        if (isFailing && read === 'transcript') {
          throw new Error('the transcript could not be read')
        }
      },
    })

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)

    isFailing = true
    await $.turn.complete(TURN_END)
    isFailing = false

    await clock.settle()

    expect(askedOf(calls)).toEqual(CARRIED)
    expect(submitted).toEqual([CONTINUATION])
  })

  test('a handoff is cut and armed even where reading the engine’s mark for the harness fails', async ($, on) => {
    let isFailing = false

    const { calls, clock } = world($, on, HANDED_OFF, {
      marked: ['s0'],
      lag: async read => {
        if (isFailing && read === 'mark') {
          throw new Error('the mark could not be read')
        }
      },
    })

    await $.session.start(SESSION)

    isFailing = true
    const answered = stdoutOf(await $.tool.call(HANDOFF_CALL))
    isFailing = false

    expect(answered).toBe([...HANDOFF_SECTIONS, ''].join('\n'))

    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(askedOf(calls)).toEqual(CARRIED)
  })

  test('the person leaving while a handoff is still being carried takes the harness off: only the handoff’s own clear keeps it', async ($, on) => {
    const clock = mock.clock(on)

    const { written } = world($, on, HANDED_OFF, {
      clears: false,
      disk: clock,
      marked: ['s0'],
    })

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(harnessIn(written)).toEqual(HARNESS_ON)

    await $.session.end(QUIT)
    await clock.advance(1000)

    expect(harnessIn(written)).toEqual([...HARNESS_ON, ...HARNESS_OFF])
  })

  test('a /clear while the continuation is still being sent takes the harness off: the handoff’s clear keeps it once', async ($, on) => {
    const clock = mock.clock(on)

    const { written } = world($, on, HANDED_OFF, { disk: clock, marked: ['s0'] })

    await $.session.start(SESSION)
    await $.tool.call(HANDOFF_CALL)
    await $.turn.complete(TURN_END)
    await clock.settle()

    expect(harnessIn(written)).toEqual(HARNESS_ON)

    await $.session.end({
      ...CLEARED,
      sessionId: AFTER_CLEAR,
      resume: { id: AFTER_CLEAR },
    })
    await clock.advance(1000)

    expect(harnessIn(written)).toEqual([...HARNESS_ON, ...HARNESS_OFF])
  })
})

/** What the model reads of an engine answer stating `gate`: every section above the gate, as it came, then the menu's note that it is drawn. */
const readOf = (response: string, gate: string) =>
  [response.slice(0, response.indexOf(GATE_LINE)) + DRAWN_MENU[0].replace('task gate', gate), ...DRAWN_MENU.slice(1)].join('\n')

describe('the menus on the band (18.10.5, 18.10.7, 18.10.9)', () => {
  for (const [menu, response, heads] of [
    ['start menu', START_MENU, ['Continue feature: Solo', 'Continue epic: Fumi', 'Talk about the product', 'Triage the inbox', 'How Agentic Workflows works']],
    ['epic menu', EPIC_MENU, ['Continue "Management Window"', 'Start "Build And Release"', 'Back to the start menu']],
  ] as const) {
    test(`18.S42: the ${menu} the engine draws stands above its rows, printed as it came, and its rows are buttons`, async ($, on) => {
      const { filled } = world($, on, response)

      await $.session.start(SESSION)

      expect(stdoutOf(await $.tool.call(ENGINE_CALL))).toBe(readOf(response, menu))

      await $.turn.complete(TURN_END)

      const ui = await $.ui.mount(MOUNT)
      const lines = await linesOf(ui)

      expect(heads.filter(head => !lines.some(line => line.includes(head))), 'every row drawn on the band').toEqual([])

      await click(ui, heads[0])

      expect(filled, 'a press on its row puts its answer in the prompt').toEqual(['1'])

      await ui.unmount()
    })
  }

  test('18.S43: a menu carrying ⚑ in its properties block keeps it — the model reads that block whole, under its own fence, and only the menu is drawn', async ($, on) => {
    world($, on, STATE_LOST)

    await $.session.start(SESSION)

    const read = stdoutOf(await $.tool.call(ENGINE_CALL))

    expect(read).toBe(readOf(STATE_LOST, 'state lost gate'))
    expect(read.split('\n').slice(0, 2)).toEqual([
      '=== DISPLAY: state lost stop (emit verbatim as a properties code block (```properties fence)) ===',
      "⚑ Boot stopped: Agentic Workflows' state branch is gone",
    ])
  })

  test('18.S65: a second click on the epic menu while Claude works is held and marked queued, and sent once the turn ends with the menu still up', async ($, on) => {
    const { submitted } = world($, on, EPIC_MENU)

    await presented($)

    const ui = await $.ui.mount(MOUNT)
    const row = 'Continue "Onboarding"'

    await submitFrom($, { kind: 'task-notification' })
    await click(ui, row)
    await click(ui, row)

    expect(submitted, 'nothing but the turn’s own').toEqual(['ping'])
    expect((await linesOf(ui)).find(line => line.includes(row))).toMatch(/· queued/)

    await ui.unmount()
    await $.turn.complete(TURN_END)

    expect(submitted).toEqual(['ping', '2'])
  })

  test('18.S65: an Esc before a tool runs puts the epic menu back, unpicked', async ($, on) => {
    world($, on, EPIC_MENU)

    await presented($)

    let ui = await $.ui.mount(MOUNT)

    await click(ui, 'Continue "Onboarding"')
    await click(ui, 'Continue "Onboarding"')
    await ui.unmount()

    expect(await isDrawn($)).toBe(false)

    await $.turn.complete(INTERRUPTED)

    ui = await $.ui.mount(MOUNT)

    expect(await lineOf(ui, 'What would you like to do?')).toBe(2)
    expect(await footerOf(ui)).toBe(IDLE_FOOTER)

    await ui.unmount()
  })

  test('18.S65: the epic menu on the band when the conversation is left is drawn again, as it was, on resume while the transcript still ends there', async ($, on) => {
    const { reads } = world($, on, EPIC_MENU, { marked: ['s0'] })

    reads(AT_GATE)

    await presented($)

    let ui = await $.ui.mount(MOUNT)
    const before = await linesOf(ui)

    await ui.unmount()
    await quitAndResume($)

    ui = await $.ui.mount(MOUNT)

    expect(await linesOf(ui)).toEqual(before)

    await ui.unmount()
  })
})

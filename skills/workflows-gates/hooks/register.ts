/**
 * workflows-gates — Agentic Workflows' gates drawn above the
 * prompt instead of printed by the model.
 *
 * The engine states each gate as data beside the menu it composed. This
 * module announces itself so the engine collects it, arms the gate off the
 * Bash result that carried it, cuts the menu out of what the model reads, and
 * draws the rows in the band once the model's turn is over. A press picks its
 * row's answer into the prompt box; a second press on that row sends it as the
 * next message, which Agentic Workflows' prose reads as the answer, or while
 * Claude works on anything else holds it until Claude finishes. In a session
 * that announced, what the band shows is kept in the conversation's folder
 * across a restart, so a conversation resumed where nothing has happened
 * since shows its gate again.
 *
 * Every path up to the cut fails open: the engine emits the menu regardless,
 * so where the module never loads, or a cut throws or overruns, the model
 * reads the text menu the engine wrote.
 *
 * The module carries Agentic Workflows' handoffs too: a move into work the engine
 * names arms off the Bash result that carried it, cut out of what the model
 * reads, and once the turn ends the module clears the conversation, carries
 * the engine's boot stamp into the new one and sends the continuation there,
 * an Esc on that turn carrying nothing.
 *
 * The module also sets Claude Code's harness for Agentic Workflows: every session
 * gets the SendUserMessage tool, kept behind ToolSearch, and a conversation
 * the engine has marked as running Agentic Workflows goes without Claude's
 * thinking summarised as output and without the nudge to say what it is
 * doing, the person's own values of both put back as it ends. A conversation
 * the engine has not marked keeps them untouched.
 *
 * It registers the rest of what the mod does in an Agentic Workflows conversation as
 * well: the spinner saying the phase (`spinner.ts`), the compaction — Claude
 * Code's own, the engine's note appended last (`compaction.ts`) — each
 * task's builder and reviewers recorded as they are dispatched
 * (`builder.ts`), and the board, its pane beside the conversation
 * and its banner on a line of its own beneath the band's rows
 * (`workflows-board.ts`), where the questions waiting are queued to discuss
 * with Claude (`discuss.ts`).
 *
 * All of it happens in Claude Code's terminal app and the Desktop app's Code
 * tab alone, from 2.1.287. Elsewhere — the VS Code extension, Claude Code on
 * the web, an older Claude Code — the session is not announced, and the
 * module draws, keeps and sets nothing.
 */
import type {
  AgentLoop,
  EngineInterface,
  PromptOrigin,
  Register,
  SessionMessage,
} from 'claude-code'

import { builder } from './builder.ts'
import { compaction } from './compaction.ts'
import { MARKER, folderOf as folderNamed } from './folder.ts'
import {
  IDLE,
  NO_SENDS,
  answerOf,
  linesOf,
  type Gate,
  type Option,
  type Sends,
} from './layout.ts'
import { spinner } from './spinner.ts'
import { isAnnounced, isBandAlone } from './surface.ts'
import { workflowsBoard } from './workflows-board.ts'

/** The payload's marker and the menu it sits directly above. */
const GATE_MARKER = '=== GATE ('
const MENU_MARKER = '=== MENU'
const SECTION_MARKER = '=== '

/** The marker of a handoff's payload. */
const HANDOFF_MARKER = '=== HANDOFF ('

/** The `Client`'s key: what `ui.message` matches the board's posts on. */
const ELEMENT = 'gate'

/**
 * The file in the conversation's folder where a send leaves what it answered,
 * for a mod that draws the sent row.
 */
const SENT = 'sent.json'

/**
 * The file in the conversation's folder where a press leaves the row it sent,
 * for the engine's `gate` to tell a press from an answer typed: a file of its
 * own, since that mod spends its record once it draws the row.
 */
const PRESSED = 'pressed.json'

/**
 * The record that claims no send, which that mod draws nothing from and the
 * engine reads as no press.
 */
const NOTHING_SENT = 'null'

/**
 * What a send leaves in the conversation's folder: the answer to a gate, with
 * the question and the row's label; or a handoff's continuation, with the line
 * naming where the work went.
 */
type Sent =
  | { answer: string; question: string; label: string }
  | { answer: string; line: string }

/** What a press leaves: the gate's name, the row's answer, and when it was sent. */
type Pressed = { gate: string; answer: string; at: string }

/** A move into work the engine named: the continuation to send, and its line. */
type Handoff = { text: string; line: string }

/** How long a continuation the mod could not carry stays on screen to send. */
const UNCARRIED_TOAST_MS = 30_000

/** How long the toast saying where the work went stays up. */
const HANDED_OFF_TOAST_MS = 8_000

/** The file a conversation's band is kept in for a resume. */
const KEPT = 'gate.json'

/**
 * The engine's stamp that boot has run in a conversation, which a handoff
 * carries into the conversation it clears into: the engine owns its format.
 */
const BOOTED = 'booted.json'

/**
 * The entrypoints the mod runs under, as the engine's boot reads them:
 * Claude Code's terminal app, and the Desktop app's Code tab on Anthropic's
 * API or a third-party provider.
 */
const ENTRYPOINTS: ReadonlySet<string> = new Set([
  'cli',
  'claude-desktop',
  'claude-desktop-3p',
])

/** The oldest Claude Code the mod runs on, major, minor and patch. */
const OLDEST = [2, 1, 287]

/** A release's version, as `claude --version` prints it. */
const RELEASE = /^(\d+)\.(\d+)\.(\d+)$/

const STOP_NOTE =
  "The options are on screen as buttons. The user's answer arrives as their next message — typed by them, or sent for them by the workflows-gates plugin when they press a row. At a menu a row's key or word goes to --pick unchanged; at a raise only a number does, and t and e are its Technical and Explain rows."

/**
 * What the band holds of the conversation's gates. A turn the person starts
 * clears all of it but the gate that turn answers; a turn anyone else starts
 * leaves it as it is; the conversation's end clears all.
 */
type Band = {
  /** The gate a render armed, waiting on the end of its turn. */
  armed: Gate | null
  /** The gate on the band, from a turn's end to a turn the person starts. */
  drawn: Gate | null
  /** The answer a press put in the prompt box: a press on its row sends it. */
  picked: string | null
  /** The answer held to send when Claude finishes, and one a gate dropped. */
  sends: Sends
  /**
   * Whether the submission that opens the next turn is the person's; a turn
   * no submission opened counts as theirs.
   */
  isOpenedByPerson: boolean
  /** Whose the running turn is, the person's or anyone else's; null idle. */
  running: 'person' | 'other' | null
  /** The gate on the band when the person's running turn began. */
  answering: Gate | null
  /** Whether the running turn has called a tool. */
  hasCalledTool: boolean
}

const emptyBand = (): Band => ({
  armed: null,
  drawn: null,
  picked: null,
  sends: NO_SENDS,
  isOpenedByPerson: true,
  running: null,
  answering: null,
  hasCalledTool: false,
})

/**
 * What a turn's end leaves for the prompt box: a held answer's row, sent now
 * or handed back as a pick; and the text of a pick whose gate went, which
 * the box may still hold.
 */
type Settled = {
  held: { option: Option; isToSend: boolean } | null
  gone: string | null
}

const NOTHING_SETTLED: Settled = { held: null, gone: null }

/** Whether two gates are the same gate by name, stating the same question over the same rows. */
const isSameGate = (gate: Gate | null, other: Gate | null) =>
  JSON.stringify(gate) === JSON.stringify(other)

/**
 * The gate a Bash result's stdout states directly above its menu, and that
 * stdout with the payload taken out, which is this module's input alone:
 * `text` keeps the menu as the engine wrote it, `cut` puts the instruction to
 * stop in its place. Null where the stdout states no gate.
 */
function gateIn(
  stdout: string,
): { gate: Gate; text: string; cut: string } | null {
  if (!stdout.includes(GATE_MARKER)) {
    return null
  }

  const lines = stdout.split('\n')
  const at = lines.findIndex(line => line.startsWith(GATE_MARKER))

  if (at === -1) {
    return null
  }

  const payload = lines[at + 1]
  const menu = lines[at + 2]

  if (payload === undefined || !(menu ?? '').startsWith(MENU_MARKER)) {
    return null
  }

  const { gate: name, ...stated } = JSON.parse(payload) as Omit<Gate, 'name'> & { gate: string }
  const gate: Gate = { name, ...stated }
  const before = lines.slice(0, at)
  const after = lines.findIndex(
    (line, n) => n > at + 2 && line.startsWith(SECTION_MARKER),
  )

  return {
    gate,
    text: [...before, ...lines.slice(at + 2)].join('\n'),
    cut: [
      ...before,
      `=== MENU: ${name} (drawn above the prompt — do NOT emit it; stop and wait) ===`,
      STOP_NOTE,
      ...(after === -1 ? [''] : lines.slice(after)),
    ].join('\n'),
  }
}

/**
 * The handoff a Bash result's stdout carries, and that stdout with its
 * payload taken out; null where it carries none.
 */
function handoffIn(stdout: string): { handoff: Handoff; text: string } | null {
  if (!stdout.includes(HANDOFF_MARKER)) {
    return null
  }

  const lines = stdout.split('\n')
  const at = lines.findIndex(line => line.startsWith(HANDOFF_MARKER))
  const payload = lines[at + 1]

  if (at === -1 || payload === undefined) {
    return null
  }

  const { text, line } = JSON.parse(payload) as Handoff

  return {
    handoff: { text, line },
    text: [...lines.slice(0, at), ...lines.slice(at + 2)].join('\n'),
  }
}

/**
 * Whether `version` is a release the mod runs on; one that does not read as
 * a release, a development build's included, counts as older.
 */
function isSupported(version: string): boolean {
  const release = RELEASE.exec(version)

  if (release === null) {
    return false
  }

  for (const [n, oldest] of OLDEST.entries()) {
    const part = Number(release[n + 1])

    if (part !== oldest) {
      return part > oldest
    }
  }

  return true
}

/**
 * Whether the mod applies to the session, read as the engine's boot reads
 * it: Claude Code's terminal app or the Desktop app's Code tab — one of the
 * mod's entrypoints, not Claude Code on the web — at a version the mod runs
 * on. Claude Code loads the mod wherever mods are on — the VS Code
 * extension's session, or an older Claude Code's with function hooks
 * switched on — so the check is the mod's own.
 */
async function isApplicable($: EngineInterface): Promise<boolean> {
  if (
    !ENTRYPOINTS.has((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) ?? '') ||
    (await $.env.get('CLAUDE_CODE_REMOTE'))
  ) {
    return false
  }

  return isSupported((await $.session.version()).version)
}

/** Whether an event is the conversation's own, not a subagent's loop. */
const inConversation = (e: AgentLoop) => e.agentId === undefined

/**
 * Whether the band takes a gate a Bash call stated: the conversation's own
 * call, not a subagent's, with the band's screen the session's only one,
 * read at the call.
 */
async function isForBand($: EngineInterface, e: AgentLoop): Promise<boolean> {
  return inConversation(e) && (await isBandAlone($))
}

/**
 * Whether a submission is the person's: their Enter at the prompt, their
 * message through Remote Control, their message in the Desktop app — whose
 * Code tab runs the session as an SDK host, so it arrives as the host's own —
 * or this plugin sending their press. One with no origin is the person's
 * own, as the engine reads it.
 */
const isPersons = (origin: PromptOrigin | undefined, plugin: string) =>
  origin === undefined ||
  origin.kind === 'composer' ||
  origin.kind === 'bridge' ||
  origin.kind === 'sdk' ||
  (origin.kind === 'plugin' && origin.name === plugin)

/** The row a post names, or null when it names none of the gate's. */
function optionIn(gate: Gate, data: unknown): Option | null {
  const said = (data as { answer?: unknown } | null)?.answer

  return typeof said === 'string'
    ? (gate.options.find(option => answerOf(option) === said) ?? null)
    : null
}

/** Puts `text` in the prompt box in place of what is there; whether it took. */
async function fill($: EngineInterface, text: string): Promise<boolean> {
  const { isFilled } = await $.prompt.fill({ text, mode: 'replace' })

  return isFilled
}

/**
 * Sends `answer` as the next message, each record written to its file in the
 * conversation's folder first where it has one; whether it entered. A send
 * that fails or is dropped leaves each file recording no send.
 */
async function deliver(
  $: EngineInterface,
  answer: string,
  records: Record<string, Sent | Pressed>,
): Promise<boolean> {
  const folder = await folderOf($, await $.session.id())
  const write = async (text: (record: Sent | Pressed) => string) => {
    if (folder !== null) {
      for (const [file, record] of Object.entries(records)) {
        await $.fs.write(inFolder(folder, file), text(record))
      }
    }
  }
  let isSent = false

  try {
    await write(record => JSON.stringify(record))
    // Framed for the model and labelled on screen as this plugin's, by design.
    const { drop } = await $.prompt.submit({ text: answer })

    isSent = drop === undefined
  } finally {
    if (!isSent) {
      await write(() => NOTHING_SENT)
    }
  }

  return isSent
}

/** Sends a row as the next message, recorded as pressed; whether it entered. */
const submit = async ($: EngineInterface, gate: Gate, option: Option) => {
  const answer = answerOf(option)

  return deliver($, answer, {
    [SENT]: { answer, question: gate.question, label: option.head },
    [PRESSED]: {
      gate: gate.name,
      answer,
      at: new Date(await $.clock.now()).toISOString(),
    },
  })
}

/** Whether `attempt` took; one that fails did not. */
const took = (attempt: Promise<boolean>) => attempt.catch(() => false)

/**
 * Copies the engine's boot stamp from the conversation `left` into the one
 * the session goes on as, byte for byte and never read, so the work goes on
 * booted; nothing where the session is still `left`, or `left` holds no
 * stamp the copy can take, and the conversation boots again before it works.
 */
async function carryStamp($: EngineInterface, left: string) {
  const now = await $.session.id()

  if (now === left) {
    return
  }

  const [from, to] = [await folderOf($, left), await folderOf($, now)]

  if (from === null || to === null) {
    return
  }

  try {
    await $.fs.write(inFolder(to, BOOTED), await $.fs.read(inFolder(from, BOOTED)))
  } catch {
    // No stamp carried: the engine refuses the work until boot runs there.
  }
}

/**
 * Carries a handoff: the conversation cleared, the engine's boot stamp
 * carried into the new one, then the continuation sent into it, recorded
 * with its line in that conversation's folder first, and a toast saying
 * where the work went. The stamp is carried before the send, so it stands
 * whatever becomes of the send. A clear that fails sends in place, so the
 * work still goes on; a send that fails or is dropped waits in the prompt
 * box for Enter; where the box refuses it too, the toast holds the
 * continuation for the person to send.
 */
async function handOff($: EngineInterface, { text, line }: Handoff) {
  const left = await $.session.id()

  try {
    await $.command.run({ command: 'clear' })
  } catch {
    // Not cleared: the continuation goes on in this conversation.
  }

  await carryStamp($, left)

  const isCarried =
    (await took(deliver($, text, { [SENT]: { answer: text, line } }))) ||
    (await took(fill($, text)))

  if (isCarried) {
    $.ui.toast(`Handed off ${line}`, { timeoutMs: HANDED_OFF_TOAST_MS })
  } else {
    $.ui.toast(`Not handed off ${line} — send this to carry on: ${text}`, {
      timeoutMs: UNCARRIED_TOAST_MS,
    })
  }
}

/**
 * Empties the prompt box while it holds exactly `text`, a pick's answer; a
 * draft the person has edited stays.
 */
async function unpick($: EngineInterface, text: string) {
  const box = await $.prompt.read()

  if (box.text === text) {
    await fill($, '')
  }
}

/**
 * Sends the picked row, the box cleared first; a send that fails or is
 * dropped puts the answer back in the box, where the pick says it is.
 */
async function send($: EngineInterface, gate: Gate, option: Option) {
  let isSent = false

  await fill($, '')

  try {
    isSent = await submit($, gate, option)
  } finally {
    if (!isSent) {
      await fill($, answerOf(option))
    }
  }
}

/**
 * Where a conversation stands: its session id, which names its folder, and
 * the stamp of the step its transcript ends on.
 */
type Place = { id: string; stamp: string }

/** What a conversation's folder keeps of its band: its gate, and where the transcript ended. */
type Kept = { stamp: string; gate: Gate }

/** A band read back from its folder: where the conversation stands, its gate. */
type ReadBack = { place: Place; gate: Gate | null }

/**
 * A read-back the band owes before it is trusted, never taken from `ended`:
 * the conversation that ended in this process, while the transcript still
 * holds it.
 */
type Owed = { ended: Place | null }

/** The tool calls a message makes or answers, by id. */
const callsOf = (message: SessionMessage) => [
  ...message.toolUses.map(use => use.tool_use_id),
  ...(message.toolResults ?? []).map(result => result.tool_use_id),
]

/**
 * The lines Claude Code writes around an interrupted turn rather than the
 * conversation taking a step: the interruption itself, which can land after
 * that turn's end has kept the band, and the reply it puts in the model's
 * place when the conversation is resumed after one. No stamp reads them.
 */
const isInterruption = (message: SessionMessage) =>
  (message.role === 'user' &&
    message.text.startsWith('[Request interrupted by user')) ||
  (message.role === 'assistant' &&
    message.text === 'No response requested.' &&
    message.toolUses.length === 0)

/**
 * Where the conversation stands now; null until it takes a step. The stamp
 * is the last step — who wrote it, its text, the calls it makes or answers —
 * and the newest call of all, so a conversation that moved on and came to
 * rest on the same words is told apart.
 */
async function placeOf($: EngineInterface): Promise<Place | null> {
  const id = await $.session.id()
  const steps = (await $.session.messages()).filter(
    message => !isInterruption(message),
  )
  const last = steps.at(-1)

  if (last === undefined) {
    return null
  }

  const calls = steps.flatMap(callsOf)

  return {
    id,
    stamp: JSON.stringify([
      last.role,
      last.text,
      callsOf(last),
      calls.at(-1) ?? null,
    ]),
  }
}

const isSamePlace = (place: Place, other: Place | null) =>
  other !== null && place.id === other.id && place.stamp === other.stamp

/** Whether `place` is the conversation `seen` read, however far on. */
const isSameConversation = (place: Place | null, seen: Place | null) =>
  place !== null && seen !== null && place.id === seen.id

const isKept = (value: unknown): value is Kept =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Kept).stamp === 'string'

/**
 * The folder of the conversation `id`, as the engine names it (`folder.ts`);
 * null where the process names neither directory.
 */
async function folderOf(
  $: EngineInterface,
  id: string,
): Promise<string | null> {
  return folderNamed(
    await $.env.get('AGENTIC_WORKFLOWS_CONFIG_DIR'),
    await $.env.get('HOME'),
    id,
  )
}

/** A file in a conversation's folder. */
const inFolder = (folder: string, file: string) => `${folder}/${file}`

/**
 * The folder of the conversation `id` where the engine has marked it as one
 * that runs Agentic Workflows; null for any other conversation.
 */
async function markedFolder(
  $: EngineInterface,
  id: string,
): Promise<string | null> {
  const folder = await folderOf($, id)

  return folder !== null && (await $.fs.exists(inFolder(folder, MARKER)))
    ? folder
    : null
}

/**
 * Keeps what the band shows for the conversation at `place` — the gate, or
 * nothing — in its folder, in a session that announced and a conversation
 * that runs Agentic Workflows: any other conversation gets no folder.
 */
async function keep($: EngineInterface, place: Place | null, gate: Gate | null) {
  if (place === null || !(await isAnnounced($))) {
    return
  }

  const folder = await markedFolder($, place.id)

  if (folder === null) {
    return
  }

  const kept: Kept | null = gate === null ? null : { stamp: place.stamp, gate }

  await $.fs.write(inFolder(folder, KEPT), JSON.stringify(kept))
}

/** What `folder` keeps of its band; undefined where it keeps nothing readable. */
async function keptIn($: EngineInterface, folder: string): Promise<unknown> {
  try {
    return JSON.parse(await $.fs.read(inFolder(folder, KEPT)))
  } catch {
    return undefined
  }
}

/**
 * The person's own values of the settings the harness sets, absent where
 * unset: what the harness replaced, kept while it is on.
 */
type Replaced = {
  CLAUDE_CODE_THINKING_DISPLAY_UPDATES?: string
  CLAUDE_CODE_SILENT_TURN_REMINDER?: string
}

/**
 * Puts Claude Code's harness on for an Agentic Workflows session, one whose
 * conversation the engine has marked in a session that announced: no
 * summary of Claude's thinking printed as if it were output, and no nudge to
 * say what it is doing. Claude Code reads both per request. What it replaces
 * is kept in the process's environment, which a reload of the module's files
 * keeps, and only where nothing is kept yet: the values are read before that
 * is looked at, so a harness another call has just put on is never kept as
 * the person's.
 */
async function harnessOn($: EngineInterface) {
  if (!(await isAnnounced($))) {
    return
  }

  const replaced: Replaced = {
    CLAUDE_CODE_THINKING_DISPLAY_UPDATES: await $.env.get(
      'CLAUDE_CODE_THINKING_DISPLAY_UPDATES',
    ),
    CLAUDE_CODE_SILENT_TURN_REMINDER: await $.env.get(
      'CLAUDE_CODE_SILENT_TURN_REMINDER',
    ),
  }

  if ((await $.env.get('AGENTIC_WORKFLOWS_HARNESS_REPLACED')) === undefined) {
    await $.env.set('AGENTIC_WORKFLOWS_HARNESS_REPLACED', JSON.stringify(replaced))
  }

  await $.env.set('CLAUDE_CODE_THINKING_DISPLAY_UPDATES', 'false')
  await $.env.set('CLAUDE_CODE_SILENT_TURN_REMINDER', 'false')
}

/**
 * Takes the harness off, putting back exactly what it replaced: the person's
 * value, or none. Where the harness is not on, nothing is touched.
 */
async function harnessOff($: EngineInterface) {
  const kept = await $.env.get('AGENTIC_WORKFLOWS_HARNESS_REPLACED')

  if (kept === undefined) {
    return
  }

  const replaced = JSON.parse(kept) as Replaced

  await $.env.set(
    'CLAUDE_CODE_THINKING_DISPLAY_UPDATES',
    replaced.CLAUDE_CODE_THINKING_DISPLAY_UPDATES,
  )
  await $.env.set(
    'CLAUDE_CODE_SILENT_TURN_REMINDER',
    replaced.CLAUDE_CODE_SILENT_TURN_REMINDER,
  )
  await $.env.set('AGENTIC_WORKFLOWS_HARNESS_REPLACED', undefined)
}

/**
 * Settles the read-back the band owes, if `owing` says it owes one: `take`
 * gets the conversation the transcript holds now, with its kept gate where
 * the transcript still ends where it was kept, or none where it has moved
 * on, the kept gate dropped while the read-back is still owed. A
 * conversation the engine has marked gets Agentic Workflows' harness back, again
 * while the read-back is still owed. Nothing settles in a session that did
 * not announce, while the transcript is empty, or while it still holds the
 * conversation that ended in this process.
 */
async function readBack(
  $: EngineInterface,
  owing: () => Owed | null,
  take: (asked: Owed, read: ReadBack) => void,
) {
  const asked = owing()

  if (asked === null || !(await isAnnounced($))) {
    return
  }

  const place = await placeOf($)

  if (place === null || isSamePlace(place, asked.ended)) {
    return
  }

  const folder = await markedFolder($, place.id)

  if (folder !== null && owing() === asked) {
    await harnessOn($)
  }

  const kept = folder === null ? undefined : await keptIn($, folder)

  if (isKept(kept) && kept.stamp === place.stamp) {
    take(asked, { place, gate: kept.gate })

    return
  }

  if (folder !== null && isKept(kept) && owing() === asked) {
    await $.fs.write(inFolder(folder, KEPT), JSON.stringify(null))
  }

  take(asked, { place, gate: null })
}

export const register: Register = on => {
  // First, so its banner's hook wraps the band's: the banner takes its line
  // beneath the rows, which are drawn in the rows it leaves.
  workflowsBoard(on)

  let band = emptyBand()

  /** Whether a send is under way, so a press meanwhile cannot send twice. */
  let isSending = false

  /**
   * The read-back the band owes: from the module's load, which a restart or
   * a reload of its files begins, and from a conversation's end in this
   * process, until the next turn or a read settles it.
   */
  let owed: Owed | null = { ended: null }

  /** Where the conversation stood when the band was last kept or read back. */
  let seen: Place | null = null

  /** The handoff a call armed, carried once its turn ends. */
  let handoff: Handoff | null = null

  /**
   * Whether the clear under way is this module's own, for a handoff: the
   * conversation it leads into runs Agentic Workflows by construction, so
   * Agentic Workflows' harness stays on through it.
   */
  let isClearingForHandoff = false

  /**
   * The person takes the turn: the band comes down, keeping the gate their
   * turn answers. Whether a gate came down.
   */
  const takeDown = (): boolean => {
    const { drawn } = band

    band = { ...emptyBand(), running: 'person', answering: drawn }

    return drawn !== null
  }

  /**
   * Settles the band as the conversation's turn ends. The person's turn
   * draws the gate it rendered; an Esc drops that and takes the answer back,
   * its gate returning, until the turn calls a tool, which may already have
   * acted on the answer: a read and a write look alike from here. Anyone
   * else's turn leaves the band as it is unless it rendered another gate: at
   * its end that gate takes the band and drops a held answer unsent; after an
   * Esc, which leaves the model at that gate's stop, the band empties. A held
   * answer on the gate still there sends now, or after an Esc goes back to
   * the prompt as a pick; a pick whose gate went goes with it.
   */
  const endTurn = (isInterrupted: boolean): Settled => {
    const { running, armed, drawn, picked, answering, hasCalledTool, sends } =
      band

    band = { ...band, armed: null, running: null, answering: null }

    if (running !== 'other') {
      band.drawn = isInterrupted ? (hasCalledTool ? null : answering) : armed

      return NOTHING_SETTLED
    }

    const gate = armed ?? drawn

    if (!isSameGate(gate, drawn)) {
      band = isInterrupted
        ? { ...band, drawn: null, picked: null, sends: NO_SENDS }
        : {
            ...band,
            drawn: gate,
            picked: null,
            sends: { held: null, dropped: sends.held },
          }

      return { held: null, gone: picked }
    }

    band.sends = { ...sends, held: null }

    const option =
      drawn === null || sends.held === null
        ? null
        : optionIn(drawn, { answer: sends.held })

    return {
      held: option === null ? null : { option, isToSend: !isInterrupted },
      gone: null,
    }
  }

  const owing = () => owed

  /**
   * Takes a read-back onto the band, unless a turn or a conversation's end
   * overtook it while it read: the conversation it read is the one the band
   * follows from here.
   */
  const takeBack = (asked: Owed, read: ReadBack) => {
    if (owed !== asked) {
      return
    }

    owed = null
    seen = read.place

    if (read.gate !== null) {
      band.drawn = read.gate
    }
  }

  // Announced, never always-on: the engine collects a gate, and composes a
  // handoff for this module to carry, only for a session that asked, and
  // every Bash child inherits this. Where the mod does not apply nothing is
  // announced, which leaves it inert there. A fresh load comes back to a
  // conversation this module has not followed, so the band is read back from
  // the conversation's folder.
  on('session.start', async ($, e, next) => {
    if (!(await isApplicable($))) {
      return next(e)
    }

    await $.env.set('AGENTIC_WORKFLOWS_GATE_SURFACE', '1')
    await $.env.set('AGENTIC_WORKFLOWS_HANDOFF', '1')

    // Claude Code builds its tool catalogue just after this hook, so only
    // here does the switch that gives the session SendUserMessage count.
    await $.env.set('CLAUDE_CODE_PEWTER_OWL_TOOL', 'true')

    owed = { ended: null }
    await readBack($, owing, takeBack)

    if (band.drawn !== null) {
      $.ui.invalidate('ui.render')
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  // A /clear or a resume goes on in this process as another conversation,
  // which no gate of this one answers and which is no Agentic Workflows session until
  // the engine marks it or it is read back as one it has marked. What the
  // band showed is kept for this one first, stamped where its transcript
  // ends now, which can have moved since its last turn's end. The clear a
  // handoff runs leads into an Agentic Workflows conversation, so the harness stays on.
  on('session.end', async ($, e, next) => {
    const isHandingOff = isClearingForHandoff && e.reason === 'clear'

    isClearingForHandoff = false

    try {
      const place = await placeOf($)

      if (isSameConversation(place, seen)) {
        await keep($, place, band.drawn)
        seen = place
      }
    } finally {
      band = emptyBand()
      handoff = null
      owed = { ended: seen }
      seen = null
      $.ui.invalidate('ui.render')

      if (!isHandingOff) {
        await harnessOff($)
      }
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  on('tool.call', ($, e, next) => {
    if (inConversation(e)) {
      band.hasCalledTool = true
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  // Every engine call marks the conversation that made it, whatever its exit,
  // so after each of the conversation's own commands the mark says whether it
  // runs Agentic Workflows; a command that only mentions the engine marks nothing.
  // A failure replays the payloads uncut, so the harness never fails the call
  // and nothing is armed until nothing more can fail.
  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const result = await next(e)

    try {
      if (
        inConversation(e) &&
        (await markedFolder($, await $.session.id())) !== null
      ) {
        await harnessOn($)
      }
    } catch {
      // The harness waits for the conversation's next call.
    }

    if (result.deny !== undefined || result.isError === true) {
      return result
    }

    const record = result.result
    const carried = handoffIn(record.stdout)
    const stdout = carried === null ? record.stdout : carried.text
    const stated = gateIn(stdout)
    const isArmed = stated !== null && (await isForBand($, e))

    if (carried !== null && inConversation(e)) {
      handoff = carried.handoff
    }

    if (stated === null) {
      return carried === null ? result : { result: { ...record, stdout } }
    }

    if (isArmed) {
      band.armed = stated.gate
    }

    return {
      result: { ...record, stdout: isArmed ? stated.cut : stated.text },
    }
  }).catch(($, e, next) => next(e))

  // The tool waits behind ToolSearch in every session that announced,
  // running Agentic Workflows or not: one answer, since a changed answer sends the tool list
  // again and spends the prompt cache.
  on('tool.describe', { tool: 'SendUserMessage' }, async ($, e, next) => {
    const described = await next(e)

    return (await isAnnounced($))
      ? { ...described, isDeferred: true }
      : described
  }).catch(($, e, next) => next(e))

  // Drawn at the turn's end, once what the rows choose between is on screen,
  // and kept with where the transcript ends, which a resume must still match.
  // A held answer is not kept: it waits on a turn no resume brings back. It
  // sends once the turn is over, and one not sent is put back as a pick; the
  // answer of a pick whose gate went leaves the prompt box. A handoff the turn
  // armed is carried once it is over, whatever else at its end fails; an Esc
  // means stop, and carries nothing.
  on('turn.complete', async ($, e, next) => {
    if (!inConversation(e)) {
      return next(e)
    }

    const carried = handoff

    handoff = null

    try {
      const settled = endTurn(e.isAborted)
      const { drawn } = band

      owed = null

      if (drawn !== null) {
        $.ui.invalidate('ui.render')
      }

      const place = await placeOf($)

      await keep($, place, drawn)
      seen = place

      const answered = await next(e)
      const { held, gone } = settled

      if (gone !== null) {
        await unpick($, gone)
      }

      if (held !== null && drawn !== null) {
        const answer = answerOf(held.option)
        let isSent = false

        isSending = true

        try {
          isSent = held.isToSend && (await submit($, drawn, held.option))
        } finally {
          isSending = false

          if (!isSent && (await fill($, answer))) {
            band.picked = answer
            $.ui.invalidate('ui.render')
          }
        }
      }

      return answered
    } finally {
      if (carried !== null && !e.isAborted) {
        // A command cannot run inside a hook the turn waits on, so the clear
        // runs from a timer once this hook is done — proven in the lab.
        $.clock.after(0, () => {
          isClearingForHandoff = true
          void handOff($, carried).finally(() => {
            isClearingForHandoff = false
          })
        })
      }
    }
  }).catch(($, e, next) => next(e))

  // A drawing while a read-back is owed — a reload's first, the first after
  // a conversation's end, one before the transcript was there to read —
  // settles it first.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    await readBack($, owing, takeBack)

    const gate = band.drawn

    if (
      gate === null ||
      e.props.hasSurvey ||
      (e.surface !== 'terminal' && e.surface !== 'desktop')
    ) {
      return next(e)
    }

    const beneath = await next(e)

    try {
      const { Box, Client } = await $.ui.resolve(e)
      const { bodyColumns: columns, maxRows } = e.props

      return Box({
        flexDirection: 'column',
        children: [
          // The module's path is read off this source, so it is a literal;
          // the region must be exactly as tall as the drawing, or the pointer
          // cannot reach the rows past its edge.
          h(Client, {
            key: ELEMENT,
            module: './board.ts',
            width: columns,
            height: linesOf(gate, columns, IDLE, band.sends, maxRows).length,
            props: {
              gate,
              picked: band.picked,
              ...band.sends,
              columns,
              maxRows,
            },
          }),
          beneath,
        ],
      })
    } catch {
      return beneath
    }
  }).catch(($, e, next) => next(e))

  // The board has no `$`: a press posts here, and this picks its row or, on
  // the row already picked, sends it. The turn a send opens takes the gate
  // off the band; a send that fails or is dropped leaves the row there to
  // press again. While anyone else's turn runs, the send is held, its answer
  // out of the prompt box, until that turn ends; a press on the held row
  // takes it back to a pick, and a press on another row picks that instead.
  on('ui.message', { element: ELEMENT }, async ($, e, next) => {
    const gate = band.drawn
    const option = gate === null || isSending ? null : optionIn(gate, e.data)

    if (gate === null || option === null) {
      return next(e)
    }

    const answer = answerOf(option)

    if (answer !== band.picked) {
      if (await fill($, answer)) {
        band.picked = answer
        band.sends = { ...band.sends, held: null }
        $.ui.invalidate('ui.render')
      }
    } else if (band.running === 'other') {
      if (await fill($, '')) {
        band.picked = null
        band.sends = { ...band.sends, held: answer }
        $.ui.invalidate('ui.render')
      }
    } else {
      isSending = true

      try {
        await send($, gate, option)
      } finally {
        isSending = false
      }
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  // A submission made while the session idles opens the next turn; one made
  // over a running turn joins it, and the person's makes anyone else's turn
  // theirs, which takes the band down.
  on('prompt.submit', ($, e, next) => {
    const isTheirs = isPersons(e.origin, $.plugin.name)

    if (e.turnId === undefined) {
      band.isOpenedByPerson = isTheirs
    } else if (isTheirs && band.running === 'other') {
      if (takeDown()) {
        $.ui.invalidate('ui.render')
      }
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  // A gate lives from its render to the turn the person starts to answer it,
  // which keeps it to put back; a gate the conversation re-presents is armed
  // again by its own render. Anyone else's turn — an agent's report, a
  // notification, a schedule — leaves the band live, its rows still to
  // press. The band follows the conversation the turn runs in, owing no
  // read-back.
  on('turn.start', ($, e, next) => {
    owed = null

    if (!band.isOpenedByPerson) {
      band = {
        ...band,
        armed: null,
        isOpenedByPerson: true,
        running: 'other',
        hasCalledTool: false,
      }
    } else if (takeDown()) {
      $.ui.invalidate('ui.render')
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  spinner(on)
  compaction(on)
  builder(on)
}

'use strict';

// ---------------------------------------------------------------------------
// Domain ring: the task template (12.4.1), the text `task create` takes from
// a file (7.1.3) and the tracker holds whole. The title is the file's one
// level-one heading, first; each field is a level-two heading over its own
// text: the task's type, its problem, solution and outcome, its acceptance
// scenarios and its spec reference. The type is a conventional-commit kind,
// from which the landing names the task's branch and pull request. A file
// missing a field, holding one twice or empty, holding a heading the template
// lacks, typed outside the kinds, or titled over more than one line, is
// refused, every fault named at once. A quick-fix's task references no spec,
// its unit having none: its spec reference is `none` (19.5.5); and, there
// being no spec to number them, fix 1.n names its scenarios n.S1, n.S2 and
// on, so each fix owns its runs. A title is one line wherever the engine
// takes one, a phase's too: no character that breaks a line anywhere in it,
// the task file's own line ending aside. A verb of another kind reads a
// task's fields, its spec reference, its acceptance scenarios and the
// criteria they hold, from its text as the tracker holds it. A one-line
// task is the orchestrator's own work, done in the conversation with no
// builder and no reviewer: its title and type alone, no other field
// (`oneLineText`, `isOneLine`).
// ---------------------------------------------------------------------------

const { BULLET, listItems } = require('./list-items.cjs');
const { TASK_TYPES } = require('./task-id.cjs');

/** The spec reference of a task whose unit has no spec: a quick-fix's (19.5.5). */
const NO_SPEC = 'none';

/** The template's fields, as their headings read. */
const FIELDS = Object.freeze(['Type', 'Problem', 'Solution', 'Outcome', 'Acceptance scenarios', 'Spec reference']);

/** Every character that breaks a line. */
const LINE_BREAK = /[\n\v\f\r\u0085\u2028\u2029]/;

/** @typedef {{title: string, type: string, text: string}} TaskText */

/** Whether a title is more than one line. @param {string} title */
function breaksLine(title) {
  return LINE_BREAK.test(title);
}

/**
 * The file's sections under its level-two headings, by heading, each with
 * every body written under that heading, trimmed.
 * @param {string[]} lines the lines after the title
 * @returns {Map<string, string[]>}
 */
function sectionsOf(lines) {
  /** @type {Map<string, string[][]>} */
  const bodies = new Map();
  /** @type {string[]|null} */
  let body = null;
  for (const line of lines) {
    const heading = /^## +(.+?)\s*$/.exec(line);
    if (heading === null) {
      body?.push(line);
      continue;
    }
    body = [];
    bodies.set(heading[1], [...(bodies.get(heading[1]) ?? []), body]);
  }
  return new Map([...bodies].map(([heading, held]) => [heading, held.map((written) => written.join('\n').trim())]));
}

/**
 * What is amiss in a task file's fields, each fault in words.
 * @param {Map<string, string[]>} sections
 * @returns {string[]}
 */
function faultsOf(sections) {
  const faults = [...sections.keys()].filter((heading) => !FIELDS.includes(heading)).map((heading) => `"${heading}" is not a field of the task template`);
  for (const field of FIELDS) {
    const bodies = sections.get(field) ?? [];
    if (bodies.length === 0) faults.push(`no ${field}`);
    else if (bodies.length > 1) faults.push(`${field} is written ${bodies.length} times`);
    else if (bodies[0] === '') faults.push(`${field} is empty`);
  }
  const type = sections.get('Type');
  if (type?.length === 1 && type[0] !== '' && !TASK_TYPES.includes(type[0])) {
    faults.push(`the type "${type[0]}" is not one of ${TASK_TYPES.join(', ')}`);
  }
  return faults;
}

/**
 * A task file's title, type and text, the text the file's whole, trimmed.
 * Refuses a file the template does not hold, naming every fault.
 * @param {string} text
 * @returns {TaskText}
 */
function readTaskText(text) {
  const lines = text.trim().split('\n');
  const title = /^# +([^ \t][\s\S]*?)[ \t]*\r?$/.exec(lines[0])?.[1];
  const sections = sectionsOf(lines.slice(1));
  const faults = [
    ...(title === undefined ? ['no title: the file opens with its "# " heading'] : []),
    ...(title !== undefined && breaksLine(title) ? ['the title breaks its line — a title is one line'] : []),
    ...faultsOf(sections),
  ];
  if (faults.length > 0) throw new Error(`the task file does not hold the task template — ${faults.join('; ')}`);
  return { title: /** @type {string} */ (title), type: /** @type {string[]} */ (sections.get('Type'))[0], text: text.trim() };
}

/**
 * A field of a task's text as written, trimmed; null where it holds none, or
 * more than one.
 * @param {string} text @param {string} field one of FIELDS @returns {string|null}
 */
function fieldOf(text, field) {
  const bodies = sectionsOf(text.trim().split('\n').slice(1)).get(field) ?? [];
  return bodies.length === 1 && bodies[0] !== '' ? bodies[0] : null;
}

/** What a task does, as a screen says it: its Outcome as written, a one-line task's title, else its text whole. @param {string} text */
const outcomeOf = (text) => fieldOf(text, 'Outcome') ?? (isOneLine(text) ? text.trim().split('\n')[0].replace(/^# +/, '') : text.trim());

/**
 * The spec reference a task's text holds, as written; null where it holds
 * none, or more than one.
 * @param {string} text @returns {string|null}
 */
function specReferenceOf(text) {
  return fieldOf(text, 'Spec reference');
}

/**
 * A task's acceptance scenarios as its text holds them, trimmed; empty where
 * it holds none.
 * @param {string} text @returns {string}
 */
function scenariosOf(text) {
  const [body = ''] = sectionsOf(text.trim().split('\n').slice(1)).get('Acceptance scenarios') ?? [];
  return body;
}

/** Lines as one line of words. @param {string[]} lines */
const oneLine = (lines) => lines.map((line) => line.trim()).filter((line) => line !== '').join(' ');

/**
 * A task's acceptance criteria, each as one line: each item at the margin
 * of its acceptance scenarios' list (list-items.cjs), or the field whole
 * where it holds no list; none where it is empty.
 * @param {string} text @returns {string[]}
 */
function criteriaTexts(text) {
  const body = scenariosOf(text);
  const { items } = listItems(body.split('\n'), new RegExp(`^${BULLET}(.*)$`));
  if (items.length === 0) return body === '' ? [] : [oneLine(body.split('\n'))];
  return items.map(({ opened, beneath }) => oneLine([opened[1], ...beneath.map(({ line }) => line)]));
}

/** How many acceptance criteria a task's text holds (`criteriaTexts`); null where it holds none, a task from before Agentic Workflows its criteria in its text. @param {string} text @returns {number|null} */
function criteriaOf(text) {
  return criteriaTexts(text).length || null;
}

/** Whether text names a scenario by its id, `N.Sk`, a longer id never read as it. @param {string} text @param {string} scenario */
function namesScenario(text, scenario) {
  return new RegExp(`(?<![\\w.])${scenario.replace('.', '\\.')}(?!\\w)`).test(text);
}

/** The scenario ids a task's acceptance scenarios name, `N.Sk`, each once, in the order named. @param {string} text */
function scenarioIds(text) {
  return [...new Set([...scenariosOf(text).matchAll(/(?<![\w.])[1-9][0-9]*\.S[1-9][0-9]*(?!\w)/g)].map(([id]) => id))];
}

/** Whether a task's acceptance scenarios hold a scenario, by its id. @param {string} text the task's, as the tracker holds it @param {string} scenario */
function holdsScenario(text, scenario) {
  return namesScenario(scenariosOf(text), scenario);
}

/** The scenario id a criterion opens with, as the task writer writes it (`{id} {wording}`). */
const OPENING_ID = /^(\d+\.S\d+)\s+/;

/** A criterion in its own words, the scenario id it opens with taken off (`OPENING_ID`). @param {string} criterion */
function criterionWords(criterion) {
  return criterion.replace(OPENING_ID, '') || criterion;
}

/** The scenario id a criterion opens with (`OPENING_ID`), null where it opens with none. @param {string} criterion @returns {string|null} */
function criterionScenario(criterion) {
  return OPENING_ID.exec(criterion)?.[1] ?? null;
}

/** A one-line task's text: its title over its type (the header's). @param {string} title @param {string} type */
const oneLineText = (title, type) => `# ${title}\n\n## Type\n\n${type}`;

/** Whether a task's text is a one-line task's: its type the one field it holds. @param {string} text */
function isOneLine(text) {
  const fields = [...sectionsOf(text.trim().split('\n').slice(1)).keys()];
  return fields.length === 1 && fields[0] === 'Type';
}

module.exports = { FIELDS, NO_SPEC, oneLineText, isOneLine, breaksLine, readTaskText, fieldOf, outcomeOf, specReferenceOf, scenariosOf, scenarioIds, criteriaTexts, criteriaOf, namesScenario, holdsScenario, criterionWords, criterionScenario };

'use strict';

//
// The move off Ledger's names (082): the project manifest and the
// project's own files, in its folder in the main checkout.
//
// - The project manifest: its `github_rule` gone, so boot offers to protect
//   the new branch; the environment step `From before Ledger` named as the
//   reshape names it now; and in the environment's recorded commands, its
//   prepare steps and its verify setup, each `$LEDGER_` variable named
//   `$AGENTIC_WORKFLOWS_`.
// - The files a recorded command names, and those in the verify setup's
//   place, read for `LEDGER_`: each that reads it is named in the check the
//   review is handed, for a script on disk the move does not rewrite.
// - `.gitignore`: the line ignoring `.ledger/` whole names
//   `.agentic-workflows/` in its place, or goes where a line ignores it
//   already, so the review's commit takes the file as boot keeps it.
// - `.claude/settings.json`, which the migration's commit takes, and
//   `.claude/settings.local.json`, the person's own and never committed:
//   each hook running the engine at `.claude/skills/ledger-engine/` runs it
//   at `workflows-engine`, and each permission rule naming `.ledger/` or
//   `ledger-engine` names `.agentic-workflows/` or `workflows-engine`, every
//   other key as it was. A file that does not parse is left as it was, the
//   review's check saying so.
// - A move made but not yet reviewed: the branch renamed, which leaves
//   nothing of Ledger's to move, while the branch checked out still names
//   the old state or engine in `.gitignore` or the settings, and the files
//   on disk do not.
//

const fs = require('fs');
const path = require('path');
const { git } = require('../reshape/shared.cjs');
const { isObject, textOf, writeWhole, jsonText } = require('./io.cjs');

// The name the reshape gives its environment step now, as this migration
// writes it whatever a later change names it.
const STEP_NAME = 'From before the reshape';
const OLD_STEP = 'From before Ledger';
const OLD_VARIABLE = /(\$\{?)LEDGER_/g;
const NEW_VARIABLE = '$1AGENTIC_WORKFLOWS_';
const READS_OLD = /\bLEDGER_\w/;
const ENVIRONMENT_COMMANDS = ['prepare', 'verify'];
const VERIFY_COMMANDS = ['launch', 'health', 'drive', 'evidence', 'cleanup', 'mutation'];
const VERIFY_PLACES = ['place', 'feature_map'];
// A file read for the old variables no larger than this: a script, never a build's output.
const SCRIPT_BYTES = 1 << 20;

const GITIGNORE = '.gitignore';
const SETTINGS = '.claude/settings.json';
const SETTINGS_FILES = [SETTINGS, '.claude/settings.local.json'];
const OLD_STATE = '.ledger';
const NEW_STATE = '.agentic-workflows';
const OLD_ENGINE = '.claude/skills/ledger-engine/';
const NEW_ENGINE = '.claude/skills/workflows-engine/';
const PERMISSION_LISTS = ['allow', 'deny', 'ask'];
const STATE_RULE = /(?<![\w.-])\.ledger\//;
const ENGINE_RULE = /(?<![\w-])ledger-engine\b/;
const RULE_NAMES = /** @type {const} */ ([[new RegExp(STATE_RULE.source, 'g'), `${NEW_STATE}/`], [new RegExp(ENGINE_RULE.source, 'g'), 'workflows-engine']]);

/** Each string `value` holds, its `$LEDGER_` variables named `$AGENTIC_WORKFLOWS_`. @param {unknown} value @returns {unknown} */
function renamedVariables(value) {
  if (typeof value === 'string') return value.replace(OLD_VARIABLE, NEW_VARIABLE);
  if (Array.isArray(value)) return value.map(renamedVariables);
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, held]) => [key, renamedVariables(held)]));
  return value;
}

/** The project manifest at the state's root `root`, or null where it does not read. @param {string} root @returns {Record<string, any>|null} */
function manifestAt(root) {
  try {
    const manifest = JSON.parse(textOf(path.join(root, 'manifest.json')) ?? 'null');
    return isObject(manifest) ? manifest : null;
  } catch {
    return null;
  }
}

/** The project manifest taken to today's names (the header's); whether it changed. @param {string} root */
function renameInManifest(root) {
  const file = path.join(root, 'manifest.json');
  const text = textOf(file);
  const manifest = manifestAt(root);
  if (text === null || manifest === null) return false;
  delete manifest.github_rule;
  if (isObject(manifest.environment)) {
    const environment = manifest.environment;
    for (const part of ENVIRONMENT_COMMANDS.filter((name) => name in environment)) environment[part] = renamedVariables(environment[part]);
    if (Array.isArray(environment.prepare)) {
      environment.prepare = environment.prepare.map((step) => (isObject(step) && step.name === OLD_STEP ? { ...step, name: STEP_NAME } : step));
    }
  }
  const next = jsonText(manifest);
  if (next === text) return false;
  writeWhole(file, next);
  return true;
}

/** The file at `rel` in the project, where it lies inside it; and where `deep`, each file in the folder there. @param {string} project @param {string} rel @param {boolean} deep @returns {string[]} */
function filesAt(project, rel, deep) {
  const at = path.resolve(project, rel);
  const from = path.relative(project, at);
  if (from === '' || from.startsWith('..') || path.isAbsolute(from)) return [];
  let stat;
  try {
    stat = fs.statSync(at);
  } catch {
    return [];
  }
  if (stat.isFile()) return [from];
  if (!deep || !stat.isDirectory()) return [];
  return fs.readdirSync(at, { recursive: true, encoding: 'utf8' }).map((inside) => path.join(from, inside))
    .filter((file) => !file.split(path.sep).includes('.git') && fs.statSync(path.join(project, file)).isFile());
}

/**
 * The project's files that read the old variables (the header's), named
 * from its folder.
 * @param {string} project @param {Record<string, any>|null} manifest @returns {string[]}
 */
function scriptsReadingOld(project, manifest) {
  const environment = isObject(manifest?.environment) ? manifest.environment : {};
  const verify = isObject(environment.verify) ? environment.verify : {};
  const steps = Array.isArray(environment.prepare) ? environment.prepare : [];
  const commands = [...VERIFY_COMMANDS.map((part) => verify[part]), ...steps.map((step) => (isObject(step) ? step.command : undefined))]
    .filter((command) => typeof command === 'string');
  const words = commands.flatMap((command) => command.split(/[\s;|&()<>]+/)).map((word) => word.replace(/^['"]+|['"]+$/g, '')).filter(Boolean);
  const places = VERIFY_PLACES.map((part) => verify[part]).filter((place) => typeof place === 'string');
  const files = new Set([...words.flatMap((word) => filesAt(project, word, false)), ...places.flatMap((place) => filesAt(project, place, true))]);
  return [...files].filter((rel) => fs.statSync(path.join(project, rel)).size <= SCRIPT_BYTES && READS_OLD.test(textOf(path.join(project, rel)) ?? '')).sort();
}

/** The check a review is handed for each file of the project's that reads the old variables, or null where none does. @param {string[]} files */
function scriptsCheck(files) {
  if (files.length === 0) return null;
  return `These files of the project read variables named LEDGER_…, which this version names AGENTIC_WORKFLOWS_…, as the recorded commands now do: ${files.join(', ')}. Rename each variable they read.`;
}

/** The pattern an ignore line holds, its leading slash and padding taken off. @param {string} line */
const patternOf = (line) => line.trim().replace(/^\//, '');

/** Whether an ignore line ignores the folder `dir` whole. @param {string} line @param {string} dir */
const ignoresWhole = (line, dir) => !line.trim().startsWith('!') && [dir, `${dir}/`].includes(patternOf(line));

/** The project's `.gitignore` with its line ignoring `.ledger/` naming today's state (the header's); whether it changed. @param {string} project */
function renameIgnoreLine(project) {
  const file = path.join(project, GITIGNORE);
  const text = textOf(file);
  if (text === null) return false;
  let kept = text.split('\n').some((line) => ignoresWhole(line, NEW_STATE));
  const lines = text.split('\n').flatMap((line) => {
    if (!ignoresWhole(line, OLD_STATE)) return [line];
    if (kept) return [];
    kept = true;
    return [line.replace(OLD_STATE, NEW_STATE)];
  });
  const next = lines.join('\n');
  if (next === text) return false;
  writeWhole(file, next);
  return true;
}

/** Each hook a settings document holds. @param {Record<string, any>} settings @returns {Record<string, any>[]} */
function hooksIn(settings) {
  return Object.values(isObject(settings.hooks) ? settings.hooks : {})
    .flatMap((groups) => (Array.isArray(groups) ? groups : []))
    .flatMap((group) => (isObject(group) && Array.isArray(group.hooks) ? group.hooks : []))
    .filter(isObject);
}

/** A permission rule with today's names. @param {string} rule */
const renamedRule = (rule) => RULE_NAMES.reduce((named, [old, now]) => named.replace(old, now), rule);

/**
 * The settings file at `rel` taken to today's names (the header's): whether
 * it changed, or, where it does not parse, the check saying it was left as
 * it was.
 * @param {string} project @param {string} rel @returns {boolean|string}
 */
function renameInSettings(project, rel) {
  const file = path.join(project, rel);
  const text = textOf(file);
  if (text === null) return false;
  let settings;
  try {
    settings = JSON.parse(text);
  } catch {
    return `${file} does not parse, so it was left naming the engine at ${OLD_ENGINE} and the state at ${OLD_STATE}/: once it parses, name ${NEW_ENGINE} in each hook, and ${NEW_STATE}/ and workflows-engine in each permission rule.`;
  }
  if (!isObject(settings)) return false;
  const before = JSON.stringify(settings);
  for (const hook of hooksIn(settings).filter((held) => typeof held.command === 'string')) hook.command = hook.command.split(OLD_ENGINE).join(NEW_ENGINE);
  const permissions = isObject(settings.permissions) ? settings.permissions : {};
  for (const list of PERMISSION_LISTS.filter((name) => Array.isArray(permissions[name]))) {
    permissions[list] = permissions[list].map((/** @type {unknown} */ rule) => (typeof rule === 'string' ? renamedRule(rule) : rule));
  }
  if (JSON.stringify(settings) === before) return false;
  writeWhole(file, jsonText(settings));
  return true;
}

/** The settings files, each taken to today's names: whether each changed, or the check where it does not parse. @param {string} project */
function renameSettings(project) {
  return SETTINGS_FILES.map((rel) => renameInSettings(project, rel));
}

/** Whether the move was made and is not yet reviewed (the header's). @param {string} project */
function moveUnreviewed(project) {
  const namesOld = {
    [GITIGNORE]: (/** @type {string} */ text) => text.split('\n').some((line) => ignoresWhole(line, OLD_STATE)),
    [SETTINGS]: (/** @type {string} */ text) => text.includes(OLD_ENGINE) || STATE_RULE.test(text) || ENGINE_RULE.test(text),
  };
  return Object.entries(namesOld).some(([rel, old]) => {
    const committed = git(project, ['show', `HEAD:./${rel}`]);
    const now = textOf(path.join(project, rel));
    return committed.ok && now !== null && old(committed.stdout) && !old(now);
  });
}

module.exports = { manifestAt, renameInManifest, scriptsReadingOld, scriptsCheck, renameIgnoreLine, renameSettings, moveUnreviewed };

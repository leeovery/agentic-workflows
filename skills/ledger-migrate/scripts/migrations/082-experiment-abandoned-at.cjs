'use strict';

//
// Migration 082: Every abandoned experiment holds when it was abandoned
//
// An abandoned experiment record holds `abandoned_at`, the instant it was
// abandoned, which the topic's map and its next entry read to say the
// abandonment once. A record abandoned before the field was written — by a
// topic's cancel, or before the experiment verb wrote it — holds none, so
// each is given one from the record's own time, never later than the
// abandonment: the day its design was approved, at midnight UTC, where it
// holds one — the one time a record carries — else the Unix epoch. Never
// its unit's: a record absorbed into an older unit was abandoned after that
// unit's day. An abandonment that early is one the map and the entry never
// name again.
//
// The state is the main checkout's `.ledger/`; a project with none is
// skipped. A directory whose manifest is absent or does not parse is not a
// work unit, and is left alone; everything else in a manifest stands, in
// the format the engine writes it in.
//
// Idempotent: once given, every abandoned record holds `abandoned_at`.
//

const fs = require('fs');
const path = require('path');
const { STATE_DIR, mainCheckout, writeWhole } = require('./reshape/shared.cjs');

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const EPOCH = new Date(0).toISOString();

/** @param {unknown} v @returns {v is Record<string, any>} */
function isObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/** Midnight UTC of `day`, a `YYYY-MM-DD`, or null where it is none. @param {unknown} day @returns {string|null} */
function midnightOf(day) {
  return typeof day === 'string' && DAY.test(day) && !Number.isNaN(Date.parse(`${day}T00:00:00.000Z`)) ? `${day}T00:00:00.000Z` : null;
}

/**
 * Every abandoned record of the unit's experiments given `abandoned_at`
 * where it holds none (the header's), in place.
 * @param {Record<string, any>} manifest @returns {boolean} whether anything changed
 */
function giveAbandonedAt(manifest) {
  const items = manifest.phases?.experiment?.items;
  if (!isObject(items)) return false;
  let changed = false;
  for (const series of Object.values(items)) {
    if (!isObject(series) || !isObject(series.experiments)) continue;
    for (const record of Object.values(series.experiments)) {
      if (!isObject(record) || record.status !== 'abandoned' || typeof record.abandoned_at === 'string') continue;
      record.abandoned_at = midnightOf(record.approved) ?? EPOCH;
      changed = true;
    }
  }
  return changed;
}

module.exports = {
  id: '082',
  description: 'every abandoned experiment holds when it was abandoned — one abandoned before the field was written is given one from its own time, never later',
  /** @param {{projectDir: string, reportUpdate: () => void, reportSkip: () => void}} ctx */
  run({ projectDir, reportUpdate, reportSkip }) {
    const main = mainCheckout(path.resolve(projectDir));
    const state = main === null ? null : path.join(main, STATE_DIR);
    if (state === null || !fs.existsSync(state)) {
      reportSkip();
      return;
    }
    let touched = false;
    for (const entry of fs.readdirSync(state, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
      const file = path.join(state, entry.name, 'manifest.json');
      let manifest;
      try {
        manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
      } catch {
        continue;
      }
      if (!isObject(manifest) || !giveAbandonedAt(manifest)) continue;
      writeWhole(path.join(state, '.cache'), file, `${JSON.stringify(manifest, null, 2)}\n`);
      reportUpdate();
      touched = true;
    }
    if (!touched) reportSkip();
  },
};

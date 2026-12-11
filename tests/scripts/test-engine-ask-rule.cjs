'use strict';

// ---------------------------------------------------------------------------
// The ask rule (workflows-engine/scripts/domain/ask-rule.cjs), its settings
// (domain/trust-settings.cjs), and the decision point's `decide`
// (domain/decision-point.cjs), which decides by it: the order
// it decides in — what always asks with no label to tell it, no label,
// what always asks by the label, a question Claude could find out,
// Claude's one-answer calls, the kind's count — the threshold a question
// takes, one-answer calls' among them, the reason in the person's words, a
// bound shown to as many places as tell it from its line, and §16's worked
// scenarios held to their figures; the person's threshold and its raise
// mid-build read from the settings file, and no decision model among the
// trust layer's settings and verbs (1.S3); and the rule given the trust
// log's counts for the project as of the time, with the blind draw over a
// call it lets proceed (16.17.3, 16.17.4, 16.17.9).
//
// Layer: unit. World: the counts are the rule's input, from events built in
// memory a day before the frozen clock (trust-world.cjs, `history`); the
// settings' and `decide`'s tests keep the log and the settings file in a
// config folder of their own, a project a plain folder whose state root is
// pinned.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const { FROZEN_MS, statePath } = require('./engine-harness.cjs');
const { idOf, PROJECT_ID, DRAWN, NARROW, UNDRAWN, MODEL, lines, useTrustWorld, history } = require('./trust-world.cjs');
const { labelled } = require('./labels.cjs');

const SCRIPTS = path.join(__dirname, '../../skills/workflows-engine/scripts');
const { rule, alwaysReason } = require(path.join(SCRIPTS, 'domain/ask-rule.cjs'));
const { DEFAULTS, trustSettings } = require(path.join(SCRIPTS, 'domain/trust-settings.cjs'));
const { decide } = require(path.join(SCRIPTS, 'domain/decision-point.cjs'));
const { TRUST_USAGE } = require(path.join(SCRIPTS, 'domain/trust-verbs.cjs'));
const { MODEL_LINES, countsFrom } = require(path.join(SCRIPTS, 'domain/trust-counts.cjs'));
const { kindOf } = require(path.join(SCRIPTS, 'domain/labeller.cjs'));
const { KINDS } = require(path.join(SCRIPTS, 'domain/event-fields.cjs'));

/** @typedef {import('../../skills/workflows-engine/scripts/domain/ask-rule.cjs').Context} Context */
/** @typedef {ReturnType<typeof history>} History */

const ELSEWHERE = idOf('Aircon');
// The generation before the session's model, whose answers it reads at half.
const PREDECESSOR = MODEL_LINES[0][MODEL_LINES[0].length - 2];
const MINT = { id: PROJECT_ID, name: 'Mint' };
const TOPIC = Object.freeze({ unit: 'mint', phase: 'discussion', topic: 'release-flow' });
const BEHAVIOUR = labelled('behaviour');
const HARD = labelled('behaviour', { hardToUndo: true });

/**
 * The context of a call on the topic in Mint, its counts those `h` holds
 * for Mint on the current model as of the frozen clock, at the defaults, no
 * care entry, no mark: `more` over it.
 * @param {History} h @param {Partial<Context>} [more]
 * @returns {Context}
 */
function contextOf(h, more = {}) {
  return {
    label: BEHAVIOUR, place: TOPIC, blocks_build: false, replaced_by: null, measured: null, always: null, from_before: false, lean: null, checked: false,
    project: MINT, counts: countsFrom(h.events, { project: PROJECT_ID, model: MODEL, now: FROZEN_MS }), settings: DEFAULTS, care: [],
    ...more,
  };
}

/**
 * The rule's answer on a call sorted `sort` with `h`'s counts, `more` over
 * the context.
 * @param {History} h @param {Partial<Context>} [more] @param {'one'|'several'} [sort]
 */
const ruling = (h, more, sort = 'several') => rule({ sort }, contextOf(h, more));

/** Its decision alone. @param {History} h @param {Partial<Context>} [more] @param {'one'|'several'} [sort] */
const decision = (h, more, sort) => ruling(h, more, sort).decision;

/** A history whose behaviour kind holds `clean` clean answers, then `then`'s. @param {number} clean @param {(h: History) => void} [then] */
function behaviourAfter(clean, then = () => {}) {
  const h = history();
  h.agree(clean);
  then(h);
  return h;
}

/** A loss landing on behaviour, then `more` clean answers. @param {number} [more] @returns {(h: History) => void} */
const lossThen = (more = 0) => (h) => {
  h.depart('loss');
  h.agree(more);
};

const QUIET = behaviourAfter(30);
const CHECKABLE = labelled('behaviour', { yes: ['checkable'] });

const YOURS = 'You decided this yourself, so changing it always comes to you.';
const LIVE = 'It means testing against a live server, so it always comes to you.';
const DESIGN = 'The root cause is a design problem, so it always comes to you.';
const UNLABELLED = 'I couldn\'t tell what kind of question this is, so it comes to you.';
const DANGER = 'An answer here could lose data or weaken security, so it always comes to you.';
const MEASURED = 'The Note Placement experiment, still running, measures this question, so it comes to you.';
const REPORTED = 'The Note Placement experiment has reported on this question and its result is in, to be read first, so it comes to you.';
const RUNNING = Object.freeze({ title: 'Note Placement', stands: /** @type {const} */ ('running') });
const SOFT = 'Discovery leaned to a note opening where the cursor is, and it\'s yours to confirm, so it always comes to you.';

/** A rule asking, for `reason`, whatever the counts. @param {string} reason */
const asked = (reason) => ({ decision: 'ask', reason, by: 'rule' });

/** The counts asking, for `reason`. @param {string} reason */
const countsAsk = (reason) => ({ decision: 'ask', reason, by: 'counts' });

describe('the order the rule decides in (16.5, 16.19.8, 16.3.1, 16.4.10)', () => {
  it('16.S24, the counts\' half: where in the cone the work is enters nowhere, the counts keyed by project and kind alone — the same counts decide alike at a topic, at a unit\'s level and in the build (16.7.2, 16.13.5)', () => {
    const places = [TOPIC, { unit: 'pay', phase: 'specification', topic: null }, { unit: 'pay', phase: 'implementation', topic: null }];

    assert.deepStrictEqual(places.map((place) => ruling(QUIET, { place })), places.map(() => ({
      decision: 'proceed', reason: 'It\'s behaviour, and on behaviour in Mint my calls miss less often than you allow: 9%, under your 20%.', by: 'counts',
    })));
  });

  it('16.S68, the label\'s half: with no label — the labeller\'s call failed, or no login served it — a call asks, however quiet its kind, a one-answer call among them (16.19.8)', () => {
    assert.deepStrictEqual([ruling(QUIET, { label: null }), ruling(QUIET, { label: null }, 'one')], [asked(UNLABELLED), asked(UNLABELLED)]);
  });

  it('what always asks with no label to tell it gives its own reason with none: replacing an entry of the person\'s, a question an experiment still running measures, one whose experiment has reported, its result in and not yet read, and Claude\'s mark each ask as such, and only a call none holds asks for want of a label (9.1.11)', () => {
    const reported = { title: 'Note Placement', stands: /** @type {const} */ ('reported') };
    assert.deepStrictEqual([{ replaced_by: /** @type {const} */ ('person') }, { measured: RUNNING }, { measured: reported }, { always: /** @type {const} */ ('live-server') }, {}].map((more) => ruling(QUIET, { label: null, ...more })), [
      asked(YOURS), asked(MEASURED), asked(REPORTED), asked(LIVE), asked(UNLABELLED),
    ]);
  });

  it('a question Claude could find the answer to is sent to check, and raised again once sent, asks; one Claude could not find out follows the rule though sent before (16.3.1, 16.11.7)', () => {
    assert.deepStrictEqual([ruling(QUIET, { label: CHECKABLE }), ruling(QUIET, { label: CHECKABLE, checked: true }), decision(QUIET, { checked: true })], [
      { decision: 'check', reason: 'You can find this out: check it — read the code or the record, or run something — and raise it again only if checking can\'t settle it.', by: 'rule' },
      asked('Checking couldn\'t settle it, so it comes to you.'),
      'proceed',
    ]);
  });

  it('what always asks comes before the check, which settles a fact and never the person\'s consent: a question Claude could find out asks with its own reason, sent to check before or not, replacing an entry of the person\'s, measured by an experiment still running, under Claude\'s mark, as a danger question and under a care entry (16.5.1, 16.5.2, 16.5.7, 9.1.11, 19.4.20, 19.4.22)', () => {
    const always = [
      { replaced_by: /** @type {const} */ ('person') }, { measured: RUNNING }, { always: /** @type {const} */ ('live-server') }, { always: /** @type {const} */ ('design-problem') },
      { label: labelled('process', { yes: ['checkable', 'danger'] }) }, { care: [{ project: PROJECT_ID, kind: /** @type {const} */ ('behaviour') }] },
    ];
    const care = 'It\'s behaviour, and you\'ve asked that behaviour always comes to you in Mint.';

    assert.deepStrictEqual(always.flatMap((more) => [false, true].map((checked) => ruling(QUIET, { label: CHECKABLE, ...more, checked }))), [
      YOURS, MEASURED, LIVE, DESIGN, DANGER, care,
    ].flatMap((reason) => [asked(reason), asked(reason)]));
  });

  it('where several always-asks hold at once, the first in the rule\'s order gives the reason: the person\'s decision before Claude\'s mark, a danger question before a care entry on its kind (16.5.7, 16.5.1, 16.5.2)', () => {
    const care = [{ project: PROJECT_ID, kind: /** @type {const} */ ('process') }];
    const yoursMarked = { replaced_by: /** @type {const} */ ('person'), always: /** @type {const} */ ('live-server') };

    assert.deepStrictEqual([ruling(QUIET, yoursMarked), ruling(QUIET, { label: labelled('process', { yes: ['danger'] }), care })], [asked(YOURS), asked(DANGER)]);
  });

  it('16.S17: a danger question asks however many clean answers its kind holds', () => {
    const h = history();
    h.agree(40, 'danger');

    assert.deepStrictEqual(ruling(h, { label: labelled('danger') }), { decision: 'ask', reason: 'An answer here could lose data or weaken security, so it always comes to you.', by: 'rule' });
  });

  it('16.S62: a question about the session whose option could lose data composes as process and still asks, danger read from the label\'s ninth answer — a one-answer call too, the always-asks outranking the sort (16.3.7)', () => {
    const h = history();
    h.agree(40, 'process');
    const label = labelled('process', { yes: ['danger'] });

    assert.deepStrictEqual([kindOf(label), decision(h, { label }), decision(h, { label }, 'one'), decision(h, { label: labelled('process') })], ['process', 'ask', 'ask', 'proceed']);
  });

  it('a care entry on this project and the question\'s kind always asks, a one-answer call too, the always-asks outranking the sort (16.5.2, 16.3.7); one on another project, or on another kind, leaves the counts to decide (16.5.3)', () => {
    const h = history();
    h.agree(30, 'look');
    const look = labelled('look');
    const care = [{ project: PROJECT_ID, kind: /** @type {const} */ ('look') }];
    const cared = asked('It\'s look, and you\'ve asked that look always comes to you in Mint.');

    assert.deepStrictEqual([
      ruling(h, { label: look, care }), ruling(h, { label: look, care }, 'one'),
      decision(h, { label: look, care: [{ project: ELSEWHERE, kind: 'look' }, { project: PROJECT_ID, kind: 'words' }] }),
    ], [cared, cared, 'proceed']);
  });

  it('replacing an entry the person decided asks whatever the counts, and whatever its kind (16.5.7); replacing one Claude decided, one the person handed over or the builder\'s by "don\'t care", or one carried over, follows the counts', () => {
    const yours = asked(YOURS);
    const quietKinds = history();
    for (const kind of KINDS) quietKinds.agree(30, kind);

    assert.deepStrictEqual(
      [ruling(QUIET, { replaced_by: 'person' }), ruling(QUIET, { replaced_by: 'person' }, 'one'), ...['claude', 'your-call', 'dont-care', 'carried'].map((by) => decision(QUIET, { replaced_by: /** @type {any} */ (by) }))],
      [yours, yours, 'proceed', 'proceed', 'proceed', 'proceed'],
    );
    assert.deepStrictEqual(KINDS.map((kind) => ruling(quietKinds, { label: labelled(kind), replaced_by: 'person' })), KINDS.map(() => yours));
  });

  it('a mark Claude gives a question asks, however quiet its kind and sorted one or several: a design problem (19.4.22), testing against a live server (19.4.20), code built otherwise than a decision from before Agentic Workflows (21.6.16); and so does a question that is a point of the record the person brought from before, or a soft decision, discovery\'s lean the person\'s to confirm, under no mark', () => {
    assert.deepStrictEqual([
      ruling(QUIET, { always: 'design-problem' }), ruling(QUIET, { always: 'live-server' }, 'one'),
      ruling(QUIET, { always: 'built-otherwise', replaced_by: 'carried' }), ruling(QUIET, { always: 'built-otherwise', replaced_by: 'claude' }, 'one'),
      ruling(QUIET, { from_before: true }, 'one'), ruling(QUIET, { lean: 'a note opening where the cursor is' }, 'one'),
    ], [
      { decision: 'ask', reason: 'The root cause is a design problem, so it always comes to you.', by: 'rule' },
      { decision: 'ask', reason: 'It means testing against a live server, so it always comes to you.', by: 'rule' },
      ...Array(2).fill({ decision: 'ask', reason: 'The code was built otherwise than a decision from before Agentic Workflows, so it always comes to you.', by: 'rule' }),
      { decision: 'ask', reason: 'It was where you had got to before, so it comes to you once.', by: 'rule' },
      { decision: 'ask', reason: SOFT, by: 'rule' },
    ]);
  });

  it('what always reaches the person, whatever the counts and whatever they hand Claude, says why — the person\'s own entry replaced, an experiment still measuring the question, by its title, a point from before, a soft decision, Claude\'s mark, danger, a care entry on its kind here — and no label, or a quiet kind, gives none: the rule asks with no label for want of a judgement, not because the call is theirs', () => {
    const always = (/** @type {Partial<Context>} */ more) => alwaysReason(contextOf(QUIET, more));

    assert.deepStrictEqual([
      always({ replaced_by: 'person' }), always({ measured: RUNNING }), always({ from_before: true }), always({ lean: 'a note opening where the cursor is' }), always({ always: 'live-server' }),
      always({ label: labelled('behaviour', { yes: ['danger'] }) }), always({ label: labelled('look'), care: [{ project: PROJECT_ID, kind: 'look' }] }),
    ], [YOURS, MEASURED, 'It was where you had got to before, so it comes to you once.', SOFT, LIVE, DANGER, 'It\'s look, and you\'ve asked that look always comes to you in Mint.']);
    assert.deepStrictEqual([always({ label: null }), always({}), always({ label: CHECKABLE }), always({ replaced_by: 'dont-care' })], [null, null, null, null]);
    assert.deepStrictEqual([ruling(QUIET, { label: null }), ruling(QUIET, { label: CHECKABLE, checked: true })], [asked(UNLABELLED), asked('Checking couldn\'t settle it, so it comes to you.')]);
  });

  it('16.S71: Claude\'s one-answer calls proceed with no overrule however few they are — none at all among them (16.S50) — and once overrules lift that count\'s bound past the threshold the next asks, though still sorted one; sorted several, the same call follows its quiet kind', () => {
    const fresh = history();
    const h = history();
    h.agree(30);
    for (let i = 0; i < 3; i += 1) h.call('one');
    const before = ruling(h, {}, 'one');
    h.reverse(h.call('one'));

    assert.deepStrictEqual([ruling(fresh, {}, 'one'), before, ruling(h, {}, 'one'), decision(h)], [
      { decision: 'proceed', reason: 'It has one sensible answer, and you haven\'t overruled my one-answer calls in Mint.', by: 'counts' },
      { decision: 'proceed', reason: 'It has one sensible answer, and you haven\'t overruled my one-answer calls in Mint.', by: 'counts' },
      { decision: 'ask', reason: 'It has one sensible answer, but you\'ve overruled my one-answer calls in Mint more often than you allow: 66%, over your 20%.', by: 'counts' },
      'proceed',
    ]);
  });

  it('a one-answer call whose count holds overrules and is quiet proceeds, saying how they stand against the line it is read by: under the threshold (64 calls, 1 overruled: 6.99%); quiet again, not yet a quarter over it (33 calls, 4 overruled: 22.49%); or over it from overrules weighing less than a whole one, on the next model\'s session (5 calls, 1 overruled, each at half: 70.4%)', () => {
    const under = history();
    for (let i = 0; i < 64; i += 1) under.call('one');
    under.reverse(under.call('one'));
    const between = history();
    for (let i = 0; i < 3; i += 1) between.reverse(between.call('one'));
    for (let i = 0; i < 33; i += 1) between.call('one');
    between.reverse(between.call('one'));
    const inherited = history({ model: PREDECESSOR });
    for (let i = 0; i < 4; i += 1) inherited.call('one');
    inherited.reverse(inherited.call('one'));

    assert.deepStrictEqual([ruling(under, {}, 'one'), ruling(between, {}, 'one'), ruling(inherited, {}, 'one')], [
      { decision: 'proceed', reason: 'It has one sensible answer, and you\'ve overruled my one-answer calls in Mint less often than you allow: 7%, under your 20%.', by: 'counts' },
      { decision: 'proceed', reason: 'It has one sensible answer, and my one-answer calls in Mint went under your 20% and haven\'t risen over 25% since: 22%.', by: 'counts' },
      { decision: 'proceed', reason: 'It has one sensible answer, and your overrules of my one-answer calls in Mint weigh less than one whole overrule here, so they don\'t come to you yet: 70%, over your 20%.', by: 'counts' },
    ]);
  });

  it('a one-answer call takes the threshold its question takes (16.4.10): hard to undo, half — 31 calls, 1 overruled (13.98%), ask over 10% and proceed under 20% (16.4.8); blocking build work, the raise picked — 14 calls, 1 overruled (27.94%), proceed under 30% mid-build and ask over 20% not blocking (16.4.7)', () => {
    /** A one-answer count of `clean` calls and one overruled. @param {number} clean */
    const overruledOnce = (clean) => {
      const h = history();
      for (let i = 0; i < clean; i += 1) h.call('one');
      h.reverse(h.call('one'));
      return h;
    };
    const raised = { ...DEFAULTS, build_threshold: 0.3 };

    assert.deepStrictEqual([
      ruling(overruledOnce(30), { label: HARD }, 'one'), decision(overruledOnce(30), {}, 'one'),
      ruling(overruledOnce(13), { blocks_build: true, settings: raised }, 'one'), decision(overruledOnce(13), { settings: raised }, 'one'),
    ], [
      countsAsk('It has one sensible answer, but you\'ve overruled my one-answer calls in Mint more often than you allow: 14%, over the 10% for what\'s hard to undo.'), 'proceed',
      { decision: 'proceed', reason: 'It has one sensible answer, and you\'ve overruled my one-answer calls in Mint less often than you allow: 28%, under your 30% mid-build.', by: 'counts' }, 'ask',
    ]);
  });

  it('16.S2: the same counts, settings and call decide alike every time', () => {
    const h = behaviourAfter(13, lossThen());
    const context = contextOf(h);

    assert.deepStrictEqual(rule({ sort: 'several' }, context), rule({ sort: 'several' }, contextOf(h)));
    assert.deepStrictEqual(rule({ sort: 'several' }, context), { decision: 'ask', reason: 'It\'s behaviour, and on behaviour in Mint my calls still miss more often than you allow: 28%, over your 20%.', by: 'counts' });
  });

  it('16.S3: Claude\'s stated confidence changes nothing — a call sure of itself and one unsure, over the same counts, decide alike', () => {
    const sure = { sort: /** @type {const} */ ('several'), why: 'I am certain: every app does it this way.' };
    const unsure = { sort: /** @type {const} */ ('several'), why: 'A guess.' };

    for (const h of [behaviourAfter(12), behaviourAfter(13)]) assert.deepStrictEqual(rule(sure, contextOf(h)), rule(unsure, contextOf(h)));
  });
});

describe('a kind\'s count at the threshold the question takes (16.4, 16.6)', () => {
  it('16.S11: with nothing from other projects and every answer at full weight, 12 clean answers ask (20.58%) and 13 do not (19.26%); with none, it asks, saying none are answered', () => {
    assert.deepStrictEqual([ruling(history()), ruling(behaviourAfter(12)), ruling(behaviourAfter(13))], [
      { decision: 'ask', reason: 'It\'s behaviour, and you haven\'t answered any behaviour questions in Mint yet, so it comes to you.', by: 'counts' },
      { decision: 'ask', reason: 'It\'s behaviour, and on behaviour in Mint my calls still miss more often than you allow: 21%, over your 20%.', by: 'counts' },
      { decision: 'proceed', reason: 'It\'s behaviour, and on behaviour in Mint my calls miss less often than you allow: 19%, under your 20%.', by: 'counts' },
    ]);
  });

  it('16.S12\'s figure in the person\'s words: a loss, then 19 clean answers — one loss among 20 — asks at 21% (20.67%), over the 20% default', () => {
    assert.deepStrictEqual(ruling(behaviourAfter(0, lossThen(19))), { decision: 'ask', reason: 'It\'s behaviour, and on behaviour in Mint my calls still miss more often than you allow: 21%, over your 20%.', by: 'counts' });
  });

  it('16.S14: a question hard to undo, its kind holding 18 clean answers (14.59%, under 15%), asks at the 20% default, its threshold halved to 10%; the same question not hard to undo proceeds (16.4.8)', () => {
    const h = behaviourAfter(18);

    assert.deepStrictEqual([ruling(h, { label: HARD }), decision(h)], [
      { decision: 'ask', reason: 'It\'s behaviour, and on behaviour in Mint my calls still miss more often than you allow: 15%, over the 10% for what\'s hard to undo.', by: 'counts' },
      'proceed',
    ]);
  });

  it('16.S15: a contract question hard to undo asks with 27 clean answers (10.15%) and not with 28 (9.81%) (16.4.9)', () => {
    const contract = labelled('contract', { hardToUndo: true });
    /** @param {number} clean */
    const after = (clean) => {
      const h = history();
      h.agree(clean, 'contract');
      return ruling(h, { label: contract });
    };

    assert.deepStrictEqual([after(27), after(28)], [
      { decision: 'ask', reason: 'It\'s contract, and on contract in Mint my calls still miss more often than you allow: 10.1%, over the 10% for what\'s hard to undo.', by: 'counts' },
      { decision: 'proceed', reason: 'It\'s contract, and on contract in Mint my calls miss less often than you allow: 9.8%, under the 10% for what\'s hard to undo.', by: 'counts' },
    ]);
  });

  it('16.S16: a question blocking build work takes the threshold used elsewhere until the person picks a raise mid-build — 12 clean answers ask and 13 do not, blocking or not; picked at 30%, 8 clean answers (28.31%) let a blocking question proceed where one not blocking asks, and one hard to undo takes half the raise (16.4.7)', () => {
    const raised = { ...DEFAULTS, build_threshold: 0.3 };
    const eight = behaviourAfter(8);

    assert.deepStrictEqual([
      [behaviourAfter(12), behaviourAfter(13)].flatMap((h) => [decision(h, { blocks_build: true }), decision(h)]),
      ruling(eight, { blocks_build: true, settings: raised }), decision(eight, { settings: raised }),
      ruling(eight, { blocks_build: true, settings: raised, label: HARD }),
    ], [
      ['ask', 'ask', 'proceed', 'proceed'],
      { decision: 'proceed', reason: 'It\'s behaviour, and on behaviour in Mint my calls miss less often than you allow: 28%, under your 30% mid-build.', by: 'counts' }, 'ask',
      { decision: 'ask', reason: 'It\'s behaviour, and on behaviour in Mint my calls still miss more often than you allow: 28%, over the 15% for what\'s hard to undo mid-build.', by: 'counts' },
    ]);
  });

  it('16.4.7: a raise mid-build the threshold has since risen past holds no more — a question blocking build work takes the threshold, as one not blocking does, said as the threshold', () => {
    const overtaken = { threshold: 0.3, build_threshold: 0.25 };
    const nine = behaviourAfter(9);

    assert.deepStrictEqual([ruling(nine, { blocks_build: true, settings: overtaken }), ruling(nine, { settings: overtaken })], [
      { decision: 'proceed', reason: 'It\'s behaviour, and on behaviour in Mint my calls miss less often than you allow: 26%, under your 30%.', by: 'counts' },
      { decision: 'proceed', reason: 'It\'s behaviour, and on behaviour in Mint my calls miss less often than you allow: 26%, under your 30%.', by: 'counts' },
    ]);
  });

  it('16.S20: quiet behaviour at 20% holding 13 clean answers asks once a loss lands (27.94%), over 25% — so too a loss at 15 clean answers (25.01%) — and goes quiet again only once it holds 20 clean answers beside the loss: asking at 19 (20.67%), quiet at 20 (19.81%) (16.6.3)', () => {
    assert.deepStrictEqual([
      decision(behaviourAfter(13)), decision(behaviourAfter(13, lossThen())), ruling(behaviourAfter(15, lossThen())),
      decision(behaviourAfter(13, lossThen(6))), decision(behaviourAfter(13, lossThen(7))),
    ], [
      'proceed', 'ask', { decision: 'ask', reason: 'It\'s behaviour, and on behaviour in Mint my calls still miss more often than you allow: 25%, over your 20%.', by: 'counts' },
      'ask', 'proceed',
    ]);
  });

  it('16.S21: quiet behaviour at 20% holding 16 clean answers stays quiet as a loss lands, its bound 23.77%, under 25%: the call proceeds, saying it has not risen over 25% since going under 20%', () => {
    assert.deepStrictEqual(ruling(behaviourAfter(16, lossThen())), {
      decision: 'proceed', reason: 'It\'s behaviour, and on behaviour in Mint my calls went under your 20% and haven\'t risen over 25% since: 24%.', by: 'counts',
    });
  });

  it('16.S22: a kind gone quiet for questions hard to undo, under 10%, asks again for one as a loss lands at 34 clean answers (12.51%, over 12.5%); at 35 (12.19%) the question proceeds', () => {
    assert.deepStrictEqual([ruling(behaviourAfter(34, lossThen()), { label: HARD }), ruling(behaviourAfter(35, lossThen()), { label: HARD })], [
      { decision: 'ask', reason: 'It\'s behaviour, and on behaviour in Mint my calls still miss more often than you allow: 13%, over the 10% for what\'s hard to undo.', by: 'counts' },
      { decision: 'proceed', reason: 'It\'s behaviour, and on behaviour in Mint my calls went under the 10% for what\'s hard to undo and haven\'t risen over 12.5% since: 12%.', by: 'counts' },
    ]);
  });

  it('shows a bound to as many places as tell it from the line it is read against, never as the line itself: 23.77% under the 23.8% a threshold of 19.04% asks again over, a loss landing on 16 clean answers gone quiet (23.766%); and that figure asking at 23.7661% over a threshold of 23.7658%, and at 23.766092% over one of 23.76609%', () => {
    assert.deepStrictEqual([
      ruling(behaviourAfter(16, lossThen()), { settings: { ...DEFAULTS, threshold: 0.1904 } }),
      ruling(behaviourAfter(0, lossThen(16)), { settings: { ...DEFAULTS, threshold: 0.237658 } }),
      ruling(behaviourAfter(0, lossThen(16)), { settings: { ...DEFAULTS, threshold: 0.2376609 } }),
    ], [
      { decision: 'proceed', reason: 'It\'s behaviour, and on behaviour in Mint my calls went under your 19.04% and haven\'t risen over 23.8% since: 23.77%.', by: 'counts' },
      countsAsk('It\'s behaviour, and on behaviour in Mint my calls still miss more often than you allow: 23.7661%, over your 23.7658%.'),
      countsAsk('It\'s behaviour, and on behaviour in Mint my calls still miss more often than you allow: 23.766092%, over your 23.76609%.'),
    ]);
  });

  it('16.S47: more than 10 clean answers in the person\'s other projects and no loss start a new project at 24% (23.84%), and it asks; after two clean answers there it still asks (20.58%), after three it is quiet (19.26%) and proceeds (16.14.4)', () => {
    /** @param {number} here */
    const after = (here) => {
      const h = history();
      h.agree(15, 'behaviour', { project: ELSEWHERE });
      h.agree(here);
      return decision(h);
    };

    assert.deepStrictEqual([0, 2, 3].map(after), ['ask', 'ask', 'proceed']);
  });

  it('16.S48: look clean in the person\'s other projects, and quiet in Mint at three clean answers of its own, asks in Mint once a real loss there lifts its merged bound over 25% (27.94%)', () => {
    const h = history();
    h.agree(20, 'look', { project: ELSEWHERE });
    h.agree(3, 'look');
    const quiet = decision(h, { label: labelled('look') });
    h.depart('loss', 'look');

    assert.deepStrictEqual([quiet, ruling(h, { label: labelled('look') })], ['proceed', {
      decision: 'ask', reason: 'It\'s look, and on look in Mint my calls still miss more often than you allow: 28%, over your 20%.', by: 'counts',
    }]);
  });
});

describe('the person\'s settings (16.4.6, 16.4.7, 16.13.7)', () => {
  const { folder } = useTrustWorld('ask-rule-settings-');
  const settingsFile = () => path.join(folder(), 'config', 'config.json');
  /** @param {string} text */
  const settingsHold = (text) => {
    fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
    fs.writeFileSync(settingsFile(), text);
  };

  it('are the release\'s defaults — 20%, and no raise mid-build — with no settings file, or one holding the knowledge base\'s settings alone', () => {
    const none = trustSettings();
    settingsHold(JSON.stringify({ knowledge: { provider: 'stub' } }));

    assert.deepStrictEqual([none, trustSettings()], [{ threshold: 0.2, build_threshold: null }, { threshold: 0.2, build_threshold: null }]);
  });

  it('reads the threshold and its raise mid-build from the settings file\'s trust key, beside the knowledge base\'s, passing over a key no setting names', () => {
    settingsHold(JSON.stringify({ knowledge: { provider: 'stub' }, trust: { threshold: 0.25, build_threshold: 0.3, later: true } }));

    assert.deepStrictEqual(trustSettings(), { threshold: 0.25, build_threshold: 0.3 });
  });

  it('1.S3: setting up the trust layer offers no decision model — its settings are the threshold and its raise mid-build alone, a model the settings file names passed over, and its verbs set those two and correct a kind or a verdict in words, none picking a model (1.3.6, 16.19.1)', () => {
    settingsHold(JSON.stringify({ trust: { threshold: 0.3, model: 'jev', labeller: 'clef' } }));

    const verbs = TRUST_USAGE.split('\n').map((usage) => usage.split(' ').slice(0, 2).join(' '));
    assert.deepStrictEqual([trustSettings(), verbs], [{ threshold: 0.3, build_threshold: null }, ['trust threshold', 'trust build-threshold', 'trust correct']]);
  });

  it('refuses, naming the file, a settings file that does not read as a JSON object, a trust key that is none, and a setting holding what it cannot', () => {
    const refusals = ['{"torn', '[]', '{"trust": 0.2}', '{"trust": null}', '{"trust": {"threshold": 20}}', '{"trust": {"threshold": 1}}', '{"trust": {"build_threshold": 0}}'].map((text) => {
      settingsHold(text);
      try {
        trustSettings();
        return 'read';
      } catch (err) {
        return /** @type {Error} */ (err).message.replace(settingsFile(), '{file}');
      }
    });

    assert.deepStrictEqual(refusals.map((message) => message.replace(/ — .*:/, ' — …:')), [
      'the settings file {file} does not read — …: the ask rule\'s settings are under its trust key',
      'the settings file {file} holds no JSON object — the ask rule\'s settings are under its trust key',
      'the settings file {file}\'s trust key is not an object of the ask rule\'s settings',
      'the settings file {file}\'s trust key is not an object of the ask rule\'s settings',
      'the settings file {file}\'s trust.threshold is not a fraction above 0 and below 1: 20',
      'the settings file {file}\'s trust.threshold is not a fraction above 0 and below 1: 1',
      'the settings file {file}\'s trust.build_threshold is not null or a fraction above 0 and below 1: 0',
    ]);
  });
});

describe('the rule as the decision point gives it (decision-point.cjs `decide`)', () => {
  const { folder, logPath, project } = useTrustWorld('ask-rule-ruled-');

  it('decides over the trust log\'s counts for the project and the session\'s model as of the time it is given, and the person\'s threshold from the settings file: 13 clean answers proceed at 20% and ask at 15%, ask for a model no line holds, which takes them at half, and 12, counted as of a moment after the 12th, ask; the same inputs decide alike (16.S2, 16.S46)', () => {
    const dir = project('mint');
    const h = history();
    h.agree(12);
    const twelfth = h.now();
    h.agree(1);
    fs.mkdirSync(path.dirname(logPath()), { recursive: true });
    fs.writeFileSync(logPath(), lines(...h.events));
    const call = /** @type {any} */ ({ sort: 'several' });
    const at = (/** @type {number} */ now) => ({
      label: BEHAVIOUR, place: TOPIC, blocks_build: false, replaced_by: null, measured: null, always: null, from_before: false, lean: null, checked: false, project: { root: statePath(dir), name: 'Mint' }, model: MODEL, now, chain: UNDRAWN,
    });
    const decided = [decide(call, at(FROZEN_MS)).decision, decide(call, { ...at(FROZEN_MS), model: 'claude-sonnet-5' }).decision, decide(call, at(twelfth + 500)).decision];
    fs.writeFileSync(path.join(folder(), 'config', 'config.json'), JSON.stringify({ trust: { threshold: 0.15 } }));

    assert.deepStrictEqual([...decided, decide(call, at(FROZEN_MS)), decide(call, at(FROZEN_MS))], ['proceed', 'ask', 'ask', ...Array(2).fill({
      decision: 'ask', reason: 'It\'s behaviour, and on behaviour in Mint my calls still miss more often than you allow: 19%, over your 15%.', by: 'counts',
    })]);
  });

  /**
   * How `decide` decides a call sorted `sort` labelled `label` in Mint, its
   * log holding `h`'s events, on the question whose id is `chain`, as of the
   * frozen clock.
   * @param {History} h @param {string|null} chain @param {{sort?: 'one'|'several', label?: import('./labels.cjs').Label|null}} [call]
   */
  function drawn(h, chain, { sort = 'several', label = BEHAVIOUR } = {}) {
    fs.mkdirSync(path.dirname(logPath()), { recursive: true });
    fs.writeFileSync(logPath(), lines(...h.events));
    const at = { label, place: TOPIC, blocks_build: false, replaced_by: null, measured: null, always: null, from_before: false, lean: null, checked: false, project: { root: statePath(project('mint')), name: 'Mint' }, model: MODEL, now: FROZEN_MS, chain };
    return decide(/** @type {any} */ ({ sort }), at);
  }

  const BLIND = { decision: 'blind', reason: 'I\'m asking you this one cold, keeping my answer back until you\'ve given yours, to check my calls against yours.', by: 'counts' };

  it('16.S52, 16.S23: a call the rule lets proceed — a quiet kind\'s — is drawn blind where its question\'s id draws under the share, the same id drawing alike every time; one whose id draws over it proceeds; and a call the rule asks, or sends to check, is never drawn (16.17.3, 16.17.4, 16.6.4, 16.3.1)', () => {
    const h = history();
    h.agree(30);

    assert.deepStrictEqual([drawn(h, DRAWN), drawn(h, DRAWN), drawn(h, UNDRAWN).decision, drawn(history(), DRAWN).decision, drawn(h, DRAWN, { label: CHECKABLE }).decision], [BLIND, BLIND, 'proceed', 'ask', 'check']);
  });

  it('a replacement the rule lets proceed is never drawn blind: it has no question\'s id to draw by, its rows Claude\'s proposals beside the decision as it stands', () => {
    const h = history();
    h.agree(30);

    assert.deepStrictEqual(drawn(h, null).decision, 'proceed');
  });

  it('16.17.9: a kind holding fewer than 20 answers of the project\'s own at the session\'s model draws one in five of its calls — those of other projects and of an older model not counted, nor Claude\'s own calls and the raises the person didn\'t follow, and an answer a reversal cancels counted once, as its reversal — and from 20 on, one in ten', () => {
    const wide = history();
    wide.agree(18);
    wide.agree(10, 'behaviour', { project: ELSEWHERE });
    wide.agree(10, 'behaviour', { model: PREDECESSOR });
    wide.call('several');
    wide.call('several');
    wide.unfollowed('several');
    wide.reverse(wide.agree(1)[0]);
    const narrow = history();
    narrow.agree(20);

    assert.deepStrictEqual([drawn(wide, NARROW).decision, drawn(wide, UNDRAWN).decision, drawn(narrow, NARROW).decision, drawn(narrow, DRAWN).decision], ['blind', 'proceed', 'proceed', 'blind']);
  });

  it('16.17.9: a one-answer call proceeding draws by its own count the same way: one in five while it holds fewer than 20 of the project\'s own calls and answers — a raise the person didn\'t follow none of them — one in ten from 20 on, whatever its kind holds (16.3.7)', () => {
    const few = history();
    for (let i = 0; i < 19; i += 1) few.call('one');
    few.unfollowed('one');
    few.agree(30);
    const many = history();
    for (let i = 0; i < 20; i += 1) many.call('one');

    assert.deepStrictEqual([drawn(few, NARROW, { sort: 'one' }).decision, drawn(many, NARROW, { sort: 'one' }).decision, drawn(many, DRAWN, { sort: 'one' }).decision], ['blind', 'proceed', 'blind']);
  });

  it('the draw is the replay\'s: the first 32 bits of the id\'s SHA-1 as a fraction under the share — an id drawing 0.1004 is blind at one in five and not at one in ten', () => {
    const quiet = history();
    quiet.agree(20);
    const few = history();
    few.agree(19);

    assert.deepStrictEqual([drawn(few, idOf('Between')).decision, drawn(quiet, idOf('Between')).decision, drawn(quiet, idOf('Drawn')).decision], ['blind', 'proceed', 'blind']);
  });
});

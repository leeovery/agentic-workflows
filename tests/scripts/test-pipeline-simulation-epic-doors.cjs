'use strict';

// ---------------------------------------------------------------------------
// The pipeline simulation's doors on and off the epic's menu: every change
// of the map made through its discovery row, as discovery's
// changing-the-map.md makes it — each asked in the person's words done in a
// line, only a cancel confirmed — a cancelled topic's mail moved to the
// inbox, a postponed topic's waiting for its return; a decided topic an
// answer it relied on, replaced since, holds, waiting first and opened by
// its door to confirm or replace, then decided again, its breaks settling
// what is left all at once while it stays decided; a new point there sent
// as a message to the topic itself, which opens it again; and a feature
// cancelled inside its own session moving to the start menu. A topic left
// inside its own session is test-pipeline-simulation-epic-topics.cjs's.
//
// Layer: simulation. World: the project every scenario starts from
// (pipeline-world.cjs), a copy per scenario; each replays the engine calls
// the skill prose makes, in prose order, and the oracle
// (pipeline-oracle.cjs) audits the whole state after every mutation.
// ---------------------------------------------------------------------------

require('./hermetic-env.cjs');

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const {
  Sim, topicEntered, mappedEpic, startUnit, handoff, follow, answerGate, askedOn, briefDraft, decideTopic, discussed, send, epicKey, epicMenuAt, epicPick,
  epicSetAside, startMenu, affectedSettled, aBreak, askedToClose, paused, callsShown, logged,
} = require('./pipeline-world.cjs');
const { leaningCall } = require('./ledger-world.cjs');
const { screenOf } = require('./engine-harness.cjs');

const CLAUDE = Object.freeze({ by: 'claude', who_moved_whom: 'none' });
const PERSON = Object.freeze({ by: 'person', who_moved_whom: 'none' });

describe('pipeline simulation: the epic menu\'s doors', () => {
  let sim;
  beforeEach(() => { sim = new Sim(); });
  afterEach(() => { sim.destroy(); });

  /** What a verb or a render drew: its one DISPLAY line. @param {string} out */
  const oneLine = (out) => {
    const shown = screenOf(out, out.match(/^=== (DISPLAY: .+?) \(/m)?.[1] ?? '').filter((line) => line.trim() !== '');
    assert.strictEqual(shown.length, 1, out);
    return shown[0];
  };

  /** A message sent from one topic to another, and the sending session's report of it. @param {string} wu @param {string} to @param {string} from @param {string} slug */
  function sent(wu, to, from, slug) {
    const res = send(sim, wu, to, from, slug);
    return { res, report: sim.render(['send-report', `${wu}.${to}`, '--sent', res.message_path ?? res.inbox_path], { expect: 'content' }) };
  }

  it('18.S15, 18.S45, 8.S11, 8.S20, 18.S18, 10.S13: every change of the map goes through the discovery row — none has a row of its own; each asked in words is done in a line, only a cancel confirming; a cancel moves the waiting mail to the inbox, and a postponed topic\'s waits for its return', () => {
    const wu = 'doors';
    mappedEpic(sim, wu, ['alpha', 'beta', 'gamma']);
    discussed(sim, wu, 'beta');
    sim.handOver();
    for (const slug of ['first-word', 'second-word']) send(sim, wu, 'gamma', 'alpha', slug);

    const rows = screenOf(epicMenuAt(sim, wu), 'MENU: epic menu').slice(3).join('\n').split(/\n(?=\S)/).map((row) => row.replace(/\s+/g, ' '));
    assert.deepStrictEqual(rows.filter((row) => /new topic|cancel|postpone|pull forward|reactivate|reopen/i.test(row)),
      ['d/discovery → Change the map — a new topic, cancel, postpone, pull forward, reactivate, or reopen a decided topic'],
      'the discovery row alone, saying what it is for');
    assert.strictEqual(epicPick(sim, wu, 'd').line, `→ Discovery · ${wu}`);
    sim.handOver();
    sim.run(['enter', 'discovery', wu]);

    sim.run(['topic', 'add', wu, 'delta', '--summary', 'Delta', '--brief', briefDraft(sim, wu, 'delta')]);
    assert.strictEqual(oneLine(sim.sections), 'Added "Delta" to the map.');

    sim.run(['topic', 'postpone', wu, 'alpha', '--horizon', 'next']);
    assert.match(oneLine(sim.sections), /^Postponed "Alpha" → next\.$/);
    const held = sent(wu, 'alpha', 'gamma', 'while-away');
    assert.ok(held.res.message_path.includes(`/${wu}/topics/alpha/mail/`), '10.S13: a postponed topic\'s message waits in its mailbox');
    assert.ok(screenOf(held.report, 'DISPLAY: send report').includes('  ↳ Postponed — waiting in its mailbox for its return'), held.report);
    const back = sim.run(['roadmap', 'pull-forward', 'alpha', '--into', wu]);
    assert.deepStrictEqual(back.restored, [], 'never started, it returns to the map alone');
    assert.match(oneLine(sim.sections), /^Pulled "Alpha" forward\.$/);

    assert.match(sim.render(['cancel-gate', `${wu}.discovery.gamma`], { expect: 'content' }), /^=== MENU: cancel gate /m);
    const { next } = answerGate(sim, 'cancel gate', '--pick', 'y');
    assert.deepStrictEqual(next, { kind: 'engine', argv: ['topic', 'cancel', wu, 'discovery', 'gamma'] });
    const cancelled = sim.run(next.argv);
    assert.deepStrictEqual([cancelled.inbox.length, JSON.parse(sim.read(['topic', 'mailbox', wu, 'gamma'])).count], [2, 0], '18.S18: both waiting messages land in the inbox');
    assert.match(oneLine(sim.sections), /^Cancelled "Gamma"\. Its 2 waiting messages went to the inbox as ideas\.$/);
    assert.strictEqual(oneLine(sent(wu, 'gamma', 'beta', 'too-late').report), 'Gamma is cancelled, so the message went to the inbox as an idea',
      '10.S13: a cancelled topic\'s message goes to the inbox, the sending session saying so in a line');
    sim.run(['topic', 'reactivate', wu, 'discovery', 'gamma']);
    assert.match(oneLine(sim.sections), /^Reactivated "Gamma"\./);

    const reopened = sent(wu, 'beta', 'gamma', 'think-again');
    assert.strictEqual(reopened.res.reopened, true, 'a decided topic is reopened by a message');
    sim.run(['discovery-session', 'close', wu, '-m', `discovery(${wu}): change the map`]);

    assert.deepStrictEqual(epicSetAside(sim, wu), [], 'nothing set aside: gamma came back, alpha was pulled forward');
    topicEntered(sim, wu, 'alpha');
  });

  it('18.S52, 10.2.6: a decided topic an answer it relied on, replaced since, holds waits first on the epic\'s menu; its door opens it, still decided, and once each such entry still holds it is decided again with no key', async () => {
    const wu = 'relies';
    mappedEpic(sim, wu, ['alpha', 'beta']);
    topicEntered(sim, wu, 'beta');
    const homes = askedOn(sim, wu, 'beta', 'Does a space remember its notes?');
    const homed = sim.run(['ledger', 'decide', `${wu}.discussion.beta`, '--answers', homes], null, JSON.stringify({ ...CLAUDE, text: 'It does.', why: 'Spaces remember.' })).id;
    topicEntered(sim, wu, 'alpha');
    const opens = askedOn(sim, wu, 'alpha', 'Where does a note open?');
    const relying = sim.run(['ledger', 'decide', `${wu}.discussion.alpha`, '--answers', opens, '--relies-on', homed], null, JSON.stringify({ ...CLAUDE, text: 'In its space.', why: 'Spaces remember.' })).id;
    decideTopic(sim, wu, 'alpha');
    topicEntered(sim, wu, 'beta');
    const replaced = sim.run(['ledger', 'replace', `${wu}.discussion.beta`, '--replaces', homed, '--reason', 'changed-mind'], null,
      JSON.stringify({ by: 'person', drops: ['the old answer'], text: 'It does not.', why: 'The person wants it so.' })).id;

    sim.handOver();
    const row = epicKey(sim, wu, 'alpha');
    assert.deepStrictEqual([row.key, row.recommended, row.head], ['1', true, '"Alpha": a decision it relies on changed']);
    follow(sim, answerGate(sim, 'epic menu', '--pick', row.key).next);
    const { data, waiting: { affected } } = topicEntered(sim, wu, 'alpha');
    assert.match(data, /^stays decided: /m);
    assert.strictEqual(sim.manifest(wu).phases.discussion.items.alpha.status, 'completed', 'the topic stays decided');

    // The opening settles each without asking whether to: Claude's still
    // holds; the log brought up to date, the session hands back to the menu.
    assert.strictEqual((await affectedSettled(sim, wu, 'alpha', affected, 'all', { [relying]: 'holds' })).result, 'taken');
    logged(sim, wu, 'alpha', `${relying} still holds after ${replaced}.`);
    handoff(sim, `/workflows-continue-epic ${wu}`);
    assert.match(epicMenuAt(sim, wu), /^DECIDED\n {2}└─ Alpha$/m);
    sim.refuses(['handoff', 'topic', wu, 'alpha'], /^the topic "alpha" is decided — it reopens through a message sent to it, or through the epic menu's discovery row$/);
  });

  it('a decided topic stays decided through a turn-away: the opening\'s settling raises Claude\'s call that must change as its replacement, put to the person and answered, then puts the person\'s decision to them, and they turn from it; the talk takes their words, a later break holds theirs on their word, and with nothing waiting or open the session names the call replaced and hands back to the epic\'s menu, never to a close', async () => {
    const wu = 'stays';
    mappedEpic(sim, wu, ['alpha', 'beta']);
    topicEntered(sim, wu, 'beta');
    const homes = askedOn(sim, wu, 'beta', 'Does a space remember its notes?');
    const homed = sim.run(['ledger', 'decide', `${wu}.discussion.beta`, '--answers', homes], null, JSON.stringify({ ...CLAUDE, text: 'It does.', why: 'Spaces remember.' })).id;
    const alphaAt = `${wu}.discussion.alpha`;
    const { ids: [opens, sorts] } = topicEntered(sim, wu, 'alpha', [{ ...CLAUDE, text: 'Where does a note open?' }, { ...PERSON, text: 'How are a space\'s notes sorted?' }]);
    const relying = sim.run(['ledger', 'decide', alphaAt, '--answers', opens, '--relies-on', homed], null, JSON.stringify({ ...CLAUDE, text: 'In its space.', why: 'Spaces remember.' })).id;
    const theirs = sim.run(['ledger', 'decide', alphaAt, '--answers', sorts, '--relies-on', homed], null, JSON.stringify({ ...PERSON, text: 'By when they were last opened.', why: 'The space remembers it.' })).id;
    decideTopic(sim, wu, 'alpha');
    topicEntered(sim, wu, 'beta');
    sim.run(['ledger', 'replace', `${wu}.discussion.beta`, '--replaces', homed, '--reason', 'changed-mind'], null,
      JSON.stringify({ by: 'person', drops: ['the old answer'], text: 'It does not.', why: 'The person wants it so.' }));

    sim.handOver();
    follow(sim, answerGate(sim, 'epic menu', '--pick', epicKey(sim, wu, 'alpha').key).next);
    const { data, waiting: { affected } } = topicEntered(sim, wu, 'alpha');
    assert.match(data, /^stays decided: /m);

    // The opening settles each without asking whether to: Claude's, which
    // must change, raised as its replacement, put to the person and
    // answered; then the person's put to them, and they turn from it.
    const call = { ...leaningCall('Where it was last open.', 'In the space it was made in.'), question: 'Where does a note open?' };
    const opening = await affectedSettled(sim, wu, 'alpha', affected, 'all', { [relying]: { call }, [theirs]: 'turns' });
    assert.deepStrictEqual([opening.result, opening.raised[relying].answered !== null], ['open', true], 'Claude\'s replacement answered, the person turned from their own decision put to them');

    // The loop takes their words; at a lull, the pause and a break: the
    // topic still decided, the break settles what is left all at once, and
    // their decision, put to them again, they say stands.
    paused(sim, wu, 'alpha', { shape: true });
    const { result } = await affectedSettled(sim, wu, 'alpha', aBreak(sim, wu, 'alpha').affected, 'all', { [theirs]: 'stands' });
    assert.strictEqual(result, 'taken');

    // At the next lull nothing waits and nothing is open: the session names
    // the call replaced, brings the log up to date, and hands back to the
    // epic's menu.
    paused(sim, wu, 'alpha', { shape: true });
    assert.deepStrictEqual(aBreak(sim, wu, 'alpha').affected, [], 'nothing waits');
    logged(sim, wu, 'alpha', `${relying} replaced; ${theirs} stands.`);
    callsShown(sim, wu, 'alpha', [{ id: relying }]);
    handoff(sim, `/workflows-continue-epic ${wu}`);
    assert.match(epicMenuAt(sim, wu), /^DECIDED\n {2}└─ Alpha$/m);
    assert.strictEqual(sim.manifest(wu).phases.discussion.items.alpha.status, 'completed', 'the topic stays decided');
  });

  it('a new point on a decided topic entered for what changed under it: the ask refused, the topic still decided; on the person\'s word the point goes as a message to the topic itself, which opens it again; the message taken in at a break, its question asked and settled, and the topic closes again', async () => {
    const wu = 'reopens';
    mappedEpic(sim, wu, ['alpha', 'beta']);
    topicEntered(sim, wu, 'beta');
    const homes = askedOn(sim, wu, 'beta', 'Does a space remember its notes?');
    const homed = sim.run(['ledger', 'decide', `${wu}.discussion.beta`, '--answers', homes], null, JSON.stringify({ ...CLAUDE, text: 'It does.', why: 'Spaces remember.' })).id;
    const alphaAt = `${wu}.discussion.alpha`;
    const { ids: [opens] } = topicEntered(sim, wu, 'alpha', [{ ...CLAUDE, text: 'Where does a note open?' }]);
    const relying = sim.run(['ledger', 'decide', alphaAt, '--answers', opens, '--relies-on', homed], null, JSON.stringify({ ...CLAUDE, text: 'In its space.', why: 'Spaces remember.' })).id;
    decideTopic(sim, wu, 'alpha');
    topicEntered(sim, wu, 'beta');
    sim.run(['ledger', 'replace', `${wu}.discussion.beta`, '--replaces', homed, '--reason', 'changed-mind'], null,
      JSON.stringify({ by: 'person', drops: ['the old answer'], text: 'It does not.', why: 'The person wants it so.' }));

    sim.handOver();
    follow(sim, answerGate(sim, 'epic menu', '--pick', epicKey(sim, wu, 'alpha').key).next);
    const { waiting: { affected } } = topicEntered(sim, wu, 'alpha');
    await affectedSettled(sim, wu, 'alpha', affected, 'all', { [relying]: 'holds' });

    // A new point comes up: its ask is refused, the topic still decided.
    // Said in a line, and sent on the person's word as a message to the
    // topic itself, which opens it again.
    const point = { ...CLAUDE, text: 'Does a note open in a space that was deleted?' };
    sim.refuses(['ledger', 'ask', alphaAt], /is decided — a question reaches it as a message sent to it, which reopens it/, null, JSON.stringify(point));
    const content = sim.write(`.agentic-workflows/.cache/${wu}/discussion/alpha/message-deleted-space.md`, 'A deleted space\n\nWhere does a note open once its space is gone?\n');
    const self = sim.run(['topic', 'send', wu, 'alpha', '--from', 'alpha', '--content', content, '--slug', 'deleted-space']);
    assert.strictEqual(self.reopened, true, 'the message opens the topic again');
    sim.render(['send-report', `${wu}.alpha`, '--sent', self.message_path], { expect: 'content' });

    // A break takes the message in: its question asked now the topic is
    // open, the message answered by it, then settled; asked to close, what
    // waits is read, and the topic closes again.
    const { mail: [message] } = aBreak(sim, wu, 'alpha');
    const asked = askedOn(sim, wu, 'alpha', point.text);
    sim.run(['topic', 'answered', wu, 'alpha', message.split('/').pop().replace(/\.md$/, ''), '--entry', asked]);
    sim.run(['ledger', 'decide', alphaAt, '--answers', asked], null, JSON.stringify({ ...PERSON, text: 'In the default space.', why: 'The person said so.' }));
    askedToClose(sim, wu, 'alpha');
    decideTopic(sim, wu, 'alpha');
  });

  it('18.S56: a feature cancelled inside its own session is confirmed, cancelled as manage cancels it, and the session carries on with no menu drawn unasked', () => {
    const wu = 'called-off';
    startUnit(sim, 'feature', wu, 'A feature called off');
    topicEntered(sim, wu, wu);
    sim.render(['cancel-gate', wu], { expect: 'content' });
    const { next } = answerGate(sim, 'cancel gate', '--pick', 'y');
    assert.deepStrictEqual(next, { kind: 'engine', argv: ['workunit', 'cancel', wu] });
    const cancelled = sim.run(next.argv);

    assert.deepStrictEqual(cancelled.next, { kind: 'continue' });
    assert.ok(!startMenu(sim).some((row) => row.next?.kind === 'engine' && row.next.argv.join(' ') === `handoff unit ${wu}`), 'the unit is no longer in progress');
  });
});

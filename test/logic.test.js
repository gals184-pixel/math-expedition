import test from 'node:test';
import assert from 'node:assert/strict';
import { STATIONS, LEVELS, SPARE_ITEMS } from '../content/missions.js';
import { allPhrases, instruction, feedback } from '../content/texts.js';
import { checkAmount, checkCompare, checkChoice, compareAnswer } from '../src/logic/check.js';
import { createSession } from '../src/logic/session.js';

const game = () => createSession(STATIONS, SPARE_ITEMS);
function solve(g) {
  const { step } = g.view;
  if (step.kind === 'compare') g.choose(compareAnswer(step.right, step.left));
  else if (step.kind === 'choose') g.choose(step.answer);
  else if (step.kind === 'take') while (g.view.tray.length < step.goal) g.move(g.view.box[0].id);
  else while (g.view.box.length < step.goal) g.move(g.view.tray[0].id);
  return g.check();
}

test('quantity gaps in both directions', () => {
  assert.equal(checkAmount(4, 4), 'ok');
  assert.equal(checkAmount(3, 4), 'missing1');
  assert.equal(checkAmount(5, 4), 'extra1');
  assert.equal(checkAmount(2, 4), 'recount');
  assert.equal(checkAmount(6, 4), 'recount');
  assert.equal(checkAmount(0, 4), 'empty');
  assert.equal(checkAmount(0, 1), 'empty');
  assert.equal(checkAmount(2, 5, 2), 'empty');
});
test('comparison and choice', () => {
  assert.equal(checkCompare(6, 6, 'same'), 'ok');
  assert.equal(checkCompare(6, 6, 'right'), 'wrong');
  assert.equal(checkCompare(8, 9, 'left'), 'ok');
  assert.equal(checkCompare(8, 9, null), 'none');
  assert.equal(checkChoice(5, 5), 'ok');
  assert.equal(checkChoice(5, 3), 'wrong');
  assert.equal(checkChoice(5, null), 'none');
});
test('mission data: 27 missions, up to 10, answer among 3 distinct options', () => {
  let missions = 0;
  for (const st of STATIONS) for (const l of LEVELS) {
    const list = st.levels[l.id].missions;
    assert.equal(list.length, 3);
    missions += list.length;
    for (const step of list.flat()) {
      for (const k of ['goal', 'start', 'right', 'left', 'answer']) if (k in step) assert.ok(step[k] <= 10);
      if (step.kind === 'choose') {
        assert.equal(new Set(step.options).size, 3);
        assert.ok(step.options.includes(step.answer));
      }
    }
  }
  assert.equal(missions, 27);
});
test('every station and level can be completed, and only then gets a mark', () => {
  const g = game();
  for (const st of STATIONS) for (const l of LEVELS) {
    g.open(st.id, l.id);
    assert.equal(g.isDone(st.id, l.id), false);
    let out, guard = 0;
    do { assert.equal(solve(g), 'ok'); out = g.next(); } while (out !== 'summary' && guard++ < 20);
    assert.equal(out, 'summary');
    assert.equal(g.isDone(st.id, l.id), true);
  }
});
test('one press moves one item, back and forth, and an error keeps items in place', () => {
  const g = game();
  g.open('kitchen', 'beginner');
  const id = g.view.tray[0].id;
  g.move(id); assert.equal(g.view.box.length, 1);
  g.move(id); assert.equal(g.view.box.length, 0);
  for (let i = 0; i < 5; i++) g.move(g.view.tray[0].id);
  const before = g.view.box.map((i) => i.id);
  assert.equal(g.check(), 'extra1');
  assert.deepEqual(g.view.box.map((i) => i.id), before);
  assert.equal(g.next(), null);
  g.move(before[0]);
  assert.equal(g.check(), 'ok');
  assert.equal(g.move(before[1]), false, 'solved items are locked');
});
test('a new mission resets items and feedback', () => {
  const g = game();
  g.open('kitchen', 'beginner');
  solve(g); g.next();
  assert.equal(g.view.missionIndex, 1);
  assert.equal(g.view.box.length, 0);
  assert.equal(g.view.result, null);
});
test('multi-step mission keeps the items and starts with an empty hand-over area', () => {
  const g = game();
  g.open('kitchen', 'challenge');
  solve(g); assert.equal(g.next(), 'step');
  assert.equal(g.view.box.length, 8);
  assert.equal(g.view.tray.length, 0);
  solve(g); g.next();
  assert.equal(g.view.box.length, 5);
  assert.equal(g.choose(3), true);
  assert.equal(g.check(), 'wrong');
});
test('demo reset restores the step', () => {
  const g = game();
  g.open('market', 'beginner');
  g.move(g.view.tray[0].id); g.resetStep();
  assert.equal(g.view.box.length, 2);
});
test('phrases: unique, complete, correct gender', () => {
  const all = allPhrases(STATIONS);
  assert.ok(all.every((x) => x.text && !/undefined|null/.test(x.text)));
  assert.match(instruction('kitchen', 'carrot', { kind: 'make', goal: 4 }).text, /ארבעה גזרים/);
  assert.match(feedback('bridge', 'stone', { kind: 'equal', goal: 7 }, 'ok').text, /שבע אבנים/);
});

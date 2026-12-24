import { STATIONS, SPARE_ITEMS } from '../content/missions.js';
import { PHRASES, stationIntro, instruction, feedback, hint, demo, demoKey, countPhrase, summary } from '../content/texts.js';
import { createSession } from './logic/session.js';
import { say, stop } from './audio.js';
import { startScreen, mapScreen, levelScreen, summaryScreen } from './ui/screens.js';
import { taskScreen } from './ui/task.js';
import { hideHand, showPresses, showDrag } from './ui/hand.js';
import { enableDrag, cancelDrag, justDragged } from './ui/drag.js';

const root = document.getElementById('app');
const session = createSession(STATIONS, SPARE_ITEMS);
let screen = 'start';
let station = null;
let levelId = null;
let ui = {};          // what the mission screen shows besides the session state
let turn = 0;         // grows with every action, which cancels running demos and hints

const newTurn = () => { const mine = ++turn; hideHand(); cancelDrag(); return () => mine === turn; };

function render() {
  const key = document.activeElement?.dataset?.key;
  root.innerHTML = {
    start: startScreen,
    map: () => mapScreen(STATIONS, session.isDone),
    levels: () => levelScreen(station, session.isDone),
    task: () => taskScreen(session.view, ui),
    summary: () => summaryScreen(station, currentPhrase().text),
  }[screen]();
  if (key) root.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true });
}

function currentPhrase() {
  switch (screen) {
    case 'levels': return stationIntro(station);
    case 'task': return ui.instruction;
    case 'summary': return summary(station.id, levelId, station.levels[levelId].missions.length);
    default: return PHRASES.map;
  }
}

function go(next) {
  newTurn();
  screen = next;
  if (next === 'map') { session.close(); station = null; }
  render();
  say(currentPhrase());
}

async function beginStep() {
  const alive = newTurn();
  screen = 'task';
  const v = session.view;
  const { step } = v;
  ui = {
    instruction: instruction(station.id, station.item, step),
    capacity: v.box.length + v.tray.length,
    message: null, pairs: null, markItems: false, demo: false,
  };
  const key = demoKey(station.id, step);
  if (!session.demoSeen(key)) {
    session.markDemo(key);
    const phrase = demo(station.id, station.item, step);
    ui.demo = true;
    ui.message = { tone: 'tip', text: phrase.text };
    render();
    await Promise.all([say(phrase), playDemo(step, alive)]);
    if (!alive()) return;
    session.resetStep();
    ui.demo = false;
    ui.message = null;
  }
  render();
  say(ui.instruction);
}

function playDemo(step, alive) {
  const press = (selectors, act) => showPresses(selectors, alive, (el) => { act(el); render(); });
  if (step.kind === 'compare') {
    return press(['[data-key="chooseright"]', '[data-key="choosesame"]', '[data-key="chooseleft"]'], (el) => session.choose(el.dataset.value));
  }
  if (step.kind === 'choose') {
    return press(step.options.map((n) => `[data-key="choose${n}"]`), (el) => session.choose(Number(el.dataset.value)));
  }
  const [from, to] = step.kind === 'take' ? ['box', 'tray'] : ['tray', 'box'];
  if (station.drag) return showDrag(from, to, alive, (el) => { session.move(Number(el.dataset.item)); render(); });
  return press([`[data-area="${from}"] .item`], (el) => session.move(Number(el.dataset.item)));
}

// Reminds how items are dragged, without changing anything.
function showMove(step, alive) {
  if (['make', 'fill', 'equal'].includes(step.kind)) showDrag('tray', 'box', alive);
  if (step.kind === 'take') showDrag('box', 'tray', alive);
}

function showHint() {
  const alive = newTurn();
  const { step } = session.view;
  const phrase = hint(station.id, station.item, step);
  ui.message = { tone: 'tip', text: phrase.text };
  ui.pairs = ['compare', 'equal'].includes(step.kind) ? { limit: 2 } : null;
  ui.markItems = step.kind === 'choose';
  render();
  say(phrase);
  if (step.kind !== 'equal') showMove(step, alive); // the pairs panel is the hint there
}

function check() {
  newTurn();
  const { step } = session.view;
  const result = session.check();
  const phrase = feedback(station.id, station.item, step, result);
  ui.message = { tone: result === 'ok' ? 'good' : 'fix', text: phrase.text };
  ui.pairs = step.kind === 'compare' && result === 'wrong' ? {} : null;
  ui.markItems = step.kind === 'choose' && result === 'wrong';
  render();
  if (result === 'ok') root.querySelector('[data-act="next"]')?.focus({ preventScroll: true });
  say(phrase);
}

const clearNotes = () => { newTurn(); ui.message = null; ui.pairs = null; };

const actions = {
  start: () => go('map'),
  map: () => go('map'),
  station: (id) => { station = STATIONS.find((s) => s.id === id); go('levels'); },
  level: (id) => { levelId = id; session.open(station.id, id); beginStep(); },
  again: () => { session.open(station.id, levelId); beginStep(); },
  replay: () => say(currentPhrase()),
  move: (id, event) => {
    // Where items are dragged, a tap only shows how to drag. Enter on a keyboard still moves (detail 0).
    if (station.drag && event?.detail) {
      if (!justDragged()) showMove(session.view.step, newTurn());
      return;
    }
    if (!session.move(Number(id))) return;
    clearNotes();
    render();
    const { countAloud, box } = session.view;
    if (countAloud && box.length) say(countPhrase(box.length)); else stop();
  },
  choose: (value) => {
    if (!session.choose(/^\d+$/.test(value) ? Number(value) : value)) return;
    clearNotes();
    render();
  },
  check,
  hint: showHint,
  'close-pairs': () => { ui.pairs = null; render(); },
  'skip-demo': () => { session.resetStep(); beginStep(); },
  next: () => {
    const to = session.next();
    if (to === 'summary') go('summary');
    else if (to) beginStep();
  },
};

root.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const { act, value } = el.dataset;
  if (screen === 'task' && ui.demo && !['skip-demo', 'map'].includes(act)) return;
  actions[act]?.(value, e);
});
enableDrag(root, () => { turn++; hideHand(); }, (id) => actions.move(id));
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
render();

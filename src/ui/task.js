import { ART, ICONS } from '../../content/assets.js';
import { UI, AREAS, NOUNS } from '../../content/texts.js';
import { button, roundButton } from './screens.js';

// Where stones sit when comparing, in percent of the side.
const WIDE = [[14, 17], [50, 12], [86, 20], [19, 50], [52, 48], [83, 54], [14, 83], [49, 87], [87, 85]];
const WIDE_PICK = { 1: [4], 2: [3, 5], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8], 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
function positions(n, layout) {
  if (layout === 'wide') return WIDE_PICK[n].map((i) => WIDE[i]);
  const rows = Math.ceil(n / 3);
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / 3);
    const inRow = row === rows - 1 ? n - row * 3 : 3;
    return [50 + ((i % 3) - (inRow - 1) / 2) * 19, 50 + (row - (rows - 1) / 2) * 22];
  });
}

function side(v, name) {
  const { step } = v;
  const chosen = v.choice === name;
  return `<button class="side ${chosen ? 'chosen' : ''}" data-act="choose" data-value="${name}" data-key="choose${name}" aria-pressed="${chosen}" aria-label="${UI[name]}">
    <span class="tick">${chosen ? ICONS.check : ''}</span>
    <span class="field">${positions(step[name], step[`${name}Layout`]).map(([x, y]) =>
      `<i class="stone" style="left:${x}%;top:${y}%">${ART.stone}</i>`).join('')}</span></button>`;
}

const compareStage = (v) => `<div class="stage compare">
  ${side(v, 'right')}
  <button class="same ${v.choice === 'same' ? 'chosen' : ''}" data-act="choose" data-value="same" data-key="choosesame" aria-pressed="${v.choice === 'same'}">
    <span class="tick">${v.choice === 'same' ? ICONS.check : ''}</span>${ICONS.equal}<span>${UI.same}</span></button>
  ${side(v, 'left')}</div>`;

// Stones of both sides lined up in pairs. limit: how many pairs to show (a hint shows only the start).
function pairsPanel(right, left, limit) {
  const total = Math.max(right, left);
  const rows = Math.min(total, limit ?? total);
  const cell = (has) => (has ? ART.stone : '');
  return `<div class="pairs" data-act="close-pairs"><div class="pairs-list">${Array.from({ length: rows }, (_, i) => {
    const both = i < right && i < left;
    return `<div class="pair ${both ? '' : 'alone'}" style="animation-delay:${i * 0.35}s"><i class="${i < right ? 'has' : ''}">${cell(i < right)}</i><u></u><i class="${i < left ? 'has' : ''}">${cell(i < left)}</i></div>`;
  }).join('')}${rows < total ? '<div class="more" aria-hidden="true">• • •</div>' : ''}</div>
  ${button('close-pairs', 'arrow', UI.backToStones)}</div>`;
}

function area(v, name, title, picture, items, opts = {}) {
  const cols = opts.cols ?? 5;
  const rows = Math.ceil(opts.capacity / cols);
  const noun = NOUNS[v.station.item].one;
  const locked = opts.locked || v.result === 'ok';
  return `<section class="area ${opts.look}" data-area="${name}">
    <h2><span class="area-pic">${ART[picture] ?? ''}</span><span>${title}</span>
      ${opts.goal != null ? `<span class="goal">${opts.goal}<i>${ART[v.station.item]}</i></span>` : ''}</h2>
    <div class="slots"><div class="grid" style="--cols:${cols};--rows:${rows}">${items.map((it) => {
      const place = `grid-area:${Math.floor(it.slot / cols) + 1}/${(it.slot % cols) + 1}`;
      const mark = opts.marked?.has(it.id) ? 'marked' : '';
      return locked
        ? `<span class="item ${mark}" style="${place}" data-item="${it.id}">${ART[v.station.item]}</span>`
        : `<button class="item ${v.station.drag ? 'draggable' : ''} ${mark}" style="${place}" data-act="move" data-value="${it.id}" data-key="move${it.id}" data-item="${it.id}" aria-label="${noun}">${ART[v.station.item]}</button>`;
    }).join('')}</div></div>
    ${opts.counter != null ? `<div class="counter" aria-hidden="true">${opts.counter}</div>` : ''}
  </section>`;
}

function itemsStage(v, ui) {
  const { step, station } = v;
  const names = AREAS[station.id];
  const boxArt = { kitchen: 'plate', market: 'basket', bridge: 'bridge' }[station.id];
  const boxLook = { kitchen: 'plate', market: 'basket', bridge: 'bank' }[station.id];
  const capacity = Math.max(5, ui.capacity);

  if (step.kind === 'choose') {
    let marked = null;
    if (ui.markItems) {
      const list = step.ask === 'added'
        ? [...v.box].sort((a, b) => a.added - b.added || a.slot - b.slot).slice(-step.answer) : v.box;
      marked = new Set(list.map((i) => i.id));
    }
    return `<div class="stage">
      ${area(v, 'box', names.box, boxArt, v.box, { look: boxLook, capacity, locked: true, marked })}
      <div class="numbers">${step.options.map((n) => `<button class="number ${v.choice === n ? 'chosen' : ''}" data-act="choose" data-value="${n}" data-key="choose${n}" aria-pressed="${v.choice === n}"><span class="tick">${v.choice === n ? ICONS.check : ''}</span>${n}</button>`).join('')}</div></div>`;
  }

  if (step.kind === 'equal') {
    const cols = 4;
    const other = Array.from({ length: step.goal }, (_, slot) => ({ id: `o${slot}`, slot }));
    return `<div class="stage three">
      ${area(v, 'tray', names.tray, 'stone', v.tray, { look: 'ground', capacity, cols })}
      ${area(v, 'box', names.box, boxArt, v.box, { look: 'bank active', capacity, cols })}
      ${area(v, 'other', names.other, boxArt, other, { look: 'bank', capacity, cols, locked: true })}</div>`;
  }

  const taking = step.kind === 'take';
  const receiver = taking && names.receiver;
  const trayArt = station.id === 'kitchen' ? 'basket' : receiver ? 'hedgehog' : 'apple';
  const box = area(v, 'box', names.box, boxArt, v.box, {
    look: boxLook, capacity, goal: taking ? null : step.goal, counter: v.countAloud ? v.box.length : null,
  });
  const tray = area(v, 'tray', receiver || names.tray, trayArt, v.tray, {
    look: station.id === 'kitchen' ? 'basket' : 'ground', capacity, goal: taking ? step.goal : null,
  });
  // Items always travel from the right (start of reading) to the left.
  return `<div class="stage">${taking ? box + tray : tray + box}</div>`;
}

export function taskScreen(v, ui) {
  const solved = v.result === 'ok';
  const lastMission = v.missionIndex === v.missionCount - 1;
  const nextLabel = !v.isLastStep ? UI.nextStep : lastMission ? UI.toSummary : UI.next;
  const compare = v.step.kind === 'compare';
  const right = compare ? v.step.right : v.step.goal;
  const left = compare ? v.step.left : v.box.length;
  return `<main class="screen task ${ui.demo ? 'demo' : ''}">
    <header class="task-head">
      ${button('map', 'map', UI.mapShort, 'quiet')}
      <div class="ask"><h1>${v.station.name}
        <span class="dots" role="img" aria-label="${UI.mission} ${v.missionIndex + 1} ${UI.of} ${v.missionCount}">${Array.from({ length: v.missionCount }, (_, i) =>
          `<i class="${i < v.missionIndex ? 'past' : i === v.missionIndex ? 'now' : ''}"></i>`).join('')}</span></h1>
        <p>${ui.instruction.text}</p></div>
      ${roundButton('replay', 'speaker', UI.replay)}
    </header>
    <div class="stage-wrap">${compare ? compareStage(v) : itemsStage(v, ui)}
      ${ui.pairs ? pairsPanel(right, left, ui.pairs.limit) : ''}</div>
    <div class="feedback ${ui.message ? ui.message.tone : ''}" role="status">${ui.message
      ? `<span class="tone">${ICONS[{ good: 'check', fix: 'fix', tip: 'bulb' }[ui.message.tone]]}</span><p>${ui.message.text}</p>` : ''}</div>
    <footer>${ui.demo
      ? button('skip-demo', 'arrow', UI.skipDemo)
      : solved
        ? button('next', 'arrow', nextLabel, 'primary')
        : button('check', 'check', UI.check, 'primary') + button('hint', 'bulb', UI.hint)}</footer>
  </main>`;
}

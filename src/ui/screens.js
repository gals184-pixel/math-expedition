import { ART, ICONS } from '../../content/assets.js';
import { LEVELS } from '../../content/missions.js';
import { UI, PHRASES } from '../../content/texts.js';

export const button = (act, icon, label, cls = '', value = '') =>
  `<button class="btn ${cls}" data-act="${act}" data-key="${act}${value}" ${value !== '' ? `data-value="${value}"` : ''}>${ICONS[icon]}<span>${label}</span></button>`;
export const roundButton = (act, icon, label) =>
  `<button class="round" data-act="${act}" data-key="${act}" aria-label="${label}">${ICONS[icon]}</button>`;

export const startScreen = () => `
  <main class="screen start"><div class="backdrop">${ART.forest}</div>
    <div class="start-card">
      <div class="friends">${ART.hedgehog}${ART.rabbit}</div>
      <h1>${UI.title}</h1><p>${UI.tagline}</p>
      ${button('start', 'arrow', UI.start, 'primary huge')}
    </div></main>`;

const marks = (station, isDone) => `<span class="marks">${LEVELS.map((l) => {
  const done = isDone(station.id, l.id);
  return `<i class="${done ? 'done' : ''}" ${done ? `role="img" aria-label="${l.name}: ${UI.done}"` : ''}>${done ? ICONS.check : ''}</i>`;
}).join('')}</span>`;

export const mapScreen = (stations, isDone) => `
  <main class="screen map"><div class="backdrop">${ART.forest}</div>
    <header class="bar"><h1>${PHRASES.map.text}</h1>${roundButton('replay', 'speaker', UI.replay)}</header>
    <div class="stations">${stations.map((s) => `
      <button class="station" data-act="station" data-value="${s.id}" data-key="station${s.id}">
        <span class="pic">${ART[s.art]}</span><b>${s.name}</b>${marks(s, isDone)}
      </button>`).join('')}</div></main>`;

export const levelScreen = (station, isDone) => `
  <main class="screen levels">
    <header class="bar">${button('map', 'map', UI.mapShort, 'quiet')}<h1>${station.name}</h1>${roundButton('replay', 'speaker', UI.replay)}</header>
    <div class="cards">${LEVELS.map((l, i) => {
      const done = isDone(station.id, l.id);
      return `<button class="level" data-act="level" data-value="${l.id}" data-key="level${l.id}">
        <span class="pile">${ART[station.item].repeat(i + 1)}</span><b>${l.name}</b>
        <span class="level-done">${done ? `${ICONS.check}<em>${UI.done}</em>` : ''}</span></button>`;
    }).join('')}</div></main>`;

export const summaryScreen = (station, text) => `
  <main class="screen summary"><div class="summary-card">
      <div class="big-check">${ICONS.check}</div>
      <div class="pic">${ART[station.art]}</div>
      <h1>${text.replace('! ', '!<br>')}</h1>
      <div class="row">${button('map', 'map', UI.map, 'primary')}${button('again', 'again', UI.again)}${roundButton('replay', 'speaker', UI.replay)}</div>
    </div></main>`;

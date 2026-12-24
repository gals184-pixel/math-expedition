import { checkAmount, checkCompare, checkChoice } from './check.js';

// Progress and item state. Lives in memory only, so a reload starts fresh.
export function createSession(stations, spare) {
  const done = new Set();
  const demosSeen = new Set();
  let s = null; // the open station visit
  let nextId = 0;

  const level = () => s.station.levels[s.levelId];
  const mission = () => level().missions[s.missionIndex];
  const step = () => mission()[s.stepIndex];
  const inArea = (area) => s.items.filter((i) => i.area === area).sort((a, b) => a.slot - b.slot);

  function freeSlot(area) {
    const used = new Set(inArea(area).map((i) => i.slot));
    let slot = 0;
    while (used.has(slot)) slot++;
    return slot;
  }
  const add = (area, n) => {
    for (let k = 0; k < n; k++) s.items.push({ id: nextId++, area, slot: freeSlot(area), added: area === 'tray' });
  };

  function startStep() {
    const st = step();
    s.choice = null;
    s.result = null;
    if (['make', 'fill', 'equal'].includes(st.kind)) {
      s.items = [];
      add('box', st.start);
      add('tray', st.goal - st.start + spare);
    } else if (st.kind === 'take') {
      // Leftovers leave the tray, so that only the items handed over are counted there.
      s.items = inArea('box').map((i, slot) => ({ ...i, slot }));
    } else if (st.kind === 'compare') {
      s.items = [];
    }
    s.snapshot = s.items.map((i) => ({ ...i }));
  }
  const startMission = (index) => { s.missionIndex = index; s.stepIndex = 0; startStep(); };

  const canMove = () => s.result !== 'ok' && !['choose', 'compare'].includes(step().kind);

  return {
    open(stationId, levelId) {
      s = { station: stations.find((x) => x.id === stationId), levelId, items: [] };
      startMission(0);
    },
    close() { s = null; },
    get view() {
      return s && {
        station: s.station, levelId: s.levelId, countAloud: !!level().countAloud,
        missionIndex: s.missionIndex, missionCount: level().missions.length,
        step: step(), isLastStep: s.stepIndex === mission().length - 1,
        box: inArea('box'), tray: inArea('tray'), choice: s.choice, result: s.result,
      };
    },
    // One press moves exactly one item to the other side.
    move(id) {
      const item = s.items.find((i) => i.id === id);
      if (!item || !canMove()) return false;
      const to = item.area === 'box' ? 'tray' : 'box';
      item.slot = freeSlot(to);
      item.area = to;
      s.result = null;
      return true;
    },
    choose(value) {
      if (s.result === 'ok' || !['choose', 'compare'].includes(step().kind)) return false;
      s.choice = value;
      s.result = null;
      return true;
    },
    check() {
      if (s.result === 'ok') return 'ok';
      const st = step();
      if (st.kind === 'compare') s.result = checkCompare(st.right, st.left, s.choice);
      else if (st.kind === 'choose') s.result = checkChoice(st.answer, s.choice);
      else if (st.kind === 'take') s.result = checkAmount(inArea('tray').length, st.goal);
      else s.result = checkAmount(inArea('box').length, st.goal, st.start);
      return s.result;
    },
    // Moves on after a correct answer. Returns 'step', 'mission', 'summary', or null if not solved yet.
    next() {
      if (s.result !== 'ok') return null;
      if (s.stepIndex < mission().length - 1) { s.stepIndex++; startStep(); return 'step'; }
      if (s.missionIndex < level().missions.length - 1) { startMission(s.missionIndex + 1); return 'mission'; }
      done.add(`${s.station.id}-${s.levelId}`);
      return 'summary';
    },
    resetStep() {
      s.items = s.snapshot.map((i) => ({ ...i }));
      s.choice = null;
      s.result = null;
    },
    isDone: (stationId, levelId) => done.has(`${stationId}-${levelId}`),
    demoSeen: (key) => demosSeen.has(key),
    markDemo: (key) => demosSeen.add(key),
  };
}

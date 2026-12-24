// Stations, levels and missions. Change quantities, order or number of missions here.
//
// Step kinds:
//   make    put `goal` items in an empty container
//   fill    the container starts with `start` items, complete it to `goal`
//   equal   like fill, next to a second side that holds `goal` items
//   take    give or return `goal` items out of the container
//   compare choose the side with more, or "same amount"
//   choose  choose a numeral; ask: 'left' (how many remain) or 'added' (how many were added)

const make = (goal) => [{ kind: 'make', start: 0, goal }];
const makeTakeLeft = (start, take, options) => [
  { kind: 'make', start: 0, goal: start },
  { kind: 'take', goal: take },
  { kind: 'choose', ask: 'left', answer: start - take, options },
];
const fill = (start, goal) => [{ kind: 'fill', start, goal }];
const fillAdded = (start, goal, options) => [
  { kind: 'fill', start, goal },
  { kind: 'choose', ask: 'added', answer: goal - start, from: start, options },
];
const fillGiveLeft = (start, goal, give, options) => [
  { kind: 'fill', start, goal },
  { kind: 'take', goal: give },
  { kind: 'choose', ask: 'left', answer: goal - give, options },
];
// A station with drag: true moves items by dragging, otherwise by a press. Its wording is in texts.js.
// Layouts for compare: 'tight' = close together, 'wide' = spread over the whole side.
const compare = (right, left, rightLayout, leftLayout) => [
  { kind: 'compare', right, left, rightLayout, leftLayout },
];
const equal = (start, goal) => [{ kind: 'equal', start, goal }];

// How many spare items wait in the tray beyond what is needed.
export const SPARE_ITEMS = 2;

export const LEVELS = [
  { id: 'beginner', name: 'מתחילים' },
  { id: 'advanced', name: 'מתקדמים' },
  { id: 'challenge', name: 'אתגר' },
];

export const STATIONS = [
  {
    id: 'kitchen', name: 'מטבח החיות', item: 'carrot', art: 'rabbit', drag: true,
    levels: {
      beginner: { countAloud: true, missions: [make(4), make(3), make(5)] },
      advanced: { missions: [make(7), make(6), make(9)] },
      challenge: { missions: [
        makeTakeLeft(8, 3, [3, 5, 8]),
        makeTakeLeft(6, 2, [4, 6, 2]),
        makeTakeLeft(10, 4, [10, 4, 6]),
      ] },
    },
  },
  {
    id: 'bridge', name: 'גשר הנהר', item: 'stone', art: 'bridge', drag: true,
    levels: {
      beginner: { missions: [
        compare(4, 2, 'tight', 'tight'),
        compare(3, 5, 'tight', 'tight'),
        compare(3, 3, 'tight', 'wide'),
      ] },
      advanced: { missions: [
        compare(7, 5, 'tight', 'wide'),
        compare(6, 6, 'wide', 'tight'),
        compare(8, 9, 'wide', 'tight'),
      ] },
      challenge: { missions: [equal(4, 7), equal(5, 8), equal(6, 10)] },
    },
  },
  {
    id: 'market', name: 'שוק היער', item: 'apple', art: 'hedgehog', drag: true,
    levels: {
      beginner: { missions: [fill(2, 5), fill(1, 4), fill(3, 5)] },
      advanced: { missions: [
        fillAdded(4, 7, [7, 3, 4]),
        fillAdded(6, 8, [2, 8, 6]),
        fillAdded(5, 9, [5, 9, 4]),
      ] },
      challenge: { missions: [
        fillGiveLeft(3, 8, 2, [6, 2, 8]),
        fillGiveLeft(5, 9, 1, [9, 1, 8]),
        fillGiveLeft(6, 10, 3, [3, 7, 10]),
      ] },
    },
  },
];

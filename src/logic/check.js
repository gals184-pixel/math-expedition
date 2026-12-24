// Pure answer checking. No screen, text or audio here.

// untouched: the quantity on screen before the child did anything.
export function checkAmount(count, goal, untouched = 0) {
  if (count === goal) return 'ok';
  if (count === untouched) return 'empty';
  if (count === goal - 1) return 'missing1';
  if (count === goal + 1) return 'extra1';
  return 'recount';
}

export const compareAnswer = (right, left) => (right === left ? 'same' : right > left ? 'right' : 'left');

export function checkCompare(right, left, choice) {
  if (choice == null) return 'none';
  return choice === compareAnswer(right, left) ? 'ok' : 'wrong';
}

export function checkChoice(answer, choice) {
  if (choice == null) return 'none';
  return choice === answer ? 'ok' : 'wrong';
}

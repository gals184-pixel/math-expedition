import { ART } from '../../content/assets.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const center = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

export function hideHand() { document.querySelectorAll('.hand,.ghost').forEach((e) => e.remove()); }

// A pointing hand that presses the given elements one after the other.
// alive() turns false once the child does something else; then the demo stops quietly.
export async function showPresses(selectors, alive, onPress = () => {}, whilePressed = null) {
  hideHand();
  const hand = document.createElement('div');
  hand.className = 'hand';
  hand.innerHTML = ART.hand;
  document.body.append(hand);
  let from = [innerWidth / 2, innerHeight * 0.85];
  for (const selector of selectors) {
    const target = document.querySelector(selector);
    if (!alive() || !target) break;
    const to = center(target);
    const at = ([x, y]) => `translate(${x - 20}px, ${y - 4}px)`;
    hand.style.transform = at(to);
    if (!calm()) hand.animate([{ transform: at(from) }, { transform: at(to) }], { duration: 700, easing: 'ease-in-out' });
    await wait(calm() ? 500 : 750);
    if (!alive()) break;
    hand.classList.add('press');
    await wait(250);
    if (!alive()) break;
    onPress(target);
    if (whilePressed) await whilePressed(target, hand);
    hand.classList.remove('press');
    await wait(650);
    from = to;
  }
  hand.remove();
}

// The hand drags a copy of an item to the other area. onDrop may then move the real item.
export async function showDrag(fromArea, toArea, alive, onDrop = () => {}) {
  let ghost;
  await showPresses([`[data-area="${fromArea}"] .item`], alive, () => {}, async (item, hand) => {
    const slots = document.querySelector(`[data-area="${toArea}"] .slots`);
    const r = item.getBoundingClientRect();
    const [x, y] = center(slots);
    const [dx, dy] = [x - r.left - r.width / 2, y - r.top - r.height / 2];
    ghost = document.createElement('div');
    ghost.className = 'ghost';
    ghost.innerHTML = item.innerHTML;
    ghost.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.append(ghost);
    const options = { duration: calm() ? 1 : 1100, easing: 'ease-in-out', fill: 'forwards' };
    ghost.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px)` }], options);
    hand.animate([{ transform: hand.style.transform }, { transform: `${hand.style.transform} translate(${dx}px, ${dy}px)` }], options);
    await wait(1250);
    ghost.remove();
    if (alive()) onDrop(item);
  });
  ghost?.remove();
}

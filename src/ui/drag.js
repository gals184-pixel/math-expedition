// Dragging one item between the two areas with a finger, pen or mouse.
const START = 8; // pixels before a press counts as a drag
let drag = null;
let lastDrag = 0;

export const justDragged = () => performance.now() - lastDrag < 400;

export function cancelDrag() {
  if (!drag) return;
  drag.ghost?.remove();
  drag.el.classList.remove('lifted');
  document.querySelectorAll('.drop-here').forEach((e) => e.classList.remove('drop-here'));
  drag = null;
}

const areaAt = (x, y) => document.elementFromPoint(x, y)?.closest('[data-area]')?.dataset.area;

// The second side of the bridge ('other') only shows a quantity, so nothing can be dropped there.
const accepts = (area, from) => (area === 'box' || area === 'tray') && area !== from;

// onLift: a drag began. onDrop(id): the item was released over the other area.
export function enableDrag(root, onLift, onDrop) {
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.item.draggable');
    if (!el || drag || e.button !== 0) return;
    const r = el.getBoundingClientRect();
    drag = { el, r, pointer: e.pointerId, x: e.clientX, y: e.clientY, from: el.closest('[data-area]').dataset.area };
  });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.ghost) {
      if (Math.hypot(dx, dy) < START) return;
      onLift();
      const g = drag.ghost = document.createElement('div');
      g.className = 'dragged';
      g.innerHTML = drag.el.innerHTML;
      g.style.cssText = `left:${drag.r.left}px;top:${drag.r.top}px;width:${drag.r.width}px;height:${drag.r.height}px`;
      document.body.append(g);
      drag.el.classList.add('lifted');
      document.querySelectorAll('[data-area]').forEach((a) => a.classList.toggle('drop-here', accepts(a.dataset.area, drag.from)));
    }
    drag.ghost.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`;
  });
  addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const { ghost, from, r, el } = drag;
    // Either the finger or the middle of the item may be over the target.
    const spots = [[e.clientX, e.clientY], [r.left + r.width / 2 + e.clientX - drag.x, r.top + r.height / 2 + e.clientY - drag.y]];
    const dropped = ghost && spots.some(([x, y]) => accepts(areaAt(x, y), from));
    if (ghost) lastDrag = performance.now();
    cancelDrag();
    if (dropped) onDrop(el.dataset.item);
  });
  addEventListener('pointercancel', (e) => { if (e.pointerId === drag?.pointer) cancelDrag(); });
}

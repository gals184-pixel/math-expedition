// Browser check: plays every station and level by pressing the real buttons, with a mistake in each step.
// Paste into the console of the built game. Resolves to { solved, problems }.
(async () => {
  const q = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
  const tick = () => new Promise((r) => setTimeout(r, 15));
  const click = (s) => { const e = q(s); if (!e) throw new Error('missing ' + s); e.click(); };
  // Moves one item the way a child does: drag where dragging is on, press elsewhere.
  const move = (from, to) => {
    const e = q(`[data-area=${from}] .item`);
    if (!e.classList.contains('draggable')) return e.click();
    const c = (x) => { const r = x.getBoundingClientRect(); return { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; };
    const fire = (type, target, at) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, button: 0, ...at }));
    const end = c(q(`[data-area=${to}]`));
    fire('pointerdown', e, c(e)); fire('pointermove', e, end); fire('pointerup', e, end);
  };
  const problems = []; let solved = 0;
  const layout = (where) => {
    if (document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1) problems.push(where + ': page overflow');
    for (const b of all('button')) {
      const r = b.getBoundingClientRect();
      if (r.width < 48 || r.height < 48) problems.push(`${where}: small ${b.dataset.key} ${r.width | 0}x${r.height | 0}`);
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) problems.push(`${where}: off screen ${b.dataset.key}`);
    }
    for (const a of all('.area')) { const A = a.getBoundingClientRect(); for (const i of a.querySelectorAll('.item')) { const r = i.getBoundingClientRect(); if (r.bottom > A.bottom || r.right > A.right || r.left < A.left) { problems.push(where + ': item outside area'); break; } } }
    const f = q('.feedback'); if (f && f.scrollHeight > f.clientHeight + 1) problems.push(where + ': feedback cut');
    const p = q('.ask p'); if (p && p.scrollWidth > p.clientWidth + 1) problems.push(where + ': instruction cut');
  };
  const verdict = () => q('.feedback').className.split(' ')[1];
  const check = (want, where) => { click('[data-act=check]'); if (verdict() !== want) problems.push(`${where}: expected ${want}, got ${verdict()} "${q('.feedback').innerText}"`); layout(where + ' ' + want); };
  if (q('[data-act=start]')) click('[data-act=start]'); else click('[data-act=map]');
  layout('map');
  for (const st of ['kitchen', 'bridge', 'market']) for (const lv of ['beginner', 'advanced', 'challenge']) {
    click(`[data-value=${st}]`); layout('levels'); click(`[data-value=${lv}]`);
    let guard = 0;
    while (!q('.summary') && guard++ < 12) {
      await tick();
      const where = `${st}/${lv}#${guard}`;
      if (q('[data-act=skip-demo]')) click('[data-act=skip-demo]');
      layout(where);
      click('[data-act=hint]'); if (verdict() !== 'tip') problems.push(where + ': no hint'); layout(where + ' hint');
      if (q('.pairs')) click('.pairs .btn');
      check('fix', where + ' untouched');
      if (q('.side')) {
        const [r, l] = all('.side').map((s) => s.querySelectorAll('.stone').length);
        const right = r === l ? 'same' : r > l ? 'right' : 'left';
        click(`[data-value=${right === 'same' ? 'left' : 'same'}]`); check('fix', where);
        if (!q('.pairs')) problems.push(where + ': no pairs'); else click('.pairs .btn');
        click(`[data-value=${right}]`);
      } else if (q('.number')) {
        let ok = false; const values = all('.number').map((b) => b.dataset.value);
        for (const v of values) { click(`.number[data-value="${v}"]`); click('[data-act=check]'); layout(where + ' choice'); if (verdict() === 'good') { ok = true; break; } }
        if (!ok) problems.push(where + ': no right number');
        solved++; click('[data-act=next]'); continue;
      } else {
        const other = q('[data-area=other]');
        const goal = other ? other.querySelectorAll('.item').length : Number(q('.goal').textContent);
        const target = q('[data-area=box] .goal') || other ? 'box' : 'tray';
        const source = target === 'box' ? 'tray' : 'box';
        const count = () => all(`[data-area=${target}] .item`).length;
        while (count() < goal + 1) move(source, target);
        check('fix', where + ' extra');
        if (count() !== goal + 1) problems.push(where + ': items moved after a mistake');
        move(target, source); move(target, source);
        if (count() > 1 || target === 'box') check('fix', where + ' missing');
        move(source, target);
      }
      check('good', where); solved++; click('[data-act=next]');
    }
    if (!q('.summary')) { problems.push(`${st}/${lv}: never finished`); }
    layout('summary'); click('[data-act=map]');
    await tick();
  }
  const marks = all('.marks .done').length; if (marks !== 9) problems.push('marks on map: ' + marks);
  return { solved, marks, problems: [...new Set(problems)] };
})()

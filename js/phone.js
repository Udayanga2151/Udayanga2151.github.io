// Phone experience: the dock with the robot on its rail, and the draw-a-track finish.
// The parts are hidden by CSS on wide screens.
{
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion:reduce)'), phone = matchMedia('(max-width:860px)');
const buzz = ms => { if (navigator.vibrate && !calm.matches) navigator.vibrate(ms); };

// ---- Dock: the robot shows how far down the page you are. Drag it to move through the page.
{
  const dock = $('dock'), rider = $('rider'), fill = $('rail').firstElementChild, links = [...dock.querySelectorAll('a')];
  let max = 1, wide = 0, tops = [], cur = -1, run = 0, held = false;
  const measure = () => {
    if (!phone.matches) return;
    max = document.documentElement.scrollHeight - innerHeight; wide = $('rail').clientWidth;
    // The drawing pad belongs to Contact, so its button lights up from there.
    tops = links.map(a => { const r = document.querySelector(a.hash).getBoundingClientRect(); return [(a.hash === '#contact' ? $('play').getBoundingClientRect().top : r.top) + scrollY, r.bottom + scrollY]; }); wake();
  };
  const paint = () => {
    run = 0; const t = clamp(scrollY / max, 0, 1), mid = scrollY + innerHeight / 2;
    rider.style.transform = `translateX(${t * wide}px)`; fill.style.transform = `scaleX(${t})`;
    const at = t > .995 ? tops.length - 1 : tops.findIndex(([a, b]) => a <= mid && mid < b);
    if (at === cur) return;
    cur = at; if (held) buzz(8);
    links.forEach((a, i) => i === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  const wake = () => { if (!run && phone.matches) run = requestAnimationFrame(paint); };
  const drag = e => { if (held) scrollTo({ top: clamp((e.clientX - $('rail').getBoundingClientRect().left) / wide, 0, 1) * max, behavior: 'instant' }); };
  const drop = () => { held = false; rider.classList.remove('held'); };
  rider.addEventListener('pointerdown', e => { held = true; rider.setPointerCapture(e.pointerId); rider.classList.add('held'); buzz(8); });
  rider.addEventListener('pointermove', drag);
  rider.addEventListener('pointerup', drop); rider.addEventListener('pointercancel', drop);
  addEventListener('scroll', wake, { passive: true });
  new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure);
}

// ---- Finish: hold the robot, draw a line, and it drives along it to the envelope.
// Only the robot itself blocks scrolling, so the page never gets stuck under a thumb.
{
  const pad = $('pad'), grab = $('grab'), SPEED = 330, REACH = 58;
  let w = 0, h = 0, pts = [], seg = 0, x = 0, y = 0, turn = 0, goal = [0, 0], held = false, run = 0, last = 0, won = false;
  const put = () => { grab.style.transform = `translate(${x}px,${y}px) rotate(${turn}deg)`; };
  const ink = () => $('drawn').setAttribute('d', pts.length > 1 ? 'M' + pts.map(p => p.join(' ')).join('L') : '');
  const reset = () => {
    w = pad.clientWidth; h = pad.clientHeight; if (!w) return;
    x = 58; y = h - 92; turn = -30; goal = [w - 66, 70]; pts = []; seg = 0; held = false; won = false;
    $('goal').style.translate = `${goal[0]}px ${goal[1]}px`;
    $('ghost').setAttribute('d', `M${x} ${y}C${w * .75} ${y} ${w * .1} ${h * .4} ${goal[0]} ${goal[1]}`); $('ghost').style.opacity = '';
    pad.className = 'fresh'; $('won').hidden = true; $('say').textContent = ''; ink(); put();
  };
  const win = () => {
    won = true; held = false; pad.className = 'won'; $('say').textContent = ''; $('won').hidden = false; buzz([20, 60, 40]);
  };
  const near = () => Math.hypot(goal[0] - x, goal[1] - y) < REACH;
  const step = now => {
    run = 0; let left = calm.matches ? 1e9 : SPEED * Math.min(.05, (now - last) / 1000); last = now;
    while (left > 0 && seg < pts.length) {
      const [a, b] = pts[seg], d = Math.hypot(a - x, b - y);
      if (d > .5) { const want = Math.atan2(b - y, a - x) * 180 / Math.PI; turn += ((want - turn + 540) % 360 - 180) * (calm.matches ? 1 : .22); }
      if (d <= left) { x = a; y = b; left -= d; seg++; } else { x += (a - x) / d * left; y += (b - y) / d * left; left = 0; }
    }
    put();
    if (near()) return win();
    if (seg < pts.length) go(); else if (!held && pts.length > 1) $('say').textContent = 'Almost. Hold the robot again and keep drawing.';
  };
  const go = () => { if (!run && !won) { if (performance.now() - last > 100) last = performance.now(); run = requestAnimationFrame(step); } };
  grab.addEventListener('pointerdown', e => {
    if (won) return;
    held = true; grab.setPointerCapture(e.pointerId); pts = [[x, y]]; seg = 0; ink(); buzz(10);
    pad.className = ''; $('ghost').style.opacity = 0; $('say').textContent = '';
  });
  grab.addEventListener('pointermove', e => {
    if (!held) return;
    const r = pad.getBoundingClientRect(), p = [clamp(e.clientX - r.left, 24, w - 24), clamp(e.clientY - r.top, 24, h - 24)], q = pts[pts.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 5) return;
    pts.push(p); ink(); go();
  });
  const drop = () => { if (held) { held = false; go(); } };
  grab.addEventListener('pointerup', drop); grab.addEventListener('pointercancel', drop);
  $('again').addEventListener('click', reset);
  new ResizeObserver(() => { if (pad.clientWidth !== w || pad.clientHeight !== h) reset(); }).observe(pad);
  reset();
}
}

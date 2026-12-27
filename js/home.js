// Home page interactions. Positions are measured once per layout, then every
// effect moves with transform or opacity, so scrolling stays smooth.
{
const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)];
const phone = matchMedia('(max-width:860px)'), calm = matchMedia('(prefers-reduced-motion:reduce)'), mouse = matchMedia('(hover:hover) and (pointer:fine)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => 1 - (1 - t) ** 3;

// Splits an SVG path into points, so the robots never have to ask the browser for them.
function sample(path, n) {
  const len = path.getTotalLength(), pts = [];
  for (let i = 0; i <= n; i++) { const p = path.getPointAtLength(len * i / n); pts.push([p.x, p.y]); }
  return pts;
}
function pose(pts, t) {
  const f = clamp(t) * (pts.length - 1), i = Math.min(pts.length - 2, f | 0), k = f - i, a = pts[i], b = pts[i + 1];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI];
}

// ---- Hero: the robot drives along the line to the point nearest the pointer
{
  const hero = document.querySelector('.hero'), svg = $('track'), bot = $('hbot'), wideLine = $('t0').getAttribute('d'), wideBox = svg.getAttribute('viewBox');
  // Phones get their own line, which winds behind the portrait.
  const pick = () => { $('t0').setAttribute('d', phone.matches ? 'M-40 70C90 10 370 10 352 150S40 210 34 340 150 500 430 452' : wideLine); svg.setAttribute('viewBox', phone.matches ? '0 0 390 520' : wideBox); return sample($('t0'), 400); };
  let pts = pick();
  let at = .02, to = .3, turn = null, run = 0, last = 0, seen = true;
  const born = performance.now();
  const put = back => {
    const [x, y, a] = pose(pts, at); let want = back ? a + 180 : a;
    if (turn === null) turn = want;
    turn += ((want - turn + 540) % 360 - 180) * .16;
    bot.setAttribute('transform', `translate(${x} ${y}) rotate(${turn}) scale(${phone.matches ? .9 : 1.15})`);
  };
  phone.addEventListener('change', () => { pts = pick(); put(); });
  const step = now => {
    run = 0; const dt = Math.min(.05, (now - last) / 1000); last = now;
    const d = to - at, back = d < 0;
    at += Math.sign(d) * Math.min(Math.abs(d), clamp(Math.abs(d) * 3, .03, .42) * dt); put(back);
    if (Math.abs(to - at) > .0008 && seen) go();
  };
  const go = () => { if (!run) { if (performance.now() - last > 100) last = performance.now(); run = requestAnimationFrame(step); } };
  if (calm.matches) { at = .3; put(); } else { put(); setTimeout(go, 500); }
  hero.addEventListener('pointermove', aim); hero.addEventListener('pointerdown', aim);
  function aim(e) {
    // Browsers can report a resting pointer on load; let the opening drive finish first.
    if (calm.matches || performance.now() < born + 1800) return;
    const m = svg.getScreenCTM().inverse(), x = m.a * e.clientX + m.e, y = m.d * e.clientY + m.f;
    let best = 0, gap = 1e9;
    pts.forEach((p, i) => { const g = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (g < gap) { gap = g; best = i; } });
    to = clamp(best / (pts.length - 1), .1, .97); $('hint').classList.add('off'); go();
  }
  const watch = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && !calm.matches) go(); }); watch.observe(hero);
}

// ---- Scroll: progress bar, menu highlight, laptop, journey robot
const steps = all('.step'), shots = [...$('scr').children], phones = [...$('pho').children], tints = [...$('tint').children], picks = [...$('pick').children], wires = all('.wire');
const road = $('road'), items = [...road.querySelectorAll('li')], line = $('p1');
const nav = document.querySelector('header nav'), links = [...nav.children].filter(a => a.hash && a.getAttribute('href')[0] === '#');
const blob = document.createElement('i'); blob.id = 'blob'; nav.prepend(blob);
let cur = -1, sec = -2, dots = [], pts = [], len = 0, shown = 0, goal = 0, run = 0, m = null, tx = 0, ty = 0, gx = 0, gy = 0;

function show(i) {
  if (i === cur) return; cur = i;
  for (const set of [shots, phones, tints]) set.forEach((e, j) => e.classList.toggle('on', j === i));
  picks.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
}
function mark(i) {
  if (i === sec) return; sec = i;
  links.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  const a = links[i]; blob.style.opacity = a ? 1 : 0;
  if (a) { blob.style.width = a.offsetWidth + 'px'; blob.style.transform = `translateX(${a.offsetLeft}px)`; }
}
function lay() {
  const w = road.clientWidth, small = innerWidth <= 860, c = small ? 34 : w / 2, a = small ? 14 : -w * .075;
  const stops = items.map((l, i) => [c + (i % 2 ? 1 : -1) * a, l.offsetTop + l.offsetHeight / 2]);
  let d = `M${c} 0`, q = [c, 0];
  for (const p of [...stops, [c, road.clientHeight]]) { const h = (q[1] + p[1]) / 2; d += `C${q[0]} ${h} ${p[0]} ${h} ${p[0]} ${p[1]}`; q = p; }
  $('p0').setAttribute('d', d); line.setAttribute('d', d); len = line.getTotalLength(); line.style.strokeDasharray = len; pts = sample(line, 240);
  $('dots').innerHTML = stops.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="8" stroke-width="3"/>`).join(''); dots = [...$('dots').children];
  const top = e => e.getBoundingClientRect().top + scrollY;
  m = { vh: innerHeight, max: document.documentElement.scrollHeight - innerHeight, road: top(road), rh: road.clientHeight, stops, wide: !small,
    steps: steps.map(s => [top(s), s.offsetHeight]), links: links.map(l => { const e = document.querySelector(l.hash); return [top(e), e.offsetHeight]; }),
    wires: wires.map(e => [top(e), e.offsetHeight]), pin: top($('steps')), run: $('steps').offsetHeight, scr: $('scr').clientHeight, pho: $('pho').clientHeight };
  sec = -2; if (small) deck(); draw(); wake();
}
// Phones: projects are a deck you swipe, and the background follows the card in the middle.
function deck() { const s = $('steps'); show(clamp(Math.round(s.scrollLeft / (steps[1].offsetLeft - steps[0].offsetLeft)), 0, steps.length - 1)); }
function draw() {
  const [x, y, a] = pose(pts, shown);
  line.style.strokeDashoffset = len * (1 - shown);
  $('bot').style.transform = `translate(${x}px,${y}px) rotate(${a}deg)`;
  items.forEach((l, i) => { const past = m.stops[i][1] <= y + 30; l.classList.toggle('past', past); dots[i].classList.toggle('past', past); });
}
function tick() {
  run = 0; const y = scrollY, still = calm.matches, half = y + m.vh / 2;
  $('fill').style.transform = `scaleX(${clamp(y / m.max)})`;
  if (m.wide) mark(m.links.findIndex(([t, h]) => half >= t && half < t + h));
  if (m.wide && half > m.pin && y < m.pin + m.run) m.wires.forEach(([t, h], i) => wires[i].firstElementChild.style.transform = `scaleY(${still ? 1 : clamp((half - t) / h)})`);
  if (y < m.vh) $('me').style.transform = still || !m.wide ? 'none' : `translateY(${y * .1}px)`;
  if (m.wide) {
    let i = m.steps.findIndex(([t, h]) => half < t + h); if (i < 0) i = steps.length - 1; show(i);
    const [t, h] = m.steps[i], inside = still ? 0 : clamp(((half - t) / h - .22) / .6);
    const im = shots[i]; im.style.transform = `translateY(${-inside * Math.max(0, im.clientHeight - m.scr)}px)`;
    const open = still ? 1 : ease(clamp((y + m.vh * .75 - m.pin) / (m.vh * .6)));
    $('scr').style.transform = `rotateX(${(open - 1) * 82}deg)`;
    tx += (gx - tx) * .12; ty += (gy - ty) * .12;
    $('lap').style.transform = `rotateY(${tx * 9}deg) rotateX(${-ty * 6}deg)`; $('pho').style.transform = `translate(${tx * 16}px,${ty * 12}px)`;
  }
  goal = still ? 1 : clamp((y + m.vh * .55 - m.road) / m.rh);
  const was = shown; shown = still || Math.abs(goal - shown) < .0005 ? goal : shown + (goal - shown) * .16;
  if (shown !== was) draw();
  if (shown !== goal || Math.abs(gx - tx) + Math.abs(gy - ty) > .002) wake();
}
function wake() { if (!run && m) run = requestAnimationFrame(tick); }
road.classList.toggle('live', !calm.matches);
addEventListener('scroll', wake, { passive: true }); calm.addEventListener('change', wake);
const ro = new ResizeObserver(lay); ro.observe(document.body); addEventListener('resize', lay);
$('steps').addEventListener('scroll', () => { if (m && !m.wide) deck(); }, { passive: true });
for (const im of shots) im.addEventListener('load', wake);

// ---- Laptop: tilts with the mouse, and the bars under it jump between projects
if (mouse.matches && !calm.matches) {
  $('pane').addEventListener('pointermove', e => { const r = $('pane').getBoundingClientRect(); gx = (e.clientX - r.left) / r.width * 2 - 1; gy = (e.clientY - r.top) / r.height * 2 - 1; wake(); });
  $('pane').addEventListener('pointerleave', () => { gx = gy = 0; wake(); });
}
picks.forEach((b, i) => b.addEventListener('click', () => !m.wide ? $('steps').scrollTo({ left: steps[i].offsetLeft - steps[0].offsetLeft, behavior: calm.matches ? 'auto' : 'smooth' }) : scrollTo({ top: m.steps[i][0] + m.steps[i][1] / 2 - m.vh / 2 })));

// ---- Build details, and the copy button
document.addEventListener('click', e => {
  const b = e.target.closest('[data-open]'); if (b) $(b.dataset.open).showModal();
  if (e.target.matches('dialog')) e.target.close();
});
$('copy').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(b.dataset.mail); b.textContent = 'Copied'; } catch { b.textContent = b.dataset.mail; }
  setTimeout(() => b.textContent = 'Copy email', 2500);
});
}

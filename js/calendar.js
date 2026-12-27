// Calendar in the contact section. "Today" is the date in Sri Lanka, wherever the visitor is.
// The last-updated date comes from <time id="updated"> in index.html.
{
const $ = id => document.getElementById(id), DAY = 864e5;
const say = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(d);
const long = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
const updated = $('updated').dateTime;
let today, year, month;

function now() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts().map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}
function draw() {
  const first = new Date(Date.UTC(year, month, 1)), start = first - ((first.getUTCDay() + 6) % 7) * DAY;
  $('cal-month').textContent = say(first, { month: 'long', year: 'numeric' });
  let rows = '';
  for (let w = 0; w < 6; w++) {
    rows += '<tr>';
    for (let i = 0; i < 7; i++) {
      const d = new Date(start + (w * 7 + i) * DAY), key = d.toISOString().slice(0, 10), marks = [], names = [];
      if (d.getUTCMonth() !== first.getUTCMonth()) marks.push('off');
      if (key === today) { marks.push('today'); names.push('today'); }
      if (key === updated) { marks.push('upd'); names.push('last updated'); }
      rows += `<td class="${marks.join(' ')}"${key === today ? ' aria-current="date"' : ''}><span${names.length ? ` title="${names.join(', ')}"` : ''}>${d.getUTCDate()}</span></td>`;
    }
    rows += '</tr>';
  }
  $('cal-days').innerHTML = rows;
}
function reset() {
  const t = now(); if (t === today) return;
  today = t; [year, month] = t.split('-').map(Number); month--;
  $('today').textContent = say(new Date(t), long); $('today').dateTime = t; draw();
}
const move = n => { const d = new Date(Date.UTC(year, month + n, 1)); year = d.getUTCFullYear(); month = d.getUTCMonth(); draw(); };
$('cal-prev').addEventListener('click', () => move(-1));
$('cal-next').addEventListener('click', () => move(1));
document.addEventListener('visibilitychange', () => { if (!document.hidden) reset(); });
reset(); $('cal').hidden = false;
}

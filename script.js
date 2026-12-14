// 1. Работно време днес (по часовника в Пловдив), от таблицата в секция 5
const toMin = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Sofia', weekday: 'short' }).format(new Date());
const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(weekday) + 1;
const row = [...document.querySelectorAll('.hours [data-days]')].find(r => {
  const [from, to = from] = r.dataset.days.split('-').map(Number);
  return day >= from && day <= to;
});
if (row) {
  row.classList.add('is-today');
  const today = document.querySelector('[data-today]');
  today.classList.add('is-set');
  today.querySelector('span').textContent = 'Днес сме отворени';
  today.querySelector('strong').textContent = `${row.dataset.open}-${row.dataset.close}`;
}

// 2. От сутрин до вечер: скролът мести часовника и вдига вечерта
const section = document.querySelector('[data-day]');
const evening = section.querySelector('[data-evening]');
const clocks = [...section.querySelectorAll('[data-clock]')];
const openAt = toMin(row ? row.dataset.open : '7:30');
const closeAt = toMin(row ? row.dataset.close : '22:00');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const asTime = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
let queued = false;

function paint() {
  queued = false;
  if (still.matches) return;
  const box = section.getBoundingClientRect();
  const travel = box.height - section.querySelector('.day__stage').offsetHeight;
  const raw = -box.top / travel;
  const p = Math.min(1, Math.max(0, (raw - .12) / .7)); // кратка пауза в началото и в края
  evening.style.setProperty('--line', `${(1 - p) * 100}%`);
  const time = p === 1 ? closeAt : Math.round((openAt + p * (closeAt - openAt)) / 5) * 5;
  clocks.forEach(c => { c.textContent = asTime(time); });
}
function setMotion() {
  section.classList.toggle('is-live', !still.matches);
  if (still.matches) {
    clocks[0].textContent = asTime(openAt);
    clocks[1].textContent = asTime(closeAt);
  } else paint();
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
still.addEventListener('change', setMotion);
setMotion();

// 3. Лентата с бутони на телефон: само когато другите бутони не се виждат
const bar = document.querySelector('[data-bar]');
const seen = new Set();
const watch = new IntersectionObserver(entries => {
  entries.forEach(e => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
  bar.classList.toggle('is-on', seen.size === 0);
});
document.querySelectorAll('[data-actions], .foot').forEach(el => watch.observe(el));

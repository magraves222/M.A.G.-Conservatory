{
const root = document.documentElement, book = document.getElementById('book');
const pages = [...book.children], last = pages.length / 2;
const bar = document.getElementById('bar'), prev = document.getElementById('prev'), next = document.getElementById('next'), where = document.getElementById('where');
const wide = matchMedia('(min-width:900px) and (min-aspect-ratio:1/1)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
let at = 0, turning = false;                       // spread 0 is the cover, then 2-3, 4-5 ...

const spread = i => [pages[i * 2 - 1], pages[i * 2]];           // left page, right page
const fromHash = () => { const n = parseInt(location.hash.slice(2), 10); return n >= 1 && n <= pages.length ? Math.floor(n / 2) : 0; };

function label() {
  const n = at * 2;
  where.textContent = at === 0 ? 'Cover' : at === last ? 'Back cover' : `Pages ${n} to ${n + 1}`;
  prev.disabled = at === 0; next.disabled = at === last;
  book.classList.toggle('first', at === 0); book.classList.toggle('last', at === last);
}
function show() {
  pages.forEach(p => { p.classList.remove('on'); p.style.zIndex = ''; });
  spread(at).forEach(p => p && p.classList.add('on'));
  label();
}
async function go(to) {
  if (turning || to === at || to < 0 || to > last) return;
  const fwd = to > at, [oldL, oldR] = spread(at), [newL, newR] = spread(to);
  at = to;
  history.replaceState(null, '', '#p' + Math.max(1, to * 2));
  if (calm.matches) return show();
  turning = true; label();
  const front = fwd ? oldR : oldL, back = fwd ? newL : newR, s = fwd ? -180 : 180;
  [newL, newR].forEach(p => p && p.classList.add('on'));
  front.style.zIndex = back.style.zIndex = 3;
  const o = { duration: 750, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' };
  const a = front.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${s}deg)` }], o);
  const b = back.animate([{ transform: `rotateY(${-s}deg)` }, { transform: 'rotateY(0)' }], o);
  await Promise.all([a.finished, b.finished]).catch(() => {});
  show(); a.cancel(); b.cancel(); turning = false;
}
function layout() {
  root.classList.toggle('open', wide.matches); bar.hidden = !wide.matches;
  if (wide.matches) { at = fromHash(); show(); }
}
prev.onclick = () => go(at - 1);
next.onclick = () => go(at + 1);
wide.addEventListener('change', layout);
addEventListener('hashchange', () => wide.matches && go(fromHash()));
book.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#p"]');
  if (a && wide.matches) { e.preventDefault(); go(Math.floor(parseInt(a.hash.slice(2), 10) / 2)); }
});
let x0 = null;
book.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
book.addEventListener('touchend', e => {
  const d = e.changedTouches[0].clientX - x0;
  if (wide.matches && Math.abs(d) > 60) go(at + (d < 0 ? 1 : -1));
});

const zoom = document.getElementById('zoom'), big = zoom.querySelector('img');
book.addEventListener('click', e => {
  const z = e.target.closest('.z'); if (!z) return;
  const i = z.querySelector('img'), page = i.src.includes('exhibits');   // magazine pages open large enough to read
  big.src = i.src; big.alt = i.alt; zoom.className = page ? 'page' : 'fit'; zoom.showModal();
});
document.getElementById('shut').onclick = () => zoom.close();
zoom.addEventListener('click', e => { if (e.target !== big) zoom.close(); });
addEventListener('keydown', e => {
  if (zoom.open || !wide.matches) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') go(at + 1);
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(at - 1);
});
layout();
}

const scene = document.querySelector('main');
const sky = scene.querySelector('[data-backdrop]');
sky.querySelector('img').src = window.PHOTO;
const names = ['Daylight','Sunset','Twilight'];
const heart = document.querySelector('#heart');
const favorites = new Set();
try {
  for (const name of names) if (localStorage.getItem('atmospher.favorite.'+name)) favorites.add(name);
} catch { /* Favorites stay in memory when storage is unavailable. */ }
let current = 0;
// Cross-fade between skies, so the glass doesn't visibly catch up a frame late.
function show(index) {
  if (document.startViewTransition && sky.dataset.ready && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    document.startViewTransition(() => paint(index));
  else paint(index);
  sky.dataset.ready = '1';
}
function paint(index) {
  current = (index + names.length) % names.length;
  sky.dataset.sky = current;
  document.querySelector('.skies span').textContent = names[current];
  heart.setAttribute('aria-pressed', favorites.has(names[current]));
}
document.querySelectorAll('.skies button').forEach((button,i) => {
  button.onclick = () => show(current + (i ? 1 : -1));
});
heart.onclick = () => {
  const name = names[current];
  if (!favorites.delete(name)) favorites.add(name);
  try { localStorage.setItem('atmospher.favorite.'+name, favorites.has(name) ? '1' : ''); } catch {}
  show(current);
};
const finishes = document.querySelectorAll('.materials button');
for (const button of finishes) button.onclick = () => {
  const name = button.getAttribute('aria-label');
  for (const other of finishes) other.setAttribute('aria-pressed', other === button);
  document.querySelector('.materials span').textContent = name;
  for (const link of scene.querySelectorAll('.actions a, .download')) link.dataset.glass = name.toLowerCase();
};
show(0);
AtmospherUI.mount(scene, { settings: { sharp: 1, rim: .4, disp: .035, spectrum: 10 } });

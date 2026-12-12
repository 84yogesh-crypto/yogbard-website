const wall = document.querySelector('.print-wall');
const controls = document.querySelector('.print-controls');
const [previous, next] = controls.querySelectorAll('button');
const position = controls.querySelector('output');
const paintings = Array.from(wall.children);

function scrollStops() {
  const start = paintings[0].getBoundingClientRect().left;
  const limit = wall.scrollWidth - wall.clientWidth;
  return paintings.map(painting => Math.min(limit, painting.getBoundingClientRect().left - start));
}

function currentPainting(stops) {
  return stops.reduce((closest, value, index) =>
    Math.abs(value - wall.scrollLeft) < Math.abs(stops[closest] - wall.scrollLeft) ? index : closest, 0);
}

function updateControls() {
  const index = currentPainting(scrollStops());
  position.textContent = (index + 1) + ' of ' + paintings.length;
  previous.disabled = index === 0;
  next.disabled = index === paintings.length - 1;
}

function move(step) {
  const stops = scrollStops();
  const index = Math.max(0, Math.min(stops.length - 1, currentPainting(stops) + step));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  wall.scrollTo({ left: stops[index], behavior: reduceMotion ? 'instant' : 'smooth' });
}

previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
wall.addEventListener('scroll', updateControls, { passive: true });
window.addEventListener('resize', updateControls);
controls.hidden = false;
updateControls();

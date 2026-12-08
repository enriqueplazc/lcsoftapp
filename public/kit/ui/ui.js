/* Minimal stand-in for the kit's ui.js (the UI fragment library is not part of this build):
   ui.loop runs a card or hero loop only while it is on screen, adds the pause button
   (button.loop-pause, WCAG 2.2.2), restarts on hover and rests under reduced motion. */
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));

function loop(box, fn, opts = {}) {
  const still = opts.still || (() => {});
  const rest = opts.rest ?? 1000;
  let run = 0, visible = false, paused = false, active = false;
  const host = box.closest('[data-ui-pause-host]') || box;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'loop-pause';
  const label = () => btn.setAttribute('aria-label', paused ? 'Reanudar animación' : 'Pausar animación');
  label();
  btn.innerHTML = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M4 3v6M8 3v6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  btn.addEventListener('click', e => { e.preventDefault(); paused = !paused; label(); btn.classList.toggle('is-paused', paused); if (paused) stop(); else start(); });
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.appendChild(btn);
  const api = token => ({ wait: async ms => { await sleep(ms); if (token !== run) throw 0; } });
  async function go() {
    const token = ++run; active = true;
    try { for (;;) { await fn(api(token)); await api(token).wait(rest); } } catch (e) { if (e !== 0) console.warn(e); }
  }
  function start() { if (!paused && visible && !reduced()) go(); }
  function stop() { run++; active = false; still(); }
  new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; visible ? (active || start()) : stop(); }), { threshold: 0.25 }).observe(box);
  box.addEventListener('pointerenter', () => { if (!paused && !reduced()) { stop(); visible = true; go(); } });
  return { stop, start };
}

export default {
  loop,
  load: async () => {},
  start: async () => {},
  grounds: async () => {},
};

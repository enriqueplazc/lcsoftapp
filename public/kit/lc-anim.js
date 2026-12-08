// LC Software: animaciones de la web (aparición al hacer scroll, títulos por palabras,
// contadores, barra de progreso). Respeta "reducir movimiento" del sistema.
(function () {
  if (window.__lcAnim) return;
  window.__lcAnim = true;
  var d = document, h = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // barra de progreso de lectura
  var bar = d.createElement('div');
  bar.className = 'lc-progress';
  bar.setAttribute('aria-hidden', 'true');
  d.body.appendChild(bar);
  function onScroll() {
    var max = h.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (reduce || !('IntersectionObserver' in window)) return;
  h.classList.add('lc-anim');

  // aurora detrás del hero
  var hero = d.querySelector('.hero, .lc-contact');
  if (hero && !hero.querySelector('.lc-aurora')) {
    var a = d.createElement('div');
    a.className = 'lc-aurora';
    a.setAttribute('aria-hidden', 'true');
    a.innerHTML = '<i></i><i></i><i></i>';
    hero.prepend(a);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.hasAttribute('data-count')) count(e.target);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  // títulos h2 y h1 de contacto: palabra por palabra
  d.querySelectorAll('main section:not(.hero) h2, footer.closing h2, .lc-contact__head h1').forEach(function (el) {
    if (el.classList.contains('lc-words') || el.closest('.lc-prose')) return;
    var i = 0;
    (function walk(node) {
      Array.from(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(part)); return; }
            var s = d.createElement('span');
            s.className = 'w';
            s.style.setProperty('--w', i++);
            s.textContent = part;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
    el.classList.add('lc-words');
    io.observe(el);
  });

  // bloques que aparecen; los hermanos van en cascada
  function tag(sel, mod) {
    d.querySelectorAll(sel).forEach(function (el) {
      if (el.classList.contains('lc-rv')) return;
      el.classList.add('lc-rv');
      if (mod) el.classList.add(mod);
      var sibs = el.parentElement ? Array.from(el.parentElement.children).filter(function (x) { return x.matches(sel); }) : [];
      el.style.setProperty('--i', Math.max(0, sibs.indexOf(el)));
      io.observe(el);
    });
  }
  tag('main section:not(.hero) .section-head p, main section:not(.hero) .grid > p');
  tag('main .card');
  tag('#servicios .rows > li');
  tag('#servicios .frame, #tdiplan .ui.app, .lc-ring-wrap', 'lc-rv--zoom');
  tag('#integraciones .panel', 'lc-rv--right');
  tag('#integraciones .stack-6 > p, #servicios .stack-6 > .link');
  tag('#preguntas details, #preguntas .faq__item, #preguntas li');
  tag('#blog .card');
  tag('.closing__cta > .btn, .closing__links .grid > *');
  tag('.lc-way, .lc-hours', 'lc-rv--left');
  tag('.lc-form', 'lc-rv--zoom');
  d.querySelectorAll('.lc-bar').forEach(function (b) { io.observe(b); });

  // lista de obreros en cascada
  var tdi = d.getElementById('tdiplan');
  if (tdi) {
    tdi.querySelectorAll('.lc-row').forEach(function (r, i) { r.style.setProperty('--r', i); });
    new IntersectionObserver(function (es, o) {
      if (es[0].isIntersecting) { tdi.classList.add('is-seen'); o.disconnect(); }
    }, { threshold: 0.2 }).observe(tdi);
  }

  // contadores: <b data-count="19">19</b>, también "S/ 796.90"
  function count(el) {
    var txt = el.textContent, m = txt.match(/[\d.,]+/);
    if (!m) return;
    var raw = m[0], dec = (raw.split('.')[1] || '').length, target = parseFloat(raw.replace(/,/g, ''));
    var t0 = performance.now(), dur = 1400;
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      var v = (target * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      el.textContent = txt.replace(raw, v);
      if (k < 1) requestAnimationFrame(step); else el.textContent = txt;
    })(t0);
  }
  d.querySelectorAll('[data-count], .lc-net b, .lc-lite__kpis dd, .lc-tiles dd').forEach(function (el) {
    if (!el.hasAttribute('data-count')) el.setAttribute('data-count', '');
    io.observe(el);
  });

  // enlaces internos (#talleres, #top...): desplaza suave sin dejar el "#..." en la dirección
  function goTo(id, smooth) {
    var el = id && id !== 'top' ? d.getElementById(id) : null;
    var beh = smooth && !reduce ? 'smooth' : 'auto';
    if (el) el.scrollIntoView({ behavior: beh, block: 'start' });
    else scrollTo({ top: 0, behavior: beh });
    return !!el || !id || id === 'top';
  }
  function clean() { history.replaceState(history.state, '', location.pathname + location.search); }
  d.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || a.target === '_blank') return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname.replace(/\/index\.html$/, '/') !== location.pathname.replace(/\/index\.html$/, '/')) return;
    e.preventDefault();
    goTo(decodeURIComponent(u.hash.slice(1)), true);
    if (location.hash) clean();
  });
  if (location.hash) {
    var id = decodeURIComponent(location.hash.slice(1)), tries = 0;
    clean();
    (function wait() {
      if (goTo(id, false) || ++tries > 30) return;
      setTimeout(wait, 100);
    })();
  }
})();

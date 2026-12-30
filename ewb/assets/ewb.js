(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menü (schmale Bildschirme)
  const btn = $('.menu-btn'), nav = $('.mainnav');
  const toggle = o => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Schließen' : 'Menü'; };
  btn.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  nav.addEventListener('click', e => e.target.closest('a') && toggle(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); btn.focus(); } });

  const root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (v, a, b) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  if (!calm) root.classList.add('ridden');

  // Partikelstrom im Auftakt und im Raster der Netzbetreiber
  const hero = $('.hero'), stage = $('.stage'), sta = $('.hero-station'), copy = $('.hero-copy'), outc = $('.hero-out'), dots = $('.dots'), ops = $('.operators');
  if (!calm) { const ride = document.createElement('div'); ride.className = 'ride'; stage.before(ride); ride.append(stage); }
  const rel = (el, cv) => { const a = el.getBoundingClientRect(), c = cv.getBoundingClientRect(), h = c.height / 2; return { x: (a.left + a.width / 2 - c.left - c.width / 2) / h, y: -(a.top + a.height / 2 - c.top - h) / h, w: a.width / h, h: a.height / h }; };
  const small = innerWidth < 901, mouse = { x: 9, y: 9, p: 0 };
  let storm = null, grid = null;
  try {
    const cv = $('#strom'), rc = $('#raster');
    if (window.Strom) storm = Strom(cv, { mode: 'station', count: small ? 45000 : 90000, seed: 21, keep: calm, lo: [.2, 0, .01], mid: [.62, .3, .31], hi: [1, 1, 1], update: a => {
      const r = rel(sta, cv), base = r.y + r.h / 2 - r.h * .732;
      a.st.S = [r.x, base - r.h * .13, r.w / 2, r.h * .036];
      a.st.C = small ? [r.x + r.w * .05, r.y + r.h * .5, 0] : [r.x + r.w * .04, r.y + r.h * .62, 0]; a.st.R = small ? Math.min(.62, r.w * .58) : Math.min(.95, r.w * .8);
      const c = cv.getBoundingClientRect(); a.st.M = [(mouse.x - c.left - c.width / 2) / (c.height / 2), -(mouse.y - c.top - c.height / 2) / (c.height / 2), mouse.p]; mouse.p *= .96; } });
    if (storm) grid = Strom(rc, { mode: 'raster', count: small ? 32000 : 64000, seed: 9, keep: calm, dens: .8, lo: [.24, 0, .02], mid: [.95, .1, .14], hi: [1, .95, .93], update: a => {
      const r = rel(dots, rc); a.st.G = [r.x - r.w / 2, r.y - r.h / 2, r.x + r.w / 2, r.y + r.h / 2]; a.st.grid = innerWidth < 561 ? [25, 32] : [50, 16]; a.st.C = [r.x + r.w * .08, r.y - r.h * .06, 0]; a.st.R = Math.min(r.w * .42, r.h * .62, .62); } });
  } catch (e) { storm = grid = null; }
  if (storm) { root.classList.add('gl');
    if (calm) { storm.still(4); addEventListener('resize', () => storm.still(4)); $('.calm-btn').remove(); }
    else {
      const io = new IntersectionObserver(es => es.forEach(e => (e.target.id === 'strom' ? storm : grid)?.run(e.isIntersecting))); io.observe($('#strom')); if (grid) io.observe($('#raster'));
      stage.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.p = Math.min(1.6, mouse.p + .12); });
      const cb = $('.calm-btn'); cb.addEventListener('click', () => { const s = cb.getAttribute('aria-pressed') !== 'true'; cb.setAttribute('aria-pressed', s); cb.textContent = s ? 'Bewegung fortsetzen' : 'Bewegung anhalten'; storm.pause(s); grid && grid.pause(s); });
    }
  }

  // Alles, was am Scrollen hängt
  const box = $('.cut-box'), steps = $$('.step'), rows4 = $$('.zug li');
  const paint = () => {
    const vh = innerHeight; let n = 1; steps.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.72) n = i + 1; });
    if (calm) n = 4;
    for (let i = 1; i <= 4; i++) box.classList.toggle('s' + i, i <= n);
    if (calm) return;
    const rd = stage.parentElement.getBoundingClientRect(), p = clamp((stage.getBoundingClientRect().top - rd.top) / Math.max(1, rd.height - stage.offsetHeight));
    const vin = 1 - ease(p, .04, .24), vout = ease(p, .27, .48);
    hero.style.setProperty('--s', ease(p, .08, .5)); hero.style.setProperty('--in', vin); hero.style.setProperty('--out', vout);
    copy.classList.toggle('away', vin < .01); outc.classList.toggle('away', vout < .01);
    if (storm) storm.k = ease(p, .1, .56);
    const d = dots.getBoundingClientRect(), q = clamp((vh * .98 - d.top) / (Math.min(d.height, vh * .7) * .55 + vh * .32));
    if (grid) { grid.k = ease(q, .25, .8); dots.style.setProperty('--d', ease(q, .82, 1)); }
    rows4.forEach(r => { const b = r.getBoundingClientRect(); r.style.setProperty('--z', ease((vh - b.top) / (vh * .62), 0, 1).toFixed(4)); });
  };
  let queued = false; const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; paint(); }); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); paint();

  // Überschriften fahren mit waagerechter Bewegungsunschärfe ein (je ein eigener SVG-Filter)
  if (!calm) {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute'; document.body.append(svg);
    const rush = (el, i) => { const f = document.createElementNS(ns, 'filter'), g = document.createElementNS(ns, 'feGaussianBlur'); f.id = 'zug' + i; f.setAttribute('x', '-30%'); f.setAttribute('width', '160%'); f.append(g); svg.append(f);
      const t0 = performance.now(), D = 850, step = now => { const u = clamp((now - t0) / D), e = Math.pow(1 - u, 3); g.setAttribute('stdDeviation', (e * 46).toFixed(1) + ' 0'); el.style.translate = (-e * 110).toFixed(1) + 'px 0'; if (u < 1) requestAnimationFrame(step); else { el.style.filter = el.style.translate = ''; f.remove(); } };
      el.style.filter = `url(#zug${i})`; step(t0); };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); rush(e.target, heads.indexOf(e.target)); } })), heads = $$('h1, main h2:not(.hero-out h2)');
    heads.forEach(h => io.observe(h));
  }

  // Leistungsfinder: Stufen gleichmäßig verteilt, Balken nach den Bereichen von ewb-power.de
  const S = [50, 100, 160, 250, 400, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 10000, 16000, 25000, 40000, 63000, 100000];
  const range = $('#kva-range'), out = $('#kva'), note = $('#f-note'), rows = $$('.t'), max = S.length - 1;
  const label = v => v >= 5000 ? (v / 1000).toLocaleString('de-DE') + ' MVA' : v.toLocaleString('de-DE') + ' kVA';
  const calc = () => {
    const v = S[range.value], names = [];
    out.textContent = label(v).replace(' ', '\u00a0'); range.setAttribute('aria-valuetext', label(v));
    $('#finder').style.setProperty('--x', range.value / max);
    rows.forEach(r => { const ok = v >= +r.dataset.from && v <= +r.dataset.to; r.classList.toggle('fits', ok); if (ok) names.push($('h3', r).textContent.replace(/\u00ad/g, '')); });
    note.textContent = 'Passend: ' + names.join(', ') + '. ' + (v <= 3150 ? 'Diese Leistung passt in unsere Kompaktstation.' : 'Für unsere Kompaktstation ist das zu groß, sie nimmt bis 3.150 kVA auf.');
  };
  range.addEventListener('input', calc); calc();
  $('#f-take').addEventListener('click', () => { $('#f-kva').value = label(S[range.value]); });

  // Anfrage: baut eine E-Mail, speichert nichts
  const form = $('#anfrage'), val = n => (form.elements[n].value || '').trim();
  const check = (id, ok, msg) => { const f = $('#f-' + id); f.setAttribute('aria-invalid', !ok); $('#e-' + id).textContent = ok ? '' : msg; return ok; };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const a = check('name', val('name'), 'Bitte tragen Sie Ihren Namen ein.');
    const b = check('mail', /^\S+@\S+\.\S+$/.test(val('mail')), 'Bitte tragen Sie eine gültige E-Mail-Adresse ein.');
    if (!a || !b) { $('[aria-invalid=true]', form).focus(); return; }
    const lines = ['Einsatz: ' + val('einsatz'), 'Leistung: ' + (val('leistung') || 'noch offen'), 'Projektort: ' + (val('ort') || 'noch offen'), 'Name: ' + val('name'), 'E-Mail: ' + val('mail'), '', val('msg')];
    location.href = 'mailto:info@ewb-power.de?subject=' + encodeURIComponent('Projektanfrage: ' + val('einsatz')) + '&body=' + encodeURIComponent(lines.join('\r\n'));
    $('.form-status').textContent = 'Ihr E-Mail-Programm sollte sich jetzt öffnen. Falls nicht: info@ewb-power.de';
  });
})();

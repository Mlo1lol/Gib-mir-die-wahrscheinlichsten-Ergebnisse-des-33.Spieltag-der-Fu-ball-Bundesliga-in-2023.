(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menü (schmale Bildschirme)
  const btn = $('.menu-btn'), nav = $('.mainnav');
  // Text wechselt mit kurzer Unschärfe; das Menü wächst aus seinem Knopf und zieht sich dorthin zurück
  const swap = (el, text) => { if (calm) { el.textContent = text; return; } el.animate([{ filter: 'blur(0)', opacity: 1 }, { filter: 'blur(5px)', opacity: .2 }], 130).finished.then(() => { el.textContent = text; el.animate([{ filter: 'blur(5px)', opacity: .2 }, { filter: 'blur(0)', opacity: 1 }], 200); }); };
  const toggle = o => {
    btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Schließen' : 'Menü';
    if (calm) { nav.classList.toggle('open', o); return; }
    nav.getAnimations().forEach(a => a.cancel()); if (o) nav.classList.add('open');
    const n = nav.getBoundingClientRect(), b = btn.getBoundingClientRect(), klein = `inset(${b.top - n.top}px ${n.right - b.right}px ${n.bottom - b.bottom}px ${b.left - n.left}px round 4px)`, voll = 'inset(0px 0px 0px 0px round 0px)';
    const m = nav.animate([{ clipPath: o ? klein : voll }, { clipPath: o ? voll : klein }], { duration: o ? 380 : 220, easing: 'cubic-bezier(.2,.75,.2,1)' });
    if (o) $$('a', nav).forEach((a, i) => a.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 70 + i * 45, fill: 'backwards', easing: 'ease-out' }));
    else m.onfinish = () => nav.classList.remove('open');
  };
  btn.addEventListener('click', () => toggle(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => e.target.closest('a') && toggle(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); btn.focus(); } });

  const root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (v, a, b) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  if (!calm) root.classList.add('ridden');

  // Atome im Auftakt und im Raster der Netzbetreiber
  const hero = $('.hero'), stage = $('.stage'), sta = $('.hero-station'), copy = $('.hero-copy'), outc = $('.hero-out'), dots = $('.dots');
  if (!calm) { const ride = document.createElement('div'); ride.className = 'ride'; stage.before(ride); ride.append(stage); }
  const rel = (el, cv) => { const a = el.getBoundingClientRect(), c = cv.getBoundingClientRect(), h = c.height / 2; return { x: (a.left + a.width / 2 - c.left - c.width / 2) / h, y: -(a.top + a.height / 2 - c.top - h) / h, w: a.width / h, h: a.height / h }; };
  const small = innerWidth < 901, mouse = { x: innerWidth / 2, y: innerHeight / 2, p: 0, yx: 0, yy: 0 };
  let storm = null, grid = null, dive = 0, order = 0;
  // Takt des Energiepulses in Sekunden: aufbauen, stehen, auflösen, frei schweben
  const UP = 3.4, HOLD = 3.6, DOWN = 2.6, FREE = .9, ROUND = UP + HOLD + DOWN + FREE, soft = u => u * u * (3 - 2 * u);
  const beat = t => { const u = t % ROUND; return u < UP ? [soft(u / UP), 0, 0] : u < UP + HOLD ? [1, 0, (u - UP) / 1.3] : u < UP + HOLD + DOWN ? [1 - soft((u - UP - HOLD) / DOWN), 1, 0] : [0, 0, 0]; };
  const start = () => {
    const cv = $('#atome'), rc = $('#raster'), img = [$('.hero-station img'), $('.d2')];
    storm = Atome(cv, { count: small ? 56000 : 150000, keep: calm, t0: .5, img, depth: [[.4, .55], [.2, .35]], lift: [.8, 1.5], gain: [1.3, 1], lo: [.043, .043, .051], lost: () => root.classList.remove('gl'), update: (st, t, dt) => {
      const r = rel(sta, cv), c = cv.getBoundingClientRect(), hh = c.height / 2; st.R1 = [r.x, r.y, r.w / 2, r.h / 2];
      const th = r.h * .5, tw = th * img[1].naturalWidth / img[1].naturalHeight; st.R2 = [r.x, r.y - r.h * .02, tw, th];
      const [a, d, w] = calm ? [.8, 0, 0] : beat(t), out = ease(dive, .06, .36), into = ease(dive, .4, .78);
      st.A = Math.min(a, 1 - out); st.B = into >= 1 ? 1 : into; st.dir = out > 0 && into === 0 ? 1 : into > 0 ? 0 : d; st.heat = .12; st.wave = dive < .06 ? w : 0;
      mouse.yx += (clamp((mouse.x - c.left) / c.width, 0, 1) - .5 - mouse.yx) * Math.min(1, dt * 4); mouse.yy += (clamp((mouse.y - c.top) / c.height, 0, 1) - .5 - mouse.yy) * Math.min(1, dt * 4);
      st.yaw = calm ? [0, 0] : [mouse.yx * .34 + Math.sin(t * .5) * .05, -mouse.yy * .16];
      st.M = [(mouse.x - c.left - c.width / 2) / hh, -(mouse.y - c.top - hh) / hh, mouse.p]; mouse.p *= .95;
      st.clear = small ? [-.05, .35, 1, .1] : [-.12 * c.width / hh, .1 * c.width / hh, 0, .1]; } });
    if (!storm) return; root.classList.add('gl');
    let cols = innerWidth < 561; const shape = () => cols ? [25, 32] : [50, 16];
    grid = Atome(rc, { mode: 'raster', count: 800 * 14 * 2, keep: calm, grid: shape, update: st => {
      const r = rel(dots, rc); st.R1 = st.R2 = [r.x, r.y, r.w / 2, r.h / 2]; st.A = calm ? 1 : order; } });
    if (grid) { dots.style.setProperty('--d', 0); addEventListener('resize', () => { if (cols !== innerWidth < 561) { cols = !cols; grid.reload(); } }); }
    if (calm) { const still = () => { storm.at(2); grid && grid.at(2); }; still(); addEventListener('resize', still); $('.calm-btn').remove(); return; }
    const io = new IntersectionObserver(es => es.forEach(e => (e.target.id === 'atome' ? storm : grid)?.run(e.isIntersecting))); io.observe(cv); if (grid) io.observe(rc);
    stage.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; if (e.pointerType === 'mouse') mouse.p = Math.min(1, mouse.p + .1); });
    const cb = $('.calm-btn'); cb.addEventListener('click', () => { const s = cb.getAttribute('aria-pressed') !== 'true'; cb.setAttribute('aria-pressed', s); swap(cb, s ? 'Bewegung fortsetzen' : 'Bewegung anhalten'); storm.pause(s); grid && grid.pause(s); });
  };
  const ready = im => { im.loading = 'eager'; return im.decode ? im.decode() : Promise.resolve(); };
  if (window.Atome) Promise.all([$('.hero-station img'), $('.d2')].map(ready)).then(() => { start(); paint(); }).catch(() => { storm = grid = null; root.classList.remove('gl'); dots.style.removeProperty('--d'); });

  // Alles, was am Scrollen hängt
  const box = $('.cut-box'), steps = $$('.step'), rows4 = $$('.zug li');
  const paint = () => {
    const vh = innerHeight; let n = 1; steps.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.72) n = i + 1; });
    if (calm) n = 4;
    for (let i = 1; i <= 4; i++) box.classList.toggle('s' + i, i <= n);
    if (calm) return;
    const rd = stage.parentElement.getBoundingClientRect(), p = clamp((stage.getBoundingClientRect().top - rd.top) / Math.max(1, rd.height - stage.offsetHeight));
    const vin = 1 - ease(p, .04, .2), vout = ease(p, .3, .48);
    hero.style.setProperty('--in', vin); hero.style.setProperty('--out', vout);
    copy.classList.toggle('away', vin < .01); outc.classList.toggle('away', vout < .01);
    dive = p;
    const d = dots.getBoundingClientRect(), q = clamp((vh * .98 - d.top) / (Math.min(d.height, vh * .7) * .55 + vh * .32));
    order = ease(q, .1, .9); dots.style.setProperty('--schild', ease(q, .8, 1));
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
  // Zählwerk: Ziffern werden von rechts zugeordnet, damit nur rollt, was sich ändert
  const reel = $('.walzen'); reel.parentElement.classList.add('rollt');
  const roll = text => {
    const old = [...reel.children].reverse(), next = [...text].reverse().map((c, i) => {
      const d = /\d/.test(c); let el = old[i];
      if (!el || el.classList.contains('walze') !== d) {
        el = document.createElement('span');
        if (d) { el.className = 'walze'; const s = document.createElement('span'); for (let k = 0; k < 10; k++) { const z = document.createElement('span'); z.textContent = k; s.append(z); } s.style.setProperty('--n', 0); el.append(s); }
      }
      if (!d) el.textContent = c; return [el, d ? c : null];
    });
    reel.replaceChildren(...next.map(n => n[0]).reverse()); reel.offsetWidth;
    next.forEach(([el, c]) => { if (c === null) return; const s = el.firstChild; if (s.style.getPropertyValue('--n') !== c) { s.style.setProperty('--n', c); if (!calm) s.animate([{ filter: 'blur(0)' }, { filter: 'blur(3px)', offset: .25 }, { filter: 'blur(0)' }], 450); } });
  };
  const calc = () => {
    const v = S[range.value], names = [];
    out.textContent = label(v).replace(' ', '\u00a0'); roll(out.textContent); range.setAttribute('aria-valuetext', label(v));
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
    if (!a || !b) { if (!calm) $$('[aria-invalid=true]', form).forEach(f => f.animate([0, -9, 8, -6, 4, -2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 420, easing: 'ease-out' })); $('[aria-invalid=true]', form).focus(); return; }
    const lines = ['Einsatz: ' + val('einsatz'), 'Leistung: ' + (val('leistung') || 'noch offen'), 'Projektort: ' + (val('ort') || 'noch offen'), 'Name: ' + val('name'), 'E-Mail: ' + val('mail'), '', val('msg')];
    location.href = 'mailto:info@ewb-power.de?subject=' + encodeURIComponent('Projektanfrage: ' + val('einsatz')) + '&body=' + encodeURIComponent(lines.join('\r\n'));
    const send = $('[type=submit]', form), was = 'Anfrage als E-Mail öffnen'; swap(send, 'E-Mail ist vorbereitet'); setTimeout(() => swap(send, was), 5000);
    $('.form-status').innerHTML = '<svg class="haken" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>Ihr E-Mail-Programm sollte sich jetzt öffnen. Falls nicht: info@ewb-power.de';
  });
})();

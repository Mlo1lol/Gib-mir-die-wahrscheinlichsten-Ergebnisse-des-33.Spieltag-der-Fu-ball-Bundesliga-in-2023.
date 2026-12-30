(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menü (schmale Bildschirme)
  const btn = $('.menu-btn'), nav = $('.mainnav');
  const toggle = o => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Schließen' : 'Menü'; };
  btn.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  nav.addEventListener('click', e => e.target.closest('a') && toggle(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); btn.focus(); } });

  // Schnitt durch die Station: Gerät für Gerät zuschalten; Punktfeld füllt sich mit dem Scrollen
  const box = $('.cut-box'), steps = $$('.step'), dots = $('.dots'), fill = $('.dots span');
  const paint = () => {
    const vh = innerHeight, line = vh * 0.72;
    let n = 1; steps.forEach((s, i) => { if (s.getBoundingClientRect().top < line) n = i + 1; });
    if (calm) n = 4;
    for (let i = 1; i <= 4; i++) box.classList.toggle('s' + i, i <= n);
    if (!calm) { const b = dots.getBoundingClientRect(); fill.style.setProperty('--p', Math.max(0, Math.min(1, (vh - b.top) / Math.min(b.height + vh * 0.25, vh * 0.95))).toFixed(3)); }
  };
  let queued = false; const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; paint(); }); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); paint();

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

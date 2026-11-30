// Tests für die Rechenlogik in index.html (zwischen CALC:START und CALC:END).
// Start: node einbringcheck/test-calc.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'index.html'), 'utf8');
const m = html.match(/\/\*CALC:START\*\/([\s\S]*?)\/\*CALC:END\*\//);
assert.ok(m, 'CALC-Block nicht gefunden');
const CALC = vm.runInNewContext(m[1] + '; CALC', {});

let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok  ' + name); };
const close = (a, b, eps = 0.1) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b} (±${eps})`);

t('num: deutsches Komma und Tausenderpunkt', () => {
  assert.equal(CALC.num('1,5'), 1.5);
  assert.equal(CALC.num('1.234,5'), 1234.5);
  assert.equal(CALC.num(' 80 '), 80);
  assert.equal(CALC.num(''), 0);
  assert.equal(CALC.num('abc'), 0);
  assert.equal(CALC.num(null), 0);
});

t('cornerMax: bekannte Werte für gleiche Gangbreiten', () => {
  close(CALC.cornerMax(100, 100, 0), 2 * Math.SQRT2 * 100);        // 282,8
  close(CALC.cornerMax(100, 100, 50), 2 * Math.SQRT2 * 100 - 100); // 182,8
  assert.equal(CALC.cornerMax(100, 100, 101), 0);                  // breiter als der Gang
  assert.equal(CALC.cornerMax(0, 100, 10), 0);
});

const base = () => ({
  einheit: { laenge: '200', breite: '90', hoehe: '180', gewicht: '800', zuschlag: '10', sicherheit: '5', warn: '3', kippen: false },
  weg: [], lt: { reserve: '10', bogen: '0.2', ende: '0.5' }, leitungen: []
});
const el = (typ, o) => ({ id: Math.random().toString(36), typ, name: typ, breite: '', breite2: '', hoehe: '', last: '', ...o });

t('Tür: Maß mit Abstand und Zuschlag', () => {
  const s = base();
  s.weg = [el('tuer', { breite: '100', hoehe: '200' })];
  const r = CALC.evaluate(s);
  // Breite quer: 90 + 2*5 = 100 -> Luft 0 -> knapp. Höhe: 180+10+5 = 195 -> Luft 5
  assert.equal(r.items[0].rows[0].need, 100);
  assert.equal(r.items[0].rows[1].need, 195);
  assert.equal(r.status, 'knapp');
});

t('Tür: zu schmal -> fail, genug Luft -> ok', () => {
  const s = base();
  s.weg = [el('tuer', { breite: '95', hoehe: '200' })];
  assert.equal(CALC.evaluate(s).status, 'fail');
  s.weg = [el('tuer', { breite: '110', hoehe: '210' })];
  assert.equal(CALC.evaluate(s).status, 'ok');
});

t('Zu niedrig durch Höhenzuschlag', () => {
  const s = base();
  s.weg = [el('flur', { breite: '150', hoehe: '190' })]; // 180+10+5 = 195 > 190
  const r = CALC.evaluate(s);
  assert.equal(r.status, 'fail');
  assert.equal(r.engpass.row, 'Höhe');
  close(r.engpass.slack, -5, 0.001);
});

t('Last über Grenze -> fail', () => {
  const s = base();
  s.weg = [el('aufzug', { breite: '120', hoehe: '220', last: '630' })];
  const r = CALC.evaluate(s);
  assert.equal(r.status, 'fail');
  assert.equal(r.items[0].lastFail, true);
});

t('Fehlende Maße -> offen / leer / Gerät fehlt', () => {
  const s = base();
  assert.equal(CALC.evaluate(s).status, 'leer');
  s.weg = [el('tuer', {})];
  assert.equal(CALC.evaluate(s).status, 'offen');
  s.einheit.breite = '';
  assert.equal(CALC.evaluate(s).status, 'geraet');
});

t('Ecke: lange Einheit in schmalem Gang scheitert, kurze passt', () => {
  const s = base();
  s.einheit = { ...s.einheit, laenge: '300', breite: '60', hoehe: '100' };
  s.weg = [el('kurve', { breite: '110', breite2: '110', hoehe: '200' })];
  assert.equal(CALC.evaluate(s).status, 'fail');
  s.einheit.laenge = '120';
  assert.notEqual(CALC.evaluate(s).status, 'fail');
});

t('Beste Lage: Kippen erlaubt macht niedrige Tür passierbar', () => {
  const s = base();
  s.einheit = { ...s.einheit, laenge: '200', breite: '90', hoehe: '180' };
  s.weg = [el('tuer', { breite: '215', hoehe: '120' })];
  assert.equal(CALC.evaluate(s).status, 'fail');
  s.einheit.kippen = true;
  const r = CALC.evaluate(s);
  assert.notEqual(r.status, 'fail');
  assert.notEqual(r.orientation.v, 'H');
});

t('Durchgehendes Maximum', () => {
  const s = base();
  s.weg = [el('tuer', { breite: '100', hoehe: '200' }), el('flur', { breite: '140', hoehe: '230' })];
  const r = CALC.evaluate(s);
  assert.equal(r.maxW, 90);   // 100 - 2*5
  assert.equal(r.maxH, 185);  // 200 - 10 - 5
});

t('Leitungslänge: Trasse + Reserve + Bögen + Enden, Bestellung auf 0,5 m', () => {
  const set = { reserve: '10', bogen: '0.2', ende: '0.5' };
  const r = CALC.lineLength({ dx: '4', dy: '2,5', dz: '1,5', bogen: '3' }, set);
  close(r.run, 8, 1e-9);
  close(r.len, 8 * 1.1 + 3 * 0.2 + 1.0, 1e-9); // 10,4
  assert.equal(r.order, 10.5);
  assert.equal(CALC.lineLength({ dx: '', dy: '', dz: '', bogen: '' }, set).len, 0);
  assert.equal(CALC.lineLength({ dx: '-3', dy: '0', dz: '0' }, set).run, 3); // Vorzeichen egal
});

t('Summen je Medium und Kosten', () => {
  const s = base();
  s.leitungen = [
    { medium: 'vl', dx: '5', dy: '0', dz: '0', bogen: '0', preis: '20' },
    { medium: 'vl', dx: '5', dy: '0', dz: '0', bogen: '0', preis: '20' },
    { medium: 'gas', dx: '2', dy: '0', dz: '0', bogen: '0', preis: '' }
  ];
  const T = CALC.totals(s);
  assert.equal(T.by.vl.n, 2);
  assert.equal(T.by.vl.order, 13);          // je 5*1.1+1 = 6,5
  assert.equal(T.by.vl.cost, 13 * 20);
  assert.equal(T.all.cost, 260);
});

console.log(`\n${n} Tests bestanden`);

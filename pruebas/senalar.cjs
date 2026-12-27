// Al señalar cada opción del dibujo donde se elige aparecen sus fuerzas (criterio 8.12): están todas las
// incógnitas de su lista, ningún rótulo se pisa y los sentidos son los del esquema que se abre al elegir.
// Uso: node pruebas/senalar.cjs [ejercicios]   (necesita playwright y haber generado antes entrega/)
const { chromium } = require('playwright'), path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '../entrega/estructuras-compuestas.html');
let bien = 0; const mal = new Set(), ok = (c, t) => { c ? bien++ : mal.add(t); };

/** Lo que se ve mal en la opción j del dibujo f, ya señalada. */
const mide = ([f, j]) => {
  const out = [], d = document.querySelectorAll('#mesa svg.desp')[f], op = d.querySelectorAll('.op')[j], fz = d.querySelector('.fz.ve'), id = op.dataset.parte;
  const R = e => e.getBoundingClientRect(), n = e => e.textContent.replace(/\u200b/g, ''), lista = (op.getAttribute('aria-label').match(/\((.*?)\)/)?.[1] || '').split(', ').filter(Boolean);
  if (!op.classList.contains('ve')) return [`${id}: no se señala`]; if (!fz) return lista.length ? [`${id}: sin fuerzas`] : [];
  if (d.querySelectorAll('.fz.ve').length !== 1) out.push(`${id}: se ven las fuerzas de otra`);
  const enc = e => { const r = R(e); return { left: r.left, right: r.right, top: r.top + 3, bottom: r.bottom - 3 }; }, pisa = (a, b, m = 2) => a.left + m < b.right && b.left + m < a.right && a.top + m < b.bottom && b.top + m < a.bottom;
  const T = [...fz.querySelectorAll('text')], L = [...d.querySelectorAll('.mudo text')], V = R(d), caja = R(op.querySelector('.car'));
  T.forEach((t, i) => { const r = enc(t); if (r.left < V.left || r.right > V.right || r.top < V.top || r.bottom > V.bottom) out.push(`${id}: ${n(t)} se sale`); if (pisa(r, caja)) out.push(`${id}: ${n(t)} toca su caja`);
    for (const u of [...T.slice(i + 1), ...L]) if (pisa(r, enc(u))) out.push(`${id}: ${n(t)} pisa ${n(u)}`); });
  for (const l of fz.querySelectorAll('g>line')) { const m = l.getScreenCTM(), p = (x, y) => [m.a * +l.getAttribute(x) + m.e, m.d * +l.getAttribute(y) + m.f], a = p('x1', 'y1'), b = p('x2', 'y2');
    const cruza = r => [...Array(41)].filter((_, i) => { const x = a[0] + ((b[0] - a[0]) * i) / 40, y = a[1] + ((b[1] - a[1]) * i) / 40; return x > r.left + 1 && x < r.right - 1 && y > r.top + 1 && y < r.bottom - 1; }).length > 2;
    if (cruza(caja)) out.push(`${id}: una flecha toca su caja`); for (const t of [...T, ...L]) if (cruza(enc(t))) out.push(`${id}: una flecha cruza ${n(t)}`); }
  // cada rótulo, más cerca de su flecha que de las demás
  const F = [...fz.querySelectorAll('g[class*="de-"]')].map(e => ({ de: e.getAttribute('class').match(/de-(\S+)/)[1], l: e.querySelector('line') })).filter(z => z.l).map(z => { const m = z.l.getScreenCTM(), p = (x, y) => [m.a * +z.l.getAttribute(x) + m.e, m.d * +z.l.getAttribute(y) + m.f]; return { de: z.de, a: p('x1', 'y1'), b: p('x2', 'y2') }; });
  for (const t of T) { const de = t.getAttribute('class').match(/de-(\S+)/)?.[1]; if (!de) continue; const r = enc(t), lejos = z => Math.min(...[...Array(21)].map((_, i) => { const x = z.a[0] + ((z.b[0] - z.a[0]) * i) / 20, y = z.a[1] + ((z.b[1] - z.a[1]) * i) / 20; return Math.hypot(Math.max(0, r.left - x, x - r.right), Math.max(0, r.top - y, y - r.bottom)); }));
    const suya = Math.min(...F.filter(z => z.de === de).map(lejos)), otra = Math.min(1e9, ...F.filter(z => z.de !== de).map(lejos)); if (suya > otra) out.push(`${id}: ${n(t)} está más cerca de otra flecha`); if (suya > 26) out.push(`${id}: ${n(t)} está lejos de su flecha`); }
  const falta = lista.filter(i => !T.some(t => n(t).split(' =')[0].replace(/\s/g, '') === i.replace(/ /g, ''))); if (falta.length) out.push(`${id}: falta ${falta}`);
  return out;
};
(async () => {
  const { ejercicios, monta } = await import('./comun.mjs'), { incognitas } = await import('../js/dibujo/incognitas.js'), { solidoLibre } = await import('../js/dibujo/esquema.js'), { Lienzo } = await import('../js/dibujo/svg.js');
  const IDS = process.argv.length > 2 ? process.argv.slice(2) : ejercicios.map(e => e.id);
  // sentidos: las mismas flechas, señalando la opción y en su sólido libre
  const rumbos = svg => [...svg.matchAll(/<g class="(?:fr|fu)(?: de-[^"]*)?"><line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/g)].map(([, a, b, c, d]) => (Math.atan2(d - b, c - a) * 180) / Math.PI).map(z => (z < -179 ? z + 360 : z)).sort((a, b) => a - b), iguales = (a, b) => a.length === b.length && a.every((z, i) => Math.abs(z - b[i]) < 1);
  for (const id of IDS) { const { m, sol } = monta(ejercicios.find(e => e.id === id)); for (const S0 of sol.lista) { const S = { ...S0, fuerzas: S0.fuerzas.filter(f => f.inc && !f.momento) }, z = incognitas(new Lienzo(), S, f => { const p = f.punto ? m.pos(f.punto) : f.p; return [p[0] * 40, -p[1] * 40]; }, () => null); if (z) ok(iguales(rumbos(z.svg), rumbos(solidoLibre(m, S, {}).svg)), `${id}, ${S.id}: los sentidos no son los del esquema`); } }
  const b = await chromium.launch();
  await Promise.all([0, 1, 2].map(async h => { const p = await b.newPage({ locale: 'es-ES', viewport: { width: 1440, height: 1000 } }); p.setDefaultTimeout(15000); p.on('pageerror', e => mal.add('error: ' + e.message));
    for (const id of IDS.filter((_, i) => i % 3 === h)) { await p.goto(URL0 + '#' + id); await p.reload(); await p.addStyleTag({ content: '*{transition:none!important}' });
      for (let i = 0, v = 0; i < 120 && v < 4; i++) { const N = await p.evaluate(() => [...document.querySelectorAll('#mesa svg.desp')].map(d => d.querySelectorAll('.op').length)); if (N.length) v++;
        for (let f = 0; f < N.length; f++) for (let j = 0; j < N[f]; j++) { await p.evaluate(([f, j]) => document.querySelectorAll('#mesa svg.desp')[f].querySelectorAll('.op')[j].querySelector('.car').dispatchEvent(new PointerEvent('pointerover', { bubbles: true })), [f, j]); const r = await p.evaluate(mide, [f, j]); ok(!r.length, `${id}, ${r.join('; ')}`); }
        if (!await p.isEnabled('#sig')) break; await p.click('#sig'); } } }));
  // con el ratón de verdad, con el teclado y en el móvil
  { const p = await b.newPage({ locale: 'es-ES', viewport: { width: 1440, height: 1000 } }), ve = () => p.evaluate(() => [...document.querySelectorAll('.fz.ve')].map(e => e.dataset.de).join()); await p.goto(URL0 + '#1985'); await p.reload(); const C = p.locator('.op .car');
    await C.nth(1).hover(); ok(await ve() === 'viga', 'el ratón no enseña la viga'); await C.nth(2).hover(); ok(await ve() === 'barra', 'el ratón no cambia a la barra'); await p.mouse.move(4, 4); ok(await ve() === '', 'las fuerzas no se quitan al salir'); await p.locator('.op').nth(1).focus(); ok(await ve() === 'viga', 'el teclado no enseña la viga'); }
  { const c = await b.newContext({ locale: 'es-ES', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); await p.goto(URL0 + '#1985'); ok(await p.locator('.fz').count() === 0, 'en el móvil no hay fuerzas ocultas'); await p.locator('.op .car').nth(1).tap(); ok(/Viga ABE/.test(await p.locator('#mesa h2').textContent()), 'en el móvil, tocar no elige'); }
  await b.close(); console.log(`Señalar: ${bien} comprobaciones bien, ${mal.size} mal`); [...mal].slice(0, 40).forEach(t => console.log('  ✗ ' + t)); process.exit(mal.size ? 1 : 0);
})();

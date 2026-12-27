// La página en un navegador real, recorrida como un alumno: rótulos que se pisan, resultados
// adelantados, saltos de página, elecciones propias, sustitución, móvil y tema oscuro.
// Uso: node pruebas/navegador.cjs [ejercicios]   (sin nombres, todos; necesita playwright y haber generado antes entrega/)
const { chromium } = require('playwright'), path = require('path'), { mira } = require('./mira.cjs');
const URL0 = 'file://' + path.resolve(__dirname, '../entrega/estructuras-compuestas.html'), 
  TODOS = ['1984', '2023', '1996', '2025', '2020', '2022', '2007-celosia', 'soporte', '1988-arco', '1984-carrito', '1985', '1988', '1984-puente', '2000', '2002-a', '2002-quebrada', '2006', '2007-rotula', '2024', '2024-control', 'portico-polea', 'mastil', '2005', '2017', '2000-colgada', '2015', '2024-celosia', 'dos-celosias'],
  IDS = process.argv.length > 2 ? process.argv.slice(2) : TODOS, con = id => IDS.includes(id);
let bien = 0; const mal = []; const ok = (c, t) => { c ? bien++ : mal.push(t); };
/** Valores a la vista que todavía no se han obtenido. */
const adelanta = saben => { const h = document.querySelector('main').innerHTML.replace(/<[^>]*aria-label="([^"]*)"[^>]*>/g, '$1 ').replace(/<\/(text|p|div|h2|h3|h4|td|th|b|button|small|label|span|option|li)>/g, ' ¦ ').replace(/<[^>]+>/g, '').replace(/[\u200b_]/g, '').replace(/&nbsp;|\u00a0/g, ' ');
  return [...new Set([...h.matchAll(/(?<![ΣA-Za-z])([A-KNTVMR][A-Zxyc]{0,2}) = (?:−)?(?!0(?!,?\d))\d+(?:,\d+)?(?![,\d]| [·+−/])/g)].map(m => m[1]))].filter(x => !saben.includes(x) && !/^([NVM]|V[A-Z]{2})$/.test(x)); };
const lista = p => p.evaluate(() => [...document.querySelectorAll('#res li b')].map(e => e.textContent.split('=')[0].replace(/\s/g, '')));
(async () => {
  const b = await chromium.launch(), nueva = async (w, tema) => { const c = await b.newContext({ locale: 'es-ES', viewport: { width: w, height: 900 }, colorScheme: tema }), p = await c.newPage(); p.setDefaultTimeout(4000); await p.route(/^https?:/, r => r.abort()); p.on('pageerror', e => mal.push('error de página: ' + e.message)); return p; };
  const abre = async (p, id) => { await p.goto(URL0 + '#' + id); await p.reload(); if (await p.isEnabled('#cero')) await p.click('#cero'); };
  const tareas = [], junta1 = async () => { while (tareas.length) await junta(tareas.splice(0, 3).map(f => f())); };
  const junta = l => Promise.all(l.map(t => t.catch(e => mal.push('se interrumpe: ' + String(e.message).split('\n').slice(0, 4).join(' ')))));
  // la teoría: ocho apartados y nueve figuras, en orden al bajar, sin huecos entre columnas ni nada que se salga
  for (const l of ['es', 'gl', 'en']) for (const w of [390, 768, 1000, 1280, 1440, 1920]) tareas.push(async () => { const p = await nueva(w, w === 1280 ? 'dark' : 'light'), n = `teoría en ${l} a ${w}px`; await p.goto(`${URL0}?lang=${l}`); await p.waitForTimeout(200);
    const r = await p.evaluate(() => ({ B: [...document.querySelectorAll('#teoria .thb')].map(e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.bottom]; }), figs: document.querySelectorAll('#teoria svg[aria-label]').length, ancho: document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#teoria .f,#teoria table')].every(e => e.scrollWidth <= e.clientWidth + 1),
      pie: document.querySelector('footer').getBoundingClientRect().top - Math.max(...[...document.querySelectorAll('#teoria .thb,#teoria .thb *')].map(e => e.getBoundingClientRect().bottom)), ultimo: Math.min(...[...document.querySelectorAll('#teoria .thb:last-child')].map(e => e.getBoundingClientRect().top)) - Math.max(...[...document.querySelectorAll('#teoria .thb:not(:last-child)')].map(e => e.getBoundingClientRect().bottom)) }));
    ok(r.pie >= 0, `${n}: el pie se superpone ${Math.round(-r.pie)}px a la teoría`); ok(r.ultimo >= 0, `${n}: el último apartado pisa los anteriores`);
    ok(r.B.length === 8 && r.figs === 9, `${n}: ${r.B.length} apartados y ${r.figs} figuras`); ok(r.B.every((x, i) => !i || x[1] >= r.B[i - 1][1]), `${n}: los apartados no van en orden`); ok(r.ancho, `${n}: algo se sale`);
    for (const x of new Set(r.B.map(b => b[0]))) { const c = r.B.slice(0, -1).filter(b => b[0] === x); ok(c.every((b, i) => !i || (b[1] >= c[i - 1][2] && b[1] - c[i - 1][2] < 40)), `${n}: hueco o solape en una columna`); }
    await p.context().close(); });
  // todos los dibujos, desplegados, en tres anchos
  for (const [w, tema] of [[1440, 'light'], [768, 'dark'], [390, 'light']]) tareas.push(async () => { const p = await nueva(w, tema);
    for (const id of IDS) { await abre(p, id);
      const pisa = await p.evaluate(mira); await p.click('#todo'); ok(await p.isVisible('#fin'), `${id} no termina`); await p.click('#abre'); pisa.push(...await p.evaluate(mira));
      for (const m of await p.locator('[data-mag]').count() ? ['V', 'N'] : []) { await p.locator(`[data-mag="${m}"]`).last().click(); pisa.push(...(await p.evaluate(mira)).filter(t => /iagramas/.test(t)).map(t => m + ' ' + t)); }
      [...new Set(pisa)].forEach(t => mal.push(`${id} a ${w}px, ${t}`)); bien++;
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id} a ${w}px se desborda`);
      { const c = await p.evaluate(w => [...document.querySelectorAll(w === 1440 ? '.fig,.tab' : '.fig')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.closest('.hecho,#mesa,.izq')?.querySelector('summary b,h2')?.textContent), w); ok(!c.length, `${id} a ${w}px: se corta algo en ${c}`); }
      { const q = await p.evaluate(() => [...document.querySelectorAll('#dibujo .tq')].map(e => e.textContent.replace(/[\u00a0\u200b]/g, ' '))); ok(q.every(t => / = [\d,]+ kN\/m/.test(t)), `${id} a ${w}px: carga sin valor en el enunciado: ${q}`); }
      ok(!await p.evaluate(() => /undefined|NaN|\[object|⟦|⟧|no da(n)? momento/.test(document.querySelector('main').textContent)), `${id}: texto roto`);
      ok(await p.evaluate(() => document.querySelectorAll('.hecho .mpt').length > 1), `${id}: faltan monigotes`); }
    await p.close(); });
  // el recorrido con el botón principal: siempre a la vista, sin saltos y sin adelantar resultados
  for (const id of IDS) tareas.push(async () => { const p = await nueva(1440, 'light'); await abre(p, id); let n = 0;
    for (; n < 80 && await p.isEnabled('#sig'); n++) {
      const antes = await lista(p), a = await p.evaluate(adelanta, [...antes, ...({ mastil: ['T'], 'portico-polea': ['T'], '2000-colgada': n > 22 ? ['TCD', 'TDE', 'Dx', 'Dy'] : [] }[id] || [])]); // en el mástil, T es un dato; en 2000, los resultados de la polea no van a la lista
      ok(!a.length, `${id} tras ${n} pulsaciones se adelanta ${a}`);
      const z = await p.evaluate(() => { const num = t => (t.match(/\d+(,\d+)?/) || [''])[0], de = s => [...document.querySelectorAll(s)].map(e => e.textContent.replace(/\u00a0/g, ' ')), L = de('#res li b').map(t => num(t.split('=')[1])); return document.querySelector('#dibujo .cro') || !document.querySelector('#dibujo .cb') ? de('#dibujo .tk,#dibujo .tx').map(num).filter(v => !L.includes(v)) : []; });
      ok(!z.length, `${id} tras ${n} pulsaciones, el enunciado enseña ${z}`);
      const nombre = await p.textContent('#sig'), t0 = await p.evaluate(() => document.querySelector('#mesa h2')?.textContent), y0 = await p.evaluate(() => document.querySelector('#mesa').getBoundingClientRect().top);
      await p.click('#sig');
      const r = await p.evaluate(() => { const q = s => document.querySelector(s).getBoundingClientRect(), f = [...document.querySelectorAll('.fila')].at(-1)?.getBoundingClientRect(); return { b: q('#sig'), m: q('#mesa').top, techo: q('.gie').bottom > 0 && getComputedStyle(document.querySelector('.gie')).position === 'sticky' ? q('.gie').bottom : 0, f: f && f.bottom, ft: f && f.top, barra: q('#barra').top, h: document.querySelector('#mesa h2')?.textContent, alto: innerHeight, fin: document.documentElement.scrollHeight - innerHeight - scrollY }; });
      ok(r.b.top > 0 && r.b.bottom <= r.alto, `${id}, «${nombre}»: el botón se va de la vista`);
      if (r.h !== t0) ok(r.m >= r.techo - 1 && r.m < r.alto * 0.4, `${id}, «${nombre}»: el paso nuevo no empieza a la vista (${r.m})`);
      else ok(Math.abs(r.m - y0) < 2 || (r.f && (r.f <= r.barra + 1 || Math.abs(r.ft - r.techo - 12) < 2)), `${id}, «${nombre}»: la página salta de ${y0} a ${r.m}`);
      ok(await p.evaluate(() => [...document.querySelectorAll('#mesa .fig,#mesa .tab,.izq .fig')].every(e => e.scrollWidth <= e.clientWidth + 1)), `${id}, «${nombre}», ${n}: se corta un dibujo`);
      ok((await lista(p)).length - antes.length <= 2, `${id}, «${nombre}»: aparecen varios resultados a la vez`); }
    ok(await p.isVisible('#fin'), `${id}: el recorrido no termina`);
    const k = await lista(p); await p.reload(); ok((await lista(p)).join() === k.join(), id + ' no recuerda los pasos');
    // deshacer hasta el principio
    let j = 0; for (; j < 90 && await p.isEnabled('#atras'); j++) await p.click('#atras'); ok(j < 90 && !(await lista(p)).length, `${id}: deshacer no llega al principio (${await lista(p)})`);
    const q = await p.locator('#pide option').count(); for (let i = 1; i < q; i++) { if (await p.isEnabled('#cero')) await p.click('#cero'); await p.selectOption('#pide', { index: i }); await p.click('#todo'); ok((await p.textContent('#fin')).includes('pregunta'), `${id} pregunta ${i}`); }
    await p.close(); });
  await junta1();
  // elegir en el dibujo: todas las opciones, con su recuento, y cambiar en cualquier momento
  const N = { 1984: 5, 2023: 3, 1996: 9, 2025: 5, 2020: 6, 2022: 6, '2007-celosia': 5, soporte: 4, '1988-arco': 9, '1984-carrito': 3, 1985: 3, 1988: 4, '1984-puente': 4, 2000: 2, '2002-a': 4, '2002-quebrada': 3, 2006: 3, '2007-rotula': 3, 2024: 2, '2024-control': 3, 'portico-polea': 2, mastil: 3, 2005: 5, 2017: 6, '2000-colgada': 5, 2015: 7, '2024-celosia': 9, 'dos-celosias': 11 };
  for (const [w, tema] of [[1440, 'light'], [768, 'dark'], [390, 'light']]) for (const id of IDS) tareas.push(async () => { const p = await nueva(w, tema); await abre(p, id); if (['2025', 'dos-celosias'].includes(id)) { await p.click('#sig'); await p.click('#sig'); }
    const ids = await p.locator('.op').evaluateAll(l => l.map(e => e.dataset.parte)); ok(ids.length === N[id] && new Set(ids).size === N[id], `${id} a ${w}px: opciones ${ids}`);
    let resueltas = 0; for (let n = 0; n < 60 && await p.isEnabled('#sig') && resueltas < 9; n++) { if (await p.locator('.op').count()) { resueltas++; (await p.evaluate(mira)).filter(t => /aíslas/.test(t)).forEach(t => mal.push(`${id} a ${w}px, elección ${resueltas}, ${t}`)); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id} a ${w}px: la elección se desborda`);
      ok(await p.evaluate(() => [...document.querySelectorAll('#mesa .fig')].every(e => e.scrollWidth <= e.clientWidth + 1)), `${id} a ${w}px: se corta un dibujo de la elección`);
      const z = await p.evaluate(() => { const l = [...document.querySelectorAll('.op .car')].map(e => e.getBoundingClientRect()); return l.some((a, i) => a.height < 40 || l.slice(i + 1).some(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)); }); ok(!z, `${id} a ${w}px, elección ${resueltas}: etiquetas pequeñas o pisadas`);
      const saben = await lista(p), t = await p.locator('.op').evaluateAll(l => l.map(e => e.getAttribute('aria-label').replace(/ /g, ''))); ok(!t.some(x => (x.match(/\((.*)\)/)?.[1] || '').split(',').some(i => saben.includes(i))), `${id}: una opción cuenta como incógnita algo conocido`); }
      await p.click('#sig'); }
    for (const S of w === 1440 ? ids : []) { await abre(p, id); if (['2025', 'dos-celosias'].includes(id)) { await p.click('#sig'); await p.click('#sig'); } await p.focus(`[data-parte="${S}"]`); await p.keyboard.press('Enter'); ok(await p.locator('[data-ec]').count() > 0 && await p.isVisible('#otra'), `${id}: ${S} con el teclado`); }
    await p.close(); });
  await junta1();
  if (con('2025')) tareas.push(async () => { const p = await nueva(1440, 'light'), c = (...s) => s.reduce((a, x) => a.then(() => p.click(x)), Promise.resolve()), op = i => `[data-parte="${i}"] .car`, h = () => p.textContent('#mesa h2'); await abre(p, '2025'); await c('#sig', '#sig', op('portico'), '#otra'); ok(/^Elige subestructura/.test(await h()) && await p.locator('.op.sel').count() === 1, 'se cambia antes de ver ecuaciones');
    await c('#vuelve', '[data-ec="portico:Fx"]', '#paso1'); ok(await p.locator('.op').count() === 5, 'y después de verlas'); await c(op('portico')); ok(await p.locator('.fila').count() === 1, 'si se vuelve a lo mismo, siguen a la vista'); await c('#otra', '#atras'); ok(await p.locator('.fila').count() === 1, 'Deshacer cierra el cambio');
    await c('#otra', op('cable'), '[data-ec="cable:M:E"]', '#sig'); const k = await lista(p); ok(k.length === 1, 'se resuelve en el cable'); await c('#otra'); ok(/Cable ABCDE: 2 incógnitas/.test(await p.getAttribute('[data-parte="cable"]', 'aria-label')), 'el recuento se actualiza'); await c(op('portico')); ok((await lista(p)).join() === k.join() && await p.locator('.hecho').count() === 2, 'lo resuelto no se pierde');
    await c('#otra', op('cable')); ok(await h() === 'Cable ABCDE' && await p.locator('.fila .res').count() === 1, 'al volver al cable sigue lo resuelto'); await c('#todo'); ok(await p.isVisible('#fin'), 'y se termina'); await p.close(); });
  // cable con la flecha conocida: del cable completo se sigue por cualquiera de los dos lados del punto C
  if (con('2017')) tareas.push(async () => { const p = await nueva(1440, 'light'), c = (...s) => s.reduce((a, x) => a.then(() => p.click(x)), Promise.resolve()), mesa = () => p.textContent('#mesa');
    for (const [e, lado] of [['E', 'izq'], ['E', 'der'], ['A', 'der'], ['A', 'izq']]) { const n = `2017, ΣM_${e} y parte ${lado}`; await abre(p, '2017');
      await c('[data-parte="cable"] .car', '[data-ec="cable:Fy"]', '[data-ec="cable:M:C"]'); ok(/solo da 2 ecuaciones independientes.*corta el cable en C.*un solo lado/.test(await mesa()) && /entran los dos lados/.test(await mesa()), `${n}: no dice qué ecuación falta`);
      await c(`[data-ec="cable:M:${e}"]`); ok(/^Despeja /.test(await p.textContent('#sig')), `${n}: no deja despejar`); await c('#sig'); ok(/Corta el cable en C/.test(await p.textContent('#sig')), `${n}: no lleva al corte`);
      await c('#otra', `[data-parte="cable-${lado}"] .car`, `[data-ec="cable-${lado}:M:C"]`); ok(/^(Despeja|Resuelve)/.test(await p.textContent('#sig')), `${n}: el lado no tiene salida`);
      let i = 0; for (; i < 12 && !(await lista(p)).includes('Hc'); i++) await c('#sig'); ok(i < 12, `${n}: no se obtiene H_c`); ok(!/undefined|NaN|⟦/.test(await mesa()), `${n}: texto roto`); (await p.evaluate(mira)).forEach(t => mal.push(`${n}: ${t}`)); await c('#todo'); ok(await p.isVisible('#fin'), `${n}: no termina`); }
    await p.close(); });
  // 1985: recuento de ecuaciones útiles al volver a la misma subestructura, y una ecuación ya usada no es una comprobación
  if (con('1985')) tareas.push(async () => { const p = await nueva(1440, 'light'), c = (...s) => s.reduce((a, x) => a.then(() => p.click(x)), Promise.resolve()), mesa = () => p.textContent('#mesa'), op = i => p.getAttribute(`[data-parte="${i}"]`, 'aria-label'); await abre(p, '1985');
    ok(/4 incógnitas.*, 3 ecuaciones$/.test(await op('viga')), '1985: recuento al empezar'); await c('[data-parte="viga"] .car', '[data-ec="viga:Fx"]', '#sig', '#otra'); ok(/3 incógnitas.*, quedan 2 ecuaciones útiles$/.test(await op('viga')), '1985: recuento tras el despeje: ' + await op('viga'));
    await c('[data-parte="viga"] .car'); ok(/Tiene 3 incógnitas.*solo quedan 2 ecuaciones útiles.*ΣFx ya se ha usado/.test(await mesa()), '1985: mensaje al volver a la viga: ' + (await p.locator('#mesa .ver').allTextContents())); ok(await p.locator('.fila .res').count() === 1, '1985: al volver sigue el despeje');
    await c('#otra', '[data-parte="barra"] .car', '[data-ec="barra:Fx"]', '#sig', '#otra', '[data-parte="viga"] .car', '[data-ec="viga:Fx"]'); ok(/ya se ha usado.*ni sirve para comprobar/.test(await mesa()), '1985: la ecuación usada se da como comprobación'); await c('#todo'); ok(await p.isVisible('#fin'), '1985: termina');
    await c('#abre'); const t = await p.textContent('#hechos'); ok(/operaciones son correctas/.test(t) && !/reacciones son correctas/.test(t) && /no en el planteamiento/.test(t), '1985: alcance de la comprobación'); await p.close(); });
  // recorridos al azar, con despejes: todo lo resuelto se puede desplegar y ningún texto se rompe
  const { ejercicios, monta } = await import('./comun.mjs');
  for (const id of IDS) tareas.push(async () => { const { ej, sol, R } = monta(ejercicios.find(e => e.id === id)), todas = sol.lista.flatMap(S => R.posibles(S)).map(q => q.id), p = await nueva(1440, 'light'); let sem = 31, texto = ''; const azar = n => (sem = (sem * 16807) % 2147483647) % n; p.on('pageerror', e => mal.push(`${id} con ${texto}: ${e.message}`)); await abre(p, id);
    for (let n = 0; n < 8; n++) { let ids = []; for (let i = 0; i < 7; i++) { const s = R.rehacer(ids), una = todas.filter(q => R.plantear(q, s).tipo === 'resuelve'), dos = todas.filter(q => R.plantear(q, s).tipo === 'dos' && R.socia(q, s)), q = dos.length && (azar(3) || !una.length) ? dos[azar(dos.length)] + '~' : una[azar(una.length)]; if (!q) break; ids.push(q); }
      ids = R.completar(ids, ej.camino, [...new Set(ej.preguntas.flatMap(q => q.pide || []))]); texto = ids.join(' '); await p.evaluate(([k, v]) => localStorage.setItem(k, v), ['compuestas.pasos.' + id, JSON.stringify(ids)]); await p.reload(); await p.click('#abre');
      const t = await p.textContent('#hechos'), G = ids.filter((x, i) => !i || x.split(':')[0] !== ids[i - 1].split(':')[0]).length; ok(await p.locator('.hecho[open]').count() === G && !/undefined|NaN|\[object|⟦|⟧/.test(t), `${id}: no se despliega con ${texto}`); }
    await p.close(); });
  // encabezado y pie comunes: imágenes, modo oscuro recordado, nada tapado por la banda fija
  if (con('1984')) for (const w of [1440, 1280, 768, 390]) tareas.push(async () => { const p = await nueva(w, 'light'); await abre(p, '1984'); const n = `encabezado a ${w}px`;
    ok(await p.evaluate(() => scrollY === 0), `${n}: la página no se abre arriba`); ok(await p.evaluate(() => document.querySelector('.lg').firstElementChild.matches('a.ir-apps[href="https://pepe-vazquez.github.io/apps/"]:not([target])') && document.querySelector('.ir-apps').getBoundingClientRect().height === 52 && new Set([...document.querySelector('.lg').children].map(e => e.getBoundingClientRect().top)).size === 1 && [...document.images].length === 4 && [...document.images].every(i => i.naturalWidth > 0 && i.alt)), `${n}: falta un logotipo o el icono de vuelta`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n}: se desborda`); ok(!!await p.locator('link[rel=icon]').count(), `${n}: sin favicon`);
    const t = () => p.textContent('#thm span'), f = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor); ok(await t() === 'Modo oscuro' && await f() === 'rgb(255, 255, 255)', `${n}: empieza en claro`); await p.click('#thm'); ok(await t() === 'Modo claro' && await f() === 'rgb(18, 20, 23)', `${n}: no pasa a oscuro`); await p.reload(); ok(await f() === 'rgb(18, 20, 23)', `${n}: no recuerda el modo`);
    await p.click('#sig'); ok(await p.evaluate(() => { const g = document.querySelector('.gie').getBoundingClientRect(), h = document.querySelector('#mesa h2').getBoundingClientRect(); return h.top >= g.bottom; }), `${n}: la banda tapa el paso`);
    await p.close(); });
  // elecciones propias
  if (con('1984')) tareas.push(async () => { const p = await nueva(1440, 'light'), c = (...s) => s.reduce((a, x) => a.then(() => p.click(x)), Promise.resolve()), mesa = () => p.textContent('#mesa'), filas = () => p.locator('.fila').count(); await abre(p, '1984');
    await c('[data-parte="completa"] .car'); ok(/6 incógnitas.*solo 3 ecuaciones.*no se puede resolver por completo.*Conviene aislar antes la viga AB/.test(await mesa()), 'parte con demasiadas incógnitas');
    await c('[data-ec="completa:Fx"]', '[data-ec="completa:Fy"]', '[data-ec="completa:M:A"]'); ok(await filas() === 3, 'se acumulan tres ecuaciones'); await c('[data-ec="completa:Fy"]'); ok(await filas() === 2 && await p.getAttribute('[data-ec="completa:Fy"]', 'aria-pressed') === 'false', 'otra pulsación la oculta');
    ok(!await p.locator('#mesa .res').count(), 'ecuaciones a la vista sin resultado'); await c('#sig'); ok((await p.textContent('#mesa h2')) === 'Viga AB', 'el botón lleva a la parte que conviene'); ok(/Buena elección: tiene 3 incógnitas/.test(await mesa()), 'parte acertada');
    await c('[data-ec="viga:Fy"]'); ok(/tiene 2 incógnitas.*otra ecuación con una sola incógnita/.test(await mesa()), 'ecuación con dos incógnitas'); await c('[data-ec="viga:M:C"]'); ok(/También vale\. Ax y T pasan por C y no generan momento\. Solo queda Ay/.test(await mesa()), 'otra ecuación válida');
    await c('#sig'); ok((await lista(p)).join() === 'Ay', 'se resuelve la elegida'); await c('#sig'); ok((await lista(p)).join() === 'Ay,T', 'y con ella, ΣFy'); await c('#otra', '[data-parte="nudo-E"] .car', '[data-ec="nudo-E:Fy"]', '[data-ec="nudo-E:Fx"]'); ok(/juntas, sí, por sustitución/.test(await mesa()), 'pareja para sustituir');
    await c('#sig'); const s = (await p.textContent('.sus')).replace(/\u00a0/g, ' '); ok(await p.locator('.sus>li').count() === 5 && /NEF · cos 45° = NDE · cos 45°/.test(s) && /NEF = NDE/.test(s) && /−127,28 kN/.test(s), 'sustitución desarrollada'); ok(await p.locator('.sus mark').count() === 1, 'se señala lo que se sustituye'); ok(await p.locator('#mesa .lam svg').count() === 2, 'los dos esquemas de la sustitución');
    await c('#todo'); ok(await p.isVisible('#fin'), 'y se termina'); await c('#abre'); await p.evaluate(() => scrollTo(0, document.querySelector('main').offsetHeight * 0.6)); ok(await p.evaluate(() => { const r = document.querySelector('#dibujo svg').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), 'el enunciado se pierde al bajar');
    await abre(p, '2025'); await c('#sig', '#sig', '[data-parte="portico"] .car'); ok(/no se puede resolver por completo/.test(await mesa()), 'pórtico de 2025 antes de tiempo');
    // proyecciones y brazos en los tramos inclinados
    await abre(p, '2023'); await c('#todo', '#atras', '#atras', '#atras'); const g = (await p.textContent('#mesa svg')).replace(/[\u200b\u00a0]/g, ' '); ok(/Ay *· sen α/.test(g) && /Ay *· cos α/.test(g) && /x · cos α/.test(g) && /α = 33,69°/.test(g), 'proyecciones del tramo AB: ' + g); ok(await p.locator('#mesa .mpt').count() === 1, 'monigote en el tramo');
    await p.close(); });
  if (con('2025')) tareas.push(async () => { const q = await nueva(390, 'light'); await abre(q, '2025'); await q.click('#todo'); await q.click('#ver'); ok(await q.isVisible('#flota svg'), 'enunciado en el móvil'); await q.click('#ver'); ok(!await q.isVisible('#flota'), 'se cierra');
    const an = () => q.evaluate(() => document.querySelector('#dibujo svg').getBoundingClientRect().width), a0 = await an(); await q.click('#dibujo [data-ampliar]'); ok(await an() > a0 * 1.3, 'el dibujo se amplía'); ok(await q.evaluate(() => { const d = document.querySelector('#dibujo'); return d.scrollWidth > d.clientWidth && document.documentElement.scrollWidth <= innerWidth; }), 'ampliado se recorre de lado'); await q.click('#dibujo [data-ampliar]'); ok(await an() === a0, 'vuelve a verse entero');
    ok(await q.evaluate(() => { const r = [...document.querySelectorAll('#barra .btn')].map(e => e.getBoundingClientRect()); return r.every((a, i) => a.left >= 0 && a.right <= innerWidth && r.slice(i + 1).every(z => z.left >= a.right - 1)); }), 'botones del móvil'); await q.close(); });
  // grupos de exámenes, sustitución entre dos subestructuras y momentos de empotramiento
  if (con('2006')) tareas.push(async () => { const p = await nueva(1440, 'light'), c = (...s) => s.reduce((a, x) => a.then(() => p.click(x)), Promise.resolve()); await abre(p, '1984');
    const vistos = []; for (const g of await p.locator('[data-grupo]').evaluateAll(l => l.map(e => e.dataset.grupo))) { await c(`[data-grupo="${g}"]`); vistos.push(...await p.locator('[data-ej]').evaluateAll(l => l.filter(e => e.getClientRects().length).map(e => e.dataset.ej))); }
    ok(vistos.sort().join() === [...TODOS].sort().join(), 'los grupos enseñan ' + vistos);
    for (const [id, a, b, da] of [['2006', 'der:M:G', 'completa:M:A', 'Jy,Jx'], ['2006', 'completa:M:A', 'der:M:G', 'Jy,Jx'], ['2006', 'izq:M:G', 'completa:M:J', 'Ay,Ax'], ['2007-celosia', 'celosia:M:C', 'completa:M:A', 'Iy,Ix']]) {
      const abreEc = async e => { const [S] = e.split(':'); if (await p.locator('#otra').isVisible()) await c('#otra'); await c(`[data-parte="${S}"] .car`, `[data-ec="${e}"]`); };
      await abre(p, id); await abreEc(a); ok(!(await lista(p)).length, `${id} ${a}: sin resultados todavía`); ok(/^Despeja /.test(await p.textContent('#sig')), `${id} ${a}: se ofrece despejar`); await c('#sig'); await abreEc(b); await c('#sig'); const l = await lista(p); ok(da.split(',').every(i => l.includes(i)) && l.length === 2, `${id}, ${a} con ${b}: da ${l}`);
      await c('#todo'); ok(await p.isVisible('#fin') && !await p.isVisible('#fallo'), `${id}, ${a}: se termina`); }
    await abre(p, '2020'); await c('#todo'); const t = (await p.textContent('#res')).replace(/[\u00a0\u200b]/g, ' '); ok(/MA = 25 kN·m/.test(t) && /MK = −36 kN·m/.test(t) && !/M[AK] = [−\d,]+ kN(?!·m)/.test(t), 'unidades de los momentos: ' + t); await p.close(); });
  await junta1(); await b.close(); console.log(`Navegador: ${bien} comprobaciones bien, ${mal.length} mal`); mal.slice(0, 60).forEach(t => console.log('  ✗', t)); process.exitCode = mal.length ? 1 : 0;
})();

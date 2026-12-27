// Ventana de la aplicación. Guarda qué ejercicio, qué se resuelve, la lista de
// ecuaciones resueltas y qué se está mirando; lo demás se genera a partir de ahí.
// El recorrido es uno solo y siempre en el mismo sitio: parte, ecuación, resultado.
import ejercicios from './ejercicios/indice.js';
import { preparar } from './modelo/estructura.js';
import { solidos } from './didactica/solidos.js';
import { crearResolucion } from './didactica/resolucion.js';
import { crearLeyes } from './didactica/leyes.js';
import { tramosCable } from './didactica/cable.js';
import { contrastar } from './contraste.js';
import { estructura, solidoLibre } from './dibujo/esquema.js';
import { despiece, figuras } from './dibujo/despiece.js';
import { axiles } from './dibujo/resultados.js';
import { html, esc } from './dibujo/svg.js';
import { fmt, unidadDe } from './comun/numeros.js';
import { alCambiar, iniciarIdiomas, t } from './i18n.js';
import { enIdioma } from './textos/ejercicios.js';
import * as tx from './textos/es.js';
import { despejada, mayus, nombreParte, planteada, porque, resuelta, sinCero, sustitucion, sustituida, sustituidasEn } from './vista/ecuaciones.js';
import { extras as crearExtras } from './vista/extras.js';
import { ampliar, escuchaAmpliar, figura } from './vista/figura.js';
import { iniciarTema } from './vista/tema.js';
import { iniciarTeoria } from './vista/teoria.js';

const memoria = { lee: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, pon: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin memoria */ } } };
const limpio = id => id.replace('~', ''), esExtra = x => x[0] === '@', solidoDe = id => limpio(id).split(':')[0];

export function iniciar(raiz, { motor = null } = {}) {
  const $ = s => raiz.querySelector(s), modelos = new Map(), plegados = new Map();
  const abre = id => {
    if (!modelos.has(id)) {
      const o = ejercicios.find(e => e.id === id), ej = enIdioma(o), m = preparar(ej), sol = solidos(m), R = crearResolucion(m, sol), L = crearLeyes(m, sol);
      sol.lista.forEach(S => { S.art = (ej.partes || []).find(p => p.id === S.id)?.art; });
      let comp = null; if (motor) try { comp = motor(m); } catch { comp = null; }
      const v = R.rehacer(ej.camino).valores; // valores finales por el camino de clase; solo sirven para saber qué hace falta
      if (!plegados.has(id)) plegados.set(id, new Set());
      const portico = /pórtico/i.test([o.titulo, o.enunciado, ...o.preguntas.map(z => z.texto), ...(o.partes || []).map(z => z.nombre)].join(' '));
      modelos.set(id, { ej, m, sol, R, L, comp, portico, abiertos: plegados.get(id), todos: v, fin: i => (v.has(i) ? v.get(i) : null) });
    }
    return modelos.get(id);
  };
  // pasos: ecuaciones resueltas («~»: deja una incógnita en función de otra) y, con «@», los resultados ya vistos.
  // desde: dónde empieza lo que hay en la mesa; lo anterior queda recogido encima.
  // parte, vistas y activa: lo que está aislado, ecuaciones a la vista y la que se dibuja.
  // vuelta: pasos que había al volver a la misma subestructura.
  // eligiendo: se ha vuelto al dibujo para cambiar, sin soltar todavía lo aislado.
  const est = { id: ejercicios[0].id, pasos: [], desde: 0, pregunta: 'todo', parte: null, vistas: [], activa: null, eligiendo: false, vuelta: 0 };
  const dir = decodeURIComponent(location.hash.slice(1)); if (ejercicios.some(e => e.id === dir)) est.id = dir;
  let M = abre(est.id); const clave = () => 'compuestas.pasos.' + est.id;
  const vacia = () => { est.parte = est.activa = null; est.vistas = []; est.eligiendo = false; est.vuelta = 0; };
  const recupera = () => { const p = memoria.lee(clave()); est.pasos = Array.isArray(p) && p.every(x => typeof x === 'string' && valido(x)) ? p : []; est.desde = est.pasos.length; vacia(); };

  // --- qué se pide y qué falta ---
  const estado = (l = est.pasos) => M.R.rehacer(l.filter(p => !esExtra(p)));
  const val = e => i => (e.valores.has(i) ? e.valores.get(i) : null);
  const leyIncs = q => [...new Set((q.leyes || []).flatMap(t => M.L.necesita(t, M.fin)))];
  const pideDe = q => [...new Set([...(q.pide || []), ...leyIncs(q), ...(q.necesita || []), ...(q.cable ? ['H_c', ...M.m.pieza(q.cable).puntos.filter((k, i, l) => !i || (M.m.pieza(q.cable).bajo && i === l.length - 1)).map(k => `V_${k}`)] : [])])];
  const extras = q => [...(q.inicial ? ['@inicial'] : []), ...(q.final ? ['@final'] : []), ...['bajo', 'cable', 'polea', 'tension', 'descenso'].filter(t => q[t]).map(t => `@${t}:${q[t]}`), ...(q.nulas ? ['@nulas:' + q.id] : []), ...(q.leyes || []).map(t => '@ley:' + t), ...(q.leyes ? ['@dia:' + q.id] : [])];
  const activas = () => (est.pregunta === 'todo' ? M.ej.preguntas : M.ej.preguntas.filter(q => q.id === est.pregunta));
  const valido = x => { try { if (esExtra(x)) return M.ej.preguntas.some(q => extras(q).includes(x)); const [s, t, c] = limpio(x).split(':'), S = M.sol.por(s); return !!S && (t === 'M' ? S.centros.includes(c) : ['Fx', 'Fy'].includes(t)); } catch { return false; } };
  /** Antes de cortar el cable por su punto más bajo hay que saber dónde está. */
  const previo = (id, lista = est.pasos) => { const q = M.ej.preguntas.find(z => z.bajo), x = q && '@bajo:' + q.bajo; return x && M.sol.por(solidoDe(id)).tipo === 'corte-cable' && !lista.includes(x) ? x : null; };
  /** Lo que sigue en el camino de clase para lo que se está resolviendo. */
  function pendiente(lista = est.pasos) {
    const e = estado(lista), qs = activas(), ini = qs.flatMap(extras).find(x => (x === '@inicial' || x.startsWith('@bajo')) && !lista.includes(x)); if (ini) return ini;
    if (est.pregunta === 'todo') { const n = M.R.siguiente(e, M.ej.camino, [...new Set(qs.flatMap(pideDe))]); if (n) return previo(n, lista) || n; }
    else for (const q of qs) { const n = M.R.siguiente(e, M.ej.camino, pideDe(q)); if (n) return previo(n, lista) || n; }
    return qs.flatMap(extras).find(x => !lista.includes(x)) || null;
  }
  const listo = (q, e) => pideDe(q).every(i => e.valores.has(i)) && extras(q).every(x => est.pasos.includes(x));
  const nombreExtra = x => tx.resultado(...x.slice(1).split(':'));
  const deClase = id => M.ej.camino.some(c => limpio(c) === limpio(id));

  // --- medidas de los dibujos ---
  const hueco = () => ($('#mesa').clientWidth || 700) - 36, ancho = () => Math.max(300, Math.min(560, hueco() >= 664 ? hueco() * 0.52 : hueco())), anchoT = () => Math.max(300, Math.min(880, hueco()));
  const fig = (o, sitio = ancho() * 0.94) => figura(o, sitio);

  function izquierda(e) {
    const forma = M.forma, w = Math.max(300, Math.min(640, $('#dibujo').clientWidth || 640)), cab = forma && M.m.cables[0], comp = M.sol.por('completa');
    const gr = est.grupo || M.ej.grupo;
    $('#grupos').innerHTML = Object.entries(tx.grupos()).map(([k, s]) => { const n = ejercicios.filter(x => x.grupo === k).length; return `<button type="button" role="tab" class="gr" aria-selected="${k === gr}" data-grupo="${k}">${s} <small>${n}</small></button>`; }).join('');
    $('#ejs').innerHTML = ejercicios.filter(x => x.grupo === gr).map(x => abre(x.id).ej).map(x => `<button type="button" role="radio" class="ej" aria-checked="${x.id === est.id}" data-ej="${x.id}"><span class="mini" aria-hidden="true">${estructura(abre(x.id).m, { ancho: 128, mini: true }).svg}</span><span><b>${esc(x.titulo.split(' · ')[0])}</b><small>${esc(x.resumen)}</small></span></button>`).join('');
    $('#tit').textContent = M.ej.titulo; $('#enu').textContent = M.ej.enunciado;
    const res = vs => ({ fuerzas: comp.fuerzas, valores: vs, axiles: axiles(M.m, M.sol, vs, cab && tramosCable(M.m, cab.id, i => vs.get(i)).filas) }), rs = res(e.valores);
    const marco = estructura(M.m, { ancho: w, forma, res: res(M.todos) }); // los valores finales solo fijan el tamaño del dibujo
    const dib = estructura(M.m, { forma, res: rs, marco }); $('#dibujo').innerHTML = dib.svg + ampliar(dib) + (M.m.formaLibre && !forma ? `<p class="pie">${t('El cable se dibuja a trazos porque su forma todavía no se conoce.')}</p>` : '');
    $('#res').innerHTML = !e.valores.size ? `<p class="pie">${t('Aquí irán apareciendo los resultados a medida que los obtengas.')}</p>`
      : `<h3>${t('Resultados')}</h3><ul>${[...e.valores].map(([i, x]) => { const d = M.sol.inc.get(i); return `<li><b>${html(`${i} = ${fmt(x)}${x ? ' ' + unidadDe(i) : ''}`)}</b> <small class="${d.tipo === 'axil' ? (x > 0 ? 'tra' : x < 0 ? 'com' : '') : ''}">${tx.estado(d, x)}</small></li>`; }).join('')}</ul><p class="pie">${M.ej.apoyos.some(a => /empot|guia/.test(a.tipo)) ? t('Las flechas violetas son las reacciones en su sentido real, en kN, y los momentos, en kN·m.') : t('Las flechas violetas son las reacciones en su sentido real, en kN.')}${rs.axiles.length ? ' ' + t('Barras: <span class="tra">verde, tracción</span>; <span class="com">naranja rojizo, compresión</span>.') : ''}</p>`;
    for (const s of ['#dibujo', '#flota']) $(s).classList.remove('grande');
    $('#flota').innerHTML = $('#dibujo').innerHTML + $('#res').innerHTML;
    $('#pide').innerHTML = [['todo', t('Todo el ejercicio')], ...M.ej.preguntas.map(q => [q.id, `${q.id}) ${q.texto}`])].map(([id, s]) => `<option value="${id}" ${est.pregunta === id ? 'selected' : ''}>${esc(s)}${(id === 'todo' ? M.ej.preguntas : M.ej.preguntas.filter(z => z.id === id)).every(z => listo(z, e)) ? ` (${t('resuelto')})` : ''}</option>`).join('');
  }

  // --- lo ya resuelto, recogido por partes ---
  /** Agrupa las ecuaciones seguidas de una misma parte. n: pasos anteriores a cada grupo. */
  function grupos(lista) {
    const g = []; lista.forEach((x, i) => { const u = g.at(-1); if (!esExtra(x) && u && u.s === solidoDe(x)) u.ids.push(x); else g.push({ s: esExtra(x) ? null : solidoDe(x), x, ids: [x], n: i }); }); return g;
  }
  /** Dos ecuaciones que se combinan: de la primera se despeja una incógnita que se sustituye en la segunda. */
  const juntas = ([a, b]) => b.arrastra?.length > 0 && sustituidasEn([a], b).length > 0;
  /** Ecuaciones resueltas de un grupo: cada una con lo que se sabía antes; las de una sustitución, juntas. */
  function resueltas(ids, antes) {
    const out = []; for (let i = 0; i < ids.length; i++) { const e0 = estado([...antes, ...ids.slice(0, i)]), rel = estado([...antes, ...ids.slice(0, i + 1)]).pasos.at(-1).tipo === 'relacion', dos = rel && !e0.rel.size && i + 1 < ids.length && juntas(estado([...antes, ...ids.slice(0, i + 2)]).pasos.slice(-2)), l = estado([...antes, ...ids.slice(0, i + (dos ? 2 : 1))]).pasos; out.push(dos ? { ids: [ids[i], ids[i + 1]], a: l.at(-2), b: l.at(-1), e0 } : { ids: [ids[i]], b: l.at(-1), e0, sola: rel, de: !rel && l.at(-1).arrastra.length ? e0.pasos.filter(p => p.tipo === 'relacion' && e0.rel.has(p.incognita)) : null }); if (dos) i++; } return out;
  }
  const texto = r => (r.a ? sustitucion(M, r.a, r.b) : r.sola ? despejada(M, r.b) : r.de ? sustituida(M, r.de, r.b, r.e0) : resuelta(M, r.b, r.e0)), titulo = r => (r.a ? t`${tx.lista([sinCero(r.a.titulo), sinCero(r.b.titulo)])}, por sustitución` : r.sola ? t`${sinCero(r.b.titulo)}: se despeja ${r.b.incognita}` : r.de && sustituidasEn(r.de, r.b).length ? t`${r.b.titulo}, con la sustitución` : r.b.titulo);
  const dibujo = (r, sitio = ancho() * (r.a ? 0.8 : 0.94)) => [r.a, r.b].filter(Boolean).map(p => fig(solidoLibre(M.m, p.e.solido, { ec: p.e, valor: val(r.e0), ancho: ancho() }), sitio)).join('');
  function recogido(e) {
    const G = grupos(est.pasos.slice(0, est.desde)), abiertos = G.filter((g, i) => M.abiertos.has('g' + i)).length;
    $('#hechos').innerHTML = G.map((g, i) => {
      const k = 'g' + i, ab = M.abiertos.has(k), S = g.s && M.sol.por(g.s), antes = est.pasos.slice(0, g.n), r = S && resueltas(g.ids, antes);
      const da = S ? r.flatMap(q => [q.sola ? q.b.despeje : `${q.b.incognita} = ${fmt(q.b.valor)}`, ...(q.a || q.de ? q.b.arrastra.map(z => `${z.inc} = ${fmt(z.valor)}`) : [])]).join(' · ') : '';
      const cuerpo = !ab ? '' : S ? `<p>${html(tx.seAisla(S))} ${html(tx.acciones(S, estado(antes), M.sol))}</p>${r.map(q => `<div class="dos paso"><div class="txt"><h4><span>${html(titulo(q))}</span></h4>${texto(q)}</div><div>${dibujo(q)}</div></div>`).join('')}` : cuerpoExtra(g.x, e);
      return `<li><details class="hecho" data-k="${k}" ${ab ? 'open' : ''}><summary><span class="n">${i + 1}</span><b>${html(S ? nombreParte(S) : mayus(tx.sinArticulo(nombreExtra(g.x))))}</b><span class="da">${html(da)}</span></summary>${cuerpo}</details></li>`;
    }).join('');
    $('#lista').hidden = !G.length; $('#abre').textContent = abiertos === G.length ? t('Pliega todo') : t('Despliega todo');
    return G.length;
  }

  // --- la mesa: siempre el paso en curso ---
  const mesaExtra = () => (est.desde < est.pasos.length && esExtra(est.pasos[est.desde]) ? est.pasos[est.desde] : null);
  const bloque = () => (mesaExtra() ? [] : est.pasos.slice(est.desde));
  let cuerpoExtra = () => '';
  /** Lo que hay sobre la mesa: ecuaciones a la vista, cuál se resuelve y cuáles se combinan. */
  function mirada(e) {
    const S = !est.eligiendo && est.parte && M.sol.por(est.parte), hechas = resueltas(bloque(), est.pasos.slice(0, est.desde)), ya = new Set(bloque().map(limpio)), libres = est.vistas.filter(i => !ya.has(i));
    const planes = libres.map(i => M.R.plantear(i, e)), pareja = M.R.pareja([...libres].sort((a, b) => M.ej.camino.includes(b + '~') - M.ej.camino.includes(a + '~')), e);
    return { S, hechas, ya, libres, planes, pareja: pareja && !planes.some(p => p.tipo === 'resuelve') ? pareja : null };
  }
  /** Ecuación con dos incógnitas que se combina con otra de una subestructura distinta y lleva hasta el final. */
  const sirveSola = (p, e, pasos = est.pasos) => { if (p.tipo !== 'dos' || !M.R.socia(p.id, e)) return false; const pide = [...new Set(activas().flatMap(pideDe))], l = M.R.completar([...pasos.filter(x => !esExtra(x)), p.id + '~'], M.ej.camino, pide), f = estado(l); return !f.rel.size && pide.every(i => f.valores.has(i)); };
  /** El botón principal: un solo gesto que siempre lleva al paso siguiente. */
  function accion(e, v) {
    const n = pendiente(), sig = n && (esExtra(n) ? { txt: t`Mira ${nombreExtra(n)}`, fn: () => muestraExtra(n) } : { txt: v.S ? t('Elige qué aislar') : t('Mira qué conviene aislar'), fn: () => (v.S ? otraParte() : elige(solidoDe(n))) });
    if (mesaExtra()) return !n ? null : esExtra(n) ? sig : { txt: t('Elige qué aislar'), fn: otraParte };
    if (!v.S) return sig && { ...sig, guia: n.startsWith('@bajo') ? t('Antes de cortar el cable hay que saber dónde está su punto más bajo.') : esExtra(n) ? t('Ya se conocen todas las fuerzas que hacen falta.') : t('Pulsa en el dibujo lo que quieras aislar. Si dudas, pulsa el botón.') };
    const r = v.planes.find(p => p.id === est.activa && p.tipo === 'resuelve') || v.planes.find(p => p.tipo === 'resuelve');
    if (r) return { txt: t`Resuelve ${sinCero(r.titulo)}`, fn: () => resuelve([r.id]), guia: t`Despeja ${r.incognita} en tu cuaderno y compruébalo.` };
    if (v.pareja) return { txt: t('Resuelve por sustitución'), fn: () => resuelve([v.pareja[0] + '~', v.pareja[1]]), guia: t('Las dos ecuaciones tienen las mismas dos incógnitas. Inténtalo antes en tu cuaderno.') };
    const sola = v.planes.find(p => p.id === est.activa && sirveSola(p, e)) || v.planes.find(p => sirveSola(p, e));
    if (sola) { const q = M.R.aplicar(sola.id, e, { relacionar: true }).paso; return { txt: t`Despeja ${q.incognita} en función de ${q.de}`, fn: () => resuelve([sola.id + '~']), guia: t`Después se sustituye en una ecuación ${tx.de(M.sol.por(solidoDe(M.R.socia(sola.id, e))))}.` }; }
    const lado = v.S.tipo === 'corte-cable' && !v.hechas.length && !v.libres.length && M.R.posibles(v.S).find(q => sirveSola(M.R.plantear(q.id, e), e)); // cualquiera de los dos lados del cable sirve
    if (lado) return { txt: t('Mira qué ecuación conviene'), fn: () => muestra(lado.id), guia: t('Pulsa una ecuación para verla y otra vez para ocultarla. Si dudas, pulsa el botón.') };
    if (n && !esExtra(n) && solidoDe(n) === est.parte) { const i = v.libres.includes(limpio(n)) ? limpio(M.ej.camino[M.ej.camino.indexOf(n) + 1]) : limpio(n);
      return { txt: v.hechas.length || v.libres.length ? t('Mira qué otra ecuación conviene') : t('Mira qué ecuación conviene'), fn: () => muestra(i), guia: t('Pulsa una ecuación para verla y otra vez para ocultarla. Si dudas, pulsa el botón.') }; }
    if (!n) return null;
    const C = !esExtra(n) && e.rel.size && M.sol.por(solidoDe(n)); if (C && C.tipo === 'corte-cable' && v.S.tipo === 'cable') return { txt: t`Corta el cable en ${C.corte.punto}`, fn: () => elige(C.id), guia: t`Falta una ecuación: ${tx.faltaCable(v.S.corteEn)}.` };
    return v.hechas.length || esExtra(n) ? { ...sig, guia: t('Aquí ya no hace falta nada más.') } : { txt: t('Mira qué conviene aislar'), fn: () => elige(solidoDe(n)), guia: tx.caminoSigue(M.sol.por(solidoDe(n))) };
  }
  function mesa(e, n0) {
    const x = mesaExtra(), v = mirada(e), a = accion(e, v), n = pendiente(), num = n0 + 1, S = v.S, falta = [...new Set(activas().flatMap(pideDe))].filter(i => !e.valores.has(i)), luego = activas().flatMap(extras).filter(q => !est.pasos.includes(q));
    const marcha = i => `<ol class="tres" aria-label="${t('Tiempos del paso')}">${[t('¿Qué conviene aislar?'), t('¿Qué ecuación conviene plantear?'), t('¿Cómo se resuelve?')].map((s, j) => `<li ${j === i ? 'aria-current="step"' : ''} class="${j < i ? 'si' : ''}">${j || !i ? s : `<button type="button" id="paso1" title="${t('Vuelve al dibujo para elegir')}">${s}</button>`}</li>`).join('')}</ol>`;
    let h = '', c = '';
    if (x) { h = mayus(tx.sinArticulo(nombreExtra(x))); c = cuerpoExtra(x, e); }
    else if (!n && !S && !est.eligiendo) { h = ''; c = ''; }
    else if (!S && !est.eligiendo && esExtra(n)) { const antes = n.startsWith('@bajo'); h = antes ? t('Antes de empezar') : t('Ecuaciones terminadas'); c = `<p>${antes ? t('Los dos extremos del cable no están a la misma altura. Antes de aislar nada, hay que saber a qué distancia queda el punto más bajo.') : t`Ya se conocen todas las fuerzas que hacen falta. Lo siguiente es ${html(nombreExtra(n))}.`}</p>`; }
    else if (!S) {
      const T = est.parte && M.sol.por(est.parte), w = anchoT(), F = figuras(M.m, M.sol), dos = $('#der').clientWidth >= 700, senala = w >= 560 && matchMedia('(hover:hover)').matches, dib = (f, o) => despiece(M.m, M.sol, f, { datos: q => ({ nombre: q.tipo === 'corte' || q.tipo === 'corte-cable' ? mayus(tx.lado(!/der$/.test(q.id))) : nombreParte(q), b: M.R.balance(q, e) }), elegida: est.parte, valor: senala ? val(e) : null, ...o });
      h = tx.elige(M.sol); c = `${marcha(0)}<p>${tx.comoElegir(M.sol)}${senala ? ' ' + tx.alSenalar() : ''}</p>${T ? `<p class="otra">${html(t`Ahora tienes ${tx.parte(T)}.`)} <button type="button" class="lnk" id="vuelve">${t('Sigue con esa elección')}</button></p>` : ''}${fig(dib(F[0], { ancho: Math.min(w, 860), breve: w < 560, altoMax: 290 }))}
        ${F.length > 1 ? `<div class="cortes">${F.slice(1).map(f => { const muchos = f.grupos.filter(q => q.S.tipo === 'nudo').length > 2, a = dos && !muchos && !(senala && !f.cable) ? (w - 20) / 2 : w, o = { altoMax: muchos || (senala && !f.cable) ? 230 : 150 }; let d = dib(f, { ...o, ancho: a, breve: a < 380 }); const sola = muchos || a === w || (d.estrecho && a < w); if (d.estrecho && a < w) d = dib(f, { ...o, ancho: w }); // si a media anchura no caben las fuerzas, va a todo el ancho
          return `<section${sola ? ' class="entera"' : ''}><h3>${html(f.titulo)}</h3>${fig(d)}</section>`; }).join('')}</div>` : ''}`;
    } else {
      // la elección se juzga con lo que se sabía al hacerla; si se ha vuelto a la misma subestructura, con lo que se sabía al volver
      const alElegir = est.pasos.slice(0, Math.max(est.desde, Math.min(est.vuelta, est.pasos.length)));
      const antes = estado(alElegir), cl = pendiente(alElegir), suya = !!cl && !esExtra(cl) && solidoDe(cl) === S.id, otra = cl && !esExtra(cl) && !suya ? M.sol.por(solidoDe(cl)) : null, previos = alElegir, sola = suya && !cl.endsWith('~') ? null : M.R.posibles(S).map(q => M.R.plantear(q.id, antes)).find(p => sirveSola(p, antes, previos)), J = tx.juzgaParte(S, M.R.balance(S, antes), suya, otra, sola, antes.rel);
      const ver = j => `<p class="ver ${j.bien ? 'si' : 'ojo'}">${html(j.texto)}</p>`, b = M.R.balance(S, e), filas = [];
      for (const r of v.hechas) if (r.ids.some(i => est.vistas.includes(limpio(i)))) filas.push([est.vistas.indexOf(limpio(r.ids.at(-1))), r.b.id, titulo(r), texto(r)]);
      for (const p of v.planes) filas.push([est.vistas.indexOf(p.id), p.id, p.titulo, `${planteada(p)}${v.pareja?.includes(p.id) ? '' : ver(tx.juzgaEcuacion(p, S, b, deClase(p.id), p.tipo === 'resuelve' ? porque(M, p, e) : '', sirveSola(p, e) && M.sol.por(solidoDe(M.R.socia(p.id, e))), e.rel, M.R.directa(p, e, M.ej.camino.map(limpio))))}`]);
      filas.sort((p, q) => p[0] - q[0]);
      const act = est.vistas.includes(est.activa) ? est.activa : null, hecha = v.hechas.find(r => r.ids.some(i => limpio(i) === act)), sitio = ancho() * (v.hechas.some(r => r.a) ? 0.8 : 0.94), dib = hecha ? dibujo(hecha, sitio) : fig(solidoLibre(M.m, S, { ec: act ? M.R.plantear(act, e).e : null, valor: val(e), ancho: ancho() }), sitio);
      h = nombreParte(S);
      c = `${marcha(!v.libres.length ? 1 : v.planes.some(p => p.tipo === 'resuelve' || sirveSola(p, e)) || v.pareja ? 2 : 1)}<p>${html(tx.seAisla(S))} ${html(tx.acciones(S, antes, M.sol))}</p>${ver(J)}
        <p class="lab">${t('Ecuaciones: pulsa para verla, y otra vez para ocultarla')}</p><div class="chips">${M.R.posibles(S).map(q => { const r = v.hechas.find(z => z.ids.some(i => limpio(i) === q.id)); return `<button type="button" class="chip ec" data-ec="${esc(q.id)}" aria-pressed="${est.vistas.includes(q.id)}">${html(q.tipo === 'M' ? `ΣM_${q.centro}` : q.tipo === 'Fx' ? 'ΣF_x' : 'ΣF_y')}${r ? `<small>${t('resuelta')}</small>` : ''}</button>`; }).join('')}</div>
        <div class="dos${v.hechas.some(r => r.a) ? ' ancha' : ''}"><div class="txt" id="filas">${filas.map(([, id, s, d]) => `<article class="fila" id="f-${esc(id)}"><h4><span>${html(s)}</span>${id !== act && !hecha?.ids.map(limpio).includes(id) ? `<button type="button" class="lnk" data-dib="${esc(id)}">${t('Mira el dibujo')}</button>` : ''}</h4>${d}</article>`).join('') || `<p class="hueco">${t('Todavía no hay ninguna ecuación a la vista.')}</p>`}${v.pareja ? ver({ bien: true, texto: t`Estas dos ecuaciones tienen las mismas dos incógnitas, ${tx.lista(v.planes.find(p => p.id === v.pareja[0]).incognitas)}. Sola, ninguna se puede resolver; juntas, sí, por sustitución.` }) : ''}</div><div class="lam">${dib}</div></div>${v.hechas.length ? `<p class="otra">${v.hechas.at(-1).sola ? S.tipo === 'cable' && b.inc.length - b.rango === 1 ? html(t`Falta una ecuación: ${tx.faltaCable(S.corteEn)}.`) : t`Falta sustituir ${html(v.hechas.at(-1).b.incognita)} en otra ecuación.` : b.inc.length ? mayus(b.inc.length === 1 ? t`${tx.en(S)} queda por conocer ${html(b.inc[0])}.` : t`${tx.en(S)} quedan por conocer ${html(tx.lista(b.inc))}.`) : html(mayus(t`${tx.en(S)} ya se conoce todo.`))}</p>` : ''}`;
    }
    const acabado = !n && !v.libres.length;
    $('#mesa').innerHTML = `${h ? `<header><span class="n">${num}</span><h2 tabindex="-1">${html(h)}</h2>${S ? '<button type="button" class="btn" id="otra">' + t('Cambia de elección') + '</button>' : ''}</header>${c}` : ''}${acabado ? `<p class="fin" id="fin">${est.pregunta === 'todo' ? t('El ejercicio está resuelto.') : t('La pregunta está resuelta.')} ${t('Arriba tienes todos los pasos: pulsa cualquiera para abrirlo.')}</p>` : ''}`;
    const f = [falta.length ? t`Por obtener: ${tx.lista(falta)}.` : '', luego.length ? t`Después: ${tx.lista([...new Set(resume(luego))])}.` : ''].filter(Boolean);
    $('#falta').innerHTML = html(f.join(' ')); $('#guia').innerHTML = html(a?.guia || (a || !acabado ? '' : t('No queda nada por resolver.')));
    $('#sig').innerHTML = html(a?.txt || t('Resuelto')); $('#sig').disabled = !a; $('#todo').disabled = !n; $('#atras').disabled = $('#cero').disabled = !est.pasos.length && !est.parte;
    haz = a?.fn || null;
  }
  const resume = l => { const z = l.filter(x => x.startsWith('@ley:')).map(x => x.slice(5)); return l.filter(x => !x.startsWith('@ley:') || x.slice(5) === z[0]).map(x => (x.startsWith('@ley:') && z.length > 1 ? t`los tramos ${tx.lista(z)}` : nombreExtra(x))); };

  // --- lo que se puede hacer ---
  let haz = null;
  const otraParte = () => { est.desde = est.pasos.length; vacia(); pinta({ nuevo: true }); };
  /** Vuelve al dibujo para cambiar. Lo resuelto se recoge; si solo se estaba mirando, se puede seguir donde se estaba. */
  const cambia = () => { if (bloque().length) return otraParte(); est.eligiendo = true; pinta({ nuevo: true }); };
  const vuelve = () => { est.eligiendo = false; pinta({ nuevo: true }); };
  const elige = id => { const x = previo(id); if (x) return muestraExtra(x); if (id === est.parte) return vuelve(); const u = grupos(est.pasos).at(-1); if (u?.s === id) { reabre(); est.vuelta = est.pasos.length; return pinta({ nuevo: true }); } if (est.pasos.length > est.desde) est.desde = est.pasos.length; vacia(); est.parte = id; pinta({ nuevo: true }); };
  const muestra = id => { const ver = !est.vistas.includes(id); est.vistas = ver ? [...est.vistas, id] : est.vistas.filter(i => i !== id); est.activa = ver ? id : est.vistas.at(-1) || null; pinta({ fila: ver && id }); };
  const resuelve = ids => { est.pasos.push(...ids); est.activa = limpio(ids.at(-1)); pinta({ fila: est.activa }); };
  const muestraExtra = x => { est.desde = est.pasos.length; vacia(); est.pasos.push(x); pinta({ nuevo: true }); };
  /** Vuelve a poner en la mesa lo último que se recogió. */
  function reabre() { const g = grupos(est.pasos).at(-1); vacia(); est.desde = g ? g.n : 0; if (g?.s) { est.parte = g.s; est.vistas = g.ids.map(limpio); est.activa = est.vistas.at(-1); } }
  function atras() {
    const ya = bloque().map(limpio), libres = est.vistas.filter(i => !ya.includes(i));
    if (est.eligiendo) return vuelve();
    if (mesaExtra()) { est.pasos.pop(); reabre(); return pinta({ nuevo: true }); }
    if (libres.length) { est.vistas = est.vistas.filter(i => i !== libres.at(-1)); est.activa = est.vistas.at(-1) || null; }
    else if (ya.length) { est.pasos.pop(); while (est.pasos.length > est.desde && est.pasos.at(-1).endsWith('~')) est.pasos.pop(); const q = new Set(bloque().map(limpio)); est.activa = est.vistas.find(i => !q.has(i)) || est.vistas.at(-1) || null; }
    else if (est.parte) { vacia(); return pinta({ nuevo: true }); }
    else { reabre(); return pinta({ nuevo: true }); }
    pinta();
  }

  /** Alto de la banda superior cuando se queda fija; el enunciado y los dibujos se colocan debajo. */
  const techo = () => { const g = $('.gie'), h = getComputedStyle(g).position === 'sticky' ? g.getBoundingClientRect().height : 0; document.documentElement.style.setProperty('--techo', h + 'px'); return h; };
  /** Repinta sin que la página salte: el elemento de referencia se queda donde estaba. */
  function pinta({ nuevo = false, fila = null, ancla = '#mesa' } = {}) {
    const donde = s => (s ? $(s)?.getBoundingClientRect().top : undefined), y0 = donde(ancla), foco = document.activeElement, f = foco && raiz.contains(foco) ? (foco.id ? '#' + CSS.escape(foco.id) : Object.entries(foco.dataset).map(([k, w]) => `[data-${k}="${CSS.escape(w)}"]`).join('')) : '';
    const e = estado(), v = val(e), cab = est.pasos.find(x => x.startsWith('@cable:')); M.forma = cab ? tramosCable(M.m, cab.split(':')[1], v).forma : null;
    // Contraste con el motor completo, por encima de los dos cálculos
    const ls = est.pasos.filter(x => x.startsWith('@ley:')).map(x => M.L.ley(x.slice(5), v)); let mal; try { mal = contrastar(M.m, M.sol, M.comp, e.valores, ls); } catch { mal = [{ id: 'contraste' }]; }
    $('#fallo').hidden = !mal.length; $('#cuerpo').hidden = !!mal.length; izquierda(e);
    if (mal.length) { $('#hechos').innerHTML = $('#mesa').innerHTML = ''; return; }
    cuerpoExtra = crearExtras(M, est, ancho, anchoT); mesa(e, recogido(e)); memoria.pon(clave(), est.pasos);
    if (f && document.activeElement !== foco) $(f)?.focus({ preventScroll: true });
    if (nuevo && foco && !foco.isConnected) $('#mesa h2')?.focus({ preventScroll: true }); // quien usa el teclado sigue en el paso nuevo
    if (y0 == null) return;
    const y1 = donde(ancla), alto = techo(); if (nuevo && (y0 < alto + 50 || y0 > innerHeight * 0.35)) scrollBy(0, y1 - alto - 62); else if (Math.abs(y1 - y0) > 0.5) scrollBy(0, y1 - y0);
    if (fila) { const r = document.getElementById('f-' + fila)?.getBoundingClientRect(), pie = $('#barra').getBoundingClientRect().height + 12; if (r && r.bottom > innerHeight - pie) scrollBy(0, Math.min(r.bottom - innerHeight + pie, r.top - techo() - 12)); }
    $('#voz').textContent = nuevo ? $('#mesa h2')?.textContent || '' : '';
  }

  // al señalar una opción, con el ratón o con el teclado, aparecen sus fuerzas y se atenúa lo demás
  const senala = ev => { const op = ev.target.closest?.('.desp .op'), d = op?.closest('.desp'); if (op?.classList.contains('ve')) return;
    document.querySelectorAll('.desp .ve,.desp.aisla').forEach(z => z.classList.remove('ve', 'aisla')); if (!op) return;
    op.classList.add('ve'); d.querySelector(`.fz[data-de="${CSS.escape(op.dataset.parte)}"]`)?.classList.add('ve'); if (!op.classList.contains('todo')) d.classList.add('aisla'); };
  for (const k of ['pointerover', 'focusin']) raiz.addEventListener(k, senala);
  raiz.addEventListener('pointerleave', senala);
  raiz.addEventListener('click', ev => {
    const s = ev.target.closest('summary'); if (s) { ev.preventDefault(); const k = s.parentElement.dataset.k; M.abiertos.has(k) ? M.abiertos.delete(k) : M.abiertos.add(k); pinta({ ancla: `[data-k="${CSS.escape(k)}"]` }); return; }
    const op = ev.target.closest('.op'); if (op) { elige(op.dataset.parte); return; }
    const b = ev.target.closest('button'); if (!b || !raiz.contains(b)) return; const d = b.dataset;
    if (d.grupo) { est.grupo = d.grupo; pinta({ ancla: '#grupos' }); }
    else if (d.ej) { est.id = d.ej; est.grupo = null; M = abre(est.id); est.pregunta = 'todo'; recupera(); history.replaceState(null, '', '#' + est.id); pinta({ ancla: '#ejs' }); }
    else if (d.ec) { const p = bloque().map(limpio).includes(d.ec) && resueltas(bloque(), est.pasos.slice(0, est.desde)).find(r => r.ids.some(i => limpio(i) === d.ec)); if (p?.a) { const l = p.ids.map(limpio), ver = !est.vistas.includes(d.ec); est.vistas = est.vistas.filter(i => !l.includes(i)); if (ver) est.vistas.push(...l); est.activa = ver ? l[1] : est.vistas.at(-1) || null; pinta(); } else muestra(d.ec); }
    else if (d.dib) { est.activa = d.dib; pinta(); }
    else if (d.mag) { est.mag = d.mag; pinta({ ancla: `[data-mag="${d.mag}"]` }); }
    else if (b.id === 'otra' || b.id === 'paso1') cambia();
    else if (b.id === 'vuelve') vuelve();
    else if (b.id === 'sig') haz?.();
    else if (b.id === 'todo') { for (let j = 0; j < 90; j++) { const n = pendiente(); if (!n) break; est.pasos.push(n); } reabre(); pinta({ nuevo: true }); }
    else if (b.id === 'atras') atras();
    else if (b.id === 'cero') { est.pasos = []; est.desde = 0; M.abiertos.clear(); vacia(); pinta({ nuevo: true }); }
    else if (b.id === 'abre') { const G = grupos(est.pasos.slice(0, est.desde)), todos = G.every((g, i) => M.abiertos.has('g' + i)); G.forEach((g, i) => M.abiertos[todos ? 'delete' : 'add']('g' + i)); pinta({ ancla: '#lista' }); }
    else if (b.id === 'ver') { const f = $('#flota'); f.hidden = !f.hidden; b.setAttribute('aria-expanded', String(!f.hidden)); rotulaVer(); }
  });
  const rotulaVer = () => { $('#ver').textContent = $('#flota').hidden ? t('Mira el enunciado') : t('Oculta el enunciado'); };
  escuchaAmpliar(raiz); iniciarIdiomas($('#lsw')); iniciarTema($('#thm')); iniciarTeoria($('#teoria-c')); rotulaVer(); techo();
  // al cambiar de idioma se rehacen los textos; lo resuelto, lo aislado, lo elegido y lo desplegado siguen igual
  alCambiar(() => { modelos.clear(); M = abre(est.id); rotulaVer(); techo(); pinta({ ancla: null }); });
  raiz.addEventListener('keydown', ev => { const op = ev.target.closest?.('.op'); if (op && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); elige(op.dataset.parte); } });
  raiz.addEventListener('change', ev => { if (ev.target.id === 'pide') { est.pregunta = ev.target.value; pinta(); } });
  let w = raiz.clientWidth, espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => { if (raiz.clientWidth !== w) { w = raiz.clientWidth; techo(); pinta(); } }, 150); });
  recupera(); pinta({ ancla: null }); // al abrir, la página se queda arriba
  return { est, pinta, pendiente, modelo: () => M, abre };
}

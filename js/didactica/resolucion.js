// Resolución paso a paso. El estado es solo la lista de ecuaciones elegidas;
// todo lo demás se vuelve a obtener de ella, así que deshacer o cambiar de
// camino no pierde lo ya demostrado. No conoce el motor completo.
import { fmt, fmtL, fmtK, fmtPar, esCero } from '../comun/numeros.js';
import { t as tx } from '../i18n.js';

/** «0,38 − 0,50 · Jy»: la incógnita de una relación en función de la otra (o de su valor, ya escrito). */
const enFuncion = (r, de) => { const k = Math.abs(Math.abs(r.k) - 1) < 1e-9 ? '' : fmtK(Math.abs(r.k)) + ' · ', n = r.k < 0; return r.c ? `${fmtK(r.c)} ${n ? '−' : '+'} ${k}${de}` : `${n ? '−' : ''}${k}${de}`; };
import { ecuacion, posibles, conLetras, conNumeros, operada, titulo, cola, une } from './ecuaciones.js';

export function crearResolucion(m, sol) {
  const cache = new Map();
  const ec = id => { if (!cache.has(id)) { const [s, t, c] = id.split(':'); cache.set(id, ecuacion(m, sol.por(s), t, c)); } return cache.get(id); };
  const vacio = () => ({ valores: new Map(), rel: new Map(), pasos: [] });

  /** Reduce la ecuación a Σ k·incógnita + c = 0 con lo que ya se sabe. */
  function reducir(e, est) {
    const k = new Map(); let c = 0, esc = 1;
    for (const t of e.terminos) {
      const f = t.f, mete = (id, w) => { if (est.valores.has(id)) { c += w * est.valores.get(id); esc = Math.max(esc, Math.abs(w * est.valores.get(id))); }
        else if (est.rel.has(id)) { const r = est.rel.get(id); c += w * r.c; mete(r.de, w * r.k); } else k.set(id, (k.get(id) || 0) + w); };
      if (f.inc) mete(f.inc, t.k); else { c += t.k * f.valor; esc = Math.max(esc, Math.abs(t.k * f.valor)); }
    }
    for (const [id, w] of k) if (esCero(w)) k.delete(id);
    return { k, c: esCero(c, esc) ? 0 : c };
  }
  // Primero lo que se busca y después lo conocido; dentro de cada grupo, el orden del dibujo
  const ordenar = (T, k) => [...T.filter(t => t.f.inc && k.has(t.f.inc)), ...T.filter(t => !(t.f.inc && k.has(t.f.inc)))];
  const sustituto = est => id => {
    if (est.valores.has(id)) return fmtPar(est.valores.get(id));
    const r = est.rel.get(id); if (!r) return id;
    return !r.c && Math.abs(r.k - 1) < 1e-9 ? r.de : `(${enFuncion(r, r.de)})`;
  };

  /** Qué ocurre al plantear una ecuación en un estado. No lo modifica. */
  function plantear(id, est) {
    const r = reducir(ec(id), est), n = r.k.size, todos = ec(id).terminos, nulo = t => t.f.inc && est.valores.get(t.f.inc) === 0; // lo que ya se sabe nulo no se escribe
    const e = { ...ec(id), terminos: ordenar(todos.filter(t => !nulo(t)), r.k), nulos: [...new Set(todos.filter(nulo).map(t => t.f.inc))] }, s = sustituto(est), val = i => est.valores.get(i);
    const base = { id, e, titulo: titulo(e), letras: conLetras(e), numeros: conNumeros(e, s), operada: operada(e, val, s) };
    if (!todos.length) return { ...base, tipo: 'vacia' };
    if (n === 0) return { ...base, tipo: 'contenida', repetida: est.pasos.some(q => q.id === id) }; // repetida: es la misma ecuación, no comprueba nada
    if (n > 1) return { ...base, tipo: n === 2 ? 'dos' : 'muchas', incognitas: [...r.k.keys()] };
    const [[x, k]] = r.k, v = r.c === 0 ? 0 : -r.c / k, sg = Math.sign(k), num = -r.c * sg;
    return { ...base, tipo: 'resuelve', incognita: x, valor: v, despeje: despeje(e, est, x, k, num, v), arrastra: [...est.rel].filter(([, q]) => q.de === x).map(([u, q]) => { const w = q.k * v + q.c; return { inc: u, valor: w, de: x, texto: Math.abs(q.k - 1) < 1e-9 && !q.c ? `${u} = ${x} = ${fmt(w)}` : `${u} = ${enFuncion(q, fmtPar(v))} = ${fmt(w)}` }; }) };
  }
  // T = 720 / 4 = 180.   N = −180 / (2 · cos 45°) = −127,28
  function despeje(e, est, x, k, num, v) {
    if (v === 0) return `${x} = 0`;
    const T = e.terminos.filter(t => t.f.inc && !est.valores.has(t.f.inc)), t = T[0];
    const coef = q => [q.trig && `${tx(q.trig[0])} ${fmt((q.trig[1] * 180) / Math.PI)}°`, q.arm && fmtL(q.arm.d)].filter(Boolean).join(' · ') || '1';
    if (T.length > 1 && T.every(q => q.f.inc === x) && new Set(T.map(coef)).size > 1) // las dos componentes de una fuerza: el divisor es la suma de las dos, tal como se plantea
      return `${x} = ${fmt(num)} / (${une(T.map(q => [q.signo * Math.sign(k), coef(q)]))}) = ${fmt(v)}`;
    const den = []; const base = Math.abs(t.k), veces = Math.abs(k) / base;
    if (Math.abs(veces - Math.round(veces)) > 1e-9) return `${x} = ${fmt(num)} / ${fmtK(Math.abs(k))} = ${fmt(v)}`; // tras sustituir: el factor ya sumado
    if (Math.abs(veces - 1) > 1e-9) den.push(fmt(veces));
    if (t.trig) den.push(`${tx(t.trig[0])} ${fmt((t.trig[1] * 180) / Math.PI)}°`);
    if (t.arm && Math.abs(t.arm.d - 1) > 1e-9) den.push(fmtL(t.arm.d));
    if (!den.length) return `${x} = ${fmt(v)}`;
    return `${x} = ${fmt(num)} / ${den.length > 1 ? `(${den.join(' · ')})` : den[0]} = ${fmt(v)}`;
  }

  /** La relación con la incógnita b sola a un lado: «N_EF · cos 45° = N_DE · cos 45°». */
  function aislada(e, b, est) {
    const t = e.terminos.filter(q => q.f.inc === b), s = sustituto(est); if (t.length !== 1) return '';
    return `${b}${cola(t[0])} = ${une(e.terminos.filter(q => q !== t[0]).map(q => [-q.signo * t[0].signo, (q.f.inc ? s(q.f.inc) : q.f.num) + cola(q)]))}`;
  }
  /** Otra ecuación, de cualquier sólido, con las mismas dos incógnitas e independiente de esta. */
  function socia(id, est) {
    const p = plantear(id, est); if (p.tipo !== 'dos') return null;
    const s = aplicar(id, est, { relacionar: true }).est; if (s === est) return null;
    if (est.rel.size) { // ya hay una incógnita en función de la misma: con esta segunda relación se cierra en otra ecuación
      if (est.pasos.some(q => est.rel.has(q.incognita) && q.e.solido.id === p.e.solido.id)) return null;
      const u = [...s.rel.keys()].find(i => !est.rel.has(i)); for (const S of sol.lista) if (S.id !== p.e.solido.id) for (const e of posibles(m, S)) { const q = plantear(e.id, s); if (q.tipo === 'resuelve' && q.arrastra.length && q.e.terminos.some(t => t.f.inc === u)) return e.id; }
      return null;
    }
    for (const S of sol.lista) for (const e of posibles(m, S)) if (S.id !== p.e.solido.id) { const q = plantear(e.id, est); if (q.tipo === 'dos' && p.incognitas.every(i => q.incognitas.includes(i)) && plantear(e.id, s).tipo === 'resuelve') return e.id; }
    return null;
  }
  /** Ecuación de otro sólido que da por sí sola alguna de las incógnitas de p. «antes»: las que se prefieren. */
  function directa(p, est, antes = []) {
    const l = sol.lista.filter(S => S.id !== p.e.solido.id).flatMap(S => posibles(m, S).map(e => e.id)).map(id => plantear(id, est)).filter(q => q.tipo === 'resuelve' && p.incognitas?.includes(q.incognita));
    return l.find(q => antes.includes(q.id)) || l[0] || null;
  }
  /** Dos ecuaciones a la vista con las mismas dos incógnitas: ids en el orden en que se combinan, o null. */
  function pareja(ids, est) {
    if (est.rel.size) return null;
    for (const a of ids) for (const b of ids) if (a !== b) { const p = plantear(a, est), q = plantear(b, est);
      if (p.tipo === 'dos' && q.tipo === 'dos' && p.incognitas.every(i => q.incognitas.includes(i)) && plantear(b, aplicar(a, est, { relacionar: true }).est).tipo === 'resuelve') return [a, b]; }
    return null;
  }
  /** Incógnitas de un sólido y ecuaciones que todavía sirven para obtenerlas (criterio 3.2).
   *  ecuaciones: las del sólido; rango: las útiles, o independientes, que quedan; usadas: las ya utilizadas en él;
   *  empezado: si ya se ha resuelto algo; suelta: si alguna ecuación tiene una sola incógnita. */
  function balance(S, est) {
    const inc = [...new Set(S.fuerzas.filter(f => f.inc && !est.valores.has(f.inc)).map(f => (est.rel.has(f.inc) ? est.rel.get(f.inc).de : f.inc)))], E = posibles(m, S).map(e => reducir(e, est)), A = E.map(r => inc.map(i => r.k.get(i) || 0)); let rango = 0;
    for (let c = 0; c < inc.length; c++) { const p = A.slice(rango).reduce((b, f, i) => (Math.abs(f[c]) > Math.abs(A[b][c]) ? i + rango : b), rango); if (!A[p] || Math.abs(A[p][c]) < 1e-9) continue; [A[rango], A[p]] = [A[p], A[rango]];
      for (let i = rango + 1; i < A.length; i++) { const w = A[i][c] / A[rango][c]; A[i] = A[i].map((v, j) => v - w * A[rango][j]); } rango++; }
    return { inc, ecuaciones: S.soloMomentos ? 1 : S.tipo === 'nudo' ? 2 : 3, entera: rango === inc.length, rango, suelta: E.some(r => r.k.size === 1),
      usadas: est.pasos.filter(p => p.e.solido.id === S.id).map(p => p.titulo.replace(' = 0', '')), empezado: est.pasos.length > 0 };
  }

  function aplicar(id, est, { relacionar = false } = {}) {
    const p = plantear(id, est);
    if (p.tipo === 'resuelve') {
      if (est.rel.size) { const s = sustituto(est); p.previa = conNumeros(p.e, i => (est.rel.has(i) ? i : s(i))); p.sustituida = conNumeros(p.e, i => (est.rel.has(i) ? `⟦${s(i)}⟧` : s(i))); }
      const valores = new Map(est.valores).set(p.incognita, p.valor), rel = new Map(est.rel);
      for (const a of p.arrastra) { valores.set(a.inc, a.valor); rel.delete(a.inc); }
      return { est: { valores, rel, pasos: [...est.pasos, { ...p, antes: est.valores }] }, paso: p };
    }
    const base = [...est.rel.values()][0]?.de; // con una relación abierta, solo se admite otra en función de la misma incógnita
    if (p.tipo === 'dos' && relacionar && (!base || p.incognitas.includes(base))) {
      // se despeja la que lleva el factor mayor, para no trabajar con números grandes
      const r = reducir(p.e, est), [[a, ka], [b, kb]] = [...r.k].sort((x, y) => (y[0] === base) - (x[0] === base) || (Math.abs(x[1]) > Math.abs(y[1]) + 1e-9 ? 1 : 0) - (Math.abs(y[1]) > Math.abs(x[1]) + 1e-9 ? 1 : 0)), q = { de: a, k: -ka / kb, c: -r.c / kb };
      p.tipo = 'relacion'; p.incognita = b; p.aislada = aislada(p.e, b, est); p.igual = Math.abs(q.k - 1) < 1e-9 && !q.c && p.e.solido.tipo === 'nudo'; p.despeje = `${b} = ${enFuncion(q, a)}`; p.de = a;
      return { est: { valores: est.valores, rel: new Map(est.rel).set(b, q), pasos: [...est.pasos, { ...p, antes: est.valores }] }, paso: p };
    }
    return { est, paso: p };
  }
  /** Rehace el estado desde la lista guardada. Un id con «~» final deja una relación entre dos incógnitas. */
  const rehacer = ids => ids.reduce((s, id) => aplicar(id.replace('~', ''), s, { relacionar: id.endsWith('~') }).est, vacio());

  /** Siguiente paso del camino de clase que todavía aporte algo de lo pedido. */
  function siguiente(est, camino, pide) {
    const falta = i => !est.valores.has(i);
    if (pide && !pide.some(falta)) return null;
    const hechos = new Set(est.pasos.map(p => p.id));
    if (est.rel.size) { // hay una relación a medias: si ninguna ecuación del camino la cierra, sirve la primera que lo haga
      const cierra = id => { const p = plantear(id, est); return p.tipo === 'resuelve' && p.arrastra.length > 0; };
      if (!camino.some(id => cierra(id.replace('~', '')))) for (const S of sol.lista) for (const e of posibles(m, S)) if (cierra(e.id)) return e.id;
    }
    // Se recorre el camino con lo ya sabido y se ve qué aporta cada paso
    let s = est; const plan = [];
    for (const id of camino) {
      const limpio = id.replace('~', ''); if (hechos.has(limpio)) continue;
      const p = plantear(limpio, s);
      if (p.tipo === 'contenida') continue;
      const r = aplicar(limpio, s, { relacionar: id.endsWith('~') });
      if (r.est === s) continue;
      // si por otro orden ya da un valor, no se guarda como despeje («~»)
      plan.push({ id: r.paso.tipo === 'relacion' ? id : limpio, da: r.paso.tipo === 'resuelve' ? [r.paso.incognita, ...r.paso.arrastra.map(a => a.inc)] : [], usa: usados(r.paso, s), rel: r.paso.tipo === 'relacion' ? [...r.est.rel.keys()].filter(k => !s.rel.has(k)) : [] });
      s = r.est;
    }
    if (!pide) return plan[0]?.id || null;
    // Hacia atrás: solo los pasos necesarios para lo pedido
    const nec = new Set(pide.filter(falta)), util = [];
    for (const q of [...plan].reverse()) if ([...q.da, ...q.rel].some(i => nec.has(i))) { util.unshift(q.id); q.usa.forEach(i => falta(i) && nec.add(i)); }
    return util[0] || null;
  }
  const usados = (p, s) => [...new Set([...p.e.terminos.filter(t => t.f.inc).map(t => t.f.inc), ...p.e.nulos])];
  /** Todos los pasos que faltan para lo pedido. */
  function completar(ids, camino, pide) {
    const out = [...ids]; for (let i = 0; i < 60; i++) { const n = siguiente(rehacer(out), camino, pide); if (!n) return out; out.push(n); } return out;
  }

  // al buscar el punto más bajo de un cable ya se toman momentos en sus dos extremos
  const enElBajo = m.ej.preguntas.filter(q => q.bajo).flatMap(q => { const p = m.pieza(q.bajo).puntos; return [p[0], p.at(-1)]; });

  const prefiere = e => (e.id.endsWith(':M:' + m.ej.compruebaEn) ? 1 : 0); // punto que el ejercicio prefiere, si está libre

  /** Comprobación (C-06): momentos en un punto que no se haya usado en ninguna parte, con los valores redondeados que se ven.
   *  Si ya se han gastado todos los puntos, con `fuerzas` se usa una suma de fuerzas de esa parte que no se haya planteado. */
  function comprobar(S, est, { fuerzas = false } = {}) {
    if (!S || S.fuerzas.some(f => f.inc && !est.valores.has(f.inc))) return null;
    const hechas = new Set(est.pasos.map(p => p.id)), usados = new Set(est.pasos.map(p => p.id.split(':')).filter(q => q[1] === 'M').map(q => q[2]).concat(enElBajo));
    const c = (fuerzas ? ['Fx', 'Fy'].map(t => ecuacion(m, S, t)).filter(e => !hechas.has(e.id)) : S.centros.filter(k => !usados.has(k)).map(k => ecuacion(m, S, 'M', k))).filter(e => e.terminos.length > 1)
      .map(e => ({ e, inc: new Set(e.terminos.filter(t => t.f.inc && est.valores.get(t.f.inc)).map(t => t.f.inc)).size, n: e.terminos.length })).sort((a, b) => prefiere(b.e) - prefiere(a.e) || b.inc - a.inc || a.n - b.n)[0];
    if (!c || !c.inc) return null;
    const red = v => (Math.sign(v) * Math.round((Math.abs(v) + 1e-9) * 100)) / 100; // el mismo redondeo que se escribe
    const e = { ...c.e, terminos: c.e.terminos.filter(t => !t.f.inc || est.valores.get(t.f.inc)).map(t => (t.f.reparto ? { ...t, f: { ...t.f, num: fmt(t.f.valor) } } : t)) };
    const valores = e.terminos.map(t => (t.arm ? red(t.arm.d) : 1) * (t.trig ? Math[t.trig[0] === 'sen' ? 'sin' : 'cos'](t.trig[1]) : 1) * t.signo * (t.f.inc ? red(est.valores.get(t.f.inc)) : red(t.f.valor)));
    const resto = valores.reduce((s, v) => s + v, 0), mayor = Math.max(...valores.map(Math.abs));
    const exacta = esCero(e.terminos.reduce((s, t) => s + t.k * (t.f.inc ? est.valores.get(t.f.inc) : t.f.valor), 0), mayor); // la misma suma, con todos los decimales
    const dibujo = { ...c.e, terminos: c.e.terminos.filter(t => !t.f.inc || est.valores.get(t.f.inc)) };
    return { e, dibujo, solido: S, titulo: titulo(e), letras: conLetras(e), numeros: conNumeros(e, sustituto(est)).replace(/ = 0$/, ''), resto: red(resto) || 0, mayor, exacta };
  }

  return { ec, vacio, pareja, socia, balance, plantear, aplicar, rehacer, siguiente, completar, comprobar, directa, posibles: S => posibles(m, S), reducir };
}

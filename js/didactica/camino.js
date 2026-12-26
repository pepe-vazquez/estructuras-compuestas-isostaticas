// Búsqueda del camino con menos operaciones (criterios de 2.1): menos sistemas,
// menos ecuaciones, menos términos y menos cambios de parte, por este orden.
// En la aplicación se sigue el camino de clase anotado en cada ejercicio; esta
// búsqueda comprueba en las pruebas que ninguno tenga menos operaciones.
export const coste = (R, camino) => {
  let e = R.vacio(), sistemas = 0, terminos = 0, cambios = 0, ult = null;
  for (const id of camino) { const r = R.aplicar(id.replace('~', ''), e, { relacionar: id.endsWith('~') }); if (r.est === e) throw new Error('paso inútil: ' + id);
    if (id.endsWith('~')) sistemas++; const s = id.split(':')[0]; if (ult && s !== ult) cambios++; ult = s; terminos += r.paso.e.terminos.length; e = r.est; }
  return { est: e, coste: [sistemas, camino.length, terminos, cambios] };
};

/** A* sin sistemas: cada paso resuelve una incógnita. */
export function mejorCamino(R, solidos, pide, tope = 200000) {
  const ecs = solidos.flatMap(S => R.posibles(S)).filter(e => e.terminos.some(t => t.f.inc));
  const incs = [...new Set(ecs.flatMap(e => e.terminos.filter(t => t.f.inc).map(t => t.f.inc)))], bit = new Map(incs.map((x, i) => [x, 1 << i]));
  const E = ecs.map(e => ({ id: e.id, s: e.solido.id, n: e.terminos.length, k: [...R.reducir(e, R.vacio()).k.keys()].reduce((a, x) => a | bit.get(x), 0) }));
  const meta = pide.reduce((a, x) => a | bit.get(x), 0), W = [1e6, 1e3, 1];
  const min = incs.map((x, i) => Math.min(...E.filter(e => e.k & (1 << i)).map(e => e.n)));
  const h = s => incs.reduce((a, x, i) => a + ((meta & ~s & (1 << i)) ? W[0] + W[1] * min[i] : 0), 0);
  const cub = new Map(), pon = (f, n) => { if (!cub.has(f)) cub.set(f, []); cub.get(f).push(n); }, visto = new Map();
  pon(h(0), { s: 0, u: '', g: 0, via: null, id: null });
  for (let it = 0; cub.size && it < tope; it++) {
    const f = Math.min(...cub.keys()), l = cub.get(f), n = l.pop(); if (!l.length) cub.delete(f);
    if ((n.s & meta) === meta) { const c = []; for (let q = n; q.id; q = q.via) c.unshift(q.id); return c; }
    const k = n.s + '|' + n.u; if (visto.has(k)) continue; visto.set(k, 1);
    for (const e of E) { const r = e.k & ~n.s; if (!r || (r & (r - 1))) continue;
      const g = n.g + W[0] + W[1] * e.n + (n.u && n.u !== e.s ? W[2] : 0), s = n.s | r; if (!visto.has(s + '|' + e.s)) pon(g + h(s), { s, u: e.s, g, via: n, id: e.id }); }
  }
  return null;
}

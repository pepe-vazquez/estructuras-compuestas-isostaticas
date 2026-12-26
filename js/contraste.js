// Compara la resolución paso a paso con el motor completo. Está por encima de
// los dos: ninguno conoce al otro. Si no coinciden, la aplicación lo avisa y
// deja de mostrar la resolución.
export const iguales = (a, b, esc = 1) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(esc));

export function valorCompleto(m, sol, comp, id) {
  const d = sol.inc.get(id);
  if (d.tipo === 'reaccion') return comp.reaccion(d.punto, d.eje, d.u);
  if (d.tipo === 'momento') return comp.reaccion(d.punto, 'm');
  if (d.tipo === 'axil') return comp.axil(m.tramos.find(t => t.pieza === d.pieza).id);
  if (d.tipo === 'carga') return comp.carga(d.punto);
  if (d.tipo === 'cable') return comp.cable(d.pieza)[d.dato];
  return comp.accionEn(m.partes.find(p => p.id === d.parte), d.punto)[d.eje === 'x' ? 0 : 1];
}
/** Lista de discrepancias; vacía si todo coincide. */
export function contrastar(m, sol, comp, valores, leyes = []) {
  if (!comp) return [];
  const mal = [], esc = Math.max(1, ...[...valores.values()].map(Math.abs));
  for (const [id, v] of valores) { const c = valorCompleto(m, sol, comp, id); if (!iguales(v, c, esc)) mal.push({ id, v, completo: c }); }
  for (const l of leyes) if (!l.falta) for (let i = 0; i <= 8; i++) {
    const s = (l.tramo.L * i) / 8, a = l.enS(s), b = comp.esfuerzos(l.id, s);
    if (!iguales(a.N, b.N, esc) || !iguales(a.V, b.V, esc) || !iguales(a.Mf, b.M, esc * 10)) { mal.push({ id: 'ley ' + l.id, s, a, b }); break; }
  }
  return mal;
}

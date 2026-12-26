// Geometría del cable parabólico: carga uniforme por metro horizontal y punto
// más bajo conocido por su altura. En él la tangente es horizontal.
/** Posición del punto más bajo: las distancias a los apoyos van como las raíces de sus alturas. */
export function vertice(A, B, y) {
  const a = Math.sqrt(A[1] - y), b = Math.sqrt(B[1] - y); if (!(a > 0 && b > 0)) throw new Error('el punto más bajo tiene que quedar por debajo de los dos extremos');
  return [A[0] + ((B[0] - A[0]) * a) / (a + b), y];
}
/** Puntos de la parábola entre a y b, para dibujarla. */
export function curva(m, z, a, b, pos = m.pos, n = 14) {
  const J = m.pos(z.bajo), A = m.pos(z.puntos[0]), k = (A[1] - J[1]) / (A[0] - J[0]) ** 2, p = m.pos(a), q = m.pos(b), d = pos(a), o = [d[0] - p[0], d[1] - p[1]];
  return Array.from({ length: n + 1 }, (_, i) => { const x = p[0] + ((q[0] - p[0]) * i) / n; return [x + o[0], J[1] + k * (x - J[0]) ** 2 + o[1]]; });
}
/** Recorrido dibujado de un tramo de pieza: recto o, en el cable parabólico, curvo. */
export const recorrido = (m, z, a, b, pos = m.pos) => (z.bajo ? curva(m, z, a, b, pos) : [pos(a, z.id), pos(b, z.id)]);

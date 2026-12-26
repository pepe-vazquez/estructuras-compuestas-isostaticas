export default {
  id: '2020', titulo: '2020 · Dos ménsulas, biela y celosía', resumen: 'Ménsulas, biela y celosía', grupo: 'celosias',
  enunciado: 'Dos ménsulas quebradas, ABCD y KJIH, empotradas en A y en K, sostienen la celosía EFGH. La celosía se une a la primera con la biela DE y a la segunda con una articulación en H.',
  puntos: { A: [0, 0], B: [0, 2.5], C: [0, 5], D: [3, 5], E: [3, 7], F: [5.5, 8.5], G: [5.5, 7], H: [8, 7], I: [8, 5], J: [12, 5], K: [12, 0] },
  piezas: [{ id: 'izq', puntos: ['A', 'B', 'C', 'D'] }, { id: 'der', puntos: ['H', 'I', 'J', 'K'] }, ...['DE', 'EF', 'EG', 'FG', 'FH', 'GH'].map(b => ({ puntos: [...b] }))],
  apoyos: [{ punto: 'A', tipo: 'empotramiento' }, { punto: 'K', tipo: 'empotramiento' }],
  cargas: [{ tipo: 'puntual', nombre: 'P_1', punto: 'B', F: [4, 0] }, { tipo: 'puntual', nombre: 'P_2', punto: 'F', F: [0, -10] }, { tipo: 'repartida', nombre: 'q', pieza: 'der', desde: 'I', hasta: 'J', q: 2, medida: 'barra' }],
  partes: [{ id: 'celosia', pieza: 'EF', nombre: 'celosía', art: 'la' }, { id: 'izq', pieza: 'izq', nombre: 'ménsula ABCD', art: 'la' }, { id: 'der', pieza: 'der', nombre: 'ménsula KJIH', art: 'la' }],
  nudos: ['G', 'E'],
  separa: { celosia: [0, 1.2], izq: [-1, 0], der: [1, 0] },
  cotas: { abajo: [0, 3, 5.5, 8, 12], izquierda: [0, 2.5, 5, 7, 8.5] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en A y K.', pide: ['N_DE', 'Hx', 'Hy', 'Ax', 'Ay', 'M_A', 'Kx', 'Ky', 'M_K'], final: true },
    { id: 'b', texto: 'Esfuerzo axil de las barras que confluyen en el nudo G: GE, GF y GH.', pide: ['N_EG', 'N_FG', 'N_GH'] },
    { id: 'c', texto: 'Diagramas de axiles, cortantes y flectores de la ménsula ABCD.', leyes: ['AB', 'BC', 'CD'] },
    { id: 'd', texto: 'Diagramas de axiles, cortantes y flectores de la ménsula KJIH.', leyes: ['HI', 'IJ', 'JK'] },
  ],
  camino: ['celosia:M:H', 'celosia:Fx', 'celosia:Fy', 'izq:Fx', 'izq:Fy', 'izq:M:A', 'der:Fx', 'der:Fy', 'der:M:K', 'nudo-E:Fy', 'nudo-E:Fx', 'nudo-G:Fy', 'nudo-G:Fx'],
};

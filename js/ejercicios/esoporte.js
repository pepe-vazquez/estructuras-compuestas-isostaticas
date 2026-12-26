const s = 2.5 * Math.tan(Math.PI / 6), a = 3.75 * Math.tan(Math.PI / 3) - s;
export default {
  id: 'soporte', titulo: 'Celosía sobre soporte', resumen: 'Celosía y soporte empotrado', grupo: 'celosias',
  enunciado: 'La celosía ABCDE se une al soporte con las barras EG, EF y DF. El soporte IHG, empotrado en I y con el brazo HF perpendicular a él, forma 60° con la horizontal.',
  // el soporte mide 7,50 m a 60° y las barras de la celosía forman 30° con la horizontal
  puntos: { A: [0, a], B: [0, a + 2 * s], C: [2.5, a + 3 * s], D: [2.5, a + s], E: [5, a + 2 * s], F: [5, a], G: [7.5, a + s], H: [6.25, 2.5 * Math.tan(Math.PI / 3)], I: [3.75, 0] },
  piezas: [{ id: 'soporte', puntos: ['I', 'H', 'G'] }, { id: 'brazo', puntos: ['F', 'H'] }, ...['AB', 'AD', 'BC', 'BD', 'CD', 'CE', 'DE', 'EF', 'DF', 'EG'].map(b => ({ puntos: [...b] }))],
  soldados: [{ punto: 'H', piezas: ['soporte', 'brazo'] }], sueltas: ['EF', 'DF', 'EG'],
  apoyos: [{ punto: 'I', tipo: 'empotramiento' }],
  cargas: [{ tipo: 'puntual', nombre: 'P_1', punto: 'A', F: [0, -4] }, { tipo: 'puntual', nombre: 'P_2', punto: 'B', F: [5, 0] }],
  partes: [{ id: 'celosia', pieza: 'AB', nombre: 'celosía ABCDE', art: 'la' }, { id: 'soporte', pieza: 'soporte', nombre: 'soporte', art: 'el' }],
  nudos: ['A'],
  separa: { celosia: [-1.4, 0.8] },
  cotas: { abajo: [0, 2.5, 3.75, 5, 6.25, 7.5], izquierda: [0, a, a + 2 * s] },
  preguntas: [
    { id: '1', texto: 'Esfuerzos en las barras EG, EF y DF. Barras que no trabajan.', pide: ['N_EG', 'N_DF', 'N_EF', 'N_AD'] },
    { id: '2', texto: 'Reacciones y esfuerzos internos del soporte, con sus diagramas de flectores, cortantes y axiles.', pide: ['Ix', 'Iy', 'M_I'], final: true, leyes: ['IH', 'HG', 'FH'] },
  ],
  camino: ['celosia:M:E', 'celosia:Fx', 'celosia:Fy', 'nudo-A:Fx', 'completa:Fx', 'completa:Fy', 'completa:M:I'],
};

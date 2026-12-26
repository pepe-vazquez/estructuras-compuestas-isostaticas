const r3 = Math.sqrt(3); // AB forma 30° con la horizontal; BC, 60°. Las cotas del enunciado son 3,46, 1,73 y 0,27
export default {
  id: 'portico-polea', titulo: 'Pórtico con cable y polea', resumen: 'Barra quebrada empotrada y cable con un peso', grupo: 'cables',
  enunciado: 'La barra quebrada ABCD está empotrada en A. En D se une a un cable que pasa por la polea sin rozamiento E y sostiene un peso P = 4 kN. La carga q es vertical y va por metro de barra. AB y BC son perpendiculares y BC forma 60° con la horizontal: las cotas 3,46, 1,73 y 0,27 m son valores redondeados.',
  puntos: { A: [0, 0], B: [2 * r3, 2], C: [2 * r3 + 1, 2 - r3], D: [2 * r3 + 4.5, 2 - r3], E: [2 * r3 + 7.5, 2] },
  piezas: [{ id: 'portico', puntos: ['A', 'B', 'C', 'D'] }, { clase: 'tirante', puntos: ['D', 'E'], dato: { nombre: 'T', valor: 4, callado: true } }],
  apoyos: [{ punto: 'A', tipo: 'empotramiento', giro: -60 }, { punto: 'E', tipo: 'fijo', giro: 180 }],
  cargas: [{ tipo: 'repartida', nombre: 'q', pieza: 'portico', desde: 'B', hasta: 'C', q: 30, medida: 'barra' }, { tipo: 'puntual', nombre: 'P', punto: 'E', F: [0, -4], polea: true }],
  poleas: [{ punto: 'E', peso: 'P = 4 kN' }],
  notas: { portico: 'La polea E no tiene rozamiento, así que el cable tira de D con la misma fuerza que el peso: T = P = 4 kN.' },
  partes: [{ id: 'portico', pieza: 'portico', nombre: 'pórtico ABCD', art: 'el' }],
  cotas: { abajo: [0, 2 * r3, 2 * r3 + 1, 2 * r3 + 4.5, 2 * r3 + 7.5], izquierda: [0, 2], derecha: [0, 2 - r3, 2], angulos: [{ en: 'B', de: 'A', a: 'C' }, { en: 'C', de: 'B', a: 'izquierda' }] },
  preguntas: [
    { id: 'a', texto: 'Reacciones del vínculo A.', pide: ['Ax', 'Ay', 'M_A'], final: true },
    { id: 'b', texto: 'Leyes y diagramas de flectores, cortantes y axiles del tramo ABCD.', leyes: ['AB', 'BC', 'CD'] },
  ],
  camino: ['portico:Fx', 'portico:Fy', 'portico:M:A'],
};

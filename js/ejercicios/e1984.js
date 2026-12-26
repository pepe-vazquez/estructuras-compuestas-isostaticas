export default {
  id: '1984', titulo: '1984 · Viga colgada', resumen: 'Viga, tirante y dos bielas', grupo: 'prototipo',
  enunciado: 'La viga AB está articulada en A y cuelga en C de un tirante. El tirante se sujeta en E a las bielas DE y EF, articuladas en D y F.',
  puntos: { A: [0, 0], C: [4, 0], B: [8, 0], D: [0, 4], F: [8, 4], E: [4, 8] },
  piezas: [{ id: 'viga', puntos: ['A', 'C', 'B'] }, { puntos: ['C', 'E'], clase: 'tirante', incognita: 'T' }, { puntos: ['D', 'E'] }, { puntos: ['E', 'F'] }],
  apoyos: [{ punto: 'A', tipo: 'fijo', giro: -90 }, { punto: 'D', tipo: 'fijo' }, { punto: 'F', tipo: 'fijo' }],
  cargas: [{ tipo: 'repartida', nombre: 'q', pieza: 'viga', desde: 'C', hasta: 'B', q: 20, medida: 'barra' }, { tipo: 'puntual', nombre: 'P', punto: 'B', F: [0, -30] }],
  partes: [{ id: 'viga', pieza: 'viga', nombre: 'viga AB', art: 'la' }],
  nudos: ['D', 'F'],
  separa: { viga: [0, -0.8] }, // cuánto se aparta cada subestructura en el dibujo donde se elige
  cotas: { arriba: [0, 4, 8], derecha: [0, 4, 8] },
  preguntas: [
    { id: 'a', texto: 'Esfuerzo del tirante CE y de las bielas DE y EF.', pide: ['T', 'N_DE', 'N_EF'] },
    { id: 'b', texto: 'Reacciones de vínculo en A, D y F.', pide: ['Ax', 'Ay', 'Dx', 'Dy', 'Fx', 'Fy'], final: true },
    { id: 'c', texto: 'Leyes y diagramas de axiles, cortantes y flectores de la viga AB.', leyes: ['AC', 'CB'] },
  ],
  camino: ['viga:M:A', 'viga:Fx', 'viga:Fy', 'nudo-E:Fx~', 'nudo-E:Fy', 'nudo-D:Fx', 'nudo-D:Fy', 'nudo-F:Fx', 'nudo-F:Fy'],
};

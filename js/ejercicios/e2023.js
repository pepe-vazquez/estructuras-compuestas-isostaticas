export default {
  id: '2023', titulo: 'Enero de 2023 · Celosía, biela y viga quebrada', resumen: 'Celosía, biela y viga quebrada', grupo: 'prototipo',
  enunciado: 'La viga quebrada ABCD está articulada en A y cuelga en D de la biela DE, que se une en E al cordón inferior de la celosía. Los 2 kN/m están dados en proyección horizontal.',
  puntos: { A: [0, -7], B: [3, -5], C: [6, -5], D: [9, -3], I: [0, 0], H: [3, 0], G: [6, 0], E: [9, 0], F: [12, 0], J: [3, 3], K: [9, 3] },
  piezas: [{ id: 'viga', puntos: ['A', 'B', 'C', 'D'] }, { puntos: ['D', 'E'] },
    ...['IH', 'HG', 'GE', 'EF', 'JK', 'IJ', 'HJ', 'JG', 'GK', 'EK', 'KF'].map(b => ({ puntos: [...b] }))],
  apoyos: [{ punto: 'A', tipo: 'fijo' }, { punto: 'I', tipo: 'fijo' }, { punto: 'F', tipo: 'movil' }],
  cargas: [{ tipo: 'puntual', nombre: 'P', punto: 'B', F: [0, -10] }, { tipo: 'repartida', nombre: 'q', pieza: 'viga', desde: 'B', hasta: 'D', q: 2, medida: 'proyeccion' }],
  partes: [{ id: 'viga', pieza: 'viga', nombre: 'viga quebrada ABCD', art: 'la' }, { id: 'celosia', pieza: 'IH', nombre: 'celosía', art: 'la' }],
  separa: { viga: [0, -0.5], celosia: [0, 0.5] }, // cuánto se aparta cada subestructura en el dibujo donde se elige
  cotas: { abajo: [0, 3, 6, 9, 12], derecha: [-7, -5, -3, 0, 3] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en los apoyos A, I y F, y su comprobación.', pide: ['Ax', 'Ay', 'Ix', 'Iy', 'Fy'], final: true },
    { id: 'b', texto: 'Leyes y diagramas de axiles, cortantes y flectores en todos los tramos de la viga ABCD, con los valores significativos.', leyes: ['AB', 'BC', 'CD'] },
  ],
  camino: ['viga:Fx', 'viga:M:A', 'viga:Fy', 'celosia:Fx', 'celosia:M:F', 'celosia:Fy'],
};

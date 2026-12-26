export default {
  id: '2024', titulo: '2024 · Pórtico con biela', resumen: 'Pórtico apoyado en una biela', grupo: 'rotulas',
  enunciado: 'La viga ABCD y el pilar FCG forman una sola pieza, articulada en F. En B se apoya en la biela biarticulada BE, que solo tiene axil.',
  puntos: { A: [0, 7], B: [2, 7], C: [8, 7], D: [10, 7], E: [3, 0], F: [8, 0], G: [8, 9] },
  piezas: [{ id: 'viga', puntos: ['A', 'B', 'C', 'D'] }, { id: 'pilar', puntos: ['G', 'C', 'F'] }, { puntos: ['E', 'B'] }],
  soldados: [{ punto: 'C', piezas: ['viga', 'pilar'] }],
  apoyos: [{ punto: 'E', tipo: 'fijo', comoBiela: true }, { punto: 'F', tipo: 'fijo' }],
  cargas: [{ tipo: 'repartida', nombre: 'q', pieza: 'viga', desde: 'A', hasta: 'B', q: 5, medida: 'barra' }, { tipo: 'puntual', nombre: 'P', punto: 'G', F: [-2, 0] }],
  partes: [{ id: 'portico', pieza: 'viga', nombre: 'pórtico', art: 'el' }],
  cotas: { abajo: [0, 2, 3, 8, 10], derecha: [0, 7, 9] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en E y F, y su comprobación.', pide: ['R_E', 'Fx', 'Fy'], final: true },
    { id: 'b', texto: 'Leyes y diagramas de axiles, cortantes y flectores, con los valores significativos de cada tramo.', leyes: ['AB', 'BC', 'CD', 'CF', 'GC', 'EB'] },
  ],
  camino: ['completa:M:F', 'completa:Fx', 'completa:Fy'],
};

export default {
  id: '2002-a', titulo: '2002 · Pórtico en A con barra horizontal', resumen: 'Tres barras articuladas entre sí', grupo: 'rotulas', portico: true,
  enunciado: 'Tres barras continuas forman el pórtico: ABC, CDE y la horizontal FBDG. Están articuladas entre sí en B, C y D. La carga de 5 kN/m es horizontal y actúa por metro de barra sobre ABC.',
  puntos: { A: [0, 0], B: [1, 3], C: [2, 6], D: [3, 3], E: [4, 0], F: [0, 3], G: [4, 3] },
  piezas: [{ id: 'abc', puntos: ['A', 'B', 'C'] }, { id: 'cde', puntos: ['C', 'D', 'E'] }, { id: 'horizontal', puntos: ['F', 'B', 'D', 'G'] }],
  apoyos: [{ punto: 'A', tipo: 'fijo' }, { punto: 'E', tipo: 'movil' }],
  cargas: [{ tipo: 'repartida', nombre: 'q_1', pieza: 'abc', desde: 'A', hasta: 'C', q: 5, medida: 'barra', dir: [1, 0] }, { tipo: 'repartida', nombre: 'q_2', pieza: 'horizontal', desde: 'F', hasta: 'G', q: 30, medida: 'barra' }],
  partes: [{ id: 'horizontal', pieza: 'horizontal', nombre: 'barra FBDG', art: 'la' }, { id: 'abc', pieza: 'abc', nombre: 'barra ABC', art: 'la' }, { id: 'cde', pieza: 'cde', nombre: 'barra CDE', art: 'la' }],
  separa: { abc: [-3, 0], cde: [3, 0] },
  cotas: { abajo: [0, 1, 2, 3, 4], derecha: [0, 3, 6] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en A y E, y su comprobación.', pide: ['Ax', 'Ay', 'Ey'], final: true },
    { id: 'b', texto: 'Leyes y diagramas de axiles, cortantes y flectores de las barras inclinadas ABC y CDE.', pide: ['Bx', 'By', 'Dx', 'Dy', 'Cx', 'Cy'], leyes: ['AB', 'BC', 'CD', 'DE'] },
  ],
  camino: ['completa:Fx', 'completa:M:A', 'completa:Fy', 'horizontal:M:B', 'horizontal:Fy', 'cde:Fy', 'cde:M:D', 'cde:Fx', 'horizontal:Fx'],
};

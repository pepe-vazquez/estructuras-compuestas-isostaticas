export default {
  id: '2002-quebrada', titulo: '2002 · Viga quebrada con rótula y empotramiento', resumen: 'Rótula y empotramiento', grupo: 'rotulas',
  enunciado: 'La pieza ABC se une con una articulación en C a la pieza CDEG, empotrada en G. El apoyo A rueda sobre una pared vertical. La carga repartida es horizontal y actúa por metro de barra sobre DE, que forma 60° con la horizontal.',
  puntos: { A: [0, 0], B: [0, 3], C: [2, 3], D: [4, 3], E: [4 + Math.sqrt(3) / 2, 4.5], F: [2.5 + Math.sqrt(3) / 2, 4.5], G: [5.5 + Math.sqrt(3) / 2, 4.5] },
  piezas: [{ id: 'abc', puntos: ['A', 'B', 'C'] }, { id: 'cde', puntos: ['C', 'D', 'E'] }, { id: 'feg', puntos: ['F', 'E', 'G'] }],
  soldados: [{ punto: 'E', piezas: ['cde', 'feg'] }],
  apoyos: [{ punto: 'A', tipo: 'movil', dir: 0 }, { punto: 'G', tipo: 'empotramiento', giro: 90 }],
  cargas: [{ tipo: 'puntual', nombre: 'P_1', punto: 'B', F: [0, -3] }, { tipo: 'puntual', nombre: 'P_2', punto: 'F', F: [0, -2] }, { tipo: 'repartida', nombre: 'q', pieza: 'cde', desde: 'D', hasta: 'E', q: 2, medida: 'barra', dir: [-1, 0] }],
  partes: [{ id: 'abc', pieza: 'abc', nombre: 'pieza ABC', art: 'la' }, { id: 'cdeg', pieza: 'cde', nombre: 'pieza CDEFG', art: 'la' }],
  separa: { abc: [-1.2, 0] },
  cotas: { abajo: [0, 2, 4, 4 + Math.sqrt(3) / 2, 5.5 + Math.sqrt(3) / 2], izquierda: [0, 3, 4.5] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en A y G.', pide: ['Ax', 'Cx', 'Cy', 'Gx', 'Gy', 'M_G'], final: true },
    { id: 'b', texto: 'Leyes de flectores, cortantes y axiles, dibujadas a escala.', leyes: ['AB', 'BC', 'CD', 'DE', 'FE', 'EG'] },
  ],
  camino: ['abc:M:C', 'abc:Fx', 'abc:Fy', 'cdeg:Fx', 'cdeg:Fy', 'cdeg:M:G'],
};

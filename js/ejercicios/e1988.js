export default {
  id: '1988', titulo: '1988 · Pórtico con carritos y rótula', resumen: 'Dos carritos, rótula y empotramiento', grupo: 'carritos',
  enunciado: 'La viga ABCD está articulada en A y se apoya en D sobre el pilar mediante un carrito que solo transmite fuerza horizontal. La pieza CFG se apoya en C sobre la viga con otro carrito, que solo transmite fuerza vertical, y está articulada en G al pilar EDG, empotrado en E.',
  puntos: { A: [0, 0], B: [4, 3], C: [6, 3], D: [8, 3], E: [8, 0], F: [6, 6], G: [8, 6] },
  piezas: [{ id: 'viga', puntos: ['A', 'B', 'C', 'D'] }, { id: 'pieza', puntos: ['C', 'F', 'G'] }, { id: 'pilar', puntos: ['G', 'D', 'E'] }],
  apoyos: [{ punto: 'A', tipo: 'fijo' }, { punto: 'E', tipo: 'empotramiento' }],
  contactos: [{ punto: 'C', de: 'pieza', eje: 'y' }, { punto: 'D', de: 'viga', eje: 'x' }],
  cargas: [{ tipo: 'repartida', nombre: 'q', pieza: 'viga', desde: 'A', hasta: 'B', q: 6, medida: 'barra' }, { tipo: 'repartida', nombre: 'q', pieza: 'pieza', desde: 'F', hasta: 'G', q: 6, medida: 'barra' },
    { tipo: 'puntual', nombre: 'P', punto: 'G', F: [-16, 0], en: 'pieza' }],
  partes: [{ id: 'pieza', pieza: 'pieza', nombre: 'pieza CFG', art: 'la' }, { id: 'viga', pieza: 'viga', nombre: 'viga ABCD', art: 'la' }, { id: 'pilar', pieza: 'pilar', nombre: 'pilar EDG', art: 'el' }],
  separa: { pieza: [0, 1.6], pilar: [2.4, 0] },
  cotas: { abajo: [0, 4, 6, 8], derecha: [0, 3, 6] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo y fuerzas de unión en C, D y G.', pide: ['Gx', 'Cy', 'Gy', 'Dx', 'Ax', 'Ay', 'Ex', 'Ey', 'M_E'], final: true },
    { id: 'b', texto: 'Diagramas de flectores, cortantes y axiles.', leyes: ['AB', 'BC', 'CD', 'CF', 'FG', 'GD', 'DE'] },
  ],
  camino: ['pieza:Fx', 'pieza:M:G', 'pieza:Fy', 'viga:M:A', 'viga:Fx', 'viga:Fy', 'pilar:Fx', 'pilar:Fy', 'pilar:M:E'],
};

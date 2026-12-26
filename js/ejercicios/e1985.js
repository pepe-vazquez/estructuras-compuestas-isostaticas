export default {
  id: '1985', titulo: '1985 · Barra quebrada sobre un carrito', resumen: 'Barra quebrada, carrito y viga', grupo: 'carritos',
  enunciado: 'La barra quebrada DCB está articulada en D y se apoya en B sobre la viga ABE mediante un carrito, que solo transmite fuerza vertical. La viga está articulada en A. El apoyo móvil E rueda sobre un plano inclinado 30°: su reacción, perpendicular al plano, forma 60° con la horizontal. La carga es perpendicular al tramo CB.',
  puntos: { A: [0, 0], B: [6, 0], E: [9, 0], D: [0, 4], C: [3, 4] },
  piezas: [{ id: 'viga', puntos: ['A', 'B', 'E'] }, { id: 'barra', puntos: ['D', 'C', 'B'] }],
  apoyos: [{ punto: 'A', tipo: 'fijo' }, { punto: 'D', tipo: 'fijo', giro: -90 }, { punto: 'E', tipo: 'movil', dir: 120 }],
  contactos: [{ punto: 'B', de: 'barra', eje: 'y' }],
  cargas: [{ tipo: 'repartida', nombre: 'q', pieza: 'barra', desde: 'C', hasta: 'B', q: 2, medida: 'barra', dir: [-0.8, -0.6] }],
  partes: [{ id: 'barra', pieza: 'barra', nombre: 'barra DCB', art: 'la' }, { id: 'viga', pieza: 'viga', nombre: 'viga ABE', art: 'la' }],
  separa: { barra: [0, 1.4] },
  cotas: { abajo: [0, 3, 6, 9], izquierda: [0, 4] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en A, D y E, y fuerza que transmite el carrito.', pide: ['Dx', 'By', 'Dy', 'R_E', 'Ax', 'Ay'], final: true },
    { id: 'b', texto: 'Diagramas de esfuerzos.', leyes: ['DC', 'CB', 'AB', 'BE'] },
  ],
  camino: ['barra:Fx', 'barra:M:D', 'barra:Fy', 'viga:M:A', 'viga:Fx', 'viga:Fy'],
};

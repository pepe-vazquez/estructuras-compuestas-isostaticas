export default {
  id: '1984-carrito', titulo: '1984 · Barra inclinada sobre un carrito', resumen: 'Barra inclinada, carrito y viga', grupo: 'carritos',
  enunciado: 'La barra inclinada BD está articulada en D y se apoya en B sobre la viga ABC mediante un carrito, que solo transmite fuerza vertical. La viga está articulada en C y su apoyo A rueda sobre un plano inclinado 45°. La carga es perpendicular a la barra.',
  puntos: { A: [0, 0], B: [3, 0], C: [7, 0], D: [7, 3] },
  piezas: [{ id: 'viga', puntos: ['A', 'B', 'C'] }, { id: 'barra', puntos: ['B', 'D'] }],
  apoyos: [{ punto: 'A', tipo: 'movil', dir: 45 }, { punto: 'C', tipo: 'fijo' }, { punto: 'D', tipo: 'fijo', giro: 90 }],
  contactos: [{ punto: 'B', de: 'barra', eje: 'y' }],
  cargas: [{ tipo: 'repartida', nombre: 'q', pieza: 'barra', desde: 'B', hasta: 'D', q: 2, medida: 'barra', dir: [0.6, -0.8] }],
  partes: [{ id: 'barra', pieza: 'barra', nombre: 'barra BD', art: 'la' }, { id: 'viga', pieza: 'viga', nombre: 'viga ABC', art: 'la' }],
  separa: { barra: [0, 1.2] },
  cotas: { abajo: [0, 3, 7], derecha: [0, 3] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en A, C y D, y fuerza que transmite el carrito.', pide: ['By', 'Dx', 'Dy', 'R_A', 'Cx', 'Cy'], final: true },
    { id: 'b', texto: 'Diagramas de flectores, cortantes y axiles.', leyes: ['BD', 'AB', 'BC'] },
  ],
  camino: ['barra:M:D', 'barra:Fx', 'barra:Fy', 'viga:M:C', 'viga:Fx', 'viga:Fy'],
};

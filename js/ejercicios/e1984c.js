export default {
  id: '1984-puente', titulo: '1984 · Puente con tramo central apoyado', resumen: 'Dos pilares y tramo central', grupo: 'carritos',
  enunciado: 'Dos pilares empotrados sostienen los voladizos ABC y DEF. El tramo central CD está articulado en D y se apoya en C con un carrito, que solo transmite fuerza vertical y deja libre la dilatación.',
  puntos: { A: [0, 40], B: [40, 40], C: [60, 40], D: [80, 40], E: [100, 40], F: [140, 40], G: [40, 0], H: [100, 0] },
  piezas: [{ id: 'vizq', puntos: ['A', 'B', 'C'] }, { id: 'pizq', puntos: ['G', 'B'] }, { id: 'tramo', puntos: ['C', 'D'] }, { id: 'vder', puntos: ['D', 'E', 'F'] }, { id: 'pder', puntos: ['E', 'H'] }],
  soldados: [{ punto: 'B', piezas: ['vizq', 'pizq'] }, { punto: 'E', piezas: ['vder', 'pder'] }],
  apoyos: [{ punto: 'G', tipo: 'empotramiento' }, { punto: 'H', tipo: 'empotramiento' }],
  contactos: [{ punto: 'C', de: 'tramo', eje: 'y' }],
  cargas: [{ tipo: 'puntual', nombre: 'P_1', punto: 'A', F: [0, -50] }, { tipo: 'puntual', nombre: 'P_2', punto: 'F', F: [0, -50] }, { tipo: 'repartida', nombre: 'q', pieza: 'tramo', desde: 'C', hasta: 'D', q: 10, medida: 'barra' }],
  partes: [{ id: 'tramo', pieza: 'tramo', nombre: 'tramo CD', art: 'el' }, { id: 'izq', pieza: 'vizq', nombre: 'pieza ABCG', art: 'la' }, { id: 'der', pieza: 'vder', nombre: 'pieza DEFH', art: 'la' }],
  separa: { izq: [-7, 0], tramo: [0, 14], der: [7, 0] },
  cotas: { abajo: [0, 40, 60, 80, 100, 140], derecha: [0, 40] },
  preguntas: [
    { id: 'a', texto: 'Fuerzas que transmite el tramo central y reacciones en G y H.', pide: ['Dx', 'Cy', 'Dy', 'Gx', 'Gy', 'M_G', 'Hx', 'Hy', 'M_H'], final: true },
    { id: 'b', texto: 'Diagramas de flectores, cortantes y axiles.', leyes: ['AB', 'BC', 'CD', 'DE', 'EF', 'GB', 'EH'] },
  ],
  camino: ['tramo:Fx', 'tramo:M:D', 'tramo:Fy', 'izq:Fx', 'izq:Fy', 'izq:M:G', 'der:Fx', 'der:Fy', 'der:M:H'],
};

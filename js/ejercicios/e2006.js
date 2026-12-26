export default {
  id: '2006', titulo: '2006 · Pórtico con rótula', resumen: 'Dos piezas unidas por una rótula', grupo: 'rotulas',
  enunciado: 'Dos piezas rígidas, unidas con una articulación en G, están articuladas en A y en J.',
  puntos: { A: [0, 2], B: [0, 6], C: [3, 6], D: [3, 8], E: [3, 4], F: [6, 4], G: [6, 6], H: [6, 2], I: [9, 6], J: [9, 0] },
  piezas: [{ id: 'izq', puntos: ['A', 'B', 'C'] }, { id: 'dce', puntos: ['D', 'C', 'E', 'F'] }, { id: 'hfg', puntos: ['H', 'F', 'G'] }, { id: 'der', puntos: ['G', 'I', 'J'] }],
  soldados: [{ punto: 'C', piezas: ['izq', 'dce'] }, { punto: 'F', piezas: ['dce', 'hfg'] }],
  apoyos: [{ punto: 'A', tipo: 'fijo' }, { punto: 'J', tipo: 'fijo' }],
  cargas: [{ tipo: 'puntual', nombre: 'P_1', punto: 'D', F: [100, 0] }, { tipo: 'puntual', nombre: 'P_2', punto: 'H', F: [100, 0] },
    { tipo: 'repartida', nombre: 'q_1', pieza: 'dce', desde: 'E', hasta: 'F', q: 10, medida: 'barra' }, { tipo: 'repartida', nombre: 'q_2', pieza: 'der', desde: 'G', hasta: 'I', q: 5, medida: 'barra' }],
  partes: [{ id: 'der', pieza: 'der', nombre: 'pieza GIJ', art: 'la' }, { id: 'izq', pieza: 'izq', nombre: 'pieza izquierda', art: 'la' }],
  separa: { der: [1.8, 0] },
  cotas: { abajo: [0, 3, 6, 9], derecha: [0, 2, 4, 6, 8] },
  preguntas: [
    { id: '1', texto: 'Reacciones de vínculo en A y J.', pide: ['Jx', 'Jy', 'Ax', 'Ay'], final: true },
    { id: '2', texto: 'Diagramas acotados de flector, cortante y axil.', leyes: ['AB', 'BC', 'DC', 'CE', 'EF', 'HF', 'FG', 'GI', 'IJ'] },
  ],
  camino: ['der:M:G~', 'completa:M:A', 'completa:Fx', 'completa:Fy'],
};

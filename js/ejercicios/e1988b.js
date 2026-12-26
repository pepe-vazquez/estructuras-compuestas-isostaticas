export default {
  id: '1988-arco', titulo: '1988 · Arco sobre celosía', resumen: 'Arco triarticulado y celosía', grupo: 'celosias',
  enunciado: 'El arco triarticulado DGHF está formado por la pieza DGH y la barra HF, y se apoya en los nudos D y F de la celosía. La carga sobre HF es horizontal y actúa por metro de barra.',
  puntos: { A: [0, 0], B: [3, 0], C: [6, 0], D: [0, 3], E: [3, 3], F: [6, 3], G: [0, 7], H: [3, 7] },
  piezas: [{ id: 'dgh', puntos: ['D', 'G', 'H'] }, { id: 'hf', puntos: ['H', 'F'] }, ...['AB', 'BC', 'AD', 'BE', 'CF', 'DE', 'EF', 'BD', 'CE'].map(b => ({ puntos: [...b] }))],
  apoyos: [{ punto: 'A', tipo: 'fijo' }, { punto: 'B', tipo: 'movil' }],
  cargas: [{ tipo: 'repartida', nombre: 'q_1', pieza: 'dgh', desde: 'G', hasta: 'H', q: 4, medida: 'barra' }, { tipo: 'repartida', nombre: 'q_2', pieza: 'hf', desde: 'H', hasta: 'F', q: 3, medida: 'barra', dir: [-1, 0] }],
  partes: [{ id: 'dgh', pieza: 'dgh', nombre: 'pieza DGH', art: 'la' }, { id: 'hf', pieza: 'hf', nombre: 'barra HF', art: 'la' }, { id: 'celosia', pieza: 'AB', nombre: 'celosía', art: 'la' }],
  nudos: ['F', 'C', 'E', 'D', 'A'],
  separa: { dgh: [-0.8, 1.6], hf: [0.8, 1.6] },
  cotas: { abajo: [0, 3, 6], derecha: [0, 3, 7] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en A y B, y fuerzas en las articulaciones D, H y F.', pide: ['Ax', 'By', 'Ay', 'Fy', 'Dy', 'Dx', 'Fx', 'Hx', 'Hy'], final: true },
    { id: 'b', texto: 'Diagramas de flectores, cortantes y axiles del arco.', leyes: ['DG', 'GH', 'HF'] },
    { id: 'c', texto: 'Esfuerzos axiles en las barras de la celosía.', pide: ['N_EF', 'N_CF', 'N_CE', 'N_BC', 'N_DE', 'N_BE', 'N_BD', 'N_AD', 'N_AB'] },
  ],
  camino: ['completa:Fx', 'completa:M:A', 'completa:Fy', 'celosia:M:D', 'celosia:Fy', 'dgh:M:H', 'celosia:Fx', 'dgh:Fx', 'dgh:Fy', 'nudo-F:Fx', 'nudo-F:Fy', 'nudo-C:Fy', 'nudo-C:Fx', 'nudo-E:Fx', 'nudo-E:Fy', 'nudo-D:Fx', 'nudo-D:Fy', 'nudo-A:Fx'],
};

export default {
  id: '1996', titulo: '1996 · Celosía, cable y pórtico', resumen: 'Celosía, cable y pórtico', grupo: 'prototipo',
  enunciado: 'La celosía se articula en G sobre el pilar BDG y se ata con el cable EM al voladizo del pórtico. En D el pilar y la viga están unidos rígidamente.',
  puntos: { A: [0, 0], C: [3, 4], D: [7, 4], E: [9.5, 4], F: [10, 4], B: [7, 0], G: [7, 6], J: [2, 7.5], K: [4.5, 7.5], L: [7, 7.5], M: [9.5, 7.5], H: [4.5, 6.75], I: [8.25, 6.75] },
  piezas: [{ id: 'portico', puntos: ['A', 'C', 'D', 'E', 'F'] }, { id: 'pilar', puntos: ['B', 'D', 'G'] }, { puntos: ['E', 'M'], clase: 'tirante', incognita: 'T' },
    ...['JK', 'KL', 'LM', 'JH', 'KH', 'HL', 'HG', 'LG', 'IL', 'IM', 'GI'].map(b => ({ puntos: [...b] }))],
  soldados: [{ punto: 'D', piezas: ['portico', 'pilar'] }],
  apoyos: [{ punto: 'A', tipo: 'fijo' }, { punto: 'B', tipo: 'movil' }],
  cargas: [{ tipo: 'puntual', nombre: 'P', punto: 'J', F: [0, -10] }, { tipo: 'repartida', nombre: 'q', pieza: 'portico', desde: 'A', hasta: 'F', q: 2, medida: 'barra' }],
  partes: [{ id: 'celosia', pieza: 'JK', nombre: 'celosía', art: 'la' }, { id: 'portico', pieza: 'portico', nombre: 'pórtico', art: 'el' }],
  nudos: ['K', 'L'],
  cortes: [['KL', 'HL', 'HG'], ['LM', 'IL', 'GI']],
  separa: { celosia: [0, 1.7] }, // cuánto se aparta cada subestructura en el dibujo donde se elige
  cotas: { abajo: [0, 3, 7, 9.5, 10], arriba: [2, 4.5, 7, 8.25, 9.5], derecha: [0, 4, 6, 6.75, 7.5] },
  preguntas: [
    { id: '1', texto: 'Esfuerzos en las barras KL, HL y HG de la estructura articulada, por el método más apropiado.', pide: ['N_KL', 'N_HL', 'N_HG'] },
    { id: '2', texto: 'Esfuerzo al que está sometido el cable.', pide: ['T'] },
    { id: '3', texto: 'Reacciones y esfuerzos internos del pórtico, con sus diagramas acotados de flectores, cortantes y axiles.', pide: ['Ax', 'Ay', 'By', 'T', 'Gx', 'Gy'], leyes: ['AC', 'CD', 'DE', 'EF', 'BD', 'DG'], final: true },
    { id: '4', texto: 'Barras de la celosía que no trabajan.', pide: ['N_KH', 'N_HL', 'N_IL', 'N_LG'], nulas: true },
  ],
  camino: ['completa:Fx', 'completa:M:A', 'completa:Fy', 'celosia:M:G', 'celosia:Fx', 'celosia:Fy',
    'corte-KL-HL-HG-izq:M:H', 'corte-KL-HL-HG-izq:M:J', 'corte-KL-HL-HG-izq:M:L', 'nudo-K:Fy', 'corte-LM-IL-GI-der:M:M', 'nudo-L:Fy'],
};

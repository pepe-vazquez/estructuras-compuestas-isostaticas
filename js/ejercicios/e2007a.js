export default {
  id: '2007-celosia', titulo: '2007 · Pórtico y celosía', resumen: 'Pórtico, rótula y celosía', grupo: 'celosias', portico: true,
  enunciado: 'El tramo ABC es rígido y está articulado en A. En C se une con una articulación a la celosía, que está articulada en I. La carga de 2 kN/m actúa a lo largo de toda la barra BC. La fuerza de 10 kN forma 45° con la horizontal.',
  puntos: { A: [3, 0], B: [0, 0], C: [6, 8], D: [10, 8], E: [10, 5], F: [14, 5], G: [14, 2], H: [18, 2], I: [18, -1] },
  piezas: [{ id: 'abc', puntos: ['A', 'B', 'C'] }, ...['CD', 'DE', 'CE', 'EF', 'DF', 'FG', 'EG', 'GH', 'FH', 'HI', 'GI'].map(b => ({ puntos: [...b] }))],
  apoyos: [{ punto: 'A', tipo: 'fijo' }, { punto: 'I', tipo: 'fijo' }],
  cargas: [{ tipo: 'repartida', nombre: 'q', pieza: 'abc', desde: 'B', hasta: 'C', q: 2, medida: 'barra' }, { tipo: 'puntual', nombre: 'P', punto: 'F', F: [-10 * Math.SQRT1_2, -10 * Math.SQRT1_2] }],
  partes: [{ id: 'abc', pieza: 'abc', nombre: 'tramo ABC', art: 'el' }, { id: 'celosia', pieza: 'CD', nombre: 'celosía', art: 'la' }],
  cortes: [['EG', 'EF', 'DF']],
  separa: { celosia: [2.4, 0] },
  cotas: { abajo: [0, 3, 6, 10, 14, 18], derecha: [-1, 0, 2, 5, 8] },
  preguntas: [
    { id: 'a', texto: 'Reacciones en los vínculos A e I.', pide: ['Ax', 'Ay', 'Ix', 'Iy'], final: true },
    { id: 'b', texto: 'Leyes y diagramas acotados de flectores, cortantes y axiles en el tramo ABC.', leyes: ['AB', 'BC'] },
    { id: 'c', texto: 'Esfuerzos en las barras EG, EF y DF por el método de las secciones.', pide: ['N_EG', 'N_DF', 'N_EF'] },
  ],
  camino: ['abc:M:C~', 'completa:M:I', 'completa:Fx', 'completa:Fy', 'corte-EG-EF-DF-der:M:F', 'corte-EG-EF-DF-der:M:E', 'corte-EG-EF-DF-der:Fx'],
};

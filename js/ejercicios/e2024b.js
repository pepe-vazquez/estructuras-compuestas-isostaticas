const h = 2.17, x = i => 1.25 + 2.5 * i;
export default {
  id: '2024-celosia', titulo: '2024 · Celosía y cable parabólico', resumen: 'Celosía colgada con un cable entre dos nudos', grupo: 'cables',
  enunciado: 'De la celosía, colgada en A y en B, cuelga entre G y H un cable parabólico. Q es la carga por metro horizontal del cable y J es su punto más bajo. El examen llama G a dos nudos: aquí, el del cordón inferior se llama K.',
  puntos: { A: [x(0), 0], F: [x(1), 0], L: [x(2), 0], M: [x(3), 0], N: [x(4), 0], B: [x(5), 0], C: [0, -h], E: [2.5, -h], K: [5, -h], P: [7.5, -h], Q: [10, -h], R: [12.5, -h], D: [15, -h], G: [0, -h - 2.5], J: [null, -h - 2.5 - 0.95], H: [15, -h - 2.5] },
  piezas: [...'AF FL LM MN NB CE EK KP PQ QR RD AC AE EF FK KL LP PM MQ QN NR RB BD CG EG DH RH'.split(' ').map(b => ({ puntos: [...b] })), { id: 'cable', clase: 'cable', puntos: ['G', 'J', 'H'], bajo: 'J', nombre: 'cable GH', art: 'el' }],
  apoyos: [{ punto: 'A', tipo: 'fijo', giro: 180 }, { punto: 'B', tipo: 'movil', giro: 180 }],
  cargas: [{ tipo: 'repartida', nombre: 'Q', pieza: 'cable', desde: 'G', hasta: 'H', q: 5, medida: 'proyeccion', debajo: true }],
  partes: [{ id: 'celosia', pieza: 'AF', nombre: 'celosía', art: 'la' }],
  nudos: ['G', 'C'], cortes: [['AF', 'EF', 'EK']],
  separa: { cable: [0, -2.4] },
  cotas: { arriba: [x(0), x(5)], abajo: [0, 2.5, 5, 7.5, 10, 12.5, 15], izquierda: [-h - 3.45, -h - 2.5, -h, 0] },
  compruebaEn: 'C', // en los nudos interiores la letra queda sobre las barras
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en A y B.', pide: ['Ax', 'By', 'Ay'], final: true },
    { id: 'b', texto: 'Fuerzas transmitidas por el cable parabólico en los puntos G y H.', pide: ['H_c', 'V_G', 'V_H'] },
    { id: 'c', texto: 'Tracción máxima en el cable.', cable: 'cable' },
    { id: 'd', texto: 'Por el método de los nudos, barras AC, CE y GE.', pide: ['N_EG', 'N_CG', 'N_AC', 'N_CE'] },
    { id: 'e', texto: 'Por el método de las secciones, barras AF y EK.', pide: ['N_AF', 'N_EK'] },
  ],
  camino: ['completa:Fx', 'completa:M:A', 'completa:Fy', 'cable-izq:M:G', 'cable-izq:Fy', 'cable-der:Fy', 'nudo-G:Fx', 'nudo-G:Fy', 'nudo-C:Fy', 'nudo-C:Fx', 'corte-AF-EF-EK-izq:M:E', 'corte-AF-EF-EK-izq:M:F'],
};

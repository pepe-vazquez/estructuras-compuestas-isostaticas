// «La teoría en una página»: texto de Pepe, del 27-12-2026, con sus figuras. En pantalla ancha van en dos
// columnas sin huecos, en el orden en que aparecen al bajar; en el móvil, uno detrás de otro.
import { croquis } from '../dibujo/teoria.js';
import { alCambiar, t } from '../i18n.js';

const vec = s => `<span class="vec">${s}</span>`, parrafo = s => `<p>${s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</p>`, formula = (...l) => `<div class="f">${l.join('<br>')}</div>`;
const figura = (id, pie) => `<figure class="thf">${croquis[id]()}<figcaption>${pie}</figcaption></figure>`;
/** En el móvil cada fila se lee como una ficha: el encabezado de la columna va delante de cada dato. */
const tabla = ([cab, ...filas]) => `<table class="tht"><thead><tr>${cab.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas.map(([v, ...r]) => `<tr><th scope="row">${v}</th>${r.map((c, i) => `<td data-col="${cab[i + 1]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const apartados = () => [
  [t('1. Estructuras compuestas'),
    parrafo(t('Una estructura compuesta reúne varias subestructuras que se transmiten acciones a través de sus vínculos. Pueden ser del mismo tipo o de tipos distintos, como una celosía sustentada por dos pórticos.')),
    figura('conjunto', t('Tres subestructuras: una celosía y los dos pórticos que la sustentan. La articulación A y el carrito B son sus uniones.')),
    parrafo(t('Para estudiar cómo se apoya la celosía basta considerar las cargas que recibe y las acciones que le transmiten los pórticos. Los axiles de sus barras son interiores a la celosía y no aparecen en el equilibrio de esta como conjunto.')),
  ],
  [t('2. Separación en subestructuras'),
    parrafo(t('Una estructura compuesta puede descomponerse en subestructuras para estudiar el equilibrio de cada una. Una subestructura puede incluir varias barras y nudos.')),
    parrafo(t('**El contorno de la subestructura aislada determina qué acciones deben representarse.** Se conservan las cargas aplicadas a esa subestructura y se sustituye cada vínculo que la une al resto por las acciones que transmite. Los vínculos que quedan íntegramente dentro del contorno se mantienen.')),
    figura('contorno', t('El contorno corta las dos uniones de la celosía. En su lugar aparecen las acciones de los pórticos: dos componentes en A y una fuerza R<sub>B</sub> perpendicular a la barra inclinada. Las barras interiores se mantienen.')),
  ],
  [t('3. Vínculos y transmisión de acciones'),
    parrafo(t('En el plano, las acciones que puede transmitir un vínculo ideal dependen de los movimientos relativos que impide.')),
    tabla([
      [t('Vínculo'), t('Movimiento relativo permitido'), t('Acciones que puede transmitir')],
      [t('Articulación'), t('Giro'), t('Dos componentes de fuerza, sin momento')],
      [t('Carrito sin rozamiento'), t('Desplazamiento a lo largo de la guía y giro'), t('Una fuerza normal a la guía')],
      [t('Deslizadera rígida sin rozamiento'), t('Desplazamiento a lo largo de la guía'), t('Una fuerza normal a la guía y un momento')],
      [t('Unión rígida'), t('Ninguno'), t('Dos componentes de fuerza y un momento')],
    ]),
    parrafo(t('El carrito y la deslizadera rígida permiten el mismo desplazamiento. La deslizadera rígida impide además el giro relativo y por ello puede transmitir un momento.')),
    parrafo(t('El empotramiento es una unión rígida con el terreno. Impide ambos desplazamientos y el giro.')),
    figura('vinculos', t('Trazo fino con puntas abiertas: movimiento que el vínculo permite. Flecha naranja discontinua: acción que recibe la barra. F<sub>n</sub> es normal a la guía y F<sub>t</sub> sigue su dirección.')),
  ],
  [t('4. Acción y reacción'),
    parrafo(t('La fuerza que una subestructura ejerce sobre otra es igual y opuesta a la que recibe de ella. Si el vínculo transmite un momento, los momentos de enlace también son opuestos.')),
    formula(`${vec('F')}<sub>A→B</sub> = −${vec('F')}<sub>B→A</sub>`, 'M<sub>A→B</sub> = −M<sub>B→A</sub>'),
    parrafo(t('Al reunir ambas subestructuras, las acciones mutuas se cancelan. Una carga exterior aplicada en la unión permanece y se contabiliza una sola vez.')),
    parrafo(t('Si en una articulación concurren varias barras o subestructuras, todas las fuerzas que actúan sobre el nudo se equilibran conjuntamente. No tienen por qué compensarse dos a dos.')),
    figura('accion', t('Al separar en la articulación G, cada extremo recibe las mismas componentes con sentidos opuestos, dibujadas con los mismos ejes.')),
  ],
  [t('5. Bielas y tirantes'),
    parrafo(t('Una barra recta biarticulada, sin otras acciones, transmite una fuerza según la recta que une sus articulaciones. Su dirección es conocida y solo queda por determinar el valor del axil.')),
    parrafo(t('Una biela puede trabajar a tracción o a compresión, y se llama tirante cuando trabaja a tracción. Un cable solo puede trabajar a tracción. Cuando una barra recibe una carga transversal intermedia, deja de ser una biela biarticulada y ya no se puede deducir la dirección de sus reacciones a partir de su eje.')),
    figura('bielas', t('Fuerzas que recibe la barra en sus extremos: hacia fuera a tracción y hacia dentro a compresión.')),
  ],
  [t('6. Cables y poleas'),
    parrafo(t('Un mismo cable ideal que pasa por una polea ideal mantiene el valor de la tracción en ambos ramales. Cada ramal tira de la polea en su propia dirección.')),
    parrafo(t('**La carga que la polea transmite a su soporte es la suma vectorial de ambas tracciones**, si se desprecia el peso de la polea.')),
    formula(`${vec('R')} = ${vec('T')}<sub>1</sub> + ${vec('T')}<sub>2</sub>`, 'R = 2T cos (β / 2)'),
    parrafo(t('El ángulo β es el comprendido entre las dos fuerzas que el cable ejerce sobre la polea. La resultante sigue la bisectriz cuando es distinta de cero. La unión de dos cables independientes en un nudo no implica que sus tracciones sean iguales.')),
    figura('polea', t('A la izquierda, las fuerzas del cable sobre la polea, tangentes a ella. A la derecha, su suma: R sustituye a las dos y no se añade como otra carga.')),
    parrafo(t('En un cable sometido exclusivamente a cargas verticales, el equilibrio horizontal permite expresar las cuatro componentes de reacción de los extremos mediante tres incógnitas. Son la componente horizontal de la tracción, constante en todo el cable, y las dos reacciones verticales.')),
    parrafo(t('El equilibrio vertical y el de momentos del cable completo proporcionan otras dos ecuaciones independientes. Hace falta un dato adicional.')),
    parrafo(t('**Si se conoce la flecha en un punto interior de posición horizontal conocida, se obtiene la ecuación que falta aislando un lado del cable y tomando momentos respecto de ese punto.** La tracción en el corte no genera momento porque su brazo es nulo.')),
    figura('cable', t('La flecha f, medida desde la horizontal de los apoyos, es el brazo de H respecto de C. La tracción T del corte pasa por C.')),
  ],
  [t('7. Equilibrio del conjunto y de las subestructuras'),
    parrafo(t('Una estructura plana puede ser isostática aunque tenga más de tres componentes de reacción exterior desconocidas. El equilibrio de una subestructura permite establecer relaciones que el equilibrio global por sí solo no proporciona.')),
    parrafo(t('En una articulación interior, las fuerzas de enlace pasan por el centro de la articulación. Al tomar momentos respecto de ese punto para una de las subestructuras, ambas componentes desaparecen de la ecuación.')),
    parrafo(t('Las ecuaciones del conjunto se obtienen combinando las de las subestructuras. No deben contarse dos veces como ecuaciones independientes.')),
    figura('articulado', t('Los puntos A, G y B no están alineados. Al tomar momentos en G para la subestructura AG, H<sub>G</sub> y V<sub>G</sub> no aparecen en la ecuación.')),
  ],
  [t('8. Elección de la subestructura que se aísla'),
    parrafo(t('**No siempre interesa separar todas las subestructuras.** Al agrupar varias, sus acciones mutuas desaparecen del equilibrio del grupo. Al separarlas, se pueden aprovechar las condiciones que impone cada vínculo.')),
    parrafo(t('La elección depende de la incógnita que se busca. **Busca primero una ecuación con una sola incógnita. Si no es posible, busca dos ecuaciones independientes con las mismas dos incógnitas.** A veces será necesario resolver simultáneamente un sistema mayor.')),
    parrafo(t('**Toma momentos en el punto donde haya más incógnitas.** Las fuerzas que pasan por él no generan momento y desaparecen de la ecuación.')),
    parrafo(t('Puede bastar una sola ecuación de una subestructura para determinar una fuerza que después interviene en el equilibrio de otra. No es imprescindible conocer de antemano todas las reacciones exteriores.')),
    figura('contornos', t('Línea discontinua: contorno del conjunto. Punteado con fondo: contorno parcial. Solo el parcial deja a la vista las fuerzas de unión en G.')),
  ],
];

/** Cada apartado va en la columna que antes queda libre, así que ninguno empieza más arriba que el anterior. El último cierra a todo el ancho. */
function coloca(caja) {
  const dos = getComputedStyle(caja).gridTemplateColumns.split(' ').length > 1, fin = [0, 0];
  for (const e of caja.children) {
    const ultimo = e === caja.lastElementChild, c = fin[0] <= fin[1] ? 0 : 1, alto = Math.ceil(e.getBoundingClientRect().height) + (ultimo ? 0 : 34), fila = (ultimo ? Math.max(...fin) : fin[c]) + 1;
    e.style.gridArea = dos ? `${fila} / ${ultimo ? '1' : c + 1} / span ${alto} / ${ultimo ? '-1' : 'auto'}` : ''; fin[c] += alto; // las filas miden 1 px: cada apartado ocupa tantas como su alto
  }
}

export function iniciarTeoria(caja) {
  const mide = new ResizeObserver(() => coloca(caja));
  const pinta = () => { mide.disconnect(); caja.innerHTML = apartados().map(([titulo, ...l]) => `<div class="thb"><h3>${titulo}</h3>${l.join('')}</div>`).join(''); for (const e of caja.children) mide.observe(e); coloca(caja); };
  alCambiar(pinta); pinta();
}

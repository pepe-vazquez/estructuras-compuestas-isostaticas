# Cambios

## Corrección de la 1.4: el pie se superponía a la teoría (27-12-2026)
- En pantalla ancha, el apartado 8 no reservaba su alto y el pie quedaba encima. Ahora lo reserva.
- Prueba nueva: el pie nunca puede empezar antes de que acabe la teoría, en los tres idiomas y a seis anchos.

## Versión 1.4: la teoría en una página (27-12-2026)
- Sección nueva entre el ejercicio y el pie, con ocho apartados y nueve figuras, en los tres idiomas. El texto lo aprobó Pepe.
- En pantalla ancha va en dos columnas sin huecos, en el orden en que aparecen los apartados al bajar. En el móvil, uno detrás de otro.
- Las figuras son esquemas genéricos, con los símbolos, los colores y el monigote de los ejercicios.
- Se dice «cable», no «tirante flexible», y se añade el criterio de tomar momentos donde hay más incógnitas (5.14), con su prueba en `pruebas/calculo.mjs`.
- Prueba nueva en `pruebas/navegador.cjs`. La que comprueba que el enunciado sigue a la vista mide ahora el ejercicio, no la página entera, que es más larga. El cálculo y el recorrido no cambian.

## Preguntas en las decisiones e imperativos en los botones (27-12-2026)
- La tira de cada paso pregunta: «¿Qué conviene aislar?», «¿Qué ecuación conviene plantear?» y «¿Cómo se resuelve?». El título de la primera etapa dice lo que se puede pulsar.
- Los botones de acción van en imperativo en los tres idiomas. «Modo oscuro» y la vuelta al portal no cambian, porque son comunes a todas las aplicaciones.
- El selector pregunta «¿Qué quieres resolver?». Las explicaciones, el cálculo y el recorrido no cambian.

## Terminología común en los tres idiomas (27-12-2026)
- Inglés: «barra quebrada» es *cranked member* (antes *broken*) y el voladizo que sobresale de un apoyo, *overhang*. *Cantilever* queda para la ménsula. *Carriage* se mantiene para el carrito entre dos barras.
- Gallego: «deslizadera» es *deslizadeira* (antes *corredoira*).
- En el ejercicio de 2000 se dice que la deslizadera es rígida (*ríxida*, *rigidly connected*), porque impide el giro.
- El README ya no dice «fase 3 en revisión». El cálculo y el recorrido no cambian.

## Versión 1.3: gallego e inglés (27-12-2026)
- La aplicación se puede usar en castellano, gallego e inglés, con el selector de la cabecera y el mismo comportamiento que Articuladas y Cables: idioma del navegador la primera vez, elección recordada y enlace directo con `?lang=`.
- Se traduce todo: enunciados, preguntas, explicaciones, dibujos y lectura para lectores de pantalla. En inglés, los números llevan punto decimal y «sen» se escribe «sin».
- Cambiar de idioma no pierde lo resuelto, lo que está aislado, las ecuaciones a la vista ni la pregunta elegida.
- Los textos en castellano, el cálculo y el recorrido no cambian.
- README en gallego e inglés.
- Pruebas nuevas: `pruebas/idiomas.mjs` y `pruebas/idiomas.cjs`.

## Autoría común en el pie (27-12-2026)
- El primer párrafo del pie y el README nombran a Claude como principal desarrollador y a ChatGPT como supervisor del trabajo, igual que en las otras aplicaciones.

## Versión 1.2: fuerzas al señalar (26-12-2026)
- En el dibujo donde se elige, al pasar el ratón por una opción, o al llegar a ella con el teclado, aparecen sus fuerzas con su nombre y se atenúa lo demás (criterio común 8.12). También en la estructura completa, los nudos y los cortes.
- Las reacciones van en rosa y las fuerzas de unión y los axiles en naranja discontinuo, también en la lista de la caja. Lo ya calculado lleva su valor.
- En el móvil no cambia: al tocar una caja se abre su esquema.
- Los nudos y los cortes de las celosías se dibujan a todo el ancho, para que quepan sus fuerzas.
- 1984: las letras D y F ya no salen dos veces. En 2020 la barra DE se dibuja vertical también al separar las piezas.
- Pruebas nuevas en `pruebas/senalar.cjs`.

## Versión 1.1: rigor (26-12-2026)
- El dibujo donde se elige dice cuántas ecuaciones útiles quedan: «3 incógnitas, quedan 2 ecuaciones útiles». Antes ponía siempre 3, aunque ya se hubieran usado (1985) o no fueran independientes (cables). El mensaje de cada elección sale del mismo recuento.
- Al volver a la misma subestructura, el mensaje se actualiza y dice qué ecuaciones ya se han usado.
- Una ecuación ya usada no se presenta como comprobación.
- La comprobación final dice que las operaciones son correctas y explica qué errores no detecta.
- Corregido un fallo anterior: con algunos despejes en otro orden, un paso no se podía desplegar o decía «undefined».
- Pruebas nuevas: el recuento frente a un rango calculado aparte, los mensajes, y 8 recorridos al azar por ejercicio con todo desplegado.

## Encabezado, pie y favicon comunes (26-12-2026)
- La banda del grupo de innovación con los logotipos, el título con la versión y el pie son los de Articuladas, Diagramas, Cables e Inercia. El modo claro u oscuro se cambia en el pie y se recuerda.
- Una casa gris, dibujada como estructura compuesta y a la izquierda de los logotipos, lleva a la página de aplicaciones.
- Favicon e iconos propios en `img/icons/` (el dibujo está en `icono.svg`): las dos subestructuras separadas, con las fuerzas de unión iguales y de sentido contrario.
- Los márgenes de la página son los de las otras aplicaciones. El cálculo no cambia.

## Cables con un punto de flecha conocida (26-12-2026)
- 2016-17: el recorrido empieza por el cable completo y sigue cortando en C. Antes, quien empezaba por el cable completo y seguía por el lado que no era el de su relación se quedaba sin salida.
- Los cables cortados ofrecen los dos lados en todos los ejercicios. Se admiten dos relaciones abiertas en función de la misma incógnita.
- Los avisos dicen qué ecuación falta y dónde se obtiene, y en qué subestructura sale sola una incógnita.
- Los cortes hablan de «lado izquierdo» y «lado derecho». La distancia directa lleva su ángulo recto en el dibujo.
- Las componentes de una fuerza proyectada van siempre en su punto de aplicación, también en las barras cortadas (1996 y soporte con celosía).
- Colores comunes a las cuatro aplicaciones.
- Pruebas nuevas: parejas de elecciones en los 28 ejercicios y los dos lados de cada cable.

## Proyecciones y cotas (25-12-2026)
- Las distancias en metros se escriben siempre con dos decimales.
- En las leyes, las fuerzas inclinadas se descomponen en x e y con su ángulo con la horizontal. Antes, en una barra vertical o inclinada, se usaba su ángulo con la barra (control de 2024 y mástil).
- Momentos de una fuerza perpendicular a la barra que la une con el punto: distancia directa, sobre la barra (1984 con carrito, 1985 y soporte).
- Comprobación final: el resto del redondeo se explica con su unidad y su porcentaje, y se verifica antes con todos los decimales.
- Dos pruebas nuevas impiden que se pierda cualquiera de las dos reglas.

## Fase 3: cables cargados y poleas
- Nueve ejercicios nuevos: control de noviembre de 2024, pórtico con cable y polea, mástil con polea, 2005-06, 2016-17, pieza colgada de 2000, 2015, celosía con cable de 2024 y dos celosías unidas por un cable. Con 2025, forman la pestaña «Cables y poleas».
- Cable parabólico, con sus extremos a la misma o a distinta altura; cable del que cuelga una pieza; carga incógnita; tracción dada y poleas.
- Reacción de una polea, tensión en el cable y descenso de un apoyo.
- En las celosías de barras cortas, el axil se escribe a lo largo de cada barra.
- Corregidos los enunciados de 1985, 2000 (deslizadera) y 2006 según las respuestas de Pepe.
- La comprobación final redondea igual que los números escritos.
- La comprobación final no usa ningún punto en el que ya se hayan tomado momentos, tampoco si se tomaron en otra parte. Si el alumno los gasta todos, se comprueba con una suma de fuerzas sin plantear.
- Los 28 ejercicios tienen sólido libre final y comprobación. Si no se piden todas las reacciones, se dibuja y se comprueba la parte resuelta.
- En el dibujo del enunciado, las cargas repartidas llevan siempre su valor.
- En el móvil, los dibujos se ven enteros. Los que quedan pequeños tienen un botón para ampliarlos.
- La letra de cada nudo y la flecha de cada reacción quedan siempre más cerca de su nudo que de cualquier otro, si hay sitio.
- En las estructuras que no son un pórtico, los diagramas dicen a qué lado van los positivos en los tramos verticales.

## Fase 2: los demás exámenes sin cables cargados
- Quince ejercicios nuevos, agrupados por tipo: celosías con pórticos y ménsulas, carritos, y rótulas, bielas y deslizadera.
- Vínculos nuevos: empotramiento, deslizadera, apoyo en plano inclinado y carrito entre dos subestructuras. Cargas en cualquier dirección y momentos aplicados.
- Sustitución entre dos subestructuras: se despeja una incógnita en una y se sustituye en la otra.
- Los coeficientes de una relación se escriben con los decimales necesarios (0,375), porque después multiplican a otro resultado.
- Los dibujos que no caben al lado del texto pasan debajo. Las etiquetas del dibujo donde se elige se reparten mejor en el móvil.
- El signo de los diagramas se corta en el cero exacto.

## Cuarta versión del prototipo
- Se elige qué se aísla sobre el dibujo de la estructura dividida, con incógnitas y ecuaciones en cada opción.
- «Cambiar de elección» en cualquier momento, sin perder lo resuelto.
- «Subestructura» en lugar de «parte». Nudos y cortes, por su nombre.

## Tercera versión del prototipo
- Un solo recorrido en un sitio fijo: parte, ecuación, resultado. Lo resuelto se recoge encima.
- Ecuaciones que se muestran y se ocultan, varias a la vez, con respuesta a cada elección.
- Sustitución desarrollada en cinco pasos.
- Esquemas de los tramos con proyecciones, ángulo y brazos, como en Diagramas.
- «No genera momento» y operaciones intermedias plegadas.

## Segunda versión del prototipo
- Monigote de Diagramas en momentos, comprobaciones y tramos. Cada comprobación tiene su propio esquema.
- Pasos en tres tiempos y elección propia junto a «Siguiente paso».
- Enunciado fijo a la izquierda con los resultados obtenidos sobre él; en el móvil se abre con un botón.
- 2025 con 5 ecuaciones. En 1996, EM se llama siempre cable.
- Fuerzas que no intervienen, más oscuras.

## Prototipo, fase 1
- Cuatro ejercicios resueltos paso a paso, con elección propia de la ecuación y resolución de una sola pregunta.
- Esquema de cada paso, leyes, diagramas de N, V y Mf, y tracciones, ángulos y forma del cable.
- Dos cálculos independientes que se contrastan.
- Pruebas de cálculo, de navegador y de contraste.

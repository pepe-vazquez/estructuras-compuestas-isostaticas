# Arquitectura

| Carpeta | Qué hace | No puede leer |
|---|---|---|
| `js/ejercicios` | Datos: puntos, piezas, apoyos, cargas, preguntas y camino de clase | |
| `js/modelo` | Prepara el modelo: bielas, partes, celosías, resultantes | motor, didáctica, dibujo |
| `js/motor` | Cálculo completo: todas las ecuaciones a la vez y diagnóstico | didáctica, dibujo |
| `js/didactica` | Método de clase: sólidos, ecuaciones, resolución por pasos, leyes, cable | motor, dibujo |
| `js/dibujo` | Esquemas, cotas y diagramas en SVG | motor |
| `js/textos` | Frases de la explicación, artículos y contracciones de cada idioma, y ejercicios traducidos | motor, didáctica |
| `js/i18n.js`, `js/idiomas/` | Idioma elegido, selector y diccionarios: la clave es el texto en castellano | |
| `js/contraste.js` | Compara los dos cálculos | |
| `js/app.js` | Ventana y recorrido. Guarda la lista de pasos y qué se está mirando | |
| `js/vista/` | Cómo se escribe cada paso: ecuaciones, sustitución, leyes y resultados | |
| `js/dibujo/despiece.js` | La estructura dividida, donde se elige qué se aísla. `separa`, en cada ejercicio, dice cuánto se aparta cada subestructura | |
| `js/vista/teoria.js`, `js/dibujo/teoria.js` | «La teoría en una página»: textos y figuras fijas | |
| `js/dibujo/tramo.js` | Esquema de cada tramo, con proyecciones y brazos | |

**Datos de un ejercicio.** Además de puntos, piezas, apoyos, cargas, partes, preguntas y camino: `grupo` (pestaña), `contactos` (carritos: punto, pieza que rueda y eje de la fuerza), `soldados`, `dir` (dirección de una carga o ángulo del plano de un apoyo), `en` (parte con la que va una carga situada en una articulación), cargas de tipo `momento` y apoyos `empotramiento` y `guia`. En el camino, `~` significa que la ecuación deja una incógnita en función de otra.

**Cables y poleas.** Un cable tiene `conocido` (punto cuya altura se da y por el que se corta) o `bajo` (punto más bajo de un cable parabólico, con su altura; la posición se calcula en `js/modelo/cable.js`). `lados` dice qué cortes se ofrecen. `dato`, en un tirante, es una tracción conocida; `incognita: true`, en una carga, la convierte en incógnita. `poleas`, `notas`, `vigas`, `diametro` y `debajo` (carga dibujada bajo el cable) son datos del ejercicio. Las preguntas pueden pedir `bajo`, `cable`, `polea`, `tension` o `descenso`, que resuelven `js/didactica/cable.js` y `js/didactica/poleas.js`.

**Una sola fuente.** Cada ecuación es una lista de términos con signo, factores y brazo. De ella salen el texto, el número y el dibujo, así que una cota o un signo no pueden decir algo distinto de lo escrito.

**Estado.** Es la lista de ecuaciones elegidas. Todo se vuelve a obtener de ella, y por eso deshacer o cambiar de camino no pierde lo resuelto.

**Idiomas.** Al cambiar de idioma se rehacen los modelos con el ejercicio traducido y se vuelve a pintar. La lista de pasos no depende del idioma, así que no se pierde nada.

**Rótulos.** `svg.js` los coloca al final, cuando conoce barras, flechas y cotas, y busca el sitio libre más cercano.

**Entrega.** `herramientas/un-archivo.mjs` reúne todo en un HTML que se abre sin servidor.

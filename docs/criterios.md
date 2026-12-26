# Criterios de clase que cumple la aplicación

Los criterios comunes a todas las aplicaciones, de cálculo y de dibujo, están en un documento único: https://claude.ai/artifact/Fo8baz9xDjwCBiwHHAUVG3 (copia de trabajo en `/mnt/project-files/criterios/criterios.md`). Si algo de aquí lo contradice, vale aquel, salvo lo que en él figura como propuesta, que está pendiente de Pepe. Aquí queda lo propio de Compuestas y cómo se aplica lo común en esta aplicación.

**Qué es la aplicación**
- Una colección de ejercicios preparados, de distintos tipos, para que el alumno practique la resolución sin introducir la geometría. Es lo que la distingue de las otras aplicaciones de la asignatura, y guía lo que se añada después (Pepe, 25-12-2026).
- Cada ejercicio nuevo se elige por lo que enseña y entra completo: enunciado, dibujo, camino de clase, comprobación y diagramas.

**Camino**
- Se sigue el camino con menos operaciones. Primero las ecuaciones con una sola incógnita; el sistema de dos, solo si no hay otra salida y por sustitución.
- Se admite cualquier otra ecuación válida. Lo ya resuelto se conserva y el resto del camino se adapta.
- Da lo mismo empezar por momentos o por sumatorio de fuerzas: se arranca por donde se vean con más claridad las incógnitas.
- La simetría de un nudo se aprovecha (1984, nudo E).
- No se calcula lo que no hace falta (2025, V_E).
- **Cables con un punto de flecha conocida** (Pepe, 26-12-2026): el cable completo solo da dos ecuaciones independientes para sus tres incógnitas. La que falta se obtiene cortando el cable en el punto cuya flecha se conoce y tomando momentos en él con un solo lado, el izquierdo o el derecho. El alumno puede elegir cualquiera de los dos y siempre llega al resultado. Si el cable es parabólico, se corta en su punto más bajo.
- **Ninguna elección razonable queda sin salida**: si una ecuación no basta, se dice qué falta y dónde se obtiene, y si no aporta nada nuevo, también se dice.
- Al final se comprueba con momentos en un punto no utilizado y, si la suma no da cero, se dice qué porcentaje es del término mayor y que se debe a escribir con dos decimales. Antes de decirlo, la aplicación comprueba que con todos los decimales da cero (Pepe, 26-12-2026). Solo comprueba las operaciones, no el planteamiento, y así se dice (criterio común 5.13).

- Si las dos incógnitas están en subestructuras distintas, se despeja una en la primera y se sustituye en la segunda (2006, celosía de 2007).

**Vínculos y cargas**
- El carrito transmite una sola fuerza, en la dirección en que no rueda. Los dos lados llevan la misma fuerza con sentido contrario.
- El empotramiento tiene tres reacciones, dos fuerzas y un momento en kN·m. La deslizadera, una fuerza perpendicular a la guía y un momento.
- El apoyo móvil en un plano inclinado y la biela articulada en el terreno tienen una sola incógnita, R, en su dirección.
- Una carga en una articulación va con una sola de las dos partes, y el ejercicio dice con cuál.
- Una misma carga repartida que sigue en la barra contigua se escribe entera en la estructura completa (2007, q · 8).

**Cables y poleas**
- Con cargas verticales, la componente horizontal H_c es la misma en todo el cable.
- El cable se corta en el punto cuya altura se conoce y se toman momentos en él. En el punto más bajo de un cable parabólico la tracción es horizontal, H_c, y sirven las tres ecuaciones.
- Si los extremos están a distinta altura, primero se busca el punto más bajo: momentos a los dos lados y se dividen las dos ecuaciones.
- Una polea sin rozamiento no cambia la tracción del cable. Sobre el nudo del que cuelga actúan las dos tracciones, T + P.
- Un cable con los dos extremos en la misma subestructura es interior: no aparece al aislarla.
- El cable se dibuja a trazos solo si su forma no se conoce todavía.
- El peso de una barra vertical se dibuja a su lado, con su resultante.

**Ecuaciones**
- Ejes horizontal y vertical. Una fuerza paralela al eje se escribe entera, sin sen 90° ni cos 0°.
- No se escriben las fuerzas sin proyección, sin brazo o que ya se sabe que valen 0.
- **Momentos: si la distancia perpendicular a la fuerza es fácil de ver, se usa; si no, se proyecta en x e y** (Pepe, 26-12-2026). Es fácil cuando la recta de la fuerza corta a 90°, en su punto de aplicación o en un nudo, a las barras que la unen en línea recta con el punto: la distancia se mide sobre la barra. Es la misma definición que en Diagramas. En el dibujo se acota y se marca el ángulo recto. No lo es si los une un cable o si queda fuera de las barras. Vale igual en ecuaciones, comprobaciones, tramos y dibujos.
- **Al proyectar se usa el ángulo con la horizontal**, y cada componente se pone siempre en el punto de aplicación de la fuerza, con su distancia horizontal o vertical (Pepe, 26-12-2026). En una barra cortada, ese punto es su nudo en el lado que se estudia. En una barra inclinada, cada componente se proyecta después con el ángulo α de la barra. La que va según la barra es directamente su axil (Pepe, 25-12-2026).
- **Las distancias en metros llevan siempre dos decimales** (`fmtL`), en cotas, ecuaciones, comprobaciones, leyes y textos. Las dos reglas tienen su prueba en `pruebas/calculo.mjs`.
- La carga repartida se escribe q · L, por metro de barra. En proyección, q por la longitud horizontal.

**Signos**
- Fuerzas positivas a la derecha y hacia arriba; momentos, antihorarios; axil, a tracción.
- dMf/dx = −V.
- Mf positivo por debajo en vigas y por dentro en pórticos. Todos los diagramas llevan ⊕ y ⊖ y el valor con su signo.

**Dibujos**
- Colores comunes a las cuatro aplicaciones: incógnita en rosa, reacción ya calculada en violeta, unión en naranja a trazos, cargas en verde azulado, tracción en verde y compresión en naranja rojizo. El rojo queda solo para los errores. Lo que no entra en la ecuación queda apagado, pero se tiene que leer en un proyector.
- **La comprobación nunca usa un punto ya usado** para tomar momentos, en ninguna parte de la estructura y sea cual sea el camino elegido.
- **El monigote es el mismo dibujo en todas las aplicaciones de la asignatura**: el de Diagramas de esfuerzos (`monigoteSVG` en `js/dibujo/figuras.js`). No se sustituye por otro. Está en todo punto de momentos, en las comprobaciones y en la sección de cada tramo, y mira hacia las fuerzas. Se acota cada brazo de la ecuación y ninguno más.
- En las leyes, el esquema lleva lo mismo que la ecuación: resultantes, brazos en función de x y, si la barra es inclinada, su ángulo α y cada fuerza proyectada sobre la barra y su perpendicular (`js/dibujo/tramo.js`). Las fuerzas van en el sentido supuesto y con su signo.
- En el sólido libre final cada fuerza se dibuja en su sentido real.
- Si una pieza sigue entera, el círculo de la articulación va al lado, sobre la barra que llega.

**Pensar antes de ver**
- Un solo recorrido, siempre en el mismo sitio: elegir la parte, elegir la ecuación y resolver. Lo resuelto se recoge encima por partes y la página no salta.
- Se elige sobre el dibujo de la estructura dividida. Al señalar una opción aparecen sus fuerzas, con el mismo sentido que en su esquema, y se atenúa lo demás (criterio común 8.12; Pepe, 26-12-2026). Cada opción lleva sus incógnitas y las ecuaciones útiles que le quedan (criterio común 3.2; Pepe, 26-12-2026), que se actualizan al resolver. Solo se cuenta: no se dice cuál conviene hasta que se elige o se pide.
- «Subestructura» es el pórtico, la viga, la celosía o el cable. Los nudos y los cortes no son subestructuras y se llaman por su nombre. La estructura completa, tampoco.
- La elección se puede cambiar en cualquier momento, antes y después de ver ecuaciones, sin perder lo resuelto.
- El botón principal lleva siempre al paso siguiente. Quien prefiera elegir pulsa la parte y las ecuaciones: cada una se ve con una pulsación y se oculta con otra, y puede haber varias a la vista.
- Cada elección tiene respuesta y su razón. Una parte con más incógnitas que ecuaciones no se resuelve entera, y se dice cuál conviene; si una ecuación suelta da un valor, no se trata como error.
- La sustitución se desarrolla: qué ecuaciones se combinan, qué se despeja, dónde se sustituye y cómo se vuelve a la primera.
- Quedan a la vista la ecuación con letras, con números y el resultado. Lo intermedio, en «Ver operaciones».
- Una fuerza que pasa por el punto «no genera momento». No se escribe «no da momento».
- El enunciado queda fijo a la izquierda, como en Articuladas, y los resultados aparecen sobre él cuando se obtienen: reacciones en violeta y en su sentido real, tracción en verde, compresión en naranja rojizo, barras nulas en gris.
- Cada elemento tiene un solo nombre.

- Al cortar un cable o una celosía se dice «lado izquierdo» y «lado derecho», no «parte».

**Seguridad**
- Dos cálculos independientes. Si no coinciden, la resolución se oculta y se avisa.
- Nada que no se haya obtenido aparece en textos, colores, dibujos ni descripciones.

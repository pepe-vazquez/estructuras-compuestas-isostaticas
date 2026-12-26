# Estructuras compuestas isostáticas

Aplicación docente para resolver a mano, paso a paso, estructuras isostáticas compuestas: barras, celosías, bielas, tirantes y cables. Estado: **fase 3 en revisión**, con veintiocho ejercicios, incluidos los de cables cargados y poleas.

- **Abrir sin instalar nada:** `entrega/estructuras-compuestas.html`, con doble clic.
- **Abrir el código:** desde esta carpeta, `python3 -m http.server` y entrar en `http://localhost:8000`.
- **Generar de nuevo la entrega:** `node herramientas/un-archivo.mjs`.

## Pruebas

```
python3 pruebas/referencias.py     # valores de referencia, calculados aparte (necesita numpy)
node pruebas/calculo.mjs           # valores, ecuaciones escritas, cotas, leyes, caminos y contraste
node pruebas/navegador.cjs [ids]   # la entrega en un navegador (necesita playwright)
node pruebas/senalar.cjs           # las fuerzas que salen al señalar cada opción
node pruebas/contraste.cjs         # qué hace la ventana si los dos cálculos no coinciden
```

La documentación está en `docs/`: criterios, arquitectura, plan y cambios. Es una aplicación independiente de las demás de la asignatura y no comparte código con ellas.

Pepe Vázquez-Rodríguez © 2026. Licencia MIT. Los logotipos institucionales pertenecen a sus respectivos titulares y no están incluidos en esta licencia.

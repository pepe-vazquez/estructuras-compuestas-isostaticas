[Castellano](README.md) · [Galego](README.gl.md) · **English**

# Statically determinate compound structures

Teaching app for solving statically determinate compound structures by hand, step by step: members, trusses, links, ties and cables. It has twenty-eight exercises, including those with loaded cables and pulleys. In Spanish, Galician and English.

- **Open the app:** https://pepe-vazquez.github.io/estructuras-compuestas-isostaticas/?lang=en
- **Open it without installing anything:** `entrega/estructuras-compuestas.html`, with a double click.
- **Open the code:** from this folder, `python3 -m http.server` and go to `http://localhost:8000`.
- **Rebuild the single-file version:** `node herramientas/un-archivo.mjs`.

## Languages

- The first time, the app opens in the language of the browser: Spanish, Galician or English. With other languages, it opens in English. After that it remembers the language chosen.
- You can link directly to a language by adding `?lang=es`, `?lang=gl` or `?lang=en` to the address. For example: https://pepe-vazquez.github.io/estructuras-compuestas-isostaticas/?lang=en
- Numbers use the format of each language: decimal comma in Spanish and Galician, decimal point in English. In English, "sen" is written "sin".
- Switching language does not lose the work in progress.

**Adding a new language.** The translations are in `js/idiomas/`, one file per language. The key of each text is the Spanish text itself.

1. Copy `en.js` with the code of the new language: `pt.js`, `fr.js`…
2. Translate the values, never the keys.
3. Add the language to `IDIOMAS` and `DIC` in `js/i18n.js`, and its articles and contractions to `js/textos/gramatica.js`.

`{0}`, `{1}`… are gaps filled with values. If a translation is missing, the Spanish text is shown. `node pruebas/idiomas.mjs` lists the missing texts.

## Tests

```
python3 pruebas/referencias.py     # reference values, calculated separately (needs numpy)
node pruebas/calculo.mjs           # values, written equations, dimensions, laws, paths and cross-check
node pruebas/idiomas.mjs           # missing translations, gaps, numbers and articles in each language
node pruebas/navegador.cjs [ids]   # the single-file version in a browser (needs playwright)
node pruebas/senalar.cjs           # the forces shown when pointing at each option
node pruebas/contraste.cjs         # what the page does if the two calculations do not agree
node pruebas/idiomas.cjs [ids]     # the three languages in a browser, without losing what is solved
```

The documentation is in `docs/`, in Spanish: criteria, architecture, plan and changes. The app is independent of the others in the course and shares no code with them.

App by Pepe Vázquez-Rodríguez, with Claude (Anthropic) as lead developer and ChatGPT as supervisor of the work.

Pepe Vázquez-Rodríguez © 2026. MIT licence. The institutional logos belong to their respective owners and are not covered by this licence.

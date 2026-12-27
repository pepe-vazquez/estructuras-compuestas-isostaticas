import { t } from '../i18n.js';

// Marco de un dibujo. Siempre se ve entero; si en una pantalla estrecha queda
// pequeño, lleva debajo un botón para ampliarlo y recorrerlo de lado.
const LEGIBLE = 450; // a partir de este ancho, en un móvil la letra queda pequeña

export const ampliar = o => (o.ancho > LEGIBLE ? `<div class="amp"><button type="button" class="lnk" data-ampliar aria-pressed="false">${t('Amplía el dibujo')}</button> <span>${t('Deslízalo hacia los lados.')}</span></div>` : '');
/** sitio: ancho disponible al lado del texto. Si no cabe, el dibujo pasa debajo («larga»). */
export const figura = (o, sitio = 1e9) => `<figure class="fig${o.ancho * 0.7 > sitio ? ' larga' : ''}">${o.svg}${ampliar(o)}</figure>`;

export function escuchaAmpliar(doc) {
  doc.addEventListener('click', ev => {
    const b = ev.target.closest('[data-ampliar]'); if (!b) return;
    const f = b.closest('.amp').previousElementSibling.parentElement, si = f.classList.toggle('grande');
    b.textContent = si ? t('Mira el dibujo entero') : t('Amplía el dibujo'); b.setAttribute('aria-pressed', si);
  });
}

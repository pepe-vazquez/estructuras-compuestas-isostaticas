// Modo claro y oscuro, como en las demás aplicaciones de la asignatura: el botón está en el pie y se recuerda la elección.
import { alCambiar, t } from '../i18n.js';

const SOL = '<path d="M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4"/><circle cx="12" cy="12" r="4"/>';
const LUNA = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', CLAVE = 'compuestas-tema';

export function iniciarTema(boton) {
  const raiz = document.documentElement, sistema = matchMedia('(prefers-color-scheme: dark)');
  const oscuro = () => (raiz.dataset.theme ? raiz.dataset.theme === 'dark' : sistema.matches);
  const pinta = () => {
    const d = oscuro(); boton.querySelector('span').textContent = d ? t('Modo claro') : t('Modo oscuro'); boton.querySelector('svg').innerHTML = d ? SOL : LUNA;
    boton.setAttribute('aria-pressed', String(d)); boton.title = d ? t('Cambiar a modo claro') : t('Cambiar a modo oscuro');
  };
  try { const g = localStorage.getItem(CLAVE); if (g === 'dark' || g === 'light') raiz.dataset.theme = g; } catch { /* sin memoria */ }
  boton.addEventListener('click', () => { const g = oscuro() ? 'light' : 'dark'; raiz.dataset.theme = g; try { localStorage.setItem(CLAVE, g); } catch { /* sin memoria */ } pinta(); });
  sistema.addEventListener('change', pinta); alCambiar(pinta); pinta();
}

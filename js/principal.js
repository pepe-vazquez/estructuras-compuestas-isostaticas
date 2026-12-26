import { iniciar } from './app.js';
import { resolverCompleto } from './motor/completo.js';
iniciar(document.getElementById('app'), { motor: resolverCompleto });

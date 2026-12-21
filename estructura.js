import inicio from './estructura-html/inicio.js';
import billetera from './estructura-html/billetera.js';
import movimiento from './estructura-html/movimiento.js';
import bancos from './estructura-html/bancos.js';
import metas from './estructura-html/metas.js';
import ajustes from './estructura-html/ajustes.js';
import navegacion from './estructura-html/navegacion.js';

const estructura = [
  inicio, billetera, movimiento, bancos, metas, ajustes, navegacion,
].join('');

document.body.insertAdjacentHTML('afterbegin', estructura);

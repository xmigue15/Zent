// Diálogo para eliminar un banco y confirmación de la eliminación.

import {
  BANCOS,
  esBancoValido,
  obtenerSaldoBanco,
  obtenerBancosActivos,
  eliminarBanco,
  obtenerLogoBanco,
  obtenerLogoPredeterminadoBanco,
  validarNombreBancoPersonalizado,
  validarNombreNuevoBanco,
  validarLogoBancoPersonalizado,
  guardarPersonalizacionBanco,
  crearBancoPersonalizado,
  obtenerColorBanco,
  obtenerNumeroTarjetaBanco,
  establecerSaldoBanco,
  transferirSaldoBancos,
} from './bancos.js';
import { totalApartadoCentavosBanco, eliminarAportesBanco } from './metas.js';
import {
  NUMEROS_TARJETA_BANCO,
  inicialesBanco,
  nombreVisibleBanco,
  logoVisibleBanco,
  logoTarjetaBanco,
  aplicarColorTarjetaPersonalizada,
  esLogoPersonalizado,
  pintarLogoEnContenedor,
  pintarAvatarBanco,
  procesarImagenLogo,
} from './bancos-ui.js';
import {
  SVG_LAPIZ,
  SVG_ELIMINAR,
  SVG_ACCION_MOVIMIENTOS,
} from './iconos-ui.js';
import { mostrarHistorial } from './historial-vista.js';


const listaBancosVista = document.querySelector('#lista-bancos-vista');

const dialogoEliminarBanco = document.querySelector('#dialogo-eliminar-banco');
const dialogoBancoAvatar = document.querySelector('#dialogo-banco-avatar');
const dialogoBancoNombre = document.querySelector('#dialogo-banco-nombre');
const dialogoBancoSaldo = document.querySelector('#dialogo-banco-saldo');
const dialogoBancoDetalle = document.querySelector('#dialogo-banco-detalle');

let bancoAEliminar = null;

let formatearMonto;
let cerrarDialogoAnimado;
let renderizar;
let renderizarBancos;
let limpiarBancoSeleccionadoEliminado;

export function abrirDialogoEliminarBanco(banco) {
  if (!esBancoValido(banco)) {
    return;
  }

  const nombreVisible = nombreVisibleBanco(banco);
  const logoVisible = logoVisibleBanco(banco, nombreVisible);
  const saldo = obtenerSaldoBanco(banco);

  bancoAEliminar = banco;
  pintarAvatarBanco(dialogoBancoAvatar, banco, logoVisible);
  dialogoBancoNombre.textContent = nombreVisible;
  dialogoBancoSaldo.textContent = `Saldo actual: ${formatearMonto(saldo)}`;
  dialogoBancoSaldo.classList.toggle('negativo', saldo < 0);
  let detalleEliminarBanco =
    `«${nombreVisible}» dejará de aparecer en Mis Bancos y su saldo ya no se sumará al saldo total de Inicio. Los movimientos ya guardados no se modifican.`;
  const apartadoBanco = totalApartadoCentavosBanco(banco);
  if (apartadoBanco > 0) {
    detalleEliminarBanco += ` También se liberarán ${formatearMonto(apartadoBanco / 100)} que tienes apartados desde este banco en tus metas de ahorro. Las metas se conservan.`;
  }
  dialogoBancoDetalle.textContent = detalleEliminarBanco;
  dialogoEliminarBanco.returnValue = '';
  dialogoEliminarBanco.classList.remove('cerrando');
  dialogoEliminarBanco.showModal();
}

function eliminarBancoConfirmado() {
  const banco = bancoAEliminar;
  bancoAEliminar = null;

  if (!banco) {
    return;
  }

  const eliminado = eliminarBanco(banco);

  if (eliminado) {
    eliminarAportesBanco(banco);
  }

  if (eliminado) {
    limpiarBancoSeleccionadoEliminado(banco);
  }

  renderizarBancos();
  renderizar();

  const siguienteBoton = listaBancosVista.querySelector('.banco-agregar');
  if (siguienteBoton) {
    siguienteBoton.focus({ preventScroll: true });
  }
}


function registrarEventosEliminarBanco() {
dialogoEliminarBanco.querySelector('form').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const accion = evento.submitter ? evento.submitter.value : '';
  cerrarDialogoAnimado(dialogoEliminarBanco, {
    valorRetorno: accion,
    alCerrar: () => {
      if (accion === 'eliminar') {
        eliminarBancoConfirmado();
      }
    },
  });
});

dialogoEliminarBanco.addEventListener('cancel', (evento) => {
  evento.preventDefault();
  cerrarDialogoAnimado(dialogoEliminarBanco, { valorRetorno: '' });
});

dialogoEliminarBanco.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    evento.preventDefault();
    cerrarDialogoAnimado(dialogoEliminarBanco, { valorRetorno: '' });
  }
});

dialogoEliminarBanco.addEventListener('close', () => {
  if (dialogoEliminarBanco.open) {
    return;
  }

  dialogoEliminarBanco.classList.remove('cerrando');

  if (dialogoEliminarBanco.returnValue === 'eliminar' && bancoAEliminar) {
    eliminarBancoConfirmado();
  }

  bancoAEliminar = null;
});

}

export function inicializarEliminarBancoVista(dependencias = {}) {
  formatearMonto = dependencias.formatearMonto;
  cerrarDialogoAnimado = dependencias.cerrarDialogoAnimado;
  renderizar = dependencias.renderizar;
  renderizarBancos = dependencias.renderizarBancos;
  limpiarBancoSeleccionadoEliminado = dependencias.limpiarBancoSeleccionadoEliminado;
  registrarEventosEliminarBanco();
}

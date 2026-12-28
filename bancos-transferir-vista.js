// Diálogo y lógica de transferencias de saldo entre bancos (con opción 4x1000).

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
import { aCentavos, calcularCuatroPorMilCentavos } from './dinero.js';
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


const botonTransferirBanco = document.querySelector('#boton-transferir-banco');
const dialogoTransferirBanco = document.querySelector('#dialogo-transferir-banco');
const formTransferirBanco = document.querySelector('#form-transferir-banco');
const transferirBancoTitulo = document.querySelector('#transferir-banco-titulo');
const transferirBancoOrigen = document.querySelector('#transferir-banco-origen');
const transferirBancoDestino = document.querySelector('#transferir-banco-destino');
const transferirBancoMonto = document.querySelector('#transferir-banco-monto');
const transferirBancoDisponible = document.querySelector('#transferir-banco-disponible');
const errorTransferirBanco = document.querySelector('#error-transferir-banco');
const botonCancelarTransferirBanco = document.querySelector('#cancelar-transferir-banco');
const botonConfirmarTransferirBanco = document.querySelector('#confirmar-transferir-banco');
const transferirBancoCuatroPorMilCampo = document.querySelector('#transferir-banco-cuatro-por-mil-campo');
const transferirBancoCuatroPorMil = document.querySelector('#transferir-banco-cuatro-por-mil');
const transferirBancoCuatroPorMilValor = document.querySelector('#transferir-banco-cuatro-por-mil-valor');

let formatearMonto;
let formatearEntradaMontoEditable;
let cerrarDialogoAnimado;
let renderizar;
let renderizarBancos;

function llenarSelectTransferencia(select, bancos) {
  if (!select) {
    return;
  }

  select.replaceChildren();
  for (const banco of bancos) {
    const option = document.createElement('option');
    option.value = banco;
    option.textContent = nombreVisibleBanco(banco);
    select.append(option);
  }
}

function actualizarDisponibleTransferencia() {
  if (!transferirBancoDisponible) {
    return;
  }

  const origen = transferirBancoOrigen ? transferirBancoOrigen.value : '';
  if (!origen) {
    transferirBancoDisponible.textContent = '';
    return;
  }

  const disponibleCentavos = Math.max(
    0,
    aCentavos(obtenerSaldoBanco(origen)) - totalApartadoCentavosBanco(origen)
  );
  transferirBancoDisponible.textContent = `Disponible para transferir desde ${nombreVisibleBanco(origen)}: ${formatearMonto(disponibleCentavos / 100)}.`;
}

function calcularCuatroPorMilTransferenciaCentavos(montoCentavos) {
  return calcularCuatroPorMilCentavos(montoCentavos);
}

function actualizarValorCuatroPorMilTransferencia() {
  if (!transferirBancoCuatroPorMilValor) {
    return;
  }

  const texto = transferirBancoMonto ? transferirBancoMonto.value.trim() : '';
  const monto = texto ? Number(texto.replace(/\./g, '').replace(',', '.')) : 0;
  const montoCentavos = Number.isFinite(monto) && monto > 0 ? aCentavos(monto) : 0;
  const valorCentavos = calcularCuatroPorMilTransferenciaCentavos(montoCentavos);
  transferirBancoCuatroPorMilValor.textContent = `+${formatearMonto(valorCentavos / 100)}`;

  if (transferirBancoCuatroPorMilCampo) {
    transferirBancoCuatroPorMilCampo.classList.toggle(
      'activo',
      Boolean(transferirBancoCuatroPorMil && transferirBancoCuatroPorMil.checked)
    );
  }
}

export function abrirDialogoTransferirBanco() {
  if (
    !dialogoTransferirBanco ||
    dialogoTransferirBanco.open ||
    dialogoTransferirBanco.classList.contains('cerrando')
  ) {
    return;
  }

  const bancos = obtenerBancosActivos();
  llenarSelectTransferencia(transferirBancoOrigen, bancos);
  llenarSelectTransferencia(transferirBancoDestino, bancos);

  const suficiente = bancos.length >= 2;
  transferirBancoOrigen.disabled = bancos.length === 0;
  transferirBancoDestino.disabled = !suficiente;
  transferirBancoMonto.disabled = !suficiente;
  if (transferirBancoCuatroPorMil) {
    transferirBancoCuatroPorMil.disabled = !suficiente;
    transferirBancoCuatroPorMil.checked = false;
  }
  botonConfirmarTransferirBanco.disabled = !suficiente;

  transferirBancoOrigen.value = bancos[0] || '';
  transferirBancoDestino.value = bancos[1] || '';
  transferirBancoMonto.value = '';
  errorTransferirBanco.textContent = '';
  actualizarValorCuatroPorMilTransferencia();

  if (!suficiente) {
    errorTransferirBanco.textContent = 'Necesitas al menos dos bancos activos para transferir.';
  }

  actualizarDisponibleTransferencia();
  dialogoTransferirBanco.classList.remove('cerrando');
  dialogoTransferirBanco.showModal();
  transferirBancoTitulo.focus({ preventScroll: true });
}

function manejarEntradaMontoTransferencia() {
  formatearEntradaMontoEditable(transferirBancoMonto);
  errorTransferirBanco.textContent = '';
  actualizarValorCuatroPorMilTransferencia();
}

function confirmarTransferenciaBanco() {
  if (
    !dialogoTransferirBanco ||
    !dialogoTransferirBanco.open ||
    dialogoTransferirBanco.classList.contains('cerrando')
  ) {
    return;
  }

  errorTransferirBanco.textContent = '';
  let campoEnfocar = transferirBancoOrigen;

  try {
    const activos = obtenerBancosActivos();
    const origen = transferirBancoOrigen.value;
    const destino = transferirBancoDestino.value;

    if (!origen || !activos.includes(origen)) {
      throw new Error('Selecciona un banco de origen válido.');
    }

    campoEnfocar = transferirBancoDestino;
    if (!destino || !activos.includes(destino)) {
      throw new Error('Selecciona un banco de destino válido.');
    }

    if (origen === destino) {
      throw new Error('El banco de origen y el banco de destino deben ser diferentes.');
    }

    campoEnfocar = transferirBancoMonto;
    const textoMonto = transferirBancoMonto.value.trim();
    if (!textoMonto) {
      throw new Error('Escribe el monto a transferir.');
    }

    const monto = Number(textoMonto.replace(/\./g, '').replace(',', '.'));
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new Error('El monto a transferir debe ser mayor que cero.');
    }

    const montoCentavos = aCentavos(monto);
    if (!Number.isSafeInteger(montoCentavos) || montoCentavos <= 0) {
      throw new Error('El monto a transferir debe ser mayor que cero.');
    }

    const aplicarCuatroPorMil = Boolean(
      transferirBancoCuatroPorMil && transferirBancoCuatroPorMil.checked
    );
    const cuatroPorMilCentavos = aplicarCuatroPorMil
      ? calcularCuatroPorMilTransferenciaCentavos(montoCentavos)
      : 0;
    const totalDebitoCentavos = montoCentavos + cuatroPorMilCentavos;
    const disponibleCentavos = Math.max(
      0,
      aCentavos(obtenerSaldoBanco(origen)) - totalApartadoCentavosBanco(origen)
    );
    if (montoCentavos > disponibleCentavos) {
      throw new Error(
        `No puedes transferir más que el saldo disponible en el banco de origen (${formatearMonto(disponibleCentavos / 100)}).`
      );
    }
    if (totalDebitoCentavos > disponibleCentavos) {
      throw new Error(
        `El monto más el 4x1000 (${formatearMonto(totalDebitoCentavos / 100)}) supera el saldo disponible en el banco de origen (${formatearMonto(disponibleCentavos / 100)}).`
      );
    }

    campoEnfocar = transferirBancoOrigen;
    transferirSaldoBancos(origen, destino, montoCentavos / 100, {
      cuatroPorMil: aplicarCuatroPorMil,
    });
    cerrarDialogoAnimado(dialogoTransferirBanco, {
      alCerrar: () => {
        renderizarBancos();
        renderizar();
        botonTransferirBanco.focus({ preventScroll: true });
      },
    });
  } catch (error) {
    errorTransferirBanco.textContent = error.message;
    if (campoEnfocar) {
      campoEnfocar.focus({ preventScroll: true });
    }
  }
}


function registrarEventosTransferenciaBancos() {
  botonTransferirBanco.addEventListener('click', abrirDialogoTransferirBanco);
  formTransferirBanco.addEventListener('submit', (evento) => {
    evento.preventDefault();
    confirmarTransferenciaBanco();
  });
  botonCancelarTransferirBanco.addEventListener('click', () => {
    cerrarDialogoAnimado(dialogoTransferirBanco);
  });
  dialogoTransferirBanco.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrarDialogoAnimado(dialogoTransferirBanco);
  });
  dialogoTransferirBanco.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      cerrarDialogoAnimado(dialogoTransferirBanco);
    }
  });
  dialogoTransferirBanco.addEventListener('close', () => {
    if (dialogoTransferirBanco.open) {
      return;
    }
    dialogoTransferirBanco.classList.remove('cerrando');
    errorTransferirBanco.textContent = '';
    transferirBancoMonto.value = '';
    if (transferirBancoCuatroPorMil) {
      transferirBancoCuatroPorMil.checked = false;
    }
    actualizarValorCuatroPorMilTransferencia();
  });
  transferirBancoOrigen.addEventListener('change', () => {
    errorTransferirBanco.textContent = '';
    actualizarDisponibleTransferencia();
  });
  transferirBancoDestino.addEventListener('change', () => {
    errorTransferirBanco.textContent = '';
  });
  transferirBancoMonto.addEventListener('input', manejarEntradaMontoTransferencia);
  if (transferirBancoCuatroPorMil) {
    transferirBancoCuatroPorMil.addEventListener('change', () => {
      errorTransferirBanco.textContent = '';
      actualizarValorCuatroPorMilTransferencia();
    });
  }

}

export function inicializarTransferenciaBancosVista(dependencias = {}) {
  formatearMonto = dependencias.formatearMonto;
  formatearEntradaMontoEditable = dependencias.formatearEntradaMontoEditable;
  cerrarDialogoAnimado = dependencias.cerrarDialogoAnimado;
  renderizar = dependencias.renderizar;
  renderizarBancos = dependencias.renderizarBancos;
  registrarEventosTransferenciaBancos();
}

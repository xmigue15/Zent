/**
 * Vista de Bancos: tarjetas, saldos, personalizacion y dialogo de eliminacion.
 */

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
const bancosVacio = document.querySelector('#bancos-vacio');
const dialogoSaldoBanco = document.querySelector('#dialogo-saldo-banco');
const formSaldoBanco = document.querySelector('#form-saldo-banco');
const saldoBancoTitulo = document.querySelector('#saldo-banco-titulo');
const saldoBancoAvatar = document.querySelector('#saldo-banco-avatar');
const saldoBancoNombre = document.querySelector('#saldo-banco-nombre');
const saldoBancoActual = document.querySelector('#saldo-banco-actual');
const saldoMontoInput = document.querySelector('#saldo-banco-monto');
const saldoBancoNombreInput = document.querySelector('#saldo-banco-nombre-input');
const saldoBancoLogoInput = document.querySelector('#saldo-banco-logo-input');
const botonQuitarLogo = document.querySelector('#quitar-logo-banco');
const textoSeleccionarLogo = document.querySelector('#texto-seleccionar-logo');
const errorSaldoBanco = document.querySelector('#error-saldo-banco');
const botonCancelarSaldoBanco = document.querySelector('#cancelar-saldo-banco');
const botonAgregarBanco = document.querySelector('#boton-agregar-banco');
const dialogoAgregarBanco = document.querySelector('#dialogo-agregar-banco');
const formAgregarBanco = document.querySelector('#form-agregar-banco');
const agregarBancoTitulo = document.querySelector('#agregar-banco-titulo');
const agregarBancoAvatar = document.querySelector('#agregar-banco-avatar');
const agregarBancoNombreVista = document.querySelector('#agregar-banco-nombre');
const agregarBancoSaldoVista = document.querySelector('#agregar-banco-saldo');
const agregarBancoNombreInput = document.querySelector('#agregar-banco-nombre-input');
const agregarBancoMontoInput = document.querySelector('#agregar-banco-monto');
const agregarBancoColorInput = document.querySelector('#agregar-banco-color');
const agregarBancoColorTexto = document.querySelector('#agregar-banco-color-texto');
const agregarBancoLogoInput = document.querySelector('#agregar-banco-logo-input');
const botonQuitarLogoAgregar = document.querySelector('#quitar-logo-agregar');
const textoSeleccionarLogoAgregar = document.querySelector('#texto-seleccionar-logo-agregar');
const errorAgregarBanco = document.querySelector('#error-agregar-banco');
const botonCancelarAgregarBanco = document.querySelector('#cancelar-agregar-banco');
const dialogoEliminarBanco = document.querySelector('#dialogo-eliminar-banco');
const dialogoBancoAvatar = document.querySelector('#dialogo-banco-avatar');
const dialogoBancoNombre = document.querySelector('#dialogo-banco-nombre');
const dialogoBancoSaldo = document.querySelector('#dialogo-banco-saldo');
const dialogoBancoDetalle = document.querySelector('#dialogo-banco-detalle');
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

let bancoSaldoActivo = null;
let bancoLogoPendiente = '';
let bancoLogoProcesando = false;
let bancoLogoProcesoId = 0;
let nuevoBancoLogoPendiente = '';
let nuevoBancoLogoProcesando = false;
let nuevoBancoLogoProcesoId = 0;
let bancoAEliminar = null;

let inicializadaBancos = false;
let formatearMonto;
let formatearEntradaMontoEditable;
let formatoNumero;
let cerrarDialogoAnimado;
let renderizar;
let abrirVistaBilletera;
let limpiarBancoSeleccionadoEliminado;

function crearItemBancoVista(banco) {
  const nombreVisible = nombreVisibleBanco(banco);
  const saldo = obtenerSaldoBanco(banco);
  const item = document.createElement('li');
  item.className = 'banco-card';
  item.dataset.banco = banco;
  item.tabIndex = 0;
  item.setAttribute('aria-label', `Abrir billetera de ${nombreVisible}`);

  const colorPersonalizado = obtenerColorBanco(banco);
  if (colorPersonalizado) {
    aplicarColorTarjetaPersonalizada(item, colorPersonalizado);
  }

  const brillo = document.createElement('span');
  brillo.className = 'banco-brillo';
  brillo.setAttribute('aria-hidden', 'true');

  const digital = document.createElement('span');
  digital.className = 'banco-digital';

  const logoTarjeta = document.createElement('span');
  logoTarjeta.className = 'banco-logo-tarjeta';
  pintarLogoEnContenedor(logoTarjeta, logoTarjetaBanco(banco, nombreVisible));

  const nombreTarjeta = document.createElement('span');
  nombreTarjeta.className = 'banco-nombre-tarjeta';
  nombreTarjeta.textContent = nombreVisible;

  digital.append(logoTarjeta, nombreTarjeta);

  const numero = document.createElement('span');
  numero.className = 'banco-numero';
  const numeroTarjeta =
    NUMEROS_TARJETA_BANCO[banco] || obtenerNumeroTarjetaBanco(banco) || '0000';
  numero.textContent = `•••• ${numeroTarjeta}`;

  const saldoEl = document.createElement('span');
  saldoEl.className = 'banco-saldo-tarjeta';
  saldoEl.classList.toggle('negativo', saldo < 0);
  saldoEl.textContent = formatearMonto(saldo);

  const acciones = document.createElement('div');
  acciones.className = 'banco-acciones';

  const botonEditar = document.createElement('button');
  botonEditar.type = 'button';
  botonEditar.className = 'banco-accion banco-agregar';
  botonEditar.dataset.banco = banco;
  botonEditar.setAttribute('aria-label', `Editar banco ${nombreVisible}`);
  botonEditar.innerHTML = SVG_LAPIZ;

  const botonMovimientos = document.createElement('button');
  botonMovimientos.type = 'button';
  botonMovimientos.className = 'banco-accion banco-movimientos';
  botonMovimientos.dataset.banco = banco;
  botonMovimientos.setAttribute('aria-label', `Ver movimientos de ${nombreVisible}`);
  botonMovimientos.innerHTML = SVG_ACCION_MOVIMIENTOS;

  const botonEliminar = document.createElement('button');
  botonEliminar.type = 'button';
  botonEliminar.className = 'banco-accion banco-eliminar';
  botonEliminar.dataset.banco = banco;
  botonEliminar.setAttribute('aria-label', `Eliminar banco ${nombreVisible}`);
  botonEliminar.title = 'Eliminar banco';
  botonEliminar.innerHTML = SVG_ELIMINAR;

  acciones.append(botonEditar, botonMovimientos, botonEliminar);

  const totalApartado = totalApartadoCentavosBanco(banco);
  let apartadoEl = null;
  if (totalApartado > 0) {
    item.classList.add('con-apartado');
    apartadoEl = document.createElement('span');
    apartadoEl.className = 'banco-apartado-tarjeta';
    apartadoEl.textContent = `Apartado ${formatearMonto(totalApartado / 100)}`;
  }

  item.append(brillo, digital, numero, saldoEl, ...(apartadoEl ? [apartadoEl] : []), acciones);
  return item;
}

function renderizarBancos() {
  const activos = obtenerBancosActivos();
  const saldosCentavos = new Map(
    activos.map((banco) => [banco, Math.round(obtenerSaldoBanco(banco) * 100)])
  );
  const ordenCanonico = new Map(BANCOS.map((banco, indice) => [banco, indice]));
  const ordenBanco = (banco) =>
    ordenCanonico.has(banco)
      ? ordenCanonico.get(banco)
      : BANCOS.length + activos.indexOf(banco);
  const bancos = [...activos].sort((a, b) => {
    const diferencia = saldosCentavos.get(b) - saldosCentavos.get(a);
    if (diferencia !== 0) return diferencia;
    return ordenBanco(a) - ordenBanco(b);
  });

  listaBancosVista.innerHTML = '';

  for (const banco of bancos) {
    listaBancosVista.append(crearItemBancoVista(banco));
  }

  const hayBancos = bancos.length > 0;
  listaBancosVista.hidden = !hayBancos;
  bancosVacio.hidden = hayBancos;
}

function abrirDialogoEliminarBanco(banco) {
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

function actualizarVistaPreviaEdicionBanco() {
  if (!bancoSaldoActivo) {
    return;
  }

  const nombreEscrito = saldoBancoNombreInput.value.replace(/\s+/g, ' ').trim();
  const nombreVisible = nombreEscrito || nombreVisibleBanco(bancoSaldoActivo);
  const logoVisible =
    bancoLogoPendiente ||
    obtenerLogoPredeterminadoBanco(bancoSaldoActivo) ||
    inicialesBanco(nombreVisible);
  const tieneImagenPersonalizada = esLogoPersonalizado(bancoLogoPendiente);

  pintarAvatarBanco(saldoBancoAvatar, bancoSaldoActivo, logoVisible);
  saldoBancoNombre.textContent = nombreVisible;
  botonQuitarLogo.hidden = !tieneImagenPersonalizada;
  textoSeleccionarLogo.textContent = tieneImagenPersonalizada
    ? 'Cambiar imagen'
    : 'Elegir imagen';
}

function abrirDialogoSaldoBanco(banco) {
  if (!esBancoValido(banco)) {
    return;
  }

  const nombreVisible = nombreVisibleBanco(banco);
  const saldo = obtenerSaldoBanco(banco);

  bancoSaldoActivo = banco;
  bancoLogoProcesoId += 1;
  bancoLogoProcesando = false;
  bancoLogoPendiente = obtenerLogoBanco(banco);
  saldoBancoActual.textContent = `Saldo actual: ${formatearMonto(saldo)}`;
  saldoMontoInput.value = formatoNumero.format(saldo);
  saldoBancoNombreInput.value = nombreVisible;
  saldoBancoLogoInput.value = '';
  errorSaldoBanco.textContent = '';
  actualizarVistaPreviaEdicionBanco();
  dialogoSaldoBanco.classList.remove('cerrando');
  dialogoSaldoBanco.showModal();
  saldoMontoInput.setSelectionRange(0, 0);
  saldoBancoTitulo.focus({ preventScroll: true });
}

function manejarEntradaSaldoBanco() {
  formatearEntradaMontoEditable(saldoMontoInput);
  errorSaldoBanco.textContent = '';
}

function confirmarSaldoBanco() {
  if (!bancoSaldoActivo || dialogoSaldoBanco.classList.contains('cerrando')) {
    return;
  }

  if (bancoLogoProcesando) {
    errorSaldoBanco.textContent = 'Espera a que termine de procesarse la imagen.';
    return;
  }

  errorSaldoBanco.textContent = '';
  let campoEnfocar = saldoMontoInput;

  try {
    const banco = bancoSaldoActivo;
    const texto = saldoMontoInput.value.trim();

    if (!texto) {
      campoEnfocar = saldoMontoInput;
      throw new Error('Escribe el saldo actual del banco.');
    }

    const monto = Number(texto.replace(/\./g, '').replace(',', '.'));

    const apartadoCentavos = totalApartadoCentavosBanco(banco);
    if (apartadoCentavos > 0 && Math.round(monto * 100) < apartadoCentavos) {
      campoEnfocar = saldoMontoInput;
      throw new Error(
        `El saldo no puede ser menor que lo que tienes apartado en metas (${formatearMonto(apartadoCentavos / 100)}).`
      );
    }

    campoEnfocar = saldoBancoNombreInput;
    const nombre = validarNombreBancoPersonalizado(banco, saldoBancoNombreInput.value);

    campoEnfocar = saldoBancoLogoInput;
    const logo = validarLogoBancoPersonalizado(bancoLogoPendiente);

    campoEnfocar = saldoMontoInput;
    establecerSaldoBanco(banco, monto);
    guardarPersonalizacionBanco(banco, { nombre, logo });

    cerrarDialogoAnimado(dialogoSaldoBanco, {
      alCerrar: () => {
        renderizarBancos();
        renderizar();

        const boton = listaBancosVista.querySelector(
          `.banco-agregar[data-banco="${CSS.escape(banco)}"]`
        );
        if (boton) {
          boton.focus({ preventScroll: true });
        }
      },
    });
  } catch (error) {
    errorSaldoBanco.textContent = error.message;
    campoEnfocar.focus({ preventScroll: true });
  }
}

function actualizarColorNuevoBanco() {
  agregarBancoColorTexto.textContent = (agregarBancoColorInput.value || '#004a99').toUpperCase();
}

function actualizarVistaPreviaNuevoBanco() {
  const nombreEscrito = agregarBancoNombreInput.value.replace(/\s+/g, ' ').trim();
  const nombreVisible = nombreEscrito || 'Nuevo banco';
  const montoTexto = agregarBancoMontoInput.value.trim();
  const monto = montoTexto ? Number(montoTexto.replace(/\./g, '').replace(',', '.')) : 0;
  const saldo = Number.isFinite(monto) ? monto : 0;
  const logoTarjeta = nuevoBancoLogoPendiente || inicialesBanco(nombreVisible);
  const tieneImagen = esLogoPersonalizado(nuevoBancoLogoPendiente);

  pintarAvatarBanco(agregarBancoAvatar, 'personalizado:preview', logoTarjeta);
  agregarBancoNombreVista.textContent = nombreVisible;
  agregarBancoSaldoVista.textContent = `Saldo inicial: ${formatearMonto(saldo)}`;
  botonQuitarLogoAgregar.hidden = !tieneImagen;
  textoSeleccionarLogoAgregar.textContent = tieneImagen ? 'Cambiar imagen' : 'Elegir imagen';
}

function abrirDialogoAgregarBanco() {
  if (dialogoAgregarBanco.open || dialogoAgregarBanco.classList.contains('cerrando')) {
    return;
  }

  nuevoBancoLogoProcesoId += 1;
  nuevoBancoLogoProcesando = false;
  nuevoBancoLogoPendiente = '';
  agregarBancoNombreInput.value = '';
  agregarBancoMontoInput.value = '';
  agregarBancoColorInput.value = '#004a99';
  agregarBancoLogoInput.value = '';
  errorAgregarBanco.textContent = '';
  actualizarColorNuevoBanco();
  actualizarVistaPreviaNuevoBanco();
  dialogoAgregarBanco.classList.remove('cerrando');
  dialogoAgregarBanco.showModal();
  agregarBancoTitulo.focus({ preventScroll: true });
}

function manejarEntradaMontoNuevoBanco() {
  formatearEntradaMontoEditable(agregarBancoMontoInput);
  errorAgregarBanco.textContent = '';
  actualizarVistaPreviaNuevoBanco();
}

function confirmarNuevoBanco() {
  if (dialogoAgregarBanco.classList.contains('cerrando')) {
    return;
  }

  if (nuevoBancoLogoProcesando) {
    errorAgregarBanco.textContent = 'Espera a que termine de procesarse la imagen.';
    return;
  }

  errorAgregarBanco.textContent = '';
  let campoEnfocar = agregarBancoNombreInput;

  try {
    const nombre = validarNombreNuevoBanco(agregarBancoNombreInput.value);

    campoEnfocar = agregarBancoMontoInput;
    const textoMonto = agregarBancoMontoInput.value.trim();
    if (!textoMonto) {
      throw new Error('Escribe el saldo inicial del banco.');
    }
    const saldo = Number(textoMonto.replace(/\./g, '').replace(',', '.'));
    if (!Number.isFinite(saldo)) {
      throw new Error('El saldo inicial debe ser un número mayor o igual que cero.');
    }
    if (saldo < 0) {
      throw new Error('El saldo inicial no puede ser negativo.');
    }
    if (saldo > 900_000_000) {
      throw new Error('El saldo inicial no puede superar los $900.000.000.');
    }

    campoEnfocar = agregarBancoColorInput;
    const color = agregarBancoColorInput.value;

    campoEnfocar = agregarBancoLogoInput;
    const logo = validarLogoBancoPersonalizado(nuevoBancoLogoPendiente);

    campoEnfocar = agregarBancoNombreInput;
    const id = crearBancoPersonalizado({ nombre, logo, color, saldo });

    cerrarDialogoAnimado(dialogoAgregarBanco, {
      alCerrar: () => {
        renderizarBancos();
        renderizar();

        const boton = listaBancosVista.querySelector(
          `.banco-agregar[data-banco="${CSS.escape(id)}"]`
        );
        if (boton) {
          boton.focus({ preventScroll: true });
        }
      },
    });
  } catch (error) {
    errorAgregarBanco.textContent = error.message;
    campoEnfocar.focus({ preventScroll: true });
  }
}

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
    Math.round(obtenerSaldoBanco(origen) * 100) - totalApartadoCentavosBanco(origen)
  );
  transferirBancoDisponible.textContent = `Disponible para transferir desde ${nombreVisibleBanco(origen)}: ${formatearMonto(disponibleCentavos / 100)}.`;
}

function calcularCuatroPorMilTransferenciaCentavos(montoCentavos) {
  return Math.max(0, Math.round(montoCentavos * 0.004));
}

function actualizarValorCuatroPorMilTransferencia() {
  if (!transferirBancoCuatroPorMilValor) {
    return;
  }

  const texto = transferirBancoMonto ? transferirBancoMonto.value.trim() : '';
  const monto = texto ? Number(texto.replace(/\./g, '').replace(',', '.')) : 0;
  const montoCentavos = Number.isFinite(monto) && monto > 0 ? Math.round(monto * 100) : 0;
  const valorCentavos = calcularCuatroPorMilTransferenciaCentavos(montoCentavos);
  transferirBancoCuatroPorMilValor.textContent = `+${formatearMonto(valorCentavos / 100)}`;

  if (transferirBancoCuatroPorMilCampo) {
    transferirBancoCuatroPorMilCampo.classList.toggle(
      'activo',
      Boolean(transferirBancoCuatroPorMil && transferirBancoCuatroPorMil.checked)
    );
  }
}

function abrirDialogoTransferirBanco() {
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

    const montoCentavos = Math.round(monto * 100);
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
      Math.round(obtenerSaldoBanco(origen) * 100) - totalApartadoCentavosBanco(origen)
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

function registrarEventosBancos() {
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

listaBancosVista.addEventListener('click', (evento) => {
  const botonMovimientos = evento.target.closest('.banco-movimientos');

  if (botonMovimientos) {
    mostrarHistorial(botonMovimientos.dataset.banco, { origen: 'cards' });
    return;
  }

  const botonEliminar = evento.target.closest('.banco-eliminar');

  if (botonEliminar) {
    abrirDialogoEliminarBanco(botonEliminar.dataset.banco);
    return;
  }

  const boton = evento.target.closest('.banco-agregar');

  if (boton) {
    abrirDialogoSaldoBanco(boton.dataset.banco);
    return;
  }

  const tarjeta = evento.target.closest('.banco-card');

  if (!tarjeta) {
    return;
  }

  abrirVistaBilletera(tarjeta.dataset.banco);
});

listaBancosVista.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Enter' && evento.key !== ' ') {
    return;
  }

  if (evento.target.closest('button')) {
    return;
  }

  const tarjeta = evento.target.closest('.banco-card');

  if (!tarjeta) {
    return;
  }

  evento.preventDefault();
  abrirVistaBilletera(tarjeta.dataset.banco);
});

saldoMontoInput.addEventListener('input', manejarEntradaSaldoBanco);

saldoBancoNombreInput.addEventListener('input', () => {
  errorSaldoBanco.textContent = '';
  actualizarVistaPreviaEdicionBanco();
});

saldoBancoLogoInput.addEventListener('change', async () => {
  const archivo = saldoBancoLogoInput.files && saldoBancoLogoInput.files[0];

  if (!archivo || !bancoSaldoActivo || dialogoSaldoBanco.classList.contains('cerrando')) {
    saldoBancoLogoInput.value = '';
    return;
  }

  const bancoSesion = bancoSaldoActivo;
  const procesoId = (bancoLogoProcesoId += 1);
  bancoLogoProcesando = true;
  errorSaldoBanco.textContent = '';

  try {
    const dataUrl = await procesarImagenLogo(archivo);

    if (
      procesoId !== bancoLogoProcesoId ||
      bancoSaldoActivo !== bancoSesion ||
      !dialogoSaldoBanco.open
    ) {
      return;
    }

    bancoLogoPendiente = dataUrl;
    errorSaldoBanco.textContent = '';
    actualizarVistaPreviaEdicionBanco();
  } catch (error) {
    if (procesoId === bancoLogoProcesoId && bancoSaldoActivo === bancoSesion) {
      errorSaldoBanco.textContent = error.message;
    }
  } finally {
    if (procesoId === bancoLogoProcesoId) {
      bancoLogoProcesando = false;
      saldoBancoLogoInput.value = '';
    }
  }
});

botonQuitarLogo.addEventListener('click', () => {
  if (!bancoSaldoActivo || dialogoSaldoBanco.classList.contains('cerrando')) {
    return;
  }

  bancoLogoProcesoId += 1;
  bancoLogoProcesando = false;
  bancoLogoPendiente = '';
  saldoBancoLogoInput.value = '';
  errorSaldoBanco.textContent = '';
  actualizarVistaPreviaEdicionBanco();
});

formSaldoBanco.addEventListener('submit', (evento) => {
  evento.preventDefault();
  confirmarSaldoBanco();
});

botonCancelarSaldoBanco.addEventListener('click', () => {
  cerrarDialogoAnimado(dialogoSaldoBanco);
});

dialogoSaldoBanco.addEventListener('cancel', (evento) => {
  evento.preventDefault();
  cerrarDialogoAnimado(dialogoSaldoBanco);
});

dialogoSaldoBanco.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    evento.preventDefault();
    cerrarDialogoAnimado(dialogoSaldoBanco);
  }
});

dialogoSaldoBanco.addEventListener('close', () => {
  if (dialogoSaldoBanco.open) {
    return;
  }

  dialogoSaldoBanco.classList.remove('cerrando');
  bancoLogoProcesoId += 1;
  bancoLogoProcesando = false;
  bancoLogoPendiente = '';
  bancoSaldoActivo = null;
});

botonAgregarBanco.addEventListener('click', abrirDialogoAgregarBanco);

agregarBancoNombreInput.addEventListener('input', () => {
  errorAgregarBanco.textContent = '';
  actualizarVistaPreviaNuevoBanco();
});

agregarBancoMontoInput.addEventListener('input', manejarEntradaMontoNuevoBanco);

for (const eventoColor of ['input', 'change']) {
  agregarBancoColorInput.addEventListener(eventoColor, () => {
    errorAgregarBanco.textContent = '';
    actualizarColorNuevoBanco();
  });
}

agregarBancoLogoInput.addEventListener('change', async () => {
  const archivo = agregarBancoLogoInput.files && agregarBancoLogoInput.files[0];

  if (!archivo || dialogoAgregarBanco.classList.contains('cerrando')) {
    agregarBancoLogoInput.value = '';
    return;
  }

  const procesoId = (nuevoBancoLogoProcesoId += 1);
  nuevoBancoLogoProcesando = true;
  errorAgregarBanco.textContent = '';

  try {
    const dataUrl = await procesarImagenLogo(archivo);

    if (procesoId !== nuevoBancoLogoProcesoId || !dialogoAgregarBanco.open) {
      return;
    }

    nuevoBancoLogoPendiente = dataUrl;
    errorAgregarBanco.textContent = '';
    actualizarVistaPreviaNuevoBanco();
  } catch (error) {
    if (procesoId === nuevoBancoLogoProcesoId) {
      errorAgregarBanco.textContent = error.message;
    }
  } finally {
    if (procesoId === nuevoBancoLogoProcesoId) {
      nuevoBancoLogoProcesando = false;
      agregarBancoLogoInput.value = '';
    }
  }
});

botonQuitarLogoAgregar.addEventListener('click', () => {
  if (dialogoAgregarBanco.classList.contains('cerrando')) {
    return;
  }

  nuevoBancoLogoProcesoId += 1;
  nuevoBancoLogoProcesando = false;
  nuevoBancoLogoPendiente = '';
  agregarBancoLogoInput.value = '';
  errorAgregarBanco.textContent = '';
  actualizarVistaPreviaNuevoBanco();
});

formAgregarBanco.addEventListener('submit', (evento) => {
  evento.preventDefault();
  confirmarNuevoBanco();
});

botonCancelarAgregarBanco.addEventListener('click', () => {
  cerrarDialogoAnimado(dialogoAgregarBanco);
});

dialogoAgregarBanco.addEventListener('cancel', (evento) => {
  evento.preventDefault();
  cerrarDialogoAnimado(dialogoAgregarBanco);
});

dialogoAgregarBanco.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    evento.preventDefault();
    cerrarDialogoAnimado(dialogoAgregarBanco);
  }
});

dialogoAgregarBanco.addEventListener('close', () => {
  if (dialogoAgregarBanco.open) {
    return;
  }

  dialogoAgregarBanco.classList.remove('cerrando');
  nuevoBancoLogoProcesoId += 1;
  nuevoBancoLogoProcesando = false;
  nuevoBancoLogoPendiente = '';
  agregarBancoLogoInput.value = '';
});
}

export function inicializarVistaBancos(dependencias = {}) {
  formatearMonto = dependencias.formatearMonto;
  formatearEntradaMontoEditable = dependencias.formatearEntradaMontoEditable;
  formatoNumero = dependencias.formatoNumero;
  cerrarDialogoAnimado = dependencias.cerrarDialogoAnimado;
  renderizar = dependencias.renderizar;
  abrirVistaBilletera = dependencias.abrirVistaBilletera;
  limpiarBancoSeleccionadoEliminado = dependencias.limpiarBancoSeleccionadoEliminado;

  if (inicializadaBancos) {
    return;
  }
  inicializadaBancos = true;
  registrarEventosBancos();
}

export { renderizarBancos };

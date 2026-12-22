// Diálogo para editar nombre, logo y saldo de un banco existente.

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

let bancoSaldoActivo = null;
let bancoLogoPendiente = '';
let bancoLogoProcesando = false;
let bancoLogoProcesoId = 0;

let formatearMonto;
let formatearEntradaMontoEditable;
let formatoNumero;
let cerrarDialogoAnimado;
let renderizar;
let renderizarBancos;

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

export function abrirDialogoSaldoBanco(banco) {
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


function registrarEventosEdicionBanco() {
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

}

export function inicializarEdicionBancoVista(dependencias = {}) {
  formatearMonto = dependencias.formatearMonto;
  formatearEntradaMontoEditable = dependencias.formatearEntradaMontoEditable;
  formatoNumero = dependencias.formatoNumero;
  cerrarDialogoAnimado = dependencias.cerrarDialogoAnimado;
  renderizar = dependencias.renderizar;
  renderizarBancos = dependencias.renderizarBancos;
  registrarEventosEdicionBanco();
}

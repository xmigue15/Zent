// Diálogo para agregar un banco personalizado.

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
import { LIMITE_MONTO, LIMITE_MONTO_TEXTO } from './dinero.js';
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

let nuevoBancoLogoPendiente = '';
let nuevoBancoLogoProcesando = false;
let nuevoBancoLogoProcesoId = 0;

let formatearMonto;
let formatearEntradaMontoEditable;
let cerrarDialogoAnimado;
let renderizar;
let renderizarBancos;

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
    if (saldo > LIMITE_MONTO) {
      throw new Error(`El saldo inicial no puede superar los $${LIMITE_MONTO_TEXTO}.`);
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


function registrarEventosAgregarBanco() {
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

export function inicializarAgregarBancoVista(dependencias = {}) {
  formatearMonto = dependencias.formatearMonto;
  formatearEntradaMontoEditable = dependencias.formatearEntradaMontoEditable;
  cerrarDialogoAnimado = dependencias.cerrarDialogoAnimado;
  renderizar = dependencias.renderizar;
  renderizarBancos = dependencias.renderizarBancos;
  registrarEventosAgregarBanco();
}

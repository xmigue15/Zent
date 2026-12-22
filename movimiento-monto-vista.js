// Monto, formato editable y 4x1000 del modal de movimiento.

import { estado, dependencias, formatoNumero } from './movimiento-base-vista.js';

const montoInput = document.querySelector('#monto');
const montoCampo = document.querySelector('.monto-campo');
const montoDisplay = document.querySelector('#monto-display');
const campoCuatroPorMil = document.querySelector('#cuatro-por-mil-campo');
const cuatroPorMilInput = document.querySelector('#cuatro-por-mil');
const cuatroPorMilValor = document.querySelector('#cuatro-por-mil-valor');

function obtenerMontoCentavosActual() {
  const texto = montoInput.value.trim();

  if (!texto) {
    return 0;
  }

  const numero = Number(texto.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(numero) ? Math.round(numero * 100) : 0;
}

export function calcularCuatroPorMilCentavos(montoCentavos) {
  return Math.max(0, Math.round(montoCentavos * 0.004));
}

function actualizarValorCuatroPorMil() {
  if (!cuatroPorMilValor) {
    return;
  }

  const montoCentavos = obtenerMontoCentavosActual();
  const valorCentavos = calcularCuatroPorMilCentavos(montoCentavos);
  cuatroPorMilValor.textContent = `+${dependencias.formatearMonto(valorCentavos / 100)}`;
}

export function actualizarOpcionCuatroPorMil() {
  if (!campoCuatroPorMil || !cuatroPorMilInput) {
    return;
  }

  const visible =
    estado.modoFormulario === 'movimiento' &&
    !estado.movimientoEnEdicion &&
    estado.tipoSeleccionado === 'gasto';
  campoCuatroPorMil.hidden = !visible;

  if (!visible) {
    cuatroPorMilInput.checked = false;
  }

  campoCuatroPorMil.classList.toggle('activo', visible && cuatroPorMilInput.checked);
  actualizarValorCuatroPorMil();
}

export function actualizarMontoDisplay() {
  const valor = montoInput.value;

  if (!valor) {
    montoDisplay.textContent = '0,00';
    actualizarValorCuatroPorMil();
    return;
  }

  const numero = Number(valor.replace(/\./g, '').replace(',', '.'));
  montoDisplay.textContent = Number.isFinite(numero) ? formatoNumero.format(numero) : '0,00';
  actualizarValorCuatroPorMil();
}

export function manejarEntradaMonto() {
  const posicion = montoInput.selectionStart ?? montoInput.value.length;
  const alFinal = posicion === montoInput.value.length;
  const digitosAntes = montoInput.value.slice(0, posicion).replace(/\D/g, '').length;
  const formateado = dependencias.formatearMontoEditable(montoInput.value);

  montoInput.value = formateado;

  let nuevaPosicion = formateado.length;

  if (!alFinal && digitosAntes > 0) {
    let contador = 0;

    for (let i = 0; i < formateado.length; i += 1) {
      if (/\d/.test(formateado[i])) {
        contador += 1;
      }

      if (contador >= digitosAntes) {
        nuevaPosicion = i + 1;
        break;
      }
    }
  }

  montoInput.setSelectionRange(nuevaPosicion, nuevaPosicion);
  actualizarMontoDisplay();
  ajustarAnchoMonto();
}

export function ajustarTamanoMonto() {
  const longitud = Math.max(1, montoInput.value.length);
  const tamano = Math.max(24, Math.min(46, (46 * 9) / Math.max(9, longitud)));
  montoCampo.style.setProperty('--monto-font-size', `${tamano}px`);
}

export function ajustarAnchoMonto() {
  const digitos = montoInput.value.replace(/\D/g, '').length;
  const signos = montoInput.value.length - digitos;
  const caracteres = Math.max(4, digitos + signos * 0.4 + 0.1);
  montoInput.style.width = `${caracteres}ch`;
  ajustarTamanoMonto();
}

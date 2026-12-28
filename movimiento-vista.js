// Coordinador del modal de movimiento: inicialización, listeners y API pública.

import { reiniciarPlantillaAplicada } from './plantillas-vista.js';
import {
  reiniciarSelectorCategoria,
  manejarCancelacionSelectorCategoria,
} from './selector-categoria-vista.js';
import {
  reiniciarSelectorBanco,
  manejarCancelacionSelectorBanco,
} from './selector-banco-vista.js';
import { estado, dependencias } from './movimiento-base-vista.js';
import {
  actualizarOpcionCuatroPorMil,
  actualizarMontoDisplay,
  manejarEntradaMonto,
  ajustarAnchoMonto,
} from './movimiento-monto-vista.js';
import {
  seleccionarTipoMovimiento,
  aplicarModoFormulario,
  reiniciarFormulario,
  cerrarDialogoMovimiento,
} from './movimiento-formulario-vista.js';
import { manejarEnvioFormulario } from './movimiento-envio-vista.js';

export {
  seleccionarTipoMovimiento,
  abrirEdicionMovimiento,
  aplicarPlantillaAlFormulario,
  abrirEditorPlantilla,
  abrirEditorRecurrente,
} from './movimiento-formulario-vista.js';

const formulario = document.querySelector('#form-movimiento');
const montoInput = document.querySelector('#monto');
const descripcionInput = document.querySelector('#descripcion');
const errorParrafo = document.querySelector('#error');
const botonAbrirFormulario = document.querySelector('#abrir-formulario');
const dialogoMovimiento = document.querySelector('#dialogo-movimiento');
const botonCancelarMovimiento = document.querySelector('#cancelar-movimiento');
const botonesTipo = document.querySelectorAll('.opcion-tipo');
const cuatroPorMilInput = document.querySelector('#cuatro-por-mil');
const recurrenteFrecuencia = document.querySelector('#recurrente-frecuencia');

export function inicializarVistaMovimiento(opciones = {}) {
  if (typeof opciones.formatearMonto === 'function') {
    dependencias.formatearMonto = opciones.formatearMonto;
  }
  if (typeof opciones.formatearMontoEditable === 'function') {
    dependencias.formatearMontoEditable = opciones.formatearMontoEditable;
  }
  if (typeof opciones.hoyComoInput === 'function') {
    dependencias.hoyComoInput = opciones.hoyComoInput;
  }
  if (typeof opciones.fechaComoInput === 'function') {
    dependencias.fechaComoInput = opciones.fechaComoInput;
  }
  if (typeof opciones.fechaLocalDesdeInput === 'function') {
    dependencias.fechaLocalDesdeInput = opciones.fechaLocalDesdeInput;
  }
  if (typeof opciones.renderizar === 'function') {
    dependencias.renderizar = opciones.renderizar;
  }

  if (estado.inicializada) {
    return;
  }

  estado.inicializada = true;

  dialogoMovimiento.addEventListener('cancel', (evento) => {
    evento.preventDefault();

    if (manejarCancelacionSelectorBanco()) {
      return;
    }

    if (manejarCancelacionSelectorCategoria()) {
      return;
    }

    cerrarDialogoMovimiento();
  });

  dialogoMovimiento.addEventListener('close', () => {
    // Si el diálogo ya se volvió a abrir, este evento pertenece al cierre anterior.
    if (dialogoMovimiento.open) {
      return;
    }

    estado.cerrandoMovimiento = false;
    estado.movimientoEnEdicion = null;
    reiniciarSelectorBanco();
    reiniciarSelectorCategoria();
    dialogoMovimiento.classList.remove('cerrando');
    dialogoMovimiento.classList.remove('selector-abierto');
    estado.modoFormulario = 'movimiento';
    estado.plantillaEditandoId = '';
    estado.recurrenteEditandoId = '';
    reiniciarPlantillaAplicada();
    if (recurrenteFrecuencia) {
      recurrenteFrecuencia.value = 'mensual';
    }
    aplicarModoFormulario();
  });

  botonAbrirFormulario.addEventListener('click', () => {
    abrirNuevoMovimiento('gasto');
  });

  descripcionInput.addEventListener('input', () => {
    errorParrafo.textContent = '';
  });

  for (const boton of botonesTipo) {
    boton.addEventListener('click', () => {
      seleccionarTipoMovimiento(boton.dataset.tipo);
    });
  }

  botonCancelarMovimiento.addEventListener('click', () => {
    cerrarDialogoMovimiento();
  });

  montoInput.addEventListener('input', manejarEntradaMonto);
  montoInput.addEventListener('focus', ajustarAnchoMonto);
  montoInput.addEventListener('blur', () => {
    montoInput.style.width = '';
    actualizarMontoDisplay();
  });

  cuatroPorMilInput.addEventListener('change', actualizarOpcionCuatroPorMil);

  formulario.addEventListener('submit', manejarEnvioFormulario);
}

export function abrirNuevoMovimiento(tipo = 'gasto') {
  if (dialogoMovimiento.open || dialogoMovimiento.classList.contains('cerrando')) {
    return;
  }

  estado.modoFormulario = 'movimiento';
  estado.plantillaEditandoId = '';
  estado.recurrenteEditandoId = '';
  estado.movimientoEnEdicion = null;
  estado.cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  reiniciarFormulario();
  if (tipo === 'ingreso') {
    seleccionarTipoMovimiento('ingreso');
  }
  dialogoMovimiento.showModal();
}

export function obtenerTipoSeleccionadoMovimiento() {
  return estado.tipoSeleccionado;
}

export function limpiarErrorFormularioMovimiento() {
  errorParrafo.textContent = '';
}

export function puedeUsarPlantillasEnMovimiento() {
  return estado.modoFormulario === 'movimiento' && !estado.movimientoEnEdicion;
}

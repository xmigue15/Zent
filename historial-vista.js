// Coordinador de la pantalla de Historial: vistas, eventos y ciclo de vida.
// El renderizado de filas y los filtros están separados en módulos especializados.

/**
 * Pantalla de Historial y filtros combinables.
 * Datos: movimientos recibidos desde app.js. Navegacion y dialogos: callbacks de app.js.
 */

import { obtenerCategorias } from './categorias.js';
import { obtenerIcono } from './iconos.js';
import {
  inicializarHistorialRenderVista,
  crearFilaHistorial,
  renderizarHistorialReciente,
} from './historial-render-vista.js';
import {
  inicializarHistorialFiltrosVista,
  obtenerFiltrosHistorial,
  establecerFiltrosHistorial,
  soloFiltroBancoHistorialActivo,
  sincronizarControlesFiltrosHistorial,
  restablecerFiltrosHistorial,
  alternarPanelFiltrosHistorial,
  cerrarPanelFiltrosHistorial,
  quitarFiltroHistorial,
  limpiarFiltrosHistorial,
  filtrarMovimientosHistorial,
} from './historial-filtros-vista.js';
import {
  inicializarHistorialControlesVista,
  actualizarOpcionesFiltrosHistorial,
  actualizarFiltrosActivosHistorial,
} from './historial-controles-vista.js';
let formatearMonto;
let normalizarTexto;
let nombreVisibleBanco;
let fechaComoInput;
let nombreMovimiento;
let inicialesMovimiento;
let colorAvatar;
let guardarScrollVistaPrincipalVisible;
let renderizar;
let mostrarVista;
let volverAVistaBilletera;
let estaBilleteraAbierta;
let manejarClickMovimiento;
let inicializada = false;

const vistaInicio = document.querySelector('#vista-inicio');
const vistaCards = document.querySelector('#vista-cards');
const vistaStats = document.querySelector('#vista-stats');
const vistaHistorial = document.querySelector('#vista-historial');
const barraInferior = document.querySelector('.barra-inferior');
const historialReciente = document.querySelector('#historial-reciente');
const lista = document.querySelector('#lista');
const busquedaInput = document.querySelector('#busqueda');
const panelFiltrosHistorial = document.querySelector('#historial-filtros-panel');
const botonFiltrosHistorial = document.querySelector('#historial-filtros-toggle');
const contadorFiltrosHistorial = document.querySelector('#historial-filtros-contador');
const botonesTipoFiltroHistorial = document.querySelectorAll('.filtro-tipo-boton');
const selectCategoriaHistorial = document.querySelector('#filtro-categoria-historial');
const selectBancoHistorial = document.querySelector('#filtro-banco-historial');
const fechaDesdeHistorialInput = document.querySelector('#filtro-fecha-desde');
const fechaHastaHistorialInput = document.querySelector('#filtro-fecha-hasta');
const montoMinHistorialInput = document.querySelector('#filtro-monto-min');
const montoMaxHistorialInput = document.querySelector('#filtro-monto-max');
const errorFiltrosHistorial = document.querySelector('#historial-filtros-error');
const botonLimpiarFiltrosHistorial = document.querySelector('#historial-filtros-limpiar');
const filtrosHistorialActivos = document.querySelector('#historial-filtros-activos');
const resumenFiltrosHistorial = document.querySelector('#historial-resumen');
const botonVerTodo = document.querySelector('#ver-todo');
const botonVolverInicio = document.querySelector('#volver-inicio');

let origenHistorial = 'inicio';
let scrollTarjetasHistorial = 0;

function renderizarListaCompleta(movimientosVisibles, hayMovimientos) {
  lista.innerHTML = '';

  if (movimientosVisibles.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'historial-vacio';
    if (!hayMovimientos) {
      vacio.textContent = 'Todavía no hay transacciones.';
    } else if (soloFiltroBancoHistorialActivo()) {
      vacio.textContent = 'No hay movimientos de este banco.';
    } else {
      vacio.textContent = 'No hay transacciones que coincidan con la búsqueda o los filtros.';
    }
    lista.append(vacio);
    return;
  }

  for (const movimiento of movimientosVisibles) {
    lista.append(crearFilaHistorial(movimiento));
  }
}

export function mostrarHistorial(banco = '', { origen = '' } = {}) {
  guardarScrollVistaPrincipalVisible();
  const bancoInicial = typeof banco === 'string' ? banco.trim() : '';
  const origenFinal = origen || (bancoInicial ? 'cards' : 'inicio');

  if (origenFinal === 'cards') {
    scrollTarjetasHistorial = window.scrollY;
  }

  establecerFiltrosHistorial({ banco: bancoInicial });
  origenHistorial = origenFinal;
  busquedaInput.value = '';
  cerrarPanelFiltrosHistorial();
  sincronizarControlesFiltrosHistorial();

  vistaInicio.hidden = true;
  vistaCards.hidden = true;
  vistaStats.hidden = true;
  vistaHistorial.hidden = false;
  barraInferior.hidden = true;
  renderizar();
  window.scrollTo(0, 0);
}

function registrarEventosHistorial() {
  lista.addEventListener('click', manejarClickMovimiento);
  historialReciente.addEventListener('click', manejarClickMovimiento);

  busquedaInput.addEventListener('input', renderizar);

  if (botonFiltrosHistorial) {
    botonFiltrosHistorial.addEventListener('click', alternarPanelFiltrosHistorial);
  }

  if (botonLimpiarFiltrosHistorial) {
    botonLimpiarFiltrosHistorial.addEventListener('click', limpiarFiltrosHistorial);
  }

  if (filtrosHistorialActivos) {
    filtrosHistorialActivos.addEventListener('click', (evento) => {
      const quitar = evento.target.closest('[data-quitar-filtro]');

      if (quitar) {
        quitarFiltroHistorial(quitar.dataset.quitarFiltro);
        return;
      }

      if (evento.target.closest('[data-limpiar-filtros]')) {
        limpiarFiltrosHistorial();
      }
    });
  }

  for (const boton of botonesTipoFiltroHistorial) {
    boton.addEventListener('click', () => {
      obtenerFiltrosHistorial().tipo = boton.dataset.tipoFiltro || '';
      sincronizarControlesFiltrosHistorial();
      renderizar();
    });
  }

  if (selectCategoriaHistorial) {
    selectCategoriaHistorial.addEventListener('change', () => {
      obtenerFiltrosHistorial().categoria = selectCategoriaHistorial.value;
      obtenerFiltrosHistorial().categoriaNombre = obtenerFiltrosHistorial().categoria
        ? selectCategoriaHistorial.selectedOptions[0]?.textContent || ''
        : '';
      renderizar();
    });
  }

  if (selectBancoHistorial) {
    selectBancoHistorial.addEventListener('change', () => {
      obtenerFiltrosHistorial().banco = selectBancoHistorial.value;
      renderizar();
    });
  }

  if (fechaDesdeHistorialInput) {
    fechaDesdeHistorialInput.addEventListener('change', () => {
      obtenerFiltrosHistorial().fechaDesde = fechaDesdeHistorialInput.value;
      renderizar();
    });
  }

  if (fechaHastaHistorialInput) {
    fechaHastaHistorialInput.addEventListener('change', () => {
      obtenerFiltrosHistorial().fechaHasta = fechaHastaHistorialInput.value;
      renderizar();
    });
  }

  if (montoMinHistorialInput) {
    montoMinHistorialInput.addEventListener('input', () => {
      obtenerFiltrosHistorial().montoMin = montoMinHistorialInput.value;
      renderizar();
    });
  }

  if (montoMaxHistorialInput) {
    montoMaxHistorialInput.addEventListener('input', () => {
      obtenerFiltrosHistorial().montoMax = montoMaxHistorialInput.value;
      renderizar();
    });
  }

  botonVerTodo.addEventListener('click', () => mostrarHistorial());
  botonVolverInicio.addEventListener('click', () => {
    if (origenHistorial === 'billetera' && estaBilleteraAbierta()) {
      volverAVistaBilletera();
      return;
    }

    const destino = origenHistorial === 'cards' ? 'cards' : 'inicio';
    const scrollRestaurado = scrollTarjetasHistorial;
    origenHistorial = 'inicio';
    scrollTarjetasHistorial = 0;
    restablecerFiltrosHistorial({ limpiarBusqueda: true, cerrarPanel: true });
    mostrarVista(destino);

    if (destino === 'cards') {
      window.scrollTo(0, scrollRestaurado);
    }
  });
}

export function renderizarHistorial(movimientos) {
  const movimientosVisibles = filtrarMovimientosHistorial(movimientos);

  renderizarHistorialReciente(movimientos);

  if (!vistaHistorial.hidden) {
    actualizarOpcionesFiltrosHistorial(movimientos);
    actualizarFiltrosActivosHistorial(movimientos.length, movimientosVisibles.length);
  }

  renderizarListaCompleta(movimientosVisibles, movimientos.length > 0);
}

export function restablecerEstadoHistorial() {
  restablecerFiltrosHistorial({ limpiarBusqueda: true, cerrarPanel: true });
  origenHistorial = 'inicio';
  scrollTarjetasHistorial = 0;
  vistaHistorial.hidden = true;
}

export function historialAbiertoDesdeBilletera() {
  return !vistaHistorial.hidden && origenHistorial === 'billetera';
}

export function cerrarPanelFiltrosHistorialSiAbierto() {
  if (
    vistaHistorial.hidden ||
    !panelFiltrosHistorial ||
    panelFiltrosHistorial.hidden ||
    document.querySelector('dialog[open]')
  ) {
    return false;
  }

  cerrarPanelFiltrosHistorial();
  return true;
}

export function inicializarVistaHistorial(dependencias) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  formatearMonto = dependencias.formatearMonto;
  normalizarTexto = dependencias.normalizarTexto;
  nombreVisibleBanco = dependencias.nombreVisibleBanco;
  fechaComoInput = dependencias.fechaComoInput;
  nombreMovimiento = dependencias.nombreMovimiento;
  inicialesMovimiento = dependencias.inicialesMovimiento;
  colorAvatar = dependencias.colorAvatar;
  guardarScrollVistaPrincipalVisible = dependencias.guardarScrollVistaPrincipalVisible;
  renderizar = dependencias.renderizar;
  mostrarVista = dependencias.mostrarVista;
  volverAVistaBilletera = dependencias.volverAVistaBilletera;
  estaBilleteraAbierta = dependencias.estaBilleteraAbierta;
  manejarClickMovimiento = dependencias.manejarClickMovimiento;

  inicializarHistorialRenderVista({
    formatearMonto,
    normalizarTexto,
    nombreVisibleBanco,
    fechaComoInput,
    nombreMovimiento,
    inicialesMovimiento,
    colorAvatar,
  });
  inicializarHistorialFiltrosVista({
    formatearMonto,
    normalizarTexto,
    nombreVisibleBanco,
    fechaComoInput,
    renderizar,
  });
  inicializarHistorialControlesVista({
    formatearMonto,
    normalizarTexto,
    nombreVisibleBanco,
  });
  registrarEventosHistorial();
}

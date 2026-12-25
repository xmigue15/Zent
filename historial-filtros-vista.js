// Estado y lógica de filtros del historial: panel, validación, restablecer y filtrar.
// El renderizado de controles/chips vive en historial-controles-vista.js.

import { textoBusqueda } from './historial-render-vista.js';
import { cerrarDialogoAnimado } from './dialogos-ui.js';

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
const botonCerrarFiltrosHistorial = document.querySelector('#historial-filtros-cerrar');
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

const FILTROS_HISTORIAL_POR_DEFECTO = Object.freeze({
  tipo: '',
  categoria: '',
  categoriaNombre: '',
  banco: '',
  fechaDesde: '',
  fechaHasta: '',
  montoMin: '',
  montoMax: '',
});

let filtrosHistorial = { ...FILTROS_HISTORIAL_POR_DEFECTO };


let formatearMonto;
let normalizarTexto;
let nombreVisibleBanco;
let fechaComoInput;
let renderizar;

let eventosPanelFiltrosRegistrados = false;

function sincronizarEstadoBotonFiltros(abierto) {
  if (!botonFiltrosHistorial) {
    return;
  }

  botonFiltrosHistorial.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  botonFiltrosHistorial.classList.toggle('abierto', abierto);
}

function esClickFueraDelPanel(dialogo, evento) {
  if (!dialogo || evento.target !== dialogo) {
    return false;
  }

  const rect = dialogo.getBoundingClientRect();
  return (
    evento.clientX < rect.left ||
    evento.clientX > rect.right ||
    evento.clientY < rect.top ||
    evento.clientY > rect.bottom
  );
}

function abrirPanelFiltrosHistorial() {
  if (!panelFiltrosHistorial || panelFiltrosHistorial.open) {
    return;
  }

  panelFiltrosHistorial.classList.remove('cerrando');
  panelFiltrosHistorial.showModal();
  sincronizarEstadoBotonFiltros(true);

  const focoInicial =
    panelFiltrosHistorial.querySelector('.filtro-tipo-boton.activo') ||
    panelFiltrosHistorial.querySelector('select, input, button');
  if (focoInicial) {
    focoInicial.focus({ preventScroll: true });
  }
}

export function cerrarPanelFiltrosHistorial() {
  if (!panelFiltrosHistorial) {
    return;
  }

  sincronizarEstadoBotonFiltros(false);

  if (!panelFiltrosHistorial.open) {
    return;
  }

  cerrarDialogoAnimado(panelFiltrosHistorial, {
    alCerrar: () => {
      if (botonFiltrosHistorial && vistaHistorial && !vistaHistorial.hidden) {
        botonFiltrosHistorial.focus({ preventScroll: true });
      }
    },
  });
}

export function alternarPanelFiltrosHistorial() {
  if (panelFiltrosHistorial && panelFiltrosHistorial.open) {
    cerrarPanelFiltrosHistorial();
  } else {
    abrirPanelFiltrosHistorial();
  }
}

function registrarEventosPanelFiltrosHistorial() {
  if (eventosPanelFiltrosRegistrados || !panelFiltrosHistorial) {
    return;
  }

  eventosPanelFiltrosRegistrados = true;

  panelFiltrosHistorial.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrarPanelFiltrosHistorial();
  });

  panelFiltrosHistorial.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') {
      return;
    }
    evento.preventDefault();
    evento.stopPropagation();
    cerrarPanelFiltrosHistorial();
  });

  panelFiltrosHistorial.addEventListener('close', () => {
    panelFiltrosHistorial.classList.remove('cerrando');
    if (panelFiltrosHistorial.open) {
      return;
    }
    sincronizarEstadoBotonFiltros(false);
  });

  panelFiltrosHistorial.addEventListener('click', (evento) => {
    if (esClickFueraDelPanel(panelFiltrosHistorial, evento)) {
      cerrarPanelFiltrosHistorial();
    }
  });

  if (botonCerrarFiltrosHistorial) {
    botonCerrarFiltrosHistorial.addEventListener('click', cerrarPanelFiltrosHistorial);
  }
}

export function sincronizarControlesFiltrosHistorial() {
  if (!selectCategoriaHistorial) {
    return;
  }

  selectCategoriaHistorial.value = filtrosHistorial.categoria;
  selectBancoHistorial.value = filtrosHistorial.banco;
  fechaDesdeHistorialInput.value = filtrosHistorial.fechaDesde;
  fechaHastaHistorialInput.value = filtrosHistorial.fechaHasta;
  montoMinHistorialInput.value = filtrosHistorial.montoMin;
  montoMaxHistorialInput.value = filtrosHistorial.montoMax;

  for (const boton of botonesTipoFiltroHistorial) {
    const activo = (boton.dataset.tipoFiltro || '') === filtrosHistorial.tipo;
    boton.classList.toggle('activo', activo);
    boton.setAttribute('aria-pressed', activo ? 'true' : 'false');
  }
}

export function obtenerMontoCentavosFiltroHistorial(valor) {
  const texto = String(valor ?? '')
    .trim()
    .replace(',', '.');

  if (!texto) {
    return null;
  }

  const numero = Number(texto);
  return Number.isFinite(numero) ? Math.round(numero * 100) : null;
}

export function contarFiltrosHistorialActivos() {
  return [
    filtrosHistorial.tipo,
    filtrosHistorial.categoria,
    filtrosHistorial.banco,
    filtrosHistorial.fechaDesde,
    filtrosHistorial.fechaHasta,
    filtrosHistorial.montoMin,
    filtrosHistorial.montoMax,
  ].filter((valor) => valor !== '').length;
}

export function soloFiltroBancoHistorialActivo() {
  const consulta = normalizarTexto(busquedaInput.value.trim());
  return (
    !consulta &&
    contarFiltrosHistorialActivos() === 1 &&
    Boolean(filtrosHistorial.banco)
  );
}

export function obtenerErrorFiltrosHistorial() {
  if (
    filtrosHistorial.fechaDesde &&
    filtrosHistorial.fechaHasta &&
    filtrosHistorial.fechaDesde > filtrosHistorial.fechaHasta
  ) {
    return 'La fecha "Desde" no puede ser posterior a la fecha "Hasta".';
  }

  const minimo = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMin);
  const maximo = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMax);

  if ((minimo !== null && minimo < 0) || (maximo !== null && maximo < 0)) {
    return 'El monto no puede ser negativo.';
  }

  if (minimo !== null && maximo !== null && minimo > maximo) {
    return 'El monto mínimo no puede ser mayor que el monto máximo.';
  }

  return '';
}

export function formatearFechaFiltroHistorial(valor) {
  const [anio, mes, dia] = String(valor || '').split('-');
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : String(valor || '');
}

export function restablecerFiltrosHistorial({ limpiarBusqueda = false, cerrarPanel = false } = {}) {
  filtrosHistorial = { ...FILTROS_HISTORIAL_POR_DEFECTO };

  if (limpiarBusqueda) {
    busquedaInput.value = '';
  }

  if (cerrarPanel) {
    cerrarPanelFiltrosHistorial();
  }

  sincronizarControlesFiltrosHistorial();
}

export function quitarFiltroHistorial(clave) {
  if (!(clave in filtrosHistorial) || clave === 'categoriaNombre') {
    return;
  }

  filtrosHistorial[clave] = '';

  if (clave === 'categoria') {
    filtrosHistorial.categoriaNombre = '';
  }

  sincronizarControlesFiltrosHistorial();
  renderizar();
}

export function limpiarFiltrosHistorial() {
  restablecerFiltrosHistorial({ cerrarPanel: false, limpiarBusqueda: false });
  renderizar();
}

export function filtrarMovimientosHistorial(movimientos) {
  if (obtenerErrorFiltrosHistorial()) {
    return [];
  }

  const consulta = normalizarTexto(busquedaInput.value.trim());
  const minimo = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMin);
  const maximo = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMax);
  const filtros = filtrosHistorial;

  return movimientos.filter((movimiento) => {
    if (consulta && !textoBusqueda(movimiento).includes(consulta)) {
      return false;
    }

    if (filtros.tipo && movimiento.tipo !== filtros.tipo) {
      return false;
    }

    if (filtros.categoria) {
      const categoria =
        typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';
      const claveCategoria = normalizarTexto(categoria);

      if (filtros.categoria === '__sin_categoria__') {
        if (claveCategoria) {
          return false;
        }
      } else if (claveCategoria !== filtros.categoria) {
        return false;
      }
    }

    if (filtros.banco) {
      const banco = typeof movimiento.banco === 'string' ? movimiento.banco.trim() : '';

      if (banco !== filtros.banco) {
        return false;
      }
    }

    if (filtros.fechaDesde || filtros.fechaHasta) {
      const fecha = new Date(movimiento.fecha);

      if (Number.isNaN(fecha.getTime())) {
        return false;
      }

      const claveFecha = fechaComoInput(fecha);

      if (filtros.fechaDesde && claveFecha < filtros.fechaDesde) {
        return false;
      }

      if (filtros.fechaHasta && claveFecha > filtros.fechaHasta) {
        return false;
      }
    }

    if (minimo !== null || maximo !== null) {
      const centavos = Math.round((Number(movimiento.monto) || 0) * 100);

      if (minimo !== null && centavos < minimo) {
        return false;
      }

      if (maximo !== null && centavos > maximo) {
        return false;
      }
    }

    return true;
  });
}


export function obtenerFiltrosHistorial() {
  return filtrosHistorial;
}

export function establecerFiltrosHistorial(filtros = {}) {
  filtrosHistorial = { ...FILTROS_HISTORIAL_POR_DEFECTO, ...filtros };
}

export function inicializarHistorialFiltrosVista(dependencias = {}) {
  formatearMonto = dependencias.formatearMonto;
  normalizarTexto = dependencias.normalizarTexto;
  nombreVisibleBanco = dependencias.nombreVisibleBanco;
  fechaComoInput = dependencias.fechaComoInput;
  renderizar = dependencias.renderizar;
  registrarEventosPanelFiltrosHistorial();
}

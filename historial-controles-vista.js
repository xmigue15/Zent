// Controles, opciones y chips de filtros del historial.
// Lee el estado actual a través de obtenerFiltrosHistorial().

import { obtenerCategorias } from './categorias.js';
import { obtenerIcono } from './iconos.js';
import {
  obtenerFiltrosHistorial,
  contarFiltrosHistorialActivos,
  obtenerMontoCentavosFiltroHistorial,
  obtenerErrorFiltrosHistorial,
  formatearFechaFiltroHistorial,
} from './historial-filtros-vista.js';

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


let firmaOpcionesFiltrosHistorial = '';
let formatearMonto;
let normalizarTexto;
let nombreVisibleBanco;

function crearOpcionFiltroHistorial(valor, texto) {
  const opcion = document.createElement('option');
  opcion.value = valor;
  opcion.textContent = texto;
  return opcion;
}

export function actualizarOpcionesFiltrosHistorial(movimientos) {
  if (!selectCategoriaHistorial) {
    return;
  }

  const categorias = new Map();

  for (const categoria of obtenerCategorias()) {
    const nombre = typeof categoria.nombre === 'string' ? categoria.nombre.trim() : '';
    const clave = normalizarTexto(nombre);

    if (nombre && clave && !categorias.has(clave)) {
      categorias.set(clave, nombre);
    }
  }

  let haySinCategoria = false;
  const bancos = new Map();

  for (const movimiento of movimientos) {
    const categoria =
      typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';
    const claveCategoria = normalizarTexto(categoria);

    if (claveCategoria) {
      if (!categorias.has(claveCategoria)) {
        categorias.set(claveCategoria, categoria);
      }
    } else {
      haySinCategoria = true;
    }

    const banco = typeof movimiento.banco === 'string' ? movimiento.banco.trim() : '';

    if (banco && !bancos.has(banco)) {
      bancos.set(banco, nombreVisibleBanco(banco));
    }
  }

  if (
    obtenerFiltrosHistorial().categoria &&
    obtenerFiltrosHistorial().categoria !== '__sin_categoria__' &&
    !categorias.has(obtenerFiltrosHistorial().categoria)
  ) {
    categorias.set(
      obtenerFiltrosHistorial().categoria,
      obtenerFiltrosHistorial().categoriaNombre || obtenerFiltrosHistorial().categoria
    );
  }

  if (obtenerFiltrosHistorial().categoria === '__sin_categoria__') {
    haySinCategoria = true;
  }

  if (obtenerFiltrosHistorial().banco && !bancos.has(obtenerFiltrosHistorial().banco)) {
    bancos.set(obtenerFiltrosHistorial().banco, nombreVisibleBanco(obtenerFiltrosHistorial().banco));
  }

  const categoriasOrdenadas = [...categorias.entries()].sort((a, b) =>
    a[1].localeCompare(b[1], 'es', { sensitivity: 'base' })
  );
  const bancosOrdenados = [...bancos.entries()].sort((a, b) =>
    a[1].localeCompare(b[1], 'es', { sensitivity: 'base' })
  );
  const firma = JSON.stringify([
    categoriasOrdenadas,
    haySinCategoria,
    bancosOrdenados,
    obtenerFiltrosHistorial().categoria,
    obtenerFiltrosHistorial().banco,
  ]);

  if (firma === firmaOpcionesFiltrosHistorial) {
    selectCategoriaHistorial.value = obtenerFiltrosHistorial().categoria;
    selectBancoHistorial.value = obtenerFiltrosHistorial().banco;
    return;
  }

  firmaOpcionesFiltrosHistorial = firma;

  const opcionesCategoria = [crearOpcionFiltroHistorial('', 'Todas las categorías')];

  for (const [clave, nombre] of categoriasOrdenadas) {
    opcionesCategoria.push(crearOpcionFiltroHistorial(clave, nombre));
  }

  if (haySinCategoria) {
    opcionesCategoria.push(
      crearOpcionFiltroHistorial('__sin_categoria__', 'Sin categoría')
    );
  }

  const opcionesBanco = [crearOpcionFiltroHistorial('', 'Todos los bancos')];

  for (const [banco, nombre] of bancosOrdenados) {
    opcionesBanco.push(crearOpcionFiltroHistorial(banco, nombre));
  }

  selectCategoriaHistorial.replaceChildren(...opcionesCategoria);
  selectBancoHistorial.replaceChildren(...opcionesBanco);
  selectCategoriaHistorial.value = obtenerFiltrosHistorial().categoria;
  selectBancoHistorial.value = obtenerFiltrosHistorial().banco;
}

function crearChipFiltroHistorial(clave, texto) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'historial-filtro-chip';
  boton.dataset.quitarFiltro = clave;
  boton.setAttribute('aria-label', `Quitar filtro: ${texto}`);

  const etiqueta = document.createElement('span');
  etiqueta.textContent = texto;

  const cerrar = document.createElement('span');
  cerrar.className = 'historial-filtro-chip-x';
  cerrar.setAttribute('aria-hidden', 'true');
  cerrar.textContent = '×';

  boton.append(etiqueta, cerrar);
  return boton;
}

export function actualizarFiltrosActivosHistorial(total, visibles) {
  if (!filtrosHistorialActivos) {
    return;
  }

  const activos = contarFiltrosHistorialActivos();
  const error = obtenerErrorFiltrosHistorial();
  const consulta = normalizarTexto(busquedaInput.value.trim());

  errorFiltrosHistorial.textContent = error;

  contadorFiltrosHistorial.textContent = activos > 0 ? String(activos) : '';
  contadorFiltrosHistorial.hidden = activos === 0;
  botonFiltrosHistorial.classList.toggle('activo', activos > 0);
  botonFiltrosHistorial.setAttribute(
    'aria-label',
    activos > 0
      ? `Filtros, ${activos} ${activos === 1 ? 'activo' : 'activos'}`
      : 'Filtros'
  );

  if (error) {
    resumenFiltrosHistorial.hidden = false;
    resumenFiltrosHistorial.textContent = error;
    resumenFiltrosHistorial.classList.add('historial-resumen-error');
  } else if (consulta || activos > 0) {
    resumenFiltrosHistorial.hidden = false;
    resumenFiltrosHistorial.textContent =
      total === 1
        ? `${visibles} de 1 movimiento`
        : `${visibles} de ${total} movimientos`;
    resumenFiltrosHistorial.classList.remove('historial-resumen-error');
  } else {
    resumenFiltrosHistorial.hidden = true;
    resumenFiltrosHistorial.textContent = '';
    resumenFiltrosHistorial.classList.remove('historial-resumen-error');
  }

  if (activos === 0) {
    filtrosHistorialActivos.replaceChildren();
    filtrosHistorialActivos.hidden = true;
    return;
  }

  const chips = [];

  if (obtenerFiltrosHistorial().tipo) {
    chips.push(
      crearChipFiltroHistorial(
        'tipo',
        `Tipo: ${obtenerFiltrosHistorial().tipo === 'gasto' ? 'Gastos' : 'Ingresos'}`
      )
    );
  }

  if (obtenerFiltrosHistorial().categoria) {
    const nombre =
      obtenerFiltrosHistorial().categoria === '__sin_categoria__'
        ? 'Sin categoría'
        : obtenerFiltrosHistorial().categoriaNombre || obtenerFiltrosHistorial().categoria;
    chips.push(crearChipFiltroHistorial('categoria', `Categoría: ${nombre}`));
  }

  if (obtenerFiltrosHistorial().banco) {
    chips.push(
      crearChipFiltroHistorial(
        'banco',
        `Banco: ${nombreVisibleBanco(obtenerFiltrosHistorial().banco)}`
      )
    );
  }

  if (obtenerFiltrosHistorial().fechaDesde) {
    chips.push(
      crearChipFiltroHistorial(
        'fechaDesde',
        `Desde: ${formatearFechaFiltroHistorial(obtenerFiltrosHistorial().fechaDesde)}`
      )
    );
  }

  if (obtenerFiltrosHistorial().fechaHasta) {
    chips.push(
      crearChipFiltroHistorial(
        'fechaHasta',
        `Hasta: ${formatearFechaFiltroHistorial(obtenerFiltrosHistorial().fechaHasta)}`
      )
    );
  }

  if (obtenerFiltrosHistorial().montoMin) {
    const centavos = obtenerMontoCentavosFiltroHistorial(obtenerFiltrosHistorial().montoMin);
    const texto =
      centavos === null
        ? obtenerFiltrosHistorial().montoMin
        : formatearMonto(centavos / 100);
    chips.push(crearChipFiltroHistorial('montoMin', `Mín: ${texto}`));
  }

  if (obtenerFiltrosHistorial().montoMax) {
    const centavos = obtenerMontoCentavosFiltroHistorial(obtenerFiltrosHistorial().montoMax);
    const texto =
      centavos === null
        ? obtenerFiltrosHistorial().montoMax
        : formatearMonto(centavos / 100);
    chips.push(crearChipFiltroHistorial('montoMax', `Máx: ${texto}`));
  }

  const limpiar = document.createElement('button');
  limpiar.type = 'button';
  limpiar.className = 'historial-filtro-chip-limpiar';
  limpiar.dataset.limpiarFiltros = 'true';
  limpiar.textContent = 'Limpiar todo';

  filtrosHistorialActivos.replaceChildren(...chips, limpiar);
  filtrosHistorialActivos.hidden = false;
}


export function inicializarHistorialControlesVista(dependencias = {}) {
  formatearMonto = dependencias.formatearMonto;
  normalizarTexto = dependencias.normalizarTexto;
  nombreVisibleBanco = dependencias.nombreVisibleBanco;
}

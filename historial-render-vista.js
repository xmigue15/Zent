// Renderizado de filas y movimientos recientes del historial.
// No gestiona filtros ni eventos: recibe utilidades desde el coordinador.

import { obtenerIcono } from './iconos.js';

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


let formatearMonto;
let normalizarTexto;
let nombreVisibleBanco;
let fechaComoInput;
let nombreMovimiento;
let inicialesMovimiento;
let colorAvatar;

function formatearFecha(iso) {
  return new Date(iso).toLocaleDateString('es-CO');
}

function formatearFechaHistorial(iso) {
  return new Date(iso).toLocaleDateString('es-CO', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function textoBusqueda(movimiento) {
  const fecha = new Date(movimiento.fecha);
  const textosFecha = [];

  if (!Number.isNaN(fecha.getTime())) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    textosFecha.push(
      formatearFecha(movimiento.fecha),
      `${dia}/${mes}/${anio}`,
      `${dia}-${mes}-${anio}`,
      fechaComoInput(fecha),
      fecha.toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    );
  }

  const categoria = typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';
  const banco = typeof movimiento.banco === 'string' ? movimiento.banco.trim() : '';
  const monto = Number(movimiento.monto) || 0;

  return normalizarTexto(
    [
      movimiento.descripcion,
      categoria,
      banco,
      banco ? nombreVisibleBanco(banco) : '',
      movimiento.tipo === 'ingreso' ? 'ingreso' : 'gasto',
      formatearMonto(monto),
      String(monto),
      ...textosFecha,
    ].join(' ')
  );
}

export function crearFilaHistorial(movimiento) {
  const item = document.createElement('li');
  const boton = document.createElement('button');

  boton.type = 'button';
  boton.className = 'transaccion';
  boton.dataset.id = movimiento.id;

  const avatar = document.createElement('span');
  avatar.className = 'avatar-transaccion';
  avatar.setAttribute('aria-hidden', 'true');

  const iconoMovimiento = obtenerIcono(movimiento.icono);

  if (iconoMovimiento) {
    // El ícono va sin fondo de color; solo las iniciales llevan fondo.
    avatar.classList.add('avatar-transaccion-icono');
    avatar.innerHTML = iconoMovimiento.svg;
  } else {
    avatar.style.background = colorAvatar(nombreMovimiento(movimiento));
    avatar.textContent = inicialesMovimiento(movimiento);
  }

  const detalle = document.createElement('span');
  detalle.className = 'transaccion-detalle';

  const nombre = document.createElement('span');
  nombre.className = 'transaccion-nombre';
  nombre.textContent = nombreMovimiento(movimiento);

  const categoria = document.createElement('span');
  categoria.className = 'transaccion-categoria';
  const nombreCategoria =
    typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';

  if (nombreCategoria) {
    categoria.textContent = nombreCategoria;
    categoria.title = nombreCategoria;
  } else {
    categoria.textContent = 'Sin categoría';
    categoria.classList.add('sin-categoria');
  }

  const fecha = document.createElement('span');
  fecha.className = 'transaccion-fecha';
  fecha.textContent = formatearFechaHistorial(movimiento.fecha);

  const meta = document.createElement('span');
  meta.className = 'transaccion-meta';
  meta.append(categoria, fecha);

  detalle.append(nombre, meta);

  const monto = document.createElement('span');
  monto.className = 'transaccion-monto';

  const cantidad = document.createElement('span');
  cantidad.className = 'transaccion-cantidad';
  cantidad.textContent = formatearMonto(movimiento.monto);

  const tipo = document.createElement('span');
  tipo.className = `transaccion-tipo ${movimiento.tipo}`;
  tipo.textContent = movimiento.tipo === 'ingreso' ? 'Ingreso' : 'Gasto';

  monto.append(cantidad, tipo);
  boton.append(avatar, detalle, monto);
  item.append(boton);

  return item;
}

export function renderizarHistorialReciente(movimientos) {
  historialReciente.innerHTML = '';

  if (movimientos.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'historial-vacio';
    vacio.textContent = 'Todavía no hay transacciones.';
    historialReciente.append(vacio);
    return;
  }

  for (const movimiento of movimientos.slice(0, 5)) {
    historialReciente.append(crearFilaHistorial(movimiento));
  }
}

export function inicializarHistorialRenderVista(dependencias = {}) {
  formatearMonto = dependencias.formatearMonto;
  normalizarTexto = dependencias.normalizarTexto;
  nombreVisibleBanco = dependencias.nombreVisibleBanco;
  fechaComoInput = dependencias.fechaComoInput;
  nombreMovimiento = dependencias.nombreMovimiento;
  inicialesMovimiento = dependencias.inicialesMovimiento;
  colorAvatar = dependencias.colorAvatar;
}

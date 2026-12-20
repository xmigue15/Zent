/**
 * Pantalla de Historial y filtros combinables.
 * Datos: movimientos recibidos desde app.js. Navegacion y dialogos: callbacks de app.js.
 */

import { obtenerCategorias } from './categorias.js';
import { obtenerIcono } from './iconos.js';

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
let firmaOpcionesFiltrosHistorial = '';
let origenHistorial = 'inicio';
let scrollTarjetasHistorial = 0;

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

function textoBusqueda(movimiento) {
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

function crearFilaHistorial(movimiento) {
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

function renderizarHistorialReciente(movimientos) {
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

function abrirPanelFiltrosHistorial() {
  if (!panelFiltrosHistorial) {
    return;
  }

  panelFiltrosHistorial.hidden = false;
  botonFiltrosHistorial.setAttribute('aria-expanded', 'true');
  botonFiltrosHistorial.classList.add('abierto');
}

function cerrarPanelFiltrosHistorial() {
  if (!panelFiltrosHistorial) {
    return;
  }

  panelFiltrosHistorial.hidden = true;
  botonFiltrosHistorial.setAttribute('aria-expanded', 'false');
  botonFiltrosHistorial.classList.remove('abierto');
}

function alternarPanelFiltrosHistorial() {
  if (panelFiltrosHistorial.hidden) {
    abrirPanelFiltrosHistorial();
  } else {
    cerrarPanelFiltrosHistorial();
  }
}

function sincronizarControlesFiltrosHistorial() {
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

function obtenerMontoCentavosFiltroHistorial(valor) {
  const texto = String(valor ?? '')
    .trim()
    .replace(',', '.');

  if (!texto) {
    return null;
  }

  const numero = Number(texto);
  return Number.isFinite(numero) ? Math.round(numero * 100) : null;
}

function contarFiltrosHistorialActivos() {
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

function soloFiltroBancoHistorialActivo() {
  const consulta = normalizarTexto(busquedaInput.value.trim());
  return (
    !consulta &&
    contarFiltrosHistorialActivos() === 1 &&
    Boolean(filtrosHistorial.banco)
  );
}

function obtenerErrorFiltrosHistorial() {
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

function formatearFechaFiltroHistorial(valor) {
  const [anio, mes, dia] = String(valor || '').split('-');
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : String(valor || '');
}

function restablecerFiltrosHistorial({ limpiarBusqueda = false, cerrarPanel = false } = {}) {
  filtrosHistorial = { ...FILTROS_HISTORIAL_POR_DEFECTO };

  if (limpiarBusqueda) {
    busquedaInput.value = '';
  }

  if (cerrarPanel) {
    cerrarPanelFiltrosHistorial();
  }

  sincronizarControlesFiltrosHistorial();
}

function crearOpcionFiltroHistorial(valor, texto) {
  const opcion = document.createElement('option');
  opcion.value = valor;
  opcion.textContent = texto;
  return opcion;
}

function actualizarOpcionesFiltrosHistorial(movimientos) {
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
    filtrosHistorial.categoria &&
    filtrosHistorial.categoria !== '__sin_categoria__' &&
    !categorias.has(filtrosHistorial.categoria)
  ) {
    categorias.set(
      filtrosHistorial.categoria,
      filtrosHistorial.categoriaNombre || filtrosHistorial.categoria
    );
  }

  if (filtrosHistorial.categoria === '__sin_categoria__') {
    haySinCategoria = true;
  }

  if (filtrosHistorial.banco && !bancos.has(filtrosHistorial.banco)) {
    bancos.set(filtrosHistorial.banco, nombreVisibleBanco(filtrosHistorial.banco));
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
    filtrosHistorial.categoria,
    filtrosHistorial.banco,
  ]);

  if (firma === firmaOpcionesFiltrosHistorial) {
    selectCategoriaHistorial.value = filtrosHistorial.categoria;
    selectBancoHistorial.value = filtrosHistorial.banco;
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
  selectCategoriaHistorial.value = filtrosHistorial.categoria;
  selectBancoHistorial.value = filtrosHistorial.banco;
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

function actualizarFiltrosActivosHistorial(total, visibles) {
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

  if (filtrosHistorial.tipo) {
    chips.push(
      crearChipFiltroHistorial(
        'tipo',
        `Tipo: ${filtrosHistorial.tipo === 'gasto' ? 'Gastos' : 'Ingresos'}`
      )
    );
  }

  if (filtrosHistorial.categoria) {
    const nombre =
      filtrosHistorial.categoria === '__sin_categoria__'
        ? 'Sin categoría'
        : filtrosHistorial.categoriaNombre || filtrosHistorial.categoria;
    chips.push(crearChipFiltroHistorial('categoria', `Categoría: ${nombre}`));
  }

  if (filtrosHistorial.banco) {
    chips.push(
      crearChipFiltroHistorial(
        'banco',
        `Banco: ${nombreVisibleBanco(filtrosHistorial.banco)}`
      )
    );
  }

  if (filtrosHistorial.fechaDesde) {
    chips.push(
      crearChipFiltroHistorial(
        'fechaDesde',
        `Desde: ${formatearFechaFiltroHistorial(filtrosHistorial.fechaDesde)}`
      )
    );
  }

  if (filtrosHistorial.fechaHasta) {
    chips.push(
      crearChipFiltroHistorial(
        'fechaHasta',
        `Hasta: ${formatearFechaFiltroHistorial(filtrosHistorial.fechaHasta)}`
      )
    );
  }

  if (filtrosHistorial.montoMin) {
    const centavos = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMin);
    const texto =
      centavos === null
        ? filtrosHistorial.montoMin
        : formatearMonto(centavos / 100);
    chips.push(crearChipFiltroHistorial('montoMin', `Mín: ${texto}`));
  }

  if (filtrosHistorial.montoMax) {
    const centavos = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMax);
    const texto =
      centavos === null
        ? filtrosHistorial.montoMax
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

function quitarFiltroHistorial(clave) {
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

function limpiarFiltrosHistorial() {
  restablecerFiltrosHistorial({ cerrarPanel: false, limpiarBusqueda: false });
  renderizar();
}

function filtrarMovimientosHistorial(movimientos) {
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

export function mostrarHistorial(banco = '', { origen = '' } = {}) {
  guardarScrollVistaPrincipalVisible();
  const bancoInicial = typeof banco === 'string' ? banco.trim() : '';
  const origenFinal = origen || (bancoInicial ? 'cards' : 'inicio');

  if (origenFinal === 'cards') {
    scrollTarjetasHistorial = window.scrollY;
  }

  filtrosHistorial = { ...FILTROS_HISTORIAL_POR_DEFECTO, banco: bancoInicial };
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
      filtrosHistorial.tipo = boton.dataset.tipoFiltro || '';
      sincronizarControlesFiltrosHistorial();
      renderizar();
    });
  }

  if (selectCategoriaHistorial) {
    selectCategoriaHistorial.addEventListener('change', () => {
      filtrosHistorial.categoria = selectCategoriaHistorial.value;
      filtrosHistorial.categoriaNombre = filtrosHistorial.categoria
        ? selectCategoriaHistorial.selectedOptions[0]?.textContent || ''
        : '';
      renderizar();
    });
  }

  if (selectBancoHistorial) {
    selectBancoHistorial.addEventListener('change', () => {
      filtrosHistorial.banco = selectBancoHistorial.value;
      renderizar();
    });
  }

  if (fechaDesdeHistorialInput) {
    fechaDesdeHistorialInput.addEventListener('change', () => {
      filtrosHistorial.fechaDesde = fechaDesdeHistorialInput.value;
      renderizar();
    });
  }

  if (fechaHastaHistorialInput) {
    fechaHastaHistorialInput.addEventListener('change', () => {
      filtrosHistorial.fechaHasta = fechaHastaHistorialInput.value;
      renderizar();
    });
  }

  if (montoMinHistorialInput) {
    montoMinHistorialInput.addEventListener('input', () => {
      filtrosHistorial.montoMin = montoMinHistorialInput.value;
      renderizar();
    });
  }

  if (montoMaxHistorialInput) {
    montoMaxHistorialInput.addEventListener('input', () => {
      filtrosHistorial.montoMax = montoMaxHistorialInput.value;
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

  registrarEventosHistorial();
}

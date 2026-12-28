// Categorías propias, flujo de apertura/cierre del selector, eliminación y aplicación.

import { obtenerCategoria, guardarCategoria, eliminarCategoria, obtenerCategorias } from './categorias.js';
import { eliminarPresupuestoCategoria } from './presupuestos.js';
import { renderizarPresupuestosInicio, renderizarResumenPresupuestosAjustes } from './presupuestos-vista.js';
import { obtenerIcono } from './iconos.js';
import { SVG_ICONO_VACIO, SVG_ELIMINAR } from './iconos-ui.js';
import { estado, callbacks } from './selector-categoria-base-vista.js';
import {
  actualizarBotonQuitarIcono,
  actualizarCampoIcono,
  actualizarCategoriasActivas,
  actualizarChipsCategorias,
  cerrarPanelCategoria,
  fijarIconoSeleccionado,
  renderizarIconos,
  volverAIconos,
} from './selector-categoria-iconos-vista.js';

const dialogoMovimiento = document.querySelector('#dialogo-movimiento');
const campoIcono = document.querySelector('#abrir-selector-icono');
const iconoEtiqueta = document.querySelector('#icono-etiqueta');
const iconoVista = document.querySelector('#icono-vista');
const iconoNombre = document.querySelector('#icono-nombre');
const selectorIconos = document.querySelector('#selector-iconos');
const vistaCategorias = document.querySelector('#vista-categorias');
const subtituloCategorias = document.querySelector('#subtitulo-categorias');
const selectorBase = document.querySelector('#selector-base');
const botonCerrarSelector = document.querySelector('#cerrar-selector-iconos');
const botonVolverACategorias = document.querySelector('#volver-a-categorias');
const botonCrearCategoria = document.querySelector('#crear-nueva-categoria');
const categoriasVacio = document.querySelector('#categorias-vacio');
const categoriasVacioTexto = document.querySelector('#categorias-vacio-texto');
const botonQuitarIcono = document.querySelector('#quitar-icono');
const buscarIconoInput = document.querySelector('#buscar-icono');
const categoriasIconos = document.querySelector('#categorias-iconos');
const conteoIconos = document.querySelector('#conteo-iconos');
const gridIconos = document.querySelector('#grid-iconos');
const selectorVacio = document.querySelector('#selector-vacio');
const panelCategoria = document.querySelector('#panel-categoria');
const botonVolverAIconos = document.querySelector('#volver-a-iconos');
const panelCategoriaIcono = document.querySelector('#panel-categoria-icono');
const panelCategoriaContexto = document.querySelector('#panel-categoria-contexto');
const panelCategoriaTipo = document.querySelector('#panel-categoria-tipo');
const nombreCategoriaInput = document.querySelector('#nombre-categoria');
const errorCategoria = document.querySelector('#error-categoria');
const botonGuardarCategoria = document.querySelector('#guardar-categoria');
const botonCancelarCategoria = document.querySelector('#cancelar-categoria');
const listaCategorias = document.querySelector('#lista-categorias');
const dialogoEliminarCategoria = document.querySelector('#dialogo-eliminar-categoria');
const dialogoCategoriaDetalle = document.querySelector('#dialogo-categoria-detalle');

function manejarGuardarCategoria() {
  errorCategoria.textContent = '';

  try {
    const categoria = guardarCategoria({
      nombre: nombreCategoriaInput.value,
      icono: estado.iconoParaCategoria,
      tipo: callbacks.obtenerTipoSeleccionado(),
    });

    cerrarPanelCategoria();
    cerrarSelectorIconos(false);
    aplicarCategoria(categoria);

    if (dialogoMovimiento.open) {
      campoIcono.focus({ preventScroll: true });
    }
  } catch (error) {
    errorCategoria.textContent = error.message;
    nombreCategoriaInput.focus({ preventScroll: true });
  }
}

/* ---------- Selector: categorías propias -> íconos -> nombrar ---------- */

function mostrarVistaCategorias() {
  cerrarPanelCategoria();
  estado.vistaSelector = 'categorias';
  selectorBase.hidden = true;
  vistaCategorias.hidden = false;
  renderizarCategoriasPropias();
  vistaCategorias.scrollTop = 0;
}

function abrirSelectorDeIconos() {
  cerrarPanelCategoria();
  estado.vistaSelector = 'iconos';
  estado.consultaIcono = '';
  buscarIconoInput.value = '';
  estado.categoriaIconoActiva = 'Todos';
  actualizarChipsCategorias();
  renderizarIconos();
  vistaCategorias.hidden = true;
  selectorBase.hidden = false;
  gridIconos.scrollTop = 0;

  // En equipos con mouse/teclado se enfoca el buscador; en táctil se evita abrir el teclado de inmediato.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    buscarIconoInput.focus({ preventScroll: true });
  } else {
    selectorBase.focus({ preventScroll: true });
  }
}

function volverAVistaCategorias() {
  if (estado.vistaSelector !== 'iconos') {
    return;
  }

  cerrarPanelCategoria();
  estado.vistaSelector = 'categorias';
  selectorBase.hidden = true;
  vistaCategorias.hidden = false;
  renderizarCategoriasPropias();
  vistaCategorias.focus({ preventScroll: true });
}

function abrirSelectorIconos() {
  if (estado.selectorAbierto || callbacks.estaSelectorBancoAbierto()) {
    return;
  }

  cerrarPanelCategoria();
  estado.selectorAbierto = true;
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.classList.add('selector-abierto');
  selectorIconos.hidden = false;
  mostrarVistaCategorias();
  vistaCategorias.focus({ preventScroll: true });
}

function cerrarSelectorIconos(devolverFoco = true) {
  if (!estado.selectorAbierto) {
    return;
  }

  cerrarPanelCategoria();
  estado.selectorAbierto = false;
  estado.vistaSelector = 'categorias';
  dialogoMovimiento.classList.remove('selector-abierto');
  selectorIconos.hidden = true;

  if (devolverFoco && dialogoMovimiento.open) {
    campoIcono.focus({ preventScroll: true });
  }
}

function reiniciarSelectorCategoria() {
  cerrarPanelCategoria();
  estado.selectorAbierto = false;
  estado.vistaSelector = 'categorias';
  dialogoMovimiento.classList.remove('selector-abierto');
  selectorIconos.hidden = true;
}

function selectorCategoriaAbierto() {
  return estado.selectorAbierto;
}

function manejarCancelacionSelectorCategoria() {
  if (estado.panelCategoriaAbierto) {
    volverAIconos();
    return true;
  }

  if (estado.selectorAbierto) {
    if (estado.vistaSelector === 'iconos') {
      volverAVistaCategorias();
      return true;
    }

    cerrarSelectorIconos();
    return true;
  }

  return false;
}

/* ---------- Categorías propias ---------- */

function crearItemCategoria(categoria) {
  const activa = categoria.id === estado.categoriaSeleccionadaId;
  const icono = obtenerIcono(categoria.icono);
  const tipoTexto = categoria.tipo === 'ingreso' ? 'ingreso' : 'gasto';

  const item = document.createElement('div');
  item.className = 'categoria-propia';
  item.dataset.categoriaId = categoria.id;

  if (activa) {
    item.classList.add('activa');
  }

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'chip-propia';
  boton.setAttribute('aria-pressed', String(activa));
  boton.setAttribute('aria-label', `Aplicar categoría ${categoria.nombre} (${tipoTexto})`);

  const vista = document.createElement('span');
  vista.className = 'chip-propia-icono';
  vista.innerHTML = icono ? icono.svg : SVG_ICONO_VACIO;

  const nombre = document.createElement('span');
  nombre.className = 'chip-propia-nombre';
  nombre.textContent = categoria.nombre;

  boton.append(vista, nombre);

  const botonEliminar = document.createElement('button');
  botonEliminar.type = 'button';
  botonEliminar.className = 'boton-eliminar-categoria';
  botonEliminar.setAttribute('aria-label', `Eliminar categoría ${categoria.nombre}`);
  botonEliminar.title = 'Eliminar categoría';
  botonEliminar.innerHTML = SVG_ELIMINAR;

  item.append(boton, botonEliminar);
  return item;
}

function renderizarCategoriasPropias() {
  const tipoActual = callbacks.obtenerTipoSeleccionado();
  const categorias = obtenerCategorias(tipoActual);
  const esIngreso = tipoActual === 'ingreso';
  listaCategorias.innerHTML = '';

  for (const categoria of categorias) {
    listaCategorias.append(crearItemCategoria(categoria));
  }

  const hayCategorias = categorias.length > 0;
  listaCategorias.hidden = !hayCategorias;
  categoriasVacio.hidden = hayCategorias;
  subtituloCategorias.textContent = esIngreso ? 'Categorías de ingreso' : 'Categorías de gasto';
  categoriasVacioTexto.textContent = hayCategorias
    ? ''
    : `Aún no tienes categorías de ${esIngreso ? 'ingreso' : 'gasto'}. Crea tu primera categoría con el ícono que quieras.`;
  actualizarBotonQuitarIcono();
}

function abrirDialogoEliminarCategoria(id) {
  const categoria = obtenerCategoria(id);

  if (!categoria) {
    renderizarCategoriasPropias();
    return;
  }

  estado.categoriaAEliminar = categoria;
  const tipoTexto = categoria.tipo === 'ingreso' ? 'ingreso' : 'gasto';
  dialogoCategoriaDetalle.textContent =
    `«${categoria.nombre}» se eliminará de tus categorías de ${tipoTexto}. Los movimientos ya guardados no se modifican.`;
  dialogoEliminarCategoria.returnValue = '';
  dialogoEliminarCategoria.showModal();
}

function eliminarCategoriaConfirmada() {
  const categoria = estado.categoriaAEliminar;

  if (!categoria) {
    return;
  }

  const eliminada = eliminarCategoria(categoria.id);

  if (eliminada && categoria.tipo === 'gasto') {
    try {
      eliminarPresupuestoCategoria(categoria.nombre);
    } catch (error) {
      console.error('Zent: no se pudo eliminar el presupuesto de la categoría eliminada.', error);
    }
  }

  if (eliminada && estado.categoriaSeleccionadaId === categoria.id) {
    fijarIconoSeleccionado('');
  }

  renderizarCategoriasPropias();
  renderizarResumenPresupuestosAjustes();
  renderizarPresupuestosInicio();

  if (estado.selectorAbierto && estado.vistaSelector === 'categorias') {
    const primerChip = listaCategorias.querySelector('.chip-propia');
    (primerChip || vistaCategorias).focus({ preventScroll: true });
  } else {
    campoIcono.focus({ preventScroll: true });
  }
}

function aplicarCategoria(categoria) {
  if (categoria.tipo !== callbacks.obtenerTipoSeleccionado()) {
    callbacks.seleccionarTipo(categoria.tipo);
  }

  fijarIconoSeleccionado(categoria.icono, categoria.id);
  callbacks.limpiarErrorFormulario();
}

function limpiarSeleccionAlCambiarTipo() {
  if (estado.iconoSeleccionado || estado.categoriaSeleccionadaId || estado.categoriaSeleccionadaNombre) {
    estado.iconoSeleccionado = '';
    estado.categoriaSeleccionadaId = '';
    estado.categoriaSeleccionadaNombre = '';
    actualizarCampoIcono();
    actualizarCategoriasActivas();
    actualizarBotonQuitarIcono();
  }
}

function precargarCategoriaMovimiento(movimiento) {
  const nombre = typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';
  const iconoValido = obtenerIcono(movimiento.icono) ? movimiento.icono : '';
  const coincidencia = nombre
    ? obtenerCategorias(movimiento.tipo).find(
        (categoria) => callbacks.normalizarTexto(categoria.nombre) === callbacks.normalizarTexto(nombre)
      )
    : null;

  // Se conserva tal cual lo guardado; si la categoría ya no existe, sigue visible y se mantiene al guardar.
  estado.iconoSeleccionado = iconoValido;
  estado.categoriaSeleccionadaNombre = nombre;
  estado.categoriaSeleccionadaId =
    coincidencia && coincidencia.icono === iconoValido ? coincidencia.id : '';

  actualizarCampoIcono();
  actualizarCategoriasActivas();
  actualizarBotonQuitarIcono();
}


export {
  manejarGuardarCategoria,
  mostrarVistaCategorias,
  abrirSelectorDeIconos,
  volverAVistaCategorias,
  abrirSelectorIconos,
  cerrarSelectorIconos,
  reiniciarSelectorCategoria,
  selectorCategoriaAbierto,
  manejarCancelacionSelectorCategoria,
  renderizarCategoriasPropias,
  abrirDialogoEliminarCategoria,
  eliminarCategoriaConfirmada,
  aplicarCategoria,
  limpiarSeleccionAlCambiarTipo,
  precargarCategoriaMovimiento,
};

// Coordinador del selector de categoría e íconos del modal de movimiento.
// El estado compartido vive en selector-categoria-base-vista.js.

import { obtenerCategoria } from './categorias.js';
import { estado, callbacks } from './selector-categoria-base-vista.js';
import {
  abrirPanelCategoria,
  actualizarBotonQuitarIcono,
  actualizarCampoIcono,
  actualizarCategoriasActivas,
  actualizarChipsCategorias,
  limpiarCategoriaSeleccionada,
  obtenerCategoriaSeleccionada,
  quitarSeleccionIcono,
  renderizarCategoriasIconos,
  renderizarIconos,
  volverAIconos,
} from './selector-categoria-iconos-vista.js';
import {
  abrirDialogoEliminarCategoria,
  abrirSelectorDeIconos,
  abrirSelectorIconos,
  aplicarCategoria,
  cerrarSelectorIconos,
  eliminarCategoriaConfirmada,
  limpiarSeleccionAlCambiarTipo,
  manejarCancelacionSelectorCategoria,
  manejarGuardarCategoria,
  precargarCategoriaMovimiento,
  reiniciarSelectorCategoria,
  renderizarCategoriasPropias,
  selectorCategoriaAbierto,
  volverAVistaCategorias,
} from './selector-categoria-propias-vista.js';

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

let inicializada = false;

export function inicializarSelectorCategoriaVista({
  obtenerTipoSeleccionado: obtenerTipo,
  seleccionarTipo: seleccionarTipoCallback,
  limpiarErrorFormulario: limpiarError,
  normalizarTexto: normalizar,
  estaSelectorBancoAbierto: comprobarBanco,
} = {}) {
  if (typeof obtenerTipo === 'function') {
    callbacks.obtenerTipoSeleccionado = obtenerTipo;
  }
  if (typeof seleccionarTipoCallback === 'function') {
    callbacks.seleccionarTipo = seleccionarTipoCallback;
  }
  if (typeof limpiarError === 'function') {
    callbacks.limpiarErrorFormulario = limpiarError;
  }
  if (typeof normalizar === 'function') {
    callbacks.normalizarTexto = normalizar;
  }
  if (typeof comprobarBanco === 'function') {
    callbacks.estaSelectorBancoAbierto = comprobarBanco;
  }
  if (inicializada) {
    return;
  }

  inicializada = true;

  campoIcono.addEventListener('click', abrirSelectorIconos);
  botonCerrarSelector.addEventListener('click', () => {
    cerrarSelectorIconos();
  });
  botonCrearCategoria.addEventListener('click', abrirSelectorDeIconos);
  botonVolverACategorias.addEventListener('click', volverAVistaCategorias);
  botonQuitarIcono.addEventListener('click', () => {
    quitarSeleccionIcono();
    cerrarSelectorIconos();
  });
  botonVolverAIconos.addEventListener('click', volverAIconos);
  botonCancelarCategoria.addEventListener('click', volverAIconos);
  botonGuardarCategoria.addEventListener('click', manejarGuardarCategoria);

  nombreCategoriaInput.addEventListener('input', () => {
    errorCategoria.textContent = '';
  });

  nombreCategoriaInput.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      evento.preventDefault();
      manejarGuardarCategoria();
    }
  });

  buscarIconoInput.addEventListener('input', () => {
    estado.consultaIcono = buscarIconoInput.value;
    renderizarIconos();
  });

  buscarIconoInput.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      evento.preventDefault();
    }
  });

  categoriasIconos.addEventListener('click', (evento) => {
    const chip = evento.target.closest('.chip-categoria');

    if (!chip) {
      return;
    }

    estado.categoriaIconoActiva = chip.dataset.categoria;
    actualizarChipsCategorias();
    renderizarIconos();
  });

  gridIconos.addEventListener('click', (evento) => {
    const boton = evento.target.closest('.opcion-icono');

    if (!boton) {
      return;
    }

    abrirPanelCategoria(boton.dataset.iconoId);
  });

  listaCategorias.addEventListener('click', (evento) => {
    const botonEliminar = evento.target.closest('.boton-eliminar-categoria');

    if (botonEliminar) {
      const item = botonEliminar.closest('.categoria-propia');

      if (item) {
        abrirDialogoEliminarCategoria(item.dataset.categoriaId);
      }

      return;
    }

    const boton = evento.target.closest('.chip-propia');

    if (!boton) {
      return;
    }

    const item = boton.closest('.categoria-propia');
    const categoria = obtenerCategoria(item ? item.dataset.categoriaId : '');

    if (!categoria || categoria.tipo !== callbacks.obtenerTipoSeleccionado()) {
      renderizarCategoriasPropias();
      return;
    }

    aplicarCategoria(categoria);
    cerrarSelectorIconos();
  });

  dialogoEliminarCategoria.addEventListener('close', () => {
    if (dialogoEliminarCategoria.returnValue === 'eliminar' && estado.categoriaAEliminar) {
      eliminarCategoriaConfirmada();
    }

    estado.categoriaAEliminar = null;
  });
}


export {
  actualizarCampoIcono,
  obtenerCategoriaSeleccionada,
  limpiarCategoriaSeleccionada,
  actualizarBotonQuitarIcono,
  renderizarCategoriasIconos,
  actualizarCategoriasActivas,
  cerrarSelectorIconos,
  reiniciarSelectorCategoria,
  selectorCategoriaAbierto,
  manejarCancelacionSelectorCategoria,
  renderizarCategoriasPropias,
  limpiarSeleccionAlCambiarTipo,
  precargarCategoriaMovimiento,
};

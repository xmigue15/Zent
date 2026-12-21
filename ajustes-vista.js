import { CATEGORIAS_ICONOS, ICONOS, obtenerIcono } from './iconos.js';
import {
  obtenerCategorias,
  obtenerCategoria,
  guardarCategoria,
  actualizarCategoria,
  eliminarCategoria,
} from './categorias.js';
import {
  migrarPresupuestoCategoria,
  eliminarPresupuestoCategoria,
} from './presupuestos.js';
import {
  renderizarResumenPresupuestosAjustes,
  renderizarPresupuestosInicio,
  prepararPresupuestosAjustes,
  editorPresupuestosAbierto,
  volverDeEditorPresupuestosAjustes,
  limpiarPresupuestosAjustes,
} from './presupuestos-vista.js';
import { renderizarCategoriasPropias } from './selector-categoria-vista.js';
import {
  renderizarPlantillasAjustes,
  mostrarEstadoPlantillasAjustes,
} from './plantillas-vista.js';
import {
  renderizarRecurrentesAjustes,
  mostrarEstadoRecurrentesAjustes,
} from './recurrentes-vista.js';
import {
  inicializarVistaRecordatorio,
  inicializarRecordatorioAjustes,
  limpiarRecordatorioAjustes,
} from './recordatorio-vista.js';
import {
  inicializarFaceIdAjustes,
  limpiarFaceIdAjustes,
} from './faceid-vista.js';
import {
  inicializarVistaAlertas,
  inicializarAlertasAjustes,
  limpiarAlertasAjustes,
} from './alertas-vista.js';
import { SVG_AJUSTES_LAPIZ, SVG_AJUSTES_ELIMINAR } from './iconos-ui.js';
import {
  inicializarRespaldoAjustes,
  limpiarRespaldoAjustes,
} from './respaldo-ajustes.js';

const botonAjustes = document.querySelector('#boton-ajustes');
const dialogoAjustes = document.querySelector('#dialogo-ajustes');
const ajustesTitulo = document.querySelector('#ajustes-titulo');
const botonCerrarAjustes = document.querySelector('#cerrar-ajustes');
const ajustesVistaPrincipal = document.querySelector('#ajustes-vista-principal');
const ajustesEditorCategoria = document.querySelector('#ajustes-editor-categoria');
const ajustesCategoriasLista = document.querySelector('#ajustes-categorias-lista');
const ajustesCategoriasVacio = document.querySelector('#ajustes-categorias-vacio');
const botonNuevaCategoriaAjustes = document.querySelector('#ajustes-nueva-categoria');
const ajustesVersion = document.querySelector('#ajustes-version');
const botonVolverEditorAjustes = document.querySelector('#ajustes-editor-volver');
const ajustesEditorTitulo = document.querySelector('#ajustes-editor-titulo');
const ajustesCategoriaNombre = document.querySelector('#ajustes-categoria-nombre');
const botonesTipoCategoriaAjustes = document.querySelectorAll('.ajustes-tipo-boton');
const ajustesIconoPreview = document.querySelector('#ajustes-icono-preview');
const ajustesIconoNombre = document.querySelector('#ajustes-icono-nombre');
const ajustesBuscarIcono = document.querySelector('#ajustes-buscar-icono');
const ajustesIconoCategoria = document.querySelector('#ajustes-icono-categoria');
const ajustesIconosGrid = document.querySelector('#ajustes-iconos-grid');
const ajustesIconosVacio = document.querySelector('#ajustes-iconos-vacio');
const ajustesIconosConteo = document.querySelector('#ajustes-iconos-conteo');
const ajustesCategoriaError = document.querySelector('#ajustes-categoria-error');
const botonCancelarCategoriaAjustes = document.querySelector('#ajustes-categoria-cancelar');
const botonGuardarCategoriaAjustes = document.querySelector('#ajustes-categoria-guardar');
const dialogoAjustesConfirmar = document.querySelector('#dialogo-ajustes-confirmar');
const ajustesConfirmarTitulo = document.querySelector('#ajustes-confirmar-titulo');
const ajustesConfirmarMensaje = document.querySelector('#ajustes-confirmar-mensaje');
const ajustesConfirmarAccion = document.querySelector('#ajustes-confirmar-accion');

let ajustesCategoriaEditandoId = '';
let ajustesCategoriaTipo = 'gasto';
let ajustesCategoriaIcono = 'utensils';
let ajustesIconosCategoriaActiva = 'Todos';
let ajustesIconosConsulta = '';
let ajustesConfirmacionPendiente = null;

let inicializada = false;
let versionAplicacionAjustes = '';
let cerrarDialogoAnimadoAjustes = (dialogo, { valorRetorno = 'cancelar' } = {}) => {
  dialogo.returnValue = valorRetorno;
  dialogo.close();
};

function normalizarTextoAjustes(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/* ---------- Confirmación reutilizable ---------- */

export function abrirConfirmacionAjustes({
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  claseConfirmar = 'boton-peligro',
  alConfirmar = null,
  alCancelar = null,
}) {
  ajustesConfirmacionPendiente = { alConfirmar, alCancelar };
  ajustesConfirmarTitulo.textContent = titulo;
  ajustesConfirmarMensaje.textContent = mensaje;
  ajustesConfirmarAccion.textContent = textoConfirmar;
  ajustesConfirmarAccion.className = claseConfirmar;
  dialogoAjustesConfirmar.returnValue = '';
  dialogoAjustesConfirmar.showModal();
}

dialogoAjustesConfirmar.addEventListener('close', () => {
  const pendiente = ajustesConfirmacionPendiente;
  ajustesConfirmacionPendiente = null;

  if (dialogoAjustesConfirmar.returnValue === 'confirmar') {
    if (pendiente && pendiente.alConfirmar) {
      pendiente.alConfirmar();
    }
  } else if (pendiente && pendiente.alCancelar) {
    pendiente.alCancelar();
  }
});

/* ---------- Categorías e iconos ---------- */

function poblarCategoriasIconosAjustes() {
  ajustesIconoCategoria.innerHTML = '';
  const todas = document.createElement('option');
  todas.value = 'Todos';
  todas.textContent = 'Todas';
  ajustesIconoCategoria.append(todas);

  for (const categoria of CATEGORIAS_ICONOS) {
    const opcion = document.createElement('option');
    opcion.value = categoria;
    opcion.textContent = categoria;
    ajustesIconoCategoria.append(opcion);
  }
  ajustesIconoCategoria.value = 'Todos';
}

function renderizarCategoriasAjustes() {
  const categorias = obtenerCategorias();
  ajustesCategoriasLista.innerHTML = '';
  const hayCategorias = categorias.length > 0;
  ajustesCategoriasLista.hidden = !hayCategorias;
  ajustesCategoriasVacio.hidden = hayCategorias;

  for (const categoria of categorias) {
    const icono = obtenerIcono(categoria.icono);
    const item = document.createElement('div');
    item.className = 'ajustes-categoria';
    item.dataset.categoriaId = categoria.id;
    item.setAttribute('role', 'listitem');

    const iconoContenedor = document.createElement('span');
    iconoContenedor.className = 'ajustes-categoria-icono';
    iconoContenedor.setAttribute('aria-hidden', 'true');
    iconoContenedor.innerHTML = icono ? icono.svg : '';

    const info = document.createElement('div');
    info.className = 'ajustes-categoria-info';

    const nombre = document.createElement('span');
    nombre.className = 'ajustes-categoria-nombre';
    nombre.textContent = categoria.nombre;

    const tipo = document.createElement('span');
    tipo.className = 'ajustes-categoria-tipo';
    tipo.dataset.tipo = categoria.tipo;
    tipo.textContent = categoria.tipo === 'ingreso' ? 'Ingreso' : 'Gasto';

    info.append(nombre, tipo);

    const acciones = document.createElement('div');
    acciones.className = 'ajustes-categoria-acciones';

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.className = 'ajustes-btn-icono';
    botonEditar.dataset.accionAjustes = 'editar';
    botonEditar.dataset.categoriaId = categoria.id;
    botonEditar.setAttribute('aria-label', `Editar categoría ${categoria.nombre}`);
    botonEditar.title = 'Editar';
    botonEditar.innerHTML = SVG_AJUSTES_LAPIZ;

    const botonEliminar = document.createElement('button');
    botonEliminar.type = 'button';
    botonEliminar.className = 'ajustes-btn-icono ajustes-btn-eliminar';
    botonEliminar.dataset.accionAjustes = 'eliminar';
    botonEliminar.dataset.categoriaId = categoria.id;
    botonEliminar.setAttribute('aria-label', `Eliminar categoría ${categoria.nombre}`);
    botonEliminar.title = 'Eliminar';
    botonEliminar.innerHTML = SVG_AJUSTES_ELIMINAR;

    acciones.append(botonEditar, botonEliminar);
    item.append(iconoContenedor, info, acciones);
    ajustesCategoriasLista.append(item);
  }
}

function actualizarTipoCategoriaAjustes() {
  for (const boton of botonesTipoCategoriaAjustes) {
    const activo = boton.dataset.tipo === ajustesCategoriaTipo;
    boton.classList.toggle('activo', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }
}

function actualizarIconoSeleccionadoAjustes() {
  const icono = obtenerIcono(ajustesCategoriaIcono) || obtenerIcono('utensils');
  ajustesIconoPreview.innerHTML = icono ? icono.svg : '';
  ajustesIconoNombre.textContent = icono
    ? `${icono.nombre} · ${icono.categoria}`
    : 'Elige un ícono';
}

function renderizarIconosAjustes() {
  const consulta = normalizarTextoAjustes(ajustesIconosConsulta);
  const filtrados = ICONOS.filter((icono) => {
    if (ajustesIconosCategoriaActiva !== 'Todos' && icono.categoria !== ajustesIconosCategoriaActiva) {
      return false;
    }
    if (!consulta) {
      return true;
    }
    return normalizarTextoAjustes(`${icono.nombre} ${icono.categoria}`).includes(consulta);
  });

  ajustesIconosGrid.innerHTML = '';
  const fragmento = document.createDocumentFragment();

  for (const icono of filtrados) {
    const boton = document.createElement('button');
    const seleccionado = icono.id === ajustesCategoriaIcono;
    boton.type = 'button';
    boton.className = 'ajustes-icono-opcion';
    boton.classList.toggle('seleccionado', seleccionado);
    boton.dataset.iconoId = icono.id;
    boton.title = `${icono.nombre} · ${icono.categoria}`;
    boton.setAttribute('aria-label', `Elegir ícono ${icono.nombre}`);
    boton.setAttribute('aria-pressed', String(seleccionado));
    boton.innerHTML = icono.svg;
    fragmento.append(boton);
  }

  ajustesIconosGrid.append(fragmento);
  ajustesIconosGrid.hidden = filtrados.length === 0;
  ajustesIconosGrid.scrollTop = 4;
  ajustesIconosVacio.hidden = filtrados.length > 0;
  ajustesIconosConteo.textContent = `${filtrados.length} ${filtrados.length === 1 ? 'ícono' : 'íconos'}`;
}

function abrirEditorCategoriaAjustes(categoriaId = '') {
  let categoria = null;

  if (categoriaId) {
    categoria = obtenerCategoria(categoriaId);
    if (!categoria) {
      renderizarCategoriasAjustes();
      return;
    }
  }

  ajustesCategoriaEditandoId = categoria ? categoria.id : '';
  ajustesCategoriaTipo = categoria ? categoria.tipo : 'gasto';
  ajustesCategoriaIcono = categoria ? categoria.icono : 'utensils';
  ajustesIconosCategoriaActiva = 'Todos';
  ajustesIconosConsulta = '';

  ajustesEditorTitulo.textContent = categoria ? 'Editar categoría' : 'Nueva categoría';
  ajustesCategoriaNombre.value = categoria ? categoria.nombre : '';
  ajustesBuscarIcono.value = '';
  ajustesIconoCategoria.value = 'Todos';
  ajustesCategoriaError.textContent = '';

  actualizarTipoCategoriaAjustes();
  actualizarIconoSeleccionadoAjustes();
  renderizarIconosAjustes();

  ajustesVistaPrincipal.hidden = true;
  ajustesEditorCategoria.hidden = false;
  dialogoAjustes.scrollTop = 0;

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    ajustesCategoriaNombre.focus({ preventScroll: true });
  } else {
    ajustesEditorTitulo.focus({ preventScroll: true });
  }
}

function cerrarEditorCategoriaAjustes() {
  ajustesEditorCategoria.hidden = true;
  ajustesVistaPrincipal.hidden = false;
  ajustesCategoriaError.textContent = '';
  ajustesCategoriaEditandoId = '';
  dialogoAjustes.scrollTop = 0;
}

function guardarCategoriaAjustes() {
  ajustesCategoriaError.textContent = '';

  try {
    const categoriaAnterior = ajustesCategoriaEditandoId
      ? obtenerCategoria(ajustesCategoriaEditandoId)
      : null;

    if (ajustesCategoriaEditandoId) {
      const actualizada = actualizarCategoria(ajustesCategoriaEditandoId, {
        nombre: ajustesCategoriaNombre.value,
        icono: ajustesCategoriaIcono,
        tipo: ajustesCategoriaTipo,
      });

      if (categoriaAnterior && categoriaAnterior.tipo === 'gasto') {
        if (actualizada.tipo === 'gasto') {
          migrarPresupuestoCategoria(categoriaAnterior.nombre, actualizada.nombre);
        } else {
          eliminarPresupuestoCategoria(categoriaAnterior.nombre);
        }
      }
    } else {
      guardarCategoria({
        nombre: ajustesCategoriaNombre.value,
        icono: ajustesCategoriaIcono,
        tipo: ajustesCategoriaTipo,
      });
    }

    cerrarEditorCategoriaAjustes();
    renderizarCategoriasAjustes();

    if (typeof renderizarCategoriasPropias === 'function') {
      renderizarCategoriasPropias();
    }

    renderizarResumenPresupuestosAjustes();
    renderizarPresupuestosInicio();
  } catch (error) {
    ajustesCategoriaError.textContent = error.message;
    ajustesCategoriaNombre.focus({ preventScroll: true });
  }
}

function confirmarEliminarCategoriaAjustes(id) {
  const categoria = obtenerCategoria(id);
  if (!categoria) {
    renderizarCategoriasAjustes();
    return;
  }

  const tipoTexto = categoria.tipo === 'ingreso' ? 'ingreso' : 'gasto';
  abrirConfirmacionAjustes({
    titulo: '¿Eliminar categoría?',
    mensaje: `“${categoria.nombre}” se eliminará de tus categorías de ${tipoTexto}. Los movimientos ya guardados no se modifican.`,
    textoConfirmar: 'Eliminar',
    claseConfirmar: 'boton-peligro',
    alConfirmar: () => {
      const eliminada = eliminarCategoria(id);
      if (eliminada && categoria.tipo === 'gasto') {
        try {
          eliminarPresupuestoCategoria(categoria.nombre);
        } catch (error) {}
      }
      renderizarCategoriasAjustes();
      if (typeof renderizarCategoriasPropias === 'function') {
        renderizarCategoriasPropias();
      }
      renderizarResumenPresupuestosAjustes();
      renderizarPresupuestosInicio();
    },
  });
}

/* ---------- Abrir / cerrar Ajustes ---------- */

function abrirDialogoAjustes() {
  if (dialogoAjustes.open) {
    return;
  }

  ajustesEditorCategoria.hidden = true;
  ajustesVistaPrincipal.hidden = false;
  ajustesCategoriaError.textContent = '';
  ajustesCategoriaEditandoId = '';
  ajustesCategoriaNombre.value = '';
  ajustesBuscarIcono.value = '';
  ajustesIconosConsulta = '';
  ajustesIconosCategoriaActiva = 'Todos';
  ajustesIconoCategoria.value = 'Todos';
  prepararPresupuestosAjustes();
  limpiarRespaldoAjustes();
  mostrarEstadoPlantillasAjustes('');
  mostrarEstadoRecurrentesAjustes('');
  ajustesVersion.textContent = `Versión ${versionAplicacionAjustes}`;
  renderizarCategoriasAjustes();
  renderizarPlantillasAjustes();
  renderizarRecurrentesAjustes();
  inicializarFaceIdAjustes();
  inicializarRecordatorioAjustes();
  inicializarAlertasAjustes();
  dialogoAjustes.scrollTop = 0;
  dialogoAjustes.returnValue = '';
  dialogoAjustes.classList.remove('cerrando');
  dialogoAjustes.showModal();
  ajustesTitulo.focus({ preventScroll: true });
}

/* ---------- Eventos de Ajustes ---------- */

function cerrarDialogoAjustes() {
  return cerrarDialogoAnimadoAjustes(dialogoAjustes, {
    valorRetorno: 'cancelar',
    nombreAnimacion: 'dialogo-ajustes-salir',
  });
}

export function inicializarVistaAjustes({ versionAplicacion = '', cerrarDialogoAnimado } = {}) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  versionAplicacionAjustes = versionAplicacion;
  if (typeof cerrarDialogoAnimado === 'function') {
    cerrarDialogoAnimadoAjustes = cerrarDialogoAnimado;
  }

  inicializarRespaldoAjustes({ abrirConfirmacionAjustes });
  inicializarVistaRecordatorio({ dialogoAjustes });
  inicializarVistaAlertas({ dialogoAjustes });

  botonAjustes.addEventListener('click', abrirDialogoAjustes);
  
  botonCerrarAjustes.addEventListener('click', () => {
    cerrarDialogoAjustes();
  });
  
  dialogoAjustes.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    if (editorPresupuestosAbierto()) {
      volverDeEditorPresupuestosAjustes();
      return;
    }
    if (!ajustesEditorCategoria.hidden) {
      cerrarEditorCategoriaAjustes();
      return;
    }
    cerrarDialogoAjustes();
  });
  
  dialogoAjustes.addEventListener('close', () => {
    dialogoAjustes.classList.remove('cerrando');
    if (dialogoAjustes.open) {
      return;
    }
    ajustesEditorCategoria.hidden = true;
    ajustesVistaPrincipal.hidden = false;
    ajustesCategoriaError.textContent = '';
    ajustesCategoriaEditandoId = '';
    limpiarPresupuestosAjustes();
    limpiarRespaldoAjustes();
    limpiarRecordatorioAjustes();
    limpiarAlertasAjustes();
    mostrarEstadoPlantillasAjustes('');
    mostrarEstadoRecurrentesAjustes('');
    limpiarFaceIdAjustes();
  });
  
  botonNuevaCategoriaAjustes.addEventListener('click', () => {
    abrirEditorCategoriaAjustes();
  });
  
  botonVolverEditorAjustes.addEventListener('click', cerrarEditorCategoriaAjustes);
  botonCancelarCategoriaAjustes.addEventListener('click', cerrarEditorCategoriaAjustes);
  botonGuardarCategoriaAjustes.addEventListener('click', guardarCategoriaAjustes);
  
  for (const boton of botonesTipoCategoriaAjustes) {
    boton.addEventListener('click', () => {
      ajustesCategoriaTipo = boton.dataset.tipo === 'ingreso' ? 'ingreso' : 'gasto';
      actualizarTipoCategoriaAjustes();
    });
  }
  
  ajustesCategoriaNombre.addEventListener('input', () => {
    ajustesCategoriaError.textContent = '';
  });
  
  ajustesCategoriaNombre.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      evento.preventDefault();
      guardarCategoriaAjustes();
    }
  });
  
  ajustesCategoriasLista.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-accion-ajustes]');
    if (!boton) {
      return;
    }
    const id = boton.dataset.categoriaId;
    if (boton.dataset.accionAjustes === 'editar') {
      abrirEditorCategoriaAjustes(id);
      return;
    }
    if (boton.dataset.accionAjustes === 'eliminar') {
      confirmarEliminarCategoriaAjustes(id);
    }
  });
  
  ajustesBuscarIcono.addEventListener('input', () => {
    ajustesIconosConsulta = ajustesBuscarIcono.value;
    renderizarIconosAjustes();
  });
  
  ajustesIconoCategoria.addEventListener('change', () => {
    ajustesIconosCategoriaActiva = ajustesIconoCategoria.value;
    renderizarIconosAjustes();
  });
  
  ajustesIconosGrid.addEventListener('click', (evento) => {
    const boton = evento.target.closest('.ajustes-icono-opcion');
    if (!boton) {
      return;
    }
    ajustesCategoriaIcono = boton.dataset.iconoId;
    actualizarIconoSeleccionadoAjustes();
    for (const opcion of ajustesIconosGrid.querySelectorAll('.ajustes-icono-opcion')) {
      const seleccionado = opcion.dataset.iconoId === ajustesCategoriaIcono;
      opcion.classList.toggle('seleccionado', seleccionado);
      opcion.setAttribute('aria-pressed', String(seleccionado));
    }
  });

  poblarCategoriasIconosAjustes();
  ajustesVersion.textContent = `Versión ${versionAplicacionAjustes}`;
  renderizarCategoriasAjustes();
  renderizarPlantillasAjustes();
  renderizarRecurrentesAjustes();
}

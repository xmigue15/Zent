import { CATEGORIAS_ICONOS, ICONOS, obtenerIcono } from './iconos.js';
import {
  obtenerCategorias,
  obtenerCategoria,
  guardarCategoria,
  eliminarCategoria,
} from './categorias.js';
import { eliminarPresupuestoCategoria } from './presupuestos.js';
import {
  renderizarPresupuestosInicio,
  renderizarResumenPresupuestosAjustes,
} from './presupuestos-vista.js';
import { SVG_ICONO_VACIO, SVG_ELIMINAR } from './iconos-ui.js';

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

let iconoSeleccionado = '';
let categoriaSeleccionadaId = '';
let categoriaSeleccionadaNombre = '';
let categoriaAEliminar = null;
let categoriaIconoActiva = 'Todos';
let consultaIcono = '';
let selectorAbierto = false;
let vistaSelector = 'categorias';
let panelCategoriaAbierto = false;
let iconoParaCategoria = '';
let inicializada = false;

let obtenerTipoSeleccionado = () => 'gasto';
let seleccionarTipo = () => {};
let limpiarErrorFormulario = () => {};
let normalizarTexto = (texto) =>
  String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
let estaSelectorBancoAbierto = () => false;

export function inicializarSelectorCategoriaVista({
  obtenerTipoSeleccionado: obtenerTipo,
  seleccionarTipo: seleccionarTipoCallback,
  limpiarErrorFormulario: limpiarError,
  normalizarTexto: normalizar,
  estaSelectorBancoAbierto: comprobarBanco,
} = {}) {
  if (typeof obtenerTipo === 'function') {
    obtenerTipoSeleccionado = obtenerTipo;
  }
  if (typeof seleccionarTipoCallback === 'function') {
    seleccionarTipo = seleccionarTipoCallback;
  }
  if (typeof limpiarError === 'function') {
    limpiarErrorFormulario = limpiarError;
  }
  if (typeof normalizar === 'function') {
    normalizarTexto = normalizar;
  }
  if (typeof comprobarBanco === 'function') {
    estaSelectorBancoAbierto = comprobarBanco;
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
    consultaIcono = buscarIconoInput.value;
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

    categoriaIconoActiva = chip.dataset.categoria;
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

    if (!categoria || categoria.tipo !== obtenerTipoSeleccionado()) {
      renderizarCategoriasPropias();
      return;
    }

    aplicarCategoria(categoria);
    cerrarSelectorIconos();
  });

  dialogoEliminarCategoria.addEventListener('close', () => {
    if (dialogoEliminarCategoria.returnValue === 'eliminar' && categoriaAEliminar) {
      eliminarCategoriaConfirmada();
    }

    categoriaAEliminar = null;
  });
}

export function actualizarCampoIcono() {
  const icono = obtenerIcono(iconoSeleccionado);
  const nombre = categoriaSeleccionadaNombre;

  iconoVista.innerHTML = icono ? icono.svg : SVG_ICONO_VACIO;
  iconoVista.classList.toggle('con-icono', Boolean(icono));
  campoIcono.classList.toggle('con-icono', Boolean(nombre || icono));
  iconoEtiqueta.textContent = 'Categoría';

  if (nombre) {
    iconoNombre.textContent = nombre;
    campoIcono.setAttribute(
      'aria-label',
      `Categoría seleccionada: ${nombre}. Cambiar categoría`
    );
  } else {
    iconoNombre.textContent = 'Elegir categoría';
    campoIcono.setAttribute('aria-label', 'Elegir categoría');
  }
}

function fijarIconoSeleccionado(id, categoriaId = '') {
  const categoria = categoriaId ? obtenerCategoria(categoriaId) : null;
  const iconoValido = obtenerIcono(id) ? id : '';

  if (categoria && iconoValido && categoria.icono === iconoValido) {
    iconoSeleccionado = iconoValido;
    categoriaSeleccionadaId = categoria.id;
    categoriaSeleccionadaNombre = categoria.nombre;
  } else {
    iconoSeleccionado = '';
    categoriaSeleccionadaId = '';
    categoriaSeleccionadaNombre = '';
  }

  actualizarCampoIcono();
  actualizarCategoriasActivas();
  actualizarBotonQuitarIcono();
}

export function obtenerCategoriaSeleccionada() {
  return {
    icono: iconoSeleccionado,
    id: categoriaSeleccionadaId,
    nombre: categoriaSeleccionadaNombre,
  };
}

export function limpiarCategoriaSeleccionada() {
  iconoSeleccionado = '';
  categoriaSeleccionadaId = '';
  categoriaSeleccionadaNombre = '';
  actualizarCampoIcono();
  actualizarCategoriasActivas();
  actualizarBotonQuitarIcono();
}

// Quita la categoría/ícono seleccionados sin tocar la descripción.
function quitarSeleccionIcono() {
  limpiarErrorFormulario();
  fijarIconoSeleccionado('');
}

function iconoCoincide(icono, terminos) {
  if (terminos.length === 0) {
    return true;
  }

  const texto = normalizarTexto(`${icono.nombre} ${icono.categoria} ${icono.id}`);
  return terminos.every((termino) => texto.includes(termino));
}

function obtenerIconosFiltrados() {
  const terminos = normalizarTexto(consultaIcono).split(' ').filter(Boolean);

  return ICONOS.filter((icono) => {
    const cumpleCategoria =
      categoriaIconoActiva === 'Todos' || icono.categoria === categoriaIconoActiva;

    return cumpleCategoria && iconoCoincide(icono, terminos);
  });
}

function actualizarChipsCategorias() {
  for (const chip of categoriasIconos.querySelectorAll('.chip-categoria')) {
    const activa = chip.dataset.categoria === categoriaIconoActiva;
    chip.classList.toggle('activa', activa);
    chip.setAttribute('aria-pressed', String(activa));
  }
}

export function actualizarBotonQuitarIcono() {
  botonQuitarIcono.hidden = !(
    categoriaSeleccionadaId ||
    categoriaSeleccionadaNombre ||
    iconoSeleccionado
  );
}

function iconoResaltadoEnSelector() {
  return panelCategoriaAbierto ? iconoParaCategoria : iconoSeleccionado;
}

function actualizarSeleccionGrid() {
  const activoId = iconoResaltadoEnSelector();

  for (const boton of gridIconos.querySelectorAll('.opcion-icono')) {
    const seleccionado = boton.dataset.iconoId === activoId;
    boton.classList.toggle('seleccionado', seleccionado);
    boton.setAttribute('aria-pressed', String(seleccionado));
  }
}

// Los íconos fijos se muestran sin nombre visible; conservan title y aria-label para accesibilidad y búsqueda.
function crearBotonIcono(icono) {
  const boton = document.createElement('button');
  const seleccionado = icono.id === iconoResaltadoEnSelector();

  boton.type = 'button';
  boton.className = 'opcion-icono';
  boton.dataset.iconoId = icono.id;
  boton.dataset.categoria = icono.categoria;
  boton.title = `${icono.nombre} · ${icono.categoria}`;
  boton.setAttribute('aria-pressed', String(seleccionado));
  boton.setAttribute('aria-label', `${icono.nombre}, ${icono.categoria}`);

  if (seleccionado) {
    boton.classList.add('seleccionado');
  }

  const vista = document.createElement('span');
  vista.className = 'opcion-icono-svg';
  vista.innerHTML = icono.svg;

  boton.append(vista);
  return boton;
}

function renderizarIconos() {
  const filtrados = obtenerIconosFiltrados();
  const porCategoria = new Map();

  for (const icono of filtrados) {
    if (!porCategoria.has(icono.categoria)) {
      porCategoria.set(icono.categoria, []);
    }

    porCategoria.get(icono.categoria).push(icono);
  }

  gridIconos.innerHTML = '';

  for (const categoria of CATEGORIAS_ICONOS) {
    const iconosCategoria = porCategoria.get(categoria);

    if (!iconosCategoria) {
      continue;
    }

    const grupo = document.createElement('section');
    grupo.className = 'selector-grupo';
    grupo.dataset.categoria = categoria;

    const titulo = document.createElement('h3');
    titulo.className = 'selector-grupo-titulo';
    titulo.textContent = categoria;

    const cantidad = document.createElement('span');
    cantidad.textContent = String(iconosCategoria.length);
    titulo.append(cantidad);

    const cuadricula = document.createElement('div');
    cuadricula.className = 'selector-grupo-grid';

    for (const icono of iconosCategoria) {
      cuadricula.append(crearBotonIcono(icono));
    }

    grupo.append(titulo, cuadricula);
    gridIconos.append(grupo);
  }

  const hayResultados = filtrados.length > 0;
  gridIconos.hidden = !hayResultados;
  selectorVacio.hidden = hayResultados;
  gridIconos.scrollTop = 0;

  const detalle = [];

  if (categoriaIconoActiva !== 'Todos') {
    detalle.push(categoriaIconoActiva);
  }

  const consulta = consultaIcono.trim();
  if (consulta) {
    detalle.push(`“${consulta}”`);
  }

  const sustantivo = filtrados.length === 1 ? 'ícono' : 'íconos';
  conteoIconos.textContent = detalle.length
    ? `${filtrados.length} ${sustantivo} · ${detalle.join(' · ')}`
    : `${filtrados.length} ${sustantivo}`;
}

export function renderizarCategoriasIconos() {
  categoriasIconos.innerHTML = '';

  for (const categoria of ['Todos', ...CATEGORIAS_ICONOS]) {
    const chip = document.createElement('button');

    chip.type = 'button';
    chip.className = 'chip-categoria';
    chip.dataset.categoria = categoria;
    chip.textContent = categoria;
    chip.setAttribute('aria-pressed', String(categoria === categoriaIconoActiva));
    categoriasIconos.append(chip);
  }
}

function cerrarPanelCategoria() {
  panelCategoriaAbierto = false;
  iconoParaCategoria = '';
  panelCategoria.hidden = true;
  selectorBase.inert = false;
  errorCategoria.textContent = '';
  nombreCategoriaInput.value = '';
}

function volverAIconos() {
  if (!panelCategoriaAbierto) {
    return;
  }

  const icono = iconoParaCategoria;
  cerrarPanelCategoria();
  actualizarSeleccionGrid();

  const destino =
    gridIconos.querySelector(`.opcion-icono[data-icono-id="${icono}"]`) ||
    gridIconos.querySelector('.opcion-icono.seleccionado') ||
    buscarIconoInput;
  destino.focus({ preventScroll: true });
}

function abrirPanelCategoria(iconoId) {
  const icono = obtenerIcono(iconoId);

  if (!icono) {
    return;
  }

  panelCategoriaAbierto = true;
  iconoParaCategoria = icono.id;
  actualizarSeleccionGrid();

  const tipoActual = obtenerTipoSeleccionado();
  const esIngreso = tipoActual === 'ingreso';

  panelCategoriaIcono.innerHTML = icono.svg;
  panelCategoriaContexto.textContent = `Ícono de ${icono.categoria}`;
  panelCategoriaTipo.textContent = esIngreso
    ? 'Se guardará en Ingreso'
    : 'Se guardará en Gasto';
  panelCategoriaTipo.dataset.tipo = tipoActual;
  nombreCategoriaInput.placeholder = esIngreso
    ? 'Ej.: Salario, Ventas, Cobro'
    : 'Ej.: Café, Mercado, Transporte';
  nombreCategoriaInput.value = '';
  errorCategoria.textContent = '';

  selectorBase.inert = true;
  panelCategoria.hidden = false;
  nombreCategoriaInput.focus({ preventScroll: true });
}

function manejarGuardarCategoria() {
  errorCategoria.textContent = '';

  try {
    const categoria = guardarCategoria({
      nombre: nombreCategoriaInput.value,
      icono: iconoParaCategoria,
      tipo: obtenerTipoSeleccionado(),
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
  vistaSelector = 'categorias';
  selectorBase.hidden = true;
  vistaCategorias.hidden = false;
  renderizarCategoriasPropias();
  vistaCategorias.scrollTop = 0;
}

function abrirSelectorDeIconos() {
  cerrarPanelCategoria();
  vistaSelector = 'iconos';
  consultaIcono = '';
  buscarIconoInput.value = '';
  categoriaIconoActiva = 'Todos';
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
  if (vistaSelector !== 'iconos') {
    return;
  }

  cerrarPanelCategoria();
  vistaSelector = 'categorias';
  selectorBase.hidden = true;
  vistaCategorias.hidden = false;
  renderizarCategoriasPropias();
  vistaCategorias.focus({ preventScroll: true });
}

function abrirSelectorIconos() {
  if (selectorAbierto || estaSelectorBancoAbierto()) {
    return;
  }

  cerrarPanelCategoria();
  selectorAbierto = true;
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.classList.add('selector-abierto');
  selectorIconos.hidden = false;
  mostrarVistaCategorias();
  vistaCategorias.focus({ preventScroll: true });
}

export function cerrarSelectorIconos(devolverFoco = true) {
  if (!selectorAbierto) {
    return;
  }

  cerrarPanelCategoria();
  selectorAbierto = false;
  vistaSelector = 'categorias';
  dialogoMovimiento.classList.remove('selector-abierto');
  selectorIconos.hidden = true;

  if (devolverFoco && dialogoMovimiento.open) {
    campoIcono.focus({ preventScroll: true });
  }
}

export function reiniciarSelectorCategoria() {
  cerrarPanelCategoria();
  selectorAbierto = false;
  vistaSelector = 'categorias';
  dialogoMovimiento.classList.remove('selector-abierto');
  selectorIconos.hidden = true;
}

export function selectorCategoriaAbierto() {
  return selectorAbierto;
}

export function manejarCancelacionSelectorCategoria() {
  if (panelCategoriaAbierto) {
    volverAIconos();
    return true;
  }

  if (selectorAbierto) {
    if (vistaSelector === 'iconos') {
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
  const activa = categoria.id === categoriaSeleccionadaId;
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

export function actualizarCategoriasActivas() {
  for (const item of listaCategorias.querySelectorAll('.categoria-propia')) {
    const activa = item.dataset.categoriaId === categoriaSeleccionadaId;
    item.classList.toggle('activa', activa);

    const boton = item.querySelector('.chip-propia');
    if (boton) {
      boton.setAttribute('aria-pressed', String(activa));
    }
  }
}

export function renderizarCategoriasPropias() {
  const tipoActual = obtenerTipoSeleccionado();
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

  categoriaAEliminar = categoria;
  const tipoTexto = categoria.tipo === 'ingreso' ? 'ingreso' : 'gasto';
  dialogoCategoriaDetalle.textContent =
    `«${categoria.nombre}» se eliminará de tus categorías de ${tipoTexto}. Los movimientos ya guardados no se modifican.`;
  dialogoEliminarCategoria.returnValue = '';
  dialogoEliminarCategoria.showModal();
}

function eliminarCategoriaConfirmada() {
  const categoria = categoriaAEliminar;

  if (!categoria) {
    return;
  }

  const eliminada = eliminarCategoria(categoria.id);

  if (eliminada && categoria.tipo === 'gasto') {
    try {
      eliminarPresupuestoCategoria(categoria.nombre);
    } catch (error) {}
  }

  if (eliminada && categoriaSeleccionadaId === categoria.id) {
    fijarIconoSeleccionado('');
  }

  renderizarCategoriasPropias();
  renderizarResumenPresupuestosAjustes();
  renderizarPresupuestosInicio();

  if (selectorAbierto && vistaSelector === 'categorias') {
    const primerChip = listaCategorias.querySelector('.chip-propia');
    (primerChip || vistaCategorias).focus({ preventScroll: true });
  } else {
    campoIcono.focus({ preventScroll: true });
  }
}

function aplicarCategoria(categoria) {
  if (categoria.tipo !== obtenerTipoSeleccionado()) {
    seleccionarTipo(categoria.tipo);
  }

  fijarIconoSeleccionado(categoria.icono, categoria.id);
  limpiarErrorFormulario();
}

export function limpiarSeleccionAlCambiarTipo() {
  if (iconoSeleccionado || categoriaSeleccionadaId || categoriaSeleccionadaNombre) {
    iconoSeleccionado = '';
    categoriaSeleccionadaId = '';
    categoriaSeleccionadaNombre = '';
    actualizarCampoIcono();
    actualizarCategoriasActivas();
    actualizarBotonQuitarIcono();
  }
}

export function precargarCategoriaMovimiento(movimiento) {
  const nombre = typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';
  const iconoValido = obtenerIcono(movimiento.icono) ? movimiento.icono : '';
  const coincidencia = nombre
    ? obtenerCategorias(movimiento.tipo).find(
        (categoria) => normalizarTexto(categoria.nombre) === normalizarTexto(nombre)
      )
    : null;

  // Se conserva tal cual lo guardado; si la categoría ya no existe, sigue visible y se mantiene al guardar.
  iconoSeleccionado = iconoValido;
  categoriaSeleccionadaNombre = nombre;
  categoriaSeleccionadaId =
    coincidencia && coincidencia.icono === iconoValido ? coincidencia.id : '';

  actualizarCampoIcono();
  actualizarCategoriasActivas();
  actualizarBotonQuitarIcono();
}

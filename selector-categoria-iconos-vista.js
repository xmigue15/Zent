// Selección de ícono, búsqueda/categorías de íconos y panel para crear una categoría nueva.

import { CATEGORIAS_ICONOS, ICONOS, obtenerIcono } from './iconos.js';
import { SVG_ICONO_VACIO } from './iconos-ui.js';
import { obtenerCategoria } from './categorias.js';
import { estado, callbacks } from './selector-categoria-base-vista.js';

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

function actualizarCampoIcono() {
  const icono = obtenerIcono(estado.iconoSeleccionado);
  const nombre = estado.categoriaSeleccionadaNombre;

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
    estado.iconoSeleccionado = iconoValido;
    estado.categoriaSeleccionadaId = categoria.id;
    estado.categoriaSeleccionadaNombre = categoria.nombre;
  } else {
    estado.iconoSeleccionado = '';
    estado.categoriaSeleccionadaId = '';
    estado.categoriaSeleccionadaNombre = '';
  }

  actualizarCampoIcono();
  actualizarCategoriasActivas();
  actualizarBotonQuitarIcono();
}

function obtenerCategoriaSeleccionada() {
  return {
    icono: estado.iconoSeleccionado,
    id: estado.categoriaSeleccionadaId,
    nombre: estado.categoriaSeleccionadaNombre,
  };
}

function limpiarCategoriaSeleccionada() {
  estado.iconoSeleccionado = '';
  estado.categoriaSeleccionadaId = '';
  estado.categoriaSeleccionadaNombre = '';
  actualizarCampoIcono();
  actualizarCategoriasActivas();
  actualizarBotonQuitarIcono();
}

// Quita la categoría/ícono seleccionados sin tocar la descripción.
function quitarSeleccionIcono() {
  callbacks.limpiarErrorFormulario();
  fijarIconoSeleccionado('');
}

function iconoCoincide(icono, terminos) {
  if (terminos.length === 0) {
    return true;
  }

  const texto = callbacks.normalizarTexto(`${icono.nombre} ${icono.categoria} ${icono.id}`);
  return terminos.every((termino) => texto.includes(termino));
}

function obtenerIconosFiltrados() {
  const terminos = callbacks.normalizarTexto(estado.consultaIcono).split(' ').filter(Boolean);

  return ICONOS.filter((icono) => {
    const cumpleCategoria =
      estado.categoriaIconoActiva === 'Todos' || icono.categoria === estado.categoriaIconoActiva;

    return cumpleCategoria && iconoCoincide(icono, terminos);
  });
}

function actualizarChipsCategorias() {
  for (const chip of categoriasIconos.querySelectorAll('.chip-categoria')) {
    const activa = chip.dataset.categoria === estado.categoriaIconoActiva;
    chip.classList.toggle('activa', activa);
    chip.setAttribute('aria-pressed', String(activa));
  }
}

function actualizarBotonQuitarIcono() {
  botonQuitarIcono.hidden = !(
    estado.categoriaSeleccionadaId ||
    estado.categoriaSeleccionadaNombre ||
    estado.iconoSeleccionado
  );
}

function iconoResaltadoEnSelector() {
  return estado.panelCategoriaAbierto ? estado.iconoParaCategoria : estado.iconoSeleccionado;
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

  if (estado.categoriaIconoActiva !== 'Todos') {
    detalle.push(estado.categoriaIconoActiva);
  }

  const consulta = estado.consultaIcono.trim();
  if (consulta) {
    detalle.push(`“${consulta}”`);
  }

  const sustantivo = filtrados.length === 1 ? 'ícono' : 'íconos';
  conteoIconos.textContent = detalle.length
    ? `${filtrados.length} ${sustantivo} · ${detalle.join(' · ')}`
    : `${filtrados.length} ${sustantivo}`;
}

function renderizarCategoriasIconos() {
  categoriasIconos.innerHTML = '';

  for (const categoria of ['Todos', ...CATEGORIAS_ICONOS]) {
    const chip = document.createElement('button');

    chip.type = 'button';
    chip.className = 'chip-categoria';
    chip.dataset.categoria = categoria;
    chip.textContent = categoria;
    chip.setAttribute('aria-pressed', String(categoria === estado.categoriaIconoActiva));
    categoriasIconos.append(chip);
  }
}

function cerrarPanelCategoria() {
  estado.panelCategoriaAbierto = false;
  estado.iconoParaCategoria = '';
  panelCategoria.hidden = true;
  selectorBase.inert = false;
  errorCategoria.textContent = '';
  nombreCategoriaInput.value = '';
}

function volverAIconos() {
  if (!estado.panelCategoriaAbierto) {
    return;
  }

  const icono = estado.iconoParaCategoria;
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

  estado.panelCategoriaAbierto = true;
  estado.iconoParaCategoria = icono.id;
  actualizarSeleccionGrid();

  const tipoActual = callbacks.obtenerTipoSeleccionado();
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


function actualizarCategoriasActivas() {
  for (const item of listaCategorias.querySelectorAll('.categoria-propia')) {
    const activa = item.dataset.categoriaId === estado.categoriaSeleccionadaId;
    item.classList.toggle('activa', activa);

    const boton = item.querySelector('.chip-propia');
    if (boton) {
      boton.setAttribute('aria-pressed', String(activa));
    }
  }
}


export {
  actualizarCampoIcono,
  fijarIconoSeleccionado,
  obtenerCategoriaSeleccionada,
  limpiarCategoriaSeleccionada,
  quitarSeleccionIcono,
  actualizarChipsCategorias,
  actualizarBotonQuitarIcono,
  renderizarIconos,
  renderizarCategoriasIconos,
  cerrarPanelCategoria,
  volverAIconos,
  abrirPanelCategoria,
  actualizarCategoriasActivas,
};

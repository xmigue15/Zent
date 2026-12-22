// Selector de ícono del modal de metas de ahorro (panel, búsqueda y selección).
import { ICONO_META_PREDETERMINADO } from './metas.js';
import { ICONOS, obtenerIcono } from './iconos.js';

let normalizarTexto;
let limpiarErrorMeta = () => {};

const metaIconoBoton = document.querySelector('#meta-icono-boton');
const metaIconoPreview = document.querySelector('#meta-icono-preview');
const metaIconoNombre = document.querySelector('#meta-icono-nombre');
const metaIconoCategoria = document.querySelector('#meta-icono-categoria');
const metaIconosPanel = document.querySelector('#meta-iconos-panel');
const metaIconosBuscar = document.querySelector('#meta-iconos-buscar');
const metaIconosGrid = document.querySelector('#meta-iconos-grid');
const metaIconosVacio = document.querySelector('#meta-iconos-vacio');

let metaIconoSeleccionado = ICONO_META_PREDETERMINADO;
let metaIconosPanelAbierto = false;

function actualizarIconoSeleccionadoMeta() {
  const icono =
    obtenerIcono(metaIconoSeleccionado) ||
    obtenerIcono(ICONO_META_PREDETERMINADO) ||
    ICONOS[0];

  if (!icono) {
    return;
  }

  metaIconoSeleccionado = icono.id;

  if (metaIconoPreview) {
    metaIconoPreview.innerHTML = icono.svg;
  }
  if (metaIconoNombre) {
    metaIconoNombre.textContent = icono.nombre;
  }
  if (metaIconoCategoria) {
    metaIconoCategoria.textContent = icono.categoria;
  }
  if (metaIconoBoton) {
    metaIconoBoton.setAttribute('aria-label', `Ícono seleccionado: ${icono.nombre}. Cambiar ícono`);
  }
}

function renderizarIconosMeta(consulta = '') {
  if (!metaIconosGrid) {
    return;
  }

  const consultaNormalizada = normalizarTexto(consulta);
  const filtrados = ICONOS.filter(
    (icono) =>
      !consultaNormalizada ||
      normalizarTexto(`${icono.nombre} ${icono.categoria}`).includes(consultaNormalizada)
  );

  metaIconosGrid.innerHTML = '';
  const fragmento = document.createDocumentFragment();

  for (const icono of filtrados) {
    const boton = document.createElement('button');
    const seleccionado = icono.id === metaIconoSeleccionado;
    boton.type = 'button';
    boton.className = 'meta-icono-opcion';
    boton.classList.toggle('seleccionado', seleccionado);
    boton.dataset.iconoId = icono.id;
    boton.title = `${icono.nombre} · ${icono.categoria}`;
    boton.setAttribute('aria-label', `Elegir ícono ${icono.nombre}`);
    boton.setAttribute('aria-pressed', String(seleccionado));
    boton.innerHTML = icono.svg;
    fragmento.append(boton);
  }

  metaIconosGrid.append(fragmento);
  metaIconosGrid.hidden = filtrados.length === 0;
  if (metaIconosVacio) {
    metaIconosVacio.hidden = filtrados.length > 0;
  }
  metaIconosGrid.scrollTop = 4;
}

function posicionarIconoSeleccionadoMeta() {
  if (!metaIconosGrid) {
    return;
  }

  const seleccionado = metaIconosGrid.querySelector('.meta-icono-opcion.seleccionado');
  if (!seleccionado) {
    return;
  }

  const centro = Math.max(0, (metaIconosGrid.clientHeight - seleccionado.offsetHeight) / 2);
  metaIconosGrid.scrollTop = Math.max(0, seleccionado.offsetTop - centro);
}

function abrirPanelIconosMeta() {
  if (!metaIconosPanel || !metaIconoBoton) {
    return;
  }

  metaIconosPanelAbierto = true;
  metaIconosPanel.hidden = false;
  metaIconoBoton.setAttribute('aria-expanded', 'true');

  if (metaIconosBuscar) {
    metaIconosBuscar.value = '';
  }

  renderizarIconosMeta('');
  posicionarIconoSeleccionadoMeta();
}

function cerrarPanelIconosMeta({ enfocarBoton = true } = {}) {
  if (!metaIconosPanel || !metaIconoBoton) {
    return;
  }

  metaIconosPanelAbierto = false;
  metaIconosPanel.hidden = true;
  metaIconoBoton.setAttribute('aria-expanded', 'false');

  if (enfocarBoton) {
    metaIconoBoton.focus({ preventScroll: true });
  }
}

function alternarPanelIconosMeta() {
  if (metaIconosPanelAbierto) {
    cerrarPanelIconosMeta();
  } else {
    abrirPanelIconosMeta();
  }
}

function seleccionarIconoMeta(iconoId) {
  const icono = obtenerIcono(iconoId);
  if (!icono) {
    return;
  }

  metaIconoSeleccionado = icono.id;
  actualizarIconoSeleccionadoMeta();
  renderizarIconosMeta(metaIconosBuscar ? metaIconosBuscar.value : '');
  cerrarPanelIconosMeta();
}


function registrarEventosSelectorIconoMeta() {
  if (metaIconoBoton) {
    metaIconoBoton.addEventListener('click', alternarPanelIconosMeta);
  }

  if (metaIconosPanel) {
    metaIconosPanel.addEventListener('click', (evento) => {
      const boton =
        evento.target && typeof evento.target.closest === 'function'
          ? evento.target.closest('.meta-icono-opcion')
          : null;
      if (boton && metaIconosPanel.contains(boton) && boton.dataset.iconoId) {
        seleccionarIconoMeta(boton.dataset.iconoId);
      }
    });
  }

  if (metaIconosBuscar) {
    metaIconosBuscar.addEventListener('input', () => {
      renderizarIconosMeta(metaIconosBuscar.value);
      limpiarErrorMeta();
    });
    metaIconosBuscar.addEventListener('keydown', (evento) => {
      if (evento.key === 'Enter') {
        evento.preventDefault();
      }
    });
  }

}

export function inicializarSelectorIconoMetaVista({
  normalizarTexto: normalizarTextoDependencia,
  limpiarErrorMeta: limpiarErrorMetaDependencia,
} = {}) {
  normalizarTexto = normalizarTextoDependencia;
  limpiarErrorMeta =
    typeof limpiarErrorMetaDependencia === 'function' ? limpiarErrorMetaDependencia : () => {};
  registrarEventosSelectorIconoMeta();
}

export function abrirSelectorIconoMeta(iconoId = '') {
  metaIconoSeleccionado = obtenerIcono(iconoId) ? iconoId : ICONO_META_PREDETERMINADO;
  actualizarIconoSeleccionadoMeta();
  cerrarPanelIconosMeta({ enfocarBoton: false });
  if (metaIconosBuscar) {
    metaIconosBuscar.value = '';
  }
  renderizarIconosMeta('');
}

export function reiniciarSelectorIconoMeta() {
  metaIconoSeleccionado = ICONO_META_PREDETERMINADO;
  cerrarPanelIconosMeta({ enfocarBoton: false });
  if (metaIconosBuscar) {
    metaIconosBuscar.value = '';
  }
}

export function obtenerIconoMetaSeleccionado() {
  return metaIconoSeleccionado;
}

export function selectorIconoMetaAbierto() {
  return metaIconosPanelAbierto;
}

export { cerrarPanelIconosMeta };

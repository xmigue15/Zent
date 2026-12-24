/**
 * Selector de íconos del editor de categorías en Ajustes.
 * Estado propio de búsqueda/filtro/ícono seleccionado y render de la grilla.
 */

import { CATEGORIAS_ICONOS, ICONOS, obtenerIcono } from './iconos.js';

const ajustesIconoPreview = document.querySelector('#ajustes-icono-preview');
const ajustesIconoNombre = document.querySelector('#ajustes-icono-nombre');
const ajustesBuscarIcono = document.querySelector('#ajustes-buscar-icono');
const ajustesIconoCategoria = document.querySelector('#ajustes-icono-categoria');
const ajustesIconosGrid = document.querySelector('#ajustes-iconos-grid');
const ajustesIconosVacio = document.querySelector('#ajustes-iconos-vacio');
const ajustesIconosConteo = document.querySelector('#ajustes-iconos-conteo');

let iconoSeleccionado = 'utensils';
let categoriaActiva = 'Todos';
let consulta = '';
let inicializada = false;

function normalizarTextoAjustes(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function poblarCategoriasIconosAjustes() {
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

export function actualizarIconoSeleccionadoAjustes() {
  const icono = obtenerIcono(iconoSeleccionado) || obtenerIcono('utensils');
  ajustesIconoPreview.innerHTML = icono ? icono.svg : '';
  ajustesIconoNombre.textContent = icono
    ? `${icono.nombre} · ${icono.categoria}`
    : 'Elige un ícono';
}

export function renderizarIconosAjustes() {
  const consultaNormalizada = normalizarTextoAjustes(consulta);
  const filtrados = ICONOS.filter((icono) => {
    if (categoriaActiva !== 'Todos' && icono.categoria !== categoriaActiva) {
      return false;
    }
    if (!consultaNormalizada) {
      return true;
    }
    return normalizarTextoAjustes(`${icono.nombre} ${icono.categoria}`).includes(consultaNormalizada);
  });

  ajustesIconosGrid.innerHTML = '';
  const fragmento = document.createDocumentFragment();

  for (const icono of filtrados) {
    const boton = document.createElement('button');
    const seleccionado = icono.id === iconoSeleccionado;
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

export function establecerIconoAjustes(id) {
  iconoSeleccionado = id || 'utensils';
}

export function obtenerIconoSeleccionadoAjustes() {
  return iconoSeleccionado;
}

export function reiniciarFiltrosIconosAjustes() {
  categoriaActiva = 'Todos';
  consulta = '';
  ajustesBuscarIcono.value = '';
  ajustesIconoCategoria.value = 'Todos';
}

export function inicializarIconosAjustes() {
  if (inicializada) {
    return;
  }

  inicializada = true;

  ajustesBuscarIcono.addEventListener('input', () => {
    consulta = ajustesBuscarIcono.value;
    renderizarIconosAjustes();
  });

  ajustesIconoCategoria.addEventListener('change', () => {
    categoriaActiva = ajustesIconoCategoria.value;
    renderizarIconosAjustes();
  });

  ajustesIconosGrid.addEventListener('click', (evento) => {
    const boton = evento.target.closest('.ajustes-icono-opcion');
    if (!boton) {
      return;
    }
    iconoSeleccionado = boton.dataset.iconoId;
    actualizarIconoSeleccionadoAjustes();
    for (const opcion of ajustesIconosGrid.querySelectorAll('.ajustes-icono-opcion')) {
      const seleccionado = opcion.dataset.iconoId === iconoSeleccionado;
      opcion.classList.toggle('seleccionado', seleccionado);
      opcion.setAttribute('aria-pressed', String(seleccionado));
    }
  });
}

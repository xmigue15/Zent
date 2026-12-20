/**
 * Pantalla de Plantillas de movimientos: chips en el modal de movimiento y
 * gestion (listar, editar, eliminar) en Ajustes. Datos: plantillas.js.
 */

import {
  obtenerPlantillas,
  obtenerPlantilla,
  eliminarPlantilla,
} from './plantillas.js';
import { obtenerIcono } from './iconos.js';
import {
  SVG_ICONO_VACIO,
  SVG_AJUSTES_LAPIZ,
  SVG_AJUSTES_ELIMINAR,
} from './iconos-ui.js';

let formatearMonto;
let nombreVisibleBanco;
let abrirConfirmacionAjustes;
let abrirEditorPlantilla;
let puedeUsarPlantillasEnMovimiento;
let aplicarPlantillaAlFormulario;
let limpiarErrorFormulario;
let inicializada = false;
let plantillaAplicadaId = '';

const plantillasMovimiento = document.querySelector('#plantillas-movimiento');
const plantillasMovimientoLista = document.querySelector('#plantillas-movimiento-lista');
const ajustesPlantillasLista = document.querySelector('#ajustes-plantillas-lista');
const ajustesPlantillasVacio = document.querySelector('#ajustes-plantillas-vacio');
const ajustesPlantillasEstado = document.querySelector('#ajustes-plantillas-estado');
const botonNuevaPlantillaAjustes = document.querySelector('#ajustes-nueva-plantilla');

export function renderizarPlantillasMovimiento() {
  if (!plantillasMovimiento || !plantillasMovimientoLista) {
    return;
  }

  const plantillas = puedeUsarPlantillasEnMovimiento() ? obtenerPlantillas() : [];

  plantillasMovimientoLista.innerHTML = '';
  plantillasMovimiento.hidden = plantillas.length === 0;

  for (const plantilla of plantillas) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'plantilla-chip';
    boton.dataset.plantillaId = plantilla.id;
    if (plantilla.id === plantillaAplicadaId) {
      boton.classList.add('activa');
    }
    boton.setAttribute('aria-label', `Aplicar plantilla ${plantilla.nombre}`);

    const icono = obtenerIcono(plantilla.icono);
    const iconoContenedor = document.createElement('span');
    iconoContenedor.className = 'plantilla-chip-icono';
    iconoContenedor.setAttribute('aria-hidden', 'true');
    iconoContenedor.innerHTML = icono ? icono.svg : SVG_ICONO_VACIO;

    const texto = document.createElement('span');
    texto.className = 'plantilla-chip-texto';

    const nombre = document.createElement('span');
    nombre.className = 'plantilla-chip-nombre';
    nombre.textContent = plantilla.nombre;

    const meta = document.createElement('span');
    meta.className = 'plantilla-chip-meta';
    meta.textContent = `${plantilla.tipo === 'ingreso' ? 'Ingreso' : 'Gasto'} · ${formatearMonto(plantilla.monto)}`;

    texto.append(nombre, meta);
    boton.append(iconoContenedor, texto);
    plantillasMovimientoLista.append(boton);
  }
}

function aplicarPlantillaMovimiento(id) {
  if (!puedeUsarPlantillasEnMovimiento()) {
    return;
  }

  const plantilla = obtenerPlantilla(id);
  if (!plantilla) {
    return;
  }

  aplicarPlantillaAlFormulario(plantilla);
  plantillaAplicadaId = plantilla.id;
  renderizarPlantillasMovimiento();
  limpiarErrorFormulario();
}

export function mostrarEstadoPlantillasAjustes(texto = '', esError = false) {
  if (!ajustesPlantillasEstado) {
    return;
  }
  ajustesPlantillasEstado.textContent = texto;
  ajustesPlantillasEstado.classList.toggle('ajustes-estado-error', Boolean(esError && texto));
}

export function renderizarPlantillasAjustes() {
  if (!ajustesPlantillasLista || !ajustesPlantillasVacio) {
    return;
  }

  const plantillas = obtenerPlantillas();
  ajustesPlantillasLista.innerHTML = '';
  const hayPlantillas = plantillas.length > 0;
  ajustesPlantillasLista.hidden = !hayPlantillas;
  ajustesPlantillasVacio.hidden = hayPlantillas;

  for (const plantilla of plantillas) {
    const icono = obtenerIcono(plantilla.icono);
    const item = document.createElement('div');
    item.className = 'ajustes-categoria ajustes-plantilla';
    item.dataset.plantillaId = plantilla.id;
    item.setAttribute('role', 'listitem');

    const iconoContenedor = document.createElement('span');
    iconoContenedor.className = 'ajustes-categoria-icono';
    iconoContenedor.setAttribute('aria-hidden', 'true');
    iconoContenedor.innerHTML = icono ? icono.svg : SVG_ICONO_VACIO;

    const info = document.createElement('div');
    info.className = 'ajustes-categoria-info';

    const nombre = document.createElement('span');
    nombre.className = 'ajustes-categoria-nombre';
    nombre.textContent = plantilla.nombre;

    const meta = document.createElement('span');
    meta.className = 'ajustes-item-meta';
    const partesMeta = [
      plantilla.tipo === 'ingreso' ? 'Ingreso' : 'Gasto',
      formatearMonto(plantilla.monto),
      nombreVisibleBanco(plantilla.banco),
    ];
    if (plantilla.categoria) {
      partesMeta.push(plantilla.categoria);
    }
    meta.textContent = partesMeta.join(' · ');

    info.append(nombre, meta);

    const acciones = document.createElement('div');
    acciones.className = 'ajustes-categoria-acciones';

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.className = 'ajustes-btn-icono';
    botonEditar.dataset.accionPlantilla = 'editar';
    botonEditar.dataset.plantillaId = plantilla.id;
    botonEditar.setAttribute('aria-label', `Editar plantilla ${plantilla.nombre}`);
    botonEditar.title = 'Editar';
    botonEditar.innerHTML = SVG_AJUSTES_LAPIZ;

    const botonEliminar = document.createElement('button');
    botonEliminar.type = 'button';
    botonEliminar.className = 'ajustes-btn-icono ajustes-btn-eliminar';
    botonEliminar.dataset.accionPlantilla = 'eliminar';
    botonEliminar.dataset.plantillaId = plantilla.id;
    botonEliminar.setAttribute('aria-label', `Eliminar plantilla ${plantilla.nombre}`);
    botonEliminar.title = 'Eliminar';
    botonEliminar.innerHTML = SVG_AJUSTES_ELIMINAR;

    acciones.append(botonEditar, botonEliminar);
    item.append(iconoContenedor, info, acciones);
    ajustesPlantillasLista.append(item);
  }
}

export function reiniciarPlantillaAplicada() {
  plantillaAplicadaId = '';
}

function registrarEventosPlantillas() {
  if (botonNuevaPlantillaAjustes) {
    botonNuevaPlantillaAjustes.addEventListener('click', () => {
      abrirEditorPlantilla();
    });
  }

  if (plantillasMovimientoLista) {
    plantillasMovimientoLista.addEventListener('click', (evento) => {
      const boton = evento.target.closest('.plantilla-chip');
      if (!boton) {
        return;
      }
      aplicarPlantillaMovimiento(boton.dataset.plantillaId);
    });
  }

  ajustesPlantillasLista.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-accion-plantilla]');
    if (!boton) {
      return;
    }

    const id = boton.dataset.plantillaId;
    if (boton.dataset.accionPlantilla === 'editar') {
      abrirEditorPlantilla(id);
      return;
    }

    if (boton.dataset.accionPlantilla === 'eliminar') {
      const plantilla = obtenerPlantilla(id);
      if (!plantilla) {
        renderizarPlantillasAjustes();
        return;
      }

      abrirConfirmacionAjustes({
        titulo: '¿Eliminar plantilla?',
        mensaje: `“${plantilla.nombre}” se eliminará de tus plantillas.`,
        textoConfirmar: 'Eliminar',
        claseConfirmar: 'boton-peligro',
        alConfirmar: () => {
          const eliminada = eliminarPlantilla(id);
          renderizarPlantillasAjustes();
          renderizarPlantillasMovimiento();
          mostrarEstadoPlantillasAjustes(eliminada ? 'Plantilla eliminada.' : '');
        },
      });
    }
  });
}

export function inicializarVistaPlantillas(dependencias) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  formatearMonto = dependencias.formatearMonto;
  nombreVisibleBanco = dependencias.nombreVisibleBanco;
  abrirConfirmacionAjustes = dependencias.abrirConfirmacionAjustes;
  abrirEditorPlantilla = dependencias.abrirEditorPlantilla;
  puedeUsarPlantillasEnMovimiento = dependencias.puedeUsarPlantillasEnMovimiento;
  aplicarPlantillaAlFormulario = dependencias.aplicarPlantillaAlFormulario;
  limpiarErrorFormulario = dependencias.limpiarErrorFormulario;

  registrarEventosPlantillas();
}

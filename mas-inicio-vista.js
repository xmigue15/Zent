// Bottom sheet «Más acciones» de Inicio y atajos rápidos a las funciones principales.

import { cerrarDialogoAnimado } from './dialogos-ui.js';
import { abrirDialogoTransferirBanco } from './bancos-transferir-vista.js';
import {
  abrirNuevoMovimiento,
  abrirEditorPlantilla,
  abrirEditorRecurrente,
} from './movimiento-vista.js';
import { abrirAjustesEnPresupuestos } from './ajustes-vista.js';
import { exportarRespaldoAjustes } from './respaldo-ajustes.js';

const botonAbrirMas = document.querySelector('#abrir-mas-inicio');
const panelMas = document.querySelector('#dialogo-mas-inicio');
const botonCerrarMas = document.querySelector('#cerrar-mas-inicio');
const accionesMas = panelMas ? panelMas.querySelector('.mas-inicio-acciones') : null;
const tituloMas = document.querySelector('#mas-inicio-titulo');

let inicializada = false;

function esClickFueraDelPanel(dialogo, evento) {
  if (evento.target !== dialogo) {
    return false;
  }

  const rect = dialogo.getBoundingClientRect();
  return (
    evento.clientX < rect.left ||
    evento.clientX > rect.right ||
    evento.clientY < rect.top ||
    evento.clientY > rect.bottom
  );
}

function cerrarPanelMas(devolverFoco = true) {
  if (!panelMas) {
    return false;
  }

  return cerrarDialogoAnimado(panelMas, {
    alCerrar: () => {
      if (devolverFoco && botonAbrirMas) {
        botonAbrirMas.focus({ preventScroll: true });
      }
    },
  });
}

function abrirPanelMas() {
  if (!panelMas || panelMas.open || panelMas.classList.contains('cerrando')) {
    return;
  }

  panelMas.classList.remove('cerrando');
  panelMas.showModal();
  if (tituloMas) {
    tituloMas.focus({ preventScroll: true });
  } else {
    botonCerrarMas?.focus({ preventScroll: true });
  }
}

function ejecutarAccionMas(accion) {
  switch (accion) {
    case 'transferir':
      abrirDialogoTransferirBanco();
      break;
    case 'ingreso':
      abrirNuevoMovimiento('ingreso');
      break;
    case 'presupuesto':
      abrirAjustesEnPresupuestos();
      break;
    case 'plantilla':
      abrirEditorPlantilla('');
      break;
    case 'recurrente':
      abrirEditorRecurrente('');
      break;
    case 'exportar':
      exportarRespaldoAjustes();
      break;
    default:
      break;
  }
}

export function inicializarMasInicioVista() {
  if (inicializada || !botonAbrirMas || !panelMas || !accionesMas) {
    return;
  }

  inicializada = true;

  botonAbrirMas.addEventListener('click', abrirPanelMas);

  botonCerrarMas?.addEventListener('click', () => {
    cerrarPanelMas();
  });

  panelMas.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrarPanelMas();
  });

  panelMas.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') {
      return;
    }
    evento.preventDefault();
    evento.stopPropagation();
    cerrarPanelMas();
  });

  panelMas.addEventListener('click', (evento) => {
    if (esClickFueraDelPanel(panelMas, evento)) {
      cerrarPanelMas();
    }
  });

  panelMas.addEventListener('close', () => {
    panelMas.classList.remove('cerrando');
  });

  accionesMas.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-accion]');
    if (!boton || !panelMas.open) {
      return;
    }

    panelMas.classList.remove('cerrando');
    panelMas.close();
    ejecutarAccionMas(boton.dataset.accion);
  });
}

// Controles de Apariencia dentro de Ajustes: Automático, Claro y Oscuro.
import { TEMAS, obtenerTemaEfectivo, obtenerTemaPreferido, establecerTemaPreferido } from './tema.js';

const opciones = document.querySelector('#ajustes-apariencia-opciones');
const botones = Array.from(document.querySelectorAll('.ajustes-apariencia-boton'));
const resumen = document.querySelector('#ajustes-apariencia-resumen');

let inicializado = false;

const TEXTOS_RESUMEN = {
  [TEMAS.CLARO]: 'Ahora: claro. Siempre claro.',
  [TEMAS.OSCURO]: 'Ahora: oscuro. Siempre oscuro.',
};

function actualizarResumen(preferido, efectivo) {
  if (!resumen) {
    return;
  }
  if (preferido === TEMAS.SISTEMA) {
    resumen.textContent = `Ahora: ${efectivo}. Sigue la apariencia del iPhone.`;
    return;
  }
  resumen.textContent = TEXTOS_RESUMEN[preferido] || '';
}

export function actualizarControlesTema() {
  const preferido = obtenerTemaPreferido();
  const efectivo = obtenerTemaEfectivo(preferido);

  for (const boton of botones) {
    const activo = boton.dataset.tema === preferido;
    boton.classList.toggle('activo', activo);
    boton.setAttribute('aria-pressed', activo ? 'true' : 'false');
  }

  actualizarResumen(preferido, efectivo);
}

function manejarClickApariencia(evento) {
  const boton =
    evento.target && typeof evento.target.closest === 'function'
      ? evento.target.closest('.ajustes-apariencia-boton')
      : null;
  if (!boton || !opciones || !opciones.contains(boton) || !boton.dataset.tema) {
    return;
  }
  establecerTemaPreferido(boton.dataset.tema);
  actualizarControlesTema();
}

export function inicializarAparienciaAjustes() {
  if (!inicializado) {
    inicializado = true;
    if (opciones) {
      opciones.addEventListener('click', manejarClickApariencia);
    }
    document.addEventListener('tema-cambiado', actualizarControlesTema);
  }
  actualizarControlesTema();
}

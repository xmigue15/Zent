// Navegacion principal, barra inferior y scroll independiente por pestana.
import { limpiarBilleteraSuspendida } from './billetera-vista.js';
import { renderizarBancos } from './bancos-vista.js';
import { renderizarEstadisticas } from './estadisticas-vista.js';

const vistaInicio = document.querySelector('#vista-inicio');
const vistaCards = document.querySelector('#vista-cards');
const vistaStats = document.querySelector('#vista-stats');
const vistaHistorial = document.querySelector('#vista-historial');

const barraInferior = document.querySelector('.barra-inferior');
const botonesNavegacion = document.querySelectorAll('.opcion-navegacion');
const vistaPerfil = document.querySelector('#vista-perfil');

export function actualizarNavegacion(nombre) {
  barraInferior.dataset.vistaActiva = nombre;

  for (const boton of botonesNavegacion) {
    const activo = boton.dataset.vista === nombre;
    boton.classList.toggle('activo', activo);

    if (activo) {
      boton.setAttribute('aria-current', 'page');
    } else {
      boton.removeAttribute('aria-current');
    }
  }
}

const scrollPorVista = { inicio: 0, cards: 0, stats: 0 };

function obtenerVistaPrincipalVisible() {
  if (!vistaInicio.hidden) {
    return 'inicio';
  }

  if (!vistaCards.hidden) {
    return 'cards';
  }

  if (!vistaStats.hidden) {
    return 'stats';
  }

  return '';
}

export function guardarScrollVistaPrincipalVisible() {
  const vistaVisible = obtenerVistaPrincipalVisible();

  if (vistaVisible) {
    scrollPorVista[vistaVisible] = window.scrollY;
  }
}

function restaurarScrollVistaPrincipal(nombre) {
  window.scrollTo(0, scrollPorVista[nombre] || 0);
}

export function mostrarVista(nombre) {
  guardarScrollVistaPrincipalVisible();


  limpiarBilleteraSuspendida();


  vistaInicio.hidden = nombre !== 'inicio';
  vistaCards.hidden = nombre !== 'cards';
  vistaStats.hidden = nombre !== 'stats';
  vistaHistorial.hidden = true;
  vistaPerfil.hidden = true;
  barraInferior.hidden = false;
  actualizarNavegacion(nombre);

  if (nombre === 'cards') {
    renderizarBancos();
  }

  if (nombre === 'stats') {
    renderizarEstadisticas();
  }

  restaurarScrollVistaPrincipal(nombre);
}

let navegacionInicializada = false;

export function inicializarVistaNavegacion() {
  if (navegacionInicializada) {
    return;
  }

  navegacionInicializada = true;

  for (const boton of botonesNavegacion) {
    boton.addEventListener('click', () => {
      mostrarVista(boton.dataset.vista);
    });
  }
}

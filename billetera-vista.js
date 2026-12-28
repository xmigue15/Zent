// Vista de billetera de un banco: resumen, cashflow, tendencia y flujos de apertura/cierre.
// El contenido y las animaciones viven en módulos especializados; aquí se coordina la vista.

import {
  esBancoValido,
  obtenerSaldoBanco,
  obtenerNumeroTarjetaBanco,
} from './bancos.js';
import {
  nombreVisibleBanco,
  pintarLogoEnContenedor,
  logoTarjetaBanco,
  NUMEROS_TARJETA_BANCO,
} from './bancos-ui.js';
import {
  mostrarHistorial,
  restablecerEstadoHistorial,
  historialAbiertoDesdeBilletera,
  cerrarPanelFiltrosHistorialSiAbierto,
} from './historial-vista.js';
import {
  inicializarContenidoBilleteraVista,
  actualizarResumenBilletera,
  actualizarCashflowBilletera,
  actualizarTendenciaBalanceBilletera,
} from './billetera-contenido-vista.js';
import {
  animarEntradaBilletera,
  cancelarVueloBilletera,
  eliminarCartaCarteraBilletera,
  obtenerVueloBilletera,
  obtenerCartaCarteraBilletera,
} from './billetera-animacion-entrada-vista.js';
import {
  inicializarAnimacionSalidaBilleteraVista,
  cancelarSalidaBilletera,
  cerrarVistaBilleteraConSalida,
  haySalidaBilleteraEnCurso,
} from './billetera-animacion-salida-vista.js';

const vistaBilletera = document.querySelector('#vista-billetera');
const botonCerrarBilletera = document.querySelector('#cerrar-vista-billetera');
const billeteraNombreBanco = document.querySelector('#billetera-nombre-banco');
const billeteraTarjetaBanco = document.querySelector('#billetera-tarjeta-banco');
const billeteraTarjetaLogo = document.querySelector('#billetera-tarjeta-logo');
const billeteraTarjetaNumero = document.querySelector('#billetera-tarjeta-numero');
const billeteraMontoEntero = document.querySelector('#billetera-monto-entero');
const billeteraMontoDecimal = document.querySelector('#billetera-monto-decimal');
const botonEstadisticasBilletera = document.querySelector('#billetera-ver-estadisticas');
const botonMovimientosBilletera = document.querySelector('#billetera-ver-movimientos');
const vistaInicio = document.querySelector('#vista-inicio');
const vistaCards = document.querySelector('#vista-cards');
const vistaStats = document.querySelector('#vista-stats');
const vistaHistorial = document.querySelector('#vista-historial');
const barraInferior = document.querySelector('.barra-inferior');
const listaBancosVista = document.querySelector('#lista-bancos-vista');

let vistaBilleteraAbierta = false;
let bancoBilleteraAbierta = '';
let scrollBilletera = 0;
let cierreBilleteraPendiente = false;
let origenEstadisticas = 'inicio';
let scrollInternoBilleteraEstadisticas = 0;

let inicializadaBilletera = false;
let formatearMonto;
let renderizarMetasBilletera;
let renderizarEstadisticas;
let mostrarVista;
let actualizarNavegacion;

function abrirVistaBilletera(banco) {
  if (!esBancoValido(banco) || vistaBilleteraAbierta) {
    return;
  }

  const nombreVisible = nombreVisibleBanco(banco);
  billeteraNombreBanco.textContent = nombreVisible;
  billeteraNombreBanco.title = nombreVisible;
  pintarLogoEnContenedor(billeteraTarjetaLogo, logoTarjetaBanco(banco, nombreVisible));
  const numeroTarjeta =
    NUMEROS_TARJETA_BANCO[banco] || obtenerNumeroTarjetaBanco(banco) || '0000';
  billeteraTarjetaNumero.textContent = `•••• ${numeroTarjeta}`;

  const textoSaldo = formatearMonto(obtenerSaldoBanco(banco));
  const indiceComaSaldo = textoSaldo.lastIndexOf(',');
  billeteraMontoEntero.textContent =
    indiceComaSaldo === -1 ? textoSaldo : textoSaldo.slice(0, indiceComaSaldo);
  billeteraMontoDecimal.textContent =
    indiceComaSaldo === -1 ? '' : textoSaldo.slice(indiceComaSaldo);

  const tarjetaOrigen = [...listaBancosVista.querySelectorAll('.banco-card')].find(
    (elemento) => elemento.dataset.banco === banco
  );
  const coloresBilletera = {
    '--billetera-color-oscuro': '#002b5c',
    '--billetera-color': '#004a99',
    '--billetera-color-claro': '#0b6fc2',
  };

  if (tarjetaOrigen) {
    const estilosOrigen = getComputedStyle(tarjetaOrigen);
    for (const [variableBilletera, variableBanco] of [
      ['--billetera-color-oscuro', '--banco-color-oscuro'],
      ['--billetera-color', '--banco-color'],
      ['--billetera-color-claro', '--banco-color-claro'],
    ]) {
      const color = estilosOrigen.getPropertyValue(variableBanco).trim();
      if (color) {
        coloresBilletera[variableBilletera] = color;
      }
    }
  }

  for (const [variable, color] of Object.entries(coloresBilletera)) {
    billeteraTarjetaBanco.style.setProperty(variable, color);
  }

  actualizarResumenBilletera(banco);
  actualizarCashflowBilletera(banco);
  actualizarTendenciaBalanceBilletera(banco);
  renderizarMetasBilletera(banco);
  scrollBilletera = window.scrollY;
  bancoBilleteraAbierta = banco;
  vistaBilleteraAbierta = true;
  cierreBilleteraPendiente = false;
  vistaBilletera.dataset.banco = banco;
  vistaBilletera.hidden = false;
  vistaBilletera.scrollTop = 0;
  barraInferior.hidden = true;
  document.body.classList.add('billetera-abierta');
  animarEntradaBilletera(banco, tarjetaOrigen);

  try {
    const estadoActual = history.state && typeof history.state === 'object' ? history.state : {};
    history.pushState({ ...estadoActual, billetera: true }, '');
  } catch (error) {
    // Sin History API la vista se cierra directamente con el botón.
  }

  botonCerrarBilletera.focus({ preventScroll: true });
}

function cerrarVistaBilletera() {
  if (!vistaBilleteraAbierta) {
    return;
  }

  cancelarVueloBilletera(false);
  cancelarSalidaBilletera();
  vistaBilletera.classList.remove('billetera-entrando');
  eliminarCartaCarteraBilletera();
  const banco = bancoBilleteraAbierta;
  const scroll = scrollBilletera;
  vistaBilleteraAbierta = false;
  bancoBilleteraAbierta = '';
  scrollBilletera = 0;
  cierreBilleteraPendiente = false;
  vistaBilletera.hidden = true;
  vistaBilletera.scrollTop = 0;
  document.body.classList.remove('billetera-abierta');

  if (!vistaCards.hidden) {
    barraInferior.hidden = false;
    window.scrollTo(0, scroll);
    const tarjeta = [...listaBancosVista.querySelectorAll('.banco-card')].find(
      (elemento) => elemento.dataset.banco === banco
    );
    if (tarjeta) {
      tarjeta.focus({ preventScroll: true });
    }
    return;
  }

  if (!vistaInicio.hidden || !vistaStats.hidden) {
    barraInferior.hidden = false;
  }
}

function solicitarCierreVistaBilletera() {
  if (!vistaBilleteraAbierta || cierreBilleteraPendiente || haySalidaBilleteraEnCurso()) {
    return;
  }

  if (history.state && history.state.billetera) {
    cierreBilleteraPendiente = true;
    history.back();
    return;
  }

  cerrarVistaBilleteraConSalida();
}

function abrirHistorialDesdeBilletera(banco) {
  if (!vistaBilleteraAbierta) {
    return;
  }

  cancelarVueloBilletera(true);
  vistaBilletera.hidden = true;
  vistaBilletera.scrollTop = 0;
  document.body.classList.remove('billetera-abierta');
  mostrarHistorial(banco, { origen: 'billetera' });
}

function volverAVistaBilletera() {
  restablecerEstadoHistorial();
  vistaCards.hidden = false;
  vistaBilletera.hidden = false;
  vistaBilletera.scrollTop = 0;
  barraInferior.hidden = true;
  document.body.classList.add('billetera-abierta');
  botonCerrarBilletera.focus({ preventScroll: true });
}

function volverAEstadisticasBilletera() {
  origenEstadisticas = 'inicio';
  vistaStats.hidden = true;
  vistaInicio.hidden = true;
  vistaCards.hidden = false;
  vistaHistorial.hidden = true;
  vistaBilletera.hidden = false;
  vistaBilletera.scrollTop = scrollInternoBilleteraEstadisticas;
  scrollInternoBilleteraEstadisticas = 0;
  barraInferior.hidden = true;
  document.body.classList.add('billetera-abierta');
  actualizarNavegacion('cards');
  botonCerrarBilletera.focus({ preventScroll: true });
}

function volverDeEstadisticas() {
  if (origenEstadisticas === 'billetera' && vistaBilleteraAbierta) {
    volverAEstadisticasBilletera();
    return;
  }

  origenEstadisticas = 'inicio';
  mostrarVista('inicio');
}

export function limpiarBilleteraSuspendida() {
  if (origenEstadisticas !== 'billetera') {
    return;
  }

  origenEstadisticas = 'inicio';
  scrollInternoBilleteraEstadisticas = 0;
  cancelarVueloBilletera(false);
  cancelarSalidaBilletera();
  eliminarCartaCarteraBilletera();
  vistaBilleteraAbierta = false;
  bancoBilleteraAbierta = '';
  scrollBilletera = 0;
  cierreBilleteraPendiente = false;
  vistaBilletera.hidden = true;
  vistaBilletera.scrollTop = 0;
  document.body.classList.remove('billetera-abierta');

  if (history.state && typeof history.state === 'object' && history.state.billetera) {
    try {
      const estado = { ...history.state };
      delete estado.billetera;
      history.replaceState(Object.keys(estado).length > 0 ? estado : null, '');
    } catch (error) {
      console.error('Zent: no se pudo actualizar el estado del historial.', error);
    }
  }
}

export function estaBilleteraAbierta() {
  return vistaBilleteraAbierta;
}

export function obtenerBancoBilleteraAbierta() {
  return bancoBilleteraAbierta;
}

function registrarEventosBilletera() {
botonEstadisticasBilletera.addEventListener('click', () => {
  if (!vistaBilleteraAbierta || vistaBilletera.hidden || haySalidaBilleteraEnCurso()) {
    return;
  }

  cancelarVueloBilletera(true);
  origenEstadisticas = 'billetera';
  scrollInternoBilleteraEstadisticas = vistaBilletera.scrollTop;
  vistaBilletera.hidden = true;
  document.body.classList.remove('billetera-abierta');

  vistaInicio.hidden = true;
  vistaCards.hidden = true;
  vistaStats.hidden = false;
  vistaHistorial.hidden = true;
  barraInferior.hidden = false;
  actualizarNavegacion('stats');
  renderizarEstadisticas();
  window.scrollTo(0, 0);
});

botonCerrarBilletera.addEventListener('click', solicitarCierreVistaBilletera);

botonMovimientosBilletera.addEventListener('click', () => {
  if (!vistaBilleteraAbierta || vistaBilletera.hidden || haySalidaBilleteraEnCurso()) {
    return;
  }

  const banco = botonMovimientosBilletera.dataset.banco || bancoBilleteraAbierta;

  if (!banco || !esBancoValido(banco)) {
    return;
  }

  abrirHistorialDesdeBilletera(banco);
});

window.addEventListener('popstate', () => {
  cierreBilleteraPendiente = false;

  if (historialAbiertoDesdeBilletera()) {
    const scrollRestaurado = scrollBilletera;
    restablecerEstadoHistorial();
    vistaBilleteraAbierta = false;
    bancoBilleteraAbierta = '';
    scrollBilletera = 0;
    vistaBilletera.hidden = true;
    vistaBilletera.scrollTop = 0;
    document.body.classList.remove('billetera-abierta');
    mostrarVista('cards');
    window.scrollTo(0, scrollRestaurado);
    return;
  }

  if (vistaBilleteraAbierta && !vistaBilletera.hidden && !haySalidaBilleteraEnCurso()) {
    cerrarVistaBilleteraConSalida();
  }
});

document.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape') {
    return;
  }

  if (cerrarPanelFiltrosHistorialSiAbierto()) {
    evento.preventDefault();
    return;
  }

  if (vistaBilleteraAbierta && !vistaBilletera.hidden) {
    evento.preventDefault();
    solicitarCierreVistaBilletera();
    return;
  }

  if (historialAbiertoDesdeBilletera()) {
    evento.preventDefault();
    volverAVistaBilletera();
  }
});
}

export function inicializarVistaBilletera(dependencias = {}) {
  formatearMonto = dependencias.formatearMonto;
  renderizarMetasBilletera = dependencias.renderizarMetasBilletera;
  renderizarEstadisticas = dependencias.renderizarEstadisticas;
  mostrarVista = dependencias.mostrarVista;
  actualizarNavegacion = dependencias.actualizarNavegacion;

  if (inicializadaBilletera) {
    return;
  }
  inicializadaBilletera = true;

  vistaBilletera.addEventListener('animationend', (evento) => {
    if (evento.target === vistaBilletera) {
      vistaBilletera.classList.remove('billetera-entrando');
    }
  });

  inicializarContenidoBilleteraVista({ formatearMonto });
  inicializarAnimacionSalidaBilleteraVista({
    estaBilleteraAbierta: () => vistaBilleteraAbierta,
    obtenerBancoBilleteraAbierta: () => bancoBilleteraAbierta,
    obtenerScrollBilletera: () => scrollBilletera,
    marcarCierrePendiente: () => {
      cierreBilleteraPendiente = true;
    },
    cerrarVistaBilletera,
    obtenerVueloBilletera,
    obtenerCartaCarteraBilletera,
  });
  registrarEventosBilletera();
}

export {
  abrirVistaBilletera,
  volverAVistaBilletera,
  volverDeEstadisticas,
};

/**
 * Vista de billetera de un banco: resumen, cashflow, tendencia y animaciones.
 */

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
import { obtenerMovimientos } from './expenses.js';
import {
  mostrarHistorial,
  restablecerEstadoHistorial,
  historialAbiertoDesdeBilletera,
  cerrarPanelFiltrosHistorialSiAbierto,
} from './historial-vista.js';

const vistaBilletera = document.querySelector('#vista-billetera');
const botonCerrarBilletera = document.querySelector('#cerrar-vista-billetera');
const billeteraNombreBanco = document.querySelector('#billetera-nombre-banco');
const billeteraTarjetaBanco = document.querySelector('#billetera-tarjeta-banco');
const billeteraTarjetaLogo = document.querySelector('#billetera-tarjeta-logo');
const billeteraTarjetaNumero = document.querySelector('#billetera-tarjeta-numero');
const billeteraMontoEntero = document.querySelector('#billetera-monto-entero');
const billeteraMontoDecimal = document.querySelector('#billetera-monto-decimal');
const billeteraTendencia = document.querySelector('#billetera-tendencia');
const billeteraTendenciaValor = document.querySelector('#billetera-tendencia-valor');
const billeteraTotalIngresos = document.querySelector('#billetera-total-ingresos');
const billeteraTotalGastos = document.querySelector('#billetera-total-gastos');
const billeteraTotalMovimientos = document.querySelector('#billetera-total-movimientos');
const botonMovimientosBilletera = document.querySelector('#billetera-ver-movimientos');
const billeteraCashflowIngresos = document.querySelector('#billetera-cashflow-ingresos');
const billeteraCashflowGastos = document.querySelector('#billetera-cashflow-gastos');
const billeteraCashflowIngresosVar = document.querySelector('#billetera-cashflow-ingresos-var');
const billeteraCashflowGastosVar = document.querySelector('#billetera-cashflow-gastos-var');
const billeteraCashflowBarra = document.querySelector('#billetera-cashflow-barra');
const billeteraCashflowBarraPunto = document.querySelector('#billetera-cashflow-barra-punto');
const billeteraCashflowRayas = document.querySelector('#billetera-cashflow-rayas');
const botonEstadisticasBilletera = document.querySelector('#billetera-ver-estadisticas');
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
let vueloBilletera = null;
let cartaCarteraBilletera = null;
let salidaBilletera = null;
let salidaBilleteraEnCurso = false;
const VUELO_DURACION_MS = 700;
const VUELO_ENTRADA_MS = 460;
const VUELO_FIN_MS = VUELO_DURACION_MS + VUELO_ENTRADA_MS + 30;
const SALIDA_CARTERA_MS = 230;
const VUELO_REGRESO_MS = 560;
const SALIDA_FIN_MS = SALIDA_CARTERA_MS + VUELO_REGRESO_MS + 30;

let inicializadaBilletera = false;
let formatearMonto;
let renderizarMetasBilletera;
let renderizarEstadisticas;
let mostrarVista;
let actualizarNavegacion;

function actualizarResumenBilletera(banco) {
  if (!billeteraTotalIngresos || !billeteraTotalGastos || !billeteraTotalMovimientos) {
    return;
  }

  const movimientos = obtenerMovimientos().filter(
    (movimiento) => movimiento.banco === banco
  );
  let ingresos = 0;
  let gastos = 0;

  for (const movimiento of movimientos) {
    const monto = Number(movimiento.monto) || 0;

    if (movimiento.tipo === 'ingreso') {
      ingresos += monto;
    } else if (movimiento.tipo === 'gasto') {
      gastos += monto;
    }
  }

  billeteraTotalIngresos.textContent = formatearMonto(ingresos);
  billeteraTotalGastos.textContent = formatearMonto(gastos);

  const cantidad = movimientos.length;
  const etiquetaCantidad = cantidad === 1 ? '1 movimiento' : `${cantidad} movimientos`;
  billeteraTotalMovimientos.textContent = etiquetaCantidad;

  if (botonMovimientosBilletera) {
    botonMovimientosBilletera.dataset.banco = banco;
    botonMovimientosBilletera.setAttribute(
      'aria-label',
      `Ver ${etiquetaCantidad} de ${nombreVisibleBanco(banco)}`
    );
  }
}

function pintarMontoCashflow(elemento, valor) {
  const texto = formatearMonto(valor);
  const indiceComa = texto.lastIndexOf(',');

  elemento.textContent = '';

  if (indiceComa === -1) {
    elemento.textContent = texto;
    return;
  }

  elemento.append(document.createTextNode(texto.slice(0, indiceComa)));

  const decimales = document.createElement('span');
  decimales.textContent = texto.slice(indiceComa);
  elemento.append(decimales);
}

function calcularVariacionCashflow(actualCentavos, anteriorCentavos) {
  if (anteriorCentavos <= 0) {
    return '—';
  }

  const porcentaje = Math.round(
    ((actualCentavos - anteriorCentavos) / anteriorCentavos) * 100
  );
  const signo = porcentaje > 0 ? '+' : '';
  return `${signo}${porcentaje}%`;
}

function actualizarCashflowBilletera(banco) {
  const ahora = new Date();
  const mesActual = ahora.getFullYear() * 12 + ahora.getMonth();
  const meses = Array.from({ length: 6 }, (_, indice) => mesActual - 5 + indice);
  const gastosPorMes = new Map(meses.map((mes) => [mes, 0]));
  let ingresosMes = 0;
  let gastosMes = 0;
  let ingresosAnterior = 0;
  let gastosAnterior = 0;

  for (const movimiento of obtenerMovimientos()) {
    if (movimiento.banco !== banco) {
      continue;
    }

    const fecha = new Date(movimiento.fecha);

    if (Number.isNaN(fecha.getTime())) {
      continue;
    }

    const mes = fecha.getFullYear() * 12 + fecha.getMonth();
    const monto = Math.round((Number(movimiento.monto) || 0) * 100);

    if (movimiento.tipo === 'ingreso') {
      if (mes === mesActual) {
        ingresosMes += monto;
      } else if (mes === mesActual - 1) {
        ingresosAnterior += monto;
      }
    } else if (movimiento.tipo === 'gasto') {
      if (mes === mesActual) {
        gastosMes += monto;
      } else if (mes === mesActual - 1) {
        gastosAnterior += monto;
      }

      if (gastosPorMes.has(mes)) {
        gastosPorMes.set(mes, gastosPorMes.get(mes) + monto);
      }
    }
  }

  pintarMontoCashflow(billeteraCashflowIngresos, ingresosMes / 100);
  pintarMontoCashflow(billeteraCashflowGastos, gastosMes / 100);

  billeteraCashflowIngresosVar.textContent = calcularVariacionCashflow(
    ingresosMes,
    ingresosAnterior
  );
  billeteraCashflowIngresosVar.className = `billetera-pildora ${
    ingresosAnterior <= 0 || ingresosMes === ingresosAnterior
      ? 'billetera-pildora-neutra'
      : ingresosMes > ingresosAnterior
        ? 'billetera-pildora-verde'
        : 'billetera-pildora-roja'
  }`;

  billeteraCashflowGastosVar.textContent = calcularVariacionCashflow(
    gastosMes,
    gastosAnterior
  );
  billeteraCashflowGastosVar.className = `billetera-pildora ${
    gastosAnterior <= 0 || gastosMes === gastosAnterior
      ? 'billetera-pildora-neutra'
      : gastosMes > gastosAnterior
        ? 'billetera-pildora-oscura'
        : 'billetera-pildora-verde'
  }`;

  const porcentajeGastado =
    ingresosMes > 0
      ? Math.min(100, Math.max(0, Math.round((gastosMes / ingresosMes) * 100)))
      : 0;
  billeteraCashflowBarra.style.setProperty(
    '--billetera-barra',
    `${porcentajeGastado}%`
  );
  billeteraCashflowBarraPunto.hidden = porcentajeGastado <= 0;

  const maxGasto = Math.max(...gastosPorMes.values());
  billeteraCashflowRayas.textContent = '';

  for (const mes of meses) {
    const gasto = gastosPorMes.get(mes) || 0;
    const barra = document.createElement('i');
    const altura =
      maxGasto > 0 ? Math.max(10, Math.round((gasto / maxGasto) * 100)) : 10;
    barra.style.setProperty('--raya', `${altura}%`);
    billeteraCashflowRayas.append(barra);
  }
}

function actualizarTendenciaBalanceBilletera(banco) {
  const ahora = new Date();
  const anioActual = ahora.getFullYear();
  const mesActual = ahora.getMonth();
  let ingresosMes = 0;
  let gastosMes = 0;

  for (const movimiento of obtenerMovimientos()) {
    if (movimiento.banco !== banco) {
      continue;
    }

    const fecha = new Date(movimiento.fecha);

    if (
      Number.isNaN(fecha.getTime()) ||
      fecha.getFullYear() !== anioActual ||
      fecha.getMonth() !== mesActual
    ) {
      continue;
    }

    const monto = Math.round((Number(movimiento.monto) || 0) * 100);

    if (movimiento.tipo === 'ingreso') {
      ingresosMes += monto;
    } else if (movimiento.tipo === 'gasto') {
      gastosMes += monto;
    }
  }

  const saldoActual = Math.round(obtenerSaldoBanco(banco) * 100);
  const saldoInicioMes = saldoActual - ingresosMes + gastosMes;

  billeteraTendencia.classList.remove(
    'billetera-tendencia-subida',
    'billetera-tendencia-bajada',
    'billetera-tendencia-neutra'
  );

  let etiqueta = 'Sin datos suficientes para calcular la variación mensual del saldo';

  if (saldoInicioMes <= 0) {
    billeteraTendencia.classList.add('billetera-tendencia-neutra');
    billeteraTendenciaValor.textContent = '—';
  } else {
    const porcentaje = Math.round(
      ((saldoActual - saldoInicioMes) / saldoInicioMes) * 100
    );

    if (porcentaje > 0) {
      billeteraTendencia.classList.add('billetera-tendencia-subida');
      billeteraTendenciaValor.textContent = `+${porcentaje}%`;
      etiqueta = `Tu saldo subió ${porcentaje}% frente al inicio de este mes`;
    } else if (porcentaje < 0) {
      billeteraTendencia.classList.add('billetera-tendencia-bajada');
      billeteraTendenciaValor.textContent = `${porcentaje}%`;
      etiqueta = `Tu saldo bajó ${Math.abs(porcentaje)}% frente al inicio de este mes`;
    } else {
      billeteraTendencia.classList.add('billetera-tendencia-neutra');
      billeteraTendenciaValor.textContent = '0%';
      etiqueta = 'Tu saldo no cambió frente al inicio de este mes';
    }
  }

  billeteraTendencia.setAttribute('aria-label', etiqueta);
  billeteraTendencia.title = etiqueta;
}

function prepararClonCartaBilletera(origen) {
  const clon = origen.cloneNode(true);
  clon.classList.remove('banco-card-en-vuelo', 'banco-card-vuelo', 'banco-card-cartera');
  clon.classList.add('banco-card-vuelo');
  clon.setAttribute('aria-hidden', 'true');
  clon.inert = true;
  clon.removeAttribute('tabindex');
  for (const boton of clon.querySelectorAll('button')) {
    boton.tabIndex = -1;
    boton.disabled = true;
  }
  return clon;
}

function calcularSlotCartaCartera(ilustracion, origenRect) {
  const rectIlus = ilustracion.getBoundingClientRect();
  if (rectIlus.width <= 0 || rectIlus.height <= 0 || origenRect.width <= 0 || origenRect.height <= 0) {
    return null;
  }
  const targetW = rectIlus.width * 0.7381;
  const k = targetW / origenRect.width;
  const targetH = origenRect.height * k;
  const centerX = rectIlus.width * 0.131 + targetW / 2;
  const centerY = rectIlus.height * 0.0488 + targetH / 2;
  const radianesEntrada = (1.5 * Math.PI) / 180;
  const bordeInferiorEntrada =
    centerY +
    (targetH / 2) * Math.cos(radianesEntrada) +
    (targetW / 2) * Math.sin(radianesEntrada);
  const labioCartera = rectIlus.height * (101.25 / 246);
  const entryOffset = Math.max(
    48,
    Math.ceil(bordeInferiorEntrada - labioCartera + 10)
  );

  return {
    entryOffset,
    rectIlus,
    targetW,
    targetH,
    k,
    left: centerX - origenRect.width / 2,
    top: centerY - origenRect.height / 2,
    centerX,
    centerY,
  };
}

function aplicarCartaCartera(clon, slot, origenRect) {
  clon.classList.remove('banco-card-vuelo', 'banco-card-en-vuelo');
  clon.classList.add('banco-card-cartera');
  clon.style.position = 'absolute';
  clon.style.left = `${slot.left}px`;
  clon.style.top = `${slot.top}px`;
  clon.style.width = `${origenRect.width}px`;
  clon.style.height = `${origenRect.height}px`;
  clon.style.margin = '0';
  clon.style.setProperty('--billetera-escala-carta', String(slot.k));
}

function eliminarCartaCarteraBilletera() {
  if (cartaCarteraBilletera && cartaCarteraBilletera.parentNode) {
    cartaCarteraBilletera.parentNode.removeChild(cartaCarteraBilletera);
  }
  cartaCarteraBilletera = null;
  billeteraTarjetaBanco.classList.remove('billetera-tarjeta-en-espera');
}

function crearCartaCarteraFinal(origen) {
  if (!origen) return null;
  const ilustracion = billeteraTarjetaBanco.parentElement;
  if (!ilustracion) return null;
  const origenRect = origen.getBoundingClientRect();
  const slot = calcularSlotCartaCartera(ilustracion, origenRect);
  if (!slot) return null;
  if (cartaCarteraBilletera && cartaCarteraBilletera.parentNode) {
    cartaCarteraBilletera.parentNode.removeChild(cartaCarteraBilletera);
  }
  const clon = origen.cloneNode(true);
  clon.classList.remove('banco-card-en-vuelo');
  clon.setAttribute('aria-hidden', 'true');
  clon.inert = true;
  clon.removeAttribute('tabindex');
  for (const boton of clon.querySelectorAll('button')) {
    boton.tabIndex = -1;
    boton.disabled = true;
  }
  aplicarCartaCartera(clon, slot, origenRect);
  ilustracion.appendChild(clon);
  billeteraTarjetaBanco.classList.add('billetera-tarjeta-en-espera');
  cartaCarteraBilletera = clon;
  return clon;
}

function cancelarVueloBilletera(conservarCarta = false) {
  const vuelo = vueloBilletera;
  if (vuelo) {
    vueloBilletera = null;
    clearTimeout(vuelo.timerLlegada);
    clearTimeout(vuelo.timerFin);
    for (const animacion of vuelo.animaciones || []) {
      try {
        animacion.cancel();
      } catch (error) {}
    }
    if (vuelo.clon) {
      if (vuelo.clon !== cartaCarteraBilletera && vuelo.clon.parentNode) {
        vuelo.clon.parentNode.removeChild(vuelo.clon);
      }
    }
    if (vuelo.origen) {
      vuelo.origen.classList.remove('banco-card-en-vuelo');
    }
    if (conservarCarta && !cartaCarteraBilletera && vuelo.origen) {
      crearCartaCarteraFinal(vuelo.origen);
    }
  }
  vistaBilletera.classList.remove('billetera-entrando');
}

function animarEntradaBilletera(banco, origen) {
  cancelarVueloBilletera(false);
  eliminarCartaCarteraBilletera();

  if (!origen) {
    return;
  }

  const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ilustracion = billeteraTarjetaBanco.parentElement;
  const rectOrigen = origen.getBoundingClientRect();
  const slot = ilustracion ? calcularSlotCartaCartera(ilustracion, rectOrigen) : null;

  if (reducirMovimiento) {
    crearCartaCarteraFinal(origen);
    return;
  }

  if (!slot || typeof origen.animate !== 'function') {
    return;
  }

  const { rectIlus, targetH, k, entryOffset } = slot;
  const overshoot = Math.max(5, Math.round(targetH * 0.055));
  const rebote = Math.max(3, Math.round(targetH * 0.02));
  const originW = rectOrigen.width;
  const originH = rectOrigen.height;
  const originCenterX = rectOrigen.left + originW / 2;
  const originCenterY = rectOrigen.top + originH / 2;
  const targetCenterX = rectIlus.left + slot.centerX;
  const targetCenterY = rectIlus.top + slot.centerY;
  const dx = targetCenterX - originCenterX;
  const dyEntrada = targetCenterY - entryOffset - originCenterY;
  const picoX = dx * 0.4;
  const picoY = dyEntrada * 0.3 - Math.min(110, Math.max(60, window.innerHeight * 0.11));
  const escalaPico = 1 - (1 - k) * 0.45;

  void vistaBilletera.offsetWidth;
  vistaBilletera.classList.add('billetera-entrando');

  const clon = prepararClonCartaBilletera(origen);
  clon.style.position = 'fixed';
  clon.style.left = `${rectOrigen.left}px`;
  clon.style.top = `${rectOrigen.top}px`;
  clon.style.width = `${originW}px`;
  clon.style.height = `${originH}px`;
  clon.style.margin = '0';
  document.body.appendChild(clon);

  origen.classList.add('banco-card-en-vuelo');
  billeteraTarjetaBanco.classList.add('billetera-tarjeta-en-espera');

  const animacionVuelo = clon.animate(
    [
      {
        transform: 'translate(0px, 0px) rotate(0deg) scale(1)',
        offset: 0,
        easing: 'cubic-bezier(0.22, 0.72, 0.32, 1)',
      },
      {
        transform: `translate(${picoX}px, ${picoY}px) rotate(-5deg) scale(${escalaPico})`,
        offset: 0.43,
        easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
      },
      {
        transform: `translate(${dx}px, ${dyEntrada}px) rotate(1.5deg) scale(${k})`,
        offset: 1,
      },
    ],
    { duration: VUELO_DURACION_MS, fill: 'both' }
  );

  const vuelo = {
    clon,
    origen,
    animaciones: [animacionVuelo],
    timerLlegada: 0,
    timerFin: 0,
  };
  vueloBilletera = vuelo;

  vuelo.timerLlegada = window.setTimeout(() => {
    if (vueloBilletera !== vuelo) {
      return;
    }
    try {
      animacionVuelo.cancel();
    } catch (error) {}
    aplicarCartaCartera(clon, slot, rectOrigen);
    ilustracion.appendChild(clon);
    cartaCarteraBilletera = clon;
    origen.classList.remove('banco-card-en-vuelo');
    const animacionEntrada = clon.animate(
      [
        {
          transform: `translateY(-${entryOffset}px) rotate(1.5deg) scale(${k})`,
          opacity: 1,
          offset: 0,
          easing: 'cubic-bezier(0.3, 0.55, 0.35, 1)',
        },
        {
          transform: `translateY(${overshoot}px) rotate(4.7deg) scale(${k})`,
          opacity: 1,
          offset: 0.68,
          easing: 'cubic-bezier(0.2, 0.65, 0.3, 1)',
        },
        {
          transform: `translateY(-${rebote}px) rotate(3.6deg) scale(${k})`,
          opacity: 1,
          offset: 0.84,
          easing: 'ease-in-out',
        },
        {
          transform: `translateY(0px) rotate(4deg) scale(${k})`,
          opacity: 1,
          offset: 1,
        },
      ],
      { duration: VUELO_ENTRADA_MS, fill: 'both' }
    );
    vuelo.animaciones.push(animacionEntrada);
  }, VUELO_DURACION_MS);

  vuelo.timerFin = window.setTimeout(() => {
    if (vueloBilletera !== vuelo) {
      return;
    }
    for (const animacion of vuelo.animaciones) {
      try {
        animacion.cancel();
      } catch (error) {}
    }
    vuelo.animaciones = [];
    vuelo.clon = null;
    vuelo.origen = null;
    vueloBilletera = null;
    vistaBilletera.classList.remove('billetera-entrando');
  }, VUELO_FIN_MS);
}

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

function cancelarSalidaBilletera() {
  const salida = salidaBilletera;
  salidaBilletera = null;
  salidaBilleteraEnCurso = false;

  if (salida) {
    clearTimeout(salida.timerReparente);
    clearTimeout(salida.timerFin);

    for (const animacion of salida.animaciones) {
      try {
        animacion.cancel();
      } catch (error) {}
    }

    if (salida.origen) {
      salida.origen.classList.remove('banco-card-en-vuelo');
    }

    if (salida.carta && salida.carta.classList.contains('banco-card-vuelo')) {
      if (salida.carta.parentNode === document.body) {
        document.body.removeChild(salida.carta);
      }
    }
  }

  vistaBilletera.classList.remove('billetera-saliendo');
}

function cerrarVistaBilleteraConSalida() {
  if (!vistaBilleteraAbierta || salidaBilleteraEnCurso) {
    return;
  }

  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    vueloBilletera ||
    !cartaCarteraBilletera ||
    vistaBilletera.hidden
  ) {
    cerrarVistaBilletera();
    return;
  }

  iniciarAnimacionSalidaBilletera();
}

function iniciarAnimacionSalidaBilletera() {
  const ilustracion = billeteraTarjetaBanco.parentElement;
  const carta = cartaCarteraBilletera;
  const banco = bancoBilleteraAbierta;
  const scroll = scrollBilletera;
  const origen = [...listaBancosVista.querySelectorAll('.banco-card')].find(
    (elemento) => elemento.dataset.banco === banco
  );

  if (!ilustracion || !carta || !origen) {
    cerrarVistaBilletera();
    return;
  }

  document.body.classList.remove('billetera-abierta');
  window.scrollTo(0, scroll);
  document.body.classList.add('billetera-abierta');

  const rectOrigen = origen.getBoundingClientRect();
  if (!rectOrigen.width || !rectOrigen.height) {
    cerrarVistaBilletera();
    return;
  }

  const rectIlus = ilustracion.getBoundingClientRect();
  const rectCarta = carta.getBoundingClientRect();
  const originW = rectOrigen.width;
  const originH = rectOrigen.height;
  const k =
    Number.parseFloat(carta.style.getPropertyValue('--billetera-escala-carta')) ||
    (rectIlus.width * 0.7381) / originW;
  const targetW = originW * k;
  const targetH = originH * k;
  const centerX = rectCarta.left + rectCarta.width / 2 - rectIlus.left;
  const centerY = rectCarta.top + rectCarta.height / 2 - rectIlus.top;
  const radianesEntrada = (1.5 * Math.PI) / 180;
  const bordeInferiorEntrada =
    centerY +
    (targetH / 2) * Math.cos(radianesEntrada) +
    (targetW / 2) * Math.sin(radianesEntrada);
  const labioCartera = rectIlus.height * (101.25 / 246);
  const entryOffset = Math.max(
    48,
    Math.ceil(bordeInferiorEntrada - labioCartera + 10)
  );

  salidaBilleteraEnCurso = true;
  cierreBilleteraPendiente = true;
  origen.classList.add('banco-card-en-vuelo');

  const animacionSalidaCartera = carta.animate(
    [
      {
        transform: `translateY(0px) rotate(4deg) scale(${k})`,
        opacity: 1,
        offset: 0,
        easing: 'cubic-bezier(0.3, 0.55, 0.35, 1)',
      },
      {
        transform: `translateY(-${entryOffset}px) rotate(1.5deg) scale(${k})`,
        opacity: 1,
        offset: 1,
      },
    ],
    { duration: SALIDA_CARTERA_MS, fill: 'both' }
  );

  const salida = {
    carta,
    origen,
    animaciones: [animacionSalidaCartera],
    timerReparente: 0,
    timerFin: 0,
  };
  salidaBilletera = salida;

  salida.timerReparente = window.setTimeout(() => {
    if (salidaBilletera !== salida) {
      return;
    }

    try {
      animacionSalidaCartera.cancel();
    } catch (error) {}

    const entryCenterX = rectIlus.left + centerX;
    const entryCenterY = rectIlus.top + centerY - entryOffset;

    carta.classList.remove('banco-card-cartera');
    carta.classList.add('banco-card-vuelo');
    carta.style.position = 'fixed';
    carta.style.left = `${entryCenterX - originW / 2}px`;
    carta.style.top = `${entryCenterY - originH / 2}px`;
    carta.style.width = `${originW}px`;
    carta.style.height = `${originH}px`;
    carta.style.margin = '0';
    document.body.appendChild(carta);

    const originCenterX = rectOrigen.left + originW / 2;
    const originCenterY = rectOrigen.top + originH / 2;
    const dx = originCenterX - entryCenterX;
    const dy = originCenterY - entryCenterY;
    const picoX = dx * 0.4;
    const picoY =
      dy * 0.3 - Math.min(110, Math.max(60, window.innerHeight * 0.11));
    const escalaPico = 1 - (1 - k) * 0.45;

    const animacionRegreso = carta.animate(
      [
        {
          transform: `translate(0px, 0px) rotate(1.5deg) scale(${k})`,
          opacity: 1,
          offset: 0,
          easing: 'cubic-bezier(0.22, 0.72, 0.32, 1)',
        },
        {
          transform: `translate(${picoX}px, ${picoY}px) rotate(-5deg) scale(${escalaPico})`,
          opacity: 1,
          offset: 0.43,
          easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
        },
        {
          transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(1)`,
          opacity: 1,
          offset: 1,
        },
      ],
      { duration: VUELO_REGRESO_MS, fill: 'both' }
    );
    salida.animaciones.push(animacionRegreso);

    vistaBilletera.classList.remove('billetera-entrando');
    void vistaBilletera.offsetWidth;
    vistaBilletera.classList.add('billetera-saliendo');
  }, SALIDA_CARTERA_MS);

  salida.timerFin = window.setTimeout(() => {
    if (salidaBilletera !== salida) {
      return;
    }
    cerrarVistaBilletera();
  }, SALIDA_FIN_MS);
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
  if (!vistaBilleteraAbierta || cierreBilleteraPendiente || salidaBilleteraEnCurso) {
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
    } catch (error) {}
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
  if (!vistaBilleteraAbierta || vistaBilletera.hidden || salidaBilleteraEnCurso) {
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
  if (!vistaBilleteraAbierta || vistaBilletera.hidden || salidaBilleteraEnCurso) {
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

  if (vistaBilleteraAbierta && !vistaBilletera.hidden && !salidaBilleteraEnCurso) {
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

  registrarEventosBilletera();
}

export {
  abrirVistaBilletera,
  volverAVistaBilletera,
  volverDeEstadisticas,
};

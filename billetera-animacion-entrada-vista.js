// Animación de vuelo de la tarjeta al abrir la billetera.
// Solo manipula el DOM y el estado de la animación; no calcula saldos.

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


let vueloBilletera = null;
let cartaCarteraBilletera = null;

const VUELO_DURACION_MS = 700;
const VUELO_ENTRADA_MS = 460;
const VUELO_FIN_MS = VUELO_DURACION_MS + VUELO_ENTRADA_MS + 30;
const SALIDA_CARTERA_MS = 230;
const VUELO_REGRESO_MS = 560;
const SALIDA_FIN_MS = SALIDA_CARTERA_MS + VUELO_REGRESO_MS + 30;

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

export function eliminarCartaCarteraBilletera() {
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

export function cancelarVueloBilletera(conservarCarta = false) {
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

export function animarEntradaBilletera(banco, origen) {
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


export function obtenerVueloBilletera() {
  return vueloBilletera;
}

export function obtenerCartaCarteraBilletera() {
  return cartaCarteraBilletera;
}

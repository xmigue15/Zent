// Animación de salida de la billetera y regreso de la tarjeta al banco.
// Recibe callbacks del coordinador para consultar el estado y cerrar la vista.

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


let salidaBilletera = null;
let salidaBilleteraEnCurso = false;
let estaBilleteraAbierta = () => false;
let obtenerBancoBilleteraAbierta = () => '';
let obtenerScrollBilletera = () => 0;
let marcarCierrePendiente = () => {};
let cerrarVistaBilletera = () => {};
let obtenerVueloBilletera = () => null;
let obtenerCartaCarteraBilletera = () => null;

const SALIDA_CARTERA_MS = 230;
const VUELO_REGRESO_MS = 560;
const SALIDA_FIN_MS = SALIDA_CARTERA_MS + VUELO_REGRESO_MS + 30;

export function cancelarSalidaBilletera() {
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

export function cerrarVistaBilleteraConSalida() {
  if (!estaBilleteraAbierta() || salidaBilleteraEnCurso) {
    return;
  }

  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    obtenerVueloBilletera() ||
    !obtenerCartaCarteraBilletera() ||
    vistaBilletera.hidden
  ) {
    cerrarVistaBilletera();
    return;
  }

  iniciarAnimacionSalidaBilletera();
}

function iniciarAnimacionSalidaBilletera() {
  const ilustracion = billeteraTarjetaBanco.parentElement;
  const carta = obtenerCartaCarteraBilletera();
  const banco = obtenerBancoBilleteraAbierta();
  const scroll = obtenerScrollBilletera();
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
  marcarCierrePendiente();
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


/**
 * Asigna el estado de la billetera y las operaciones que necesita la animación de salida.
 */
export function inicializarAnimacionSalidaBilleteraVista(dependencias = {}) {
  estaBilleteraAbierta = dependencias.estaBilleteraAbierta;
  obtenerBancoBilleteraAbierta = dependencias.obtenerBancoBilleteraAbierta;
  obtenerScrollBilletera = dependencias.obtenerScrollBilletera;
  marcarCierrePendiente = dependencias.marcarCierrePendiente;
  cerrarVistaBilletera = dependencias.cerrarVistaBilletera;
  obtenerVueloBilletera = dependencias.obtenerVueloBilletera;
  obtenerCartaCarteraBilletera = dependencias.obtenerCartaCarteraBilletera;
}

export function haySalidaBilleteraEnCurso() {
  return salidaBilleteraEnCurso;
}

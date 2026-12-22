// Contenido de la billetera: resumen, cashflow y tendencia de un banco.
// Datos: expenses.js, bancos.js y bancos-ui.js.

import { obtenerSaldoBanco } from './bancos.js';
import { nombreVisibleBanco } from './bancos-ui.js';
import { obtenerMovimientos } from './expenses.js';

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


let formatearMonto;

export function actualizarResumenBilletera(banco) {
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

export function actualizarCashflowBilletera(banco) {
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

export function actualizarTendenciaBalanceBilletera(banco) {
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


/**
 * Asigna las dependencias necesarias para calcular y pintar el contenido de la billetera.
 */
export function inicializarContenidoBilleteraVista({ formatearMonto: formatoMonto } = {}) {
  formatearMonto = formatoMonto;
}

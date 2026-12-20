// Pantalla de Inicio: saludo personalizado, saldo total y totales del mes.
import { obtenerMovimientos } from './expenses.js';
import { obtenerTotalBancos } from './bancos.js';
import { obtenerPerfil } from './perfil.js';
import { renderizarHistorial } from './historial-vista.js';
import { renderizarPresupuestosInicio } from './presupuestos-vista.js';
import { renderizarMetasInicio } from './metas-vista.js';
import { formatearMonto } from './formato.js';

const totalParrafo = document.querySelector('#total');
const totalIngresosParrafo = document.querySelector('#total-ingresos');
const totalGastosParrafo = document.querySelector('#total-gastos');
const saludoParrafo = document.querySelector('.saludo');

export function saludoBaseSegunHora(fecha = new Date()) {
  const hora = fecha.getHours();

  if (hora >= 5 && hora < 12) {
    return 'Buenos días';
  }

  if (hora >= 12 && hora < 19) {
    return 'Buenas tardes';
  }

  return 'Buenas noches';
}

export function saludoSegunHora(fecha = new Date()) {
  return `¡${saludoBaseSegunHora(fecha)}!`;
}

export function saludoConNombre(nombre, fecha = new Date()) {
  const limpio = typeof nombre === 'string' ? nombre.trim() : '';
  const base = saludoBaseSegunHora(fecha);
  return limpio ? `${base}, ${limpio}` : `¡${base}!`;
}

export function actualizarSaludo() {
  saludoParrafo.textContent = saludoConNombre(obtenerPerfil().nombre);
}

// Actualiza el saludo al cambiar de minuto; al volver a la pestaña también se recalcula.
export function programarActualizacionSaludo() {
  actualizarSaludo();
  const ahora = new Date();
  const espera = (60 - ahora.getSeconds()) * 1000 - ahora.getMilliseconds();
  window.setTimeout(programarActualizacionSaludo, espera + 50);
}

function calcularTotales(movimientos) {
  let ingresosCentavos = 0;
  let gastosCentavos = 0;

  for (const movimiento of movimientos) {
    const centavos = Math.round(movimiento.monto * 100);

    if (movimiento.tipo === 'ingreso') {
      ingresosCentavos += centavos;
    } else {
      gastosCentavos += centavos;
    }
  }

  return {
    ingresos: ingresosCentavos / 100,
    gastos: gastosCentavos / 100,
  };
}

function renderizarSaldoTotal(valor) {
  const texto = formatearMonto(valor);
  const indiceComa = texto.lastIndexOf(',');

  if (indiceComa === -1) {
    totalParrafo.textContent = texto;
    return;
  }

  totalParrafo.textContent = '';
  totalParrafo.append(document.createTextNode(texto.slice(0, indiceComa)));

  const decimales = document.createElement('span');
  decimales.className = 'saldo-decimal';
  decimales.textContent = texto.slice(indiceComa);
  totalParrafo.append(decimales);
}

export function renderizarInicio() {
  const movimientos = obtenerMovimientos();
  const totales = calcularTotales(movimientos);

  renderizarSaldoTotal(obtenerTotalBancos());
  totalIngresosParrafo.textContent = formatearMonto(totales.ingresos);
  totalGastosParrafo.textContent = formatearMonto(totales.gastos);

  renderizarHistorial(movimientos);
  renderizarPresupuestosInicio(movimientos);
  renderizarMetasInicio();
}

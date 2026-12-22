// Gráfico de línea de evolución de Estadísticas.

import { obtenerBancosActivos, obtenerSaldoBanco } from './bancos.js';
import { obtenerMovimientos } from './expenses.js';
import { obtenerCategorias } from './categorias.js';
import { obtenerPresupuestos, calcularPresupuestosDelMes } from './presupuestos.js';
import { obtenerMetas } from './metas.js';
import { calcularResumenMensual } from './resumen-mensual.js';
import { SVG_BANCO } from './iconos-ui.js';

import {
  MESES_CORTOS,
  MESES_LARGOS,
  PALETA_CATEGORIAS,
  COLOR_SIN_CATEGORIA,
  COLOR_OTROS_SIN_CATEGORIA,
  COLOR_OTROS,
  COLOR_INGRESOS,
  COLOR_GASTOS,
  COLOR_AHORRO,
  COLOR_LINEA,
  COLOR_LINEA_VACIA,
  MAX_LEYENDA_CATEGORIAS,
  estadoEstadisticas,
  centavosDeMovimiento,
  fechaDeMovimiento,
  calcularPorcentajes,
} from './estadisticas-comun-vista.js';

const statsVolver = document.querySelector('#stats-volver');
const statsBancoTarjeta = document.querySelector('#stats-banco-tarjeta');
const statsBancoLogo = document.querySelector('#stats-banco-logo');
const statsBancoNombre = document.querySelector('#stats-banco-nombre');
const statsBancoSubtitulo = document.querySelector('#stats-banco-subtitulo');
const statsBancoMonto = document.querySelector('#stats-banco-monto');
const statsBancoActivos = document.querySelector('#stats-banco-activos');
const statsBancoMovimientos = document.querySelector('#stats-banco-movimientos');
const statsTipoBoton = document.querySelector('#stats-tipo');
const statsTipoTexto = document.querySelector('#stats-tipo-texto');
const statsPeriodoBotones = document.querySelectorAll('.stats-periodo-opcion');
const statsPeriodoTitulo = document.querySelector('#stats-periodo-titulo');
const statsDona = document.querySelector('#stats-dona');
const statsDonaPorcentaje = document.querySelector('#stats-dona-porcentaje');
const statsLeyendaCategorias = document.querySelector('#stats-leyenda-categorias');
const statsPastel = document.querySelector('#stats-pastel');
const statsLeyendaPeriodo = document.querySelector('#stats-leyenda-periodo');
const statsLineaBotones = document.querySelectorAll('.stats-linea-opcion');
const statsLineaPill = document.querySelector('#stats-linea-pill');
const statsLineaTitulo = document.querySelector('#stats-linea-titulo');
const statsLinea = document.querySelector('#stats-linea');
const statsLineaVacio = document.querySelector('#stats-linea-vacio');
const statsLineaMeses = document.querySelector('#stats-linea-meses');
const resumenMensual = document.querySelector('#resumen-mensual');
const resumenMensualPeriodo = document.querySelector('#resumen-mensual-periodo');
const resumenMensualMovimientos = document.querySelector('#resumen-mensual-movimientos');
const resumenMensualBalanceBloque = document.querySelector('#resumen-mensual-balance-bloque');
const resumenMensualBalanceMonto = document.querySelector('#resumen-mensual-balance-monto');
const resumenMensualBalanceAyuda = document.querySelector('#resumen-mensual-balance-ayuda');
const resumenMensualIngresos = document.querySelector('#resumen-mensual-ingresos');
const resumenMensualIngresosVariacion = document.querySelector(
  '#resumen-mensual-ingresos-variacion'
);
const resumenMensualGastos = document.querySelector('#resumen-mensual-gastos');
const resumenMensualGastosVariacion = document.querySelector('#resumen-mensual-gastos-variacion');
const resumenMensualCategoria = document.querySelector('#resumen-mensual-categoria');
const resumenMensualCategoriaDetalle = document.querySelector('#resumen-mensual-categoria-detalle');
const resumenMensualDiaGasto = document.querySelector('#resumen-mensual-dia-gasto');
const resumenMensualDiaGastoDetalle = document.querySelector('#resumen-mensual-dia-gasto-detalle');
const resumenMensualPromedio = document.querySelector('#resumen-mensual-promedio');
const resumenMensualPromedioDetalle = document.querySelector('#resumen-mensual-promedio-detalle');
const resumenMensualDiaActivo = document.querySelector('#resumen-mensual-dia-activo');
const resumenMensualDiaActivoDetalle = document.querySelector('#resumen-mensual-dia-activo-detalle');
const resumenMensualPresupuestosBloque = document.querySelector(
  '#resumen-mensual-presupuestos-bloque'
);
const resumenMensualPresupuestos = document.querySelector('#resumen-mensual-presupuestos');
const resumenMensualPresupuestosDetalle = document.querySelector(
  '#resumen-mensual-presupuestos-detalle'
);
const resumenMensualMetasBloque = document.querySelector('#resumen-mensual-metas-bloque');
const resumenMensualMetas = document.querySelector('#resumen-mensual-metas');
const resumenMensualMetasDetalle = document.querySelector('#resumen-mensual-metas-detalle');


let formatearMonto;

function obtenerSerieMesesStats(movimientos, tipo, ahora) {
  const meses = [];

  for (let i = 7; i >= 0; i -= 1) {
    const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    meses.push({ anio: fecha.getFullYear(), mes: fecha.getMonth(), centavos: 0 });
  }

  for (const movimiento of movimientos) {
    if (movimiento.tipo !== tipo) continue;

    const fecha = fechaDeMovimiento(movimiento);
    if (!fecha) continue;

    const indice = meses.findIndex(
      (item) => item.anio === fecha.getFullYear() && item.mes === fecha.getMonth()
    );
    if (indice === -1) continue;

    meses[indice].centavos += centavosDeMovimiento(movimiento);
  }

  return meses;
}

function renderizarLineaStats(movimientos, ahora) {
  const serie = obtenerSerieMesesStats(movimientos, estadoEstadisticas.tipo, ahora);
  const actual = serie[serie.length - 1];
  const etiquetaTipo = estadoEstadisticas.tipo === 'gasto' ? 'gastos' : 'ingresos';
  const hayDatos = serie.some((item) => item.centavos > 0);

  statsLineaPill.textContent = formatearMonto(actual.centavos / 100);
  statsLineaTitulo.textContent = `${MESES_LARGOS[ahora.getMonth()]} ${ahora.getFullYear()}`;

  const ancho = 320;
  const alto = 132;
  const margenX = 9;
  const techo = 18;
  const base = 114;
  const paso = (ancho - margenX * 2) / (serie.length - 1);
  const maximo = Math.max(...serie.map((item) => item.centavos));
  const minimo = Math.min(...serie.map((item) => item.centavos));
  const plano = maximo === minimo;
  const puntos = serie.map((item, indice) => {
    const x = margenX + paso * indice;
    let y = base;

    if (hayDatos) {
      y = plano ? (techo + base) / 2 : base - (item.centavos / maximo) * (base - techo);
    }

    return { x, y };
  });

  let curva = `M ${puntos[0].x.toFixed(2)} ${puntos[0].y.toFixed(2)}`;

  for (let i = 1; i < puntos.length; i += 1) {
    const anterior = puntos[i - 1];
    const punto = puntos[i];
    const dx = punto.x - anterior.x;
    curva += ` C ${(anterior.x + dx * 0.45).toFixed(2)} ${anterior.y.toFixed(2)}, ${(punto.x - dx * 0.45).toFixed(2)} ${punto.y.toFixed(2)}, ${punto.x.toFixed(2)} ${punto.y.toFixed(2)}`;
  }

  const area = `${curva} L ${puntos[puntos.length - 1].x.toFixed(2)} ${base} L ${puntos[0].x.toFixed(2)} ${base} Z`;
  const guias = (hayDatos ? [26, (26 + base) / 2, base] : [base])
    .map(
      (y) =>
        `<line x1="${margenX}" y1="${y}" x2="${ancho - margenX}" y2="${y}" stroke="rgba(0, 0, 0, 0.07)" stroke-width="1"></line>`
    )
    .join('');
  const colorLinea = hayDatos ? COLOR_LINEA : COLOR_LINEA_VACIA;
  const relleno = hayDatos
    ? `<defs><linearGradient id="stats-linea-degradado" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${COLOR_LINEA}" stop-opacity="0.24"></stop><stop offset="100%" stop-color="${COLOR_LINEA}" stop-opacity="0"></stop></linearGradient></defs><path d="${area}" fill="url(#stats-linea-degradado)"></path>`
    : '';
  const marcadores = hayDatos
    ? puntos
        .map((punto, indice) => {
          const esActual = indice === puntos.length - 1;

          if (esActual) {
            return `<circle cx="${punto.x.toFixed(2)}" cy="${punto.y.toFixed(2)}" r="8" fill="rgba(111, 163, 0, 0.18)"></circle><circle cx="${punto.x.toFixed(2)}" cy="${punto.y.toFixed(2)}" r="4" fill="${COLOR_LINEA}" stroke="#ffffff" stroke-width="2"></circle>`;
          }

          return `<circle cx="${punto.x.toFixed(2)}" cy="${punto.y.toFixed(2)}" r="2.8" fill="#ffffff" stroke="${COLOR_LINEA}" stroke-width="1.8"></circle>`;
        })
        .join('')
    : '';

  statsLinea.innerHTML = `<svg viewBox="0 0 ${ancho} ${alto}" aria-hidden="true" focusable="false">${guias}${relleno}<path d="${curva}" fill="none" stroke="${colorLinea}" stroke-width="${hayDatos ? 2.6 : 2.2}" stroke-linecap="round" stroke-linejoin="round"></path>${marcadores}</svg>`;
  statsLinea.setAttribute(
    'aria-label',
    hayDatos
      ? `Evolución de ${etiquetaTipo} en los últimos 8 meses: ${serie
          .map((item) => `${MESES_CORTOS[item.mes]} ${formatearMonto(item.centavos / 100)}`)
          .join(', ')}`
      : `Sin ${etiquetaTipo} en los últimos 8 meses`
  );

  statsLineaVacio.hidden = hayDatos;
  statsLineaVacio.textContent = `Sin ${etiquetaTipo} en los últimos 8 meses`;

  statsLineaMeses.innerHTML = '';

  serie.forEach((item, indice) => {
    const etiqueta = document.createElement('span');
    etiqueta.className = 'stats-linea-etiqueta';

    if (indice === serie.length - 1) {
      etiqueta.classList.add('actual');
    }

    etiqueta.textContent = MESES_CORTOS[item.mes];
    statsLineaMeses.append(etiqueta);
  });
}

export { renderizarLineaStats };

export function inicializarLineaEstadisticasVista({ formatearMonto: formatoMonto } = {}) {
  formatearMonto = formatoMonto;
}

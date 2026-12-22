// Estadísticas: tarjeta de banco, coordinación de gráficos/resumen, controles y eventos.

import { obtenerBancosActivos, obtenerSaldoBanco } from './bancos.js';
import { obtenerMovimientos } from './expenses.js';
import { obtenerCategorias } from './categorias.js';
import { obtenerPresupuestos, calcularPresupuestosDelMes } from './presupuestos.js';
import { obtenerMetas } from './metas.js';
import { calcularResumenMensual } from './resumen-mensual.js';
import { SVG_BANCO } from './iconos-ui.js';

import { estadoEstadisticas } from './estadisticas-comun-vista.js';
import {
  inicializarGraficosEstadisticasVista,
  renderizarDonaStats,
  renderizarPeriodoStats,
} from './estadisticas-graficos-vista.js';
import {
  inicializarLineaEstadisticasVista,
  renderizarLineaStats,
} from './estadisticas-linea-vista.js';
import {
  inicializarResumenEstadisticasVista,
  renderizarResumenMensual,
} from './estadisticas-resumen-vista.js';

let formatearMonto;
let nombreVisibleBanco;
let pintarAvatarBanco;
let logoVisibleBanco;
let renderizarPresupuestosStats;
let volverDeEstadisticas;
let inicializada = false;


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


function renderizarBancoStats(movimientos) {
  const activos = obtenerBancosActivos();
  let bancoPrincipal = '';

  for (const banco of activos) {
    if (!bancoPrincipal) {
      bancoPrincipal = banco;
      continue;
    }

    if (
      Math.round(obtenerSaldoBanco(banco) * 100) >
      Math.round(obtenerSaldoBanco(bancoPrincipal) * 100)
    ) {
      bancoPrincipal = banco;
    }
  }

  if (bancoPrincipal) {
    const nombre = nombreVisibleBanco(bancoPrincipal);
    pintarAvatarBanco(statsBancoLogo, bancoPrincipal, logoVisibleBanco(bancoPrincipal, nombre));
    statsBancoNombre.textContent = nombre;
    statsBancoNombre.title = nombre;
    statsBancoSubtitulo.textContent = 'Banco con mayor saldo';
    statsBancoMonto.textContent = formatearMonto(obtenerSaldoBanco(bancoPrincipal));
    statsBancoTarjeta.classList.remove('sin-banco');
    statsBancoMovimientos.textContent = String(
      movimientos.filter((movimiento) => movimiento.banco === bancoPrincipal).length
    );
  } else {
    statsBancoLogo.className = 'banco-avatar stats-banco-logo';
    statsBancoLogo.style.background = '';
    statsBancoLogo.innerHTML = SVG_BANCO;
    statsBancoNombre.textContent = 'Sin banco';
    statsBancoNombre.removeAttribute('title');
    statsBancoSubtitulo.textContent = 'Sin bancos activos';
    statsBancoMonto.textContent = formatearMonto(0);
    statsBancoTarjeta.classList.add('sin-banco');
    statsBancoMovimientos.textContent = '0';
  }

  statsBancoActivos.textContent = String(activos.length);
}


function actualizarControlesStats() {
  const esGasto = estadoEstadisticas.tipo === 'gasto';

  statsTipoBoton.dataset.tipo = estadoEstadisticas.tipo;
  statsTipoTexto.textContent = esGasto ? 'Gastos' : 'Ingresos';
  statsTipoBoton.setAttribute(
    'aria-label',
    `Tipo de movimiento: ${esGasto ? 'Gastos' : 'Ingresos'}. Tocar para cambiar a ${esGasto ? 'Ingresos' : 'Gastos'}`
  );

  for (const boton of statsPeriodoBotones) {
    const activo = boton.dataset.periodo === estadoEstadisticas.periodo;
    boton.classList.toggle('activa', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }

  for (const boton of statsLineaBotones) {
    const activo = boton.dataset.tipo === estadoEstadisticas.tipo;
    boton.classList.toggle('activa', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }
}


export function renderizarEstadisticas() {
  const movimientos = obtenerMovimientos();
  const ahora = new Date();
  actualizarControlesStats();
  renderizarBancoStats(movimientos);
  renderizarResumenMensual(movimientos, ahora);
  renderizarDonaStats(movimientos, ahora);
  renderizarPeriodoStats(movimientos, ahora);
  renderizarLineaStats(movimientos, ahora);
  renderizarPresupuestosStats(movimientos, ahora);
}

function registrarEventosEstadisticas() {
  statsVolver.addEventListener('click', () => {
    volverDeEstadisticas();
  });

  statsTipoBoton.addEventListener('click', () => {
    estadoEstadisticas.tipo = estadoEstadisticas.tipo === 'gasto' ? 'ingreso' : 'gasto';
    renderizarEstadisticas();
  });

  for (const boton of statsPeriodoBotones) {
    boton.addEventListener('click', () => {
      const periodo = boton.dataset.periodo === 'anio' ? 'anio' : 'mes';

      if (estadoEstadisticas.periodo === periodo) {
        return;
      }

      estadoEstadisticas.periodo = periodo;
      renderizarEstadisticas();
    });
  }

  for (const boton of statsLineaBotones) {
    boton.addEventListener('click', () => {
      const tipo = boton.dataset.tipo === 'ingreso' ? 'ingreso' : 'gasto';

      if (estadoEstadisticas.tipo === tipo) {
        return;
      }

      estadoEstadisticas.tipo = tipo;
      renderizarEstadisticas();
    });
  }
}

export function inicializarVistaEstadisticas(dependencias) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  formatearMonto = dependencias.formatearMonto;
  nombreVisibleBanco = dependencias.nombreVisibleBanco;
  pintarAvatarBanco = dependencias.pintarAvatarBanco;
  logoVisibleBanco = dependencias.logoVisibleBanco;
  renderizarPresupuestosStats = dependencias.renderizarPresupuestosStats;
  volverDeEstadisticas = dependencias.volverDeEstadisticas;

  inicializarGraficosEstadisticasVista({ formatearMonto });
  inicializarLineaEstadisticasVista({ formatearMonto });
  inicializarResumenEstadisticasVista({ formatearMonto });
  registrarEventosEstadisticas();
}

// Resumen mensual de Estadísticas.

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

function formatearDiaResumenMensual(dia, mes) {
  return `${dia} ${MESES_CORTOS[mes].toLowerCase()}`;
}

function actualizarVariacionResumenMensual(elemento, porcentaje, tipo, actualCentavos, anteriorCentavos) {
  elemento.classList.remove('resumen-variacion-favorable', 'resumen-variacion-desfavorable');

  if (porcentaje === null) {
    elemento.textContent =
      anteriorCentavos === 0 && actualCentavos > 0
        ? `Sin ${tipo === 'gasto' ? 'gastos' : 'ingresos'} el mes anterior`
        : 'Sin comparación del mes anterior';
    return;
  }

  if (porcentaje === 0) {
    elemento.textContent = 'Igual que el mes anterior';
    return;
  }

  const signo = porcentaje > 0 ? '+' : '';
  elemento.textContent = `${signo}${porcentaje} % vs. mes anterior`;
  const favorable = tipo === 'ingreso' ? porcentaje > 0 : porcentaje < 0;
  elemento.classList.add(favorable ? 'resumen-variacion-favorable' : 'resumen-variacion-desfavorable');
}

function renderizarResumenMensual(movimientos, ahora) {
  if (!resumenMensual) {
    return;
  }

  const resumen = calcularResumenMensual(movimientos, ahora);
  const { totales, anterior, comparacion } = resumen;

  resumenMensualPeriodo.textContent = `${MESES_LARGOS[resumen.mes]} ${resumen.anio}`;
  resumenMensualMovimientos.textContent = `${totales.movimientos} ${
    totales.movimientos === 1 ? 'movimiento' : 'movimientos'
  }`;

  resumenMensualBalanceMonto.textContent = formatearMonto(totales.balanceCentavos / 100);
  const estadoBalance =
    totales.balanceCentavos > 0 ? 'positivo' : totales.balanceCentavos < 0 ? 'negativo' : 'neutro';
  resumenMensualBalanceBloque.dataset.estado = estadoBalance;

  if (estadoBalance === 'negativo') {
    resumenMensualBalanceAyuda.textContent = 'Déficit del mes';
  } else if (totales.movimientos === 0) {
    resumenMensualBalanceAyuda.textContent = 'Aún no hay movimientos este mes';
  } else if (estadoBalance === 'positivo') {
    resumenMensualBalanceAyuda.textContent =
      totales.ingresosCentavos > 0 ? 'Ahorro del mes' : 'Ingresos menos gastos';
  } else {
    resumenMensualBalanceAyuda.textContent = 'Ingresos y gastos equilibrados';
  }

  resumenMensualIngresos.textContent = formatearMonto(totales.ingresosCentavos / 100);
  resumenMensualGastos.textContent = formatearMonto(totales.gastosCentavos / 100);
  actualizarVariacionResumenMensual(
    resumenMensualIngresosVariacion,
    comparacion.ingresosPorcentaje,
    'ingreso',
    totales.ingresosCentavos,
    anterior.ingresosCentavos
  );
  actualizarVariacionResumenMensual(
    resumenMensualGastosVariacion,
    comparacion.gastosPorcentaje,
    'gasto',
    totales.gastosCentavos,
    anterior.gastosCentavos
  );

  if (resumen.categoriaMayorGasto) {
    resumenMensualCategoria.textContent = resumen.categoriaMayorGasto.nombre;
    resumenMensualCategoria.title = resumen.categoriaMayorGasto.nombre;
    resumenMensualCategoriaDetalle.textContent = `${formatearMonto(
      resumen.categoriaMayorGasto.centavos / 100
    )} · ${resumen.categoriaMayorGasto.porcentaje} % de los gastos`;
  } else {
    resumenMensualCategoria.textContent = 'Sin gastos';
    resumenMensualCategoria.removeAttribute('title');
    resumenMensualCategoriaDetalle.textContent = '—';
  }

  if (resumen.diaMayorGasto) {
    resumenMensualDiaGasto.textContent = formatearDiaResumenMensual(
      resumen.diaMayorGasto.dia,
      resumen.mes
    );
    resumenMensualDiaGastoDetalle.textContent = formatearMonto(
      resumen.diaMayorGasto.centavos / 100
    );
  } else {
    resumenMensualDiaGasto.textContent = 'Sin gastos';
    resumenMensualDiaGastoDetalle.textContent = '—';
  }

  resumenMensualPromedio.textContent = formatearMonto(
    resumen.promedioDiarioGastosCentavos / 100
  );
  resumenMensualPromedioDetalle.textContent = `${resumen.diasTranscurridos} ${
    resumen.diasTranscurridos === 1 ? 'día transcurrido' : 'días transcurridos'
  }`;

  if (resumen.diaMayorActividad) {
    resumenMensualDiaActivo.textContent = formatearDiaResumenMensual(
      resumen.diaMayorActividad.dia,
      resumen.mes
    );
    const cantidad = resumen.diaMayorActividad.movimientos;
    resumenMensualDiaActivoDetalle.textContent = `${cantidad} ${
      cantidad === 1 ? 'movimiento' : 'movimientos'
    }`;
  } else {
    resumenMensualDiaActivo.textContent = 'Sin movimientos';
    resumenMensualDiaActivoDetalle.textContent = '—';
  }

  const presupuestos = calcularPresupuestosDelMes(
    movimientos,
    obtenerCategorias('gasto'),
    ahora,
    obtenerPresupuestos()
  );
  if (presupuestos.length === 0) {
    resumenMensualPresupuestosBloque.dataset.estado = 'vacio';
    resumenMensualPresupuestos.textContent = 'Sin configurar';
    resumenMensualPresupuestosDetalle.textContent = 'Configúralos en Ajustes';
  } else {
    const excedidos = presupuestos.filter((entrada) => entrada.estado === 'excedido').length;
    const enRiesgo = presupuestos.filter((entrada) => entrada.estado === 'riesgo').length;
    const cantidadCategorias = `${presupuestos.length} ${
      presupuestos.length === 1 ? 'categoría' : 'categorías'
    } con límite`;

    if (excedidos > 0) {
      resumenMensualPresupuestosBloque.dataset.estado = 'excedido';
      resumenMensualPresupuestos.textContent = `${excedidos} ${
        excedidos === 1 ? 'excedido' : 'excedidos'
      }`;
      resumenMensualPresupuestosDetalle.textContent =
        enRiesgo > 0
          ? `${enRiesgo} en riesgo · ${cantidadCategorias}`
          : cantidadCategorias;
    } else if (enRiesgo > 0) {
      resumenMensualPresupuestosBloque.dataset.estado = 'alerta';
      resumenMensualPresupuestos.textContent = `${enRiesgo} en alerta`;
      resumenMensualPresupuestosDetalle.textContent = cantidadCategorias;
    } else {
      resumenMensualPresupuestosBloque.dataset.estado = 'normal';
      resumenMensualPresupuestos.textContent = 'Al día';
      resumenMensualPresupuestosDetalle.textContent = cantidadCategorias;
    }
  }

  const metas = obtenerMetas();
  if (metas.length === 0) {
    resumenMensualMetasBloque.dataset.estado = 'vacio';
    resumenMensualMetas.textContent = 'Sin metas';
    resumenMensualMetasDetalle.textContent = 'Crea una desde Inicio';
  } else {
    const totalApartado = metas.reduce(
      (suma, meta) => suma + Math.max(0, Math.round(Number(meta.apartadoCentavos) || 0)),
      0
    );
    const completadas = metas.filter(
      (meta) =>
        Number(meta.objetivoCentavos) > 0 && Number(meta.apartadoCentavos) >= Number(meta.objetivoCentavos)
    ).length;
    resumenMensualMetasBloque.dataset.estado = 'normal';
    resumenMensualMetas.textContent = `${formatearMonto(totalApartado / 100)} apartados`;
    resumenMensualMetasDetalle.textContent = `${metas.length} ${
      metas.length === 1 ? 'meta' : 'metas'
    } · ${completadas} ${completadas === 1 ? 'completada' : 'completadas'}`;
  }
}

export { renderizarResumenMensual };

export function inicializarResumenEstadisticasVista({ formatearMonto: formatoMonto } = {}) {
  formatearMonto = formatoMonto;
}

/**
 * Resumen mensual de finanzas.
 * Cálculos puros sobre los movimientos guardados; no persiste datos.
 */

const TIPOS_VALIDOS = new Set(['gasto', 'ingreso']);

function centavosDeMovimiento(movimiento) {
  const monto = Number(movimiento && movimiento.monto);
  if (!Number.isFinite(monto) || monto <= 0) return 0;
  return Math.round(monto * 100);
}

function fechaDeMovimiento(movimiento) {
  if (!movimiento || typeof movimiento !== 'object') return null;
  const fecha = new Date(movimiento.fecha);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function normalizarFechaReferencia(fechaReferencia) {
  const fecha =
    fechaReferencia instanceof Date ? new Date(fechaReferencia.getTime()) : new Date(fechaReferencia);
  return Number.isNaN(fecha.getTime()) ? new Date() : fecha;
}

function contarDiasDelMes(anio, mes) {
  return new Date(anio, mes + 1, 0).getDate();
}

function fechaIsoLocal(anio, mes, dia) {
  return `${anio}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function calcularVariacionPorcentual(actualCentavos, anteriorCentavos) {
  const actual = Math.max(0, Math.round(Number(actualCentavos) || 0));
  const anterior = Math.max(0, Math.round(Number(anteriorCentavos) || 0));
  if (anterior === 0) return null;
  const resultado = Math.round(((actual - anterior) / anterior) * 100);
  return resultado === 0 ? 0 : resultado;
}

function buscarDiaMaximo(mapa, campoValor, anio, mes) {
  let mejor = null;

  for (const [dia, valor] of mapa.entries()) {
    if (
      !mejor ||
      valor > mejor[campoValor] ||
      (valor === mejor[campoValor] && dia < mejor.dia)
    ) {
      mejor = { dia, [campoValor]: valor };
    }
  }

  if (!mejor) return null;
  return {
    dia: mejor.dia,
    fecha: fechaIsoLocal(anio, mes, mejor.dia),
    [campoValor]: mejor[campoValor],
  };
}

export function calcularResumenMensual(movimientos = [], fechaReferencia = new Date()) {
  const lista = Array.isArray(movimientos) ? movimientos : [];
  const referencia = normalizarFechaReferencia(fechaReferencia);
  const anio = referencia.getFullYear();
  const mes = referencia.getMonth();

  const anteriorReferencia = new Date(anio, mes - 1, 1, 12);
  const anioAnterior = anteriorReferencia.getFullYear();
  const mesAnterior = anteriorReferencia.getMonth();

  const diasDelMes = contarDiasDelMes(anio, mes);
  const diasTranscurridos = Math.min(diasDelMes, Math.max(1, referencia.getDate()));

  const totales = {
    ingresosCentavos: 0,
    gastosCentavos: 0,
    balanceCentavos: 0,
    movimientos: 0,
  };
  const anterior = {
    ingresosCentavos: 0,
    gastosCentavos: 0,
    balanceCentavos: 0,
    movimientos: 0,
  };

  const categoriasGasto = new Map();
  const gastoPorDia = new Map();
  const actividadPorDia = new Map();

  for (const movimiento of lista) {
    if (!movimiento || typeof movimiento !== 'object') continue;
    const tipo = movimiento.tipo;
    if (!TIPOS_VALIDOS.has(tipo)) continue;

    const fecha = fechaDeMovimiento(movimiento);
    if (!fecha) continue;

    const anioMovimiento = fecha.getFullYear();
    const mesMovimiento = fecha.getMonth();
    const centavos = centavosDeMovimiento(movimiento);
    const esMesActual = anioMovimiento === anio && mesMovimiento === mes;
    const esMesAnterior = anioMovimiento === anioAnterior && mesMovimiento === mesAnterior;

    if (!esMesActual && !esMesAnterior) continue;

    const destino = esMesActual ? totales : anterior;
    destino.movimientos += 1;

    if (centavos > 0) {
      if (tipo === 'ingreso') {
        destino.ingresosCentavos += centavos;
      } else {
        destino.gastosCentavos += centavos;
      }
    }

    if (!esMesActual) continue;

    const dia = fecha.getDate();
    actividadPorDia.set(dia, (actividadPorDia.get(dia) || 0) + 1);

    if (tipo === 'gasto' && centavos > 0) {
      const nombreCategoria =
        typeof movimiento.categoria === 'string' && movimiento.categoria.trim()
          ? movimiento.categoria.trim()
          : 'Sin categoría';
      categoriasGasto.set(nombreCategoria, (categoriasGasto.get(nombreCategoria) || 0) + centavos);
      gastoPorDia.set(dia, (gastoPorDia.get(dia) || 0) + centavos);
    }
  }

  totales.balanceCentavos = totales.ingresosCentavos - totales.gastosCentavos;
  anterior.balanceCentavos = anterior.ingresosCentavos - anterior.gastosCentavos;

  let categoriaMayorGasto = null;
  for (const [nombre, centavos] of categoriasGasto.entries()) {
    if (
      !categoriaMayorGasto ||
      centavos > categoriaMayorGasto.centavos ||
      (centavos === categoriaMayorGasto.centavos &&
        nombre.localeCompare(categoriaMayorGasto.nombre, 'es', { sensitivity: 'base' }) < 0)
    ) {
      categoriaMayorGasto = { nombre, centavos };
    }
  }

  if (categoriaMayorGasto) {
    categoriaMayorGasto.porcentaje =
      totales.gastosCentavos > 0
        ? Math.round((categoriaMayorGasto.centavos / totales.gastosCentavos) * 100)
        : 0;
  }

  return {
    anio,
    mes,
    diasDelMes,
    diasTranscurridos,
    totales,
    anterior,
    comparacion: {
      ingresosPorcentaje: calcularVariacionPorcentual(
        totales.ingresosCentavos,
        anterior.ingresosCentavos
      ),
      gastosPorcentaje: calcularVariacionPorcentual(
        totales.gastosCentavos,
        anterior.gastosCentavos
      ),
    },
    promedioDiarioGastosCentavos: Math.round(totales.gastosCentavos / diasTranscurridos),
    categoriaMayorGasto,
    diaMayorGasto: buscarDiaMaximo(gastoPorDia, 'centavos', anio, mes),
    diaMayorActividad: buscarDiaMaximo(actividadPorDia, 'movimientos', anio, mes),
  };
}

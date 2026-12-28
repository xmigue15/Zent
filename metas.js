/**
 * Metas de ahorro (apartados) con aportes por banco.
 * Cada meta es global y puede tener dinero apartado desde varios bancos.
 * El dinero apartado sigue formando parte del saldo total del banco,
 * pero se descuenta del saldo disponible para gastar.
 * Persistencia: localStorage en una clave propia.
 *
 * Fechas en metas-fechas.js; reglas/validaciones en metas-reglas.js.
 */

import { obtenerBancosActivos, obtenerSaldoBanco } from './bancos.js';
import {
  LIMITE_MONTO_META,
  MAX_NOMBRE_META,
  ICONO_META_PREDETERMINADO,
  totalAportesCentavos,
  sanitizarMeta,
  conApartado,
  serializarMeta,
  validarNombreMeta,
  validarIconoMeta,
  validarObjetivoMeta,
  validarMontoAporte,
  esMetaValidaParaRespaldo,
  normalizarBancoMeta,
} from './metas-reglas.js';
import {
  parsearFechaISO,
  normalizarFechaLimiteOpcional,
  validarFechaLimiteMeta,
  formatearFechaLimiteMeta,
} from './metas-fechas.js';
import { respaldarDatoDanado } from './datos-danados.js';

export {
  LIMITE_MONTO_META,
  MAX_NOMBRE_META,
  ICONO_META_PREDETERMINADO,
  esMetaValidaParaRespaldo,
  validarFechaLimiteMeta,
  formatearFechaLimiteMeta,
};

export const STORAGE_KEY_METAS = 'metas.v1';

function generarIdMeta() {
  return `meta-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function calcularAporteSugeridoMeta(meta, fechaReferencia = new Date()) {
  const fechaLimite = normalizarFechaLimiteOpcional(meta ? meta.fechaLimite : '');
  const fechaParseada = parsearFechaISO(fechaLimite);

  if (!fechaParseada) {
    return null;
  }

  const fecha =
    fechaReferencia instanceof Date && !Number.isNaN(fechaReferencia.getTime())
      ? fechaReferencia
      : new Date();
  const hoyMs = Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  const diasRestantes = Math.round((fechaParseada.ms - hoyMs) / 86400000);
  const apartadoCentavos = Array.isArray(meta.aportes)
    ? totalAportesCentavos(meta.aportes)
    : Number(meta.apartadoCentavos) || 0;
  const faltanteCentavos = Math.max(0, Number(meta.objetivoCentavos) - apartadoCentavos);
  const completada = faltanteCentavos <= 0;
  const vencida = !completada && diasRestantes < 0;
  let aporteMensualCentavos = 0;
  let aporteSemanalCentavos = 0;

  if (!completada && !vencida) {
    const dias = Math.max(0, diasRestantes);
    const meses = Math.max(1, Math.ceil(dias / 30));
    const semanas = Math.max(1, Math.ceil(dias / 7));
    aporteMensualCentavos = Math.ceil(faltanteCentavos / meses);
    aporteSemanalCentavos = Math.ceil(faltanteCentavos / semanas);
  }

  return {
    fechaLimite,
    fechaLimiteTexto: formatearFechaLimiteMeta(fechaLimite),
    diasRestantes,
    completada,
    vencida,
    faltanteCentavos,
    aporteMensualCentavos,
    aporteSemanalCentavos,
  };
}

function escribirMetas(metas) {
  try {
    if (!metas.length) {
      localStorage.removeItem(STORAGE_KEY_METAS);
    } else {
      localStorage.setItem(STORAGE_KEY_METAS, JSON.stringify(metas.map(serializarMeta)));
    }
  } catch (error) {
    throw new Error('No se pudieron guardar las metas de ahorro en este dispositivo.');
  }
}

function leerMetas() {
  let crudo = null;

  try {
    crudo = localStorage.getItem(STORAGE_KEY_METAS);
    if (!crudo) {
      return [];
    }
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos)) {
      respaldarDatoDanado(STORAGE_KEY_METAS, crudo);
      return [];
    }
    const ids = new Set();
    const metas = [];
    let necesitaMigracion = false;
    for (const dato of datos) {
      if (dato && typeof dato === 'object' && !Array.isArray(dato.aportes)) {
        necesitaMigracion = true;
      }
      if (dato && typeof dato === 'object' && !('fechaLimite' in dato)) {
        necesitaMigracion = true;
      }
      const meta = sanitizarMeta(dato);
      if (meta && !ids.has(meta.id)) {
        ids.add(meta.id);
        metas.push(meta);
      }
    }
    if (necesitaMigracion) {
      try {
        escribirMetas(metas);
      } catch (error) {
        // Si no se puede persistir la migración, se sigue usando el formato normalizado en memoria.
      }
    }
    if (metas.length !== datos.length) {
      respaldarDatoDanado(STORAGE_KEY_METAS, crudo);
    }
    return metas;
  } catch (error) {
    if (crudo) respaldarDatoDanado(STORAGE_KEY_METAS, crudo);
    return [];
  }
}

export function obtenerMetas() {
  return leerMetas().map(conApartado);
}

export function obtenerMeta(id) {
  if (typeof id !== 'string' || !id) {
    return null;
  }
  const meta = leerMetas().find((item) => item.id === id);
  return conApartado(meta);
}

export function obtenerAporteMetaBanco(meta, banco) {
  const bancoNormalizado = normalizarBancoMeta(banco);
  if (!meta || !bancoNormalizado || !Array.isArray(meta.aportes)) {
    return 0;
  }
  const aporte = meta.aportes.find((item) => item.banco === bancoNormalizado);
  return aporte ? aporte.montoCentavos : 0;
}

export function obtenerMetasBanco(banco) {
  const bancoNormalizado = normalizarBancoMeta(banco);
  if (!bancoNormalizado) {
    return [];
  }
  return leerMetas()
    .filter((meta) =>
      meta.aportes.some((aporte) => aporte.banco === bancoNormalizado && aporte.montoCentavos > 0)
    )
    .map(conApartado);
}

export function totalApartadoCentavosBanco(banco) {
  const bancoNormalizado = normalizarBancoMeta(banco);
  if (!bancoNormalizado) {
    return 0;
  }
  return leerMetas().reduce(
    (total, meta) =>
      total +
      meta.aportes
        .filter((aporte) => aporte.banco === bancoNormalizado)
        .reduce((suma, aporte) => suma + aporte.montoCentavos, 0),
    0
  );
}

export function saldoDisponibleCentavosBanco(banco) {
  const saldoCentavos = Math.round(obtenerSaldoBanco(banco) * 100);
  return Math.max(0, saldoCentavos - totalApartadoCentavosBanco(banco));
}

export function porcentajeMeta(meta) {
  if (!meta || !meta.objetivoCentavos) {
    return 0;
  }
  const apartado = Array.isArray(meta.aportes)
    ? totalAportesCentavos(meta.aportes)
    : Number(meta.apartadoCentavos) || 0;
  const porcentaje = (apartado / meta.objetivoCentavos) * 100;
  return Math.max(0, Math.min(100, Math.round(porcentaje)));
}

export function crearMeta({ nombre, icono, objetivoCentavos, fechaLimite = '' } = {}) {
  const metas = leerMetas();
  const nombreLimpio = validarNombreMeta(nombre, metas);
  const iconoValido = validarIconoMeta(icono);
  const objetivo = validarObjetivoMeta(objetivoCentavos);

  const nuevaMeta = {
    id: generarIdMeta(),
    nombre: nombreLimpio,
    icono: iconoValido,
    objetivoCentavos: objetivo,
    fechaLimite: validarFechaLimiteMeta(fechaLimite),
    aportes: [],
  };

  escribirMetas([nuevaMeta, ...metas]);
  return conApartado(nuevaMeta);
}

export function actualizarMeta(id, { nombre, icono, objetivoCentavos, fechaLimite } = {}) {
  if (typeof id !== 'string' || !id) {
    throw new Error('La meta no es válida.');
  }
  const metas = leerMetas();
  const indice = metas.findIndex((meta) => meta.id === id);
  if (indice === -1) {
    throw new Error('La meta ya no existe.');
  }

  const metaActual = metas[indice];
  const nombreLimpio = validarNombreMeta(nombre, metas, id);
  const iconoValido = validarIconoMeta(icono, metaActual.icono);
  const objetivo = validarObjetivoMeta(objetivoCentavos);

  if (objetivo < totalAportesCentavos(metaActual.aportes)) {
    throw new Error('El objetivo no puede ser menor que lo que ya tienes apartado.');
  }

  const fechaLimiteValida =
    fechaLimite === undefined ? metaActual.fechaLimite || '' : validarFechaLimiteMeta(fechaLimite);

  const actualizada = {
    ...metaActual,
    nombre: nombreLimpio,
    icono: iconoValido,
    objetivoCentavos: objetivo,
    fechaLimite: fechaLimiteValida,
  };
  metas[indice] = actualizada;
  escribirMetas(metas);
  return conApartado(actualizada);
}

export function eliminarMeta(id) {
  if (typeof id !== 'string' || !id) {
    return false;
  }
  const metas = leerMetas();
  const restantes = metas.filter((meta) => meta.id !== id);
  if (restantes.length === metas.length) {
    return false;
  }
  escribirMetas(restantes);
  return true;
}

export function eliminarAportesBanco(banco) {
  const bancoNormalizado = normalizarBancoMeta(banco);
  if (!bancoNormalizado) {
    return 0;
  }
  const metas = leerMetas();
  let liberadoCentavos = 0;
  let cambio = false;

  const actualizadas = metas.map((meta) => {
    if (!meta.aportes.some((aporte) => aporte.banco === bancoNormalizado)) {
      return meta;
    }
    cambio = true;
    const aportesRestantes = [];
    for (const aporte of meta.aportes) {
      if (aporte.banco === bancoNormalizado) {
        liberadoCentavos += aporte.montoCentavos;
      } else {
        aportesRestantes.push(aporte);
      }
    }
    return { ...meta, aportes: aportesRestantes };
  });

  if (cambio) {
    escribirMetas(actualizadas);
  }
  return liberadoCentavos;
}

export function agregarApartadoMeta(id, banco, montoCentavos) {
  validarMontoAporte(montoCentavos);
  const bancoNormalizado = normalizarBancoMeta(banco);
  if (!bancoNormalizado || !obtenerBancosActivos().includes(bancoNormalizado)) {
    throw new Error('Selecciona un banco válido.');
  }
  const metas = leerMetas();
  const indice = metas.findIndex((meta) => meta.id === id);
  if (indice === -1) {
    throw new Error('La meta ya no existe.');
  }
  const meta = metas[indice];
  const totalApartado = totalAportesCentavos(meta.aportes);
  const faltante = meta.objetivoCentavos - totalApartado;
  if (faltante <= 0) {
    throw new Error('Esta meta ya está completada.');
  }
  if (montoCentavos > faltante) {
    throw new Error('Ese monto supera lo que falta para completar la meta.');
  }
  const disponible = saldoDisponibleCentavosBanco(bancoNormalizado);
  if (montoCentavos > disponible) {
    throw new Error('No puedes apartar más de tu saldo disponible.');
  }

  const aportes = meta.aportes.map((aporte) => ({ ...aporte }));
  const existente = aportes.find((aporte) => aporte.banco === bancoNormalizado);
  if (existente) {
    existente.montoCentavos += montoCentavos;
  } else {
    aportes.push({ banco: bancoNormalizado, montoCentavos });
  }

  metas[indice] = { ...meta, aportes };
  escribirMetas(metas);
  return conApartado(metas[indice]);
}

export function retirarApartadoMeta(id, banco, montoCentavos) {
  validarMontoAporte(montoCentavos);
  const bancoNormalizado = normalizarBancoMeta(banco);
  if (!bancoNormalizado) {
    throw new Error('Selecciona un banco válido.');
  }
  const metas = leerMetas();
  const indice = metas.findIndex((meta) => meta.id === id);
  if (indice === -1) {
    throw new Error('La meta ya no existe.');
  }
  const meta = metas[indice];
  const aporte = meta.aportes.find((item) => item.banco === bancoNormalizado);
  if (!aporte || montoCentavos > aporte.montoCentavos) {
    throw new Error('No puedes devolver más de lo que tienes apartado desde ese banco en esta meta.');
  }

  const aportes = meta.aportes
    .map((item) =>
      item.banco === bancoNormalizado
        ? { ...item, montoCentavos: item.montoCentavos - montoCentavos }
        : { ...item }
    )
    .filter((item) => item.montoCentavos > 0);

  metas[indice] = { ...meta, aportes };
  escribirMetas(metas);
  return conApartado(metas[indice]);
}

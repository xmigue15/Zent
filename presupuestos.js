/**
 * Presupuestos mensuales por categoría de gasto.
 * Persistencia: localStorage en una clave propia, independiente de los movimientos.
 * Sin interfaz.
 */

import { respaldarDatoDanado } from './datos-danados.js';
import { LIMITE_MONTO, LIMITE_MONTO_CENTAVOS, aCentavos } from './dinero.js';

export const STORAGE_KEY_PRESUPUESTOS = 'presupuestos.v1';
export const LIMITE_MONTO_PRESUPUESTO = LIMITE_MONTO;
export const UMBRAL_RIESGO_PRESUPUESTO = 0.8;

function normalizarTexto(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function claveCategoriaPresupuesto(categoria) {
  return normalizarTexto(categoria);
}

// Convierte un límite en pesos a centavos enteros; devuelve 0 si no es válido.
function limiteACentavos(valor) {
  const numero = typeof valor === 'number' ? valor : Number(valor);

  if (!Number.isFinite(numero) || numero <= 0) {
    return 0;
  }

  const centavos = aCentavos(numero);
  if (centavos <= 0 || centavos > LIMITE_MONTO_CENTAVOS) {
    return 0;
  }

  return centavos;
}

// Forma interna: { categoria, limiteCentavos }. Acepta el formato anterior ({ categoria, limite } en pesos).
function normalizarEntrada(item) {
  if (!item || typeof item !== 'object') {
    return null;
  }

  const categoria =
    typeof item.categoria === 'string' ? claveCategoriaPresupuesto(item.categoria) : '';
  if (!categoria) {
    return null;
  }

  let limiteCentavos = 0;
  if (item.limiteCentavos !== undefined) {
    if (
      Number.isSafeInteger(item.limiteCentavos) &&
      item.limiteCentavos > 0 &&
      item.limiteCentavos <= LIMITE_MONTO_CENTAVOS
    ) {
      limiteCentavos = item.limiteCentavos;
    }
  } else {
    limiteCentavos = limiteACentavos(item.limite);
  }

  if (!limiteCentavos) {
    return null;
  }

  return { categoria, limiteCentavos };
}

function aPresupuestoPublico(entrada) {
  return { categoria: entrada.categoria, limite: entrada.limiteCentavos / 100 };
}

function leerPresupuestos() {
  const crudo = localStorage.getItem(STORAGE_KEY_PRESUPUESTOS);
  if (!crudo) return [];

  let datos = null;
  try {
    datos = JSON.parse(crudo);
  } catch {
    datos = null;
  }

  if (!Array.isArray(datos)) {
    respaldarDatoDanado(STORAGE_KEY_PRESUPUESTOS, crudo);
    return [];
  }

  const mapa = new Map();
  try {
    for (const item of datos) {
      const entrada = normalizarEntrada(item);
      if (entrada) {
        mapa.set(entrada.categoria, entrada);
      }
    }
  } catch {
    respaldarDatoDanado(STORAGE_KEY_PRESUPUESTOS, crudo);
    return [];
  }

  const presupuestos = Array.from(mapa.values());
  const huboDescarte = presupuestos.length !== datos.length;
  if (huboDescarte) {
    respaldarDatoDanado(STORAGE_KEY_PRESUPUESTOS, crudo);
  }

  const necesitaMigracion = datos.some(
    (dato) =>
      dato &&
      typeof dato === 'object' &&
      (!Number.isSafeInteger(dato.limiteCentavos) ||
        Object.prototype.hasOwnProperty.call(dato, 'limite'))
  );

  if (necesitaMigracion && !huboDescarte) {
    try {
      escribirPresupuestos(presupuestos);
    } catch (error) {
      console.warn('Zent: no se pudieron migrar los presupuestos al formato en centavos.', error);
    }
  }

  return presupuestos;
}

function escribirPresupuestos(presupuestos) {
  if (presupuestos.length === 0) {
    localStorage.removeItem(STORAGE_KEY_PRESUPUESTOS);
    return;
  }

  localStorage.setItem(STORAGE_KEY_PRESUPUESTOS, JSON.stringify(presupuestos));
}

/**
 * Devuelve los límites mensuales configurados.
 * @returns {Array<{categoria: string, limite: number}>}
 */
export function obtenerPresupuestos() {
  return leerPresupuestos().map(aPresupuestoPublico);
}

/**
 * Reemplaza todos los presupuestos configurados.
 * @param {Array<{categoria: string, limite: number}>} presupuestos
 * @returns {Array<{categoria: string, limite: number}>}
 */
export function guardarPresupuestos(presupuestos) {
  if (!Array.isArray(presupuestos)) {
    throw new Error('Los presupuestos no son válidos.');
  }

  const mapa = new Map();

  for (const item of presupuestos) {
    if (!item || typeof item !== 'object') {
      throw new Error('Los presupuestos no son válidos.');
    }

    const categoria =
      typeof item.categoria === 'string' ? claveCategoriaPresupuesto(item.categoria) : '';
    if (!categoria) {
      throw new Error('La categoría del presupuesto no es válida.');
    }

    let limiteCentavos = 0;
    if (item.limiteCentavos !== undefined) {
      if (
        Number.isSafeInteger(item.limiteCentavos) &&
        item.limiteCentavos > 0 &&
        item.limiteCentavos <= LIMITE_MONTO_CENTAVOS
      ) {
        limiteCentavos = item.limiteCentavos;
      }
    } else {
      limiteCentavos = limiteACentavos(item.limite);
    }

    if (!limiteCentavos) {
      throw new Error('El límite del presupuesto debe ser mayor que cero.');
    }

    mapa.set(categoria, { categoria, limiteCentavos });
  }

  const resultado = Array.from(mapa.values());

  try {
    escribirPresupuestos(resultado);
  } catch (error) {
    throw new Error('No se pudo guardar los presupuestos en este dispositivo.');
  }

  return resultado.map(aPresupuestoPublico);
}

/**
 * Devuelve el límite mensual de una categoría o 0 si no tiene presupuesto.
 * @param {string} categoria Nombre de la categoría.
 * @param {Array<{categoria: string, limite: number}>} [presupuestos]
 * @returns {number}
 */
export function obtenerLimitePresupuesto(categoria, presupuestos = leerPresupuestos()) {
  const clave = claveCategoriaPresupuesto(categoria);
  if (!clave) return 0;

  const entrada = (Array.isArray(presupuestos) ? presupuestos : []).find(
    (item) => item && item.categoria === clave
  );
  if (!entrada) return 0;

  // Acepta entradas internas ({ limiteCentavos }) y públicas ({ limite } en pesos).
  if (Number.isSafeInteger(entrada.limiteCentavos)) {
    return entrada.limiteCentavos / 100;
  }

  const limite = Number(entrada.limite);
  return Number.isFinite(limite) ? limite : 0;
}

/**
 * Elimina el presupuesto asociado a una categoría (por nombre).
 * @param {string} categoria
 */
export function eliminarPresupuestoCategoria(categoria) {
  const clave = claveCategoriaPresupuesto(categoria);
  if (!clave) return;

  const actuales = leerPresupuestos();
  const restantes = actuales.filter((entrada) => entrada.categoria !== clave);
  if (restantes.length === actuales.length) return;

  try {
    escribirPresupuestos(restantes);
  } catch (error) {
    throw new Error('No se pudo actualizar el presupuesto de la categoría.');
  }
}

/**
 * Migra el presupuesto al renombrar una categoría de gasto.
 * @param {string} nombreAnterior
 * @param {string} nombreNuevo
 */
export function migrarPresupuestoCategoria(nombreAnterior, nombreNuevo) {
  const anterior = claveCategoriaPresupuesto(nombreAnterior);
  const nuevo = claveCategoriaPresupuesto(nombreNuevo);
  if (!anterior || !nuevo || anterior === nuevo) return;

  const actuales = leerPresupuestos();
  const entradaAnterior = actuales.find((entrada) => entrada.categoria === anterior);
  if (!entradaAnterior) return;

  const restantes = actuales.filter(
    (entrada) => entrada.categoria !== anterior && entrada.categoria !== nuevo
  );
  restantes.push({ categoria: nuevo, limiteCentavos: entradaAnterior.limiteCentavos });

  try {
    escribirPresupuestos(restantes);
  } catch (error) {
    throw new Error('No se pudo actualizar el presupuesto de la categoría.');
  }
}

function centavosDeMonto(monto) {
  const numero = Number(monto);
  if (!Number.isFinite(numero) || numero <= 0) return 0;
  return aCentavos(numero);
}

/**
 * Calcula el estado de los presupuestos con los gastos del mes de `fecha`.
 * Solo cuenta gastos del mes y categorías de gasto existentes.
 * @param {Array<object>} movimientos
 * @param {Array<{id: string, nombre: string, icono: string, tipo: string}>} categoriasGasto
 * @param {Date} [fecha]
 * @param {Array<{categoria: string, limite: number}>} [presupuestos]
 * @returns {Array<object>} Ordenados de mayor a menor porcentaje de uso.
 */
export function calcularPresupuestosDelMes(
  movimientos,
  categoriasGasto,
  fecha = new Date(),
  presupuestos = leerPresupuestos()
) {
  const anio = fecha.getFullYear();
  const mes = fecha.getMonth();
  const limitesPorCategoria = new Map();

  for (const entrada of presupuestos) {
    if (!entrada || typeof entrada !== 'object') continue;
    const clave = claveCategoriaPresupuesto(entrada.categoria);
    const limiteCentavos = Number.isSafeInteger(entrada.limiteCentavos)
      ? entrada.limiteCentavos
      : centavosDeMonto(entrada.limite);
    if (clave && limiteCentavos > 0 && !limitesPorCategoria.has(clave)) {
      limitesPorCategoria.set(clave, limiteCentavos);
    }
  }

  const categoriasConLimite = [];
  const clavesUsadas = new Set();

  for (const categoria of Array.isArray(categoriasGasto) ? categoriasGasto : []) {
    const clave = claveCategoriaPresupuesto(categoria.nombre);
    if (!clave || !limitesPorCategoria.has(clave) || clavesUsadas.has(clave)) {
      continue;
    }

    clavesUsadas.add(clave);
    categoriasConLimite.push({
      id: categoria.id,
      nombre: categoria.nombre,
      icono: categoria.icono,
      clave,
      limiteCentavos: limitesPorCategoria.get(clave),
    });
  }

  if (categoriasConLimite.length === 0) {
    return [];
  }

  const gastadoPorClave = new Map();
  for (const movimiento of Array.isArray(movimientos) ? movimientos : []) {
    if (!movimiento || movimiento.tipo !== 'gasto') continue;

    const fechaMovimiento = new Date(movimiento.fecha);
    if (
      Number.isNaN(fechaMovimiento.getTime()) ||
      fechaMovimiento.getFullYear() !== anio ||
      fechaMovimiento.getMonth() !== mes
    ) {
      continue;
    }

    const clave = claveCategoriaPresupuesto(movimiento.categoria);
    if (!clave || !limitesPorCategoria.has(clave)) continue;

    const montoCentavos = Number.isSafeInteger(movimiento.montoCentavos)
      ? movimiento.montoCentavos
      : centavosDeMonto(movimiento.monto);
    if (montoCentavos > 0) {
      gastadoPorClave.set(clave, (gastadoPorClave.get(clave) || 0) + montoCentavos);
    }
  }

  const resultado = categoriasConLimite.map((categoria) => {
    const gastadoCentavos = gastadoPorClave.get(categoria.clave) || 0;
    const ratio = gastadoCentavos / categoria.limiteCentavos;
    let estado = 'normal';

    if (ratio >= 1) {
      estado = 'excedido';
    } else if (ratio >= UMBRAL_RIESGO_PRESUPUESTO) {
      estado = 'riesgo';
    }

    return {
      id: categoria.id,
      nombre: categoria.nombre,
      icono: categoria.icono,
      clave: categoria.clave,
      limiteCentavos: categoria.limiteCentavos,
      gastadoCentavos,
      restanteCentavos: categoria.limiteCentavos - gastadoCentavos,
      excesoCentavos: Math.max(0, gastadoCentavos - categoria.limiteCentavos),
      porcentaje: Math.round(ratio * 100),
      porcentajeExacto: ratio * 100,
      estado,
    };
  });

  resultado.sort(
    (a, b) =>
      b.porcentajeExacto - a.porcentajeExacto ||
      b.gastadoCentavos - a.gastadoCentavos ||
      a.nombre.localeCompare(b.nombre, 'es')
  );

  return resultado;
}

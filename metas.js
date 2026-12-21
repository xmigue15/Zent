/**
 * Metas de ahorro (apartados) con aportes por banco.
 * Cada meta es global y puede tener dinero apartado desde varios bancos.
 * El dinero apartado sigue formando parte del saldo total del banco,
 * pero se descuenta del saldo disponible para gastar.
 * Persistencia: localStorage en una clave propia.
 */

import { normalizarBanco, obtenerBancosActivos, obtenerSaldoBanco } from './bancos.js';
import { obtenerIcono } from './iconos.js';

export const STORAGE_KEY_METAS = 'metas.v1';
export const LIMITE_MONTO_META = 900_000_000;
export const MAX_NOMBRE_META = 30;
export const ICONO_META_PREDETERMINADO = 'piggy-bank';

const LIMITE_CENTAVOS = LIMITE_MONTO_META * 100;

function normalizarTextoMeta(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarNombreMeta(nombre) {
  return String(nombre ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function generarIdMeta() {
  return `meta-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function esEntero(valor) {
  return typeof valor === 'number' && Number.isFinite(valor) && Number.isInteger(valor);
}

function normalizarBancoMeta(banco) {
  if (typeof banco !== 'string' || !banco.trim()) {
    return '';
  }
  return normalizarBanco(banco) || '';
}

function totalAportesCentavos(aportes) {
  if (!Array.isArray(aportes)) {
    return 0;
  }
  return aportes.reduce(
    (total, aporte) =>
      total +
      (aporte && typeof aporte === 'object' && esEntero(aporte.montoCentavos) && aporte.montoCentavos > 0
        ? aporte.montoCentavos
        : 0),
    0
  );
}

function sanitizarAportes(aportesCrudos, objetivoCentavos) {
  const porBanco = new Map();

  for (const aporte of aportesCrudos) {
    if (!aporte || typeof aporte !== 'object' || Array.isArray(aporte)) {
      continue;
    }
    const banco = normalizarBancoMeta(aporte.banco);
    const monto = aporte.montoCentavos;
    if (!banco || !esEntero(monto) || monto <= 0) {
      continue;
    }
    porBanco.set(banco, (porBanco.get(banco) || 0) + monto);
  }

  const aportes = [];
  let restante = objetivoCentavos;
  for (const [banco, monto] of porBanco) {
    if (restante <= 0) {
      break;
    }
    const asignado = Math.min(monto, restante);
    if (asignado > 0) {
      aportes.push({ banco, montoCentavos: asignado });
      restante -= asignado;
    }
  }
  return aportes;
}


function parsearFechaISO(valor) {
  if (typeof valor !== 'string') {
    return null;
  }

  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor.trim());

  if (!coincidencia) {
    return null;
  }

  const anio = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);
  const dia = Number(coincidencia[3]);

  if (anio < 1900 || anio > 9999 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return null;
  }

  const fecha = new Date(Date.UTC(anio, mes - 1, dia));

  if (
    fecha.getUTCFullYear() !== anio ||
    fecha.getUTCMonth() !== mes - 1 ||
    fecha.getUTCDate() !== dia
  ) {
    return null;
  }

  return { anio, mes, dia, ms: fecha.getTime() };
}

function normalizarFechaLimiteOpcional(valor) {
  const fecha = parsearFechaISO(valor);

  if (!fecha) {
    return '';
  }

  return `${fecha.anio}-${String(fecha.mes).padStart(2, '0')}-${String(fecha.dia).padStart(2, '0')}`;
}

export function validarFechaLimiteMeta(valor) {
  if (valor === undefined || valor === null) {
    return '';
  }

  if (typeof valor !== 'string') {
    throw new Error('Elige una fecha límite válida.');
  }

  const texto = valor.trim();

  if (!texto) {
    return '';
  }

  const fecha = parsearFechaISO(texto);

  if (!fecha) {
    throw new Error('Elige una fecha límite válida.');
  }

  return normalizarFechaLimiteOpcional(texto);
}

export function formatearFechaLimiteMeta(valor) {
  const fecha = parsearFechaISO(valor);

  if (!fecha) {
    return '';
  }

  return `${String(fecha.dia).padStart(2, '0')}/${String(fecha.mes).padStart(2, '0')}/${fecha.anio}`;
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

function sanitizarMeta(meta) {
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) {
    return null;
  }

  const id = typeof meta.id === 'string' ? meta.id.trim() : '';
  const nombre = normalizarNombreMeta(meta.nombre);
  const icono = typeof meta.icono === 'string' && obtenerIcono(meta.icono)
    ? meta.icono
    : ICONO_META_PREDETERMINADO;
  const objetivoCentavos = Number(meta.objetivoCentavos);

  if (!id || !nombre || nombre.length > MAX_NOMBRE_META) {
    return null;
  }
  if (!esEntero(objetivoCentavos) || objetivoCentavos <= 0 || objetivoCentavos > LIMITE_CENTAVOS) {
    return null;
  }

  let aportes = [];
  if (Array.isArray(meta.aportes)) {
    aportes = sanitizarAportes(meta.aportes, objetivoCentavos);
  } else {
    // Formato anterior: la meta pertenecía a un solo banco.
    const banco = normalizarBancoMeta(meta.banco);
    const apartado = Number(meta.apartadoCentavos);
    if (banco && esEntero(apartado) && apartado > 0) {
      aportes = sanitizarAportes([{ banco, montoCentavos: apartado }], objetivoCentavos);
    }
  }

  const fechaLimite = normalizarFechaLimiteOpcional(meta.fechaLimite);

  return {
    id,
    nombre,
    icono,
    objetivoCentavos,
    fechaLimite,
    aportes,
  };
}

function conApartado(meta) {
  if (!meta) {
    return null;
  }
  const aportes = Array.isArray(meta.aportes)
    ? meta.aportes.map((aporte) => ({ ...aporte }))
    : [];
  return {
    id: meta.id,
    nombre: meta.nombre,
    icono: meta.icono,
    objetivoCentavos: meta.objetivoCentavos,
    fechaLimite: meta.fechaLimite || '',
    aportes,
    apartadoCentavos: totalAportesCentavos(aportes),
  };
}

function serializarMeta(meta) {
  return {
    id: meta.id,
    nombre: meta.nombre,
    icono: meta.icono,
    objetivoCentavos: meta.objetivoCentavos,
    fechaLimite: meta.fechaLimite || '',
    aportes: Array.isArray(meta.aportes)
      ? meta.aportes
          .filter(
            (aporte) =>
              aporte &&
              typeof aporte.banco === 'string' &&
              aporte.banco &&
              esEntero(aporte.montoCentavos) &&
              aporte.montoCentavos > 0
          )
          .map((aporte) => ({ banco: aporte.banco, montoCentavos: aporte.montoCentavos }))
      : [],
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
  try {
    const crudo = localStorage.getItem(STORAGE_KEY_METAS);
    if (!crudo) {
      return [];
    }
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos)) {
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
    return metas;
  } catch (error) {
    return [];
  }
}

function validarNombreMeta(nombre, metas, idExcluir = '') {
  const nombreLimpio = normalizarNombreMeta(nombre);
  if (!nombreLimpio) {
    throw new Error('Escribe un nombre para la meta.');
  }
  if (nombreLimpio.length > MAX_NOMBRE_META) {
    throw new Error(`El nombre de la meta no puede superar los ${MAX_NOMBRE_META} caracteres.`);
  }
  const clave = normalizarTextoMeta(nombreLimpio);
  const duplicada = metas.some(
    (meta) => meta.id !== idExcluir && normalizarTextoMeta(meta.nombre) === clave
  );
  if (duplicada) {
    throw new Error('Ya tienes una meta con ese nombre.');
  }
  return nombreLimpio;
}

function validarIconoMeta(icono, porDefecto = ICONO_META_PREDETERMINADO) {
  if (icono === undefined) {
    return porDefecto;
  }
  if (typeof icono !== 'string' || !obtenerIcono(icono)) {
    throw new Error('Elige un ícono válido para la meta.');
  }
  return icono;
}

function validarObjetivoMeta(objetivoCentavos) {
  if (!esEntero(objetivoCentavos) || objetivoCentavos <= 0) {
    throw new Error('El monto objetivo debe ser mayor que cero.');
  }
  if (objetivoCentavos > LIMITE_CENTAVOS) {
    throw new Error(`El monto objetivo no puede superar ${LIMITE_MONTO_META.toLocaleString('es-CO')}.`);
  }
  return objetivoCentavos;
}

function validarMontoAporte(montoCentavos) {
  if (!esEntero(montoCentavos) || montoCentavos <= 0) {
    throw new Error('Escribe un monto mayor que cero.');
  }
  return montoCentavos;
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

export function esMetaValidaParaRespaldo(meta) {
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) {
    return false;
  }
  if (typeof meta.id !== 'string' || !meta.id.trim()) {
    return false;
  }
  if (typeof meta.nombre !== 'string' || !meta.nombre.trim()) {
    return false;
  }
  if (
    !esEntero(meta.objetivoCentavos) ||
    meta.objetivoCentavos <= 0 ||
    meta.objetivoCentavos > LIMITE_CENTAVOS
  ) {
    return false;
  }
  if (
    meta.icono !== undefined &&
    (typeof meta.icono !== 'string' || !obtenerIcono(meta.icono))
  ) {
    return false;
  }

  if (meta.fechaLimite !== undefined) {
    if (typeof meta.fechaLimite !== 'string') {
      return false;
    }

    const textoFecha = meta.fechaLimite.trim();

    if (textoFecha && !parsearFechaISO(textoFecha)) {
      return false;
    }
  }

  if (meta.aportes !== undefined) {
    if (!Array.isArray(meta.aportes)) {
      return false;
    }
    const bancosVistos = new Set();
    let total = 0;
    for (const aporte of meta.aportes) {
      if (!aporte || typeof aporte !== 'object' || Array.isArray(aporte)) {
        return false;
      }
      if (typeof aporte.banco !== 'string' || !aporte.banco.trim()) {
        return false;
      }
      if (!esEntero(aporte.montoCentavos) || aporte.montoCentavos <= 0) {
        return false;
      }
      const claveBanco = normalizarTextoMeta(aporte.banco);
      if (!claveBanco || bancosVistos.has(claveBanco)) {
        return false;
      }
      bancosVistos.add(claveBanco);
      total += aporte.montoCentavos;
      if (total > meta.objetivoCentavos) {
        return false;
      }
    }
    return true;
  }

  // Formato anterior del respaldo: meta asociada a un solo banco.
  return Boolean(
    typeof meta.banco === 'string' &&
      meta.banco.trim() &&
      esEntero(meta.apartadoCentavos) &&
      meta.apartadoCentavos >= 0 &&
      meta.apartadoCentavos <= meta.objetivoCentavos
  );
}

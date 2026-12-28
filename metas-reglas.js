/**
 * Reglas, normalización y validaciones de metas de ahorro.
 * Sin acceso a localStorage: lo comparten metas.js y el respaldo.
 */

import { normalizarBanco } from './bancos.js';
import { obtenerIcono } from './iconos.js';
import {
  parsearFechaISO,
  normalizarFechaLimiteOpcional,
} from './metas-fechas.js';
import { LIMITE_MONTO, LIMITE_MONTO_TEXTO } from './dinero.js';

export const LIMITE_MONTO_META = LIMITE_MONTO;
export const MAX_NOMBRE_META = 30;
export const ICONO_META_PREDETERMINADO = 'piggy-bank';

const LIMITE_CENTAVOS = LIMITE_MONTO_META * 100;

export function normalizarTextoMeta(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizarNombreMeta(nombre) {
  return String(nombre ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function esEntero(valor) {
  return typeof valor === 'number' && Number.isFinite(valor) && Number.isInteger(valor);
}

export function normalizarBancoMeta(banco) {
  if (typeof banco !== 'string' || !banco.trim()) {
    return '';
  }
  return normalizarBanco(banco) || '';
}

export function totalAportesCentavos(aportes) {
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

export function sanitizarMeta(meta) {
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

export function conApartado(meta) {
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

export function serializarMeta(meta) {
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

export function validarNombreMeta(nombre, metas, idExcluir = '') {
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

export function validarIconoMeta(icono, porDefecto = ICONO_META_PREDETERMINADO) {
  if (icono === undefined) {
    return porDefecto;
  }
  if (typeof icono !== 'string' || !obtenerIcono(icono)) {
    throw new Error('Elige un ícono válido para la meta.');
  }
  return icono;
}

export function validarObjetivoMeta(objetivoCentavos) {
  if (!esEntero(objetivoCentavos) || objetivoCentavos <= 0) {
    throw new Error('El monto objetivo debe ser mayor que cero.');
  }
  if (objetivoCentavos > LIMITE_CENTAVOS) {
    throw new Error(`El monto objetivo no puede superar ${LIMITE_MONTO_TEXTO}.`);
  }
  return objetivoCentavos;
}

export function validarMontoAporte(montoCentavos) {
  if (!esEntero(montoCentavos) || montoCentavos <= 0) {
    throw new Error('Escribe un monto mayor que cero.');
  }
  return montoCentavos;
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

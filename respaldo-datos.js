/**
 * Datos, validación y aplicación de copias de seguridad de Zent.
 * No usa DOM ni plugins: solo localStorage y validadores de dominio.
 */

import { obtenerMetas, esMetaValidaParaRespaldo } from './metas.js';
import { LIMITE_MONTO_PRESUPUESTO } from './presupuestos.js';
import { LIMITE_MONTO_CENTAVOS } from './dinero.js';
import { esPlantillaValidaParaRespaldo } from './plantillas.js';
import { esRecurrenteValidoParaRespaldo } from './recurrentes.js';
import { limpiarEstadoAlertas } from './alertas.js';

export const CLAVES_RESPALDO_AJUSTES = [
  'gastos.v1',
  'gastos.categorias.v1',
  'bancos.saldos.v1',
  'bancos.eliminados.v1',
  'bancos.personalizaciones.v1',
  'bancos.personalizados.v1',
  'perfil.v1',
  'presupuestos.v1',
  'metas.v1',
  'plantillas.v1',
  'recurrentes.v1',
];
export const CLAVES_RESPALDO_OBLIGATORIAS_AJUSTES = CLAVES_RESPALDO_AJUSTES.filter(
  (clave) =>
    clave !== 'perfil.v1' &&
    clave !== 'presupuestos.v1' &&
    clave !== 'metas.v1' &&
    clave !== 'plantillas.v1' &&
    clave !== 'recurrentes.v1'
);
export const VERSION_RESPALDO_AJUSTES = 1;

function esObjetoPlanoAjustes(valor) {
  return Boolean(valor) && typeof valor === 'object' && !Array.isArray(valor);
}

function leerValorRespaldoAjustes(clave) {
  const crudo = localStorage.getItem(clave);
  if (crudo === null) {
    return null;
  }
  try {
    return JSON.parse(crudo);
  } catch (error) {
    return null;
  }
}

export function crearRespaldoAjustes() {
  // Fuerza la migración de metas antiguas al formato con aportes por banco.
  obtenerMetas();
  const datos = {};
  for (const clave of CLAVES_RESPALDO_AJUSTES) {
    datos[clave] = leerValorRespaldoAjustes(clave);
  }
  return {
    formato: 'gastos-respaldo',
    version: VERSION_RESPALDO_AJUSTES,
    exportadoEn: new Date().toISOString(),
    datos,
  };
}

export function validarRespaldoAjustes(valor) {
  if (!esObjetoPlanoAjustes(valor)) {
    return { ok: false, error: 'El archivo no es un respaldo válido.' };
  }
  if (valor.formato !== 'gastos-respaldo' || valor.version !== VERSION_RESPALDO_AJUSTES) {
    return { ok: false, error: 'El archivo no corresponde a un respaldo compatible de la app.' };
  }
  if (!esObjetoPlanoAjustes(valor.datos)) {
    return { ok: false, error: 'El respaldo no contiene datos válidos.' };
  }

  const reglas = {
    'gastos.v1': 'arreglo',
    'gastos.categorias.v1': 'arreglo',
    'bancos.saldos.v1': 'objeto',
    'bancos.eliminados.v1': 'arreglo',
    'bancos.personalizaciones.v1': 'objeto',
    'bancos.personalizados.v1': 'arreglo',
  };

  for (const clave of CLAVES_RESPALDO_OBLIGATORIAS_AJUSTES) {
    if (!(clave in valor.datos)) {
      return { ok: false, error: 'El respaldo está incompleto: falta una sección de datos.' };
    }
    const dato = valor.datos[clave];
    if (dato === null) {
      continue;
    }
    if (reglas[clave] === 'arreglo' && !Array.isArray(dato)) {
      return { ok: false, error: 'El respaldo tiene movimientos o categorías con formato inválido.' };
    }
    if (reglas[clave] === 'objeto' && !esObjetoPlanoAjustes(dato)) {
      return { ok: false, error: 'El respaldo tiene saldos o bancos con formato inválido.' };
    }
  }

  // El perfil es opcional para mantener compatibilidad con respaldos anteriores.
  if ('perfil.v1' in valor.datos) {
    const perfilRespaldo = valor.datos['perfil.v1'];
    if (perfilRespaldo !== null) {
      if (
        !esObjetoPlanoAjustes(perfilRespaldo) ||
        ('nombre' in perfilRespaldo && typeof perfilRespaldo.nombre !== 'string') ||
        ('foto' in perfilRespaldo && typeof perfilRespaldo.foto !== 'string')
      ) {
        return { ok: false, error: 'El respaldo tiene un perfil con formato inválido.' };
      }
    }
  }

  // Los presupuestos también son opcionales para aceptar respaldos anteriores.
  if ('presupuestos.v1' in valor.datos) {
    const presupuestosRespaldo = valor.datos['presupuestos.v1'];
    if (presupuestosRespaldo !== null) {
      const presupuestosValidos =
        Array.isArray(presupuestosRespaldo) &&
        presupuestosRespaldo.every(
          (entrada) =>
            esObjetoPlanoAjustes(entrada) &&
            typeof entrada.categoria === 'string' &&
            entrada.categoria.trim() !== '' &&
            ((Number.isSafeInteger(entrada.limiteCentavos) &&
              entrada.limiteCentavos > 0 &&
              entrada.limiteCentavos <= LIMITE_MONTO_CENTAVOS) ||
              (typeof entrada.limite === 'number' &&
                Number.isFinite(entrada.limite) &&
                entrada.limite > 0 &&
                entrada.limite <= LIMITE_MONTO_PRESUPUESTO))
        );

      if (!presupuestosValidos) {
        return { ok: false, error: 'El respaldo tiene presupuestos con formato inválido.' };
      }
    }
  }


  // Las metas de ahorro también son opcionales para aceptar respaldos anteriores.
  if ('metas.v1' in valor.datos) {
    const metasRespaldo = valor.datos['metas.v1'];
    if (metasRespaldo !== null) {
      const metasValidas =
        Array.isArray(metasRespaldo) && metasRespaldo.every((entrada) => esMetaValidaParaRespaldo(entrada));
      if (!metasValidas) {
        return { ok: false, error: 'El respaldo tiene metas de ahorro con formato inválido.' };
      }
    }
  }

  // Las plantillas y los recurrentes también son opcionales para aceptar respaldos anteriores.
  if ('plantillas.v1' in valor.datos) {
    const plantillasRespaldo = valor.datos['plantillas.v1'];
    if (plantillasRespaldo !== null) {
      const plantillasValidas =
        Array.isArray(plantillasRespaldo) &&
        plantillasRespaldo.every((entrada) => esPlantillaValidaParaRespaldo(entrada));
      if (!plantillasValidas) {
        return { ok: false, error: 'El respaldo tiene plantillas con formato inválido.' };
      }
    }
  }

  if ('recurrentes.v1' in valor.datos) {
    const recurrentesRespaldo = valor.datos['recurrentes.v1'];
    if (recurrentesRespaldo !== null) {
      const recurrentesValidos =
        Array.isArray(recurrentesRespaldo) &&
        recurrentesRespaldo.every((entrada) => esRecurrenteValidoParaRespaldo(entrada));
      if (!recurrentesValidos) {
        return { ok: false, error: 'El respaldo tiene movimientos recurrentes con formato inválido.' };
      }
    }
  }

  const movimientos = Array.isArray(valor.datos['gastos.v1']) ? valor.datos['gastos.v1'].length : 0;
  const categorias = Array.isArray(valor.datos['gastos.categorias.v1'])
    ? valor.datos['gastos.categorias.v1'].length
    : 0;
  const personalizados = Array.isArray(valor.datos['bancos.personalizados.v1'])
    ? valor.datos['bancos.personalizados.v1'].length
    : 0;

  return { ok: true, datos: valor.datos, resumen: { movimientos, categorias, personalizados } };
}

function restaurarClavesPreviasAjustes(copiaPrevia) {
  for (const [clave, crudo] of copiaPrevia) {
    try {
      if (crudo === null) {
        localStorage.removeItem(clave);
      } else {
        localStorage.setItem(clave, crudo);
      }
    } catch (error) {
      console.error(`Zent: no se pudo restaurar «${clave}» tras fallar la importación del respaldo.`, error);
    }
  }
}

export function aplicarRespaldoAjustes(datos) {
  const copiaPrevia = new Map();
  try {
    for (const clave of CLAVES_RESPALDO_AJUSTES) {
      copiaPrevia.set(clave, localStorage.getItem(clave));
    }
    for (const clave of CLAVES_RESPALDO_AJUSTES) {
      const valor = datos[clave];
      if (valor === null || valor === undefined) {
        localStorage.removeItem(clave);
      } else {
        localStorage.setItem(clave, JSON.stringify(valor));
      }
    }
  } catch (error) {
    restaurarClavesPreviasAjustes(copiaPrevia);
    console.error('Zent: no se pudo importar el respaldo. Se restauraron los datos anteriores.', error);
    throw new Error('No se pudo importar el respaldo. Se dejaron los datos como estaban.');
  }
  limpiarEstadoAlertas();
}

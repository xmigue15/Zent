import {
  obtenerMetas,
  esMetaValidaParaRespaldo,
} from './metas.js';
import { LIMITE_MONTO_PRESUPUESTO } from './presupuestos.js';
import { esPlantillaValidaParaRespaldo } from './plantillas.js';
import { esRecurrenteValidoParaRespaldo } from './recurrentes.js';
import {
  MIME_EXCEL,
  crearExcelMovimientos,
  obtenerNombreArchivoExcelMovimientos,
} from './excel.js';
import { obtenerMovimientos } from './expenses.js';
import { nombreVisibleBanco } from './bancos-ui.js';
import { limpiarEstadoAlertas } from './alertas.js';

const CLAVES_RESPALDO_AJUSTES = [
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
const CLAVES_RESPALDO_OBLIGATORIAS_AJUSTES = CLAVES_RESPALDO_AJUSTES.filter(
  (clave) =>
    clave !== 'perfil.v1' &&
    clave !== 'presupuestos.v1' &&
    clave !== 'metas.v1' &&
    clave !== 'plantillas.v1' &&
    clave !== 'recurrentes.v1'
);
const VERSION_RESPALDO_AJUSTES = 1;

const botonExportarAjustes = document.querySelector('#ajustes-exportar');
const botonImportarAjustes = document.querySelector('#ajustes-importar');
const ajustesImportarArchivo = document.querySelector('#ajustes-importar-archivo');
const ajustesRespaldoEstado = document.querySelector('#ajustes-respaldo-estado');
const botonExportarExcelAjustes = document.querySelector('#ajustes-exportar-excel');
const ajustesExcelEstado = document.querySelector('#ajustes-excel-estado');

let mostrarConfirmacionRespaldo = () => {};
let inicializada = false;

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

function crearRespaldoAjustes() {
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

function validarRespaldoAjustes(valor) {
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
            typeof entrada.limite === 'number' &&
            Number.isFinite(entrada.limite) &&
            entrada.limite > 0 &&
            entrada.limite <= LIMITE_MONTO_PRESUPUESTO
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

function aplicarRespaldoAjustes(datos) {
  for (const clave of CLAVES_RESPALDO_AJUSTES) {
    const valor = datos[clave];
    if (valor === null || valor === undefined) {
      localStorage.removeItem(clave);
    } else {
      localStorage.setItem(clave, JSON.stringify(valor));
    }
  }
  limpiarEstadoAlertas();
}

function mostrarEstadoRespaldoAjustes(texto, esError = false) {
  ajustesRespaldoEstado.textContent = texto;
  ajustesRespaldoEstado.classList.toggle('ajustes-estado-error', Boolean(esError) && Boolean(texto));
}

function esDispositivoIOS() {
  const ua = navigator.userAgent || '';
  return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function descargarRespaldoAjustes(contenido, nombreArchivo) {
  const blob = new Blob([contenido], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.rel = 'noopener';
  enlace.style.display = 'none';
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportarRespaldoAjustes() {
  try {
    const respaldo = crearRespaldoAjustes();
    const contenido = JSON.stringify(respaldo, null, 2);
    const ahora = new Date();
    const fecha = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(
      ahora.getDate()
    ).padStart(2, '0')}`;
    const nombreArchivo = `respaldo-gastos-${fecha}.json`;

    // En iPhone/iPad el anchor con download y blob: no guarda en WKWebView.
    // Se usa la hoja de compartir nativa para ofrecer "Guardar en Archivos".
    if (esDispositivoIOS()) {
      const archivo = new File([contenido], nombreArchivo, { type: 'application/json' });
      const puedeCompartir =
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [archivo] });

      if (puedeCompartir) {
        botonExportarAjustes.disabled = true;
        mostrarEstadoRespaldoAjustes('');
        const compartir = navigator.share({ files: [archivo] });

        Promise.resolve(compartir)
          .then(() => {
            mostrarEstadoRespaldoAjustes('Copia de seguridad exportada.');
          })
          .catch((error) => {
            if (error && error.name === 'AbortError') {
              mostrarEstadoRespaldoAjustes('Exportación cancelada.');
              return;
            }
            mostrarEstadoRespaldoAjustes('No se pudo exportar la copia de seguridad.', true);
          })
          .finally(() => {
            botonExportarAjustes.disabled = false;
          });
        return;
      }

      mostrarEstadoRespaldoAjustes(
        'No se pudo abrir la opción para guardar la copia de seguridad.',
        true
      );
      return;
    }

    descargarRespaldoAjustes(contenido, nombreArchivo);
    mostrarEstadoRespaldoAjustes('Copia de seguridad exportada.');
  } catch (error) {
    botonExportarAjustes.disabled = false;
    mostrarEstadoRespaldoAjustes('No se pudo exportar la copia de seguridad.', true);
  }
}

function mostrarEstadoExcelAjustes(texto, esError = false) {
  ajustesExcelEstado.textContent = texto;
  ajustesExcelEstado.classList.toggle('ajustes-estado-error', Boolean(esError) && Boolean(texto));
}

function descargarArchivoExcelAjustes(contenido, nombreArchivo) {
  const blob = new Blob([contenido], { type: MIME_EXCEL });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.rel = 'noopener';
  enlace.style.display = 'none';
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportarMovimientosExcelAjustes() {
  try {
    const movimientos = obtenerMovimientos();
    if (movimientos.length === 0) {
      mostrarEstadoExcelAjustes('Todavía no hay movimientos para exportar.', true);
      return;
    }

    const contenido = crearExcelMovimientos(movimientos, { nombreBanco: nombreVisibleBanco });
    const nombreArchivo = obtenerNombreArchivoExcelMovimientos();
    const mensajeExito =
      movimientos.length === 1
        ? 'Archivo de Excel exportado con 1 movimiento.'
        : `Archivo de Excel exportado con ${movimientos.length} movimientos.`;

    // En iPhone/iPad se usa la hoja de compartir nativa para ofrecer "Guardar en Archivos".
    if (esDispositivoIOS()) {
      const archivo = new File([contenido], nombreArchivo, { type: MIME_EXCEL });
      const puedeCompartir =
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [archivo] });

      if (puedeCompartir) {
        botonExportarExcelAjustes.disabled = true;
        mostrarEstadoExcelAjustes('');
        const compartir = navigator.share({ files: [archivo] });

        Promise.resolve(compartir)
          .then(() => {
            mostrarEstadoExcelAjustes(mensajeExito);
          })
          .catch((error) => {
            if (error && error.name === 'AbortError') {
              mostrarEstadoExcelAjustes('Exportación cancelada.');
              return;
            }
            mostrarEstadoExcelAjustes('No se pudo exportar el archivo de Excel.', true);
          })
          .finally(() => {
            botonExportarExcelAjustes.disabled = false;
          });
        return;
      }

      mostrarEstadoExcelAjustes('No se pudo abrir la opción para guardar el archivo de Excel.', true);
      return;
    }

    descargarArchivoExcelAjustes(contenido, nombreArchivo);
    mostrarEstadoExcelAjustes(mensajeExito);
  } catch (error) {
    botonExportarExcelAjustes.disabled = false;
    mostrarEstadoExcelAjustes('No se pudo exportar el archivo de Excel.', true);
  }
}

function procesarArchivoRespaldoAjustes(archivo) {
  if (!archivo) {
    return;
  }

  if (archivo.size > 5 * 1024 * 1024) {
    mostrarEstadoRespaldoAjustes('El archivo es demasiado grande para ser un respaldo.', true);
    ajustesImportarArchivo.value = '';
    return;
  }

  const lector = new FileReader();
  lector.onerror = () => {
    mostrarEstadoRespaldoAjustes('No se pudo leer el archivo.', true);
    ajustesImportarArchivo.value = '';
  };
  lector.onload = () => {
    let resultado;
    try {
      const valor = JSON.parse(String(lector.result || ''));
      resultado = validarRespaldoAjustes(valor);
    } catch (error) {
      mostrarEstadoRespaldoAjustes('El archivo no contiene un respaldo JSON válido.', true);
      ajustesImportarArchivo.value = '';
      return;
    }

    if (!resultado.ok) {
      mostrarEstadoRespaldoAjustes(resultado.error, true);
      ajustesImportarArchivo.value = '';
      return;
    }

    mostrarEstadoRespaldoAjustes('');
    mostrarConfirmacionRespaldo({
      titulo: '¿Importar respaldo?',
      mensaje: `Se reemplazarán tus datos actuales por la copia “${archivo.name}”: ${resultado.resumen.movimientos} movimientos, ${resultado.resumen.categorias} categorías y ${resultado.resumen.personalizados} bancos personalizados. Esta acción no se puede deshacer.`,
      textoConfirmar: 'Importar',
      claseConfirmar: 'boton-peligro',
      alConfirmar: () => {
        aplicarRespaldoAjustes(resultado.datos);
        window.location.reload();
      },
      alCancelar: () => {
        ajustesImportarArchivo.value = '';
        mostrarEstadoRespaldoAjustes('Importación cancelada.');
      },
    });
  };
  lector.readAsText(archivo);
}

export function inicializarRespaldoAjustes({ abrirConfirmacionAjustes } = {}) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  mostrarConfirmacionRespaldo =
    typeof abrirConfirmacionAjustes === 'function' ? abrirConfirmacionAjustes : () => {};

  botonExportarAjustes.addEventListener('click', exportarRespaldoAjustes);
  botonExportarExcelAjustes.addEventListener('click', exportarMovimientosExcelAjustes);
  
  botonImportarAjustes.addEventListener('click', () => {
    ajustesImportarArchivo.click();
  });
  
  ajustesImportarArchivo.addEventListener('change', (evento) => {
    const archivo = evento.target.files && evento.target.files[0];
    if (archivo) {
      procesarArchivoRespaldoAjustes(archivo);
    }
  });
}

export function limpiarRespaldoAjustes() {
  mostrarEstadoRespaldoAjustes('');
  mostrarEstadoExcelAjustes('');
  ajustesImportarArchivo.value = '';
}

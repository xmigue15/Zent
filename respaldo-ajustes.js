/**
 * Interfaz de Ajustes para copia de seguridad y exportación a Excel.
 * La lógica de datos y validación vive en respaldo-datos.js.
 */

import {
  MIME_EXCEL,
  crearExcelMovimientos,
  obtenerNombreArchivoExcelMovimientos,
} from './excel.js';
import { obtenerMovimientos } from './expenses.js';
import { nombreVisibleBanco } from './bancos-ui.js';
import {
  CLAVES_RESPALDO_AJUSTES,
  CLAVES_RESPALDO_OBLIGATORIAS_AJUSTES,
  VERSION_RESPALDO_AJUSTES,
  crearRespaldoAjustes,
  validarRespaldoAjustes,
  aplicarRespaldoAjustes,
} from './respaldo-datos.js';

export {
  CLAVES_RESPALDO_AJUSTES,
  CLAVES_RESPALDO_OBLIGATORIAS_AJUSTES,
  VERSION_RESPALDO_AJUSTES,
  crearRespaldoAjustes,
  validarRespaldoAjustes,
  aplicarRespaldoAjustes,
};

const botonExportarAjustes = document.querySelector('#ajustes-exportar');
const botonImportarAjustes = document.querySelector('#ajustes-importar');
const ajustesImportarArchivo = document.querySelector('#ajustes-importar-archivo');
const ajustesRespaldoEstado = document.querySelector('#ajustes-respaldo-estado');
const botonExportarExcelAjustes = document.querySelector('#ajustes-exportar-excel');
const ajustesExcelEstado = document.querySelector('#ajustes-excel-estado');

let mostrarConfirmacionRespaldo = () => {};
let inicializada = false;

function mostrarEstadoRespaldoAjustes(texto, esError = false) {
  ajustesRespaldoEstado.textContent = texto;
  ajustesRespaldoEstado.classList.toggle('ajustes-estado-error', Boolean(esError) && Boolean(texto));
}

function esDispositivoIOS() {
  const ua = navigator.userAgent || '';
  return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function descargarArchivoAjustes(contenido, nombreArchivo, tipoMime) {
  const blob = new Blob([contenido], { type: tipoMime });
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

function exportarArchivoAjustes({
  contenido,
  nombreArchivo,
  tipoMime,
  boton,
  mostrarEstado,
  mensajeExito,
  mensajeError,
  mensajeSinCompartir,
}) {
  // En iPhone/iPad el anchor con download y blob: no guarda en WKWebView.
  // Se usa la hoja de compartir nativa para ofrecer "Guardar en Archivos".
  if (esDispositivoIOS()) {
    const archivo = new File([contenido], nombreArchivo, { type: tipoMime });
    const puedeCompartir =
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [archivo] });

    if (puedeCompartir) {
      boton.disabled = true;
      mostrarEstado('');
      const compartir = navigator.share({ files: [archivo] });

      Promise.resolve(compartir)
        .then(() => {
          mostrarEstado(mensajeExito);
        })
        .catch((error) => {
          if (error && error.name === 'AbortError') {
            mostrarEstado('Exportación cancelada.');
            return;
          }
          mostrarEstado(mensajeError, true);
        })
        .finally(() => {
          boton.disabled = false;
        });
      return;
    }

    mostrarEstado(mensajeSinCompartir, true);
    return;
  }

  descargarArchivoAjustes(contenido, nombreArchivo, tipoMime);
  mostrarEstado(mensajeExito);
}

export function exportarRespaldoAjustes() {
  try {
    const respaldo = crearRespaldoAjustes();
    const contenido = JSON.stringify(respaldo, null, 2);
    const ahora = new Date();
    const fecha = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(
      ahora.getDate()
    ).padStart(2, '0')}`;
    const nombreArchivo = `respaldo-gastos-${fecha}.json`;

    exportarArchivoAjustes({
      contenido,
      nombreArchivo,
      tipoMime: 'application/json',
      boton: botonExportarAjustes,
      mostrarEstado: mostrarEstadoRespaldoAjustes,
      mensajeExito: 'Copia de seguridad exportada.',
      mensajeError: 'No se pudo exportar la copia de seguridad.',
      mensajeSinCompartir: 'No se pudo abrir la opción para guardar la copia de seguridad.',
    });
  } catch (error) {
    botonExportarAjustes.disabled = false;
    mostrarEstadoRespaldoAjustes('No se pudo exportar la copia de seguridad.', true);
  }
}

function mostrarEstadoExcelAjustes(texto, esError = false) {
  ajustesExcelEstado.textContent = texto;
  ajustesExcelEstado.classList.toggle('ajustes-estado-error', Boolean(esError) && Boolean(texto));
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

    exportarArchivoAjustes({
      contenido,
      nombreArchivo,
      tipoMime: MIME_EXCEL,
      boton: botonExportarExcelAjustes,
      mostrarEstado: mostrarEstadoExcelAjustes,
      mensajeExito,
      mensajeError: 'No se pudo exportar el archivo de Excel.',
      mensajeSinCompartir: 'No se pudo abrir la opción para guardar el archivo de Excel.',
    });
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
        try {
          aplicarRespaldoAjustes(resultado.datos);
        } catch (error) {
          ajustesImportarArchivo.value = '';
          mostrarEstadoRespaldoAjustes(
            error && error.message ? error.message : 'No se pudo importar el respaldo.',
            true
          );
          return;
        }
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

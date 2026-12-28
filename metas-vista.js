/**
 * Pantalla y dialogos de Metas de ahorro (Inicio, billetera y modales).
 * Datos y reglas: metas.js. Navegacion y servicios generales: callbacks de app.js.
 */

import {
  ICONO_META_PREDETERMINADO,
  LIMITE_MONTO_META,
  obtenerMetas,
  obtenerMeta,
  obtenerMetasBanco,
  obtenerAporteMetaBanco,
  totalApartadoCentavosBanco,
  saldoDisponibleCentavosBanco,
  porcentajeMeta,
  crearMeta,
  actualizarMeta,
  eliminarMeta,
  agregarApartadoMeta,
  retirarApartadoMeta,
  validarFechaLimiteMeta,
  formatearFechaLimiteMeta,
  calcularAporteSugeridoMeta,
} from './metas.js';
import { ICONOS, obtenerIcono } from './iconos.js';
import { obtenerBancosActivos } from './bancos.js';
import { LIMITE_MONTO_TEXTO } from './dinero.js';
import {
  inicializarTarjetasMetaVista,
  renderizarMetasInicio,
  renderizarMetasBilletera,
  refrescarInterfazMetas,
  enfocarMetaDespuesDeCambio,
} from './metas-tarjetas-vista.js';
import {
  inicializarSelectorIconoMetaVista,
  abrirSelectorIconoMeta,
  reiniciarSelectorIconoMeta,
  obtenerIconoMetaSeleccionado,
  selectorIconoMetaAbierto,
  cerrarPanelIconosMeta,
} from './metas-selector-icono-vista.js';
import {
  inicializarMetaMovimientoVista,
  abrirDialogoMetaMovimiento,
} from './metas-movimiento-vista.js';
import {
  inicializarDetalleMetaVista,
  abrirDialogoMetaDetalle,
} from './metas-detalle-vista.js';

let formatearMonto;
let formatearMontoEditable;
let formatearEntradaMontoEditable;
let normalizarTexto;
let nombreVisibleBanco;
let cerrarDialogoAnimado;
let abrirConfirmacionAjustes;
let renderizarBancos;
let renderizar;
let obtenerBancoBilleteraAbierta;
let inicializada = false;

let metaEditandoId = '';

const metasInicio = document.querySelector('#metas-inicio');
const metasInicioResumen = document.querySelector('#metas-inicio-resumen');
const metasInicioLista = document.querySelector('#metas-inicio-lista');
const metasInicioVacio = document.querySelector('#metas-inicio-vacio');
const botonNuevaMetaInicio = document.querySelector('#metas-inicio-nueva');
const billeteraApartado = document.querySelector('#billetera-apartado');
const billeteraDisponible = document.querySelector('#billetera-disponible');
const billeteraMetasLista = document.querySelector('#billetera-metas-lista');
const billeteraMetasVacio = document.querySelector('#billetera-metas-vacio');
const dialogoMeta = document.querySelector('#dialogo-meta');
const formMeta = document.querySelector('#form-meta');
const metaTitulo = document.querySelector('#meta-titulo');
const metaBancoContexto = document.querySelector('#meta-banco-contexto');
const metaNombre = document.querySelector('#meta-nombre');
const metaObjetivo = document.querySelector('#meta-objetivo');
const metaObjetivoAyuda = document.querySelector('#meta-objetivo-ayuda');
const metaFechaLimite = document.querySelector('#meta-fecha-limite');
const errorMeta = document.querySelector('#error-meta');
const botonCancelarMeta = document.querySelector('#cancelar-meta');
const botonGuardarMeta = document.querySelector('#guardar-meta');

function abrirDialogoMeta(metaId = '') {
  const meta = metaId ? obtenerMeta(metaId) : null;
  if (metaId && !meta) {
    refrescarInterfazMetas();
    return;
  }

  metaEditandoId = meta ? meta.id : '';
  metaTitulo.textContent = meta ? 'Editar meta' : 'Nueva meta';
  botonGuardarMeta.textContent = meta ? 'Guardar cambios' : 'Crear meta';
  metaBancoContexto.textContent = meta
    ? 'Ajusta el nombre, el ícono o el monto objetivo. Los aportes por banco se conservan.'
    : 'Define tu meta y luego aparta dinero desde cualquier banco.';
  metaNombre.value = meta ? meta.nombre : '';
  metaObjetivo.value = meta ? formatearMontoEditable(String(meta.objetivoCentavos)) : '';
  metaObjetivoAyuda.textContent = meta && meta.apartadoCentavos > 0
    ? `Ya tienes apartado ${formatearMonto(meta.apartadoCentavos / 100)}. El objetivo no puede ser menor que ese monto.`
    : 'Escribe el monto total que quieres reunir.';
  if (metaFechaLimite) {
    metaFechaLimite.value = meta ? meta.fechaLimite || '' : '';
  }

  errorMeta.textContent = '';
  abrirSelectorIconoMeta(meta ? meta.icono : '');

  dialogoMeta.classList.remove('cerrando');
  dialogoMeta.showModal();
  metaNombre.focus({ preventScroll: true });
}

function cerrarDialogoMeta() {
  cerrarDialogoAnimado(dialogoMeta);
}

function confirmarMeta() {
  if (dialogoMeta.classList.contains('cerrando')) {
    return;
  }

  errorMeta.textContent = '';
  let campoEnfocar = metaNombre;

  try {
    const textoObjetivo = metaObjetivo.value.trim();
    if (!textoObjetivo) {
      campoEnfocar = metaObjetivo;
      throw new Error('Escribe el monto objetivo de la meta.');
    }

    const monto = Number(textoObjetivo.replace(/\./g, '').replace(',', '.'));
    const objetivoCentavos = Number.isFinite(monto) ? Math.round(monto * 100) : 0;

    if (objetivoCentavos <= 0) {
      campoEnfocar = metaObjetivo;
      throw new Error('El monto objetivo debe ser mayor que cero.');
    }

    if (objetivoCentavos > LIMITE_MONTO_META * 100) {
      campoEnfocar = metaObjetivo;
      throw new Error(`El monto objetivo no puede superar ${LIMITE_MONTO_TEXTO}.`);
    }

    let fechaLimite = '';
    try {
      fechaLimite = validarFechaLimiteMeta(metaFechaLimite ? metaFechaLimite.value : '');
    } catch (errorFecha) {
      campoEnfocar = metaFechaLimite;
      throw errorFecha;
    }

    campoEnfocar = metaNombre;
    let metaGuardada = null;
    if (metaEditandoId) {
      metaGuardada = actualizarMeta(metaEditandoId, {
        nombre: metaNombre.value,
        objetivoCentavos,
        icono: obtenerIconoMetaSeleccionado(),
        fechaLimite,
      });
    } else {
      metaGuardada = crearMeta({
        nombre: metaNombre.value,
        objetivoCentavos,
        icono: obtenerIconoMetaSeleccionado(),
        fechaLimite,
      });
    }

    const metaIdFinal = metaGuardada ? metaGuardada.id : '';

    cerrarDialogoAnimado(dialogoMeta, {
      alCerrar: () => {
        refrescarInterfazMetas();
        enfocarMetaDespuesDeCambio(metaIdFinal);
      },
    });
  } catch (error) {
    errorMeta.textContent = error.message;
    if (campoEnfocar) {
      campoEnfocar.focus({ preventScroll: true });
    }
  }
}


function confirmarEliminarMeta(metaId, { bancoContexto = '', reabrirDetalle = false } = {}) {
  const meta = obtenerMeta(metaId);
  if (!meta) {
    return;
  }

  const tieneApartado = meta.apartadoCentavos > 0;
  const mensaje = tieneApartado
    ? `“${meta.nombre}” se eliminará. El dinero apartado (${formatearMonto(meta.apartadoCentavos / 100)}) volverá a estar disponible en los bancos de origen.`
    : `“${meta.nombre}” se eliminará.`;

  abrirConfirmacionAjustes({
    titulo: '¿Eliminar meta?',
    mensaje,
    textoConfirmar: 'Eliminar',
    claseConfirmar: 'boton-peligro',
    alConfirmar: () => {
      const eliminada = eliminarMeta(meta.id);
      if (!eliminada) {
        return;
      }
      refrescarInterfazMetas();
      enfocarMetaDespuesDeCambio('');
    },
    alCancelar: () => {
      if (reabrirDetalle && obtenerMeta(meta.id)) {
        abrirDialogoMetaDetalle(meta.id, bancoContexto);
      }
    },
  });
}


function registrarEventosMetas() {
  if (botonNuevaMetaInicio) {
    botonNuevaMetaInicio.addEventListener('click', () => {
      abrirDialogoMeta();
    });
  }

  if (formMeta) {
    formMeta.addEventListener('submit', (evento) => {
      evento.preventDefault();
      confirmarMeta();
    });
  }

  if (botonCancelarMeta) {
    botonCancelarMeta.addEventListener('click', cerrarDialogoMeta);
  }

  if (dialogoMeta) {
    dialogoMeta.addEventListener('cancel', (evento) => {
      evento.preventDefault();
      if (selectorIconoMetaAbierto()) {
        cerrarPanelIconosMeta();
        return;
      }
      cerrarDialogoMeta();
    });
    dialogoMeta.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') {
        evento.preventDefault();
        if (selectorIconoMetaAbierto()) {
          cerrarPanelIconosMeta();
          return;
        }
        cerrarDialogoMeta();
      }
    });
    dialogoMeta.addEventListener('close', () => {
      dialogoMeta.classList.remove('cerrando');
      if (dialogoMeta.open) {
        return;
      }
      metaEditandoId = '';
    if (metaFechaLimite) {
      metaFechaLimite.value = '';
    }
      errorMeta.textContent = '';
      reiniciarSelectorIconoMeta();
    });
  }

  if (metaNombre) {
    metaNombre.addEventListener('input', () => {
      errorMeta.textContent = '';
    });
  }

  if (metaObjetivo) {
    metaObjetivo.addEventListener('input', () => {
      formatearEntradaMontoEditable(metaObjetivo);
      errorMeta.textContent = '';
    });
  }
  if (metaFechaLimite) {
    metaFechaLimite.addEventListener('input', () => {
      errorMeta.textContent = '';
    });
    metaFechaLimite.addEventListener('change', () => {
      errorMeta.textContent = '';
    });
  }
}

export function inicializarVistaMetas(dependencias) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  formatearMonto = dependencias.formatearMonto;
  formatearMontoEditable = dependencias.formatearMontoEditable;
  formatearEntradaMontoEditable = dependencias.formatearEntradaMontoEditable;
  normalizarTexto = dependencias.normalizarTexto;
  nombreVisibleBanco = dependencias.nombreVisibleBanco;
  cerrarDialogoAnimado = dependencias.cerrarDialogoAnimado;
  abrirConfirmacionAjustes = dependencias.abrirConfirmacionAjustes;
  renderizarBancos = dependencias.renderizarBancos;
  renderizar = dependencias.renderizar;
  obtenerBancoBilleteraAbierta = dependencias.obtenerBancoBilleteraAbierta;

  inicializarTarjetasMetaVista({
    formatearMonto,
    formatearMontoEditable,
    nombreVisibleBanco,
    renderizarBancos,
    renderizar,
    obtenerBancoBilleteraAbierta,
  });
  inicializarSelectorIconoMetaVista({
    normalizarTexto,
    limpiarErrorMeta: () => {
      errorMeta.textContent = '';
    },
  });
  inicializarMetaMovimientoVista({
    formatearMonto,
    formatearMontoEditable,
    formatearEntradaMontoEditable,
    nombreVisibleBanco,
    cerrarDialogoAnimado,
    refrescarInterfazMetas,
    enfocarMetaDespuesDeCambio,
  });
  inicializarDetalleMetaVista({
    formatearMonto,
    nombreVisibleBanco,
    cerrarDialogoAnimado,
    obtenerBancoBilleteraAbierta,
    abrirDialogoMeta,
    abrirDialogoMetaMovimiento,
    confirmarEliminarMeta,
  });
  registrarEventosMetas();
}

export { renderizarMetasInicio, renderizarMetasBilletera };

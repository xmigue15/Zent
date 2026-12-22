// Modal para apartar o devolver dinero de una meta de ahorro.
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

let formatearMonto;
let formatearMontoEditable;
let formatearEntradaMontoEditable;
let nombreVisibleBanco;
let cerrarDialogoAnimado;
let refrescarInterfazMetas;
let enfocarMetaDespuesDeCambio;

const dialogoMetaMovimiento = document.querySelector('#dialogo-meta-movimiento');
const formMetaMovimiento = document.querySelector('#form-meta-movimiento');
const metaMovimientoTitulo = document.querySelector('#meta-movimiento-titulo');
const metaMovimientoDetalle = document.querySelector('#meta-movimiento-detalle');
const metaMovimientoBancoEtiqueta = document.querySelector('#meta-movimiento-banco-etiqueta');
const metaMovimientoBanco = document.querySelector('#meta-movimiento-banco');
const metaMovimientoMontoEtiqueta = document.querySelector('#meta-movimiento-monto-etiqueta');
const metaMovimientoMonto = document.querySelector('#meta-movimiento-monto');
const metaMovimientoAyuda = document.querySelector('#meta-movimiento-ayuda');
const metaMovimientoMax = document.querySelector('#meta-movimiento-max');
const errorMetaMovimiento = document.querySelector('#error-meta-movimiento');
const botonCancelarMetaMovimiento = document.querySelector('#cancelar-meta-movimiento');
const botonConfirmarMetaMovimiento = document.querySelector('#confirmar-meta-movimiento');

let metaMovimientoId = '';
let metaMovimientoTipo = 'apartar';

function obtenerMaximoMetaMovimiento() {
  const meta = metaMovimientoId ? obtenerMeta(metaMovimientoId) : null;
  const banco = metaMovimientoBanco ? metaMovimientoBanco.value : '';
  if (!meta || !banco) {
    return 0;
  }

  if (metaMovimientoTipo === 'devolver') {
    return obtenerAporteMetaBanco(meta, banco);
  }

  const faltante = Math.max(0, meta.objetivoCentavos - meta.apartadoCentavos);
  return Math.max(0, Math.min(faltante, saldoDisponibleCentavosBanco(banco)));
}

function actualizarResumenMovimientoMeta() {
  const meta = metaMovimientoId ? obtenerMeta(metaMovimientoId) : null;
  const banco = metaMovimientoBanco ? metaMovimientoBanco.value : '';
  if (!meta || !banco) {
    return;
  }

  const esDevolver = metaMovimientoTipo === 'devolver';
  const nombreBanco = nombreVisibleBanco(banco);
  const aporteBanco = obtenerAporteMetaBanco(meta, banco);
  const disponible = saldoDisponibleCentavosBanco(banco);
  const faltante = Math.max(0, meta.objetivoCentavos - meta.apartadoCentavos);
  const maximo = esDevolver ? aporteBanco : Math.max(0, Math.min(faltante, disponible));

  metaMovimientoBancoEtiqueta.textContent = esDevolver ? 'Banco a devolver' : 'Banco de origen';
  metaMovimientoDetalle.textContent = esDevolver
    ? `Meta "${meta.nombre}": tienes ${formatearMonto(meta.apartadoCentavos / 100)} apartados. Desde ${nombreBanco} tienes ${formatearMonto(aporteBanco / 100)}.`
    : `Meta "${meta.nombre}": faltan ${formatearMonto(faltante / 100)}. En ${nombreBanco} tienes ${formatearMonto(disponible / 100)} disponibles.`;
  metaMovimientoAyuda.textContent = esDevolver
    ? `Máximo a devolver: ${formatearMonto(maximo / 100)}. El dinero volverá al saldo disponible de ${nombreBanco}.`
    : `Máximo a apartar: ${formatearMonto(maximo / 100)}.`;
}

function abrirDialogoMetaMovimiento(metaId, tipo = 'apartar', bancoPreferido = '') {
  const meta = obtenerMeta(metaId);
  if (!meta || !metaMovimientoBanco) {
    return;
  }

  const esDevolver = tipo === 'devolver';
  const opciones = [];

  if (esDevolver) {
    for (const aporte of meta.aportes) {
      if (aporte.montoCentavos > 0) {
        opciones.push({ banco: aporte.banco, monto: aporte.montoCentavos });
      }
    }
    opciones.sort((a, b) => b.monto - a.monto);
  } else {
    const faltante = Math.max(0, meta.objetivoCentavos - meta.apartadoCentavos);
    if (faltante <= 0) {
      return;
    }
    for (const banco of obtenerBancosActivos()) {
      const disponible = saldoDisponibleCentavosBanco(banco);
      if (disponible > 0) {
        opciones.push({ banco, monto: disponible });
      }
    }
    opciones.sort((a, b) => b.monto - a.monto);
  }

  if (!opciones.length) {
    return;
  }

  metaMovimientoId = meta.id;
  metaMovimientoTipo = esDevolver ? 'devolver' : 'apartar';
  metaMovimientoBanco.innerHTML = '';
  for (const opcion of opciones) {
    const option = document.createElement('option');
    option.value = opcion.banco;
    option.textContent = esDevolver
      ? `${nombreVisibleBanco(opcion.banco)} · Apartado ${formatearMonto(opcion.monto / 100)}`
      : `${nombreVisibleBanco(opcion.banco)} · Disponible ${formatearMonto(opcion.monto / 100)}`;
    metaMovimientoBanco.append(option);
  }

  const preferido = opciones.some((opcion) => opcion.banco === bancoPreferido)
    ? bancoPreferido
    : opciones[0].banco;
  metaMovimientoBanco.value = preferido;
  metaMovimientoTitulo.textContent = esDevolver ? 'Devolver dinero' : 'Apartar dinero';
  metaMovimientoMontoEtiqueta.textContent = esDevolver ? 'Monto a devolver' : 'Monto a apartar';
  botonConfirmarMetaMovimiento.textContent = esDevolver ? 'Devolver' : 'Apartar';
  metaMovimientoMonto.value = '';
  errorMetaMovimiento.textContent = '';
  actualizarResumenMovimientoMeta();

  dialogoMetaMovimiento.classList.remove('cerrando');
  dialogoMetaMovimiento.showModal();
  metaMovimientoMonto.focus({ preventScroll: true });
}

function cerrarDialogoMetaMovimiento() {
  cerrarDialogoAnimado(dialogoMetaMovimiento);
}

function usarMaximoMetaMovimiento() {
  const maximo = obtenerMaximoMetaMovimiento();
  if (maximo <= 0) {
    return;
  }

  metaMovimientoMonto.value = formatearMontoEditable(String(maximo));
  errorMetaMovimiento.textContent = '';
  metaMovimientoMonto.focus({ preventScroll: true });
}

function confirmarMetaMovimiento() {
  if (dialogoMetaMovimiento.classList.contains('cerrando')) {
    return;
  }

  errorMetaMovimiento.textContent = '';
  let campoEnfocar = metaMovimientoMonto;

  try {
    const texto = metaMovimientoMonto.value.trim();
    if (!texto) {
      throw new Error('Escribe un monto mayor que cero.');
    }

    const monto = Number(texto.replace(/\./g, '').replace(',', '.'));
    const montoCentavos = Number.isFinite(monto) ? Math.round(monto * 100) : 0;
    if (montoCentavos <= 0) {
      throw new Error('Escribe un monto mayor que cero.');
    }

    const meta = obtenerMeta(metaMovimientoId);
    if (!meta) {
      throw new Error('La meta ya no existe.');
    }

    const banco = metaMovimientoBanco ? metaMovimientoBanco.value : '';
    if (!banco) {
      campoEnfocar = metaMovimientoBanco;
      throw new Error('Selecciona un banco.');
    }
    const tipo = metaMovimientoTipo;
    const id = meta.id;

    if (tipo === 'devolver') {
      retirarApartadoMeta(id, banco, montoCentavos);
    } else {
      agregarApartadoMeta(id, banco, montoCentavos);
    }

    cerrarDialogoAnimado(dialogoMetaMovimiento, {
      alCerrar: () => {
        refrescarInterfazMetas();
        enfocarMetaDespuesDeCambio(id, tipo === 'devolver' ? '.meta-btn-devolver' : '.meta-btn-apartar');
      },
    });
  } catch (error) {
    errorMetaMovimiento.textContent = error.message;
    if (campoEnfocar) {
      campoEnfocar.focus({ preventScroll: true });
    }
  }
}


function registrarEventosMetaMovimiento() {
  if (formMetaMovimiento) {
    formMetaMovimiento.addEventListener('submit', (evento) => {
      evento.preventDefault();
      confirmarMetaMovimiento();
    });
  }

  if (botonCancelarMetaMovimiento) {
    botonCancelarMetaMovimiento.addEventListener('click', cerrarDialogoMetaMovimiento);
  }

  if (metaMovimientoBanco) {
    metaMovimientoBanco.addEventListener('change', () => {
      errorMetaMovimiento.textContent = '';
      actualizarResumenMovimientoMeta();
    });
  }

  if (metaMovimientoMonto) {
    metaMovimientoMonto.addEventListener('input', () => {
      formatearEntradaMontoEditable(metaMovimientoMonto);
      errorMetaMovimiento.textContent = '';
    });
  }

  if (metaMovimientoMax) {
    metaMovimientoMax.addEventListener('click', usarMaximoMetaMovimiento);
  }

  if (dialogoMetaMovimiento) {
    dialogoMetaMovimiento.addEventListener('cancel', (evento) => {
      evento.preventDefault();
      cerrarDialogoMetaMovimiento();
    });
    dialogoMetaMovimiento.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') {
        evento.preventDefault();
        cerrarDialogoMetaMovimiento();
      }
    });
    dialogoMetaMovimiento.addEventListener('close', () => {
      dialogoMetaMovimiento.classList.remove('cerrando');
      if (dialogoMetaMovimiento.open) {
        return;
      }
      metaMovimientoId = '';
      metaMovimientoTipo = 'apartar';
      errorMetaMovimiento.textContent = '';
      if (metaMovimientoBanco) {
        metaMovimientoBanco.innerHTML = '';
      }
    });
  }

}

export function inicializarMetaMovimientoVista({
  formatearMonto: formatearMontoDependencia,
  formatearMontoEditable: formatearMontoEditableDependencia,
  formatearEntradaMontoEditable: formatearEntradaMontoEditableDependencia,
  nombreVisibleBanco: nombreVisibleBancoDependencia,
  cerrarDialogoAnimado: cerrarDialogoAnimadoDependencia,
  refrescarInterfazMetas: refrescarInterfazMetasDependencia,
  enfocarMetaDespuesDeCambio: enfocarMetaDespuesDeCambioDependencia,
} = {}) {
  formatearMonto = formatearMontoDependencia;
  formatearMontoEditable = formatearMontoEditableDependencia;
  formatearEntradaMontoEditable = formatearEntradaMontoEditableDependencia;
  nombreVisibleBanco = nombreVisibleBancoDependencia;
  cerrarDialogoAnimado = cerrarDialogoAnimadoDependencia;
  refrescarInterfazMetas = refrescarInterfazMetasDependencia;
  enfocarMetaDespuesDeCambio = enfocarMetaDespuesDeCambioDependencia;
  registrarEventosMetaMovimiento();
}

export { abrirDialogoMetaMovimiento };

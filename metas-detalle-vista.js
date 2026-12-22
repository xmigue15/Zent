// Modal de detalle de una meta de ahorro y acciones de sus tarjetas.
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

const metasInicioLista = document.querySelector('#metas-inicio-lista');
const billeteraMetasLista = document.querySelector('#billetera-metas-lista');

let formatearMonto;
let nombreVisibleBanco;
let cerrarDialogoAnimado;
let obtenerBancoBilleteraAbierta;
let abrirDialogoMeta;
let abrirDialogoMetaMovimiento;
let confirmarEliminarMeta;

const SVG_META_OBJETIVO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="5"></circle><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"></circle></svg>';

const dialogoMetaDetalle = document.querySelector('#dialogo-meta-detalle');
const metaDetalleTitulo = document.querySelector('#meta-detalle-titulo');
const metaDetalleIcono = document.querySelector('#meta-detalle-icono');
const metaDetalleNombre = document.querySelector('#meta-detalle-nombre');
const metaDetallePorcentaje = document.querySelector('#meta-detalle-porcentaje');
const metaDetalleBarra = document.querySelector('#meta-detalle-barra');
const metaDetalleBarraRelleno = document.querySelector('#meta-detalle-barra-relleno');
const metaDetalleMontos = document.querySelector('#meta-detalle-montos');
const metaDetalleResto = document.querySelector('#meta-detalle-resto');
const metaDetalleFecha = document.querySelector('#meta-detalle-fecha');
const metaDetalleAportes = document.querySelector('#meta-detalle-aportes');
const botonMetaDetalleApartar = document.querySelector('#meta-detalle-apartar');
const botonMetaDetalleDevolver = document.querySelector('#meta-detalle-devolver');
const botonMetaDetalleEditar = document.querySelector('#meta-detalle-editar');
const botonMetaDetalleEliminar = document.querySelector('#meta-detalle-eliminar');
const botonMetaDetalleCerrar = document.querySelector('#meta-detalle-cerrar');
const botonCerrarBilletera = document.querySelector('#cerrar-vista-billetera');

let metaDetalleId = '';
let metaDetalleBanco = '';
let metaDetalleOrigen = null;

function renderizarDetalleMeta(meta) {
  if (!meta || !dialogoMetaDetalle) {
    return;
  }

  const porcentaje = porcentajeMeta(meta);
  const apartado = meta.apartadoCentavos || 0;
  const completada = apartado >= meta.objetivoCentavos;
  const faltante = Math.max(0, meta.objetivoCentavos - apartado);

  if (metaDetalleIcono) {
    const icono = obtenerIcono(meta.icono) || obtenerIcono(ICONO_META_PREDETERMINADO);
    metaDetalleIcono.innerHTML = icono ? icono.svg : SVG_META_OBJETIVO;
  }
  if (metaDetalleNombre) {
    metaDetalleNombre.textContent = meta.nombre;
  }
  if (metaDetallePorcentaje) {
    metaDetallePorcentaje.textContent = `${porcentaje}%`;
  }
  if (metaDetalleBarra) {
    metaDetalleBarra.setAttribute('aria-label', `Progreso de la meta ${meta.nombre}`);
    metaDetalleBarra.setAttribute('aria-valuenow', String(porcentaje));
  }
  if (metaDetalleBarraRelleno) {
    metaDetalleBarraRelleno.style.width = `${Math.max(0, Math.min(100, porcentaje))}%`;
  }
  if (metaDetalleMontos) {
    metaDetalleMontos.textContent = `${formatearMonto(apartado / 100)} / ${formatearMonto(meta.objetivoCentavos / 100)}`;
  }
  if (metaDetalleResto) {
    metaDetalleResto.textContent = completada
      ? 'Meta completada'
      : `Faltan ${formatearMonto(faltante / 100)}`;
  }
  if (metaDetalleFecha) {
    const calcFecha = meta.fechaLimite ? calcularAporteSugeridoMeta(meta) : null;
    if (!calcFecha) {
      metaDetalleFecha.hidden = true;
      metaDetalleFecha.textContent = '';
    } else {
      metaDetalleFecha.hidden = false;
      if (calcFecha.completada) {
        metaDetalleFecha.textContent = `Fecha límite: ${calcFecha.fechaLimiteTexto} · Meta completada`;
      } else if (calcFecha.vencida) {
        metaDetalleFecha.textContent = `Fecha límite vencida: ${calcFecha.fechaLimiteTexto}`;
      } else {
        const dias = calcFecha.diasRestantes;
        metaDetalleFecha.textContent = `Fecha límite: ${calcFecha.fechaLimiteTexto} (${dias === 0 ? 'vence hoy' : `faltan ${dias} días`}) · Aporte sugerido: ${formatearMonto(calcFecha.aporteMensualCentavos / 100)} al mes o ${formatearMonto(calcFecha.aporteSemanalCentavos / 100)} por semana.`;
      }
    }
  }
  if (metaDetalleAportes) {
    metaDetalleAportes.innerHTML = '';
    const aportes = Array.isArray(meta.aportes)
      ? meta.aportes.filter((aporte) => aporte.montoCentavos > 0)
      : [];
    if (!aportes.length) {
      const vacio = document.createElement('p');
      vacio.className = 'meta-detalle-sin-aportes';
      vacio.textContent = 'Todavía no has apartado dinero en esta meta.';
      metaDetalleAportes.append(vacio);
    } else {
      for (const aporte of aportes) {
        const fila = document.createElement('div');
        fila.className = 'meta-detalle-aporte';
        const banco = document.createElement('span');
        banco.className = 'meta-detalle-aporte-banco';
        banco.textContent = nombreVisibleBanco(aporte.banco);
        const monto = document.createElement('strong');
        monto.className = 'meta-detalle-aporte-monto';
        monto.textContent = formatearMonto(aporte.montoCentavos / 100);
        fila.append(banco, monto);
        metaDetalleAportes.append(fila);
      }
    }
  }

  const bancoContexto = metaDetalleBanco;
  const puedeApartar =
    faltante > 0 &&
    (bancoContexto
      ? saldoDisponibleCentavosBanco(bancoContexto) > 0
      : obtenerBancosActivos().some((banco) => saldoDisponibleCentavosBanco(banco) > 0));
  const puedeDevolver = bancoContexto
    ? obtenerAporteMetaBanco(meta, bancoContexto) > 0
    : apartado > 0;

  if (botonMetaDetalleApartar) {
    botonMetaDetalleApartar.disabled = !puedeApartar;
  }
  if (botonMetaDetalleDevolver) {
    botonMetaDetalleDevolver.disabled = !puedeDevolver;
  }
}

function abrirDialogoMetaDetalle(metaId, bancoContexto = '') {
  if (!dialogoMetaDetalle) {
    return;
  }
  const meta = obtenerMeta(metaId);
  if (!meta) {
    refrescarInterfazMetas();
    return;
  }

  metaDetalleId = meta.id;
  metaDetalleBanco = bancoContexto || '';
  const activo = document.activeElement;
  metaDetalleOrigen =
    activo && activo instanceof HTMLElement && activo !== document.body ? activo : null;

  renderizarDetalleMeta(meta);
  dialogoMetaDetalle.classList.remove('cerrando');
  dialogoMetaDetalle.showModal();
  if (metaDetalleTitulo) {
    metaDetalleTitulo.focus({ preventScroll: true });
  }
}

function cerrarDialogoMetaDetalle(alCerrar = null) {
  if (!dialogoMetaDetalle) {
    return;
  }
  if (!dialogoMetaDetalle.open) {
    if (typeof alCerrar === 'function') {
      alCerrar();
    }
    return;
  }

  cerrarDialogoAnimado(dialogoMetaDetalle, {
    alCerrar: () => {
      const origen = metaDetalleOrigen;
      metaDetalleOrigen = null;
      if (origen && document.contains(origen) && typeof origen.focus === 'function') {
        origen.focus({ preventScroll: true });
      }
      if (typeof alCerrar === 'function') {
        alCerrar();
      }
    },
  });
}

function manejarClickAccionMeta(evento) {
  const boton = evento.target.closest('button[data-accion-meta]');
  if (!boton || boton.disabled) {
    return;
  }
  const lista = evento.currentTarget;
  if (!lista || !lista.contains(boton)) {
    return;
  }

  const metaId = boton.dataset.metaId || boton.closest('.meta-item')?.dataset.metaId;
  if (!metaId) {
    return;
  }

  const esBilletera = lista === billeteraMetasLista;
  const bancoContexto = esBilletera ? obtenerBancoBilleteraAbierta() : '';
  const accion = boton.dataset.accionMeta;
  if (accion === 'apartar' || accion === 'devolver') {
    abrirDialogoMetaMovimiento(metaId, accion, bancoContexto);
  } else if (accion === 'detalle') {
    abrirDialogoMetaDetalle(metaId, bancoContexto);
  }
}


function registrarEventosDetalleMeta() {
  if (metasInicioLista) {
    metasInicioLista.addEventListener('click', manejarClickAccionMeta);
  }
  if (billeteraMetasLista) {
    billeteraMetasLista.addEventListener('click', manejarClickAccionMeta);
  }
  if (botonMetaDetalleCerrar) {
    botonMetaDetalleCerrar.addEventListener('click', () => cerrarDialogoMetaDetalle());
  }

  if (botonMetaDetalleApartar) {
    botonMetaDetalleApartar.addEventListener('click', () => {
      if (botonMetaDetalleApartar.disabled) {
        return;
      }
      const id = metaDetalleId;
      const banco = metaDetalleBanco;
      if (!id) {
        return;
      }
      cerrarDialogoMetaDetalle(() => abrirDialogoMetaMovimiento(id, 'apartar', banco));
    });
  }

  if (botonMetaDetalleDevolver) {
    botonMetaDetalleDevolver.addEventListener('click', () => {
      if (botonMetaDetalleDevolver.disabled) {
        return;
      }
      const id = metaDetalleId;
      const banco = metaDetalleBanco;
      if (!id) {
        return;
      }
      cerrarDialogoMetaDetalle(() => abrirDialogoMetaMovimiento(id, 'devolver', banco));
    });
  }

  if (botonMetaDetalleEditar) {
    botonMetaDetalleEditar.addEventListener('click', () => {
      const id = metaDetalleId;
      if (!id) {
        return;
      }
      cerrarDialogoMetaDetalle(() => abrirDialogoMeta(id));
    });
  }

  if (botonMetaDetalleEliminar) {
    botonMetaDetalleEliminar.addEventListener('click', () => {
      const id = metaDetalleId;
      const banco = metaDetalleBanco;
      if (!id) {
        return;
      }
      cerrarDialogoMetaDetalle(() =>
        confirmarEliminarMeta(id, { bancoContexto: banco, reabrirDetalle: true })
      );
    });
  }

  if (dialogoMetaDetalle) {
    dialogoMetaDetalle.addEventListener('cancel', (evento) => {
      evento.preventDefault();
      cerrarDialogoMetaDetalle();
    });
    dialogoMetaDetalle.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') {
        evento.preventDefault();
        cerrarDialogoMetaDetalle();
      }
    });
    dialogoMetaDetalle.addEventListener('close', () => {
      dialogoMetaDetalle.classList.remove('cerrando');
      if (dialogoMetaDetalle.open) {
        return;
      }
      metaDetalleId = '';
      metaDetalleBanco = '';
    });
  }
}

export function inicializarDetalleMetaVista({
  formatearMonto: formatearMontoDependencia,
  nombreVisibleBanco: nombreVisibleBancoDependencia,
  cerrarDialogoAnimado: cerrarDialogoAnimadoDependencia,
  obtenerBancoBilleteraAbierta: obtenerBancoBilleteraAbiertaDependencia,
  abrirDialogoMeta: abrirDialogoMetaDependencia,
  abrirDialogoMetaMovimiento: abrirDialogoMetaMovimientoDependencia,
  confirmarEliminarMeta: confirmarEliminarMetaDependencia,
} = {}) {
  formatearMonto = formatearMontoDependencia;
  nombreVisibleBanco = nombreVisibleBancoDependencia;
  cerrarDialogoAnimado = cerrarDialogoAnimadoDependencia;
  obtenerBancoBilleteraAbierta = obtenerBancoBilleteraAbiertaDependencia;
  abrirDialogoMeta = abrirDialogoMetaDependencia;
  abrirDialogoMetaMovimiento = abrirDialogoMetaMovimientoDependencia;
  confirmarEliminarMeta = confirmarEliminarMetaDependencia;
  registrarEventosDetalleMeta();
}

export { abrirDialogoMetaDetalle };

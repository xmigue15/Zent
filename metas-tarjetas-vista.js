// Tarjetas y resúmenes de metas de ahorro en Inicio y en la billetera.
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
let nombreVisibleBanco;
let renderizarBancos;
let renderizar;
let obtenerBancoBilleteraAbierta;

const SVG_META_OBJETIVO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="5"></circle><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"></circle></svg>';

const metasInicio = document.querySelector('#metas-inicio');
const metasInicioResumen = document.querySelector('#metas-inicio-resumen');
const metasInicioLista = document.querySelector('#metas-inicio-lista');
const metasInicioVacio = document.querySelector('#metas-inicio-vacio');
const botonNuevaMetaInicio = document.querySelector('#metas-inicio-nueva');
const billeteraApartado = document.querySelector('#billetera-apartado');
const billeteraDisponible = document.querySelector('#billetera-disponible');
const billeteraMetasLista = document.querySelector('#billetera-metas-lista');
const billeteraMetasVacio = document.querySelector('#billetera-metas-vacio');

const botonCerrarBilletera = document.querySelector('#cerrar-vista-billetera');

function actualizarResumenMetasBilletera(banco) {
  if (!banco) {
    return;
  }

  if (billeteraApartado) {
    billeteraApartado.textContent = formatearMonto(totalApartadoCentavosBanco(banco) / 100);
  }

  if (billeteraDisponible) {
    billeteraDisponible.textContent = formatearMonto(saldoDisponibleCentavosBanco(banco) / 100);
  }
}

function crearItemMeta(
  meta,
  { etiqueta = 'div', contextoBanco = '', mostrarDesglose = false, acciones = false } = {}
) {
  const porcentaje = porcentajeMeta(meta);
  const apartado = meta.apartadoCentavos || 0;
  const completada = apartado >= meta.objetivoCentavos;
  const faltanteCentavos = Math.max(0, meta.objetivoCentavos - apartado);

  const item = document.createElement(etiqueta);
  item.className = 'meta-item';
  item.dataset.metaId = meta.id;
  if (completada) {
    item.dataset.completada = 'true';
  }

  const cabecera = document.createElement('div');
  cabecera.className = 'meta-item-cabecera';

  const icono = document.createElement('span');
  icono.className = 'meta-item-icono';
  icono.setAttribute('aria-hidden', 'true');
  const iconoMeta = obtenerIcono(meta.icono) || obtenerIcono(ICONO_META_PREDETERMINADO);
  icono.innerHTML = iconoMeta ? iconoMeta.svg : SVG_META_OBJETIVO;

  const info = document.createElement('div');
  info.className = 'meta-item-info';

  const nombre = document.createElement('span');
  nombre.className = 'meta-item-nombre';
  nombre.textContent = meta.nombre;
  info.append(nombre);

  if (contextoBanco) {
    const contexto = document.createElement('span');
    contexto.className = 'meta-item-contexto-banco';
    contexto.textContent = `Aporte desde este banco: ${formatearMonto(
      obtenerAporteMetaBanco(meta, contextoBanco) / 100
    )}`;
    info.append(contexto);
  }
  if (meta.fechaLimite) {
    const calcFecha = calcularAporteSugeridoMeta(meta);
    if (calcFecha) {
      const fechaEl = document.createElement('span');
      fechaEl.className = 'meta-item-fecha';
      if (calcFecha.completada) {
        fechaEl.textContent = `Fecha límite: ${calcFecha.fechaLimiteTexto} · Meta completada`;
      } else if (calcFecha.vencida) {
        fechaEl.textContent = `Fecha límite vencida: ${calcFecha.fechaLimiteTexto}`;
      } else {
        fechaEl.textContent = `Fecha límite: ${calcFecha.fechaLimiteTexto} · Aparta ${formatearMonto(calcFecha.aporteMensualCentavos / 100)} al mes (${formatearMonto(calcFecha.aporteSemanalCentavos / 100)} por semana)`;
      }
      info.append(fechaEl);
    }
  }

  const porcentajeEl = document.createElement('span');
  porcentajeEl.className = 'meta-item-porcentaje';
  porcentajeEl.textContent = `${porcentaje}%`;
  cabecera.append(icono, info, porcentajeEl);

  const barra = document.createElement('div');
  barra.className = 'meta-barra';
  barra.setAttribute('role', 'progressbar');
  barra.setAttribute('aria-label', `Progreso de la meta ${meta.nombre}`);
  barra.setAttribute('aria-valuemin', '0');
  barra.setAttribute('aria-valuemax', '100');
  barra.setAttribute('aria-valuenow', String(porcentaje));

  const relleno = document.createElement('span');
  relleno.className = 'meta-barra-relleno';
  relleno.style.width = `${Math.max(0, Math.min(100, porcentaje))}%`;
  barra.append(relleno);

  const pie = document.createElement('div');
  pie.className = 'meta-item-pie';

  const montos = document.createElement('span');
  montos.className = 'meta-item-montos';
  montos.textContent = `${formatearMonto(apartado / 100)} / ${formatearMonto(meta.objetivoCentavos / 100)}`;

  const resto = document.createElement('span');
  resto.className = 'meta-item-resto';
  resto.textContent = completada ? 'Meta completada' : `Faltan ${formatearMonto(faltanteCentavos / 100)}`;
  pie.append(montos, resto);

  item.append(cabecera, barra, pie);

  if (mostrarDesglose) {
    const desglose = document.createElement('div');
    desglose.className = 'meta-item-desglose';
    const aportes = Array.isArray(meta.aportes)
      ? meta.aportes.filter((aporte) => aporte.montoCentavos > 0)
      : [];

    if (!aportes.length) {
      const vacio = document.createElement('span');
      vacio.className = 'meta-sin-aportes';
      vacio.textContent = 'Aún no has apartado dinero en esta meta.';
      desglose.append(vacio);
    } else {
      for (const aporte of aportes) {
        const chip = document.createElement('span');
        chip.className = 'meta-desglose-aporte';
        const banco = document.createElement('span');
        banco.className = 'meta-desglose-banco';
        banco.textContent = nombreVisibleBanco(aporte.banco);
        const monto = document.createElement('strong');
        monto.className = 'meta-desglose-monto';
        monto.textContent = formatearMonto(aporte.montoCentavos / 100);
        chip.append(banco, monto);
        desglose.append(chip);
      }
    }
    item.append(desglose);
  }

  if (acciones) {
    let puedeApartar;
    if (contextoBanco) {
      puedeApartar = faltanteCentavos > 0 && saldoDisponibleCentavosBanco(contextoBanco) > 0;
    } else {
      puedeApartar =
        faltanteCentavos > 0 &&
        obtenerBancosActivos().some((banco) => saldoDisponibleCentavosBanco(banco) > 0);
    }
    const aporteContexto = contextoBanco ? obtenerAporteMetaBanco(meta, contextoBanco) : apartado;

    const contenedorAcciones = document.createElement('div');
    contenedorAcciones.className = 'meta-item-acciones';

    const botonApartar = document.createElement('button');
    botonApartar.type = 'button';
    botonApartar.className = 'meta-btn-accion meta-btn-apartar';
    botonApartar.dataset.accionMeta = 'apartar';
    botonApartar.dataset.metaId = meta.id;
    botonApartar.textContent = 'Apartar';
    botonApartar.disabled = !puedeApartar;

    const botonDevolver = document.createElement('button');
    botonDevolver.type = 'button';
    botonDevolver.className = 'meta-btn-accion meta-btn-devolver';
    botonDevolver.dataset.accionMeta = 'devolver';
    botonDevolver.dataset.metaId = meta.id;
    botonDevolver.textContent = 'Devolver';
    botonDevolver.disabled = aporteContexto <= 0;

    const botonDetalle = document.createElement('button');
    botonDetalle.type = 'button';
    botonDetalle.className = 'meta-btn-accion meta-btn-detalle';
    botonDetalle.dataset.accionMeta = 'detalle';
    botonDetalle.dataset.metaId = meta.id;
    botonDetalle.textContent = 'Detalle';

    contenedorAcciones.append(botonApartar, botonDevolver, botonDetalle);
    item.append(contenedorAcciones);
  }

  return item;
}

export function renderizarMetasInicio() {
  if (!metasInicio) {
    return;
  }

  const metas = obtenerMetas();
  const hayMetas = metas.length > 0;

  metasInicio.hidden = false;
  metasInicioLista.innerHTML = '';
  metasInicioLista.hidden = !hayMetas;
  if (metasInicioVacio) {
    metasInicioVacio.hidden = hayMetas;
  }

  if (!hayMetas) {
    metasInicioResumen.textContent = '';
    return;
  }

  metasInicioResumen.textContent = `${metas.length} ${metas.length === 1 ? 'meta' : 'metas'}`;

  for (const meta of metas) {
    metasInicioLista.append(crearItemMeta(meta, { mostrarDesglose: true, acciones: true }));
  }
}

function refrescarInterfazMetas() {
  renderizarBancos();
  renderizar();

  const bancoAbierto = obtenerBancoBilleteraAbierta();
  if (bancoAbierto) {
    renderizarMetasBilletera(bancoAbierto);
  }
}

export function renderizarMetasBilletera(banco) {
  if (!billeteraMetasLista) {
    return;
  }

  actualizarResumenMetasBilletera(banco);

  const metas = obtenerMetasBanco(banco);
  const hayMetas = metas.length > 0;
  billeteraMetasLista.innerHTML = '';
  billeteraMetasLista.hidden = !hayMetas;
  billeteraMetasVacio.hidden = hayMetas;

  for (const meta of metas) {
    billeteraMetasLista.append(crearItemMeta(meta, { contextoBanco: banco, acciones: true }));
  }
}

function enfocarMetaDespuesDeCambio(metaId, selectorPreferido = '[data-accion-meta="detalle"]') {
  const bancoAbierto = obtenerBancoBilleteraAbierta();
  const contenedor = bancoAbierto ? billeteraMetasLista : metasInicioLista;
  if (contenedor && metaId) {
    const item = contenedor.querySelector(`.meta-item[data-meta-id="${CSS.escape(metaId)}"]`);
    const boton = item ? item.querySelector(selectorPreferido) : null;
    if (boton && !boton.disabled) {
      boton.focus({ preventScroll: true });
      return;
    }
    const detalle = item ? item.querySelector('[data-accion-meta="detalle"]') : null;
    if (detalle) {
      detalle.focus({ preventScroll: true });
      return;
    }
  }

  if (bancoAbierto) {
    if (botonCerrarBilletera) {
      botonCerrarBilletera.focus({ preventScroll: true });
    }
  } else if (botonNuevaMetaInicio) {
    botonNuevaMetaInicio.focus({ preventScroll: true });
  }
}


export function inicializarTarjetasMetaVista({
  formatearMonto: formatearMontoDependencia,
  formatearMontoEditable: formatearMontoEditableDependencia,
  nombreVisibleBanco: nombreVisibleBancoDependencia,
  renderizarBancos: renderizarBancosDependencia,
  renderizar: renderizarDependencia,
  obtenerBancoBilleteraAbierta: obtenerBancoBilleteraAbiertaDependencia,
} = {}) {
  formatearMonto = formatearMontoDependencia;
  formatearMontoEditable = formatearMontoEditableDependencia;
  nombreVisibleBanco = nombreVisibleBancoDependencia;
  renderizarBancos = renderizarBancosDependencia;
  renderizar = renderizarDependencia;
  obtenerBancoBilleteraAbierta = obtenerBancoBilleteraAbiertaDependencia;
}

export { refrescarInterfazMetas, enfocarMetaDespuesDeCambio };

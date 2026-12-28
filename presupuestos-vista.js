/**
 * Pantalla y editor de Presupuestos mensuales (Inicio, Estadisticas y Ajustes).
 * Datos y reglas: presupuestos.js. Formato y fechas: callbacks de app.js.
 */

import {
  LIMITE_MONTO_PRESUPUESTO,
  obtenerPresupuestos,
  guardarPresupuestos,
  obtenerLimitePresupuesto,
  calcularPresupuestosDelMes,
} from './presupuestos.js';
import { obtenerCategorias, obtenerCategoria } from './categorias.js';
import { obtenerMovimientos } from './expenses.js';
import { obtenerIcono } from './iconos.js';
import { LIMITE_MONTO_TEXTO, aCentavos } from './dinero.js';
import { procesarAlertasPresupuestos, manejarErrorAvisos } from './alertas.js';

let formatearMonto;
let formatearMontoEditable;
let formatearEntradaMontoInput;
let inicializada = false;

const presupuestosInicio = document.querySelector('#presupuestos-inicio');
const presupuestosInicioResumen = document.querySelector('#presupuestos-inicio-resumen');
const presupuestosInicioLista = document.querySelector('#presupuestos-inicio-lista');
const presupuestosInicioMensaje = document.querySelector('#presupuestos-inicio-mensaje');
const presupuestosStatsLista = document.querySelector('#presupuestos-stats-lista');
const presupuestosStatsVacio = document.querySelector('#presupuestos-stats-vacio');
const presupuestosStatsResumen = document.querySelector('#stats-presupuestos-resumen');

const ajustesEditorPresupuestos = document.querySelector('#ajustes-editor-presupuestos');
const ajustesPresupuestosLista = document.querySelector('#ajustes-presupuestos-lista');
const ajustesPresupuestosVacio = document.querySelector('#ajustes-presupuestos-vacio');
const ajustesPresupuestosResumen = document.querySelector('#ajustes-presupuestos-resumen');
const botonConfigurarPresupuestos = document.querySelector('#ajustes-presupuestos-configurar');
const ajustesPresupuestosEstado = document.querySelector('#ajustes-presupuestos-estado');
const ajustesPresupuestosError = document.querySelector('#ajustes-presupuestos-error');
const ajustesPresupuestosTituloEditor = document.querySelector('#ajustes-presupuestos-titulo-editor');
const botonVolverEditorPresupuestos = document.querySelector('#ajustes-presupuestos-volver');
const botonCancelarPresupuestos = document.querySelector('#ajustes-presupuestos-cancelar');
const botonGuardarPresupuestos = document.querySelector('#ajustes-presupuestos-guardar');

const dialogoAjustes = document.querySelector('#dialogo-ajustes');
const ajustesVistaPrincipal = document.querySelector('#ajustes-vista-principal');
const ajustesEditorCategoria = document.querySelector('#ajustes-editor-categoria');

function crearItemPresupuesto(entrada, etiqueta = 'div') {
  const item = document.createElement(etiqueta);
  item.className = 'presupuesto-item';
  item.dataset.estado = entrada.estado;

  const cabecera = document.createElement('div');
  cabecera.className = 'presupuesto-item-cabecera';

  const iconoContenedor = document.createElement('span');
  iconoContenedor.className = 'presupuesto-item-icono';
  iconoContenedor.setAttribute('aria-hidden', 'true');
  const icono = obtenerIcono(entrada.icono);
  iconoContenedor.innerHTML = icono ? icono.svg : '';

  const nombre = document.createElement('span');
  nombre.className = 'presupuesto-item-nombre';
  nombre.textContent = entrada.nombre;

  const porcentaje = document.createElement('span');
  porcentaje.className = 'presupuesto-item-porcentaje';
  porcentaje.textContent = `${entrada.porcentaje}%`;

  cabecera.append(iconoContenedor, nombre, porcentaje);

  const barra = document.createElement('div');
  barra.className = 'presupuesto-barra';
  barra.setAttribute('role', 'progressbar');
  barra.setAttribute('aria-label', `Uso del presupuesto de ${entrada.nombre}`);
  barra.setAttribute('aria-valuemin', '0');
  barra.setAttribute('aria-valuemax', '100');
  barra.setAttribute('aria-valuenow', String(Math.min(100, Math.max(0, entrada.porcentaje))));
  barra.setAttribute('aria-valuetext', `${entrada.porcentaje}% usado`);

  const relleno = document.createElement('span');
  relleno.className = 'presupuesto-barra-relleno';
  relleno.style.width = `${Math.min(100, Math.max(0, entrada.porcentajeExacto))}%`;
  barra.append(relleno);

  const pie = document.createElement('div');
  pie.className = 'presupuesto-item-pie';

  const montos = document.createElement('span');
  montos.className = 'presupuesto-item-montos';
  montos.textContent = `${formatearMonto(entrada.gastadoCentavos / 100)} / ${formatearMonto(entrada.limiteCentavos / 100)}`;

  const resto = document.createElement('span');
  resto.className = 'presupuesto-item-resto';
  if (entrada.estado === 'excedido') {
    resto.textContent =
      entrada.excesoCentavos > 0
        ? `Excedido por ${formatearMonto(entrada.excesoCentavos / 100)}`
        : 'Límite alcanzado';
  } else {
    resto.textContent = `Restante ${formatearMonto(entrada.restanteCentavos / 100)}`;
  }

  pie.append(montos, resto);
  item.append(cabecera, barra, pie);

  return item;
}

export function renderizarPresupuestosInicio(movimientos = obtenerMovimientos(), fecha = new Date()) {
  if (!presupuestosInicio) {
    return;
  }

  const entradas = calcularPresupuestosDelMes(
    movimientos,
    obtenerCategorias('gasto'),
    fecha,
    obtenerPresupuestos()
  );

  presupuestosInicioLista.innerHTML = '';
  presupuestosInicioMensaje.hidden = true;
  presupuestosInicioMensaje.textContent = '';
  presupuestosInicio.hidden = entradas.length === 0;

  if (entradas.length === 0) {
    delete presupuestosInicio.dataset.estado;
    presupuestosInicioResumen.textContent = '';
    presupuestosInicioLista.hidden = true;
    return;
  }

  const enRiesgo = entradas.filter((entrada) => entrada.estado !== 'normal');
  presupuestosInicio.dataset.estado = enRiesgo.length > 0 ? 'alerta' : 'normal';
  presupuestosInicioResumen.textContent =
    enRiesgo.length > 0 ? `${enRiesgo.length} en alerta` : 'Al día';

  if (enRiesgo.length === 0) {
    presupuestosInicioLista.hidden = true;
    presupuestosInicioMensaje.hidden = false;
    presupuestosInicioMensaje.textContent =
      'Todo bajo control: ningún presupuesto ha llegado al 80 % este mes.';
    return;
  }

  presupuestosInicioLista.hidden = false;
  for (const entrada of enRiesgo) {
    presupuestosInicioLista.append(crearItemPresupuesto(entrada));
  }
}

export function renderizarPresupuestosStats(movimientos = obtenerMovimientos(), fecha = new Date()) {
  if (!presupuestosStatsLista) {
    return;
  }

  const entradas = calcularPresupuestosDelMes(
    movimientos,
    obtenerCategorias('gasto'),
    fecha,
    obtenerPresupuestos()
  );

  presupuestosStatsLista.innerHTML = '';
  const hayPresupuestos = entradas.length > 0;
  presupuestosStatsLista.hidden = !hayPresupuestos;
  presupuestosStatsVacio.hidden = hayPresupuestos;
  presupuestosStatsResumen.textContent = hayPresupuestos
    ? `${entradas.length} ${entradas.length === 1 ? 'categoría' : 'categorías'}`
    : '';

  for (const entrada of entradas) {
    presupuestosStatsLista.append(crearItemPresupuesto(entrada, 'li'));
  }
}

/* ---------- Presupuestos mensuales ---------- */

function mostrarEstadoPresupuestosAjustes(texto = '', esError = false) {
  if (!ajustesPresupuestosEstado) {
    return;
  }

  ajustesPresupuestosEstado.textContent = texto;
  ajustesPresupuestosEstado.classList.toggle(
    'ajustes-estado-error',
    Boolean(esError) && Boolean(texto)
  );
}

export function renderizarResumenPresupuestosAjustes() {
  if (!ajustesPresupuestosResumen) {
    return;
  }

  const presupuestos = obtenerPresupuestos();
  const activos = obtenerCategorias('gasto').filter(
    (categoria) => obtenerLimitePresupuesto(categoria.nombre, presupuestos) > 0
  ).length;

  ajustesPresupuestosResumen.textContent =
    activos === 0
      ? 'Sin presupuestos configurados'
      : `${activos} ${activos === 1 ? 'categoría' : 'categorías'} con límite`;
}

function renderizarEditorPresupuestosAjustes() {
  const categorias = obtenerCategorias('gasto');
  const presupuestos = obtenerPresupuestos();
  ajustesPresupuestosLista.innerHTML = '';

  const hayCategorias = categorias.length > 0;
  ajustesPresupuestosLista.hidden = !hayCategorias;
  ajustesPresupuestosVacio.hidden = hayCategorias;

  for (const categoria of categorias) {
    const item = document.createElement('div');
    item.className = 'ajustes-presupuesto';
    item.dataset.categoriaId = categoria.id;
    item.setAttribute('role', 'listitem');

    const icono = obtenerIcono(categoria.icono);
    const iconoContenedor = document.createElement('span');
    iconoContenedor.className = 'ajustes-categoria-icono';
    iconoContenedor.setAttribute('aria-hidden', 'true');
    iconoContenedor.innerHTML = icono ? icono.svg : '';

    const info = document.createElement('div');
    info.className = 'ajustes-presupuesto-info';

    const nombre = document.createElement('span');
    nombre.className = 'ajustes-presupuesto-nombre';
    nombre.textContent = categoria.nombre;

    const ayuda = document.createElement('span');
    ayuda.className = 'ajustes-presupuesto-hint';
    ayuda.textContent = 'Límite mensual';

    info.append(nombre, ayuda);

    const campo = document.createElement('div');
    campo.className = 'ajustes-presupuesto-campo';

    const simbolo = document.createElement('span');
    simbolo.className = 'ajustes-presupuesto-simbolo';
    simbolo.setAttribute('aria-hidden', 'true');
    simbolo.textContent = '$';

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.autocomplete = 'off';
    input.className = 'ajustes-presupuesto-input';
    input.placeholder = 'Sin límite';
    input.dataset.categoriaId = categoria.id;
    input.setAttribute('aria-label', `Límite mensual para ${categoria.nombre}`);

    const limite = obtenerLimitePresupuesto(categoria.nombre, presupuestos);
    if (limite > 0) {
      input.value = formatearMontoEditable(String(Math.round(limite * 100)));
    }

    input.addEventListener('input', () => {
      formatearEntradaMontoInput(input);
      ajustesPresupuestosError.textContent = '';
    });

    campo.append(simbolo, input);
    item.append(iconoContenedor, info, campo);
    ajustesPresupuestosLista.append(item);
  }
}

export function abrirEditorPresupuestosAjustes() {
  ajustesVistaPrincipal.hidden = true;
  ajustesEditorCategoria.hidden = true;
  ajustesEditorPresupuestos.hidden = false;
  ajustesPresupuestosError.textContent = '';
  mostrarEstadoPresupuestosAjustes('');
  renderizarEditorPresupuestosAjustes();
  dialogoAjustes.scrollTop = 0;
  ajustesPresupuestosTituloEditor.focus({ preventScroll: true });
}

export function volverDeEditorPresupuestosAjustes() {
  ajustesEditorPresupuestos.hidden = true;
  ajustesEditorCategoria.hidden = true;
  ajustesVistaPrincipal.hidden = false;
  ajustesPresupuestosError.textContent = '';
  dialogoAjustes.scrollTop = 0;
  botonConfigurarPresupuestos.focus({ preventScroll: true });
}

function guardarPresupuestosAjustes() {
  ajustesPresupuestosError.textContent = '';
  const filas = [...ajustesPresupuestosLista.querySelectorAll('.ajustes-presupuesto')];
  const entradas = [];
  let primerError = '';
  let primerInput = null;

  for (const fila of filas) {
    const input = fila.querySelector('.ajustes-presupuesto-input');
    const categoria = obtenerCategoria(fila.dataset.categoriaId);
    if (!categoria || categoria.tipo !== 'gasto') {
      continue;
    }

    const texto = input.value.trim();
    if (!texto) {
      continue;
    }

    const numero = Number(texto.replace(/\./g, '').replace(',', '.'));
    const centavos = Number.isFinite(numero) ? aCentavos(numero) : 0;

    if (centavos <= 0) {
      if (!primerError) {
        primerError = `El límite de «${categoria.nombre}» debe ser mayor que cero.`;
        primerInput = input;
      }
      continue;
    }

    if (centavos > aCentavos(LIMITE_MONTO_PRESUPUESTO)) {
      if (!primerError) {
        primerError = `El límite de «${categoria.nombre}» no puede superar $${LIMITE_MONTO_TEXTO},00.`;
        primerInput = input;
      }
      continue;
    }

    entradas.push({ categoria: categoria.nombre, limite: centavos / 100 });
  }

  if (primerError) {
    ajustesPresupuestosError.textContent = primerError;
    primerInput.focus({ preventScroll: true });
    return;
  }

  try {
    guardarPresupuestos(entradas);
    renderizarResumenPresupuestosAjustes();
    renderizarPresupuestosInicio();
    renderizarPresupuestosStats();
    procesarAlertasPresupuestos().catch(manejarErrorAvisos);
    ajustesEditorPresupuestos.hidden = true;
    ajustesVistaPrincipal.hidden = false;
    dialogoAjustes.scrollTop = 0;
    mostrarEstadoPresupuestosAjustes('Presupuestos guardados.');
    botonConfigurarPresupuestos.focus({ preventScroll: true });
  } catch (error) {
    ajustesPresupuestosError.textContent =
      error && error.message ? error.message : 'No se pudieron guardar los presupuestos.';
  }
}

function registrarEventosPresupuestos() {
  botonConfigurarPresupuestos.addEventListener('click', abrirEditorPresupuestosAjustes);
  botonVolverEditorPresupuestos.addEventListener('click', volverDeEditorPresupuestosAjustes);
  botonCancelarPresupuestos.addEventListener('click', volverDeEditorPresupuestosAjustes);
  botonGuardarPresupuestos.addEventListener('click', guardarPresupuestosAjustes);
}

export function editorPresupuestosAbierto() {
  return Boolean(ajustesEditorPresupuestos && !ajustesEditorPresupuestos.hidden);
}

export function prepararPresupuestosAjustes() {
  ajustesEditorPresupuestos.hidden = true;
  ajustesPresupuestosError.textContent = '';
  mostrarEstadoPresupuestosAjustes('');
  renderizarResumenPresupuestosAjustes();
}

export function limpiarPresupuestosAjustes() {
  ajustesEditorPresupuestos.hidden = true;
  ajustesPresupuestosError.textContent = '';
  mostrarEstadoPresupuestosAjustes('');
}

export function inicializarVistaPresupuestos(dependencias) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  formatearMonto = dependencias.formatearMonto;
  formatearMontoEditable = dependencias.formatearMontoEditable;
  formatearEntradaMontoInput = dependencias.formatearEntradaMontoInput;

  registrarEventosPresupuestos();
}

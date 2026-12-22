// Gráficos de Estadísticas: dona por categoría y pastel por período.

import { obtenerBancosActivos, obtenerSaldoBanco } from './bancos.js';
import { obtenerMovimientos } from './expenses.js';
import { obtenerCategorias } from './categorias.js';
import { obtenerPresupuestos, calcularPresupuestosDelMes } from './presupuestos.js';
import { obtenerMetas } from './metas.js';
import { calcularResumenMensual } from './resumen-mensual.js';
import { SVG_BANCO } from './iconos-ui.js';

import {
  MESES_CORTOS,
  MESES_LARGOS,
  PALETA_CATEGORIAS,
  COLOR_SIN_CATEGORIA,
  COLOR_OTROS_SIN_CATEGORIA,
  COLOR_OTROS,
  COLOR_INGRESOS,
  COLOR_GASTOS,
  COLOR_AHORRO,
  COLOR_LINEA,
  COLOR_LINEA_VACIA,
  MAX_LEYENDA_CATEGORIAS,
  estadoEstadisticas,
  centavosDeMovimiento,
  fechaDeMovimiento,
  calcularPorcentajes,
} from './estadisticas-comun-vista.js';

const statsVolver = document.querySelector('#stats-volver');
const statsBancoTarjeta = document.querySelector('#stats-banco-tarjeta');
const statsBancoLogo = document.querySelector('#stats-banco-logo');
const statsBancoNombre = document.querySelector('#stats-banco-nombre');
const statsBancoSubtitulo = document.querySelector('#stats-banco-subtitulo');
const statsBancoMonto = document.querySelector('#stats-banco-monto');
const statsBancoActivos = document.querySelector('#stats-banco-activos');
const statsBancoMovimientos = document.querySelector('#stats-banco-movimientos');
const statsTipoBoton = document.querySelector('#stats-tipo');
const statsTipoTexto = document.querySelector('#stats-tipo-texto');
const statsPeriodoBotones = document.querySelectorAll('.stats-periodo-opcion');
const statsPeriodoTitulo = document.querySelector('#stats-periodo-titulo');
const statsDona = document.querySelector('#stats-dona');
const statsDonaPorcentaje = document.querySelector('#stats-dona-porcentaje');
const statsLeyendaCategorias = document.querySelector('#stats-leyenda-categorias');
const statsPastel = document.querySelector('#stats-pastel');
const statsLeyendaPeriodo = document.querySelector('#stats-leyenda-periodo');
const statsLineaBotones = document.querySelectorAll('.stats-linea-opcion');
const statsLineaPill = document.querySelector('#stats-linea-pill');
const statsLineaTitulo = document.querySelector('#stats-linea-titulo');
const statsLinea = document.querySelector('#stats-linea');
const statsLineaVacio = document.querySelector('#stats-linea-vacio');
const statsLineaMeses = document.querySelector('#stats-linea-meses');
const resumenMensual = document.querySelector('#resumen-mensual');
const resumenMensualPeriodo = document.querySelector('#resumen-mensual-periodo');
const resumenMensualMovimientos = document.querySelector('#resumen-mensual-movimientos');
const resumenMensualBalanceBloque = document.querySelector('#resumen-mensual-balance-bloque');
const resumenMensualBalanceMonto = document.querySelector('#resumen-mensual-balance-monto');
const resumenMensualBalanceAyuda = document.querySelector('#resumen-mensual-balance-ayuda');
const resumenMensualIngresos = document.querySelector('#resumen-mensual-ingresos');
const resumenMensualIngresosVariacion = document.querySelector(
  '#resumen-mensual-ingresos-variacion'
);
const resumenMensualGastos = document.querySelector('#resumen-mensual-gastos');
const resumenMensualGastosVariacion = document.querySelector('#resumen-mensual-gastos-variacion');
const resumenMensualCategoria = document.querySelector('#resumen-mensual-categoria');
const resumenMensualCategoriaDetalle = document.querySelector('#resumen-mensual-categoria-detalle');
const resumenMensualDiaGasto = document.querySelector('#resumen-mensual-dia-gasto');
const resumenMensualDiaGastoDetalle = document.querySelector('#resumen-mensual-dia-gasto-detalle');
const resumenMensualPromedio = document.querySelector('#resumen-mensual-promedio');
const resumenMensualPromedioDetalle = document.querySelector('#resumen-mensual-promedio-detalle');
const resumenMensualDiaActivo = document.querySelector('#resumen-mensual-dia-activo');
const resumenMensualDiaActivoDetalle = document.querySelector('#resumen-mensual-dia-activo-detalle');
const resumenMensualPresupuestosBloque = document.querySelector(
  '#resumen-mensual-presupuestos-bloque'
);
const resumenMensualPresupuestos = document.querySelector('#resumen-mensual-presupuestos');
const resumenMensualPresupuestosDetalle = document.querySelector(
  '#resumen-mensual-presupuestos-detalle'
);
const resumenMensualMetasBloque = document.querySelector('#resumen-mensual-metas-bloque');
const resumenMensualMetas = document.querySelector('#resumen-mensual-metas');
const resumenMensualMetasDetalle = document.querySelector('#resumen-mensual-metas-detalle');


let formatearMonto;

function renderizarDonaStats(movimientos, ahora) {
  const anioActual = ahora.getFullYear();
  const mesActual = ahora.getMonth();
  const totales = new Map();
  let totalCentavos = 0;

  for (const movimiento of movimientos) {
    if (movimiento.tipo !== estadoEstadisticas.tipo) continue;

    const fecha = fechaDeMovimiento(movimiento);
    if (!fecha || fecha.getFullYear() !== anioActual) continue;
    if (estadoEstadisticas.periodo === 'mes' && fecha.getMonth() !== mesActual) continue;

    const centavos = centavosDeMovimiento(movimiento);
    if (centavos <= 0) continue;

    const categoria =
      typeof movimiento.categoria === 'string' && movimiento.categoria.trim()
        ? movimiento.categoria.trim()
        : 'Sin categoría';

    totales.set(categoria, (totales.get(categoria) || 0) + centavos);
    totalCentavos += centavos;
  }

  const ordenadas = [...totales.entries()]
    .map(([nombre, centavos], orden) => ({ nombre, centavos, orden }))
    .sort(
      (a, b) =>
        b.centavos - a.centavos ||
        a.nombre.localeCompare(b.nombre, 'es') ||
        a.orden - b.orden
    );

  let entradas = ordenadas.map(({ nombre, centavos }) => ({ nombre, centavos, esOtros: false }));

  if (entradas.length > MAX_LEYENDA_CATEGORIAS) {
    const visibles = entradas.slice(0, MAX_LEYENDA_CATEGORIAS - 1);
    const resto = entradas.slice(MAX_LEYENDA_CATEGORIAS - 1);
    const centavosResto = resto.reduce((suma, entrada) => suma + entrada.centavos, 0);
    entradas = [...visibles, { nombre: 'Otros', centavos: centavosResto, esOtros: true }];
    entradas.sort((a, b) => b.centavos - a.centavos);
  }

  const haySinCategoria = entradas.some(
    (entrada) => !entrada.esOtros && entrada.nombre === 'Sin categoría'
  );
  let indiceColor = 0;
  const datos = entradas.map((entrada) => {
    let color;

    if (entrada.esOtros) {
      color = haySinCategoria ? COLOR_OTROS_SIN_CATEGORIA : COLOR_OTROS;
    } else if (entrada.nombre === 'Sin categoría') {
      color = COLOR_SIN_CATEGORIA;
    } else {
      color = PALETA_CATEGORIAS[indiceColor % PALETA_CATEGORIAS.length];
      indiceColor += 1;
    }

    return { ...entrada, color };
  });

  const porcentajes = calcularPorcentajes(datos.map((dato) => dato.centavos));
  const porcentajePrincipal = totalCentavos > 0 ? porcentajes[0] : 0;
  const nombreTipo = estadoEstadisticas.tipo === 'gasto' ? 'gastos' : 'ingresos';

  statsDonaPorcentaje.textContent = `${porcentajePrincipal}%`;
  statsDona.setAttribute(
    'aria-label',
    totalCentavos > 0
      ? `Distribución de ${nombreTipo} por categoría: ${datos
          .map((dato, indice) => `${dato.nombre} ${porcentajes[indice]}%`)
          .join(', ')}`
      : `Sin ${nombreTipo} en el periodo seleccionado`
  );

  const centro = 60;
  const radio = 44;
  const grosor = 15;
  const circunferencia = 2 * Math.PI * radio;
  let segmentos = '';

  if (totalCentavos > 0) {
    let inicio = 0;

    for (const dato of datos) {
      const longitudTotal = (dato.centavos / totalCentavos) * circunferencia;
      const separacion = datos.length > 1 ? Math.min(2.6, longitudTotal * 0.35) : 0;
      const longitud = Math.max(longitudTotal - separacion, 0);
      const desplazamiento = -(inicio + separacion / 2);

      segmentos += `<circle cx="${centro}" cy="${centro}" r="${radio}" fill="none" stroke="${dato.color}" stroke-width="${grosor}" stroke-dasharray="${longitud.toFixed(2)} ${(circunferencia - longitud).toFixed(2)}" stroke-dashoffset="${desplazamiento.toFixed(2)}"></circle>`;
      inicio += longitudTotal;
    }
  }

  statsDona.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g transform="rotate(-90 ${centro} ${centro})"><circle cx="${centro}" cy="${centro}" r="${radio}" fill="none" stroke="rgba(0, 0, 0, 0.07)" stroke-width="${grosor}"></circle>${segmentos}</g></svg>`;

  statsLeyendaCategorias.innerHTML = '';

  if (datos.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'stats-leyenda-vacio';
    vacio.textContent = `Sin ${nombreTipo} en este periodo`;
    statsLeyendaCategorias.append(vacio);
    return;
  }

  datos.forEach((dato, indice) => {
    const item = document.createElement('li');
    item.className = 'stats-leyenda-item';
    item.title = `${dato.nombre}: ${formatearMonto(dato.centavos / 100)} (${porcentajes[indice]}%)`;

    const punto = document.createElement('span');
    punto.className = 'stats-leyenda-punto';
    punto.style.background = dato.color;

    const nombre = document.createElement('span');
    nombre.className = 'stats-leyenda-nombre';
    nombre.textContent = dato.nombre;

    const valor = document.createElement('span');
    valor.className = 'stats-leyenda-valor';
    valor.textContent = `${porcentajes[indice]}%`;

    item.append(punto, nombre, valor);
    statsLeyendaCategorias.append(item);
  });
}

function renderizarPeriodoStats(movimientos, ahora) {
  const anio = ahora.getFullYear();
  const mes = ahora.getMonth();
  let ingresos = 0;
  let gastos = 0;

  for (const movimiento of movimientos) {
    const fecha = fechaDeMovimiento(movimiento);
    if (!fecha || fecha.getFullYear() !== anio) continue;
    if (estadoEstadisticas.periodo === 'mes' && fecha.getMonth() !== mes) continue;

    const centavos = centavosDeMovimiento(movimiento);
    if (centavos <= 0) continue;

    if (movimiento.tipo === 'ingreso') {
      ingresos += centavos;
    } else {
      gastos += centavos;
    }
  }

  const ahorro = ingresos - gastos;
  const esDeficit = ahorro < 0;
  const valores = [ingresos, gastos, Math.abs(ahorro)];
  const porcentajes = calcularPorcentajes(valores);
  const segmentos = [
    { nombre: 'Ingresos', valor: ingresos, color: COLOR_INGRESOS, pct: porcentajes[0] },
    { nombre: 'Gastos', valor: gastos, color: COLOR_GASTOS, pct: porcentajes[1] },
    {
      nombre: esDeficit ? 'Déficit' : 'Ahorro',
      valor: ahorro,
      color: COLOR_AHORRO,
      pct: porcentajes[2],
    },
  ];

  statsPeriodoTitulo.textContent = estadoEstadisticas.periodo === 'mes' ? MESES_LARGOS[mes] : String(anio);

  const total = valores.reduce((suma, valor) => suma + valor, 0);
  const radio = 52;
  const centro = 60;
  let pastel = '';

  if (total <= 0) {
    pastel = `<circle cx="${centro}" cy="${centro}" r="${radio}" fill="rgba(0, 0, 0, 0.06)"></circle>`;
  } else {
    const activos = segmentos.filter((segmento) => Math.abs(segmento.valor) > 0);

    if (activos.length === 1) {
      pastel = `<circle cx="${centro}" cy="${centro}" r="${radio}" fill="${activos[0].color}"></circle>`;
    } else {
      let angulo = -90;

      for (const segmento of activos) {
        const barrido = (Math.abs(segmento.valor) / total) * 360;
        const inicioRad = (angulo * Math.PI) / 180;
        const finRad = ((angulo + barrido) * Math.PI) / 180;
        const x1 = centro + radio * Math.cos(inicioRad);
        const y1 = centro + radio * Math.sin(inicioRad);
        const x2 = centro + radio * Math.cos(finRad);
        const y2 = centro + radio * Math.sin(finRad);
        const arcoMayor = barrido > 180 ? 1 : 0;

        pastel += `<path d="M ${centro} ${centro} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radio} ${radio} 0 ${arcoMayor} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${segmento.color}" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"></path>`;
        angulo += barrido;
      }
    }
  }

  statsPastel.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">${pastel}</svg>`;
  statsPastel.setAttribute(
    'aria-label',
    `Ingresos, gastos y ahorro del periodo: ${segmentos
      .map((segmento) => `${segmento.nombre} ${segmento.pct}%`)
      .join(', ')}`
  );

  statsLeyendaPeriodo.innerHTML = '';

  for (const segmento of segmentos) {
    const item = document.createElement('li');
    item.className = 'stats-leyenda-item';
    item.title = `${segmento.nombre}: ${formatearMonto(segmento.valor / 100)} (${segmento.pct}%)`;

    const punto = document.createElement('span');
    punto.className = 'stats-leyenda-punto';
    punto.style.background = segmento.color;

    const nombre = document.createElement('span');
    nombre.className = 'stats-leyenda-nombre';
    nombre.textContent = segmento.nombre;

    const valor = document.createElement('span');
    valor.className = 'stats-leyenda-valor';
    valor.textContent = `${segmento.pct}%`;

    item.append(punto, nombre, valor);
    statsLeyendaPeriodo.append(item);
  }
}

export { renderizarDonaStats, renderizarPeriodoStats };

export function inicializarGraficosEstadisticasVista({ formatearMonto: formatoMonto } = {}) {
  formatearMonto = formatoMonto;
}

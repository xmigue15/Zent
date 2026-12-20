/**
 * Pantalla de Estadisticas y tarjeta de Resumen mensual.
 * Datos/calculos: resumen-mensual.js, presupuestos.js, metas.js, expenses.js y bancos.js.
 * Formato y navegacion general: callbacks de app.js.
 */

import { obtenerBancosActivos, obtenerSaldoBanco } from './bancos.js';
import { obtenerMovimientos } from './expenses.js';
import { obtenerCategorias } from './categorias.js';
import { obtenerPresupuestos, calcularPresupuestosDelMes } from './presupuestos.js';
import { obtenerMetas } from './metas.js';
import { calcularResumenMensual } from './resumen-mensual.js';
import { SVG_BANCO } from './iconos-ui.js';

let formatearMonto;
let nombreVisibleBanco;
let pintarAvatarBanco;
let logoVisibleBanco;
let renderizarPresupuestosStats;
let volverDeEstadisticas;
let inicializada = false;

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

let statsTipo = 'gasto';
let statsPeriodo = 'mes';

/* ---------- Estadísticas ---------- */

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MESES_LARGOS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const PALETA_CATEGORIAS = ['#74c7f7', '#3f6ff5', '#34b87a', '#f5a623', '#9b7bf7', '#ff8fb8', '#eab308', '#22b8cf'];
const COLOR_SIN_CATEGORIA = '#8e8e93';
const COLOR_OTROS_SIN_CATEGORIA = '#5f616c';
const COLOR_OTROS = '#8e8e93';
const COLOR_INGRESOS = '#8fc428';
const COLOR_GASTOS = '#ff6b5b';
const COLOR_AHORRO = '#f7a02e';
const COLOR_LINEA = '#6fa300';
const COLOR_LINEA_VACIA = 'rgba(111, 163, 0, 0.35)';
const MAX_LEYENDA_CATEGORIAS = 4;

function centavosDeMovimiento(movimiento) {
  const monto = Number(movimiento.monto);
  if (!Number.isFinite(monto) || monto <= 0) return 0;
  return Math.round(monto * 100);
}

function fechaDeMovimiento(movimiento) {
  const fecha = new Date(movimiento.fecha);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

// Reparte 100 puntos porcentuales entre valores no negativos (método del mayor resto).
function calcularPorcentajes(valores) {
  const total = valores.reduce((suma, valor) => suma + valor, 0);
  if (!(total > 0)) return valores.map(() => 0);

  const exactos = valores.map((valor) => (valor / total) * 100);
  const porcentajes = exactos.map((valor) => Math.floor(valor));
  const restante = 100 - porcentajes.reduce((suma, valor) => suma + valor, 0);
  const orden = exactos
    .map((exacto, indice) => ({ indice, resto: exacto - porcentajes[indice] }))
    .sort((a, b) => b.resto - a.resto || a.indice - b.indice);

  for (let i = 0; i < restante; i += 1) {
    porcentajes[orden[i % orden.length].indice] += 1;
  }

  return porcentajes;
}

function renderizarBancoStats(movimientos) {
  const activos = obtenerBancosActivos();
  let bancoPrincipal = '';

  for (const banco of activos) {
    if (!bancoPrincipal) {
      bancoPrincipal = banco;
      continue;
    }

    if (
      Math.round(obtenerSaldoBanco(banco) * 100) >
      Math.round(obtenerSaldoBanco(bancoPrincipal) * 100)
    ) {
      bancoPrincipal = banco;
    }
  }

  if (bancoPrincipal) {
    const nombre = nombreVisibleBanco(bancoPrincipal);
    pintarAvatarBanco(statsBancoLogo, bancoPrincipal, logoVisibleBanco(bancoPrincipal, nombre));
    statsBancoNombre.textContent = nombre;
    statsBancoNombre.title = nombre;
    statsBancoSubtitulo.textContent = 'Banco con mayor saldo';
    statsBancoMonto.textContent = formatearMonto(obtenerSaldoBanco(bancoPrincipal));
    statsBancoTarjeta.classList.remove('sin-banco');
    statsBancoMovimientos.textContent = String(
      movimientos.filter((movimiento) => movimiento.banco === bancoPrincipal).length
    );
  } else {
    statsBancoLogo.className = 'banco-avatar stats-banco-logo';
    statsBancoLogo.style.background = '';
    statsBancoLogo.innerHTML = SVG_BANCO;
    statsBancoNombre.textContent = 'Sin banco';
    statsBancoNombre.removeAttribute('title');
    statsBancoSubtitulo.textContent = 'Sin bancos activos';
    statsBancoMonto.textContent = formatearMonto(0);
    statsBancoTarjeta.classList.add('sin-banco');
    statsBancoMovimientos.textContent = '0';
  }

  statsBancoActivos.textContent = String(activos.length);
}

function renderizarDonaStats(movimientos, ahora) {
  const anioActual = ahora.getFullYear();
  const mesActual = ahora.getMonth();
  const totales = new Map();
  let totalCentavos = 0;

  for (const movimiento of movimientos) {
    if (movimiento.tipo !== statsTipo) continue;

    const fecha = fechaDeMovimiento(movimiento);
    if (!fecha || fecha.getFullYear() !== anioActual) continue;
    if (statsPeriodo === 'mes' && fecha.getMonth() !== mesActual) continue;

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
  const nombreTipo = statsTipo === 'gasto' ? 'gastos' : 'ingresos';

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
    if (statsPeriodo === 'mes' && fecha.getMonth() !== mes) continue;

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

  statsPeriodoTitulo.textContent = statsPeriodo === 'mes' ? MESES_LARGOS[mes] : String(anio);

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

function obtenerSerieMesesStats(movimientos, tipo, ahora) {
  const meses = [];

  for (let i = 7; i >= 0; i -= 1) {
    const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    meses.push({ anio: fecha.getFullYear(), mes: fecha.getMonth(), centavos: 0 });
  }

  for (const movimiento of movimientos) {
    if (movimiento.tipo !== tipo) continue;

    const fecha = fechaDeMovimiento(movimiento);
    if (!fecha) continue;

    const indice = meses.findIndex(
      (item) => item.anio === fecha.getFullYear() && item.mes === fecha.getMonth()
    );
    if (indice === -1) continue;

    meses[indice].centavos += centavosDeMovimiento(movimiento);
  }

  return meses;
}

function renderizarLineaStats(movimientos, ahora) {
  const serie = obtenerSerieMesesStats(movimientos, statsTipo, ahora);
  const actual = serie[serie.length - 1];
  const etiquetaTipo = statsTipo === 'gasto' ? 'gastos' : 'ingresos';
  const hayDatos = serie.some((item) => item.centavos > 0);

  statsLineaPill.textContent = formatearMonto(actual.centavos / 100);
  statsLineaTitulo.textContent = `${MESES_LARGOS[ahora.getMonth()]} ${ahora.getFullYear()}`;

  const ancho = 320;
  const alto = 132;
  const margenX = 9;
  const techo = 18;
  const base = 114;
  const paso = (ancho - margenX * 2) / (serie.length - 1);
  const maximo = Math.max(...serie.map((item) => item.centavos));
  const minimo = Math.min(...serie.map((item) => item.centavos));
  const plano = maximo === minimo;
  const puntos = serie.map((item, indice) => {
    const x = margenX + paso * indice;
    let y = base;

    if (hayDatos) {
      y = plano ? (techo + base) / 2 : base - (item.centavos / maximo) * (base - techo);
    }

    return { x, y };
  });

  let curva = `M ${puntos[0].x.toFixed(2)} ${puntos[0].y.toFixed(2)}`;

  for (let i = 1; i < puntos.length; i += 1) {
    const anterior = puntos[i - 1];
    const punto = puntos[i];
    const dx = punto.x - anterior.x;
    curva += ` C ${(anterior.x + dx * 0.45).toFixed(2)} ${anterior.y.toFixed(2)}, ${(punto.x - dx * 0.45).toFixed(2)} ${punto.y.toFixed(2)}, ${punto.x.toFixed(2)} ${punto.y.toFixed(2)}`;
  }

  const area = `${curva} L ${puntos[puntos.length - 1].x.toFixed(2)} ${base} L ${puntos[0].x.toFixed(2)} ${base} Z`;
  const guias = (hayDatos ? [26, (26 + base) / 2, base] : [base])
    .map(
      (y) =>
        `<line x1="${margenX}" y1="${y}" x2="${ancho - margenX}" y2="${y}" stroke="rgba(0, 0, 0, 0.07)" stroke-width="1"></line>`
    )
    .join('');
  const colorLinea = hayDatos ? COLOR_LINEA : COLOR_LINEA_VACIA;
  const relleno = hayDatos
    ? `<defs><linearGradient id="stats-linea-degradado" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${COLOR_LINEA}" stop-opacity="0.24"></stop><stop offset="100%" stop-color="${COLOR_LINEA}" stop-opacity="0"></stop></linearGradient></defs><path d="${area}" fill="url(#stats-linea-degradado)"></path>`
    : '';
  const marcadores = hayDatos
    ? puntos
        .map((punto, indice) => {
          const esActual = indice === puntos.length - 1;

          if (esActual) {
            return `<circle cx="${punto.x.toFixed(2)}" cy="${punto.y.toFixed(2)}" r="8" fill="rgba(111, 163, 0, 0.18)"></circle><circle cx="${punto.x.toFixed(2)}" cy="${punto.y.toFixed(2)}" r="4" fill="${COLOR_LINEA}" stroke="#ffffff" stroke-width="2"></circle>`;
          }

          return `<circle cx="${punto.x.toFixed(2)}" cy="${punto.y.toFixed(2)}" r="2.8" fill="#ffffff" stroke="${COLOR_LINEA}" stroke-width="1.8"></circle>`;
        })
        .join('')
    : '';

  statsLinea.innerHTML = `<svg viewBox="0 0 ${ancho} ${alto}" aria-hidden="true" focusable="false">${guias}${relleno}<path d="${curva}" fill="none" stroke="${colorLinea}" stroke-width="${hayDatos ? 2.6 : 2.2}" stroke-linecap="round" stroke-linejoin="round"></path>${marcadores}</svg>`;
  statsLinea.setAttribute(
    'aria-label',
    hayDatos
      ? `Evolución de ${etiquetaTipo} en los últimos 8 meses: ${serie
          .map((item) => `${MESES_CORTOS[item.mes]} ${formatearMonto(item.centavos / 100)}`)
          .join(', ')}`
      : `Sin ${etiquetaTipo} en los últimos 8 meses`
  );

  statsLineaVacio.hidden = hayDatos;
  statsLineaVacio.textContent = `Sin ${etiquetaTipo} en los últimos 8 meses`;

  statsLineaMeses.innerHTML = '';

  serie.forEach((item, indice) => {
    const etiqueta = document.createElement('span');
    etiqueta.className = 'stats-linea-etiqueta';

    if (indice === serie.length - 1) {
      etiqueta.classList.add('actual');
    }

    etiqueta.textContent = MESES_CORTOS[item.mes];
    statsLineaMeses.append(etiqueta);
  });
}

function actualizarControlesStats() {
  const esGasto = statsTipo === 'gasto';

  statsTipoBoton.dataset.tipo = statsTipo;
  statsTipoTexto.textContent = esGasto ? 'Gastos' : 'Ingresos';
  statsTipoBoton.setAttribute(
    'aria-label',
    `Tipo de movimiento: ${esGasto ? 'Gastos' : 'Ingresos'}. Tocar para cambiar a ${esGasto ? 'Ingresos' : 'Gastos'}`
  );

  for (const boton of statsPeriodoBotones) {
    const activo = boton.dataset.periodo === statsPeriodo;
    boton.classList.toggle('activa', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }

  for (const boton of statsLineaBotones) {
    const activo = boton.dataset.tipo === statsTipo;
    boton.classList.toggle('activa', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }
}

function formatearDiaResumenMensual(dia, mes) {
  return `${dia} ${MESES_CORTOS[mes].toLowerCase()}`;
}

function actualizarVariacionResumenMensual(elemento, porcentaje, tipo, actualCentavos, anteriorCentavos) {
  elemento.classList.remove('resumen-variacion-favorable', 'resumen-variacion-desfavorable');

  if (porcentaje === null) {
    elemento.textContent =
      anteriorCentavos === 0 && actualCentavos > 0
        ? `Sin ${tipo === 'gasto' ? 'gastos' : 'ingresos'} el mes anterior`
        : 'Sin comparación del mes anterior';
    return;
  }

  if (porcentaje === 0) {
    elemento.textContent = 'Igual que el mes anterior';
    return;
  }

  const signo = porcentaje > 0 ? '+' : '';
  elemento.textContent = `${signo}${porcentaje} % vs. mes anterior`;
  const favorable = tipo === 'ingreso' ? porcentaje > 0 : porcentaje < 0;
  elemento.classList.add(favorable ? 'resumen-variacion-favorable' : 'resumen-variacion-desfavorable');
}

function renderizarResumenMensual(movimientos, ahora) {
  if (!resumenMensual) {
    return;
  }

  const resumen = calcularResumenMensual(movimientos, ahora);
  const { totales, anterior, comparacion } = resumen;

  resumenMensualPeriodo.textContent = `${MESES_LARGOS[resumen.mes]} ${resumen.anio}`;
  resumenMensualMovimientos.textContent = `${totales.movimientos} ${
    totales.movimientos === 1 ? 'movimiento' : 'movimientos'
  }`;

  resumenMensualBalanceMonto.textContent = formatearMonto(totales.balanceCentavos / 100);
  const estadoBalance =
    totales.balanceCentavos > 0 ? 'positivo' : totales.balanceCentavos < 0 ? 'negativo' : 'neutro';
  resumenMensualBalanceBloque.dataset.estado = estadoBalance;

  if (estadoBalance === 'negativo') {
    resumenMensualBalanceAyuda.textContent = 'Déficit del mes';
  } else if (totales.movimientos === 0) {
    resumenMensualBalanceAyuda.textContent = 'Aún no hay movimientos este mes';
  } else if (estadoBalance === 'positivo') {
    resumenMensualBalanceAyuda.textContent =
      totales.ingresosCentavos > 0 ? 'Ahorro del mes' : 'Ingresos menos gastos';
  } else {
    resumenMensualBalanceAyuda.textContent = 'Ingresos y gastos equilibrados';
  }

  resumenMensualIngresos.textContent = formatearMonto(totales.ingresosCentavos / 100);
  resumenMensualGastos.textContent = formatearMonto(totales.gastosCentavos / 100);
  actualizarVariacionResumenMensual(
    resumenMensualIngresosVariacion,
    comparacion.ingresosPorcentaje,
    'ingreso',
    totales.ingresosCentavos,
    anterior.ingresosCentavos
  );
  actualizarVariacionResumenMensual(
    resumenMensualGastosVariacion,
    comparacion.gastosPorcentaje,
    'gasto',
    totales.gastosCentavos,
    anterior.gastosCentavos
  );

  if (resumen.categoriaMayorGasto) {
    resumenMensualCategoria.textContent = resumen.categoriaMayorGasto.nombre;
    resumenMensualCategoria.title = resumen.categoriaMayorGasto.nombre;
    resumenMensualCategoriaDetalle.textContent = `${formatearMonto(
      resumen.categoriaMayorGasto.centavos / 100
    )} · ${resumen.categoriaMayorGasto.porcentaje} % de los gastos`;
  } else {
    resumenMensualCategoria.textContent = 'Sin gastos';
    resumenMensualCategoria.removeAttribute('title');
    resumenMensualCategoriaDetalle.textContent = '—';
  }

  if (resumen.diaMayorGasto) {
    resumenMensualDiaGasto.textContent = formatearDiaResumenMensual(
      resumen.diaMayorGasto.dia,
      resumen.mes
    );
    resumenMensualDiaGastoDetalle.textContent = formatearMonto(
      resumen.diaMayorGasto.centavos / 100
    );
  } else {
    resumenMensualDiaGasto.textContent = 'Sin gastos';
    resumenMensualDiaGastoDetalle.textContent = '—';
  }

  resumenMensualPromedio.textContent = formatearMonto(
    resumen.promedioDiarioGastosCentavos / 100
  );
  resumenMensualPromedioDetalle.textContent = `${resumen.diasTranscurridos} ${
    resumen.diasTranscurridos === 1 ? 'día transcurrido' : 'días transcurridos'
  }`;

  if (resumen.diaMayorActividad) {
    resumenMensualDiaActivo.textContent = formatearDiaResumenMensual(
      resumen.diaMayorActividad.dia,
      resumen.mes
    );
    const cantidad = resumen.diaMayorActividad.movimientos;
    resumenMensualDiaActivoDetalle.textContent = `${cantidad} ${
      cantidad === 1 ? 'movimiento' : 'movimientos'
    }`;
  } else {
    resumenMensualDiaActivo.textContent = 'Sin movimientos';
    resumenMensualDiaActivoDetalle.textContent = '—';
  }

  const presupuestos = calcularPresupuestosDelMes(
    movimientos,
    obtenerCategorias('gasto'),
    ahora,
    obtenerPresupuestos()
  );
  if (presupuestos.length === 0) {
    resumenMensualPresupuestosBloque.dataset.estado = 'vacio';
    resumenMensualPresupuestos.textContent = 'Sin configurar';
    resumenMensualPresupuestosDetalle.textContent = 'Configúralos en Ajustes';
  } else {
    const excedidos = presupuestos.filter((entrada) => entrada.estado === 'excedido').length;
    const enRiesgo = presupuestos.filter((entrada) => entrada.estado === 'riesgo').length;
    const cantidadCategorias = `${presupuestos.length} ${
      presupuestos.length === 1 ? 'categoría' : 'categorías'
    } con límite`;

    if (excedidos > 0) {
      resumenMensualPresupuestosBloque.dataset.estado = 'excedido';
      resumenMensualPresupuestos.textContent = `${excedidos} ${
        excedidos === 1 ? 'excedido' : 'excedidos'
      }`;
      resumenMensualPresupuestosDetalle.textContent =
        enRiesgo > 0
          ? `${enRiesgo} en riesgo · ${cantidadCategorias}`
          : cantidadCategorias;
    } else if (enRiesgo > 0) {
      resumenMensualPresupuestosBloque.dataset.estado = 'alerta';
      resumenMensualPresupuestos.textContent = `${enRiesgo} en alerta`;
      resumenMensualPresupuestosDetalle.textContent = cantidadCategorias;
    } else {
      resumenMensualPresupuestosBloque.dataset.estado = 'normal';
      resumenMensualPresupuestos.textContent = 'Al día';
      resumenMensualPresupuestosDetalle.textContent = cantidadCategorias;
    }
  }

  const metas = obtenerMetas();
  if (metas.length === 0) {
    resumenMensualMetasBloque.dataset.estado = 'vacio';
    resumenMensualMetas.textContent = 'Sin metas';
    resumenMensualMetasDetalle.textContent = 'Crea una desde Inicio';
  } else {
    const totalApartado = metas.reduce(
      (suma, meta) => suma + Math.max(0, Math.round(Number(meta.apartadoCentavos) || 0)),
      0
    );
    const completadas = metas.filter(
      (meta) =>
        Number(meta.objetivoCentavos) > 0 && Number(meta.apartadoCentavos) >= Number(meta.objetivoCentavos)
    ).length;
    resumenMensualMetasBloque.dataset.estado = 'normal';
    resumenMensualMetas.textContent = `${formatearMonto(totalApartado / 100)} apartados`;
    resumenMensualMetasDetalle.textContent = `${metas.length} ${
      metas.length === 1 ? 'meta' : 'metas'
    } · ${completadas} ${completadas === 1 ? 'completada' : 'completadas'}`;
  }
}

export function renderizarEstadisticas() {
  const movimientos = obtenerMovimientos();
  const ahora = new Date();
  actualizarControlesStats();
  renderizarBancoStats(movimientos);
  renderizarResumenMensual(movimientos, ahora);
  renderizarDonaStats(movimientos, ahora);
  renderizarPeriodoStats(movimientos, ahora);
  renderizarLineaStats(movimientos, ahora);
  renderizarPresupuestosStats(movimientos, ahora);
}

function registrarEventosEstadisticas() {
  statsVolver.addEventListener('click', () => {
    volverDeEstadisticas();
  });

  statsTipoBoton.addEventListener('click', () => {
    statsTipo = statsTipo === 'gasto' ? 'ingreso' : 'gasto';
    renderizarEstadisticas();
  });

  for (const boton of statsPeriodoBotones) {
    boton.addEventListener('click', () => {
      const periodo = boton.dataset.periodo === 'anio' ? 'anio' : 'mes';

      if (statsPeriodo === periodo) {
        return;
      }

      statsPeriodo = periodo;
      renderizarEstadisticas();
    });
  }

  for (const boton of statsLineaBotones) {
    boton.addEventListener('click', () => {
      const tipo = boton.dataset.tipo === 'ingreso' ? 'ingreso' : 'gasto';

      if (statsTipo === tipo) {
        return;
      }

      statsTipo = tipo;
      renderizarEstadisticas();
    });
  }
}

export function inicializarVistaEstadisticas(dependencias) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  formatearMonto = dependencias.formatearMonto;
  nombreVisibleBanco = dependencias.nombreVisibleBanco;
  pintarAvatarBanco = dependencias.pintarAvatarBanco;
  logoVisibleBanco = dependencias.logoVisibleBanco;
  renderizarPresupuestosStats = dependencias.renderizarPresupuestosStats;
  volverDeEstadisticas = dependencias.volverDeEstadisticas;

  registrarEventosEstadisticas();
}

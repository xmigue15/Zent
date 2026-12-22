// Tarjetas y renderizado de la lista de bancos en la vista Mis Bancos.

import {
  BANCOS,
  esBancoValido,
  obtenerSaldoBanco,
  obtenerBancosActivos,
  eliminarBanco,
  obtenerLogoBanco,
  obtenerLogoPredeterminadoBanco,
  validarNombreBancoPersonalizado,
  validarNombreNuevoBanco,
  validarLogoBancoPersonalizado,
  guardarPersonalizacionBanco,
  crearBancoPersonalizado,
  obtenerColorBanco,
  obtenerNumeroTarjetaBanco,
  establecerSaldoBanco,
  transferirSaldoBancos,
} from './bancos.js';
import { totalApartadoCentavosBanco, eliminarAportesBanco } from './metas.js';
import {
  NUMEROS_TARJETA_BANCO,
  inicialesBanco,
  nombreVisibleBanco,
  logoVisibleBanco,
  logoTarjetaBanco,
  aplicarColorTarjetaPersonalizada,
  esLogoPersonalizado,
  pintarLogoEnContenedor,
  pintarAvatarBanco,
  procesarImagenLogo,
} from './bancos-ui.js';
import {
  SVG_LAPIZ,
  SVG_ELIMINAR,
  SVG_ACCION_MOVIMIENTOS,
} from './iconos-ui.js';
import { mostrarHistorial } from './historial-vista.js';


const listaBancosVista = document.querySelector('#lista-bancos-vista');
const bancosVacio = document.querySelector('#bancos-vacio');

let formatearMonto;

function crearItemBancoVista(banco) {
  const nombreVisible = nombreVisibleBanco(banco);
  const saldo = obtenerSaldoBanco(banco);
  const item = document.createElement('li');
  item.className = 'banco-card';
  item.dataset.banco = banco;
  item.tabIndex = 0;
  item.setAttribute('aria-label', `Abrir billetera de ${nombreVisible}`);

  const colorPersonalizado = obtenerColorBanco(banco);
  if (colorPersonalizado) {
    aplicarColorTarjetaPersonalizada(item, colorPersonalizado);
  }

  const brillo = document.createElement('span');
  brillo.className = 'banco-brillo';
  brillo.setAttribute('aria-hidden', 'true');

  const digital = document.createElement('span');
  digital.className = 'banco-digital';

  const logoTarjeta = document.createElement('span');
  logoTarjeta.className = 'banco-logo-tarjeta';
  pintarLogoEnContenedor(logoTarjeta, logoTarjetaBanco(banco, nombreVisible));

  const nombreTarjeta = document.createElement('span');
  nombreTarjeta.className = 'banco-nombre-tarjeta';
  nombreTarjeta.textContent = nombreVisible;

  digital.append(logoTarjeta, nombreTarjeta);

  const numero = document.createElement('span');
  numero.className = 'banco-numero';
  const numeroTarjeta =
    NUMEROS_TARJETA_BANCO[banco] || obtenerNumeroTarjetaBanco(banco) || '0000';
  numero.textContent = `•••• ${numeroTarjeta}`;

  const saldoEl = document.createElement('span');
  saldoEl.className = 'banco-saldo-tarjeta';
  saldoEl.classList.toggle('negativo', saldo < 0);
  saldoEl.textContent = formatearMonto(saldo);

  const acciones = document.createElement('div');
  acciones.className = 'banco-acciones';

  const botonEditar = document.createElement('button');
  botonEditar.type = 'button';
  botonEditar.className = 'banco-accion banco-agregar';
  botonEditar.dataset.banco = banco;
  botonEditar.setAttribute('aria-label', `Editar banco ${nombreVisible}`);
  botonEditar.innerHTML = SVG_LAPIZ;

  const botonMovimientos = document.createElement('button');
  botonMovimientos.type = 'button';
  botonMovimientos.className = 'banco-accion banco-movimientos';
  botonMovimientos.dataset.banco = banco;
  botonMovimientos.setAttribute('aria-label', `Ver movimientos de ${nombreVisible}`);
  botonMovimientos.innerHTML = SVG_ACCION_MOVIMIENTOS;

  const botonEliminar = document.createElement('button');
  botonEliminar.type = 'button';
  botonEliminar.className = 'banco-accion banco-eliminar';
  botonEliminar.dataset.banco = banco;
  botonEliminar.setAttribute('aria-label', `Eliminar banco ${nombreVisible}`);
  botonEliminar.title = 'Eliminar banco';
  botonEliminar.innerHTML = SVG_ELIMINAR;

  acciones.append(botonEditar, botonMovimientos, botonEliminar);

  const totalApartado = totalApartadoCentavosBanco(banco);
  let apartadoEl = null;
  if (totalApartado > 0) {
    item.classList.add('con-apartado');
    apartadoEl = document.createElement('span');
    apartadoEl.className = 'banco-apartado-tarjeta';
    apartadoEl.textContent = `Apartado ${formatearMonto(totalApartado / 100)}`;
  }

  item.append(brillo, digital, numero, saldoEl, ...(apartadoEl ? [apartadoEl] : []), acciones);
  return item;
}

export function renderizarBancos() {
  const activos = obtenerBancosActivos();
  const saldosCentavos = new Map(
    activos.map((banco) => [banco, Math.round(obtenerSaldoBanco(banco) * 100)])
  );
  const ordenCanonico = new Map(BANCOS.map((banco, indice) => [banco, indice]));
  const ordenBanco = (banco) =>
    ordenCanonico.has(banco)
      ? ordenCanonico.get(banco)
      : BANCOS.length + activos.indexOf(banco);
  const bancos = [...activos].sort((a, b) => {
    const diferencia = saldosCentavos.get(b) - saldosCentavos.get(a);
    if (diferencia !== 0) return diferencia;
    return ordenBanco(a) - ordenBanco(b);
  });

  listaBancosVista.innerHTML = '';

  for (const banco of bancos) {
    listaBancosVista.append(crearItemBancoVista(banco));
  }

  const hayBancos = bancos.length > 0;
  listaBancosVista.hidden = !hayBancos;
  bancosVacio.hidden = hayBancos;
}


export function inicializarTarjetasBancosVista(dependencias = {}) {
  formatearMonto = dependencias.formatearMonto;
}

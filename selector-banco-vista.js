import {
  BANCOS,
  esBancoValido,
  obtenerSaldoBanco,
  obtenerBancosActivos,
} from './bancos.js';
import {
  nombreVisibleBanco,
  logoVisibleBanco,
  esLogoImagen,
  pintarLogoEnContenedor,
  pintarAvatarBanco,
} from './bancos-ui.js';
import { SVG_BANCO } from './iconos-ui.js';

const dialogoMovimiento = document.querySelector('#dialogo-movimiento');
const campoBanco = document.querySelector('#abrir-selector-banco');
const bancoVista = document.querySelector('#banco-vista');
const bancoNombre = document.querySelector('#banco-nombre');
const selectorBancos = document.querySelector('#selector-bancos');
const bancosSelectorLista = document.querySelector('#bancos-selector-lista');
const botonCerrarSelectorBancos = document.querySelector('#cerrar-selector-bancos');
const botonQuitarBanco = document.querySelector('#quitar-banco');

let bancoSeleccionado = '';
let selectorBancosAbierto = false;
let estaSelectorCategoriaAbierto = () => false;
let inicializada = false;

export function inicializarSelectorBancoVista({ estaSelectorCategoriaAbierto: comprobar } = {}) {
  if (typeof comprobar === 'function') {
    estaSelectorCategoriaAbierto = comprobar;
  }

  if (inicializada) {
    return;
  }

  inicializada = true;

  campoBanco.addEventListener('click', abrirSelectorBanco);

  botonCerrarSelectorBancos.addEventListener('click', () => {
    cerrarSelectorBanco();
  });

  botonQuitarBanco.addEventListener('click', () => {
    bancoSeleccionado = '';
    actualizarCampoBanco();
    cerrarSelectorBanco();
  });

  bancosSelectorLista.addEventListener('click', (evento) => {
    const boton = evento.target.closest('.opcion-banco');

    if (!boton) {
      return;
    }

    const banco = boton.dataset.banco;

    if (!esBancoValido(banco)) {
      return;
    }

    bancoSeleccionado = banco;
    actualizarCampoBanco();
    cerrarSelectorBanco();
  });
}

export function actualizarCampoBanco() {
  const tieneBanco = Boolean(bancoSeleccionado);
  campoBanco.classList.toggle('con-icono', tieneBanco);
  bancoVista.classList.toggle('con-icono', tieneBanco);

  if (tieneBanco) {
    const nombreVisible = nombreVisibleBanco(bancoSeleccionado);
    const logoVisible = logoVisibleBanco(bancoSeleccionado, nombreVisible);
    const esImagen = esLogoImagen(logoVisible);
    const cantidadLogo = Array.from(logoVisible).length;

    bancoVista.classList.toggle('con-imagen', esImagen);
    bancoVista.classList.toggle('logo-medio', !esImagen && cantidadLogo === 3);
    bancoVista.classList.toggle('logo-largo', !esImagen && cantidadLogo >= 4);
    pintarLogoEnContenedor(bancoVista, logoVisible, bancoSeleccionado);
    bancoNombre.textContent = nombreVisible;
    campoBanco.setAttribute(
      'aria-label',
      `Banco seleccionado: ${nombreVisible}. Cambiar banco`
    );
  } else {
    bancoVista.innerHTML = SVG_BANCO;
    bancoVista.classList.remove('logo-medio', 'logo-largo', 'con-imagen');
    bancoNombre.textContent = 'Elegir banco';
    campoBanco.setAttribute('aria-label', 'Elegir banco');
  }
}

function renderizarOpcionesBanco() {
  const bancosActivos = obtenerBancosActivos();
  const saldosCentavos = new Map(
    bancosActivos.map((banco) => [banco, Math.round(obtenerSaldoBanco(banco) * 100)])
  );
  const ordenCanonico = new Map(BANCOS.map((banco, indice) => [banco, indice]));
  const ordenBanco = (banco) =>
    ordenCanonico.has(banco)
      ? ordenCanonico.get(banco)
      : BANCOS.length + bancosActivos.indexOf(banco);
  const bancos = [...bancosActivos].sort((a, b) => {
    const diferencia = saldosCentavos.get(b) - saldosCentavos.get(a);
    if (diferencia !== 0) {
      return diferencia;
    }
    return ordenBanco(a) - ordenBanco(b);
  });
  bancosSelectorLista.innerHTML = '';

  for (const banco of bancos) {
    const activo = banco === bancoSeleccionado;
    const nombreVisible = nombreVisibleBanco(banco);
    const logoVisible = logoVisibleBanco(banco, nombreVisible);
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'opcion-banco';
    boton.dataset.banco = banco;
    boton.setAttribute('aria-pressed', String(activo));

    if (activo) {
      boton.classList.add('activa');
    }

    const avatar = document.createElement('span');
    avatar.className = 'opcion-banco-avatar';
    pintarAvatarBanco(avatar, banco, logoVisible);
    avatar.setAttribute('aria-hidden', 'true');

    const nombre = document.createElement('span');
    nombre.className = 'opcion-banco-nombre';
    nombre.textContent = nombreVisible;

    boton.append(avatar, nombre);
    bancosSelectorLista.append(boton);
  }

  if (bancos.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'bancos-selector-vacio';
    vacio.textContent = 'No tienes bancos disponibles.';
    bancosSelectorLista.append(vacio);
  }

  botonQuitarBanco.hidden = !bancoSeleccionado;
}

function abrirSelectorBanco() {
  if (selectorBancosAbierto || estaSelectorCategoriaAbierto()) {
    return;
  }

  selectorBancosAbierto = true;
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.classList.add('selector-abierto');
  renderizarOpcionesBanco();
  selectorBancos.hidden = false;
  selectorBancos.scrollTop = 0;
  selectorBancos.focus({ preventScroll: true });

  const activo = bancosSelectorLista.querySelector('.opcion-banco.activa');
  if (activo) {
    activo.scrollIntoView({ block: 'nearest' });
  }
}

export function cerrarSelectorBanco(devolverFoco = true) {
  if (!selectorBancosAbierto) {
    return;
  }

  selectorBancosAbierto = false;
  dialogoMovimiento.classList.remove('selector-abierto');
  selectorBancos.hidden = true;

  if (devolverFoco && dialogoMovimiento.open) {
    campoBanco.focus({ preventScroll: true });
  }
}

export function reiniciarSelectorBanco() {
  selectorBancosAbierto = false;
  selectorBancos.hidden = true;
  dialogoMovimiento.classList.remove('selector-abierto');
}

export function selectorBancoAbierto() {
  return selectorBancosAbierto;
}

export function manejarCancelacionSelectorBanco() {
  if (!selectorBancosAbierto) {
    return false;
  }

  cerrarSelectorBanco();
  return true;
}

export function obtenerBancoSeleccionado() {
  return bancoSeleccionado;
}

export function establecerBancoSeleccionado(banco) {
  bancoSeleccionado = typeof banco === 'string' ? banco : '';
}

export function restablecerBancoSeleccionado() {
  bancoSeleccionado = '';
}

export function limpiarBancoSeleccionadoEliminado(banco) {
  if (bancoSeleccionado === banco) {
    bancoSeleccionado = '';
    actualizarCampoBanco();
  }
}

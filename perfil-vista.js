/**
 * Pantalla de Perfil: foto, nombre y saludo personalizado.
 * La persistencia vive en perfil.js; la navegación y confirmaciones se reciben por callbacks.
 */

import {
  obtenerPerfil,
  guardarPerfil,
  restablecerPerfil,
  crearFotoPerfilDataUrl,
  inicialesPerfil,
  obtenerFondoAvatarPerfil,
} from './perfil.js';

const SVG_AVATAR_PERFIL =
  '<svg viewBox="0 0 24 24" fill="currentColor" focusable="false" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path></svg>';

const vistaInicio = document.querySelector('#vista-inicio');
const vistaCards = document.querySelector('#vista-cards');
const vistaStats = document.querySelector('#vista-stats');
const vistaHistorial = document.querySelector('#vista-historial');
const vistaPerfil = document.querySelector('#vista-perfil');
const barraInferior = document.querySelector('.barra-inferior');
const botonAbrirPerfil = document.querySelector('#abrir-perfil');
const avatarInicio = document.querySelector('#avatar-inicio');
const perfilVolver = document.querySelector('#perfil-volver');
const formularioPerfil = document.querySelector('#form-perfil');
const perfilAvatar = document.querySelector('#perfil-avatar');
const perfilPreviewSaludo = document.querySelector('#perfil-preview-saludo');
const perfilNombreInput = document.querySelector('#perfil-nombre-input');
const perfilElegirFoto = document.querySelector('#perfil-elegir-foto');
const perfilQuitarFoto = document.querySelector('#perfil-quitar-foto');
const perfilFotoArchivo = document.querySelector('#perfil-foto-archivo');
const perfilError = document.querySelector('#perfil-error');
const perfilEstado = document.querySelector('#perfil-estado');
const perfilRestablecer = document.querySelector('#perfil-restablecer');

let dependencias = null;
let inicializada = false;
let perfilActual = { nombre: '', foto: '' };
let perfilBorrador = { ...perfilActual };
let perfilFotoProcesando = false;
let perfilFotoProcesoId = 0;

function pintarAvatarPerfil(elemento, perfil) {
  if (!elemento) {
    return;
  }

  const nombre = perfil && typeof perfil.nombre === 'string' ? perfil.nombre.trim() : '';
  const foto = perfil && typeof perfil.foto === 'string' ? perfil.foto.trim() : '';
  elemento.removeAttribute('style');
  elemento.replaceChildren();

  if (foto) {
    const imagen = document.createElement('img');
    imagen.src = foto;
    imagen.alt = '';
    imagen.decoding = 'async';
    elemento.appendChild(imagen);
    return;
  }

  if (nombre) {
    elemento.style.background = obtenerFondoAvatarPerfil(nombre);
    const iniciales = document.createElement('span');
    iniciales.className = 'avatar-iniciales';
    iniciales.textContent = inicialesPerfil(nombre);
    elemento.appendChild(iniciales);
    return;
  }

  elemento.innerHTML = SVG_AVATAR_PERFIL;
}

function actualizarAvatarInicio() {
  pintarAvatarPerfil(avatarInicio, perfilActual);
}

function actualizarPerfilInicio() {
  dependencias.actualizarSaludo();
  actualizarAvatarInicio();
}

function actualizarBotonesFotoPerfil() {
  const tieneFoto = Boolean(perfilBorrador.foto);
  perfilElegirFoto.textContent = tieneFoto ? 'Cambiar foto' : 'Elegir foto';
  perfilQuitarFoto.hidden = !tieneFoto;
  perfilElegirFoto.disabled = perfilFotoProcesando;
  perfilQuitarFoto.disabled = perfilFotoProcesando;
}

function renderizarVistaPreviaPerfil() {
  pintarAvatarPerfil(perfilAvatar, perfilBorrador);
  perfilPreviewSaludo.textContent = dependencias.saludoConNombre(perfilBorrador.nombre);
  actualizarBotonesFotoPerfil();
}

function abrirVistaPerfil() {
  dependencias.guardarScrollVistaPrincipalVisible();
  perfilFotoProcesoId += 1;
  perfilFotoProcesando = false;
  perfilBorrador = { nombre: perfilActual.nombre, foto: perfilActual.foto };
  perfilNombreInput.value = perfilBorrador.nombre;
  perfilFotoArchivo.value = '';
  perfilError.textContent = '';
  perfilEstado.textContent = '';
  renderizarVistaPreviaPerfil();

  vistaInicio.hidden = true;
  vistaCards.hidden = true;
  vistaStats.hidden = true;
  vistaHistorial.hidden = true;
  vistaPerfil.hidden = false;
  barraInferior.hidden = true;
  document.body.classList.remove('billetera-abierta');
  window.scrollTo(0, 0);
  perfilVolver.focus({ preventScroll: true });
}

function cerrarVistaPerfil() {
  perfilFotoProcesoId += 1;
  perfilFotoProcesando = false;
  perfilBorrador = { nombre: perfilActual.nombre, foto: perfilActual.foto };
  perfilFotoArchivo.value = '';
  perfilError.textContent = '';
  perfilEstado.textContent = '';
  dependencias.mostrarVista('inicio');
  botonAbrirPerfil.focus({ preventScroll: true });
}

function manejarCambioNombrePerfil() {
  perfilBorrador.nombre = perfilNombreInput.value;
  perfilError.textContent = '';
  perfilEstado.textContent = '';
  renderizarVistaPreviaPerfil();
}

function manejarCambioFotoPerfil() {
  const archivo = perfilFotoArchivo.files && perfilFotoArchivo.files[0];
  perfilFotoArchivo.value = '';
  if (!archivo) {
    return;
  }

  const procesoId = ++perfilFotoProcesoId;
  perfilFotoProcesando = true;
  perfilError.textContent = '';
  perfilEstado.textContent = '';
  actualizarBotonesFotoPerfil();

  crearFotoPerfilDataUrl(archivo)
    .then((foto) => {
      if (procesoId !== perfilFotoProcesoId || vistaPerfil.hidden) {
        return;
      }
      perfilBorrador.foto = foto;
      renderizarVistaPreviaPerfil();
    })
    .catch((error) => {
      if (procesoId !== perfilFotoProcesoId || vistaPerfil.hidden) {
        return;
      }
      perfilError.textContent =
        error && error.message ? error.message : 'No se pudo procesar la imagen.';
    })
    .finally(() => {
      if (procesoId !== perfilFotoProcesoId) {
        return;
      }
      perfilFotoProcesando = false;
      actualizarBotonesFotoPerfil();
    });
}

function quitarFotoPerfilBorrador() {
  if (perfilFotoProcesando || !perfilBorrador.foto) {
    return;
  }
  perfilBorrador.foto = '';
  perfilError.textContent = '';
  perfilEstado.textContent = '';
  renderizarVistaPreviaPerfil();
}

function guardarPerfilDesdeFormulario(evento) {
  evento.preventDefault();

  if (perfilFotoProcesando) {
    perfilEstado.textContent = '';
    perfilError.textContent = 'Espera a que termine de procesarse la foto.';
    return;
  }

  perfilError.textContent = '';
  perfilEstado.textContent = '';

  try {
    const guardado = guardarPerfil({
      nombre: perfilNombreInput.value,
      foto: perfilBorrador.foto,
    });
    perfilActual = { ...guardado };
    perfilBorrador = { ...guardado };
    perfilNombreInput.value = guardado.nombre;
    renderizarVistaPreviaPerfil();
    actualizarPerfilInicio();
    perfilEstado.textContent = 'Cambios guardados.';
  } catch (error) {
    perfilError.textContent = error && error.message ? error.message : 'No se pudo guardar el perfil.';
    perfilNombreInput.focus({ preventScroll: true });
  }
}

function solicitarRestablecerPerfil() {
  if (perfilFotoProcesando) {
    return;
  }

  dependencias.abrirConfirmacionAjustes({
    titulo: '¿Restablecer perfil?',
    mensaje:
      'Se quitarán tu foto y tu nombre personalizado. El saludo de Inicio volverá a ser el predeterminado.',
    textoConfirmar: 'Restablecer',
    claseConfirmar: 'boton-peligro',
    alConfirmar: () => {
      try {
        restablecerPerfil();
      } catch (error) {
        perfilError.textContent =
          error && error.message ? error.message : 'No se pudo restablecer el perfil.';
        return;
      }
      perfilFotoProcesoId += 1;
      perfilFotoProcesando = false;
      perfilActual = obtenerPerfil();
      perfilBorrador = { ...perfilActual };
      perfilNombreInput.value = '';
      perfilFotoArchivo.value = '';
      perfilError.textContent = '';
      renderizarVistaPreviaPerfil();
      actualizarPerfilInicio();
      perfilEstado.textContent = 'Perfil restablecido.';
    },
  });
}

function manejarEscapeVistaPerfil(evento) {
  if (evento.key !== 'Escape' || vistaPerfil.hidden || evento.defaultPrevented) {
    return;
  }
  if (document.querySelector('dialog[open]')) {
    return;
  }
  evento.preventDefault();
  cerrarVistaPerfil();
}

export function inicializarVistaPerfil(dependenciasPerfil) {
  dependencias = dependenciasPerfil || {};
  perfilActual = obtenerPerfil();

  if (inicializada) {
    actualizarPerfilInicio();
    return;
  }
  inicializada = true;

  botonAbrirPerfil.addEventListener('click', abrirVistaPerfil);
  perfilVolver.addEventListener('click', cerrarVistaPerfil);
  perfilNombreInput.addEventListener('input', manejarCambioNombrePerfil);
  perfilElegirFoto.addEventListener('click', () => {
    if (perfilFotoProcesando) {
      return;
    }
    perfilFotoArchivo.click();
  });
  perfilFotoArchivo.addEventListener('change', manejarCambioFotoPerfil);
  perfilQuitarFoto.addEventListener('click', quitarFotoPerfilBorrador);
  formularioPerfil.addEventListener('submit', guardarPerfilDesdeFormulario);
  perfilRestablecer.addEventListener('click', solicitarRestablecerPerfil);
  document.addEventListener('keydown', manejarEscapeVistaPerfil);

  actualizarPerfilInicio();
}

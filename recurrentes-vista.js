/**
 * Pantalla de Movimientos recurrentes: lista y acciones en Ajustes y
 * ejecucion automatica de las reglas pendientes. Datos: recurrentes.js.
 */

import {
  obtenerRecurrentes,
  obtenerRecurrente,
  eliminarRecurrente,
  cambiarEstadoRecurrente,
  avanzarRecurrente,
} from './recurrentes.js';
import { obtenerBancosActivos } from './bancos.js';
import { registrarGasto, registrarIngreso, existeMovimientoRecurrente } from './expenses.js';
import { notificarEventosRecurrentes, manejarErrorAvisos } from './alertas.js';
import { obtenerIcono } from './iconos.js';
import {
  SVG_ICONO_VACIO,
  SVG_AJUSTES_LAPIZ,
  SVG_AJUSTES_ELIMINAR,
  SVG_AJUSTES_PAUSA,
  SVG_AJUSTES_REPRODUCIR,
} from './iconos-ui.js';

let formatearMonto;
let abrirConfirmacionAjustes;
let abrirEditorRecurrente;
let hoyComoInput;
let fechaLocalDesdeInput;
let renderizarBancos;
let renderizar;
let inicializada = false;
let procesandoRecurrentes = false;

const ajustesRecurrentesLista = document.querySelector('#ajustes-recurrentes-lista');
const ajustesRecurrentesVacio = document.querySelector('#ajustes-recurrentes-vacio');
const ajustesRecurrentesEstado = document.querySelector('#ajustes-recurrentes-estado');
const botonNuevoRecurrenteAjustes = document.querySelector('#ajustes-nuevo-recurrente');

export function mostrarEstadoRecurrentesAjustes(texto = '', esError = false) {
  if (!ajustesRecurrentesEstado) {
    return;
  }
  ajustesRecurrentesEstado.textContent = texto;
  ajustesRecurrentesEstado.classList.toggle('ajustes-estado-error', Boolean(esError && texto));
}

function nombreVisibleRecurrente(regla) {
  const nombre = typeof regla.nombre === 'string' ? regla.nombre.trim() : '';
  if (nombre) {
    return nombre;
  }
  const categoria = typeof regla.categoria === 'string' ? regla.categoria.trim() : '';
  if (categoria) {
    return categoria;
  }
  return regla.tipo === 'ingreso' ? 'Ingreso recurrente' : 'Gasto recurrente';
}

function frecuenciaTextoRecurrente(frecuencia) {
  if (frecuencia === 'semanal') {
    return 'Semanal';
  }
  if (frecuencia === 'quincenal') {
    return 'Quincenal';
  }
  return 'Mensual';
}

function formatearFechaCortaRecurrente(fechaISO) {
  const partes = String(fechaISO || '').split('-');
  if (partes.length !== 3) {
    return fechaISO || '';
  }
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function estadoRecurrente(regla) {
  if (!regla.activo) {
    return 'pausado';
  }
  return regla.proximaFecha <= hoyComoInput() ? 'pendiente' : 'activo';
}

export function renderizarRecurrentesAjustes() {
  if (!ajustesRecurrentesLista || !ajustesRecurrentesVacio) {
    return;
  }

  const reglas = obtenerRecurrentes();
  ajustesRecurrentesLista.innerHTML = '';
  const hayReglas = reglas.length > 0;
  ajustesRecurrentesLista.hidden = !hayReglas;
  ajustesRecurrentesVacio.hidden = hayReglas;

  for (const regla of reglas) {
    const nombreRegla = nombreVisibleRecurrente(regla);
    const estado = estadoRecurrente(regla);
    const icono = obtenerIcono(regla.icono);

    const item = document.createElement('div');
    item.className = 'ajustes-categoria ajustes-recurrente';
    item.dataset.recurrenteId = regla.id;
    item.dataset.estado = estado;
    item.setAttribute('role', 'listitem');

    const iconoContenedor = document.createElement('span');
    iconoContenedor.className = 'ajustes-categoria-icono';
    iconoContenedor.setAttribute('aria-hidden', 'true');
    iconoContenedor.innerHTML = icono ? icono.svg : SVG_ICONO_VACIO;

    const info = document.createElement('div');
    info.className = 'ajustes-categoria-info';

    const nombre = document.createElement('span');
    nombre.className = 'ajustes-categoria-nombre';
    nombre.textContent = nombreRegla;

    const meta = document.createElement('span');
    meta.className = 'ajustes-item-meta ajustes-recurrente-meta';
    meta.dataset.estado = estado;

    const linea1 = document.createElement('span');
    linea1.className = 'ajustes-recurrente-linea';
    linea1.textContent = `${regla.tipo === 'ingreso' ? 'Ingreso' : 'Gasto'} · ${formatearMonto(regla.monto)}`;

    const linea2 = document.createElement('span');
    linea2.className = 'ajustes-recurrente-linea';
    let estadoTexto = 'Pausado';
    if (estado === 'pendiente') {
      estadoTexto = 'Pendiente';
    } else if (estado === 'activo') {
      estadoTexto = formatearFechaCortaRecurrente(regla.proximaFecha);
    }
    linea2.textContent = `${frecuenciaTextoRecurrente(regla.frecuencia)} · ${estadoTexto}`;

    meta.append(linea1, linea2);

    info.append(nombre, meta);

    const acciones = document.createElement('div');
    acciones.className = 'ajustes-categoria-acciones';

    const botonEstado = document.createElement('button');
    botonEstado.type = 'button';
    botonEstado.className = 'ajustes-btn-icono';
    botonEstado.dataset.accionRecurrente = 'estado';
    botonEstado.dataset.recurrenteId = regla.id;
    botonEstado.setAttribute(
      'aria-label',
      regla.activo ? `Pausar recurrente ${nombreRegla}` : `Reanudar recurrente ${nombreRegla}`
    );
    botonEstado.title = regla.activo ? 'Pausar' : 'Reanudar';
    botonEstado.innerHTML = regla.activo ? SVG_AJUSTES_PAUSA : SVG_AJUSTES_REPRODUCIR;

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.className = 'ajustes-btn-icono';
    botonEditar.dataset.accionRecurrente = 'editar';
    botonEditar.dataset.recurrenteId = regla.id;
    botonEditar.setAttribute('aria-label', `Editar recurrente ${nombreRegla}`);
    botonEditar.title = 'Editar';
    botonEditar.innerHTML = SVG_AJUSTES_LAPIZ;

    const botonEliminar = document.createElement('button');
    botonEliminar.type = 'button';
    botonEliminar.className = 'ajustes-btn-icono ajustes-btn-eliminar';
    botonEliminar.dataset.accionRecurrente = 'eliminar';
    botonEliminar.dataset.recurrenteId = regla.id;
    botonEliminar.setAttribute('aria-label', `Eliminar recurrente ${nombreRegla}`);
    botonEliminar.title = 'Eliminar';
    botonEliminar.innerHTML = SVG_AJUSTES_ELIMINAR;

    acciones.append(botonEstado, botonEditar, botonEliminar);
    item.append(iconoContenedor, info, acciones);
    ajustesRecurrentesLista.append(item);
  }
}

export function procesarRecurrentesPendientes() {
  if (procesandoRecurrentes) {
    return 0;
  }

  procesandoRecurrentes = true;
  let creados = 0;
  let cambios = 0;
  const eventos = [];

  try {
    const hoy = hoyComoInput();
    const reglas = obtenerRecurrentes();
    const bancosActivos = obtenerBancosActivos();

    for (const reglaInicial of reglas) {
      let regla = reglaInicial;
      let vueltas = 0;

      while (
        regla &&
        regla.activo &&
        regla.proximaFecha <= hoy &&
        vueltas < 60
      ) {
        if (!bancosActivos.includes(regla.banco)) {
          eventos.push({
            tipo: 'pendiente',
            regla: { ...regla },
            fecha: regla.proximaFecha,
            motivo: 'El banco ya no está activo.',
          });
          break;
        }

        vueltas += 1;

        // Si una pasada anterior registró el movimiento pero no pudo avanzar la regla,
        // el movimiento guarda el id y la fecha programada: no se vuelve a registrar.
        let yaRegistrado = false;
        try {
          yaRegistrado = existeMovimientoRecurrente(regla.id, regla.proximaFecha);
        } catch (error) {
          console.error('Zent: no se pudo comprobar el movimiento recurrente.', error);
          yaRegistrado = false;
        }

        if (!yaRegistrado) {
          try {
            const fecha = fechaLocalDesdeInput(regla.proximaFecha);
            const datosRecurrente = { id: regla.id, fecha: regla.proximaFecha };
            if (regla.tipo === 'ingreso') {
              registrarIngreso(
                regla.monto,
                fecha,
                regla.nombre,
                regla.icono,
                regla.categoria,
                regla.banco,
                datosRecurrente
              );
            } else {
              registrarGasto(
                regla.monto,
                fecha,
                regla.nombre,
                regla.icono,
                regla.categoria,
                regla.banco,
                datosRecurrente
              );
            }
          } catch (error) {
            eventos.push({
              tipo: 'pendiente',
              regla: { ...regla },
              fecha: regla.proximaFecha,
              motivo:
                error && typeof error.message === 'string'
                  ? error.message
                  : 'No se pudo registrar el movimiento.',
            });
            break;
          }

          creados += 1;
          cambios += 1;
          eventos.push({
            tipo: 'registrado',
            regla: { ...regla },
            fecha: regla.proximaFecha,
          });
        }

        try {
          const actualizada = avanzarRecurrente(regla.id);
          if (!actualizada) {
            break;
          }
          regla = actualizada;
          cambios += 1;
        } catch (error) {
          console.error('Zent: no se pudo avanzar el movimiento recurrente.', error);
          break;
        }
      }
    }

    if (cambios > 0) {
      renderizarBancos();
      renderizar();
    }
  } catch (error) {
    console.error('Zent: no se pudieron procesar los movimientos recurrentes.', error);
  } finally {
    procesandoRecurrentes = false;
  }

  if (eventos.length > 0) {
    notificarEventosRecurrentes(eventos).catch(manejarErrorAvisos);
  }

  return creados;
}

function registrarEventosRecurrentes() {
  if (botonNuevoRecurrenteAjustes) {
    botonNuevoRecurrenteAjustes.addEventListener('click', () => {
      abrirEditorRecurrente();
    });
  }

  ajustesRecurrentesLista.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-accion-recurrente]');
    if (!boton) {
      return;
    }

    const id = boton.dataset.recurrenteId;
    const accion = boton.dataset.accionRecurrente;

    if (accion === 'editar') {
      abrirEditorRecurrente(id);
      return;
    }

    if (accion === 'estado') {
      const regla = obtenerRecurrente(id);
      if (!regla) {
        renderizarRecurrentesAjustes();
        return;
      }

      try {
        const actualizada = cambiarEstadoRecurrente(id, !regla.activo);
        renderizarRecurrentesAjustes();
        if (actualizada.activo) {
          const creados = procesarRecurrentesPendientes();
          renderizarRecurrentesAjustes();
          mostrarEstadoRecurrentesAjustes(
            creados > 0 ? 'Recurrente reactivado. Se registró un movimiento.' : 'Recurrente reactivado.'
          );
        } else {
          mostrarEstadoRecurrentesAjustes('Recurrente pausado.');
        }
      } catch (error) {
        mostrarEstadoRecurrentesAjustes(
          error && error.message ? error.message : 'No se pudo actualizar el recurrente.',
          true
        );
      }
      return;
    }

    if (accion === 'eliminar') {
      const regla = obtenerRecurrente(id);
      if (!regla) {
        renderizarRecurrentesAjustes();
        return;
      }

      const nombreRegla = nombreVisibleRecurrente(regla);
      abrirConfirmacionAjustes({
        titulo: '¿Eliminar recurrente?',
        mensaje: `“${nombreRegla}” se eliminará. Los movimientos ya registrados no se modifican.`,
        textoConfirmar: 'Eliminar',
        claseConfirmar: 'boton-peligro',
        alConfirmar: () => {
          const eliminado = eliminarRecurrente(id);
          renderizarRecurrentesAjustes();
          mostrarEstadoRecurrentesAjustes(eliminado ? 'Recurrente eliminado.' : '');
        },
      });
    }
  });
}

export function inicializarVistaRecurrentes(dependencias) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  formatearMonto = dependencias.formatearMonto;
  abrirConfirmacionAjustes = dependencias.abrirConfirmacionAjustes;
  abrirEditorRecurrente = dependencias.abrirEditorRecurrente;
  hoyComoInput = dependencias.hoyComoInput;
  fechaLocalDesdeInput = dependencias.fechaLocalDesdeInput;
  renderizarBancos = dependencias.renderizarBancos;
  renderizar = dependencias.renderizar;

  registrarEventosRecurrentes();
}

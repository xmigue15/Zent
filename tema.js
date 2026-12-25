// Preferencia de apariencia: sistema (sigue al iPhone), claro u oscuro.
// Aplica el tema al documento y notifica cambios para que Ajustes actualice sus controles.

export const CLAVE_TEMA = 'tema.v1';

export const TEMAS = Object.freeze({
  SISTEMA: 'sistema',
  CLARO: 'claro',
  OSCURO: 'oscuro',
});

const TEMAS_VALIDOS = new Set(Object.values(TEMAS));
const COLOR_META_CLARO = '#f5f5f5';
const COLOR_META_OSCURO = '#0d0d10';

let inicializado = false;
let consultaOscuro = null;

function normalizarTema(valor) {
  return TEMAS_VALIDOS.has(valor) ? valor : TEMAS.SISTEMA;
}

function obtenerConsultaOscuro() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return null;
  }
  try {
    return window.matchMedia('(prefers-color-scheme: dark)');
  } catch (error) {
    return null;
  }
}

export function obtenerTemaPreferido() {
  try {
    return normalizarTema(localStorage.getItem(CLAVE_TEMA));
  } catch (error) {
    return TEMAS.SISTEMA;
  }
}

export function obtenerTemaEfectivo(preferido = obtenerTemaPreferido()) {
  const tema = normalizarTema(preferido);
  if (tema === TEMAS.OSCURO || tema === TEMAS.CLARO) {
    return tema;
  }
  const consulta = consultaOscuro || obtenerConsultaOscuro();
  return consulta && consulta.matches ? TEMAS.OSCURO : TEMAS.CLARO;
}

function actualizarColorInterfaz(efectivo) {
  if (typeof document === 'undefined') {
    return;
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', efectivo === TEMAS.OSCURO ? COLOR_META_OSCURO : COLOR_META_CLARO);
  }
}

function aplicarTemaDocumento(preferido, { notificar = true } = {}) {
  const temaPreferido = normalizarTema(preferido);
  const temaEfectivo = obtenerTemaEfectivo(temaPreferido);

  if (typeof document !== 'undefined') {
    const raiz = document.documentElement;
    if (raiz) {
      raiz.dataset.tema = temaEfectivo;
      raiz.dataset.temaPreferido = temaPreferido;
      raiz.style.colorScheme = temaEfectivo;
    }
    actualizarColorInterfaz(temaEfectivo);

    if (notificar) {
      document.dispatchEvent(
        new CustomEvent('tema-cambiado', {
          detail: { preferido: temaPreferido, efectivo: temaEfectivo },
        })
      );
    }
  }

  return { preferido: temaPreferido, efectivo: temaEfectivo };
}

export function inicializarTema() {
  if (!inicializado) {
    inicializado = true;
    consultaOscuro = obtenerConsultaOscuro();
    if (consultaOscuro) {
      const alCambiarSistema = () => {
        if (obtenerTemaPreferido() === TEMAS.SISTEMA) {
          aplicarTemaDocumento(TEMAS.SISTEMA);
        }
      };
      if (typeof consultaOscuro.addEventListener === 'function') {
        consultaOscuro.addEventListener('change', alCambiarSistema);
      } else if (typeof consultaOscuro.addListener === 'function') {
        consultaOscuro.addListener(alCambiarSistema);
      }
    }
  }

  return aplicarTemaDocumento(obtenerTemaPreferido(), { notificar: false });
}

export function establecerTemaPreferido(valor) {
  const tema = normalizarTema(valor);
  try {
    localStorage.setItem(CLAVE_TEMA, tema);
  } catch (error) {
    // Sin persistencia, al menos se aplica durante esta sesión.
  }
  return aplicarTemaDocumento(tema);
}

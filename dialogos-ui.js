// Cierre animado reutilizable de dialogos.

export const CIERRE_ANIMADO_MS = 320;

// Cierre animado reutilizable: espera la animación de salida (con respaldo) y cierra una sola vez.
export function cerrarDialogoAnimado(dialogo, { valorRetorno, alCerrar, nombreAnimacion = 'dialogo-bajar' } = {}) {
  if (!dialogo.open || dialogo.classList.contains('cerrando')) {
    return false;
  }

  if (valorRetorno !== undefined) {
    dialogo.returnValue = valorRetorno;
  }

  const finalizar = () => {
    if (dialogo.open) {
      dialogo.close();
    }

    dialogo.classList.remove('cerrando');

    if (typeof alCerrar === 'function') {
      alCerrar();
    }
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finalizar();
    return true;
  }

  dialogo.classList.add('cerrando');

  let cerrado = false;
  let respaldo = 0;

  function alTerminarAnimacion(evento) {
    if (evento.target === dialogo && evento.animationName === nombreAnimacion) {
      cerrarUnaVez();
    }
  }

  function cerrarUnaVez() {
    if (cerrado) {
      return;
    }

    cerrado = true;
    dialogo.removeEventListener('animationend', alTerminarAnimacion);
    window.clearTimeout(respaldo);
    finalizar();
  }

  dialogo.addEventListener('animationend', alTerminarAnimacion);
  respaldo = window.setTimeout(cerrarUnaVez, CIERRE_ANIMADO_MS);

  return true;
}

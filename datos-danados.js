// Copia de seguridad de datos guardados que no se pudieron leer completos.

const SUFIJO_COPIA_DANADA = '.danado';
export const EVENTO_DATOS_DANADOS = 'zent:datos-danados';
const clavesDanadas = new Set();

export function respaldarDatoDanado(clave, crudo) {
  if (clavesDanadas.has(clave)) return;
  clavesDanadas.add(clave);

  const claveCopia = `${clave}${SUFIJO_COPIA_DANADA}`;

  try {
    if (localStorage.getItem(claveCopia) === null) {
      localStorage.setItem(claveCopia, crudo);
      console.warn(`Zent: «${clave}» estaba dañado. Copia guardada en «${claveCopia}».`);
    }
  } catch (error) {
    console.error(`Zent: no se pudo guardar la copia de «${clave}».`, error);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENTO_DATOS_DANADOS, { detail: { clave } }));
  }
}

export function obtenerClavesDanadas() {
  return Array.from(clavesDanadas);
}

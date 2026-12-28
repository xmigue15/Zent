import { EVENTO_DATOS_DANADOS, obtenerClavesDanadas } from './datos-danados.js';

const NOMBRES_DATOS = {
  'gastos.v1': 'movimientos',
  'gastos.categorias.v1': 'categorías',
  'bancos.saldos.v1': 'saldos de bancos',
  'bancos.eliminados.v1': 'bancos eliminados',
  'bancos.personalizaciones.v1': 'nombres y logos de bancos',
  'bancos.personalizados.v1': 'bancos personalizados',
  'metas.v1': 'metas de ahorro',
  'presupuestos.v1': 'presupuestos',
  'plantillas.v1': 'plantillas',
  'recurrentes.v1': 'movimientos recurrentes',
  'perfil.v1': 'perfil',
};

const reconocidas = new Set();
let aviso = null;
let texto = null;
let inicializada = false;

function nombreDato(clave) {
  return NOMBRES_DATOS[clave] || clave;
}

function renderizarAviso() {
  const pendientes = obtenerClavesDanadas().filter((clave) => !reconocidas.has(clave));
  aviso.hidden = pendientes.length === 0;
  texto.textContent = pendientes.length === 0
    ? ''
    : `No se pudieron leer completos: ${pendientes.map(nombreDato).join(', ')}. Zent guardó una copia del dato dañado en este dispositivo y esa parte aparece vacía. Revisa tus datos antes de seguir.`;
}

export function inicializarDatosDanadosVista() {
  const boton = document.querySelector('#datos-danados-cerrar');
  aviso = document.querySelector('#datos-danados-aviso');
  texto = document.querySelector('#datos-danados-texto');
  if (inicializada || !boton || !aviso || !texto) return;
  inicializada = true;
  boton.addEventListener('click', () => {
    obtenerClavesDanadas().forEach((clave) => reconocidas.add(clave));
    renderizarAviso();
  });
  window.addEventListener(EVENTO_DATOS_DANADOS, renderizarAviso);
  renderizarAviso();
}

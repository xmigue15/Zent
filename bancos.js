/**
 * Saldos por banco.
 * Persistencia: localStorage en una clave propia, independiente de los movimientos.
 * Sin interfaz.
 */

const STORAGE_KEY = 'bancos.saldos.v1';
const STORAGE_KEY_ELIMINADOS = 'bancos.eliminados.v1';
const STORAGE_KEY_PERSONALIZACIONES = 'bancos.personalizaciones.v1';
const STORAGE_KEY_PERSONALIZADOS = 'bancos.personalizados.v1';
const PREFIJO_BANCO_PERSONALIZADO = 'personalizado:';
const PATRON_ID_PERSONALIZADO = /^personalizado:[a-z0-9-]{4,64}$/;
const COLOR_BANCO_PREDETERMINADO = '#004a99';
const LIMITE_MONTO = 900_000_000;
const MAX_NOMBRE_BANCO = 30;
const MAX_LOGO_DATA_URL = 300_000;

/** Bancos disponibles, en el mismo orden de la plantilla de bancos. */
export const BANCOS = Object.freeze([
  'Bancolombia',
  'Davivienda',
  'Banco de Bogotá',
  'BBVA Colombia',
  'Banco de Occidente',
  'Banco Popular',
  'Scotiabank Colpatria',
  'Banco Agrario de Colombia',
  'Banco Caja Social',
  'Banco Itaú',
  'NU',
  'Nequi',
  'Efectivo',
]);

/** Logos predeterminados locales por banco canónico. */
export const LOGOS_BANCOS = Object.freeze({
  Bancolombia: 'logos-bancos/bancolombia.png',
  Davivienda: 'logos-bancos/davivienda.png',
  'Banco de Bogotá': 'logos-bancos/banco-de-bogota.png',
  'BBVA Colombia': 'logos-bancos/bbva-colombia.png',
  'Banco de Occidente': 'logos-bancos/banco-de-occidente.png',
  'Banco Popular': 'logos-bancos/banco-popular.png',
  'Scotiabank Colpatria': 'logos-bancos/scotiabank-colpatria.png',
  'Banco Agrario de Colombia': 'logos-bancos/banco-agrario-de-colombia.png',
  'Banco Caja Social': 'logos-bancos/banco-caja-social.png',
  'Banco Itaú': 'logos-bancos/banco-itau.png',
  NU: 'logos-bancos/nu.png',
  Nequi: 'logos-bancos/nequi.png',
});

function crearSaldosVacios() {
  const saldos = {};

  for (const banco of BANCOS) {
    saldos[banco] = 0;
  }

  return saldos;
}

function esIdPersonalizado(valor) {
  return typeof valor === 'string' && PATRON_ID_PERSONALIZADO.test(valor);
}

function normalizarColorHex(valor) {
  if (typeof valor !== 'string') return '';
  const color = valor.trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(color) ? color : '';
}

function validarColorBanco(valor) {
  const color = normalizarColorHex(valor);
  if (!color) {
    throw new Error('Elige un color válido para la tarjeta.');
  }
  return color;
}

function normalizarNumeroTarjeta(valor) {
  if (typeof valor !== 'string') return '';
  const numero = valor.trim();
  return /^\d{4}$/.test(numero) && numero !== '0000' ? numero : '';
}

function generarNumeroTarjeta(usados = new Set()) {
  for (let intento = 0; intento < 9000; intento += 1) {
    const numero = String(1000 + Math.floor(Math.random() * 9000));
    if (!usados.has(numero)) return numero;
  }
  return '1000';
}

// Los bancos personalizados se guardan como lista de registros con id propio.
// El borrado es lógico (eliminado: true) para conservar nombre y logo en movimientos antiguos.
function leerPersonalizados() {
  const crudo = localStorage.getItem(STORAGE_KEY_PERSONALIZADOS);
  if (!crudo) return [];

  try {
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos)) return [];

    const vistos = new Set();
    const numerosVistos = new Set();
    const bancos = [];
    let necesitaGuardar = false;

    for (const item of datos) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;

      const id = typeof item.id === 'string' ? item.id.trim() : '';
      if (!esIdPersonalizado(id) || vistos.has(id)) continue;

      const nombre = typeof item.nombre === 'string' ? normalizarEspacios(item.nombre) : '';
      if (!nombre || Array.from(nombre).length > MAX_NOMBRE_BANCO) continue;

      const logoCrudo = typeof item.logo === 'string' ? item.logo.trim() : '';
      const logo = esLogoImagenDataUrl(logoCrudo) ? logoCrudo : '';
      const color = normalizarColorHex(item.color) || COLOR_BANCO_PREDETERMINADO;
      let numero = normalizarNumeroTarjeta(item.numero);
      if (!numero || numerosVistos.has(numero)) {
        numero = generarNumeroTarjeta(numerosVistos);
        necesitaGuardar = true;
      }
      numerosVistos.add(numero);
      const saldoCrudo = item.saldoCentavos;
      const saldoCentavos =
        typeof saldoCrudo === 'number' &&
        Number.isFinite(saldoCrudo) &&
        Number.isSafeInteger(Math.round(saldoCrudo))
          ? Math.round(saldoCrudo)
          : 0;
      const eliminado = item.eliminado === true;
      const creadoEn = typeof item.creadoEn === 'string' ? item.creadoEn : '';

      bancos.push({ id, nombre, logo, color, saldoCentavos, numero, eliminado, creadoEn });
      vistos.add(id);
    }

    if (necesitaGuardar && bancos.length > 0) {
      try {
        guardarPersonalizados(bancos);
      } catch {
        // Si no se puede persistir la migración, se mantiene el número generado en memoria.
      }
    }

    return bancos;
  } catch {
    return [];
  }
}

function guardarPersonalizados(bancos) {
  if (bancos.length === 0) {
    localStorage.removeItem(STORAGE_KEY_PERSONALIZADOS);
    return;
  }

  localStorage.setItem(STORAGE_KEY_PERSONALIZADOS, JSON.stringify(bancos));
}

/**
 * Devuelve el nombre canónico o el id del banco personalizado, o '' si no es válido.
 * @param {unknown} banco
 * @returns {string}
 */
export function normalizarBanco(banco) {
  if (typeof banco !== 'string') return '';
  const nombre = banco.replace(/\s+/g, ' ').trim();
  if (BANCOS.includes(nombre)) return nombre;
  if (esIdPersonalizado(nombre) && leerPersonalizados().some((item) => item.id === nombre)) {
    return nombre;
  }
  return '';
}

/**
 * Indica si el valor corresponde a un banco disponible.
 * @param {unknown} banco
 * @returns {boolean}
 */
export function esBancoValido(banco) {
  return normalizarBanco(banco) !== '';
}

// Los bancos eliminados se guardan como lista de nombres canónicos, sin duplicados ni valores inválidos.
function leerEliminados() {
  const crudo = localStorage.getItem(STORAGE_KEY_ELIMINADOS);
  if (!crudo) return [];

  try {
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos)) return [];

    const eliminados = new Set();

    for (const item of datos) {
      const nombre = normalizarBanco(item);
      if (nombre) eliminados.add(nombre);
    }

    return BANCOS.filter((banco) => eliminados.has(banco));
  } catch {
    return [];
  }
}

function guardarEliminados(eliminados) {
  localStorage.setItem(STORAGE_KEY_ELIMINADOS, JSON.stringify(eliminados));
}

/**
 * Devuelve los bancos eliminados por el usuario, en el orden canónico.
 * @returns {string[]}
 */
export function obtenerBancosEliminados() {
  const eliminados = leerEliminados();
  const personalizados = leerPersonalizados()
    .filter((banco) => banco.eliminado)
    .map((banco) => banco.id);
  return [...eliminados, ...personalizados];
}

/**
 * Devuelve los bancos que el usuario no ha eliminado, en el orden canónico y luego los personalizados.
 * @returns {string[]}
 */
export function obtenerBancosActivos() {
  const eliminados = leerEliminados();
  const canonicos = BANCOS.filter((banco) => !eliminados.includes(banco));
  const personalizados = leerPersonalizados()
    .filter((banco) => !banco.eliminado)
    .map((banco) => banco.id);
  return [...canonicos, ...personalizados];
}

/**
 * Marca un banco como eliminado. No borra su saldo guardado ni modifica movimientos.
 * @param {unknown} banco Nombre del banco.
 * @returns {boolean} `true` si el banco es válido y quedó eliminado; `false` en caso contrario.
 */
export function eliminarBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return false;

  if (esIdPersonalizado(nombre)) {
    const personalizados = leerPersonalizados();
    const indice = personalizados.findIndex((item) => item.id === nombre);
    if (indice === -1) return false;
    if (!personalizados[indice].eliminado) {
      personalizados[indice].eliminado = true;
      guardarPersonalizados(personalizados);
    }
    return true;
  }

  const eliminados = leerEliminados();
  if (!eliminados.includes(nombre)) {
    eliminados.push(nombre);
    eliminados.sort((a, b) => BANCOS.indexOf(a) - BANCOS.indexOf(b));
    guardarEliminados(eliminados);
  }

  return true;
}

function normalizarEspacios(texto) {
  return texto.replace(/\s+/g, ' ').trim();
}

function normalizarTextoComparacion(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function esLogoImagenDataUrl(valor) {
  return (
    typeof valor === 'string' &&
    valor.length <= MAX_LOGO_DATA_URL &&
    /^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/]+={0,2}$/i.test(valor)
  );
}

// Las personalizaciones se guardan por banco canónico: { nombre?: string, logo?: data URL de imagen }.
// Los logos de texto de versiones anteriores se ignoran y se usa el fallback de iniciales.
function leerPersonalizaciones() {
  const crudo = localStorage.getItem(STORAGE_KEY_PERSONALIZACIONES);
  if (!crudo) return {};

  try {
    const datos = JSON.parse(crudo);
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) return {};

    const personalizaciones = {};

    for (const banco of BANCOS) {
      const entrada = datos[banco];
      if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) continue;

      const nombre =
        typeof entrada.nombre === 'string' ? normalizarEspacios(entrada.nombre) : '';
      const logo = typeof entrada.logo === 'string' ? entrada.logo.trim() : '';
      const nombreValido =
        nombre && nombre !== banco && Array.from(nombre).length <= MAX_NOMBRE_BANCO
          ? nombre
          : '';
      const logoValido = esLogoImagenDataUrl(logo) ? logo : '';

      if (!nombreValido && !logoValido) continue;

      const normalizada = {};

      if (nombreValido) normalizada.nombre = nombreValido;
      if (logoValido) normalizada.logo = logoValido;

      personalizaciones[banco] = normalizada;
    }

    return personalizaciones;
  } catch {
    return {};
  }
}

function guardarPersonalizaciones(personalizaciones) {
  if (Object.keys(personalizaciones).length === 0) {
    localStorage.removeItem(STORAGE_KEY_PERSONALIZACIONES);
    return;
  }

  localStorage.setItem(STORAGE_KEY_PERSONALIZACIONES, JSON.stringify(personalizaciones));
}

/**
 * Devuelve el nombre visible personalizado de un banco, o su nombre canónico si no tiene alias.
 * @param {unknown} banco Nombre canónico del banco.
 * @returns {string}
 */
export function obtenerNombreBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return '';
  if (esIdPersonalizado(nombre)) {
    return leerPersonalizados().find((item) => item.id === nombre)?.nombre || '';
  }
  return leerPersonalizaciones()[nombre]?.nombre || nombre;
}

/**
 * Devuelve el logo personalizado de un banco como data URL de imagen, o '' si no tiene.
 * @param {unknown} banco Nombre canónico o id de banco personalizado.
 * @returns {string}
 */
export function obtenerLogoBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return '';
  if (esIdPersonalizado(nombre)) {
    return leerPersonalizados().find((item) => item.id === nombre)?.logo || '';
  }
  return leerPersonalizaciones()[nombre]?.logo || '';
}

/**
 * Devuelve la ruta local del logo predeterminado de un banco canónico, o '' si no existe.
 * @param {unknown} banco Nombre canónico del banco.
 * @returns {string}
 */
export function obtenerLogoPredeterminadoBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return '';
  if (esIdPersonalizado(nombre)) return '';
  return LOGOS_BANCOS[nombre] || '';
}

/**
 * Devuelve el color de tarjeta de un banco personalizado, o '' para los bancos canónicos.
 * @param {unknown} banco Nombre canónico o id de banco personalizado.
 * @returns {string}
 */
export function obtenerColorBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre || !esIdPersonalizado(nombre)) return '';
  return leerPersonalizados().find((item) => item.id === nombre)?.color || '';
}

/**
 * Devuelve los 4 dígitos de la tarjeta de un banco personalizado, o '' para los canónicos.
 * @param {unknown} banco Nombre canónico o id de banco personalizado.
 * @returns {string}
 */
export function obtenerNumeroTarjetaBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre || !esIdPersonalizado(nombre)) return '';
  return leerPersonalizados().find((item) => item.id === nombre)?.numero || '';
}

/**
 * Valida y normaliza el nombre visible de un banco activo.
 * @param {unknown} banco Nombre canónico del banco.
 * @param {unknown} valor Nombre escrito por el usuario.
 * @returns {string} Nombre visible normalizado (el canónico si coincide con él).
 * @throws {Error} Si está vacío, supera el máximo o coincide con otro banco activo.
 */
function validarNombreDisponibleBanco(valor, idExcluido = '') {
  const nombre = typeof valor === 'string' ? normalizarEspacios(valor) : '';

  if (!nombre) {
    throw new Error('Escribe el nombre del banco.');
  }

  if (Array.from(nombre).length > MAX_NOMBRE_BANCO) {
    throw new Error(`El nombre del banco no puede superar los ${MAX_NOMBRE_BANCO} caracteres.`);
  }

  const comparacion = normalizarTextoComparacion(nombre);

  for (const otroBanco of obtenerBancosActivos()) {
    if (otroBanco === idExcluido) continue;

    if (normalizarTextoComparacion(obtenerNombreBanco(otroBanco)) === comparacion) {
      throw new Error('Ya tienes un banco activo con ese nombre.');
    }
  }

  return nombre;
}

/**
 * Valida y normaliza el nombre visible de un banco nuevo.
 * @param {unknown} valor Nombre escrito por el usuario.
 * @returns {string} Nombre visible normalizado.
 * @throws {Error} Si está vacío, supera el máximo o coincide con otro banco activo.
 */
export function validarNombreNuevoBanco(valor) {
  return validarNombreDisponibleBanco(valor);
}

/**
 * Valida y normaliza el nombre visible de un banco activo.
 * @param {unknown} banco Nombre canónico o id de banco personalizado.
 * @param {unknown} valor Nombre escrito por el usuario.
 * @returns {string} Nombre visible normalizado (el canónico si coincide con él).
 * @throws {Error} Si está vacío, supera el máximo o coincide con otro banco activo.
 */
export function validarNombreBancoPersonalizado(banco, valor) {
  const nombreBanco = normalizarBanco(banco);
  if (!nombreBanco) {
    throw new Error('El banco seleccionado no es válido.');
  }

  return validarNombreDisponibleBanco(valor, nombreBanco);
}

/**
 * Valida el logo de un banco como data URL de imagen.
 * @param {unknown} valor Data URL de imagen o '' para quitarlo (fallback a iniciales).
 * @returns {string} Logo normalizado; '' si se deja vacío.
 * @throws {Error} Si no es una imagen válida o supera el tamaño permitido.
 */
export function validarLogoBancoPersonalizado(valor) {
  const logo = typeof valor === 'string' ? valor.trim() : '';

  if (!logo) return '';

  if (!/^data:image\/[a-z0-9.+-]+;base64,/i.test(logo)) {
    throw new Error('El logo debe ser una imagen válida.');
  }

  if (logo.length > MAX_LOGO_DATA_URL) {
    throw new Error('La imagen del logo es demasiado grande.');
  }

  if (!esLogoImagenDataUrl(logo)) {
    throw new Error('El logo debe ser una imagen válida.');
  }

  return logo;
}

/**
 * Guarda el nombre y el logo (imagen) personalizados de un banco canónico.
 * El nombre igual al canónico y el logo vacío se guardan como ausencia de personalización.
 * @param {unknown} banco Nombre canónico del banco.
 * @param {{nombre?: unknown, logo?: unknown}} datos Personalización.
 * @returns {{nombre: string, logo: string}} Personalización normalizada resultante.
 */
export function guardarPersonalizacionBanco(banco, datos = {}) {
  const nombreBanco = normalizarBanco(banco);
  if (!nombreBanco) {
    throw new Error('El banco seleccionado no es válido.');
  }

  const nombre = validarNombreBancoPersonalizado(nombreBanco, datos.nombre);
  const logo = validarLogoBancoPersonalizado(datos.logo);

  if (esIdPersonalizado(nombreBanco)) {
    const personalizados = leerPersonalizados();
    const indice = personalizados.findIndex((item) => item.id === nombreBanco);
    if (indice === -1) {
      throw new Error('El banco seleccionado no es válido.');
    }
    personalizados[indice] = { ...personalizados[indice], nombre, logo };
    guardarPersonalizados(personalizados);
    return { nombre, logo };
  }

  const personalizaciones = leerPersonalizaciones();
  const normalizada = {};

  if (nombre !== nombreBanco) normalizada.nombre = nombre;
  if (logo) normalizada.logo = logo;

  if (normalizada.nombre || normalizada.logo) {
    personalizaciones[nombreBanco] = normalizada;
  } else {
    delete personalizaciones[nombreBanco];
  }

  guardarPersonalizaciones(personalizaciones);
  return { nombre, logo };
}

function validarMontoSaldoInicial(monto) {
  const vacio =
    monto === null ||
    monto === undefined ||
    typeof monto === 'boolean' ||
    (typeof monto === 'string' && monto.trim() === '');
  const valor = vacio ? NaN : Number(monto);

  if (!Number.isFinite(valor)) {
    throw new Error('El saldo inicial debe ser un número mayor o igual que cero.');
  }

  if (valor < 0) {
    throw new Error('El saldo inicial no puede ser negativo.');
  }

  if (valor > LIMITE_MONTO) {
    throw new Error('El saldo inicial no puede superar los $900.000.000.');
  }

  const montoCentavos = Math.round(valor * 100);
  if (!Number.isSafeInteger(montoCentavos)) {
    throw new Error('El saldo inicial no es válido.');
  }

  return montoCentavos === 0 ? 0 : montoCentavos;
}

/**
 * Crea y guarda un banco personalizado con nombre, logo opcional, color y saldo inicial.
 * @param {{nombre?: unknown, logo?: unknown, color?: unknown, saldo?: unknown}} datos
 * @returns {string} Id estable del banco personalizado creado.
 */
export function crearBancoPersonalizado(datos = {}) {
  const nombre = validarNombreNuevoBanco(datos.nombre);
  const logo = validarLogoBancoPersonalizado(datos.logo);
  const color = validarColorBanco(datos.color);
  const saldoCentavos = validarMontoSaldoInicial(datos.saldo);
  const personalizados = leerPersonalizados();
  const numerosUsados = new Set(personalizados.map((banco) => banco.numero));
  const numero = generarNumeroTarjeta(numerosUsados);
  let id = '';

  do {
    const sufijo = Math.random().toString(36).slice(2, 8);
    id = `${PREFIJO_BANCO_PERSONALIZADO}${Date.now().toString(36)}-${sufijo}`;
  } while (personalizados.some((banco) => banco.id === id));

  personalizados.push({
    id,
    nombre,
    logo,
    color,
    saldoCentavos,
    numero,
    eliminado: false,
    creadoEn: new Date().toISOString(),
  });
  guardarPersonalizados(personalizados);
  return id;
}

// Los saldos se guardan en centavos (enteros) para evitar errores de redondeo.
function leerSaldosCentavos() {
  const saldos = crearSaldosVacios();
  const crudo = localStorage.getItem(STORAGE_KEY);
  if (!crudo) return saldos;

  try {
    const datos = JSON.parse(crudo);
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) return saldos;

    for (const banco of BANCOS) {
      const valor = datos[banco];
      if (typeof valor !== 'number' || !Number.isFinite(valor)) continue;

      const centavos = Math.round(valor);
      if (Number.isSafeInteger(centavos)) {
        saldos[banco] = centavos;
      }
    }
  } catch {
    return saldos;
  }

  return saldos;
}

function guardarSaldosCentavos(saldos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saldos));
}

/**
 * Devuelve el saldo actual de un banco en unidades monetarias.
 * @param {unknown} banco Nombre del banco.
 * @returns {number} Saldo del banco; 0 si el banco no es válido o no tiene saldo.
 */
export function obtenerSaldoBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return 0;
  if (esIdPersonalizado(nombre)) {
    return (leerPersonalizados().find((item) => item.id === nombre)?.saldoCentavos || 0) / 100;
  }
  return leerSaldosCentavos()[nombre] / 100;
}

/**
 * Devuelve la suma de los saldos de los bancos activos (incluye ceros y negativos).
 * Los bancos eliminados no suman.
 * @returns {number} Saldo total de los bancos activos en unidades monetarias.
 */
export function obtenerTotalBancos() {
  const saldos = leerSaldosCentavos();
  const eliminados = leerEliminados();
  let totalCentavos = 0;

  for (const banco of BANCOS) {
    if (eliminados.includes(banco)) continue;
    totalCentavos += saldos[banco];
  }

  for (const banco of leerPersonalizados()) {
    if (!banco.eliminado) totalCentavos += banco.saldoCentavos;
  }

  return totalCentavos / 100;
}

/**
 * Asigna el saldo actual de un banco (saldo inicial), reemplazando el que tenía.
 * No crea movimientos ni modifica los totales de Ingresos/Gastos.
 * @param {unknown} banco Nombre del banco.
 * @param {number|string} monto Nuevo saldo actual; 0 o mayor.
 * @returns {number} Saldo asignado al banco.
 * @throws {Error} Si el banco no es válido o el importe está vacío, no es numérico o es negativo.
 */
export function establecerSaldoBanco(banco, monto) {
  const nombre = normalizarBanco(banco);
  if (!nombre) {
    throw new Error('El banco seleccionado no es válido.');
  }

  const montoCentavos = validarMontoSaldoInicial(monto);

  if (esIdPersonalizado(nombre)) {
    const personalizados = leerPersonalizados();
    const indice = personalizados.findIndex((item) => item.id === nombre);
    if (indice === -1) {
      throw new Error('El banco seleccionado no es válido.');
    }
    personalizados[indice].saldoCentavos = montoCentavos;
    guardarPersonalizados(personalizados);
    return montoCentavos / 100;
  }

  const saldos = leerSaldosCentavos();
  saldos[nombre] = montoCentavos;
  guardarSaldosCentavos(saldos);
  return saldos[nombre] / 100;
}

function ajustarSaldoBanco(banco, signo, monto) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return null;

  const valor = Number(monto);
  if (!Number.isFinite(valor) || valor < 0) return null;

  const montoCentavos = Math.round(valor * 100);
  if (!Number.isSafeInteger(montoCentavos)) return null;

  if (esIdPersonalizado(nombre)) {
    const personalizados = leerPersonalizados();
    const indice = personalizados.findIndex((item) => item.id === nombre);
    if (indice === -1) return null;
    const nuevoSaldo = personalizados[indice].saldoCentavos + signo * montoCentavos;
    if (!Number.isSafeInteger(nuevoSaldo)) return null;
    personalizados[indice].saldoCentavos = nuevoSaldo;
    guardarPersonalizados(personalizados);
    return nuevoSaldo / 100;
  }

  const saldos = leerSaldosCentavos();
  const nuevoSaldo = saldos[nombre] + signo * montoCentavos;
  if (!Number.isSafeInteger(nuevoSaldo)) return null;

  saldos[nombre] = nuevoSaldo;
  guardarSaldosCentavos(saldos);
  return nuevoSaldo / 100;
}

/**
 * Aplica el efecto de un movimiento al saldo del banco: un ingreso suma y un gasto resta.
 * Sin banco válido no hace nada.
 * @param {unknown} banco Nombre del banco.
 * @param {'gasto'|'ingreso'} tipo Tipo de movimiento.
 * @param {number} monto Monto del movimiento.
 * @returns {number|null} Saldo resultante, o null si no se aplicó.
 */
export function aplicarEfectoBanco(banco, tipo, monto) {
  if (tipo !== 'ingreso' && tipo !== 'gasto') return null;
  return ajustarSaldoBanco(banco, tipo === 'ingreso' ? 1 : -1, monto);
}

/**
 * Revierte el efecto de un movimiento eliminado: un gasto suma (se devuelve lo restado)
 * y un ingreso resta. Sin banco válido no hace nada.
 * @param {unknown} banco Nombre del banco.
 * @param {'gasto'|'ingreso'} tipo Tipo de movimiento.
 * @param {number} monto Monto del movimiento.
 * @returns {number|null} Saldo resultante, o null si no se revirtió.
 */
export function revertirEfectoBanco(banco, tipo, monto) {
  if (tipo !== 'ingreso' && tipo !== 'gasto') return null;
  return ajustarSaldoBanco(banco, tipo === 'ingreso' ? -1 : 1, monto);
}


/**
 * Transfiere saldo entre dos bancos activos sin crear movimientos.
 * Con 4x1000, el banco de origen paga además el 0,4 % del monto base
 * (redondeado a centavos); el destino recibe el monto base y el total
 * de los bancos disminuye por el impuesto.
 */
export function transferirSaldoBancos(origen, destino, monto, opciones = {}) {
  const origenValido = normalizarBanco(origen);
  const destinoValido = normalizarBanco(destino);
  const activos = obtenerBancosActivos();

  if (!origenValido || !activos.includes(origenValido)) {
    throw new Error('Selecciona un banco de origen válido.');
  }

  if (!destinoValido || !activos.includes(destinoValido)) {
    throw new Error('Selecciona un banco de destino válido.');
  }

  if (origenValido === destinoValido) {
    throw new Error('El banco de origen y el banco de destino deben ser diferentes.');
  }

  const valor = Number(monto);
  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error('El monto a transferir debe ser mayor que cero.');
  }

  const montoCentavos = Math.round(valor * 100);
  if (!Number.isSafeInteger(montoCentavos) || montoCentavos <= 0) {
    throw new Error('El monto a transferir debe ser mayor que cero.');
  }

  const aplicarCuatroPorMil = Boolean(opciones && opciones.cuatroPorMil === true);
  const cuatroPorMilCentavos = aplicarCuatroPorMil
    ? Math.max(0, Math.round(montoCentavos * 0.004))
    : 0;
  const totalDebitoCentavos = montoCentavos + cuatroPorMilCentavos;

  const saldoOrigenCentavos = Math.round(obtenerSaldoBanco(origenValido) * 100);
  if (totalDebitoCentavos > Math.max(0, saldoOrigenCentavos)) {
    throw new Error('No hay saldo suficiente en el banco de origen.');
  }

  const montoBase = montoCentavos / 100;
  const debitocentavos = totalDebitoCentavos / 100;
  const saldoOrigen = ajustarSaldoBanco(origenValido, -1, debitocentavos);
  if (saldoOrigen === null) {
    throw new Error('No se pudo actualizar el saldo del banco de origen.');
  }

  const saldoDestino = ajustarSaldoBanco(destinoValido, 1, montoBase);
  if (saldoDestino === null) {
    ajustarSaldoBanco(origenValido, 1, debitocentavos);
    throw new Error('No se pudo actualizar el saldo del banco de destino.');
  }

  return {
    origen: origenValido,
    destino: destinoValido,
    monto: montoBase,
    cuatroPorMil: cuatroPorMilCentavos / 100,
    totalDebitado: debitocentavos,
    saldoOrigen,
    saldoDestino,
  };
}

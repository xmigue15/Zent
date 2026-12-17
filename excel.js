/**
 * Exportación de movimientos a Excel (.xlsx).
 * Genera un libro Office Open XML con una hoja "Movimientos".
 * Sin dependencias externas: las partes XML se empaquetan en un ZIP sin compresión.
 */

export const MIME_EXCEL = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const COLUMNAS = ['Fecha', 'Tipo', 'Monto', 'Categoría', 'Banco', 'Descripción'];
const ANCHOS_COLUMNA = [13, 12, 16, 24, 26, 44];
const NOMBRE_HOJA = 'Movimientos';
const encoder = new TextEncoder();

function escaparXml(valor) {
  return String(valor ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function letraColumna(indice) {
  let numero = indice + 1;
  let letras = '';
  while (numero > 0) {
    const resto = (numero - 1) % 26;
    letras = String.fromCharCode(65 + resto) + letras;
    numero = Math.floor((numero - 1) / 26);
  }
  return letras;
}

function fechaAExcel(fecha) {
  const valor = fecha instanceof Date ? fecha : new Date(fecha);
  if (Number.isNaN(valor.getTime())) {
    return null;
  }
  const dias = Date.UTC(valor.getFullYear(), valor.getMonth(), valor.getDate()) / 86400000;
  return dias + 25569;
}

function montoRedondeado(monto) {
  const valor = Number(monto);
  if (!Number.isFinite(valor)) {
    return 0;
  }
  return Math.round(valor * 100) / 100;
}

function celdaTexto(referencia, texto, estilo = 0) {
  const atributoEstilo = estilo ? ` s="${estilo}"` : '';
  return `<c r="${referencia}"${atributoEstilo} t="inlineStr"><is><t xml:space="preserve">${escaparXml(
    texto
  )}</t></is></c>`;
}

function crearHojaMovimientos(movimientos, opciones) {
  const filas = [];
  const encabezado = COLUMNAS.map((columna, indice) =>
    celdaTexto(`${letraColumna(indice)}1`, columna, 1)
  ).join('');
  filas.push(`<row r="1" ht="22" customHeight="1">${encabezado}</row>`);

  movimientos.forEach((movimiento, indice) => {
    const numeroFila = indice + 2;
    const dato = movimiento && typeof movimiento === 'object' ? movimiento : {};
    const tipo =
      dato.tipo === 'ingreso' ? 'Ingreso' : dato.tipo === 'gasto' ? 'Gasto' : String(dato.tipo ?? '');
    const fecha = fechaAExcel(dato.fecha);
    const monto = montoRedondeado(dato.monto);
    const categoria = String(dato.categoria ?? '');
    const banco =
      typeof opciones.nombreBanco === 'function'
        ? String(opciones.nombreBanco(dato.banco) ?? dato.banco ?? '')
        : String(dato.banco ?? '');
    const descripcion = String(dato.descripcion ?? '');

    const celdas = [
      fecha === null ? celdaTexto(`A${numeroFila}`, '') : `<c r="A${numeroFila}" s="2"><v>${fecha}</v></c>`,
      celdaTexto(`B${numeroFila}`, tipo),
      `<c r="C${numeroFila}" s="3"><v>${monto.toFixed(2)}</v></c>`,
      celdaTexto(`D${numeroFila}`, categoria),
      celdaTexto(`E${numeroFila}`, banco),
      celdaTexto(`F${numeroFila}`, descripcion),
    ].join('');

    filas.push(`<row r="${numeroFila}">${celdas}</row>`);
  });

  const ultimaFila = Math.max(1, movimientos.length + 1);
  const ultimaColumna = letraColumna(COLUMNAS.length - 1);
  const columnas = ANCHOS_COLUMNA.map(
    (ancho, indice) =>
      `<col min="${indice + 1}" max="${indice + 1}" width="${ancho}" customWidth="1"/>`
  ).join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:${ultimaColumna}${ultimaFila}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${columnas}</cols><sheetData>${filas.join(
    ''
  )}</sheetData><autoFilter ref="A1:${ultimaColumna}${ultimaFila}"/><pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`;
}

function crearPartesExcel(movimientos, opciones) {
  const fechaIso = new Date().toISOString();
  const hoja = crearHojaMovimientos(movimientos, opciones);

  return [
    {
      nombre: '[Content_Types].xml',
      contenido: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`,
    },
    {
      nombre: '_rels/.rels',
      contenido: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`,
    },
    {
      nombre: 'docProps/core.xml',
      contenido: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Movimientos de Zent</dc:title><dc:creator>Zent</dc:creator><cp:lastModifiedBy>Zent</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${fechaIso}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${fechaIso}</dcterms:modified></cp:coreProperties>`,
    },
    {
      nombre: 'docProps/app.xml',
      contenido: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><Application>Zent</Application></Properties>`,
    },
    {
      nombre: 'xl/workbook.xml',
      contenido: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/></bookViews><sheets><sheet name="${NOMBRE_HOJA}" sheetId="1" r:id="rId1"/></sheets><calcPr calcId="0"/></workbook>`,
    },
    {
      nombre: 'xl/_rels/workbook.xml.rels',
      contenido: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    },
    {
      nombre: 'xl/styles.xml',
      contenido: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="&quot;$&quot;#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F1F1F"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="0"/><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/></styleSheet>`,
    },
    {
      nombre: 'xl/worksheets/sheet1.xml',
      contenido: hoja,
    },
  ];
}

const TABLA_CRC32 = (() => {
  const tabla = new Uint32Array(256);
  for (let indice = 0; indice < 256; indice += 1) {
    let valor = indice;
    for (let bit = 0; bit < 8; bit += 1) {
      valor = valor & 1 ? 0xedb88320 ^ (valor >>> 1) : valor >>> 1;
    }
    tabla[indice] = valor >>> 0;
  }
  return tabla;
})();

function calcularCrc32(datos) {
  let crc = 0xffffffff;
  for (let indice = 0; indice < datos.length; indice += 1) {
    crc = TABLA_CRC32[(crc ^ datos[indice]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function obtenerFechaHoraDos(fecha) {
  const anio = Math.min(2107, Math.max(1980, fecha.getFullYear()));
  const mes = fecha.getMonth() + 1;
  const dia = fecha.getDate();
  const horas = fecha.getHours();
  const minutos = fecha.getMinutes();
  const segundos = Math.floor(fecha.getSeconds() / 2);
  return {
    hora: (horas << 11) | (minutos << 5) | segundos,
    fecha: ((anio - 1980) << 9) | (mes << 5) | dia,
  };
}

function empaquetarZip(archivos, fecha) {
  const { hora, fecha: fechaDos } = obtenerFechaHoraDos(fecha);
  const entradas = archivos.map((archivo) => {
    const nombre = encoder.encode(archivo.nombre);
    const datos = encoder.encode(archivo.contenido);
    return { nombre, datos, crc: calcularCrc32(datos) };
  });

  let tamanoLocal = 0;
  let tamanoCentral = 0;
  for (const entrada of entradas) {
    tamanoLocal += 30 + entrada.nombre.length + entrada.datos.length;
    tamanoCentral += 46 + entrada.nombre.length;
  }

  const salida = new Uint8Array(tamanoLocal + tamanoCentral + 22);
  const vista = new DataView(salida.buffer);
  let posicion = 0;

  for (const entrada of entradas) {
    const offsetLocal = posicion;
    vista.setUint32(posicion, 0x04034b50, true);
    vista.setUint16(posicion + 4, 20, true);
    vista.setUint16(posicion + 6, 0x0800, true);
    vista.setUint16(posicion + 8, 0, true);
    vista.setUint16(posicion + 10, hora, true);
    vista.setUint16(posicion + 12, fechaDos, true);
    vista.setUint32(posicion + 14, entrada.crc, true);
    vista.setUint32(posicion + 18, entrada.datos.length, true);
    vista.setUint32(posicion + 22, entrada.datos.length, true);
    vista.setUint16(posicion + 26, entrada.nombre.length, true);
    vista.setUint16(posicion + 28, 0, true);
    posicion += 30;
    salida.set(entrada.nombre, posicion);
    posicion += entrada.nombre.length;
    salida.set(entrada.datos, posicion);
    posicion += entrada.datos.length;
    entrada.offsetLocal = offsetLocal;
  }

  const inicioCentral = posicion;
  for (const entrada of entradas) {
    vista.setUint32(posicion, 0x02014b50, true);
    vista.setUint16(posicion + 4, 20, true);
    vista.setUint16(posicion + 6, 20, true);
    vista.setUint16(posicion + 8, 0x0800, true);
    vista.setUint16(posicion + 10, 0, true);
    vista.setUint16(posicion + 12, hora, true);
    vista.setUint16(posicion + 14, fechaDos, true);
    vista.setUint32(posicion + 16, entrada.crc, true);
    vista.setUint32(posicion + 20, entrada.datos.length, true);
    vista.setUint32(posicion + 24, entrada.datos.length, true);
    vista.setUint16(posicion + 28, entrada.nombre.length, true);
    vista.setUint16(posicion + 30, 0, true);
    vista.setUint16(posicion + 32, 0, true);
    vista.setUint16(posicion + 34, 0, true);
    vista.setUint16(posicion + 36, 0, true);
    vista.setUint32(posicion + 38, 0, true);
    vista.setUint32(posicion + 42, entrada.offsetLocal, true);
    posicion += 46;
    salida.set(entrada.nombre, posicion);
    posicion += entrada.nombre.length;
  }

  const tamanoDirectorioCentral = posicion - inicioCentral;
  vista.setUint32(posicion, 0x06054b50, true);
  vista.setUint16(posicion + 4, 0, true);
  vista.setUint16(posicion + 6, 0, true);
  vista.setUint16(posicion + 8, entradas.length, true);
  vista.setUint16(posicion + 10, entradas.length, true);
  vista.setUint32(posicion + 12, tamanoDirectorioCentral, true);
  vista.setUint32(posicion + 16, inicioCentral, true);
  vista.setUint16(posicion + 20, 0, true);

  return salida;
}

/**
 * Crea el contenido binario de un archivo .xlsx con los movimientos indicados.
 * @param {Array<{tipo: string, monto: number, fecha: string, descripcion: string, categoria: string, banco: string}>} movimientos
 * @param {{nombreBanco?: (banco: string) => string, fecha?: Date}} [opciones]
 * @returns {Uint8Array}
 */
export function crearExcelMovimientos(movimientos = [], opciones = {}) {
  const lista = Array.isArray(movimientos) ? movimientos : [];
  const fecha = opciones.fecha instanceof Date && !Number.isNaN(opciones.fecha.getTime())
    ? opciones.fecha
    : new Date();
  return empaquetarZip(crearPartesExcel(lista, opciones), fecha);
}

/**
 * Nombre de archivo local con la fecha del día: movimientos-zent-YYYY-MM-DD.xlsx
 * @param {Date} [fecha]
 * @returns {string}
 */
export function obtenerNombreArchivoExcelMovimientos(fecha = new Date()) {
  const valor = fecha instanceof Date && !Number.isNaN(fecha.getTime()) ? fecha : new Date();
  const anio = valor.getFullYear();
  const mes = String(valor.getMonth() + 1).padStart(2, '0');
  const dia = String(valor.getDate()).padStart(2, '0');
  return `movimientos-zent-${anio}-${mes}-${dia}.xlsx`;
}

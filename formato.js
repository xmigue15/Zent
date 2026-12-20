export const formatoNumero = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const coloresAvatar = [
  '#f3c5a5',
  '#c7d2fe',
  '#fbcfe8',
  '#bbf7d0',
  '#fde68a',
  '#bae6fd',
];

export function formatearMonto(valor) {
  const signo = valor < 0 ? '-' : '';
  return `${signo}$${formatoNumero.format(Math.abs(valor))}`;
}

export function formatearFechaDetalle(iso) {
  const fecha = new Date(iso);

  if (Number.isNaN(fecha.getTime())) {
    return 'Sin fecha';
  }

  const texto = fecha.toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function fechaLocalDesdeInput(valor) {
  const [anio, mes, dia] = valor.split('-').map(Number);
  return new Date(anio, mes - 1, dia, 12);
}

export function fechaComoInput(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function hoyComoInput() {
  return fechaComoInput(new Date());
}

export function normalizarTexto(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function nombreMovimiento(movimiento) {
  if (movimiento.descripcion) {
    return movimiento.descripcion;
  }

  return movimiento.tipo === 'ingreso' ? 'Ingreso' : 'Gasto';
}

export function inicialesMovimiento(movimiento) {
  const nombre = nombreMovimiento(movimiento).trim();
  const partes = nombre.split(/\s+/).filter(Boolean);

  if (partes.length > 1) {
    return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
  }

  return nombre.slice(0, 2).toUpperCase();
}

export function colorAvatar(texto) {
  let hash = 0;

  for (const caracter of texto) {
    hash = (hash * 31 + caracter.charCodeAt(0)) >>> 0;
  }

  return coloresAvatar[hash % coloresAvatar.length];
}

export function formatearMontoEditable(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);

  if (!digitos) {
    return '';
  }

  const centavos = Math.min(Number(digitos), 90_000_000_000);
  return formatoNumero.format(centavos / 100);
}

export function formatearEntradaMontoInput(input) {
  const posicion = input.selectionStart ?? input.value.length;
  const alFinal = posicion === input.value.length;
  const digitosAntes = input.value
    .slice(0, posicion)
    .replace(/\D/g, '').length;
  const formateado = formatearMontoEditable(input.value);

  input.value = formateado;

  let nuevaPosicion = formateado.length;

  if (!alFinal && digitosAntes > 0) {
    let contador = 0;

    for (let i = 0; i < formateado.length; i += 1) {
      if (/\d/.test(formateado[i])) {
        contador += 1;
      }

      if (contador >= digitosAntes) {
        nuevaPosicion = i + 1;
        break;
      }
    }
  }

  if (document.activeElement === input) {
    input.setSelectionRange(nuevaPosicion, nuevaPosicion);
  }
}

export function formatearEntradaMontoEditable(input) {
  const crudo = input.value;
  const esNegativo = crudo.trimStart().startsWith('-');
  const posicion = input.selectionStart ?? crudo.length;
  const alFinal = posicion === crudo.length;
  const digitosAntes = crudo
    .slice(0, posicion)
    .replace(/\D/g, '').length;
  const formateado = formatearMontoEditable(crudo);

  // Se conserva el signo menos para que la validación avise que no se admiten negativos.
  const resultado = esNegativo ? (formateado ? `-${formateado}` : '-') : formateado;

  input.value = resultado;

  let nuevaPosicion = resultado.length;

  if (!alFinal && digitosAntes > 0) {
    let contador = 0;

    for (let i = 0; i < resultado.length; i += 1) {
      if (/\d/.test(resultado[i])) {
        contador += 1;
      }

      if (contador >= digitosAntes) {
        nuevaPosicion = i + 1;
        break;
      }
    }
  }

  input.setSelectionRange(nuevaPosicion, nuevaPosicion);
}

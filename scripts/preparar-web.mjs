import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const salida = resolve(raiz, 'www');

rmSync(salida, { recursive: true, force: true });
mkdirSync(salida, { recursive: true });

const archivos = [
  'index.html',
  'estilos',
  'estructura.js',
  'estructura-html',
  'app.js',
  'formato.js',
  'dialogos-ui.js',
  'inicio-vista.js',
  'navegacion-vista.js',
  'detalle-movimiento-vista.js',
  'bancos.js',
  'bancos-ui.js',
  'bancos-vista.js',
  'bancos-tarjetas-vista.js',
  'bancos-eliminar-vista.js',
  'bancos-edicion-vista.js',
  'bancos-agregar-vista.js',
  'bancos-transferir-vista.js',
  'billetera-vista.js',
  'billetera-contenido-vista.js',
  'billetera-animacion-entrada-vista.js',
  'billetera-animacion-salida-vista.js',
  'categorias.js',
  'expenses.js',
  'perfil.js',
  'perfil-vista.js',
  'recordatorio-vista.js',
  'faceid-vista.js',
  'notificaciones.js',
  'alertas.js',
  'alertas-estado.js',
  'alertas-vista.js',
  'seguridad.js',
  'presupuestos.js',
  'presupuestos-vista.js',
  'metas.js',
  'metas-vista.js',
  'metas-selector-icono-vista.js',
  'metas-movimiento-vista.js',
  'metas-detalle-vista.js',
  'metas-tarjetas-vista.js',
  'plantillas.js',
  'plantillas-vista.js',
  'recurrentes.js',
  'recurrentes-vista.js',
  'historial-vista.js',
  'historial-render-vista.js',
  'historial-filtros-vista.js',
  'historial-controles-vista.js',
  'estadisticas-vista.js',
  'estadisticas-comun-vista.js',
  'estadisticas-graficos-vista.js',
  'estadisticas-linea-vista.js',
  'estadisticas-resumen-vista.js',
  'resumen-mensual.js',
  'excel.js',
  'selector-banco-vista.js',
  'selector-categoria-vista.js',
  'selector-categoria-base-vista.js',
  'selector-categoria-iconos-vista.js',
  'selector-categoria-propias-vista.js',
  'movimiento-vista.js',
  'movimiento-base-vista.js',
  'movimiento-monto-vista.js',
  'movimiento-formulario-vista.js',
  'movimiento-envio-vista.js',
  'ajustes-vista.js',
  'ajustes-categorias-vista.js',
  'respaldo-ajustes.js',
  'respaldo-datos.js',
  'iconos.js',
  'iconos-ui.js',
  'LICENSE-iconos.txt',
  'logos-bancos',
];

for (const archivo of archivos) {
  cpSync(resolve(raiz, archivo), resolve(salida, archivo), { recursive: true });
}

console.log('Carpeta www actualizada para Capacitor.');

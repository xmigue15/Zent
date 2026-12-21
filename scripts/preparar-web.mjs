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
  'billetera-vista.js',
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
  'plantillas.js',
  'plantillas-vista.js',
  'recurrentes.js',
  'recurrentes-vista.js',
  'historial-vista.js',
  'estadisticas-vista.js',
  'resumen-mensual.js',
  'excel.js',
  'selector-banco-vista.js',
  'selector-categoria-vista.js',
  'movimiento-vista.js',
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

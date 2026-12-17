import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const salida = resolve(raiz, 'www');

rmSync(salida, { recursive: true, force: true });
mkdirSync(salida, { recursive: true });

const archivos = [
  'index.html',
  'styles.css',
  'app.js',
  'bancos.js',
  'categorias.js',
  'expenses.js',
  'perfil.js',
  'notificaciones.js',
  'seguridad.js',
  'presupuestos.js',
  'metas.js',
  'plantillas.js',
  'recurrentes.js',
  'resumen-mensual.js',
  'excel.js',
  'iconos.js',
  'LICENSE-iconos.txt',
  'logos-bancos',
];

for (const archivo of archivos) {
  cpSync(resolve(raiz, archivo), resolve(salida, archivo), { recursive: true });
}

console.log('Carpeta www actualizada para Capacitor.');

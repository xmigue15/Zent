# Estado actual de Zent

> Actualizado: 2026-12-19

## Versión y publicación

- **Versión actual**: `1.0.5`
- **Build**: pendiente (lo asigna GitHub Actions en este push)
- **Último commit en `main`**: pendiente de este push (avisos automáticos de presupuestos/recurrentes/metas, metas con fecha límite/aporte sugerido, división de `styles.css` e `index.html` y versión 1.0.5)
- **Estado**: en publicación (workflow disparado por push a `main`)
- **Último IPA publicado**: 1.0.4 build 11 — `https://github.com/xmigue15/Zent/releases/tag/v1.0.4-build.11`
- **Bundle ID**: `com.juan.gastos`
- **Próxima versión al pedir un IPA nuevo**: `1.0.6`
- El build lo asigna el run de GitHub Actions. Cada push a `main` dispara el workflow y publica un IPA nuevo.

## Estado del árbol de trabajo

- Base remota: `main` en `3209fca` (IPA 1.0.4 build 11, publicado). No hay cambios publicados después.
- **Cambios locales sin commit/push (avisos automáticos, metas con fecha y división de estilos/HTML)**:
  - `?? alertas.js` (424 líneas; avisos de presupuestos, recurrentes y metas; `alertas.v1`).
  - `?? alertas-vista.js` (188 líneas; sección «Avisos automáticos» en Ajustes).
  - `?? estructura.js` (13 líneas; importa y monta `estructura-html/` en `document.body` antes de `app.js`).
  - `?? estructura-html/` (7 módulos JS con el marcado de vistas y diálogos: `inicio.js` 20.911 B, `billetera.js` 23.718 B, `movimiento.js` 13.443 B, `bancos.js` 10.193 B, `metas.js` 7.242 B, `ajustes.js` 24.752 B, `navegacion.js` 8.643 B).
  - `?? estilos/` (19 CSS secuenciales que sustituyen a `styles.css`: `01-base-y-dialogos.css` … `19-metas-fecha.css`).
  - `D styles.css` (eliminado; contenido dividido en `estilos/`).
  - `M index.html` (shell con los 19 `<link rel="stylesheet" href="estilos/...">` en orden y los scripts `estructura.js` y `app.js`).
  - `M ajustes-vista.js` (inicializa/limpia/sincroniza Alertas junto a Recordatorio y Face ID).
  - `M app.js` (286 líneas; `procesarAlertasPresupuestos` y `procesarAlertasMetas` en `renderizar()` y `visibilitychange`).
  - `M metas.js` (695 líneas; `fechaLimite`, `validarFechaLimiteMeta`, `formatearFechaLimiteMeta`, `calcularAporteSugeridoMeta`, migración y validación de respaldo).
  - `M metas-vista.js` (1238 líneas; campo fecha límite y sugerencia en tarjetas/detalle).
  - `M notificaciones.js` (preferencia `alertasActivas`, `alertasNativasDisponibles`, `enviarNotificacionAlerta`).
  - `M presupuestos-vista.js` (procesa alertas al guardar presupuestos), `M recurrentes-vista.js` (notifica eventos registrado/pendiente), `M respaldo-ajustes.js` (limpia `alertas.v1` al importar).
  - `M scripts/preparar-web.mjs` (agregados `alertas.js`, `alertas-vista.js`, `estilos`, `estructura.js`, `estructura-html`; quitado `styles.css`).
  - `M ios/App/App/ZentNotificacionesPlugin.swift` (método `enviarAlerta`).
  - `M AGENTS.md` y `M docs/` (documentación actualizada; no se subieron para evitar otro build).
- `www/` es generado y está en `.gitignore`; se ejecutó `npm run preparar-web` y se copiaron los módulos nuevos, `estilos/`, `estructura.js` y `estructura-html/`.

## Última tarea realizada

**División de `styles.css` e `index.html` (2026-12-19, local sin IPA)**

- `styles.css` (10.226 líneas) se dividió en 19 archivos secuenciales en `estilos/` cargados en el mismo orden desde `index.html` mediante `<link rel="stylesheet">`: base/diálogos, inicio/navegación, categorías/íconos, bancos/selector, historial/detalle, estadísticas, tarjetas de bancos, billetera, ajustes/efectivo, perfil/recordatorio, presupuestos, metas, selector de ícono de metas, metas globales, plantillas/recurrentes, filtros de historial, resumen mensual, bloqueo Face ID y metas con fecha. No hay `@import` ni rutas relativas en `url()` (solo un data URL SVG); la concatenación de los 19 archivos coincide exactamente con el `styles.css` anterior.
- `index.html` (1.812 líneas) quedó como shell con el `<head>` original, los 19 enlaces CSS y dos scripts module: `estructura.js` (13 líneas) inserta el marcado de vistas/diálogos al inicio de `document.body` antes de que se ejecute `app.js`. El marcado se repartió en 7 módulos de `estructura-html/` (`inicio.js`, `billetera.js`, `movimiento.js`, `bancos.js`, `metas.js`, `ajustes.js`, `navegacion.js`) que exportan template literals; la concatenación reproduce exactamente el cuerpo anterior.
- `scripts/preparar-web.mjs` ahora copia `index.html`, `estilos`, `estructura.js`, `estructura-html`, `app.js` y el resto de módulos; ya no referencia `styles.css`.
- **Pruebas**:
  - `node --check` OK en `app.js`, `estructura.js`, los 7 módulos de `estructura-html/` y `scripts/preparar-web.mjs`; `npm run preparar-web` OK; HTTP 200 en `http://127.0.0.1:8000`.
  - Navegador local (`http://127.0.0.1:8000/?split=1`, `localStorage` limpio, limpiado y pestaña cerrada): hijos de `body` = `MAIN.app`, `NAV.barra-inferior`, `DIALOG#dialogo-bloqueo`, `SCRIPT`, `SCRIPT`; 19 hojas locales cargadas en orden (`01-base-y-dialogos.css` … `19-metas-fecha.css`); `.app` max-width `480px`, `.panel-principal` fondo `rgb(43, 43, 43)`, `scrollW = clientW = 897`; Inicio visible con saludo y total `$0,00`; Ajustes abre con animación y «Versión 1.0.4»; modal de nuevo gasto abre con Frecuencia y plantillas ocultas y 4x1000 visible; Bancos muestra 13 tarjetas con Efectivo; Estadísticas muestra Resumen «Diciembre 2026»; Perfil y modal de nueva meta con `#meta-fecha-limite` abren y cierran; consola solo con 404 preexistente `favicon.ico`; sin errores de la app.
- Documentos actualizados: `AGENTS.md`, `docs/MAPA.md`, `docs/UI_Y_FLUJOS.md`, `docs/PRUEBAS.md` y `docs/ESTADO.md`. `docs/DATOS_Y_RESPALDO.md` no cambió por esta tarea.
- **Quedó solo local**: sin commit, sin push y sin IPA nuevo. El último IPA publicado sigue siendo 1.0.4 build 11; próxima versión al pedir IPA: `1.0.5`.

## Estado de refactorización

- **Fase 1 completada** (reglas en `AGENTS.md` y habilidad `documentacion-zent`).
- **Extraídos y probados**: Perfil (`perfil-vista.js`), Recordatorio diario (`recordatorio-vista.js`), Face ID (`faceid-vista.js`), Metas (`metas-vista.js`), Presupuestos (`presupuestos-vista.js`), Plantillas (`plantillas-vista.js`), Recurrentes (`recurrentes-vista.js`), Historial (`historial-vista.js`), Estadísticas (`estadisticas-vista.js`), Bancos (`bancos-ui.js`, `bancos-vista.js`), Billetera (`billetera-vista.js`), modal de movimiento y selectores (`selector-banco-vista.js`, `selector-categoria-vista.js`, `movimiento-vista.js`), Ajustes y respaldo (`ajustes-vista.js`, `respaldo-ajustes.js`), Inicio y piezas repetidas (`formato.js`, `dialogos-ui.js`, `inicio-vista.js`, `navegacion-vista.js`, `detalle-movimiento-vista.js`), avisos (`alertas.js`, `alertas-vista.js`), más SVG compartidos en `iconos-ui.js`. `app.js` quedó en **286 líneas**.
- **Estilos y HTML divididos**: `styles.css` → 19 CSS secuenciales en `estilos/`; `index.html` → shell mínimo + `estructura.js` + 7 módulos de marcado en `estructura-html/`. Ambos cargan en el mismo orden que el original y se probó que el DOM y los estilos resultantes son equivalentes.
- **Aviso de tamaño**: superan 400 líneas `metas-vista.js` (1238), `billetera-vista.js` (1069), `historial-vista.js` (876), `estadisticas-vista.js` (780), `bancos-vista.js` (771), `selector-categoria-vista.js` (761), `movimiento-vista.js` (664), `ajustes-vista.js` (542), `respaldo-ajustes.js` (449) y `alertas.js` (424); los módulos de `estructura-html/` son bloques de marcado y `estilos/` son bloques CSS secuenciales. Se pueden dividir más adelante si el usuario lo pide, sin cambiar comportamiento.
- **Próximos pasos sugeridos**: no quedan pantallas, estilos ni HTML pendientes de dividir; solo queda la división opcional de módulos JS >400 líneas. Cualquier función nueva debe respetar la nueva estructura (`estructura-html/`, `estilos/`).

## Funciones completas incluidas en 1.0.4

Todas las siguientes están implementadas, probadas localmente en `http://127.0.0.1:8000` y publicadas en el IPA 1.0.4 build 11:

- Validación de gastos contra saldo disponible real del banco (descontando apartados en metas) y banco obligatorio para gasto/ingreso.
- Panel de Inicio sin invadir la barra de estado de iPhone; sin anillos azules de foco en tarjetas/acciones/Editar.
- Billetera sin barra falsa de iPhone; Estadísticas de Cashflow regresan a la billetera de origen; Estadísticas normales vuelven a Inicio.
- **Efectivo** como billete dólar con todas las funciones de banco.
- **4x1000** en gasto nuevo: suma 0,4 % al monto total y al descuento del banco.
- **Perfil**: foto comprimida/recortada, nombre, saludo personalizado, iniciales, guardar/restablecer; respaldo `perfil.v1`. UI en `perfil-vista.js`, datos en `perfil.js`.
- Modal de Ajustes animado; exportación de respaldo en iPhone con Web Share API.
- **Recordatorio diario** local con hora configurable, permiso iOS, probar notificación y abrir Ajustes de iOS; plugin `ZentNotificacionesPlugin`; UI en `recordatorio-vista.js`, datos/plugin en `notificaciones.js`.
- **Presupuestos mensuales** por categoría con renovación automática, alertas en Inicio =80 %/excedidos, lista en Estadísticas y configuración en Ajustes; respaldo `presupuestos.v1`. UI en `presupuestos-vista.js`, reglas en `presupuestos.js`.
- **Metas de ahorro globales con aportes por banco**: apartar/devolver, desglose, detalle, selector de ícono, migración de metas antiguas, badge en tarjetas, Apartado/Disponible en billetera; eliminar banco conserva metas y libera solo sus aportes; respaldo `metas.v1`. UI en `metas-vista.js`, reglas en `metas.js`.
- **Plantillas de movimientos** (`plantillas.js`, `plantillas.v1`): chips en el modal y CRUD en Ajustes; UI en `plantillas-vista.js`.
- **Movimientos recurrentes** (`recurrentes.js`, `recurrentes.v1`): semanal/quincenal/mensual con día ancla, ejecución automática al iniciar/volver, pausar/reanudar/editar/eliminar, pendiente si falla saldo/banco; UI/controlador en `recurrentes-vista.js`.
- **Búsqueda y filtros combinables en el historial**: texto, tipo, categoría, banco, fechas, monto, chips, contador, resumen, validaciones y orígenes; UI en `historial-vista.js`.
- **Resumen mensual** en Estadísticas: totales, variación contra mes anterior, promedio diario, destacados, presupuestos y metas; UI en `estadisticas-vista.js`, cálculos en `resumen-mensual.js`.
- **Exportación de movimientos a Excel** (`.xlsx` real sin dependencias) desde Ajustes; hoja de compartir en iPhone.
- **Bloqueo opcional con Face ID**: interruptor en Ajustes, autenticación para activar/desactivar, bloqueo al abrir/volver, pantalla completa; plugin `ZentSeguridadPlugin` y `NSFaceIDUsageDescription`; UI en `faceid-vista.js`, datos/plugin en `seguridad.js`.
- Campo **Frecuencia** oculto en el modal normal de gasto/ingreso; visible solo en recurrente.
- Modales de Ajustes y movimiento respetando safe areas del iPhone.
- **Scroll independiente por pestaña** (Inicio, Bancos, Estadísticas).
- **Selector de banco y selector de categoría/íconos** del modal extraídos a módulos propios (`selector-banco-vista.js`, `selector-categoria-vista.js`) y modal completo en `movimiento-vista.js`, sin cambios de comportamiento.
- **Ajustes, categorías de Ajustes, respaldo y Excel** extraídos a `ajustes-vista.js` y `respaldo-ajustes.js`, conservando el mismo comportamiento y la confirmación reutilizable.

## Cambios locales posteriores a 1.0.4 (aún sin IPA)

- **División de estilos y HTML**: `styles.css` se repartió en 19 CSS secuenciales en `estilos/` y `index.html` en shell + `estructura.js` + 7 módulos en `estructura-html/`; el comportamiento y los estilos visibles se mantienen. Pendiente de incluir en el próximo IPA.
- **Avisos automáticos**: notificaciones locales para presupuestos al 80 %/100 %, movimientos recurrentes registrados o pendientes y metas completadas o cerca de su fecha límite, con interruptor en Ajustes, deduplicación y plugin `ZentNotificaciones.enviarAlerta`. No están incluidos en el IPA 1.0.4 build 11; requieren el próximo IPA (1.0.5).
- **Metas con fecha límite y aporte sugerido**: campo opcional de fecha en crear/editar meta, cálculo de aporte mensual/semanal, visualización en tarjetas y detalle, estados completada/vencida, migración de metas antiguas y avisos de meta completada o próxima a vencer. Tampoco está en 1.0.4; requiere el próximo IPA (1.0.5).

## Pendientes conocidos

- Estilos y HTML ya divididos (`estilos/` y `estructura-html/`); solo queda pendiente, si el usuario lo pide, dividir módulos JS que superan 400 líneas.
- No hay bugs pendientes reportados.
- Refactorización incremental pendiente (ver sección 'Estado de refactorización'); no cambia comportamiento de la app.
- Avisos automáticos y metas con fecha límite/aporte sugerido implementados y probados localmente; pendientes de incluir en un próximo IPA (versión siguiente `1.0.5`).
- Recomendaciones originales implementadas: 1) presupuestos, 2) metas, 3) plantillas/recurrentes, 4) filtros de historial, 5) resumen mensual, 6) exportación a Excel, 7) bloqueo con Face ID (opcional). No queda pendiente ninguna de la lista original.

## Últimas verificaciones

- 2026-12-19: división de `styles.css` (19 CSS en `estilos/`) e `index.html` (shell + `estructura.js` + 7 módulos en `estructura-html/`) (local, sin IPA). `node --check` OK en `app.js`, `estructura.js`, los 7 módulos de `estructura-html/` y `scripts/preparar-web.mjs`; `npm run preparar-web` OK; HTTP 200. En navegador local (`http://127.0.0.1:8000/?split=1`, `localStorage` limpio, limpiado y pestaña cerrada): DOM equivalente (MAIN.app, NAV.barra-inferior, DIALOG#dialogo-bloqueo y scripts), 19 hojas CSS en orden, `.app` max-width 480px, `.panel-principal` fondo `rgb(43,43,43)`, `scrollW=clientW=897`; Inicio, Ajustes con animación y «Versión 1.0.4», modal de nuevo gasto sin Frecuencia y con 4x1000, Bancos con 13 tarjetas, Estadísticas con «Diciembre 2026», Perfil y modal de nueva meta con fecha funcionan; consola solo con 404 preexistente `favicon.ico`.
- 2026-12-19: metas con fecha límite opcional, aporte sugerido y avisos de metas (local, sin IPA); `node --check` OK, `npm run preparar-web` OK, UTF-8 sin U+FFFD y HTTP 200; pruebas en `?metas-fecha=1` con mock de `ZentNotificaciones` y alertas activas: meta «Viaje» de $500.000,00 con fecha +10 días mostró aporte `$500.000,00 al mes ($250.000,00 por semana)` en tarjeta y detalle, editar a +3 días envió una alerta «Meta cerca de su fecha límite» con dedupe, apartar completó y envió una sola «Meta completada», borrar la fecha ocultó sugerencias, `esMetaValidaParaRespaldo` rechazó `2026-02-30`; consola solo con 404 preexistente `favicon.ico`; `localStorage` limpiado y pestaña cerrada. El último IPA publicado sigue siendo 1.0.4 build 11.
- 2026-12-19: avisos automáticos de presupuestos y recurrentes (local, sin IPA); `node --check` OK, `npm run preparar-web` OK y HTTP 200; pruebas con mock de `ZentNotificaciones` de activar/desactivar avisos, presupuestos al 80 %/100 %/límite alcanzado con dedupe y limpieza mensual, recurrentes registrado/pendiente con dedupe, permiso denegado con botón a Ajustes de iOS y respaldo sin `alertas.v1`; consola solo con 404 preexistente `favicon.ico`; `localStorage` limpiado y pestaña cerrada. El último IPA publicado sigue siendo 1.0.4 build 11.
- 2026-12-19: publicación del IPA 1.0.4 build 11 (commit `3209fca`, workflow run #11 `50570097578` success, release `v1.0.4-build.11`, asset `Zent-unsigned.ipa` de 1.210.268 bytes). Verificado `Info.plist`: versión 1.0.4, build 11, bundle `com.juan.gastos`, nombre `Zent`, `NSFaceIDUsageDescription` presente; el paquete `www/` incluye los módulos refactorizados. Smoke local previo con `app.js` 1.0.4: Inicio, Ajustes con «Versión 1.0.4», modal normal sin Frecuencia y sin desbordes; consola solo con 404 preexistente de `favicon.ico`; `localStorage` limpiado y pestañas cerradas.
- 2026-12-19: extracción de Inicio y piezas repetidas (`formato.js` 167 líneas, `dialogos-ui.js` 58, `inicio-vista.js` 100, `navegacion-vista.js` 100, `detalle-movimiento-vista.js` 184; `app.js` a 281 líneas); `node --check` OK; `npm run preparar-web` OK; pruebas locales de Inicio (saludo, totales, historial reciente), navegación con scroll por pestaña (Inicio 200 px restaurado), detalle de movimiento con Editar/Eliminar, modal normal sin Frecuencia, Ajustes animado, Perfil, Billetera y Estadísticas; consola solo con 404 preexistente de `favicon.ico`; `localStorage` limpiado y pestañas cerradas.
- 2026-12-19: extracción de Ajustes y respaldo (`ajustes-vista.js` 542 líneas, `respaldo-ajustes.js` 449 líneas; `app.js` a 810 líneas); `node --check` OK; `npm run preparar-web` OK; pruebas locales de Ajustes (apertura/cierre animado, versión, categorías crear/renombrar con migración de presupuesto/eliminar con confirmación, Escape en editor, modal de plantilla apilado), respaldo (exportar JSON completo, importar inválido y válido con confirmación/cancelación), Excel (con y sin movimientos), hooks de Recordatorio y Face ID con mocks y smoke final del modal de movimiento; consola solo con 404 preexistente de `favicon.ico`; `localStorage` limpiado y pestañas cerradas.
- 2026-12-19: extracción de modal de movimiento y selectores (`selector-banco-vista.js` 225, `selector-categoria-vista.js` 761, `movimiento-vista.js` 664; `app.js` a 1774 líneas); `node --check` OK; `npm run preparar-web` OK; pruebas locales de modal nuevo gasto/edición, 4x1000, selector de banco (elegir/quitar), selector de categorías (crear «Mercado», eliminar «Temporal» con confirmación), plantillas (crear/chip/guardar/eliminar), recurrentes (crear con registro inmediato, pausar/reanudar/eliminar), guardar gasto/ingreso y smoke inicial; consola solo con 404 preexistente de `favicon.ico`; `localStorage` limpiado y pestañas cerradas.
- 2026-12-19: extracción de Bancos y Billetera (`bancos-ui.js` 244, `bancos-vista.js` 771, `billetera-vista.js` 1069; `app.js` a 3162 líneas; `iconos-ui.js` a 18 líneas); `node --check` OK; `npm run preparar-web` OK; pruebas locales de tarjetas/badge/Efectivo, editor de banco, agregar/eliminar banco, selector de banco, billetera con animación/resumen/cashflow/tendencia/metas, Historial y Estadísticas desde billetera, Escape y modal normal; consola solo con 404 preexistente de `favicon.ico`; `localStorage` limpiado y pestañas cerradas.
- 2026-12-19: extracción de Estadísticas y Resumen mensual (`estadisticas-vista.js`, 780 líneas; `app.js` a 5033 líneas); `node --check` OK; `npm run preparar-web` OK; pruebas locales de tarjeta de banco, Resumen mensual completo, gráficos, controles y regreso desde billetera; consola solo con 404 preexistente de `favicon.ico`; `localStorage` limpiado y pestañas cerradas.
- 2026-12-19: extracción de Historial y filtros (`historial-vista.js`, 876 líneas; `app.js` a 5755 líneas); `node --check` OK; `npm run preparar-web` OK; pruebas locales de búsqueda/filtros combinados, chips, contador, resumen, errores, Escape, volver desde tarjeta/billetera y `popstate`; consola solo con 404 preexistente de `favicon.ico`; `localStorage` limpiado y pestañas cerradas.
- 2026-12-19: extracción de Plantillas (`plantillas-vista.js`, 244 líneas) y Recurrentes (`recurrentes-vista.js`, 346 líneas); `app.js` a 6528 líneas; `node --check` OK; `npm run preparar-web` OK; pruebas locales de CRUD, chips, ejecución automática con frecuencias y pendientes; consola solo con 404 preexistente de `favicon.ico`; `localStorage` limpiado y pestañas cerradas.
- 2026-12-19: extracción de Presupuestos mensuales (`presupuestos-vista.js`, 391 líneas; `app.js` a 6992 líneas); pruebas locales de editor, alertas en Inicio, Estadísticas, estado vacío y migración/eliminación por categoría; consola solo con 404 preexistente de `favicon.ico`.
- 2026-12-19: extracción de Metas de ahorro (`metas-vista.js`, 1176 líneas; `app.js` a 7317 líneas); pruebas locales de crear/apartar/devolver/detalle/editar/eliminar, validaciones de saldo, migración de metas; consola solo con 404 preexistente de `favicon.ico`.
- 2026-12-19: extracción de Recordatorio diario (`recordatorio-vista.js`) y Face ID (`faceid-vista.js`); pruebas con mocks de ambos plugins y smoke test de Perfil, modal de movimiento y Ajustes sin plugin; consola solo con 404 preexistente de `favicon.ico`.
- 2026-12-19: extracción piloto de Perfil (`perfil-vista.js`); pruebas completas de Perfil y regresiones de navegación/modal/Ajustes; consola solo con 404 preexistente de `favicon.ico`.
- 2026-12-18: documentación creada; `IPA 1.0.3 build 10` verificado (`CFBundleShortVersionString=1.0.3`, `CFBundleVersion=10`, `CFBundleIdentifier=com.juan.gastos`, `CFBundleDisplayName=Zent`).

## Cómo continuar

1. Leer `AGENTS.md`, `docs/ESTADO.md` y `docs/MAPA.md`.
2. Cargar la habilidad `documentacion-zent` al iniciar y al terminar cada tarea para seguir el mapa y actualizar la documentación/estado.
3. Probar siempre en `http://127.0.0.1:8000` con `localStorage` limpio y limpiarlo/cerrar pestañas al final.
4. Refactorizar de a una pantalla/área por vez, con prueba local y actualización de docs antes de continuar.
5. No hacer commit/push ni IPA sin autorización. Al pedir IPA, subir versión a la siguiente (`1.0.5`) y actualizar este archivo al publicar.

# Estado actual de Zent

> Actualizado: 2026-12-19

## Versión y publicación

- **Versión actual**: `1.0.4`
- **Build**: pendiente (lo asigna GitHub Actions en este push)
- **Último commit en `main`**: pendiente de este push (incluye la refactorización completa y el aumento a 1.0.4)
- **Estado**: en publicación (workflow disparado por push a `main`)
- **Bundle ID**: `com.juan.gastos`
- **Próxima versión al pedir un IPA nuevo**: `1.0.5`
- El build lo asigna el run de GitHub Actions. Cada push a `main` dispara el workflow y publica un IPA nuevo.

## Estado del árbol de trabajo

- Base remota anterior: `main` en `f91310d` (IPA 1.0.3 build 10). Ahora se publica la versión 1.0.4.
- **Cambios incluidos en el commit de publicación 1.0.4**:
  - `?? AGENTS.md` (instrucciones del proyecto, con reglas de organización/refactorización)
  - `?? docs/` (`MAPA.md`, `DATOS_Y_RESPALDO.md`, `UI_Y_FLUJOS.md`, `PRUEBAS.md`, `ESTADO.md`)
  - `?? perfil-vista.js` (280 líneas)
  - `?? recordatorio-vista.js` (330 líneas)
  - `?? faceid-vista.js` (275 líneas)
  - `?? metas-vista.js` (1176 líneas)
  - `?? presupuestos-vista.js` (391 líneas)
  - `?? plantillas-vista.js` (244 líneas)
  - `?? recurrentes-vista.js` (346 líneas)
  - `?? historial-vista.js` (876 líneas)
  - `?? estadisticas-vista.js` (780 líneas)
  - `?? bancos-ui.js` (244 líneas)
  - `?? bancos-vista.js` (771 líneas)
  - `?? billetera-vista.js` (1069 líneas)
  - `?? selector-banco-vista.js` (225 líneas)
  - `?? selector-categoria-vista.js` (761 líneas)
  - `?? movimiento-vista.js` (664 líneas)
  - `?? ajustes-vista.js` (542 líneas)
  - `?? respaldo-ajustes.js` (449 líneas)
  - `?? formato.js` (167 líneas)
  - `?? dialogos-ui.js` (58 líneas)
  - `?? inicio-vista.js` (100 líneas)
  - `?? navegacion-vista.js` (100 líneas)
  - `?? detalle-movimiento-vista.js` (184 líneas)
  - `?? iconos-ui.js` (18 líneas)
  - `M app.js` (orquestador mínimo; **281 líneas**)
  - `M scripts/preparar-web.mjs` (59 líneas; incluye todos los módulos nuevos)
  - Habilidad global `documentacion-zent` actualizada en `C:\Users\Juan\.config\opencode\skill\documentacion-zent\SKILL.md` (fuera del repositorio).
- `www/` es generado y está en `.gitignore`; se ejecutó `npm run preparar-web` y los módulos nuevos, incluidos `formato.js`, `dialogos-ui.js`, `inicio-vista.js`, `navegacion-vista.js`, `detalle-movimiento-vista.js`, `selector-banco-vista.js`, `selector-categoria-vista.js`, `movimiento-vista.js`, `ajustes-vista.js` y `respaldo-ajustes.js`, se copiaron correctamente.

## Última tarea realizada

**Extracción de Inicio y piezas repetidas (2026-12-19, continuación de la refactorización)**

- Se crearon cinco módulos:
  - **`formato.js`** (167 líneas): `formatoNumero`, `formatearMonto`, `formatearFechaDetalle`, `fechaLocalDesdeInput`, `fechaComoInput`, `hoyComoInput`, `normalizarTexto`, `nombreMovimiento`, `inicialesMovimiento`, `colorAvatar`, `formatearMontoEditable`, `formatearEntradaMontoInput` y `formatearEntradaMontoEditable`.
  - **`dialogos-ui.js`** (58 líneas): `CIERRE_ANIMADO_MS` y `cerrarDialogoAnimado`.
  - **`inicio-vista.js`** (100 líneas): saludo (`saludoBaseSegunHora`, `saludoSegunHora`, `saludoConNombre`, `actualizarSaludo`, `programarActualizacionSaludo`) y `renderizarInicio()` (saldo total, totales del mes, historial reciente, presupuestos y metas de Inicio).
  - **`navegacion-vista.js`** (100 líneas): `actualizarNavegacion`, `guardarScrollVistaPrincipalVisible`, `mostrarVista`, `inicializarVistaNavegacion()` (listeners de la barra inferior) y `scrollPorVista` interno.
  - **`detalle-movimiento-vista.js`** (184 líneas): diálogo `#dialogo-eliminar`, `manejarClickMovimiento` e `inicializarDetalleMovimientoVista({ cerrarDialogoAnimado, renderizar, renderizarBancos, abrirEdicionMovimiento })`.
- **`app.js`** bajó de 810 a **281 líneas**: conserva `VERSION_APLICACION_AJUSTES = '1.0.3'`, imports, bloqueo de gestos (`gesturestart/change/end`), inicialización de todos los módulos (incluidos navegación y detalle), `visibilitychange` (saludo/recurrentes), arranque, `renderizar()` delegado a `inicio-vista.js`, y Perfil/Face ID; ya no contiene helpers ni listeners de Inicio, navegación ni detalle.
- **`scripts/preparar-web.mjs`**: agregados `formato.js`, `dialogos-ui.js`, `inicio-vista.js`, `navegacion-vista.js` y `detalle-movimiento-vista.js`; `npm run preparar-web` copió los módulos a `www/`.
- **Pruebas**:
  - `node --check` OK en `app.js`, los cinco módulos nuevos y `scripts/preparar-web.mjs`; HTTP 200 en `http://127.0.0.1:8000`; UTF-8 sin caracteres de reemplazo.
  - Navegador local (`http://127.0.0.1:8000`, `localStorage` limpio, limpiado y pestañas cerradas; `browser.tabs.list` vacío): Inicio mostró saludo «¡Buenas noches!», saldo total `$1.250.000,00`, gastos `$50.000,00`, 1 movimiento reciente, nav activa `inicio`, barra visible y «Versión 1.0.3»; Bancos listó 13 tarjetas con saldo Bancolombia `$950.000,00`; Estadísticas mostró banco Bancolombia y resumen `Diciembre 2026`; regreso a Inicio. Modal de nuevo gasto: Frecuencia y plantillas ocultas (`hidden=true`, `display:none`) y 4x1000 visible (`display:flex`). Detalle de «Mercado semanal» con monto `-$50.000,00`; Editar abrió «Editar gasto» con monto `50.000,00`, descripción precargada y Frecuencia/4x1000 ocultos. Ajustes abrió con animación `dialogo-ajustes-entrar`, versión «Versión 1.0.3» y cerró; Perfil abrió con barra oculta y cerró; Billetera Bancolombia abrió con nombre/saldo `$950.000,00`/clase `billetera-abierta` y cerró.
  - Prueba adicional con 12 movimientos: bajar Inicio a 200 px, cambiar a Bancos y Estadísticas y volver a Inicio restauró `window.scrollY = 200`; Eliminar desde detalle cerró el diálogo y dejó 11 movimientos (5 recientes). Sin desbordes horizontales (`scrollWidth === clientWidth`).
  - Consola: solo 404 preexistente de `favicon.ico`; sin errores de la app.
- Documentos actualizados: `docs/MAPA.md`, `docs/UI_Y_FLUJOS.md`, `docs/PRUEBAS.md` y `docs/ESTADO.md`. `docs/DATOS_Y_RESPALDO.md` no cambió (mismo formato de datos).
- **Se publica en IPA 1.0.4**: cambios incluidos en el commit/push que dispara el workflow.

## Estado de refactorización

- **Fase 1 completada** (reglas en `AGENTS.md` y habilidad `documentacion-zent`).
- **Extraídos y probados**: Perfil (`perfil-vista.js`), Recordatorio diario (`recordatorio-vista.js`), Face ID (`faceid-vista.js`), Metas (`metas-vista.js`), Presupuestos (`presupuestos-vista.js`), Plantillas (`plantillas-vista.js`), Recurrentes (`recurrentes-vista.js`), Historial (`historial-vista.js`), Estadísticas (`estadisticas-vista.js`), Bancos (`bancos-ui.js`, `bancos-vista.js`), Billetera (`billetera-vista.js`), modal de movimiento y selectores (`selector-banco-vista.js`, `selector-categoria-vista.js`, `movimiento-vista.js`), Ajustes y respaldo (`ajustes-vista.js`, `respaldo-ajustes.js`), Inicio y piezas repetidas (`formato.js`, `dialogos-ui.js`, `inicio-vista.js`, `navegacion-vista.js`, `detalle-movimiento-vista.js`), más SVG compartidos en `iconos-ui.js`. `app.js` quedó en **281 líneas**.
- **Aviso de tamaño**: superan 400 líneas `metas-vista.js` (1176), `historial-vista.js` (876), `estadisticas-vista.js` (780), `bancos-vista.js` (771), `billetera-vista.js` (1069), `selector-categoria-vista.js` (761), `movimiento-vista.js` (664), `ajustes-vista.js` (542) y `respaldo-ajustes.js` (449); se pueden dividir por subpiezas más adelante si el usuario lo pide, sin cambiar comportamiento.
- **Próximos pasos sugeridos** (una pantalla/área por vez, con prueba local y actualización de docs): no quedan pantallas principales en `app.js`; siguen pendientes `styles.css` e `index.html` (sin dividir) y, si el usuario lo pide, dividir módulos de vista que superan 400 líneas. El `app.js` restante es un orquestador mínimo.
- No se ha hecho commit de checkpoint ni push; requiere autorización explícita del usuario.

## Funciones completas incluidas en 1.0.4

Todas las siguientes están implementadas y probadas localmente en `http://127.0.0.1:8000`; se publican en el IPA 1.0.4:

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

## Pendientes conocidos

- No hay bugs pendientes reportados.
- Refactorización incremental pendiente (ver sección 'Estado de refactorización'); no cambia comportamiento de la app.
- Recomendaciones originales implementadas: 1) presupuestos, 2) metas, 3) plantillas/recurrentes, 4) filtros de historial, 5) resumen mensual, 6) exportación a Excel, 7) bloqueo con Face ID (opcional). No queda pendiente ninguna de la lista original.

## Últimas verificaciones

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

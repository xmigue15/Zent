# UI y flujos de Zent

> Actualizado: 2026-12-28 · App 1.0.9.
>
> **Estructura actual:** el marcado de vistas y diálogos vive en `estructura-html/*.js` (7 módulos) y lo inyecta `estructura.js` antes de `app.js`; los estilos están divididos en 20 archivos `estilos/01-...css` (incluido `20-modo-oscuro.css`) cargados en orden desde `index.html`. El comportamiento visible no cambió.

## 1. Navegación y vistas

- La app es móvil primero, ancho máximo 480 px (`max-width: 480px`), con barra inferior fija.
- **Presentación global**: los modales centrados (`.dialogo`) se reservan para decisiones importantes, confirmaciones y formularios con validación (Ajustes, eliminar/editar movimiento, bancos, transferir, metas y detalle); las opciones rápidas usan hojas inferiores `dialog.hoja-inferior` con cabecera, cierre ×, backdrop y Escape (`#dialogo-movimiento`, `#meta-iconos-panel`, `#historial-filtros-panel` y `#dialogo-mas-inicio`). `#dialogo-bloqueo` sigue a pantalla completa. Los selectores internos de categoría y banco dentro de movimiento siguen siendo subhojas del sheet.
- **Apariencia y modo oscuro**: Ajustes → Apariencia ofrece Automático (por defecto; sigue `prefers-color-scheme` del iPhone), Claro y Oscuro. La preferencia se guarda en `tema.v1` y se aplica en `html[data-tema="claro|oscuro"]`, `data-tema-preferido`, `color-scheme` y `meta theme-color`; `index.html` la aplica antes del primer pintado y `tema.js` escucha cambios del sistema. En oscuro se adaptan fondos, tarjetas, modales, hojas, inputs, textos, barra inferior, Estadísticas/Resumen, Billetera, Perfil, Ajustes y bloqueo Face ID; los colores de tarjetas de banco y gráficos mantienen contraste.
- La barra inferior tiene tres pestañas: **Inicio** (`inicio`), **Bancos** (`cards`) y **Estadísticas** (`stats`).
- **Estilo de la barra**: glassmorphism con fondo blanco translúcido en degradado, `backdrop-filter: blur(22px) saturate(180%)` (con `-webkit-backdrop-filter`), borde fino claro, sombra suave y brillos internos; si el navegador no soporta el desenfoque se usa un fondo blanco opaco de respaldo. El indicador activo es la burbuja oscura original (`linear-gradient(180deg, rgba(39,39,41,0.88) 0%, rgba(24,24,26,0.78) 100%)`, borde `rgba(255,255,255,0.14)`, sombra exterior y brillo interior) con la pestaña activa en blanco y las inactivas en gris `#5f5f66`; no tiene el efecto Liquid Glass. Se mantienen la navegación, la ocultación de la barra en billetera/bloqueo, el desplazamiento por `data-vista-activa` y `prefers-reduced-motion`.
- **Código**: `mostrarVista`, `actualizarNavegacion`, `guardarScrollVistaPrincipalVisible` y los listeners de la barra inferior viven en `navegacion-vista.js`; el saludo y `renderizarInicio()` (saldo total, totales, historial reciente/presupuestos/metas de Inicio) viven en `inicio-vista.js`; el detalle/eliminación de movimientos vive en `detalle-movimiento-vista.js`; los helpers de formato/fechas en `formato.js` y `cerrarDialogoAnimado` en `dialogos-ui.js`. El estilo glassmorphism de la barra está al final de `estilos/02-inicio-y-navegacion.css`. La hoja «Más» de Inicio y sus 6 atajos viven en `mas-inicio-vista.js`. El comportamiento visible no cambió tras la extracción.
- **Scroll por pestaña**: `scrollPorVista = { inicio: 0, cards: 0, stats: 0 }`. Al cambiar de pestaña se guarda el `window.scrollY` de la visible y se restaura el de la destino. La primera visita queda en 0. Al volver de Historial, Perfil, billetera o Estadísticas también se conserva la posición de la pestaña origen.
- Las vistas de detalle (`#vista-historial`, `#vista-perfil`, `#vista-billetera`) ocultan la barra inferior; al cerrarlas se restaura.
- Botones de Inicio: `#abrir-perfil` (avatar + saludo), `#boton-ajustes` (tuerca), `#abrir-formulario` (botón «Agregar») y `#abrir-mas-inicio` (botón «Más» de tres puntos; abre la hoja `#dialogo-mas-inicio`).

## 2. Vistas y secciones

### Inicio (`#vista-inicio`)

- **Código**: el saludo y `renderizarInicio()` viven en `inicio-vista.js`; `app.js` define `renderizar()` delegando en `renderizarInicio()`. Los módulos de Historial, Presupuestos y Metas se renderizan desde `renderizarInicio()`. La hoja «Más acciones» (`#dialogo-mas-inicio`) y sus 6 atajos viven en `mas-inicio-vista.js`.
- **Aviso de datos dañados**: si una clave de datos no se pudo leer completa, Inicio muestra `#datos-danados-aviso` encima del panel con los nombres de los datos afectados («No se pudieron leer completos: …») y el botón «Entendido», que lo oculta hasta que aparezca otra clave dañada. Código en `datos-danados-vista.js`; estilos en `estilos/02-inicio-y-navegacion.css` y `estilos/20-modo-oscuro.css`.
- **Botón «Más» (`#abrir-mas-inicio`)**: abre la hoja inferior `#dialogo-mas-inicio` («Más acciones», subtítulo «Atajos rápidos de Zent») con seis opciones: Transferir entre bancos, Registrar ingreso, Nuevo presupuesto, Nueva plantilla, Nuevo recurrente y Exportar respaldo. Al pulsar una opción se cierra la hoja y ejecuta el flujo correspondiente: `#dialogo-transferir-banco`, modal de movimiento en modo ingreso («Nuevo ingreso»), `#dialogo-ajustes` abierto directamente en el editor de presupuestos, modal en modo plantilla («Nueva plantilla») o recurrente («Nuevo recurrente»), o la exportación del respaldo. Cierra con ×, clic fuera, `cancel` o Escape con animación y devuelve el foco a `#abrir-mas-inicio`.

Orden vertical:
1. Panel principal (`.panel-principal`, tarjeta oscura): cabecera con perfil/saludo (`#abrir-perfil`) y botón Ajustes (`#boton-ajustes`), saldo total (`#total`), acciones «Agregar» (`#abrir-formulario`) y «Más» (`#abrir-mas-inicio`, tres puntos), y tarjetas de Ingresos/Gastos del mes (`.dinero-cards`).
2. `#presupuestos-inicio`: solo visible si hay presupuestos configurados. Muestra solo categorías en riesgo (≥80 %) o excedidas; si ninguna está en riesgo, mensaje positivo. `data-estado="alerta"` cambia el pill a ámbar.
3. `#metas-inicio`: **siempre visible** con botón «Nueva meta». Si no hay metas muestra estado vacío; si hay, tarjetas con progreso, desglose de aportes por banco y acciones Apartar / Devolver / Detalle.
4. Historial reciente (`#historial-reciente`) y enlace «Ver todo».

### Perfil (`#vista-perfil`)

- Se abre desde `#abrir-perfil`. Hero oscuro con avatar grande, saludo de vista previa, botones Cambiar/Elegir foto y Quitar foto, campo Nombre (máx. 30), Guardar cambios y Restablecer perfil.
- La pantalla y sus listeners viven en `perfil-vista.js` (se inicializa con callbacks de navegación, saludo y confirmación); los datos siguen en `perfil.js` (`perfil.v1`).
- Restablecer pide confirmación con `abrirConfirmacionAjustes`; si el borrado falla (p. ej. `localStorage` bloqueado) se muestra «No se pudo restablecer el perfil en este dispositivo. Inténtalo de nuevo.» y el perfil no cambia. Escape con la confirmación abierta no cierra el perfil y Escape sin diálogos vuelve a Inicio con foco en `#abrir-perfil`.
- Al guardar se actualizan el saludo y el avatar de Inicio (`actualizarPerfilInicio`); al volver se restaura el scroll de Inicio. Los cambios sin guardar se descartan al salir.

### Bancos (`#vista-cards`)

- Lista `#lista-bancos-vista` con tarjetas `.banco-card[data-banco]`, ordenadas por saldo descendente.
- Cada tarjeta muestra logo/nombre, número, saldo, badge `.banco-apartado-tarjeta` si tiene dinero apartado en metas, y tres botones circulares con acabado glassmorphism (fondo translúcido en degradado, `backdrop-filter: blur(18px) saturate(180%)` con prefijo `-webkit-`, borde claro, sombras y brillos interiores, iconos blancos con sombra sutil): editar saldo/banco, ver movimientos, eliminar banco.
- **Efectivo** es un banco canónico más; su tarjeta se dibuja como billete dólar verde con medallón `$` (CSS `[data-banco="Efectivo"]`), sin número ni logo salvo personalización. En los avatares circulares de bancos (selector «Elegir banco», campo de banco del modal y diálogos que usan `pintarAvatarBanco`), Efectivo muestra el ícono de billete `banknote` en el círculo azul claro en lugar de las iniciales «EF»; si tiene un logo personalizado, prevalece ese logo.
- Eliminar banco avisa si hay apartados, conserva las metas y libera solo los aportes de ese banco (`eliminarAportesBanco`).
- **Transferir**: abre `#dialogo-transferir-banco` con selects de banco de origen y destino (bancos activos; mínimo 2), monto formateado, línea `#transferir-banco-disponible` con el disponible del origen (saldo total − aportes de metas), casilla opcional de **4x1000** (`#transferir-banco-cuatro-por-mil-campo`, texto «4x1000», detalle «0,4% de la transferencia» y vista previa `#transferir-banco-cuatro-por-mil-valor`), error `#error-transferir-banco`, botones Cancelar/Transferir y animación de entrada/salida (`dialogo-subir`/`dialogo-bajar`). Valida bancos activos distintos, monto mayor que cero y que el monto base no supere el disponible; si 4x1000 está marcado, el origen paga `monto + 0,4 %` (redondeado a centavos), el destino recibe solo el monto y el total de bancos disminuye por el impuesto, validando también que `monto + 4x1000` no supere el disponible del origen. Al confirmar usa `transferirSaldoBancos(origen, destino, monto, { cuatroPorMil })`, sin crear movimiento; cierra animado y devuelve el foco a `#boton-transferir-banco`. Cancelar, Escape y `close` cierran; al reabrir la casilla queda desmarcada y la vista previa en `+$0,00`. Un banco personalizado también sirve como origen o destino. El campo de monto (`.transferir-banco-monto-campo input`) reserva 28 px a la izquierda mediante `#dialogo-transferir-banco .transferir-banco-monto-campo input` para que el texto formateado (`1,55`) no se solape con el signo `$`; esa especificidad es necesaria porque `#dialogo-transferir-banco input` fija `padding: 11px 12px`.
- **Código**: la pantalla de Mis Bancos se divide en seis módulos: `bancos-vista.js` (133 líneas; coordinador, eventos delegados de la lista e `inicializarVistaBancos`, reexporta `renderizarBancos`), `bancos-tarjetas-vista.js` (159; tarjetas y orden por saldo), `bancos-eliminar-vista.js` (161; confirmación/eliminación), `bancos-edicion-vista.js` (284; editar saldo/nombre/logo con vista previa y validaciones), `bancos-agregar-vista.js` (283; banco personalizado) y `bancos-transferir-vista.js` (306; modal de transferencia con 4x1000 y validaciones). La lógica de saldos y `transferirSaldoBancos` vive en `bancos-saldos.js`, con `bancos.js` como fachada que reexporta `bancos-base.js` (catálogo/helpers), `bancos-registro.js` (personalizados/eliminados/activos), `bancos-personalizados.js` (getters/validaciones) y `bancos-saldos.js` (saldos/transferencias); los helpers visuales en `bancos-ui.js` (los avatares de Efectivo sin logo muestran el SVG `banknote` en el círculo azul claro; `selector-banco-vista.js` lo replica en el campo elegido); el marcado de los diálogos en `estructura-html/bancos.js`; los estilos del modal de transferencia en `estilos/04-bancos-y-selector.css` y los de la cabecera en `estilos/07-tarjetas-bancos.css`. El comportamiento visible no cambió tras las extracciones.

### Estadísticas (`#vista-stats`)

- **Código**: Estadísticas se divide en cinco módulos: `estadisticas-vista.js` (225 líneas; coordinador con `renderizarBancoStats`, `actualizarControlesStats`, `renderizarEstadisticas`, `registrarEventosEstadisticas` e `inicializarVistaEstadisticas`), `estadisticas-comun-vista.js` (48; constantes, helpers y `estadoEstadisticas`), `estadisticas-graficos-vista.js` (323; dona y pastel), `estadisticas-linea-vista.js` (207; serie mensual y línea) y `estadisticas-resumen-vista.js` (268; Resumen mensual). `billetera-vista.js` mantiene la navegación con billetera (`origenEstadisticas`, `scrollInternoBilleteraEstadisticas`, `volverAEstadisticasBilletera`, `volverDeEstadisticas`) y `navegacion-vista.js` la visibilidad de la vista; `app.js` inicializa `inicializarVistaEstadisticas` y pasa `renderizarEstadisticas`/`volverDeEstadisticas`. El comportamiento visible no cambió.
- Cabecera con botón volver `#stats-volver`.
- Tarjeta del banco con mayor saldo, **Resumen mensual** (`#resumen-mensual`), filtros de tipo/periodo, gráficos (dona/pastel), tarjeta de línea y `#presupuestos-stats`.
- Si Estadísticas se abrió desde la billetera con `#billetera-ver-estadisticas`, `#stats-volver` regresa a la misma billetera (`volverAEstadisticasBilletera`). Si se abrió desde la barra inferior, vuelve a Inicio.

### Historial (`#vista-historial`)

- **Código**: la pantalla de Historial se divide en cuatro módulos: `historial-vista.js` (304 líneas; coordinador, vistas y volver, `renderizarListaCompleta`, `mostrarHistorial`, `renderizarHistorial`, `restablecerEstadoHistorial`, `historialAbiertoDesdeBilletera`, `cerrarPanelFiltrosHistorialSiAbierto`, listeners e `inicializarVistaHistorial`), `historial-render-vista.js` (187; `textoBusqueda`, `crearFilaHistorial`, `renderizarHistorialReciente`), `historial-filtros-vista.js` (369; hoja inferior `#historial-filtros-panel` con `showModal()`/cierre animado, eventos de `cancel`/Escape, × y backdrop; sincronización, validación/rango, restablecer, quitar/limpiar y `filtrarMovimientosHistorial`) e `historial-controles-vista.js` (298; opciones de categoría/banco y chips con contador/resumen). `app.js` conserva el callback `manejarClickMovimiento` para abrir el detalle; el clic `.banco-movimientos` vive en `bancos-vista.js`, y `abrirHistorialDesdeBilletera` con los hooks de `popstate`/Escape vive en `billetera-vista.js`. El comportamiento visible no cambió tras la extracción.
- Cabecera con volver `#volver-inicio`, buscador `#busqueda`, botón de filtros `#historial-filtros-toggle` con contador `#historial-filtros-contador`.
- `#historial-filtros-panel` es una hoja inferior (`<dialog class="dialogo hoja-inferior historial-filtros-panel">`) fuera de `#vista-historial`: cabecera con título «Filtrar movimientos», subtítulo, «Limpiar filtros» y cierre ×; tipo (Todos/Gastos/Ingresos), categoría, banco, fecha desde/hasta, monto mínimo/máximo y error de validación. Abre con `showModal()` y foco en el tipo activo; cierra con ×, clic en backdrop, Escape o `cancel` con animación (solo la hoja) y devuelve foco a `#historial-filtros-toggle`.
- Debajo: chips de filtros activos `#historial-filtros-activos` (cada uno se puede quitar con ×), resumen `#historial-resumen` (`X de Y movimientos` o error) y lista `#lista`.
- Se abre desde «Ver todo» (origen Inicio), desde `.banco-movimientos` de una tarjeta (origen Bancos, con filtro de banco inicial) o desde `#billetera-ver-movimientos` (origen billetera, con filtro de banco inicial).
- Al volver se restaura la vista de origen (Inicio, Bancos o billetera) y su scroll.

### Billetera (`#vista-billetera`)

- Overlay a pantalla completa con animación de entrada/salida desde la tarjeta.
- Cabecera con botón cerrar `#cerrar-vista-billetera`, nombre del banco y tarjeta visual.
- Balance (`#billetera-monto-entero`/`-decimal`), tendencia, luego `.billetera-resumen-metas` con `#billetera-apartado` y `#billetera-disponible`.
- Ilustración de cartera, categorías (Ingresos/Gastos/Movimientos), sección `#billetera-metas` con metas que tienen aporte desde ese banco, y cashflow con botón `#billetera-ver-estadisticas`.
- Al cerrar con flecha/atrás o Escape se restaura Bancos y su scroll.
- El botón de atrás del navegador usa `history.state.billetera` para cerrar la billetera en lugar de salir.
- **Código**: la billetera se divide en cuatro módulos: `billetera-vista.js` (396 líneas; coordinador de apertura/cierre, Historial/Estadísticas, regreso, `popstate`/Escape, eventos e `inicializarVistaBilletera`), `billetera-contenido-vista.js` (275; resumen, cashflow y tendencia), `billetera-animacion-entrada-vista.js` (311; vuelo y entrada de la tarjeta) y `billetera-animacion-salida-vista.js` (255; salida y regreso de la tarjeta). `app.js` sigue llamando `limpiarBilleteraSuspendida()` al inicio de `mostrarVista`; las APIs públicas y el comportamiento visible no cambian.

## 3. Modal de movimiento (`#dialogo-movimiento`)

- Es un bottom sheet (`dialog class="dialogo hoja-inferior"`) con animación de subida/bajada (`dialogo-subir`/`dialogo-bajar`). Respeta safe areas del iPhone: `max-height: calc(100dvh - 32px - safe-top - safe-bottom)` y `bottom: calc(16px + safe-bottom)`.
- **Altura compacta y acciones siempre visibles**: `#dialogo-movimiento` usa padding `18px 18px 14px` y `scroll-padding-bottom: 130px`; `#form-movimiento` reduce el `gap` a 10 px; `.monto-campo` mide 50 px; `.detalles-movimiento` usa `gap: 6px`, `padding: 12px`, radio 18 px e inputs con padding `9px 11px`. `.dialogo-acciones` queda `position: sticky; bottom: -14px; z-index: 4; margin: 0 -18px -14px; padding: 10px 18px 8px` con fondo `linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.97) 16%, #ffffff 24%)`, de modo que «Cancelar» y el botón de guardado («Guardar gasto»/«Guardar ingreso» en nuevo; «Guardar cambios» en edición/plantilla/recurrente) siempre quedan completos y legibles aunque el contenido requiera scroll en pantallas bajas o con el teclado abierto; los selectores absolutos y las animaciones se conservan.
- Modos (`modoFormulario`): `movimiento` (normal), `plantilla`, `recurrente`.
- **Código**: el modal se reparte en cinco módulos: `movimiento-vista.js` (155 líneas; coordinador, inicializador, listeners de cancelación/apertura/monto/submit y reexportaciones), `movimiento-base-vista.js` (25; estado y dependencias compartidas), `movimiento-monto-vista.js` (112; formato del monto y 4x1000), `movimiento-formulario-vista.js` (314; modos, textos/botones, reset, cierre animado, edición y editores de plantilla/recurrente) y `movimiento-envio-vista.js` (152; submit de movimientos, plantillas y recurrentes). El selector de banco vive en `selector-banco-vista.js` y el selector de categoría/íconos, creación/eliminación de categorías propias y precarga de categoría se reparten en `selector-categoria-vista.js` (coordinador e inicializador), `selector-categoria-base-vista.js` (estado y callbacks), `selector-categoria-iconos-vista.js` (selección/render de íconos y panel de nueva categoría) y `selector-categoria-propias-vista.js` (categorías propias, eliminar, aplicar y precargar). La lógica de chips/aplicación de plantillas y la lista/acciones de Ajustes siguen en `plantillas-vista.js`; la lista/acciones de recurrentes y `procesarRecurrentesPendientes()` en `recurrentes-vista.js`; los SVG compartidos de interfaz en `iconos-ui.js`. El comportamiento visible no cambió tras la extracción.
- **Normal (nuevo)**: título «Nuevo gasto/ingreso», botón «Guardar gasto» / «Guardar ingreso» según el tipo (ya no dice «Siguiente»). Muestra chips de plantillas si existen (`#plantillas-movimiento`), selector de tipo, monto, categoría, banco, casilla 4x1000 solo en gasto nuevo, fecha y descripción. **No** muestra frecuencia.
- **Edición**: título «Editar gasto/ingreso», botón «Guardar cambios», oculta 4x1000, plantillas y frecuencia.
- **Plantilla** (desde Ajustes): título «Nueva/Editar plantilla», botón «Crear plantilla/Guardar cambios», oculta fecha, frecuencia, 4x1000 y chips; el campo descripción pasa a «Nombre de la plantilla».
- **Recurrente** (desde Ajustes): título «Nuevo/Editar recurrente», botón «Crear recurrente/Guardar cambios», muestra `#recurrente-frecuencia-campo` (Mensual / Cada 15 días / Semanal), etiqueta de fecha «Próximo movimiento», oculta 4x1000 y chips.
- Los diálogos de Ajustes se abren apilados: `#dialogo-ajustes` queda detrás y `#dialogo-movimiento` encima; al cerrar el editor, Ajustes sigue abierto.
- Regla CSS importante: `#dialogo-movimiento .recurrente-frecuencia-campo[hidden] { display: none; }` debe tener suficiente especificidad para ganar a `#dialogo-movimiento .recurrente-frecuencia-campo { display: grid; }`.

## 4. Ajustes (`#dialogo-ajustes`)

- Modal blanco `width: min(calc(100% - 28px), 390px)` con animación `dialogo-ajustes-entrar` / `dialogo-ajustes-salir`. Respeta safe areas: `max-height: calc(100dvh - 32px - safe-top - safe-bottom)` y márgenes con safe area.
- **X fija al hacer scroll**: `#cerrar-ajustes` va antes de `.ajustes-cabecera` en el marcado y queda sticky arriba a la derecha del área visible del modal (`position: sticky; top: 0; float: right; z-index: 6`), por lo que sigue visible y clicable mientras se baja por las opciones. Solo la X queda fija; el título, las secciones y los editores se desplazan normalmente. Conserva tamaño 36×36, fondo circular, cierre animado y el mismo flujo de Escape.
- **Código**: el modal, confirmación reutilizable y hooks de apertura/cierre viven en `ajustes-vista.js` (158 líneas; `inicializarVistaAjustes({ versionAplicacion, cerrarDialogoAnimado })`, exporta `abrirConfirmacionAjustes`); el editor de categorías vive en `ajustes-categorias-vista.js` (321 líneas; `inicializarCategoriasAjustes`, `prepararCategoriasAjustes`, `limpiarCategoriasAjustes`) y su selector de 200 íconos en `ajustes-categorias-iconos-vista.js` (135; búsqueda, filtros y `inicializarIconosAjustes`); la lógica y validación de datos del respaldo viven en `respaldo-datos.js`, y su interfaz de exportación/importación/Excel en `respaldo-ajustes.js` (`inicializarRespaldoAjustes`, `limpiarRespaldoAjustes`); alertas en `alertas-vista.js` (`inicializarVistaAlertas`, `inicializarAlertasAjustes`, `limpiarAlertasAjustes`). `app.js` conserva `VERSION_APLICACION_AJUSTES`, inicializa Ajustes y mantiene Perfil/Face ID. La sección Apariencia se inicializa con `apariencia-ajustes-vista.js` (60 líneas) y `tema.js` (115 líneas). El comportamiento visible no cambió tras las extracciones.
- Subvistas: `#ajustes-vista-principal`, `#ajustes-editor-categoria` y `#ajustes-editor-presupuestos` (clase `.ajustes-vista`, se ocultan con `[hidden]`).
- Secciones: Apariencia (Automático / Claro / Oscuro + resumen del tema activo); Categorías e iconos; Presupuestos mensuales (resumen + botón Configurar); Plantillas de movimientos (lista + Nueva plantilla); Movimientos recurrentes (lista + Nuevo recurrente, con pausar/reanudar/editar/eliminar); Copia de seguridad; Exportar a Excel; Recordatorio diario; Avisos automáticos; Bloqueo con Face ID; Acerca de (versión).
- Los controles de Apariencia se actualizan al cambiar el tema desde `tema-cambiado` sin reiniciarse al cerrar Ajustes. `abrirDialogoAjustes()` limpia estados, oculta editores, renderiza listas/resúmenes (incluidas `presupuestos-vista.js`, `plantillas-vista.js` y `recurrentes-vista.js`), inicializa Face ID (`faceid-vista.js`), Recordatorio (`recordatorio-vista.js`) y Avisos automáticos (`alertas-vista.js`), muestra el modal y enfoca el título; al cerrar llama a `limpiarFaceIdAjustes()`, `limpiarRecordatorioAjustes()`, `limpiarAlertasAjustes()`, `limpiarPresupuestosAjustes()`, `limpiarRespaldoAjustes()` y limpia los estados de plantillas/recurrentes. El comportamiento visible no cambió tras las extracciones.
- Escape: si hay editor abierto vuelve a la vista principal; si no, cierra Ajustes con animación.
- Confirmaciones reutilizables con `abrirConfirmacionAjustes` y `#dialogo-ajustes-confirmar`.

## 5. Modal de detalle/eliminación de movimiento (`#dialogo-eliminar`)

- **Código**: refs, estado, `abrirDialogoEliminar`, `manejarClickMovimiento` y listeners del diálogo viven en `detalle-movimiento-vista.js` (`inicializarDetalleMovimientoVista({ cerrarDialogoAnimado, renderizar, renderizarBancos, abrirEdicionMovimiento })`). El clic en `#historial-reciente` y `#lista` lo conecta `historial-vista.js` con el callback `manejarClickMovimiento`.
- Muestra monto, datos y botones Eliminar/Editar. El botón Editar no debe mostrar anillo azul de foco en iOS (`outline: none` específico).

## 6. Metas de ahorro

- **Código**: la UI de Metas se divide en cinco módulos: `metas-vista.js` (349 líneas; coordinador del modal crear/editar meta, confirmación de eliminación, listeners propios e `inicializarVistaMetas`; reexporta `renderizarMetasInicio` y `renderizarMetasBilletera`), `metas-tarjetas-vista.js` (320; tarjetas y resumen en Inicio/billetera, `crearItemMeta`, `renderizarMetasInicio`, `renderizarMetasBilletera`, `refrescarInterfazMetas` y `enfocarMetaDespuesDeCambio`), `metas-selector-icono-vista.js` (281; hoja inferior `#meta-iconos-panel` con 200 íconos, búsqueda, selección y cierre por ×/backdrop/Escape), `metas-movimiento-vista.js` (294; modal Apartar/Devolver y máximo por banco) y `metas-detalle-vista.js` (334; detalle, acciones y listeners de tarjetas/detalle). Los datos y reglas se reparten en `metas.js` (370; almacenamiento/CRUD/apartes), `metas-reglas.js` (291; validaciones/sanitización/respaldo) y `metas-fechas.js` (80; fechas límite); `app.js` importa `inicializarVistaMetas` y `renderizarMetasBilletera`, e `inicio-vista.js` importa `renderizarMetasInicio`.
- **Gestión principal en Inicio**: crear/editar meta (nombre, ícono del catálogo de 200, monto objetivo), Apartar, Devolver y Detalle.
- **Fecha límite y aporte sugerido**: el modal de crear/editar meta incluye `#meta-fecha-limite` (`type=date`, opcional). `metas.js` guarda `fechaLimite` (`YYYY-MM-DD` o `''`) y calcula `calcularAporteSugeridoMeta(meta)`: aporte mensual = `ceil(faltante / ceil(díasRestantes / 30))` y semanal = `ceil(faltante / ceil(díasRestantes / 7))`. Las tarjetas muestran `.meta-item-fecha` y el detalle `#meta-detalle-fecha`: meta activa `Fecha límite: DD/MM/AAAA (faltan N días) · Aporte sugerido: $X al mes o $Y por semana.` (en tarjeta: `Fecha límite: DD/MM/AAAA · Aparta $X al mes ($Y por semana)`); completada `Fecha límite: DD/MM/AAAA · Meta completada`; vencida `Fecha límite vencida: DD/MM/AAAA`. Sin fecha no se muestra nada. La fecha no cambia las validaciones de objetivo, saldo ni aportes.
- **Apartar**: pide banco de origen (solo bancos activos con disponible > 0) y monto; valida faltante y saldo disponible del banco. «Usar máximo» usa `min(faltante, disponible del banco)`.
- **Devolver**: pide banco entre aquellos con aporte en la meta y monto; «Usar máximo» usa el aporte de ese banco.
- **Detalle** (`#dialogo-meta-detalle`): progreso, montos, aportes por banco, acciones Apartar/Devolver/Editar/Eliminar/Cerrar. Al eliminar, pide confirmación y muestra el total que volverá a estar disponible; al cancelar reabre el detalle.
- **Billetera**: solo muestra metas con aporte desde ese banco y el resumen Apartado/Disponible.
- Selector de ícono: botón `#meta-icono-boton` + hoja inferior `#meta-iconos-panel` (dialog top-level) con cabecera «Elegir ícono», cierre ×, buscador y grid; Escape, × y clic fuera cierran solo la hoja y devuelven foco al botón, manteniendo el modal de meta abierto.
- El diálogo de meta tiene animación de entrada/salida y `max-height` con scroll interno.

## 6.1 Presupuestos mensuales

- **Código**: la tarjeta de Inicio, la sección de Estadísticas y el editor de Ajustes viven en `presupuestos-vista.js` (`inicializarVistaPresupuestos({ formatearMonto, formatearMontoEditable, formatearEntradaMontoInput })`); los datos y reglas siguen en `presupuestos.js` (`presupuestos.v1`). `app.js` conserva el cálculo del resumen mensual, la migración/eliminación del presupuesto cuando se renombra/elimina una categoría de gasto y la validación del respaldo. El comportamiento visible no cambió tras la extracción.
- **Inicio**: tarjeta `#presupuestos-inicio` visible solo si hay presupuestos; muestra solo categorías en riesgo (≥80 %) o excedidas; si ninguna está en riesgo muestra el mensaje positivo «Todo bajo control…» con estado `data-estado="normal"`; si hay alertas, `data-estado="alerta"` y lista ordenada por porcentaje.
- **Estadísticas**: tarjeta `#presupuestos-stats` con todas las categorías con límite ordenadas por porcentaje descendente; con estado vacío `#presupuestos-stats-vacio` si no hay presupuestos configurados.
- **Ajustes**: botón `#ajustes-presupuestos-configurar` abre `#ajustes-editor-presupuestos` (oculta `#ajustes-vista-principal` y `#ajustes-editor-categoria`). Los inputs aceptan montos formateados; vacío quita el límite; límite ≤0 muestra error (`El límite de «X» debe ser mayor que cero.`). Guardar actualiza resumen, Inicio y Estadísticas, muestra «Presupuestos guardados.» y enfoca el botón configurar; Cancelar/Escape vuelven a la vista principal de Ajustes sin cerrar el modal ni guardar; `prepararPresupuestosAjustes()`/`limpiarPresupuestosAjustes()` se llaman al abrir/cerrar Ajustes.

## 7. Recordatorio diario (notificaciones locales)

- La UI vive en `recordatorio-vista.js` (`inicializarVistaRecordatorio({ dialogoAjustes })`), que registra sus listeners y el refresco de permiso en `visibilitychange`; `app.js` solo lo inicializa y llama `inicializarRecordatorioAjustes()` / `limpiarRecordatorioAjustes()` al abrir/cerrar Ajustes.
- En Ajustes: interruptor `#ajustes-recordatorio-activo`, selector de hora `#ajustes-recordatorio-hora`, botón `#ajustes-recordatorio-probar`, botón `#ajustes-recordatorio-abrir-ajustes` (visible si permiso denegado) y mensaje `#ajustes-recordatorio-mensaje`.
- Sin plugin nativo (`ZentNotificaciones`): controles deshabilitados y resumen «Solo disponible en la app de iPhone».
- Al activar: solicita permiso si está en `prompt`, programa recordatorio diario con hora local y guarda `notificaciones.v1`. Si se deniega, revierte el interruptor y muestra error.
- Al desactivar: cancela la notificación y guarda `{activo: false}`.
- Al cambiar hora con recordatorio activo: reprograma; si falla, revierte la hora y reprograma la anterior.
- «Probar notificación» envía una notificación local a los 5 segundos (id `zent.prueba.notificacion`).
- Al abrir la app o volver a primer plano se resincroniza si hay permiso concedido.
- Plugin nativo: `ZentNotificacionesPlugin.swift` (`jsName = "ZentNotificaciones"`). Recordatorio diario id `zent.recordatorio.diario`, título `Zent`, cuerpo «¿Registraste tus gastos de hoy?», trigger de calendario repetido.

## 7.1 Avisos automáticos (notificaciones locales)

- **Código**: UI en `alertas-vista.js` (`inicializarVistaAlertas({ dialogoAjustes })`, `inicializarAlertasAjustes`, `limpiarAlertasAjustes`); detección, deduplicación y cola en `alertas.js` (`procesarAlertasPresupuestos`, `notificarEventosRecurrentes`, `procesarAlertasMetas`, `limpiarEstadoAlertas`; estado `metas: {completadas, fechas}`); plugin en `notificaciones.js` (`enviarNotificacionAlerta`) y `ZentNotificacionesPlugin.enviarAlerta`.
- **Estado y cola de avisos**: viven en `alertas-estado.js` (`STORAGE_KEY_ALERTAS`, `leerEstadoAlertas`, `guardarEstadoAlertas`, `limpiarEstadoAlertas`, `encolarAlerta`, `claveMes`, `sanitizarIdAlerta`, `permisoConcedidoParaAlertas`); `alertas.js` conserva la lógica de presupuestos, recurrentes y metas y reexporta `STORAGE_KEY_ALERTAS` y `limpiarEstadoAlertas`.
- **Ajustes → Avisos automáticos**: interruptor `#ajustes-alertas-activo`, resumen `#ajustes-alertas-resumen`, mensaje `#ajustes-alertas-mensaje` y botón `#ajustes-alertas-abrir-ajustes` cuando el permiso está denegado.
- Sin plugin o sin método `enviarAlerta`: controles deshabilitados y resumen «Solo disponible en la app de iPhone».
- Activar: si el permiso está en `prompt`, lo solicita; si queda denegado revierte el interruptor y muestra «Activa las notificaciones para Zent en los Ajustes de iOS.» con botón para abrir Ajustes de iOS. Si se concede, guarda `alertasActivas: true` en `notificaciones.v1` preservando el recordatorio diario y ejecuta `procesarAlertasPresupuestos()` y `procesarAlertasMetas()`. Desactivar guarda `alertasActivas: false`.
- **Presupuestos**: al llegar a ≥80 % envía «Presupuesto en riesgo» con monto gastado y límite; al superar el 100 % envía «Presupuesto superado» con el exceso; si el gasto coincide exactamente con el límite envía «Presupuesto alcanzado». Se deduplica por mes y categoría (`presupuestos[AAAA-MM|clave] = 80|100`); los meses anteriores se limpian al procesar el mes nuevo.
- **Recurrentes**: al registrar un movimiento recurrente envía «Movimiento recurrente registrado»; si queda pendiente (banco inactivo o saldo insuficiente) envía «Movimiento recurrente pendiente» con el motivo. Deduplica por `tipo|id|fecha` y conserva como máximo 150 claves de estado.
- **Metas**: al completarse una meta (`apartadoCentavos >= objetivoCentavos`) envía «Meta completada» («Completaste tu meta "X".») una sola vez por id (`metas.completadas[id]`). Si no está completada, tiene fecha límite y faltan entre 0 y 7 días, envía «Meta cerca de su fecha límite» («Tu meta "X" vence hoy. Te faltan $...» o «Tu meta "X" vence el DD/MM/AAAA (faltan N días). Te faltan $...»), con dedupe por `meta.id|fechaLimite` (`metas.fechas`). No envía si está vencida, sin fecha, sin `alertasActivas` o sin permiso.
- `procesarAlertasPresupuestos` y `procesarAlertasMetas` se llaman al renderizar Inicio, al volver a la app (`visibilitychange`) y al guardar presupuestos/alertas según corresponda; `notificarEventosRecurrentes` se llama al final de `procesarRecurrentesPendientes()`.
- El estado `alertas.v1` es local, no se incluye en respaldos y se limpia al importar correctamente una copia con `limpiarEstadoAlertas()` (si la importación falla y se restauran los datos, se conserva).
- Plugin nativo: `enviarAlerta` programa una notificación local a ~1 s con id `zent.aviso.<identificador>`, título y cuerpo recibidos, y exige permiso concedido.

## 8. Bloqueo opcional con Face ID

- La UI y la pantalla de bloqueo viven en `faceid-vista.js` (`inicializarVistaFaceId()`); `app.js` solo registra los hooks de Ajustes (`inicializarFaceIdAjustes`, `limpiarFaceIdAjustes`). El módulo registra sus propios listeners, incluido `visibilitychange`.
- Ajustes → «Bloqueo con Face ID»: interruptor `#ajustes-faceid-activo`; por defecto desactivado.
- Activar: valida biometría con `consultarEstadoBiometria` y autentica con `autenticarConFaceId('Activa el bloqueo de Zent con Face ID.')`. Desactivar también exige autenticación (`'Confirma tu identidad para desactivar el bloqueo con Face ID.'`).
- Con la preferencia activa y plugin nativo:
  - Al iniciar la app: muestra `#dialogo-bloqueo` y pide desbloqueo.
  - Al ocultar la app (`visibilitychange` con `document.hidden`): muestra la pantalla de bloqueo sin pedir autenticación todavía.
  - Al volver visible: pide Face ID.
  - Éxito: cierra el lock, quita `bloqueo-faceid-activo` de `html` y `body`, restaura la app.
  - Cancelación: mantiene bloqueado y muestra «Desbloqueo cancelado. Toca el botón para intentarlo de nuevo.».
  - Error: mantiene bloqueado y muestra el mensaje de error.
- `#dialogo-bloqueo` no se cierra con Escape ni con `cancel`; el botón `#boton-desbloquear-faceid` reintenta.
- En web sin plugin: interruptor deshabilitado y resumen «Solo disponible en la app de iPhone»; nunca bloquea.
- Plugin nativo: `ZentSeguridadPlugin.swift` (`jsName = "ZentSeguridad"`), usa `LocalAuthentication`; `autenticar` usa `.deviceOwnerAuthentication` (Face ID con respaldo del código del iPhone). Requiere `NSFaceIDUsageDescription` en `Info.plist`.

## 9. Detalles de interfaz iOS / WebKit

- **Sin outline azul**: tarjetas de banco, botones de acciones, botón Editar en `#dialogo-eliminar`, modales nuevos de metas/confirmación y botones de `#dialogo-ajustes` tienen `-webkit-tap-highlight-color: transparent` y/o `outline: none` según corresponda.
- **Botones globales**: la regla global `button` aplica fondo azul, padding y margen; cualquier botón nuevo con estilo propio debe sobrescribir explícitamente `margin`, `padding`, `border`, `background`, `color`, `font`, `border-radius`.
- **Safe areas**: `#dialogo-ajustes`, `#dialogo-movimiento` y `#vista-billetera` respetan `env(safe-area-inset-top/bottom)`; las hojas `dialog.hoja-inferior` (`#dialogo-movimiento`, `#meta-iconos-panel`, `#historial-filtros-panel`) usan `inset` y `max-height` con `env(safe-area-inset-top/bottom)`. `#dialogo-bloqueo` es pantalla completa con `height: 100dvh`.
- **Tema oscuro**: `html[data-tema="oscuro"]` activa `20-modo-oscuro.css`; los inputs de fecha/hora usan `color-scheme: dark` y `meta theme-color` cambia a `#0d0d10`. El estado `tema.v1` (`sistema`/`claro`/`oscuro`) se guarda sin afectar los datos de la app. `#dialogo-bloqueo` también tiene paleta oscura.
- **Modales y hojas**: usar `showModal()`, `cerrarDialogoAnimado(dialogo, { valorRetorno, alCerrar, nombreAnimacion })` para cierres animados y `prefers-reduced-motion` para desactivar animaciones. Los modales de decisión/formulario quedan centrados con `.dialogo`; las hojas de opciones rápidas añaden `hoja-inferior`, gestionan `cancel`/Escape con `preventDefault` y cierran con × y clic fuera del rectángulo.
- **Diálogos apilados**: Ajustes permanece abierto detrás del modal de movimiento cuando se edita una plantilla o recurrente.
- **Modal de movimiento**: `movimiento-vista.js` (coordinador) registra los listeners y el orden de cancelación de selectores (`manejarCancelacionSelectorBanco` antes que `manejarCancelacionSelectorCategoria`, igual que antes); `movimiento-base-vista.js` guarda estado/dependencias; `movimiento-monto-vista.js` el monto/4x1000; `movimiento-formulario-vista.js` conserva modos, textos, reset, cierre animado y editores de plantilla/recurrente; `movimiento-envio-vista.js` el submit por ramas. El selector de categoría está dividido en `selector-categoria-vista.js` (coordinador), `selector-categoria-base-vista.js` (estado/callbacks), `selector-categoria-iconos-vista.js` (íconos/panel) y `selector-categoria-propias-vista.js` (categorías propias/eliminación), y conserva el flujo categorías propias → íconos → nombrar y la eliminación con confirmación; `selector-banco-vista.js` conserva el orden de bancos activos y el saldo visible. Las fechas y frecuencias de recurrentes viven en `recurrentes-fechas.js` y su validación/almacenamiento en `recurrentes.js`.
- **Listas en Ajustes**: filas `.ajustes-categoria` con icono, info y acciones; los metadatos de recurrentes usan dos líneas (`.ajustes-recurrente-linea`) para no truncar frecuencia/estado.
- **Historial**: `#historial-filtros-panel` es una hoja inferior top-level que se abre desde `#historial-filtros-toggle`; Escape, ×, backdrop y `cancel` cierran solo la hoja, y Escape con la hoja cerrada sigue el flujo historial/billetera. El cierre se consulta con `cerrarPanelFiltrosHistorialSiAbierto()` (comprueba `panelFiltrosHistorial.open`) y el regreso desde billetera con `historialAbiertoDesdeBilletera()`; ambos viven en `historial-vista.js`.
- **Billetera**: el estado de origen de Estadísticas se guarda en `origenEstadisticas` y `scrollInternoBilleteraEstadisticas`; al salir por la barra inferior desde Estadísticas abierta desde billetera, `mostrarVista` limpia la billetera suspendida y el estado de `history`.

## 10. Flujos críticos resumidos

### Registrar gasto o ingreso

1. `#abrir-formulario` → `reiniciarFormulario()` → modo `movimiento`.
2. Elegir tipo, monto, categoría (propia), banco (obligatorio), fecha/descripción; en gasto nuevo se puede marcar 4x1000 (suma 0,4 % al total).
3. Submit: `registrarGasto` o `registrarIngreso` (o `actualizarMovimiento` en edición). Error de validación se muestra en `#error` y el modal permanece abierto.
4. Éxito: cierra el modal, `renderizar()` y `renderizarBancos()`, actualizando totales, presupuestos y metas de Inicio.

### Movimiento desde plantilla

1. Abrir modal nuevo → chips de plantillas arriba.
2. Tocar chip: completa tipo, monto, descripción, categoría/ícono y banco (si sigue activo); desmarca 4x1000; no guarda.
3. El usuario puede ajustar y pulsar «Guardar gasto» / «Guardar ingreso» (según el tipo).

### Movimiento recurrente

1. Ajustes → Nuevo recurrente → modal en modo `recurrente`: nombre/descripción, tipo, monto, categoría, banco, frecuencia y próxima fecha.
2. Guardar: `crearRecurrente`/`actualizarRecurrente`; luego `procesarRecurrentesPendientes()` registra los movimientos cuya fecha ya llegó y avanza `proximaFecha`.
3. Si el banco está eliminado, no está activo o no hay saldo suficiente, no se crea el movimiento y la regla queda pendiente.

### Respaldo

- Exportar: JSON por Web Share API en iOS o descarga blob en web. Importar: valida, confirma, aplica y recarga. Si la aplicación falla a mitad (cuota llena), se restauran los datos previos y se muestra «No se pudo importar el respaldo. Se dejaron los datos como estaban.» en el estado de la sección, sin recargar.
- Detalles de formato y claves en `docs/DATOS_Y_RESPALDO.md`.

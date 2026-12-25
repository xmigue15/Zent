# Datos y respaldo de Zent

> Actualizado: 2026-12-25 · App 1.0.8 (build 15).
> Todo vive en `localStorage` del dispositivo. No hay backend ni sincronización entre dispositivos.

## 1. Claves de `localStorage`

| Clave | Módulo | Formato | En respaldo |
| --- | --- | --- | --- |
| `gastos.v1` | `expenses.js` | Array de movimientos `{id, tipo: 'gasto'\|'ingreso', monto, fecha, descripcion, icono, categoria, banco}`. `monto` en pesos; `fecha` ISO; `categoria` guarda el **nombre** de la categoría, no su id. | Sí (obligatoria) |
| `gastos.categorias.v1` | `categorias.js` | Array de categorías propias `{id, nombre, icono, tipo}` (`tipo`: `gasto`/`ingreso`). | Sí (obligatoria) |
| `bancos.saldos.v1` | `bancos.js` (fachada; lógica en `bancos-base.js`, `bancos-registro.js`, `bancos-personalizados.js` y `bancos-saldos.js`) | Objeto `{ "Bancolombia": centavos, ... }` con saldos de bancos canónicos (incluye `Efectivo`). Valores enteros en centavos. | Sí (obligatoria) |
| `bancos.eliminados.v1` | `bancos.js` (fachada; `bancos-registro.js`/`bancos-base.js`) | Array de nombres canónicos eliminados. No suman al saldo total. | Sí (obligatoria) |
| `bancos.personalizaciones.v1` | `bancos.js` (fachada; `bancos-personalizados.js`) | Objeto con personalizaciones (nombre, logo, color, etc.) por banco. | Sí (obligatoria) |
| `bancos.personalizados.v1` | `bancos.js` (fachada; `bancos-registro.js`/`bancos-personalizados.js`/`bancos-saldos.js`) | Array de bancos creados por el usuario con id `personalizado:...`, saldo en centavos (`saldoCentavos`), color, logo, número y estado `eliminado`. | Sí (obligatoria) |
| `perfil.v1` | `perfil.js` | Objeto `{nombre, foto}`. `foto` es data URL JPEG/PNG/WebP (máx. 300.000 caracteres). Si nombre y foto están vacíos se elimina la clave. | Sí (opcional) |
| `presupuestos.v1` | `presupuestos.js` | Array `[{categoria, limite}]`; `categoria` es la clave normalizada sin tildes ni mayúsculas; `limite` en pesos > 0. | Sí (opcional) |
| `metas.v1` | `metas.js` (con `metas-reglas.js` y `metas-fechas.js`) | Array `[{id, nombre, icono, objetivoCentavos, fechaLimite, aportes: [{banco, montoCentavos}]}]`; `fechaLimite` es `YYYY-MM-DD` o `''`. Ver migración más abajo. | Sí (opcional) |
| `plantillas.v1` | `plantillas.js` | Array `[{id, nombre, tipo, monto, icono, categoria, banco}]`. | Sí (opcional) |
| `recurrentes.v1` | `recurrentes.js` (fechas/frecuencias en `recurrentes-fechas.js`) | Array `[{id, nombre, tipo, monto, icono, categoria, banco, frecuencia, proximaFecha, diaMes, activo}]`; `frecuencia`: `mensual`/`quincenal`/`semanal`. | Sí (opcional) |
| `notificaciones.v1` | `notificaciones.js` | Objeto `{activo, hora, alertasActivas}` (`hora` `HH:MM`, por defecto `20:00`; `alertasActivas` por defecto `false`). | **No** (preferencia del dispositivo) |
| `seguridad.v1` | `seguridad.js` | Objeto `{faceIdActivo: boolean}`. | **No** (preferencia del dispositivo) |
| `tema.v1` | `tema.js` | Cadena `sistema` (por defecto), `claro` u `oscuro`. Preferencia de apariencia aplicada en `html[data-tema]`; no cambia datos de la app. | **No** (preferencia del dispositivo) |
| `alertas.v1` | `alertas.js` | Objeto de estado local para deduplicar avisos ya enviados (`{presupuestos, recurrentes, metas: {completadas, fechas}}`). Se limpia al importar un respaldo. | **No** (estado local de notificaciones) |

## 2. Reglas de negocio que dependen de los datos

- **Banco obligatorio** en gastos e ingresos (`expenses.js`).
- **Saldo disponible de un banco** = saldo total del banco − suma de aportes de metas desde ese banco (`totalApartadoCentavosBanco`). Un gasto no puede superar ese disponible.
- **Transferencias entre bancos**: mueven saldo entre dos bancos activos distintos sin crear un movimiento; el saldo de origen no puede superar su disponible (saldo total − aportes de metas desde ese banco). Sin 4x1000 el total de bancos se conserva. Con 4x1000 marcado se suma el 0,4 % del monto (redondeado a centavos) como costo adicional: el banco de origen paga monto + 4x1000, el destino recibe solo el monto y el total de bancos disminuye por el 4x1000.
- **4x1000**: no es un campo aparte; al marcar la casilla en un gasto nuevo se suma el 0,4 % redondeado a centavos al `monto` total guardado. En una transferencia entre bancos es opcional: el 0,4 % se calcula sobre el monto base y se debita del banco de origen, sin sumarse al saldo del destino.
- **Presupuestos**: se calculan al vuelo sumando gastos del mes actual cuya categoría normalizada coincida con la clave del presupuesto. No se guarda gasto acumulado.
- **Metas**: el dinero apartado no sale del banco; solo se marca como reservado. Al eliminar una meta, el dinero vuelve a estar disponible en sus bancos de origen. Al eliminar un banco, se eliminan **solo los aportes** de ese banco y las metas se conservan.
- **Plantillas**: al aplicarlas solo completan el formulario; no crean movimientos.
- **Recurrentes**: generan un movimiento real cuando `proximaFecha <= hoy` (fecha local). Si el registro falla (por ejemplo, saldo insuficiente), la regla no avanza y queda pendiente. Límite de 60 ejecuciones por regla en una pasada.
- **Categorías**: los movimientos guardan el nombre de la categoría. Renombrar una categoría de gasto migra la clave de su presupuesto; eliminarla o pasarla a ingreso elimina su presupuesto. Los movimientos históricos no se reescriben.
- **Avisos automáticos**: con `alertasActivas` activo y permiso concedido, se envían notificaciones locales al llegar al 80 % de un presupuesto, al superar el 100 % (o alcanzar exactamente el límite) y al registrar o dejar pendiente un movimiento recurrente, cuando una meta se completa y cuando una meta no completada está a 7 días o menos de su fecha límite. Se deduplican por mes/categoría, por regla/fecha y por meta (`meta.id` para completadas y `meta.id|fechaLimite` para fecha límite); requieren plugin nativo `ZentNotificaciones` con `enviarAlerta`.

## 3. Migraciones y compatibilidad

### Metas antiguas → aportes por banco

- Formato antiguo: `{id, nombre, icono, objetivoCentavos, banco, apartadoCentavos}` (una meta pertenecía a un banco).
- Al leer con `obtenerMetas()`, si no existe `aportes`, se convierte a:
  `aportes: apartadoCentavos > 0 ? [{ banco, montoCentavos: apartadoCentavos }] : []`.
- La migración se persiste automáticamente en `metas.v1` con el formato nuevo.
- `crearRespaldoAjustes()` llama a `obtenerMetas()` antes de exportar para garantizar que el respaldo salga en formato nuevo.
- `esMetaValidaParaRespaldo()` acepta tanto el formato nuevo como el antiguo para importar copias viejas.
- Las metas actuales incluyen `fechaLimite` (`YYYY-MM-DD` o `''`). Si una meta guardada no tiene ese campo, al leerla se normaliza a `''` y se persiste el formato actual; el respaldo acepta también copias sin `fechaLimite` y rechaza fechas con formato o día inválidos.

### Respaldos antiguos

- Un respaldo versión 1 sin las claves opcionales (`perfil.v1`, `presupuestos.v1`, `metas.v1`, `plantillas.v1`, `recurrentes.v1`) sigue siendo válido.
- Al aplicar un respaldo, las claves opcionales ausentes se eliminan del dispositivo (comportamiento actual de `aplicarRespaldoAjustes`). Si el usuario importa una copia antigua, perderá el perfil/presupuestos/metas/plantillas/recurrentes que tuviera en ese momento.
- Las claves `notificaciones.v1`, `seguridad.v1`, `tema.v1` y `alertas.v1` no forman parte del respaldo. Al importar, las preferencias de notificaciones, seguridad y tema no se tocan, pero `alertas.v1` se limpia porque el estado de deduplicación puede haber quedado desactualizado.

## 4. Copia de seguridad (Ajustes → Copia de seguridad)

- **Formato del archivo**: JSON con `{ version: 1, fecha, datos: { ...claves... } }` (las claves incluidas son las de la tabla marcadas como «Sí»).
- **Exportar**:
  - En iPhone/iPad usa Web Share API con un `File` JSON (`navigator.share({ files })`) para elegir «Guardar en Archivos».
  - En escritorio/web usa descarga con `<a download>` y `Blob`.
  - Nombre: `respaldo-gastos-YYYY-MM-DD.json`.
- **Importar**:
  - Valida que sea respaldo versión 1, que estén todas las claves obligatorias y que las opcionales presentes tengan formato válido.
  - Errores de validación de opcionales: perfil inválido, presupuestos inválidos, metas inválidas, plantillas inválidas, recurrentes inválidos.
  - Pide confirmación con `abrirConfirmacionAjustes`, aplica los datos y recarga la página.
- **Claves obligatorias**: las seis primeras de la tabla (`gastos.v1`, `gastos.categorias.v1` y las cuatro de bancos).
- **Claves opcionales**: `perfil.v1`, `presupuestos.v1`, `metas.v1`, `plantillas.v1`, `recurrentes.v1`.
- La lógica de datos está en `respaldo-datos.js`: `CLAVES_RESPALDO_AJUSTES`, `CLAVES_RESPALDO_OBLIGATORIAS_AJUSTES`, `VERSION_RESPALDO_AJUSTES`, `crearRespaldoAjustes`, `validarRespaldoAjustes` y `aplicarRespaldoAjustes`.
- El flujo de archivo/UI está en `respaldo-ajustes.js`: `procesarArchivoRespaldoAjustes`, `exportarRespaldoAjustes`, exportar/importar Excel y los listeners de Ajustes. Las claves de respaldo no incluyen `alertas.v1`; al aplicar un respaldo `aplicarRespaldoAjustes` llama a `limpiarEstadoAlertas()`.

## 5. Exportación a Excel (independiente del respaldo)

- Ajustes → Exportar movimientos.
- Genera un `.xlsx` real (Office Open XML en ZIP sin compresión) con hoja `Movimientos`.
- Columnas: `Fecha`, `Tipo` (`Gasto`/`Ingreso`), `Monto` (numérico con formato moneda), `Categoría`, `Banco` (nombre visible, incluidos personalizados), `Descripción`.
- Incluye fechas reales de Excel, autofiltro, panel congelado y anchos de columna.
- En iPhone usa la hoja de compartir con el archivo (`MIME_EXCEL`); en escritorio descarga el archivo.
- Nombre: `movimientos-zent-YYYY-MM-DD.xlsx`.
- No modifica ni sustituye la copia de seguridad.

## 6. Preferencias que no se respaldan

- `notificaciones.v1`: recordatorio diario y preferencia `alertasActivas` de avisos automáticos (se programan en el dispositivo con `ZentNotificacionesPlugin`).
- `alertas.v1`: estado local de deduplicación de avisos ya enviados (presupuestos, recurrentes y metas); no se respalda y se limpia al importar una copia.
- `seguridad.v1`: bloqueo opcional con Face ID (se gestiona con `ZentSeguridadPlugin`).
- `tema.v1`: preferencia de apariencia (`sistema`, `claro` u `oscuro`) para el modo claro/oscuro de la interfaz.
- Si se reinstala o cambia de dispositivo, estas preferencias vuelven a su estado por defecto.

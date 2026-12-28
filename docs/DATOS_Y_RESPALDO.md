# Datos y respaldo de Zent

> Actualizado: 2026-12-28 · App 1.0.9 (build 16).
> Todo vive en `localStorage` del dispositivo. No hay backend ni sincronización entre dispositivos.

## 1. Claves de `localStorage`

| Clave | Módulo | Formato | En respaldo |
| --- | --- | --- | --- |
| `gastos.v1` | `expenses.js` | Array de movimientos `{id, tipo: 'gasto'\|'ingreso', montoCentavos, fecha, descripcion, icono, categoria, banco, recurrenteId?, recurrenteFecha?}`. `montoCentavos` es un entero en centavos (la API devuelve y acepta `monto` en pesos); `fecha` ISO; `categoria` guarda el **nombre** de la categoría, no su id. `recurrenteId` y `recurrenteFecha` son opcionales: solo aparecen en movimientos creados por una regla recurrente (id de la regla y fecha programada) y permiten no duplicarlo (`existeMovimientoRecurrente`). Acepta el formato anterior con `monto` en pesos y lo migra al leer. | Sí (obligatoria) |
| `gastos.categorias.v1` | `categorias.js` | Array de categorías propias `{id, nombre, icono, tipo}` (`tipo`: `gasto`/`ingreso`). | Sí (obligatoria) |
| `bancos.saldos.v1` | `bancos.js` (fachada; lógica en `bancos-base.js`, `bancos-registro.js`, `bancos-personalizados.js` y `bancos-saldos.js`) | Objeto `{ "Bancolombia": centavos, ... }` con saldos de bancos canónicos (incluye `Efectivo`). Valores enteros en centavos. | Sí (obligatoria) |
| `bancos.eliminados.v1` | `bancos.js` (fachada; `bancos-registro.js`/`bancos-base.js`) | Array de nombres canónicos eliminados. No suman al saldo total. | Sí (obligatoria) |
| `bancos.personalizaciones.v1` | `bancos.js` (fachada; `bancos-personalizados.js`) | Objeto con personalizaciones (nombre, logo, color, etc.) por banco. | Sí (obligatoria) |
| `bancos.personalizados.v1` | `bancos.js` (fachada; `bancos-registro.js`/`bancos-personalizados.js`/`bancos-saldos.js`) | Array de bancos creados por el usuario con id `personalizado:...`, saldo en centavos (`saldoCentavos`), color, logo, número y estado `eliminado`. | Sí (obligatoria) |
| `perfil.v1` | `perfil.js` | Objeto `{nombre, foto}`. `foto` es data URL JPEG/PNG/WebP (máx. 300.000 caracteres). Si nombre y foto están vacíos se elimina la clave. | Sí (opcional) |
| `presupuestos.v1` | `presupuestos.js` | Array `[{categoria, limiteCentavos}]`; `categoria` es la clave normalizada sin tildes ni mayúsculas; `limiteCentavos` es un entero en centavos > 0 (la API usa `limite` en pesos). Acepta el formato anterior `{categoria, limite}` en pesos y lo migra al leer. | Sí (opcional) |
| `metas.v1` | `metas.js` (con `metas-reglas.js` y `metas-fechas.js`) | Array `[{id, nombre, icono, objetivoCentavos, fechaLimite, aportes: [{banco, montoCentavos}]}]`; `fechaLimite` es `YYYY-MM-DD` o `''`. Ver migración más abajo. | Sí (opcional) |
| `plantillas.v1` | `plantillas.js` | Array `[{id, nombre, tipo, montoCentavos, icono, categoria, banco}]`; la API usa `monto` en pesos. Acepta el formato anterior con `monto` en pesos y lo migra al leer. | Sí (opcional) |
| `recurrentes.v1` | `recurrentes.js` (fechas/frecuencias en `recurrentes-fechas.js`) | Array `[{id, nombre, tipo, montoCentavos, icono, categoria, banco, frecuencia, proximaFecha, diaMes, activo}]`; la API usa `monto` en pesos; `frecuencia`: `mensual`/`quincenal`/`semanal`. Acepta el formato anterior con `monto` en pesos y lo migra al leer. | Sí (opcional) |
| `notificaciones.v1` | `notificaciones.js` | Objeto `{activo, hora, alertasActivas}` (`hora` `HH:MM`, por defecto `20:00`; `alertasActivas` por defecto `false`). | **No** (preferencia del dispositivo) |
| `seguridad.v1` | `seguridad.js` | Objeto `{faceIdActivo: boolean}`. | **No** (preferencia del dispositivo) |
| `tema.v1` | `tema.js` | Cadena `sistema` (por defecto), `claro` u `oscuro`. Preferencia de apariencia aplicada en `html[data-tema]`; no cambia datos de la app. | **No** (preferencia del dispositivo) |
| `alertas.v1` | `alertas.js` | Objeto de estado local para deduplicar avisos ya enviados (`{presupuestos, recurrentes, metas: {completadas, fechas}}`). Se limpia al importar un respaldo. | **No** (estado local de notificaciones) |

### Copias de datos dañados (`*.danado`)

- Claves con copia: `gastos.v1`, `bancos.saldos.v1`, `recurrentes.v1`, `bancos.eliminados.v1`, `bancos.personalizaciones.v1`, `bancos.personalizados.v1`, `gastos.categorias.v1`, `metas.v1`, `presupuestos.v1`, `plantillas.v1` y `perfil.v1`. Si el JSON no se puede leer (texto roto, forma incorrecta, o entradas inválidas que se descartan), la lectura devuelve el valor vacío como antes y antes guarda el texto original en `<clave>.danado` y muestra un `console.warn`.
- La copia no se sobrescribe: si `…danado` ya existe, se conserva la primera. Leer no escribe la clave dañada; la app solo la reemplaza al guardar un dato nuevo, como antes.
- Se emite el evento `zent:datos-danados` una vez por clave y sesión. `datos-danados-vista.js` muestra en Inicio (`#datos-danados-aviso`) los nombres de los datos afectados hasta que se pulse «Entendido».
- Limitación en cascada: `normalizarBanco()` (`bancos-registro.js`) lee `bancos.personalizados.v1`; si esa clave está dañada, plantillas y recurrentes que usen bancos personalizados pueden descartarse y marcarse también como dañados. El dato original queda en su copia.
- Campos opcionales de recurrente: `recurrenteId` y `recurrenteFecha` en `gastos.v1` viajan en el respaldo tal cual; la validación de importación no los exige ni los sanea. Si el movimiento se elimina o se edita y se pierde la referencia, la regla podría volver a registrar esa fecha en una pasada posterior (solo si la regla sigue con esa fecha pendiente).
- Las claves `*.danado` no están en `CLAVES_RESPALDO_AJUSTES`: no entran en la copia de seguridad ni se restauran.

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
- Las claves `notificaciones.v1`, `seguridad.v1`, `tema.v1` y `alertas.v1` no forman parte del respaldo. Al importar, las preferencias de notificaciones, seguridad y tema no se tocan, pero `alertas.v1` se limpia (solo si la aplicación se completa bien) porque el estado de deduplicación puede haber quedado desactualizado.

### Montos en centavos

- `gastos.v1`, `presupuestos.v1`, `plantillas.v1` y `recurrentes.v1` guardan ahora los montos como enteros en centavos (`montoCentavos` o `limiteCentavos`); `bancos.saldos.v1`, `bancos.personalizados.v1` y `metas.v1` ya lo hacían.
- La API pública de cada módulo mantiene `monto`/`limite` en pesos, así que las vistas y consumidores no cambian.
- Al leer datos con el formato anterior (`monto` o `limite` en pesos), se convierten a centavos y se persisten en el formato nuevo. Si esa escritura falla, se avisa por consola y se reintenta en la siguiente lectura; si el valor no es convertible, se aplica el criterio de copia `*.danado`.
- Los respaldos anteriores con montos en pesos siguen siendo válidos: `validarRespaldoAjustes` acepta `limite`/`monto` en pesos o `limiteCentavos`/`montoCentavos` (y en `gastos.v1` comprueba solo que sea un arreglo, como antes). Al aplicar y luego leer esas claves, se migran a centavos.

## 4. Copia de seguridad (Ajustes → Copia de seguridad)

- **Formato del archivo**: JSON con `{ version: 1, fecha, datos: { ...claves... } }` (las claves incluidas son las de la tabla marcadas como «Sí»).
- **Exportar**:
  - En iPhone/iPad usa Web Share API con un `File` JSON (`navigator.share({ files })`) para elegir «Guardar en Archivos».
  - En escritorio/web usa descarga con `<a download>` y `Blob`.
  - Nombre: `respaldo-gastos-YYYY-MM-DD.json`.
- **Importar**:
  - Valida que sea respaldo versión 1, que estén todas las claves obligatorias y que las opcionales presentes tengan formato válido.
  - Errores de validación de opcionales: perfil inválido, presupuestos inválidos (acepta `limite` en pesos o `limiteCentavos`, uno de los dos > 0), metas inválidas, plantillas inválidas y recurrentes inválidos (ambos aceptan el monto en pesos o en centavos).
  - Pide confirmación con `abrirConfirmacionAjustes`, guarda una copia previa de las claves, aplica los datos y recarga la página.
  - Aplicación atómica: si falla una escritura a mitad (p. ej. cuota de `localStorage` llena), `aplicarRespaldoAjustes` restaura todas las claves previas (las que no existían vuelven a no existir), no limpia `alertas.v1` y lanza un error; Ajustes muestra «No se pudo importar el respaldo. Se dejaron los datos como estaban.» en `#ajustes-respaldo-estado` y no recarga. Limitación: si la propia restauración falla por cuota, el error queda en consola (`console.error`) y no se puede garantizar el estado previo.
- **Claves obligatorias**: las seis primeras de la tabla (`gastos.v1`, `gastos.categorias.v1` y las cuatro de bancos).
- **Claves opcionales**: `perfil.v1`, `presupuestos.v1`, `metas.v1`, `plantillas.v1`, `recurrentes.v1`.
- La lógica de datos está en `respaldo-datos.js`: `CLAVES_RESPALDO_AJUSTES`, `CLAVES_RESPALDO_OBLIGATORIAS_AJUSTES`, `VERSION_RESPALDO_AJUSTES`, `crearRespaldoAjustes`, `validarRespaldoAjustes` y `aplicarRespaldoAjustes`.
- El flujo de archivo/UI está en `respaldo-ajustes.js`: `procesarArchivoRespaldoAjustes`, `exportarRespaldoAjustes`, exportar/importar Excel y los listeners de Ajustes. Las claves de respaldo no incluyen `alertas.v1`; `aplicarRespaldoAjustes` llama a `limpiarEstadoAlertas()` solo si la importación se aplicó entera.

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

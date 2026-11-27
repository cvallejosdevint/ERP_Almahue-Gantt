# Plan de integracion: informe acuerdos 23/11 (items #1 a #24)

Fecha: 2026-11-25. Fuente de alcance: [`analisis-items.md`](analisis-items.md). Cruce previo: [`../reunion-cliente-2026-11-23/contraste-codigo.md`](../reunion-cliente-2026-11-23/contraste-codigo.md) y [`../reunion-cliente-2026-11-23/plan-integracion.md`](../reunion-cliente-2026-11-23/plan-integracion.md). Lectura en `ERP/erp_back` y `ERP/erp_front`. **No implementa**, no commitea, no emite DTE, no paga, no cierra mes y no corre `prisma migrate deploy`.

Empresa de lectura: ALMAHUE EXPORT SPA / ALM / AlmaWeb (local). Front `http://localhost:5174`. API `http://localhost:3001/api/v1`.

Numeracion = **matriz HTML** (igual que el analisis). No usar el detalle pormenorizado del HTML.

## Veredictos de choque (no reabrir)

- **D4:** sin cadena PIN en Orden de venta. Facturar no depende de aprobacion comercial.
- **D11:** arranque Compras = OC; no restaurar cotizacion ni atajo cotiz > OC.
- **Multiempresa:** duplicar / exportar-importar explicito. No sync automatico cruzado.
- Motor de aprobaciones = `approval-engine` + grupos/escalas. No mezclar `workflows-admin`.

## Que no hay que inventar

- Wizard de emision: reutilizar `EmitirDocumentoPage` (FACTURA/NC/ND/GUIA).
- Libro de guias recibidas: reutilizar `GuiasInsumosRecibidasPage` (`/insumos/guias-recibidas`).
- Libro de ventas: reutilizar `LibroComercialPage` (`/comercial/libro`), sacando GUIAS del filtro.
- PIN: reutilizar `assertPinAprobacion` + DTO `@Matches(/^\d{4}$/)`.
- Periodo de sesion: reutilizar `PeriodoSetupModal`, `rangoSyncPeriodo`, `usePeriodoVista`.
- `GuiasDespachoPage.tsx` existe pero **no esta montada**: `App.tsx` redirige `/comercial/guias-despacho` a `/comercial/libro`. Reusar ese componente (o su DataTable) al reabrir la ruta; no crear una tercera pantalla de guias.

---

## Item #1 - Duplicar / importar parametrizacion entre empresas

**Entra hoy:** alta de maestros con `resolveOperationalEmpresa` + `empresaId` del header `X-Empresa-Id`. Import CSV acotado a indicadores BC (`parametrizacion/indicadores-bc`). Admin tiene import de roles/pendientes, no de catalogos entre tenants.

**Deja el codigo (26/11):** cada maestro sigue con `empresaId`. `POST admin/maestros/traspasar` copia en un paso (clientes, CC, articulos). UI: boton **Traspasar otra empresa** en submodulos de Parametrizacion (wizard: tipos > empresa destino). Sin sync automatico. Export/import JSON separados siguen en API pero no es el flujo de sala.

**Pide la sala:** accion explicita copiar (MJ acepta duplicar/importar `[03:20]`). No espejo vivo. Fran: un articulo creado en una empresa **no** debe aparecer en la otra `[03:56]`. Visualizar bodegas de la otra = futuro, sin pantalla.

**Depende de:** nada de este paquete. Bloquea alineacion de maestros para #2/#18 si ALM y AlmaWeb no comparten codigos (operativo, no codigo).

**Maqueta:**

1. Conservar aislamiento. No tocar el filtro `empresaId`.
2. Superficie: cada pantalla bajo **Parametrizacion** (y Admin > Empresas) con **Traspasar otra empresa**. Modal en dos pasos: marcar tipos, elegir empresa destino, confirmar. No submenu nuevo. No sync en vivo.
3. Back: `POST /admin/maestros/traspasar` (`traspasarMaestrosIo`) con origen = empresa activa, destino, tipos. Primera tanda: clientes, centros de costo, articulos (`Insumo`). Resto de catalogos queda fuera hasta lista del cliente.
4. Politica: alta nueva por codigo; **no** overwrite silencioso; correlativos y IDs se regeneran en destino. Permiso `admin:write`.
5. Bodegas cruzadas y sync automatico: **no codear**.

**Bloqueo:** alcance de maestros incompleto; unidireccional vs ambas; overwrite. Se puede codear el tubo export/import de los tres maestros dichos; el resto espera lista.

---

## Item #2 - Facturar DTE desde guia emitida

**Entra hoy:** emision GUIA en `EmitirDocumentoPage`. Factura nace de OV `CONFIRMADA` (`emitir-ov-helpers.ts` `ESTADOS_OV_FACTURABLES`). Libro de ventas mezcla tipos DTE. API `getGuiasDespacho` existe (`comercial.controller` > `getLibroComercial(..., 'despachos')`).

**Deja el codigo:** no hay `Facturar` en UI de guias. `/comercial/guias-despacho` redirige al libro de ventas. Wizard sin query `guiaId` de precarga.

**Pide la sala:** boton Facturar en lista de emitidas; mismo wizard de tres pasos con datos de la guia `[15:00]`. Independiente de aceptacion del receptor `[48:55]`. No pasar por OV intermedia `[12:17]`.

**Depende de:** #3 (donde vive el boton), #4 (gate tipo traslado), #17 (cantidad fija / precio editable), #18/#19 (multi-guia). #5 no bloquea: facturar sin acuse convive con "no editar si aceptaron".

**Maqueta:**

1. Restaurar ruta `/comercial/guias-despacho` montando `GuiasDespachoPage` (quitar el `Navigate` a libro). Menu: ver #3.
2. `RowActions` en `GuiasDespachoPage`: accion Facturar > `navigate` a `pathEmitirTipoLibre('FACTURA')` con search `?origen=guia&guiaIds=...`.
3. `EmitirDocumentoPage`: si hay `guiaIds`, `getDocumento` / `getGuiasDespacho` y precargar receptor, lineas, fechas, `guiaIndTraslado`. **No** exigir OV.
4. `comercial.service`: `crearFacturaDesdeGuias({ empresaId, guiaIds, preciosEditados })` - valida tenant, tipo GUIA, no ANULADO; persiste `documentoOrigenId` (primera) + lista de referencias (ver #18). Emision sigue `canonical-builder` existente.
5. Si la guia ya tiene factura: 409 y deshabilitar boton. Hueco de impuestos/receptor: fallback a ficha cliente; si no calza, el wizard muestra el error actual de validacion, no un flujo paralelo.

---

## Item #3 - Libro ventas sin guias; libro de guias emitidas + recibidas; Facturar en emitidas

**Entra hoy:** Ventas > Libro de ventas = `LibroComercialPage` + `getDocumentos({ libro: true })` con `TIPOS_LIBRO_VENTAS_DTE = FACTURA, NC, ND, GUIA`. Insumos > Libro de guias = solo recibidas (`/insumos/guias-recibidas`). Sidebar Ventas **no** tiene Libro de guias.

**Deja el codigo:** GUIA se contabiliza en libro ventas. `GuiasDespachoPage` huerfana. Insumos no lista emitidas.

**Pide la sala:** libro ventas = facturas de venta (FACTURA/NC/ND) `[20:19]`. Libro de guias con recibidas y emitidas; emitidas con Facturar `[20:23]`. Debajo del libro de ventas `[25:30]`.

**Depende de:** #2 (boton), #4/#20 (columna tipo), #6 (sync mes). Filtro "solo este modulo / todas" lo dijo MJ; no esta en la frase corta - se deja como checkbox opcional en el mismo libro, no pantalla extra.

**Maqueta:**

1. Back: en `comercial.service.ts` quitar `'GUIA'` de `TIPOS_LIBRO_VENTAS_DTE`. Front: `LibroComercialPage` ya filtra `esTipoEmision`; dejar GUIAS fuera del listado de contabilizar.
2. `Sidebar.tsx` Ventas: item **Libro de guias** a `/comercial/guias-despacho` (junto debajo de Libro de ventas). Catalogo `pantallas-permisos` / `ProtectedRoute` pantalla "Ventas · Libro de guias".
3. `GuiasDespachoPage`: pestanas o `CollapsibleLibroSection` **Emitidas** (API `getGuiasDespacho`) y **Recibidas** (reusar `api` de `guias-despacho-recibidas` con `empresaId` de ventas, o el mismo servicio insumos filtrado). No duplicar `GuiasInsumosRecibidasPage`; extraer tabla compartida si hace falta.
4. Insumos conserva `/insumos/guias-recibidas` (Fran: bandejas donde estan). Ahi agregar pestana **Emitidas** del mismo tenant (DTE 52 de insumos: packing / `DevolucionProveedorService`) reusando columnas de `GuiasDespachoPage`.
5. Marca "sin asociar" en recibidas: propuesta Devint, **no** en esta maqueta hasta si de MJ.

---

## Item #4 - Tipo de traslado: solo constituye venta habilita Facturar

**Entra hoy:** `DocumentoComercial.guiaIndTraslado` / `indTraslado` en emision GUIA (`guia-resolucion-154.ts`). Recibidas: `tipoTraslado` en `insumos.dto` y `crearGuiaManual`. No es obligatorio ni uniforme en Ventas.

**Deja el codigo:** sin gate de boton Facturar. Catalogo SII de ind traslado no mapeado a "es venta".

**Pide la sala:** condicion constituye venta vs traslado no venta `[28:16]`. Las de venta se facturan; las internas (bins/totes) no `[30:02]`. Dato interno, no necesariamente impreso `[27:43]`.

**Depende de:** #2, #3, #20, #22 (partir venta simbolica vs no venta).

**Maqueta:**

1. Flag derivado, no pantalla nueva: `esVenta = guiaIndTraslado` en conjunto SII de venta (p. ej. 1) **o** checkbox interno `constituyeVenta` en el wizard GUIA de `EmitirDocumentoPage` (MJ: interno). Preferir persistir en `guiaIndTraslado` + boolean en JSON/observacion solo si SII no cubre el caso interno.
2. DTO emision GUIA: campo obligatorio. Default al emitir: **no venta** (MJ: el mas usado `[28:35]`).
3. `GuiasDespachoPage` Facturar `disabled` si `!constituyeVenta`. Mismo check en `crearFacturaDesdeGuias`.
4. Guias ya emitidas sin campo: tratar como no venta (boton apagado) hasta que un admin las clasifique en el libro (#20), sin reeditar el XML.

---

## Item #5 - Guia aceptada no se edita; anular y reemitir

**Entra hoy:** acuse en `guiaTieneAcuseDte` / `MSG_GUIA_SIN_ACUSE` (recepcion insumos). `comercial.service.anularDocumento` pone `ANULADO`. Emision nueva = otro folio (correlativo billing).

**Deja el codigo:** no hay bloqueo de edicion de GUIA `EMITIDO` post-acuse en `EmitirDocumentoPage`. Recepcion insumos ya exige acuse.

**Pide la sala:** si el receptor acepto, no modificar; diferencia = rechazar, anular y guia nueva `[15:44]` `[16:28]`.

**Depende de:** no bloquea #2. Convive con facturar sin esperar acuse.

**Maqueta:**

1. Conservar `guiaTieneAcuseDte` y `anularDocumento`.
2. Front emitidas: si hay evento aceptacion (o estado legal aceptada), ocultar editar; dejar Anular (permiso write) + Emitir guia nueva (`pathEmitirTipoLibre('GUIA')` sin reusar folio).
3. Recibidas: no patch de lineas post-acuse; rechazo GoSocket ya existente; no mezclar con recepcion bodega.
4. Flujo SII de anulacion real (nota de correccion 52) no se inventa aqui: ERP marca `ANULADO` y emite otro DTE 52. Hueco GoSocket: no codear partner nuevo.

---

## Item #6 - Sync GoSocket acotado al mes de sesion

**Entra hoy:** compras `SincronizarComprasGoSocketModal` + `rangoSyncPeriodo(periodoCodigo)` (default mes de sesion). Recibidas insumos: mismo helper al abrir (`GuiasInsumosRecibidasPage` estado `desde`/`hasta`).

**Deja el codigo:** usuario **puede** ensanchar el rango a mano. Sync ventas (libro comercial) no usa el mismo modal de forma uniforme.

**Pide la sala:** si sesion es septiembre, actualizar septiembre `[10:28]`.

**Depende de:** periodo activo (18/11 #40, no re-auditado). #3/#7 para coherencia de libros.

**Maqueta:**

1. Conservar `rangoSyncPeriodo`. En `SincronizarComprasGoSocketModal` y sync de guias: inputs desde/hasta **readonly** al mes de `periodoContable` (quitar el rango libre o dejarlo solo a `admin:*`).
2. Libro ventas: si hay sync SII/GoSocket, reutilizar el mismo modal (no uno nuevo) pasando `periodoCodigo`.
3. No borrar documentos de otro mes ya persistidos; el sync solo pide el mes. Reintentos: misma cola billing actual.
4. Hueco "periodo que no es mes calendario": no codear hasta dato 18/11 #40.

---

## Item #7 - Fechas de emision alineadas al mes de sesion

**Entra hoy:** `PeriodoSetupModal` + `readPeriodoPrompted` (puede saltar la pregunta). `usePeriodoVista` filtra grillas. Payload DTE: `canonical-builder` `fechaEmision: d.fecha` (fecha del documento en BD). Date pickers de OV/Emitir no acotan al mes.

**Deja el codigo:** se puede tabular septiembre y emitir con fecha servidor/GoSocket de noviembre (bug de sala `[13:05]` `[01:49:45]`). Login no siempre pregunta mes.

**Pide la sala:** calendario del mes de sesion `[01:27:25]`; fecha que se tabula en la OV `[14:08]`; coherencia DTE/SII con esa fecha.

**Depende de:** #6. 18/11 #1/#11 no re-leidos: no redefinir login aqui mas alla de no saltar el prompt.

**Maqueta:**

1. `AppSettingsProvider`: si no hay periodo, **siempre** `PeriodoSetupModal` (no depender de `readPeriodoPrompted` por usuario-empresa, o resetear el flag al cambiar empresa).
2. Componente de fecha compartido (OV `OrdenVentaPage`, wizard `EmitirDocumentoPage`, guia): `min`/`max` del mes `periodoContable`. Default = dia de sesion dentro de ese mes, no `new Date()` si estamos "cerrando noviembre en diciembre" - default = ultimo dia del periodo o el dia de hoy si cae dentro.
3. Al persistir, `DocumentoComercial.fecha` = la tabulada. No tocar `canonical-builder` salvo tests de regresion (ya usa `d.fecha`).
4. Listados: `PeriodoVistaToggle` ya filtra; no duplicar. Mostrar `createdAt` como "digitacion" solo donde Fran lo pidio (OV/emitir), columna extra, no pantalla nueva.
5. Alcance compras: mismo picker en OC/libro compras **solo** si se toca el control de fecha; no un proyecto transversal de todos los date inputs del ERP en este item.

---

## Item #8 - Maestro articulo: MAYUSCULAS, codigo por familia, alta sin stock

**Entra hoy:** `createInsumo` en `insumos.service.ts`: `codigo` se pasa en el DTO (`.toUpperCase()` solo el codigo), `nombre` sin forzar MAYUSCULAS, `stock: dto.stock ?? 0`. UI maestro insumos (alta en `InsumosPages`). Familias via `resolverFamiliaSubfamiliaActivoFijo`.

**Deja el codigo:** usuario digita codigo; alta puede dejar stock en maestro sin movimiento; mezcla de mayusculas.

**Pide la sala:** todo MAYUSCULAS hasta el nombre `[32:53]`; codigo correlativo por **subfamilia** `[33:19]`; generar articulo **no** ingresa existencias `[39:50]`.

**Depende de:** #21 (codigo no editable + correlativo familia/subfamilia).

**Maqueta:**

1. DTO `UpsertInsumoDto`: quitar `stock` del alta (o ignorarlo). `createInsumo` siempre `stock: 0` y **no** llama `applyStockDelta`.
2. Normalizar `nombre`, `detalle` corto, `unidad`, `familia`, `subfamilia` a MAYUSCULAS en servicio (no solo UI). Descripciones largas: mismo criterio hasta que el cliente excluya un campo.
3. UI ficha: input codigo hidden/readonly (ver #21). Copy: "El ingreso de existencias se hace con guia / movimiento".
4. No implementar la pregunta "incluye articulos en bodega al recepcionar" (`[39:01]`): fuera de la matriz.

---

## Item #9 - OC insumos: aprueba gerencia; recepcion solicitante o jefe

**Entra hoy:** `moduloCadenaDeTipo` > OC `INSUMOS` usa modulo Insumos (`compras.service.ts`). Bandejas `/insumos/aprobaciones` y `/insumos/recepciones`. Motor `resolverCadenaOrganigrama`. Permisos `insumos:write` vs membresia de grupo.

**Deja el codigo:** quien aprueba es la escala cargada (puede incluir jefe de area). Recepcion no esta atada a "solicitante o jefe" en RBAC fino.

**Pide la sala:** gerencia aprueba; jefe de area **solo recepciona**; recepcion = jefe o quien pide `[43:46]` `[44:12]`. Bandejas **donde estan** `[46:19]`.

**Depende de:** #16 / organigrama (quien es gerencia). #24 (emitir vs aprobar). Gate stock por recepcion fisica: **sin si de MJ** - no codear.

**Maqueta:**

1. Conservar motor y rutas de Sidebar.
2. No hay codigo de producto nuevo de "roles magicos": ajustar **datos** de `GrupoAprobacion` / `NodoEscalaAprobacion` modulo Insumos (Admin > Reglas) para que el primer eslabon sea gerencia, no jefe de area. Eso espera tabla #16.
3. Boton Aprobar en recepcion insumos: ocultar si el usuario no esta en la escala Insumos; boton Recepcionar habilitado con `insumos:write` para solicitante y miembros del area (mismo permiso; no grupo de aprobacion).
4. Hasta que Fran entregue organigrama: **no codear** escalas inventadas. Documentar checklist de seed, no un endpoint nuevo.

---

## Item #10 - Bodega especial AlmaWeb: stock negativo; cierre a cero al calzar factura ALM

**Entra hoy:** `applyStockDelta` en `stock-bodega.util.ts` rechaza `next < 0`. `Bodega` no tiene flag de negativo. Movimientos `createMovimiento`.

**Deja el codigo:** ninguna bodega puede quedar bajo cero.

**Pide la sala:** solo esa bodega AlmaWeb saca negativo `[54:23]`; venta primero, compra ALM despues; fin de mes calzar factura y dejar en cero `[54:51]`.

**Depende de:** #23 (vision AlmaWeb). #4 si el ingreso es por guia. Contabilidad del negativo: hueco.

**Maqueta (parcial, no inventar pantalla de liquidacion):**

1. Prisma `Bodega.permiteStockNegativo Boolean @default(false)` **solo cuando** MJ nombre la bodega (flag, no "todas AlmaWeb"). Hasta ese dato, no migrar.
2. `applyStockDelta`: si flag y delta negativo, permitir `next < 0`; no `Math.max(0, next)`.
3. Calce fin de mes: **no** automatico. Reusar `Insumos > Movimientos` tipo `ENTRADA_PROVEEDOR` al asociar factura ALM en libro compras (`vincular-oc` / registro compra). Informe de "saldo bodega especial vs cantidad factura" como vista en Stock por bodega (`/insumos/stock`), no modulo nuevo.
4. Productos "solo salida": espera lista MJ. No codear catalogo paralelo.
5. Asiento del negativo: **no codear** hasta contabilidad.

**Bloqueo:** cual bodega, cuales productos, si el calce es pantalla o automatico.

---

## Item #11 - Modales: clic fuera no cierra ni pierde datos

**Entra hoy:** `Modal` (`components/ui/modal.tsx`) usa `useBackdropDismiss` y llama `onClose`. `SlidePanel` igual. Alta insumo y notas de cobro usan `Modal`.

**Deja el codigo:** clic en overlay cierra; si `onClose` resetea estado, se pierde el borrador `[57:35]`.

**Pide la sala:** clic no cierra `[57:44]`; Fran: **todas las paginas** `[01:55:17]`. No mezclar con PIN (#12).

**Depende de:** nada.

**Maqueta:**

1. Un solo cambio transversal: `Modal` deja de llamar `onClose` en backdrop (prop `dismissOnBackdrop?: false` por defecto **false**). Conservar X, Cancelar, Escape (Escape no se voto: dejarlo como hoy o igualarlo a Cancelar sin borrar hasta confirmar - no introducir confirmacion extra).
2. `SlidePanel`: misma regla.
3. Inventario: no listar 80 pantallas; el shell cubre insumos y notas de cobro. Modales que no usen `Modal` (excepciones) se corrigen al toparse.
4. Tests: `useBackdropDismiss.node.spec.ts` actualizado.

---

## Item #12 - Notas de cobro: PIN 4 digitos y UX anulacion

**Entra hoy:** `NotasCobroService.contabilizarNotaCobro` **ya no** contabiliza desde borrador: exige enviar a aprobacion + visar PIN (`aprobarNotaCobro` > `assertPinAprobacion` force). UI `NotasCobroPage.tsx` modales 4 (aprobar) y 5 (anular con PIN). Toast pide 4 digitos. Motivo de rechazo se pinta en rojo en la ficha (`motivoRechazo`).

**Deja el codigo:** gate de sala **en backend ya esta** (no contabilizar directo). UX: banner/motivo puede volcar texto tecnico; mensaje PIN "pesimo servicio" es copy/API cruda.

**Pide la sala:** no contabilizar desde borrador `[01:54:26]`; PIN exactamente 4 `[01:55:28]`; no mostrar claves en motivo `[01:55:12]`; menos feo el rojo de Mario.

**Depende de:** #11 (clic overlay). Gate cadena 18/11: reutilizar Compras, no escala nueva.

**Maqueta:**

1. Conservar `enviar-aprobacion` + `aprobarNotaCobro`. No reabrir contabilizar desde BORRADOR.
2. Front: input PIN `inputMode="numeric"` `maxLength={4}` `pattern="\d{4}"`; mapear errores de `pin-aprobacion.ts` a copy corto ("PIN de 4 numeros" / "PIN incorrecto") en `NotasCobroPage` sin concatenar `error.message` crudo si trae stack.
3. `motivoRechazo`: persistir solo texto del usuario; sanitizar respuestas 400 para no pintar JWT/SQL. Quitar banner rojo de cabecera o bajarlo a `PageAviso` existente.
4. PDF asiento: hipotesis Devint - **no codear**.

---

## Item #13 - Reporteria OC: estado global, columnas, match OC-factura

**Entra hoy:** `ReporteOcPendientesRecepcionPage` titulo "OC pendientes de recepcion", API `reporteria.ocPendientesRecepcion`. Columnas: proveedor, nro, estado, fecha, articulo, pedida/recepcion/pendiente. Segundo informe `ReporteOcDeptoUsuarioPage`. Match OC-factura vive en libro compras (`vincular-oc`), no en este reporte.

**Deja el codigo:** titulo y enfoque de saldo de recepcion; faltan solicitante, aprobador, CC, codigo; no lista anulada/rechazada/contabilizado parcial como informe unico.

**Pide la sala:** titulo = estado de la OC en general `[02:01:50]`; filtros proveedor/estado/solicitante; columnas solicitante, codigo OC, aprobador, CC `[02:02:52]` `[02:04:34]`; match OC-factura `[02:07:55]`. Fusion de dos informes extra: esperan Excel `[02:05:16]`.

**Depende de:** Excel cliente = fusion (CU-60). N OC : 1 factura insumos dicho en sala, no en frase corta: incluir en el match, no en fusion.

**Maqueta:**

1. Reusar `/compras/reporte-oc-pendientes` (no informe nuevo). Cambiar titulo/subtitle. Ampliar `ocPendientesRecepcion` (o renombrar endpoint interno) para **todas** las OC del tenant con estados reales (`BORRADOR` ... `ANULADO` / recepcion / contabilizado).
2. Joins: `creadoPor` (solicitante), snapshot cadena (aprobador actual o ultimo PIN), `centroCosto` de cabecera/lineas, `numero` ya es codigo OC.
3. Filtros DataTable (`filterType: 'select'`).
4. Columna Factura: folio(s) de `RegistroCompra` vinculados; N OC : 1 factura = repetir folio en varias filas OC.
5. Informe "recepciones" redundante: no borrar hasta confirmar con Fran el ticket de menu; no fusionar con depto/usuario **sin matrices**.
6. Mayor con OC: fuera de esta pantalla; si se toca, columna en `LibroDiarioMayorPages` desde asiento de compras - no es el item corto; dejar backlog.

**Bloqueo fusion:** no codear matrices nuevas.

---

## Item #14 - OV export: existencias, Comex limpio, bultos editables

**Entra hoy:** `OrdenVentaPage` + COMEX (`indicadorVenta`, `ComexImportPage`). `bultoTipoCodigo` / `bultoCantidad` en `DocumentoComercial`. `mapTipoDte` ya mapea EXPORTACION > 110 (tests en `canonical-builder.spec.ts`). Stock: `getInsumoStockBodegas` en Emitir, no en selector OV.

**Deja el codigo:** COMEX puede quedar visible al quitar exportacion. Tipo de referencia en OV nueva. TC/calculo reportado raro en sala. Bug tipo 33: builder correcto; UI/persistencia de `indicadorVenta` puede no viajar (sala `[01:44:49]`).

**Pide la sala:** stock al elegir producto `[08:37]`; editar cantidad/tipo bulto `[01:27:40]`; OV nueva sin tipo referencia `[01:27:56]`; al sacar exportacion, Comex no queda `[01:28:15]`; TC automatico editable.

**Depende de:** no de guias. Bug 33 es bloqueante operativo: entra en esta maqueta aunque la matriz no lo nombre.

**Maqueta:**

1. Reusar `OrdenVentaPage` / Emitir. Selector de producto: badge stock (`api.getInsumoStockBodegas`) al elegir linea.
2. Ocultar bloque referencia DTE en OV nueva (`referenciaTipo` / folio) - campos ya en modelo; `hidden` en UI.
3. Al cambiar `indicadorVenta` distinto de EXPORTACION: reset campos COMEX a null en el mismo submit (front + back `comercial.service` update OV).
4. Bultos: inputs ya persistidos; hacerlos editables en OV/Emitir export. Catalogo tipos: combo con codigo Aduana existente (`comex-aduana-catalogos.ts`); altas libres = texto hasta catalogo cliente.
5. TC: leer indicadores BC del dia (`indicadores-bc.service`) al elegir moneda; campo editable. No inventar Banco Central live si el maestro del dia ya esta.
6. Tipo DTE: en `EmitirDocumentoPage` persistir `indicadorVenta` **antes** de emitir; assert UI muestra 110/34; test e2e de regresion del spec. No reescribir `mapTipoDte`.
7. NC/ND del mismo tramo (CU-44/45): **fuera** de este item de matriz.

---

## Item #15 - Activo fijo desde OC aprobada; maestro por parametrizacion

**Entra hoy:** OC `tipo === 'ACTIVO_FIJO'` en `compras.service`. Modulo `activo-fijo.service.ts` + `AltaActivoFijoDialog` (familias parametrizacion, `ordenCompraId` opcional, tambien alta con factura/DIN/carga inicial).

**Deja el codigo:** alta libre sigue posible (dialogo no exige OC aprobada). Familias AF ya salen de parametrizacion.

**Pide la sala:** emitir OC de activo; al aprobar, "deberia venir el ingreso" `[01:16:17]`. Fran confirma relato demo, no diseno de depreciacion `[01:16:28]`.

**Depende de:** #24 (demo se corto por grupos). Depreciacion/IPC: **no se hablaron** - no tocar `depreciacion-af.util.ts`.

**Maqueta:**

1. Reusar `AltaActivoFijoDialog` y OC tipo ACTIVO_FIJO. No wizard nuevo.
2. Alta nueva: exigir `ordenCompraId` en estado `APROBADO` o posterior (validar en `activo-fijo.service` create). Prefill ya existe (`datosPrefillActivoDesdeLineaOc`).
3. Momento exacto: **no** auto-crear el AF al visar la OC (hueco aprobacion vs factura vs recepcion). Hasta que MJ cierre el momento, el flujo es: OC aprobada > usuario abre Maestro AF > dialogo precargado. Carga inicial (`CARGA_INICIAL`) se deja para migracion, no para operativa diaria.
4. Parametrizacion familias: conservar `getActivoFijoFamilias`.

---

## Item #16 - Carga maestros reales y usuarios (pendiente de dato)

**Entra hoy:** seed/demo, `UsuariosPage`, alta manual de insumos.

**Deja el codigo:** no hay layout de import masivo de organigrama/topes.

**Pide la sala:** Fran mandara maestros y tabla area/cargo/correo/tope `[02:13:31]` `[02:15:44]`. HTML: Pendiente de dato.

**Depende de:** archivos que **no estan**.

**Maqueta: no codear.** Bloqueo: Excel/tabla de usuarios y maestros. No borrar BD de prueba desde este plan. Organigrama 18/11 no se reabre. Cuando lleguen archivos, el trabajo es ops (`UsuariosPage` + seed), no un modulo nuevo.

---

## Item #17 - Facturar desde guia: cantidad fija; wizard solo monto/precio

**Entra hoy:** wizard Emitir edita cantidad y precio de lineas.

**Deja el codigo:** sin modo "origen guia".

**Pide la sala:** lo unico editable es el monto; la cantidad se respeta `[50:06]`. Gana Fran sobre "se podria editar todo".

**Depende de:** #2, #22 (precio simbolico), #19 (cantidades sumadas).

**Maqueta:**

1. En `EmitirDocumentoPage`, si `origen=guia`: inputs cantidad `readOnly`; precio/monto editables. Receptor/fechas: no cerrados en sala - dejar editables con default heredado (no bloquear).
2. Back `crearFacturaDesdeGuias`: rechazar si `cantidad` linea != suma guias (tolerancia 1e-6). Precio si puede diferir.
3. No pantalla nueva.

---

## Item #18 - Varias guias a una factura: referencias en cabecera

**Entra hoy:** `DocumentoComercial.referenciaTipo` / `referenciaFolio` / `referenciaFecha` / `referenciaCod` = **una** referencia. NC usa `documentoOrigenId`. `canonical-builder` arma referencia simple.

**Deja el codigo:** no hay N referencias DTE 52 en cabecera ni multi-select de guias.

**Pide la sala:** asociar tres guias a una factura `[17:20]`; referencias a todas `[02:10:15]`; **no** por linea de detalle `[02:10:32]`.

**Depende de:** #2, #19. Mismos receptor/moneda: validar; hueco parcialmente facturadas y limite SII.

**Maqueta:**

1. UI: en `GuiasDespachoPage` (emitidas) seleccion multiple (checkbox DataTable existente) + boton Facturar lote > mismo wizard `#2` con `guiaIds` csv.
2. Persistencia: Json `referenciasDte: [{ tipoDte: 52, folio, fecha }]` en `DocumentoComercial` **o** tabla hija. Cabecera billing: array `referencias` en `canonical-builder` (no campos por linea).
3. Validar mismo `clienteId` / moneda / `constituyeVenta`.
4. Reusar wizard; no grid de detalle por guia.

**Migracion Prisma:** si se agrega Json, va en `prisma/migrations/` cuando se implemente (este documento no corre migrate).

---

## Item #19 - Consolidar lineas multi-guia

**Entra hoy:** lineas factura = array JSON del wizard / OV. Sin merge codigo+nombre.

**Deja el codigo:** N guias = N bloques de lineas repetidas.

**Pide la sala:** sumar mismo material `[02:09:50]`; match codigo y nombre; override por tipeo con alerta `[02:10:43]`. Fran ancla el match fuerte **en recepcion** contra maestro `[02:11:18]`.

**Depende de:** #18, #17. UI override no especificada.

**Maqueta:**

1. Funcion pura `consolidarLineasGuias(lineas[])` en `erp_back` (p. ej. `comercial/guias-factura.util.ts`): clave `codigo|nombre` normalizados; suma cantidades; precio = el de wizard (#17) uniforme o el primero + flag conflicto.
2. Preview en paso 2 del **mismo** `EmitirDocumentoPage` (tabla consolidada). Si codigo igual y nombre distinto: no merge automatico; checkbox "unir por tipeo" + aviso. Quien confirma = el emisor.
3. Recepcion insumos: al mapear articulo contra maestro (`GuiasInsumosRecibidasPage` recepcion) exigir `insumoId` de maestro (ya hay seleccion); no duplicar logica al facturar si la guia nacio interna.
4. Umbral "diferencia minima": **no** fuzzy hasta dato; solo igualdad exacta o override manual.

**Bloqueo UI override:** maqueta minima = checkbox + dos lineas si no confirma. No pantalla extra.

---

## Item #20 - Libro de guias: columna y filtro tipo de traslado

**Entra hoy:** `GuiasDespachoPage` columnas folio, cliente, fecha, monto, estado, relacionados. Recibidas: `tipoTraslado` en auditoria/DTO, no necesariamente columna de grilla principal.

**Deja el codigo:** sin filtro constituye venta / no venta.

**Pide la sala:** columna y filtro dinamico **sin pantalla nueva** `[28:43]` `[29:14]`.

**Depende de:** #3, #4.

**Maqueta:**

1. Columna `tipoTraslado` / `constituyeVenta` en `GuiasDespachoPage` y en la grilla emitidas/recibidas de insumos. `filterType: 'select'` del `DataTable`.
2. Valores: **Constituye venta** / **Traslado no venta** (no inventar interno/externo extra hasta catalogo SII cerrado).
3. Aplicar a emitidas y recibidas.

---

## Item #21 - Codigo articulo no editable; correlativo familia/subfamilia

**Entra hoy:** `UpsertInsumoDto.codigo` obligatorio. Conflicto P2002 si duplica. Familias AF/insumo en `familia-insumo-activo-fijo.util.ts` sin correlativo heredado al articulo.

**Deja el codigo:** el usuario ve y escribe el codigo.

**Pide la sala:** no editar codigo `[34:21]`; ni al crear ver el numero `[34:55]`; familia y subfamilia con correlativo autogenerado heredado al maestro `[37:48]`.

**Depende de:** #8.

**Maqueta:**

1. Tablas familia/subfamilia (las de parametrizacion AF/insumo ya usadas): campo `ultimoCorrelativo` o `SELECT max(codigo)`.
2. `createInsumo`: ignorar `dto.codigo`; generar `FAM-SUB-NNNN` (formato hueco: prefijo hasta confirmar). Update: codigo inmutable.
3. UI: no mostrar el codigo hasta despues de guardar (toast con codigo asignado). Editar familia de un articulo existente: **no** recalcular codigo (hueco de sala).
4. Articulos de prueba duplicados: ops, no job de merge en este item.

---

## Item #22 - Guia constituye venta: monto simbolico; ajuste al liquidar

**Entra hoy:** precio en lineas de GUIA y de FACTURA independientes si se digitara a mano. Sin liquidacion de temporada.

**Deja el codigo:** no hay precio $1 forzado ni documento de ajuste.

**Pide la sala:** cantidad exacta y precio de un peso en el traslado; al liquidar, precio de venta con fee `[22:14]` `[22:44]`. Fran: al facturar se edita monto no cantidad `[50:06]`.

**Depende de:** #4 (partir casos), #17, #5 (no reeditar guia aceptada).

**Maqueta:**

1. **Caso a (constituye venta):** precio default 1 en emision GUIA (warning, editable). Ajuste = **precio en wizard de factura** (#17), no NC ni reeditar guia. No modulo liquidacion de temporada.
2. **Caso b (no venta):** sin Facturar (#4). No mezclar bins internos con liquidacion.
3. No codear NC automatica ni "fin de temporada".

**Bloqueo:** $1 vs 0 vs un peso; fee. Default 1 CLP es suficiente para arrancar el caso a.

---

## Item #23 - AlmaWeb: ventas desde insumos y movimiento de bodega

**Entra hoy:** Ventas = OV + Emitir DTE + libro. Insumos = bodega, guias recibidas, movimientos. No hay "factura de venta" bajo el menu Insumos.

**Deja el codigo:** dos mundos de menu. Guia DTE 52 se emite desde Ventas (y casos insumos packing/devolucion).

**Pide la sala:** en agricola la venta sale del movimiento de bodega / insumos `[23:18]` `[51:03]`. Vision con Agustin; no hay wizard ni estados.

**Depende de:** #2/#3 (Facturar desde guia ya cubre el documento), #10.

**Maqueta: no codear modulo nuevo de ventas-en-insumos.** Bloqueo: diseno con MJ/Agustin. Conservar dos puntos de **guia** (#3). Quien facture en AlmaWeb usa Libro de guias / Emitir existente, no un tercer flujo.

---

## Item #24 - Emisor OC: sin bandeja Aprobaciones; con seguimiento de estados

**Entra hoy:** `resolveCadenaAprobacion` lanza `sin_grupo` si el usuario no tiene cargo en organigrama Compras al enviar. Sidebar: `/compras/aprobaciones` segun `canAccessBandejaModulo` (puede mostrarse con `compras:read`). Listado y `reporte-oc-pendientes` existen.

**Deja el codigo:** sin #16, demo Fran queda bloqueada; no confundir con requisito "OC sin aprobacion".

**Pide la sala:** emisor en eslabon del area, **enviar** a cadena; **no** submenu Aprobaciones; **si** ver pendientes/estados `[01:18:13]`. Escala Cristian = dato #16.

**Depende de:** #9, #16. 18/11 #34 no re-leido.

**Maqueta (parcial):**

1. Guardar borrador OC (`BORRADOR`) con solo `compras:write` / `insumos:write`, **sin** exigir grupo de aprobacion (si el codigo hoy lo pide al guardar, aflojar solo el save, no el envio).
2. **Enviar a aprobacion:** sigue exigiendo cadena; si el emisor no esta en grupo, AdminConcepto / primer grupo activo (regla ROL-1 ya documentada en AGENTS) arma la cadena **sin** poner al emisor como aprobador. No crear entidad "GrupoEmision".
3. Bug solicitante = Fran / Cristian en escala: **no codear** hasta tabla #16.
4. **Validar (prioritario con #16):** emisor sin rol aprobador no ve submenu **Aprobaciones**; si **Ordenes de compra** y **Estado de OC** para pendientes. Solo parche UX si con organigrama correcto la bandeja sigue visible por `compras:read`.

**Bloqueo:** sin organigrama #16 no hay pase P-24. No inventar tabla "GrupoEmision".

---

## Orden sugerido (cuando se implemente; este archivo no implementa)

1. #11 (shell modal) - transversal barato.
2. #7 + #6 (periodo / fechas / sync).
3. #8 + #21 (maestro articulo).
4. #3 + #4 + #20 + #5 (libros y tipo traslado).
5. #2 + #17 + #22a + #18 + #19 (facturar desde guia).
6. #12 (notas cobro UX; gate ya existe).
7. #13 (reporteria OC, sin fusion).
8. #14 (OV export + bug 33).
9. #15 (AF exige OC; sin auto-alta).
10. #9 + #24 (parametrizacion escalas + aflojar save OC) cuando llegue #16.
11. #1 traspaso one-shot de los tres maestros dichos (sin sync).
12. #10 solo con flag de bodega nombrada.
13. **No entrar:** #16, #23 modulo nuevo, fusion #13, espejo #1, bodegas cruzadas.

---

## Modulos que toca

| Modulo | Items |
|---|---|
| `erp_front` shell (`Modal`, `Sidebar`, periodo) | #3, #6, #7, #11 |
| comercial + billing (`EmitirDocumentoPage`, `LibroComercialPage`, `GuiasDespachoPage`, `comercial.service`, `canonical-builder`) | #2, #3, #4, #5, #7, #14, #17, #18, #19, #20, #22 |
| insumos (`insumos.service`, `stock-bodega.util`, maestro, `GuiasInsumosRecibidasPage`) | #3, #5, #6, #8, #10, #19, #21 |
| compras + notas-cobro + aprobaciones | #9, #12, #24 |
| reporteria | #13 |
| activo-fijo | #15 |
| admin / parametrizacion | #1, #9, #16 (ops), #21, #24 |
| Prisma (`DocumentoComercial` refs, `Bodega` flag, correlativo familia) | #10, #18, #21 - solo al implementar |

**Ruta de este plan:** `docs/requerimientos/informe-acuerdos-2026-11-23/plan-integracion.md`

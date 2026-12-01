# Contraste codigo vs casos de uso (reuniones 2026-12-01)

Fecha de lectura: 2026-12-01. Fuentes: [`casos-de-uso.md`](casos-de-uso.md), [`plan-integracion.md`](plan-integracion.md), [`plan-pruebas.md`](plan-pruebas.md). Codigo: `ERP/erp_back`, `ERP/erp_front`.

**Solo contraste.** Sin parche, sin commit, sin implementacion.

Empresa de lectura: **ALMAHUE EXPORT SPA**. Criterios de paquete: sin cadena OV (D4), sin CRUD cotizacion (D11), CU-16 cerrado.

Veredictos:

| Veredicto | Significado |
| :--- | :--- |
| **CONSERVAR** | El comportamiento actual cumple el CU o debe mantenerse tal cual (incluye cerrados). |
| **CAMBIAR** | La pieza es el lugar correcto del encaje pero hoy no cumple; hay que ajustarla para el CU. |
| **NO USAR PARA ESTE CASO** | No usar esta pieza como solucion del CU (legacy, atajo invalido o fuera de alcance). |

---

## Ventas, Emitir DTE y libro

### `ERP/erp_back/src/modules/comercial/comercial.service.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-01, CU-02, CU-03, CU-15, CU-25 (indirecto) |
| **Por que** | Persistencia y reglas de documento estan bien (`mapDoc` incluye `lineas`), pero libro filtra por emisor y la emision NC/anulacion depende de totales y billing. |
| **Hace hoy** | `getDocumentos` con `libro: true` limita a `creadoPorId = user.sub` salvo `isAdminAlmahueLocalEmail`; `getDocumento` devuelve lineas completas. Emision NC pasa validaciones de total y gateway. |
| **Deberia para el caso** | Admin operativo (MJ) ve todo el libro por tenant sin atar a un email seed; NC/anulacion con total coherente y lineas alineadas a factura origen; vencimiento desde plazo cliente si se modela en ficha. |

### `ERP/erp_back/src/modules/comercial/comercial.controller.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-03 |
| **Por que** | Expone las mismas opciones de listado que el servicio; sin contrato "admin ve todos" el front no puede cumplir CU-03. |
| **Hace hoy** | Delega en `getDocumentos` / `getDocumento` con permisos comercial estandar. |
| **Deberia para el caso** | Contrato alineado a rol administrador de empresa (no solo cuenta demo local). |

### `ERP/erp_back/src/modules/comercial/nc-nd-referencia.util.ts` (y util NC en servicio)

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-01, CU-02 |
| **Por que** | Reglas CodRef y totales NC son el nucleo del error de sala (folio 84, montos 2/3). |
| **Hace hoy** | Valida coherencia NC vs factura origen; rechazos llegan al front como error de facturador. |
| **Deberia para el caso** | Anulacion total con total y lineas heredadas sin contradiccion; mensaje distinguible ERP vs gateway. |

### `ERP/erp_back/src/modules/comercial/linea-detalle-dte.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-01 |
| **Por que** | Lineas servicio y texto editable en NC referenciada dependen del shape normalizado de linea. |
| **Hace hoy** | Normaliza detalle DTE por tipo de linea. |
| **Deberia para el caso** | Permitir edicion de texto en servicios en flujo anulacion/NC cuando la sala lo pide. |

### `ERP/erp_front/src/features/comercial/ComercialPages.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-01, CU-02, CU-03 |
| **Por que** | Libro usa `veTodosUsuariosLibro = isAdminAlmahueLocalEmail`; MJ admin no ve emisiones de Fran. Anulacion usa `getDocumento` + `seedLineasNcRebaja` pero la sala reporto flujos sin lineas. |
| **Hace hoy** | `openAnulacion` carga detalle y si hay lineas las siembra; emision NC de anulacion con CodRef 1 exige lineas en factura. |
| **Deberia para el caso** | MJ (rol admin) ve libro completo; anulacion y correccion operativa sin reingreso manual cuando hay factura referencia. |

### `ERP/erp_front/src/features/comercial/EmitirDocumentoPage.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-01, CU-15, CU-25 (demo) |
| **Por que** | Wizard NC: `applyOrigenErp` copia lineas solo si `orig.lineas?.length`; lista `docsOrigen` viene de `getDocumentos()` sin garantia de uso en todos los pasos CodRef. Vencimiento manual. |
| **Hace hoy** | Al elegir origen ERP copia receptor, referencia SII y `setItems` desde lineas del doc en memoria; `fechaVencimiento` no se deriva del plazo cliente. |
| **Deberia para el caso** | Siempre precargar lineas/totales al referenciar factura; vencimiento = emision + plazo de ficha cliente; en QA fechar fecha del dia salvo caso documentado. |

### `ERP/erp_front/src/features/comercial/emitir-ov-helpers.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-01, CU-02 |
| **Por que** | Helpers `seedLineasNcRebaja`, `lineasNcDesdeFactura`, `docsOrigenNcNd` son el puente lista > items; la sala vio vacios en Emitir y en anulacion rapida. |
| **Hace hoy** | Filtra origenes NC/ND validos; convierte lineas factura a grilla NC; specs cubren casos felices. |
| **Deberia para el caso** | Mismo criterio de precarga en Emitir, libro y CodRef 1/2/3; lineas servicio editables cuando aplique. |

### `ERP/erp_front/src/lib/adminRol.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-03 |
| **Por que** | `isAdminAlmahueLocalEmail` es el unico bypass de filtro libro en front y back; invalido para MJ administradora operativa. |
| **Hace hoy** | Define `ADMIN_ROL_ID`, emails protegidos y helper que solo libera libro a `admin@almahue.local`. |
| **Deberia para el caso** | Criterio "ve todo libro ventas" por rol/permiso de empresa acordado, manteniendo `empresaId`. |

### `ERP/erp_front/src/features/comercial/dte-emit-error.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-02 |
| **Por que** | Mensaje generico "facturador rechazo" bloqueo operativo de Fran. |
| **Hace hoy** | Mapea errores de emision a textos UI. |
| **Deberia para el caso** | Mensaje accionable (monto, XML, referencia) sin cerrar correccion cuando el dato ERP es corregible. |

---

## Billing / XML (encaje; sin emitir en este paso)

### `ERP/erp_back/src/modules/billing/canonical-builder.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-23, CU-24, CU-26 |
| **Por que** | Mapeo emisor, observaciones y tipo despacho incompleto vs acuerdo GoSocket 12-01. |
| **Hace hoy** | Arma payload canonico; `guiaIndTraslado` y datos empresa parcialmente cableados. |
| **Deberia para el caso** | Tipo despacho SII correcto; nodo personalizado Observaciones; giro y razon social del `empresaId` activo. |

### `ERP/erp_back/src/modules/billing/billing-gateway.client.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CONSERVAR** |
| **CU** | CU-02 (transporte) |
| **Por que** | Cliente HTTP del gateway sigue siendo el canal correcto; el gap de sala es total/mensaje, no reemplazar el cliente. |
| **Hace hoy** | Llama billing-gateway / stub segun env. |
| **Deberia para el caso** | Sin cambio de responsabilidad; consumir respuestas ya interpretadas arriba (comercial + dte-emit-error). |

### `ERP/erp_back/src/modules/billing/guia-resolucion-154.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-23 |
| **Por que** | Transporte obligatorio y PDF recuadro dependen de indicador traslado 2 o 3. |
| **Hace hoy** | Valida y construye bloque transporte segun `guiaIndTraslado`. |
| **Deberia para el caso** | ERP envia tipo despacho alineado a regla SII/Jasper GoSocket. |

### Scripts `ERP/qa-tmp-emit*.mjs` y QA local

| | |
| :--- | :--- |
| **Veredicto** | **NO USAR PARA ESTE CASO** |
| **CU** | CU-25 |
| **Por que** | CU-25 es checklist de proceso/demo, no sustituto de producto; scripts permiten fechas antiguas. |
| **Hace hoy** | Emisiones de prueba con fechas arbitrarias. |
| **Deberia para el caso** | Gate en checklists/skills QA, no como unico arreglo en codigo productivo (opcional advertencia en Emitir demo). |

---

## Compras, libro y OC

### `ERP/erp_back/src/modules/compras/compras.service.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-04, CU-06, CU-07, CU-09, CU-10, CU-16 (verificar), CU-20 |
| **Por que** | Edicion OC aprobada solo re-cadena si cambia neto; cadena desde organigrama; normaliza lineas AF. Reglas CU-16 (asociar solo Compras) y contabilizar sin asociar **se conservan como negocio**. |
| **Hace hoy** | `updateOrden` con `montoCambia` > `PENDIENTE_APROBACION`; `activoFijoFamiliaId` en JSON lineas; `resolveCadenaAprobacion`. |
| **Deberia para el caso** | Flujo edicion con diff y un VB; tipo AF persistente; cadena hasta Gerencia General sobre tope; comentario en linea en JSON. |

### `ERP/erp_front/src/features/compras/ComprasPages.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-04, CU-05 |
| **Por que** | Libro de compras mezcla badges; bandeja tiene paso en titulo modal pero detalle incompleto. |
| **Hace hoy** | `RegistroCompraPage` con Sin asociar / Pendiente contabilizar; titulo modal bandeja incluye "paso N de M" en algunos ramos. |
| **Deberia para el caso** | Filtros o vistas separadas asociacion vs contabilizacion; detalle pendiente con paso activo legible. |

### `ERP/erp_front/src/features/compras/OcAprobacionDetalleContent.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-05 |
| **Por que** | `ApprovalChainFlowPanel` se monta sin `pasoActual` ni `bandejaEstado` (a diferencia de la grilla). |
| **Hace hoy** | Muestra cadena estatica con solicitante y monto; insumos en tabla. |
| **Deberia para el caso** | Misma semantica que timeline de OC aprobada: paso N de M y aprobador activo en pendientes. |

### `ERP/erp_front/src/components/aprobaciones/ApprovalChainVisual.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** (reutilizar, no duplicar) |
| **CU** | CU-05, CU-18 (etiquetas) |
| **Por que** | Ya expone `inferPasoActual` y estados PENDIENTE; falta cableado en detalle OC. |
| **Hace hoy** | Panel y timeline con logica de paso actual cuando reciben props completas. |
| **Deberia para el caso** | Un solo componente con props de bandeja en `OcAprobacionDetalleContent` y etiquetas de rol en preview OC. |

### `ERP/erp_front/src/features/compras/OrdenCompraWizardPage.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-07, CU-08, CU-09, CU-11, CU-18 |
| **Por que** | Sala vio tipo AF que no persiste; fecha default calendario; combo multi-grupo mejorable. |
| **Hace hoy** | Ramas `ACTIVO_FIJO`, preview cadena, `destinatarioUsuarioId` / `ramaDocumentoId`. |
| **Deberia para el caso** | AF estable al guardar; familia/subfamilia sin CC/elemento; comentario linea; fecha inicial periodo shell; etiquetas jefatura en combo. |

### `ERP/erp_front/src/features/compras/compras-oc-helpers.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-11 |
| **Por que** | `emptyOcForm()` fija `fecha: new Date().toISOString().slice(0, 10)`. |
| **Hace hoy** | Plantilla nueva OC con fecha del dia calendario. |
| **Deberia para el caso** | Fecha inicial coherente con periodo contable (`useFechaInicialFormulario` o equivalente). |

### `ERP/erp_front/src/features/compras/oc-cadena-flow-visual.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-10, CU-18, CU-20 |
| **Por que** | Presentacion de cadena debe reflejar organigrama y topes correctos (entrada de datos del motor). |
| **Hace hoy** | Arma visual desde snapshot de cadena en OC. |
| **Deberia para el caso** | Mostrar Gerencia General cuando el motor escale; nombres de rol en multi-grupo. |

### `ERP/erp_front/src/features/compras/asociar-oc-registro.util.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CONSERVAR** |
| **CU** | CU-04, CU-16 |
| **Por que** | Reglas de matching OC/registro y mensajes "ir a Compras" estan alineadas a MJ; el gap es UI de filtros, no esta util. |
| **Hace hoy** | Valida proveedor, monto, OC no aprobada destacada, referencia interna. |
| **Deberia para el caso** | Mantener; solo exponer mejor estados en listado (ComprasPages). |

---

## Aprobaciones y organigrama

### `ERP/erp_back/src/modules/aprobaciones/approval-engine.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-10, CU-20, CU-06 (politica monto vs diff) |
| **Por que** | `buildCadenaDesdeGrupo` / `montoEntraEnCadena` no subieron a Gerencia General en prueba 8M/9M. |
| **Hace hoy** | Construye cadena por grupo, topes y pool de usuarios; corta escalamiento segun reglas actuales. |
| **Deberia para el caso** | Monto sobre tope intermedio incluye nodo Gerencia General; un paso VB para edicion OC sin re-cadena completa salvo politica monto. |

### `ERP/erp_back/src/modules/aprobaciones/cadena-organigrama.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-10, CU-18, CU-20 |
| **Por que** | Resolucion de rama y destinatario al enviar OC debe respetar organigrama sync y multi-grupo. |
| **Hace hoy** | Resuelve cadena desde titular, rama documento y destinatario. |
| **Deberia para el caso** | Sin aprobadores fuera de escala (Christian Medina en sala); rama elegida visible para Fran multi-grupo. |

### `ERP/erp_back/src/modules/admin/organigrama-sync.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-10, CU-17, CU-19, CU-20 |
| **Por que** | Datos y sync de ramas/topos alimentan el motor; sala reporta GG ausente en escala. |
| **Hace hoy** | Sincroniza estructura jerarquica y escalas con BD. |
| **Deberia para el caso** | Gerencia General y topes vigentes reflejados en cadena calculada. |

### `ERP/erp_back/src/modules/auth/pin-aprobacion.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CONSERVAR** |
| **CU** | CU-05, CU-06 |
| **Por que** | PIN sigue siendo el mecanismo de visado OC; CU-06 pide un VB, no eliminar PIN. |
| **Hace hoy** | Valida PIN en aprobaciones Compras. |
| **Deberia para el caso** | Mismo mecanismo en bandeja de edicion OC (nuevo estado), un solo paso. |

### `ERP/erp_back/src/modules/admin/admin.controller.ts` (`workflows-admin`)

| | |
| :--- | :--- |
| **Veredicto** | **NO USAR PARA ESTE CASO** |
| **CU** | CU-05, CU-10, CU-17 a CU-20 |
| **Por que** | Legacy DK-G8; plan fija motor `approval-engine` + organigrama, no workflows-admin. |
| **Hace hoy** | CRUD workflows-admin. |
| **Deberia para el caso** | No cablear cadena OC ni escalas desde aqui. |

### `ERP/erp_front/src/features/admin/OrganigramaPage.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-19, CU-22 |
| **Por que** | UX jerarquia y traspaso: traspaso OK, filtro plano mezcla areas. |
| **Hace hoy** | Monta organigrama y `TraspasarOtraEmpresaButton`. |
| **Deberia para el caso** | Subareas bajo padre; conservar traspaso explicito. |

### `ERP/erp_front/src/features/admin/EsquemaRamasAprobacion.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-19 |
| **Por que** | Arbol por `padreRamaId` existe pero filtro de sala mostro listado plano. |
| **Hace hoy** | Filtros por modulo y nodos de rama. |
| **Deberia para el caso** | Vista jerarquica o filtro que agrupe subareas sin borrar el arbol. |

### `ERP/erp_front/src/features/admin/UsuariosPage.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-17 |
| **Por que** | Falta bloque escalas activas, tope y siguientes aprobadores en edicion usuario. |
| **Hace hoy** | Topes por eslabon en lectura; preview cadena solo en wizard OC. |
| **Deberia para el caso** | Bloque en ficha usuario con escalas, tope y siguientes; selector si multi-escala. |

---

## Activo fijo

### `ERP/erp_back/src/modules/activo-fijo/activo-fijo.service.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-07 |
| **Por que** | Alta AF filtra OC aprobadas con linea AF; sala no vio OC tras guardar tipo incorrecto en wizard. |
| **Hace hoy** | Lista origenes OC segun tipo y estado. |
| **Deberia para el caso** | OC `APROBADO` con linea `ACTIVO_FIJO` y familia visible para asociar factura y alta. |

### `ERP/erp_front/src/features/activo-fijo/AltaActivoFijoDialog.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-07 |
| **Por que** | Depende de datos OC consistentes desde Compras/Insumos. |
| **Hace hoy** | Selector de OC origen con filtro AF. |
| **Deberia para el caso** | Mostrar OC de sala una vez persistencia wizard corregida. |

---

## Contratistas e ingreso diario

### `ERP/erp_front/src/features/contratistas/IngresoLaborDiarioPage.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-12, CU-13, CU-14 |
| **Por que** | `TARIFA_FORM_KEYS` incluye `fecha` y recalcula `precioUnitario`; temporada fuera del set y se pierde en efectos colaterales. |
| **Hace hoy** | Al cambiar fecha/contratista/labor pisa precio con tarifa vigente; validacion periodo en guardado. |
| **Deberia para el caso** | Conservar temporada y precio manual salvo recalculo explicito; bloquear fechas fuera del mes del header en todos los entrypoints. |

### `ERP/erp_back/src/modules/contratistas/contratistas.service.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-14 |
| **Por que** | Guardado individual valida periodo; generacion masiva/proforma puede divergir. |
| **Hace hoy** | Reglas de cierre y periodo en operaciones principales. |
| **Deberia para el caso** | Misma regla de mes contable en ingreso, preview y batch proforma. |

### `ERP/erp_front/src/features/contratistas/ProformasContratistaNivel1Page.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CONSERVAR** |
| **CU** | CU-16 |
| **Por que** | Comentario CHK-01: asociacion factura eliminada de proformas; flujo manda a Compras. MJ confirmo cerrado. |
| **Hace hoy** | Subtitulo y textos dirigen asociacion al Libro de Compras; sin modal asociar en proforma. |
| **Deberia para el caso** | Sin regresion; verificacion negativa P-16. |

### `ERP/erp_back/src/modules/contratistas/solicitud-reversa-edicion.service.ts`

| | |
| :--- | :--- |
| **Veredicto** | **NO USAR PARA ESTE CASO** |
| **CU** | CU-06 |
| **Por que** | Patron diff + un VB es referencia de diseno para Contratistas, no sustituto de cablear el mismo servicio a OC sin flujo propio. |
| **Hace hoy** | Solicitudes de edicion con diff en modulo contratistas. |
| **Deberia para el caso** | Inspirar estado/bandeja OC edicion; implementacion en `compras` + `aprobaciones`, no import directo como solucion. |

### `ERP/erp_front/src/services/mock/api.ts`

| | |
| :--- | :--- |
| **Veredicto** | **NO USAR PARA ESTE CASO** |
| **CU** | Todos los CU de producto |
| **Por que** | Flujos de sala se validan contra API real (`api.ts` real); mock no acredita P-01 a P-26. |
| **Hace hoy** | Simula datos y aprobaciones para desarrollo. |
| **Deberia para el caso** | No contrastar ni probar casos 12-01 solo contra mock. |

---

## Ficha contraparte y vencimiento

### `ERP/erp_front/src/components/ficha/FichaContraparteModal.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-15 |
| **Por que** | Cliente: credito sin `condicionPagoDias` en ficha; proveedor si tiene dias. |
| **Hace hoy** | Muestra condicion NETO para proveedor; cliente sin dias estructurados igual que proveedor. |
| **Deberia para el caso** | Plazo en dias en ficha cliente (modelo + UI) para derivar vencimiento en ventas. |

### `ERP/erp_back/src/modules/ficha/ficha-contraparte.util.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-15 |
| **Por que** | Persistencia cliente debe alinear con OC compras (proveedor ya hereda dias en wizard). |
| **Hace hoy** | Normaliza ficha proveedor/cliente. |
| **Deberia para el caso** | Exponer plazo cliente al modulo comercial/emitir. |

---

## Admin: VB reapertura y traspaso

### `ERP/erp_back/src/auth/vb-reapertura.util.ts` + `solicitud-reapertura-modulo.service.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-21 |
| **Por que** | Empresa tiene un solo `vbReaperturaInsumosUsuarioId` / `vbReaperturaActivoFijoUsuarioId`. |
| **Hace hoy** | Un designado por modulo para solicitar/aprobar reapertura. |
| **Deberia para el caso** | Lista encargado de area y jefe (hasta dos personas) con permiso abrir/cerrar mes modulo. |

### `ERP/erp_front/src/pages/admin/VbReversaParamPage.tsx` (o equivalente VB reapertura)

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** |
| **CU** | CU-21 |
| **Por que** | UI parametrizacion refleja campos single-user en Prisma. |
| **Hace hoy** | Selector de un usuario por modulo. |
| **Deberia para el caso** | Lista editable de designados. |

### `ERP/erp_front/src/features/parametrizacion/TraspasarOtraEmpresaButton.tsx` + `TraspasarOtraEmpresaModal.tsx`

| | |
| :--- | :--- |
| **Veredicto** | **CONSERVAR** |
| **CU** | CU-22 |
| **Por que** | Accion explicita con preview ya montada en F1 (organigrama, catalogos); sin sync silencioso. |
| **Hace hoy** | Boton + modal traspaso cross-tenant por `pantallaId`. |
| **Deberia para el caso** | Mantener; eventual icono de presencia en otras empresas si falta en alguna pantalla puntual. |

---

## Hooks de periodo

### `ERP/erp_front/src/hooks/useFechaInicialFormulario.ts` + `lib/periodo-trabajo.ts`

| | |
| :--- | :--- |
| **Veredicto** | **CAMBIAR** (reutilizar en OC) |
| **CU** | CU-11, CU-14 |
| **Por que** | Contratistas ya alinean fecha a periodo; OC no usa el hook. |
| **Hace hoy** | Fecha inicial acorde a periodo en modulos que lo importan. |
| **Deberia para el caso** | Misma regla en `emptyOcForm` / wizard OC y mensajes al cambiar periodo en shell. |

---

## Cadena OV y cotizacion (fuera de paquete)

### Cualquier resto de `AprobacionOv` / `/comercial/aprobaciones`

| | |
| :--- | :--- |
| **Veredicto** | **NO USAR PARA ESTE CASO** |
| **CU** | Ninguno 12-01 (D4) |
| **Por que** | Paquete excluye reabrir cadena OV. |
| **Hace hoy** | No aparece en codigo activo de aprobaciones ventas. |
| **Deberia para el caso** | No restaurar para cubrir CU de ventas 12-01. |

### Menu / redirect cotizacion > OC

| | |
| :--- | :--- |
| **Veredicto** | **CONSERVAR** |
| **CU** | Ninguno (D11) |
| **Por que** | No hay CRUD cotizaciones en front actual; OC es documento de arranque. |
| **Hace hoy** | Rutas cotizaciones redirigen o ausentes. |
| **Deberia para el caso** | Mantener; no usar cotizacion para resolver CU compras de esta reunion. |

---

## Resumen de veredictos por pieza

| Veredicto | Cantidad |
| :--- | :---: |
| **CONSERVAR** | **6** |
| **CAMBIAR** | **32** |
| **NO USAR PARA ESTE CASO** | **6** |
| **Total piezas** | **44** |

Detalle CONSERVAR (6): `billing-gateway.client.ts`, `asociar-oc-registro.util.ts`, `pin-aprobacion.ts`, `ProformasContratistaNivel1Page.tsx`, `TraspasarOtraEmpresaButton` + Modal, redirect cotizacion / OC (D11).

Detalle NO USAR (6): `workflows-admin`, `solicitud-reversa-edicion.service` como solucion directa CU-06, `services/mock/api.ts`, scripts `qa-tmp-emit*`, `AprobacionOv` / bandeja OV, criterio unico `isAdminAlmahueLocalEmail` como definicion de admin (corregir en piezas CAMBIAR `adminRol` + comercial).

---

## Mapa rapido CU > piezas principales (lectura cruzada)

| CU | Piezas con veredicto CAMBIAR dominante |
| :---: | :--- |
| 01 | EmitirDocumentoPage, emitir-ov-helpers, ComercialPages, linea-detalle-dte, nc-nd util |
| 02 | comercial.service, nc-nd util, dte-emit-error, emitir-ov-helpers |
| 03 | adminRol, comercial.service, ComercialPages |
| 04 | ComprasPages (CONSERVAR util asociar) |
| 05 | OcAprobacionDetalleContent, ApprovalChainVisual |
| 06 | compras.service, approval-engine (politica VB) |
| 07-09 | OrdenCompraWizardPage, compras.service, activo-fijo |
| 10, 20 | approval-engine, cadena-organigrama, organigrama-sync, oc-cadena-flow-visual |
| 11 | compras-oc-helpers, useFechaInicialFormulario |
| 12-14 | IngresoLaborDiarioPage, contratistas.service |
| 15 | FichaContraparteModal, ficha-contraparte.util, EmitirDocumentoPage |
| 16 | **CONSERVAR** ProformasContratistaNivel1Page |
| 17-19 | UsuariosPage, EsquemaRamasAprobacion, OrganigramaPage, organigrama-sync |
| 18 | OrdenCompraWizardPage, cadena-organigrama |
| 21 | vb-reapertura, VbReversaParamPage |
| 22 | **CONSERVAR** TraspasarOtraEmpresa |
| 23-26 | canonical-builder, guia-resolucion-154 |

---

**Ruta:** `docs/requerimientos/reuniones-2026-12-01/contraste-codigo.md`

**Recuento:** CONSERVAR **6** · CAMBIAR **32** · NO USAR PARA ESTE CASO **6**
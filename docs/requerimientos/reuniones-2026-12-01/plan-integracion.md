# Plan de integracion: reuniones 2026-12-01

Fecha: 2026-12-01. Fuente de casos: [`casos-de-uso.md`](casos-de-uso.md) (CU-01 a CU-26). Cruce sala/logs: [`docs/reuniones/analisis/cruce-logs-2026-12-01.md`](../../reuniones/analisis/cruce-logs-2026-12-01.md).

Este documento enlaza cada CU con el flujo **as-is** del codigo (`ERP/erp_back`, `ERP/erp_front`). **No implementa**, no commitea, no emite DTE productivo ni corre `prisma migrate deploy`.

Empresa de lectura: **ALMAHUE EXPORT SPA**. Local: front `http://localhost:5174`, API `http://localhost:3001/api/v1`.

## Criterios de producto (fijos en este paquete)

| Criterio | Significado en encaje |
| :--- | :--- |
| **Un VB con diff al editar OC aprobada** | Un solo paso de aprobacion de la edicion; bandeja muestra que cambio. No doble permiso (editar y luego volver a aprobar todo). No re-cadena completa salvo cambio de monto ya contemplado hoy. |
| **Sin cadena OV** | Ventas / OV sigue sin `AprobacionOv` ni bandeja comercial de cadena (D4). CU de ventas no reabren aprobaciones en OV. |
| **Sin CRUD cotizacion** | Arranque de compras sigue siendo OC; cotizacion solo referencia en cabecera (D11). |
| **UI C1-C10** | Pantallas tocadas deben seguir `almahue-diseno`: sin bajada en `PageHeader`, consulta modal `wide`, cabecera `FichaCampos`, lineas `FichaItemsTable`, historial fuera de ficha (C10). Orden F0 > F1 parametrizacion > Contratistas > Compras > Ventas segun plan 12-01. |

**Motor de aprobaciones OC:** `approval-engine.ts`, `cadena-organigrama.ts`, `organigrama-sync.ts`. **No** `workflows-admin`.

---

## Ancla tecnica: piezas por dominio

| Dominio | Backend (Nest) | Frontend (React) | Persistencia / notas |
| :--- | :--- | :--- | :--- |
| Ventas DTE / libro | `modules/comercial/comercial.service.ts`, `comercial.controller.ts`, `nc-nd-referencia.util.ts`, `linea-detalle-dte.ts` | `features/comercial/ComercialPages.tsx` (libro), `EmitirDocumentoPage.tsx`, `emitir-ov-helpers.ts` | `DocumentoComercial`, tenant `empresaId` |
| Billing / XML | `modules/billing/canonical-builder.ts`, `billing-gateway.client.ts`, `guia-resolucion-154.ts` | `dte-emit-error.ts`, payload en comercial | Fuera de implementacion en este paso; solo encaje |
| Compras OC / bandeja | `modules/compras/compras.service.ts`, `compras.controller.ts` | `OrdenCompraWizardPage.tsx`, `ComprasPages.tsx` (OC + bandeja + libro), `OcAprobacionDetalleContent.tsx`, `compras-oc-helpers.ts`, `oc-cadena-flow-visual.ts` | `OrdenCompra` (+ JSON `lineas`, cadena en `aprobacionCadena`) |
| Libro compras | `compras.service.ts` (registros, match, asociar) | `ComprasPages.tsx` > `RegistroCompraPage` | `RegistroCompra`, badges Sin asociar / Pendiente contabilizar |
| Aprobaciones | `modules/aprobaciones/*`, `auth/pin-aprobacion.ts` | `ApprovalChainVisual.tsx`, `ApprovalChainTimeline`, `lib/approvalEngine.ts` | Solo Compras OC (y analogos insumos/NCB ya cableados) |
| Activo fijo | `modules/activo-fijo/activo-fijo.service.ts`, `acuerdos/reglas-sala.ts` | `AltaActivoFijoDialog.tsx`, `ActivoFijoPages.tsx` | `ActivoFijo`, OC `tipo === ACTIVO_FIJO` |
| Contratistas | `modules/contratistas/contratistas.service.ts` | `IngresoLaborDiarioPage.tsx`, `ProformasContratistaNivel1Page.tsx` | Ingreso diario, temporada en servicio |
| Ficha contraparte | `modules/ficha/ficha-contraparte.util.ts` | `FichaContraparteModal.tsx`, catalogos clientes/proveedores | Cliente sin `condicionPagoDias` en Prisma; proveedor si |
| Admin organigrama | `modules/admin/admin.service.ts`, `organigrama-sync.ts` | `OrganigramaPage.tsx`, `EsquemaRamasAprobacion.tsx`, `UsuariosPage.tsx` | `RamaJerarquica`, `CargoJerarquico`, escalas |
| VB reapertura | `auth/vb-reapertura.util.ts`, `solicitud-reapertura-modulo.service.ts` | `VbReversaParamPage.tsx`, `BandejaReaperturaMes.tsx` | Campos single-user en `Empresa` |
| Traspaso parametrizacion | endpoints admin/catalogos | `TraspasarOtraEmpresaButton`, `traspasar-otra-empresa.util.ts` | Accion explicita cross-tenant |

---

## Ventas, Emitir DTE y libro

### CU-01. NC: cargar lineas de la factura referenciada

| | |
| :--- | :--- |
| **Entra hoy** | Ventas > Emitir DTE (`EmitirDocumentoPage.tsx`): paso NC/ND, `SearchableSelect` documento origen ERP. Libro ventas > anular / corregir (`ComercialPages.tsx` modal anulacion). |
| **Deja el codigo** | `applyOrigenErp` copia receptor, referencia SII y, si `orig.lineas.length`, hace `setItems` via `docLineasToEmitirItems`. Libro: `openAnulacion` carga detalle con `getDocumento` y `seedLineasNcRebaja(doc.lineas)`; CodRef 1 usa `lineasNcDesdeFactura`. Validacion emision exige al menos un item activo (`itemsParaCorreccion`). |
| **Pide la sala** | Al elegir factura referencia (anulacion servicio factura 84), precargar lineas y totales; anulacion total sin reingreso manual; editar texto en lineas servicio cuando aplique. |
| **Depende de** | CU-02 (misma NC), CU-25 (fechas sandbox si se re-prueba). API debe devolver `lineas` completas en `getDocumento` / listado origen. |

**Encaje:** revisar si el origen en lista (`docsOrigen`) trae lineas incompletas o facturas solo con cabecera; alinear Emitir y Libro (CodRef 1/2/3) para mismo criterio de precarga. UI items: `FichaItemsTable` en consulta/paso 2 (C4). **Modulos:** `comercial` (back/front).

### CU-02. Anular DTE: rechazo facturador y error de total

| | |
| :--- | :--- |
| **Entra hoy** | Libro ventas > acciones anulacion > `emitirNcAnulacion` > `api.createDocumento` + emision billing. Logs en cruce 12-01. |
| **Deja el codigo** | Reglas NC total vs factura (`ncIgualaOSuperaFactura`), IVA heredado en CodRef 1, mensajes facturador en front (`dte-emit-error.ts`). Emision pasa por `comercial.service` + `billing-gateway`. |
| **Pide la sala** | NC de anulacion con total coherente; sandbox aceptado o mensaje accionable; no bloquear correccion operativa. |
| **Depende de** | CU-01 (lineas), CU-25/CU-23-CU-26 si el rechazo es XML (fuera de parche ERP puro). |

**Encaje:** distinguir error de monto ERP vs respuesta gateway; no mezclar con contabilizacion. **Modulos:** `comercial`, `billing` (lectura solo).

### CU-03. Administrador ve DTE de otros usuarios

| | |
| :--- | :--- |
| **Entra hoy** | Ventas > Libro de ventas (`ComercialPages.tsx`); query `api.getDocumentos({ libro: true })`. |
| **Deja el codigo** | Back: `getDocumentos` con `libro` filtra por `creadoPorId` salvo `isAdminAlmahueLocalEmail` (solo `admin@almahue.local`). Front: `veTodosUsuariosLibro = isAdminAlmahueLocalEmail(user?.email)`; MJ con rol administrador operativo queda en rama "solo propios". |
| **Pide la sala** | Rol admin (MJ) ve todos los documentos de la empresa; se mantiene `empresaId`. |
| **Depende de** | Permisos JWT / `adminRol.ts`, alineado con CU-ORG de paquetes 11-2026 (administrador operativo, no solo email seed). |

**Encaje:** ampliar criterio "ve todo libro" mas alla del email local; opcional filtro por emisor para admin. UI: filtro en `filterBarExtra` (C3), sin bajada en titulo. **Modulos:** `comercial`, `auth` (tenant/permisos), `lib/adminRol.ts`.

---

## Compras, libro y asociaciones

### CU-04. Libro compras: asociacion vs contabilizacion

| | |
| :--- | :--- |
| **Entra hoy** | Compras > Libro de compras (`RegistroCompraPage` en `ComprasPages.tsx`). Filtro periodo con `usePeriodoVista(true)` (todos los meses por defecto). |
| **Deja el codigo** | Estado contable: badge `Pendiente contabilizar` vs contabilizada. Vinculo OC/proforma: badges `Sin asociar`, OC multiples, `ocNoAprobada`. Un solo listado mezcla "falta asociar" y "falta contabilizar". |
| **Pide la sala** | Dos vistas o filtros claros: pendiente asociacion vs pendiente contabilizacion (hay facturas contabilizables sin asociar). |
| **Depende de** | CU-16 (asociacion proforma solo Compras), recepcion GoSocket. |

**Encaje:** semantica de estado en UI (dos badges o tabs bajo mismo `PageHeader` C1); no cambiar regla de negocio de contabilizar sin OC aprobada. **Modulos:** `compras` (front libro; back `RegistroCompra`).

### CU-05. Detalle aprobacion: paso actual de la cadena

| | |
| :--- | :--- |
| **Entra hoy** | Compras > Bandeja aprobaciones > detalle modal (`OcAprobacionDetalleContent`). Lista usa `ApprovalChainTimeline` con `pasoActual`. |
| **Deja el codigo** | Titulo modal incluye "paso N de M" cuando hay `aprobacionPasosTotal`. `ApprovalChainFlowPanel` en detalle **no** recibe `pasoActual` ni `bandejaEstado` (a diferencia de `buildApprovalTimelineSteps` en grilla). En aprobados, snapshot con checks se ve mejor. |
| **Pide la sala** | En pendientes: paso N de M y aprobador activo; misma legibilidad que OC ya aprobada. |
| **Depende de** | CU-10, CU-20 (cadena correcta), datos `aprobacionPasoActual` en OC. |

**Encaje:** reutilizar logica de timeline (`inferPasoActual`) en panel de detalle C4; no segundo modal. **Modulos:** `compras` (bandeja), `components/aprobaciones`.

### CU-06. Editar OC aprobada: un VB con diff

| | |
| :--- | :--- |
| **Entra hoy** | Compras / Insumos > wizard OC (`OrdenCompraWizardPage.tsx`) > Guardar en OC `APROBADO`. Back: `updateOrden` + `assertOcEditable`. |
| **Deja el codigo** | Creador o `esAdminEdicionOc` puede editar `APROBADO` sin diff. Solo si **cambia el neto** (`montoCambia`) vuelve a `PENDIENTE_APROBACION` y re-cadena completa. Cambios de lineas, proveedor, AF sin alza de monto quedan guardados directo. Patron diff existe en Contratistas (`solicitud-reversa-edicion.service.ts`), no en OC. |
| **Pide la sala** | Al editar OC aprobada: solicitar aprobacion de edicion con **diff visible**; **un** VB (Fran/MJ); no doble carga. |
| **Depende de** | CU-05 (bandeja), motor aprobaciones (un paso, no `buildCadenaDesdeGrupo` completo), CU-07-CU-09 si el diff incluye lineas AF. |

**Encaje:** nuevo estado o subflujo `edicion pendiente` + bandeja tipo solicitud con diff; **no** segundo permiso de edicion en UI. Criterio PM: un solo VB. **Modulos:** `compras`, `aprobaciones`, posible reutilizacion patron `contratistas` (solo diseno de flujo).

### CU-07. Linea OC activo fijo: persistir y alta AF

| | |
| :--- | :--- |
| **Entra hoy** | Wizard OC tipo `ACTIVO_FIJO` (`OrdenCompraWizardPage.tsx`); Activo fijo > Alta (`AltaActivoFijoDialog.tsx`). |
| **Deja el codigo** | Back normaliza `activoFijoFamiliaId` / `activoFijoSubfamiliaId` en `lineas` JSON. Front filtra OC `ACTIVO_FIJO` + estados aprobados para origen AF. Sala reporta tipo que no persiste y OC no visible (posible bug tipo cabecera vs linea o reload form). |
| **Pide la sala** | Persistir tipo AF; listar OC aprobadas con linea AF para asociar factura y generar activo. |
| **Depende de** | CU-08 (campos linea), CU-04 (factura), modulo AF parametrizacion familias. |

**Modulos:** `compras`, `activo-fijo`, `insumos` (OC bodega si comparte wizard).

### CU-08. OC linea AF: familia/subfamilia; sin CC/elemento

| | |
| :--- | :--- |
| **Entra hoy** | Misma ficha linea en `OrdenCompraWizardPage.tsx` (rama `ACTIVO_FIJO` muestra selectors AF; copy items distinto a servicio/insumos). Paridad Insumos > orden aplicacion si comparte helpers. |
| **Deja el codigo** | Validaciones `itemsSinCentroCosto` / elemento aplican segun `form.tipo`; AF deberia omitir CC/elemento en UI y persistencia. |
| **Pide la sala** | Campos condicionales AF; alinear Compras e Insumos; ficha wide + `FichaItemsTable` (C4/C10). |
| **Depende de** | CU-07, skill diseno. |

**Modulos:** `compras`, `insumos` (front).

### CU-09. OC: comentario / detalle en linea

| | |
| :--- | :--- |
| **Entra hoy** | Wizard items: insumo trae `art.detalle` a `descripcion` de linea; no hay campo linea separado "comentario referencia" distinto del nombre articulo en dominio `OrdenCompra.lineas`. |
| **Deja el codigo** | JSON linea: `descripcion`, cantidad, precio, dimensiones; referencia cabecera `referenciaFolio` (cotiz informativa D11). |
| **Pide la sala** | Cuadro detalle/comentario por linea o cabecera, visible en impresion/ficha; sin sidebar vacio. |
| **Depende de** | CU-08 (misma tabla items), plantillas PDF OC si aplica. |

**Encaje:** extender shape `lineas` + UI tabla C4; no `formExtra` sidebar para avisos. **Modulos:** `compras`, posible `plantilla-documentos`.

### CU-10. Cadena OC: aprobador incorrecto (escala superior)

| | |
| :--- | :--- |
| **Entra hoy** | OC enviada > `resolveCadenaAprobacion` (`compras.service.ts`) > `resolverCadenaOrganigrama`. Admin > organigrama / escalas. |
| **Deja el codigo** | Cadena desde organigrama sync + `ramaDocumentoId`; sala vio Christian Medina en lugar de Gerencia General (Nicolas Villela) en ~8M CLP. |
| **Pide la sala** | Cadena solo con nodos del organigrama y topes; Gerencia General cuando corresponde. |
| **Depende de** | CU-17 a CU-20, datos seed/parametrizacion empresa. |

**Modulos:** `aprobaciones`, `admin/organigrama-sync`, `compras`.

### CU-11. OC nueva: fecha por defecto coherente

| | |
| :--- | :--- |
| **Entra hoy** | Nueva OC: `emptyOcForm()` usa `new Date().toISOString()` (fecha calendario hoy), no `useFechaInicialFormulario` / `fechaInicialFormularioEnPeriodo`. Contratistas e ingreso diario si usan periodo. |
| **Deja el codigo** | Aviso `AvisoFechaPeriodo` y `mensajeFechaFueraPeriodoSesion` al editar fecha manual. |
| **Pide la sala** | Fecha inicial acorde al periodo contable del shell; sincronia al cambiar periodo sin solo F5. |
| **Depende de** | `lib/periodo-trabajo.ts`, `app-settings` periodo contable. |

**Modulos:** `compras` (wizard), `hooks/useFechaInicialFormulario.ts`.

---

## Contratistas e ingreso diario

### CU-12. Ingreso diario: temporada se borra

| | |
| :--- | :--- |
| **Entra hoy** | Contratistas > Ingreso labor diario (`IngresoLaborDiarioPage.tsx`, `MockListPage`). |
| **Deja el codigo** | `onFieldChange`: cambios en `laborId` o claves de `TARIFA_FORM_KEYS` recalculan precio; **temporada no esta en `TARIFA_FORM_KEYS`** pero efectos colaterales al editar fecha/monto/contratista pueden resetear form segun flujo MockList. |
| **Pide la sala** | Mantener temporada (y coherencia proforma preview). |
| **Depende de** | CU-13, CU-14. |

**Modulos:** `contratistas` (front), `contratistas.service.ts`.

### CU-13. Precio unitario se borra al cambiar fecha

| | |
| :--- | :--- |
| **Entra hoy** | Mismo formulario; `fecha` esta en `TARIFA_FORM_KEYS` > al cambiar fecha se recalcula tarifa vigente y pisa `precioUnitario`. |
| **Deja el codigo** | Comportamiento intencional para tarifa automatica; choca con edicion manual preservada. |
| **Pide la sala** | Conservar precio salvo accion explicita. |
| **Depende de** | CU-12. |

**Modulos:** `contratistas` (front).

### CU-14. Ingreso fuera del mes contable

| | |
| :--- | :--- |
| **Entra hoy** | Guardar ingreso: `mensajePeriodoFechaNoOperable` + cierre contratistas. Campo fecha con `avisoPeriodo: 'cierre'`. |
| **Deja el codigo** | Validacion fuerte en `onSave`; generacion proforma masiva / otros entrypoints pueden tener reglas distintas (verificar en `contratistas.service` y proformas). |
| **Pide la sala** | Bloquear o advertir fechas fuera del mes del header; alinear con otros modulos. |
| **Depende de** | Cierre mes Contratistas, `periodos-contables`. |

**Modulos:** `contratistas`, `contabilidad` (periodos).

### CU-15. Cliente: vencimiento automatico desde plazo

| | |
| :--- | :--- |
| **Entra hoy** | Ficha cliente (`FichaContraparteModal.tsx`): `credito`, sin `condicionPagoDias` en modelo `Cliente`. Proveedor si tiene dias en ficha. Emitir: `fechaVencimiento` manual en `EmitirDocumentoPage.tsx`; `fillReceptorFromCliente` no deriva vencimiento. |
| **Deja el codigo** | OC compras hereda `condicionPagoDias` de proveedor en wizard; ventas no enlaza plazo cliente a vencimiento al cambiar fecha emision. |
| **Pide la sala** | Con plazo 30 dias en ficha, emision 25 > vencimiento +30; sin parametro, documentar comportamiento. |
| **Depende de** | Definir si el plazo vive en ficha cliente (hoy no en Prisma) o en otro maestro; CU en ventas/tesoreria segun documento. |

**Modulos:** `ficha`, `comercial`, `catalogos`; posible `schema` si se agrega plazo cliente.

### CU-16. Asociar factura a proforma solo desde Compras (**cerrado**)

| | |
| :--- | :--- |
| **Entra hoy** | Libro compras `asociarFacturaProforma`; proforma indica ir a Compras (`ProformasContratistaNivel1Page.tsx`). |
| **Deja el codigo** | Sin accion asociar en ficha proforma para perfil sin Compras. |
| **Pide la sala** | **No cambiar** (confirmacion MJ). |
| **Depende de** | CU-04. |

**Modulos:** ninguno (mantener).

---

## Organigrama, escalas y parametrizacion (Reunion 2)

### CU-17. Organigrama: escalas y siguientes al editar usuario

| | |
| :--- | :--- |
| **Entra hoy** | Admin > Usuarios (`UsuariosPage.tsx`): pestaña organigrama, topes por eslabon (lectura). Organigrama > `EsquemaRamasAprobacion.tsx`. |
| **Deja el codigo** | Topes y cargos visibles; falta bloque "escalas activas + siguiente aprobador al armar OC" en ficha usuario. Preview cadena vive en wizard OC (`previewCadenaOc`). |
| **Pide la sala** | En edicion usuario: escala(s), tope, lista siguientes; selector si multiples escalas por grupos. |
| **Depende de** | CU-18, CU-19, sync escalas. |

**Modulos:** `admin`, `aprobaciones` (front).

### CU-18. Usuario multi-grupo: elegir jefatura al enviar OC

| | |
| :--- | :--- |
| **Entra hoy** | Wizard OC: `destinatarioUsuarioId`, `ramaDocumentoId`, preview cadena; logica default jefe en `OrdenCompraWizardPage.tsx`. |
| **Deja el codigo** | Combo destinatario cuando hay opciones; sala pidio etiquetas de rol visibles (Fran contabilidad + otra rama). |
| **Pide la sala** | Elegir cadena (Jose Tomas / MJ / otra) con etiquetas de jefatura. |
| **Depende de** | CU-17, `ramasPresenciaDocumentoUsuario`. |

**Modulos:** `compras`, `cadena-organigrama.ts`.

### CU-19. Organigrama: subareas anidadas

| | |
| :--- | :--- |
| **Entra hoy** | `EsquemaRamasAprobacion.tsx`: arbol por `padreRamaId`, filtros modulo; sala vio listado plano mezclado. |
| **Deja el codigo** | Logica hijas existe; UX filtro puede no agrupar subareas bajo padre. |
| **Pide la sala** | Jerarquia o filtro que agrupe subareas; filtros rapidos sin borrar arbol. |
| **Depende de** | CU-17. |

**Modulos:** `admin` (front organigrama).

### CU-20. Escala por monto: pasar a Gerencia General

| | |
| :--- | :--- |
| **Entra hoy** | `buildCadenaDesdeGrupo` / `montoEntraEnCadena`; prueba Fran 9M. |
| **Deja el codigo** | Mismo hueco que CU-10: no escala a GG cuando tope intermedio no cubre. |
| **Pide la sala** | Monto sobre tope > Gerencia General (Nicolas Villela). |
| **Depende de** | CU-10, parametrizacion topes, nodo GG en organigrama. |

**Modulos:** `aprobaciones`, `admin`, `compras`.

### CU-21. Reapertura modulo: lista encargado + jefe

| | |
| :--- | :--- |
| **Entra hoy** | Admin > VB reapertura (`VbReversaParamPage.tsx`); empresa: `vbReaperturaInsumosUsuarioId`, `vbReaperturaActivoFijoUsuarioId` (un usuario). |
| **Deja el codigo** | Un designado por modulo en parametrizacion. |
| **Pide la sala** | Lista: encargado de area y jefe (dos personas posibles). |
| **Depende de** | CU-22 si se traspasa config entre empresas. |

**Modulos:** `auth/vb-reapertura`, `admin`, `dashboard` (solicitud reapertura).

### CU-22. Traspasar parametrizacion entre empresas

| | |
| :--- | :--- |
| **Entra hoy** | `OrganigramaPage.tsx` ya monta `TraspasarOtraEmpresaButton`; manifest `traspaso-pantallas`. |
| **Deja el codigo** | Accion explicita con preview en varias pantallas F1; no sync silencioso. |
| **Pide la sala** | Boton traspasar con preview e icono de presencia en otras empresas. |
| **Depende de** | CU-17-CU-21 (datos a copiar). |

**Modulos:** `parametrizacion`, `admin`.

---

## GoSocket y representacion grafica / XML

> Documentacion de encaje unicamente. **Sin implementar DTE** en este paso.

### CU-23. Tipo despacho 2/3 y recuadro transporte PDF

| | |
| :--- | :--- |
| **Entra hoy** | Emision > `canonical-builder.ts`, guias/factura; PDF vía gateway. |
| **Deja el codigo** | Transporte y `guiaIndTraslado` parcialmente mapeados; validar alineacion tipo despacho SII vs Jasper GoSocket. |
| **Pide la sala** | Mapear tipo despacho; PDF con recuadro transporte solo en 2/3. |
| **Depende de** | CU-24, billing-gateway. |

**Modulos:** `billing`, `comercial`.

### CU-24. Observaciones en XML (personalizado GoSocket)

| | |
| :--- | :--- |
| **Entra hoy** | Campo observaciones UI emitir vs nodo XML. |
| **Deja el codigo** | Conexion incompleta segun sesion GoSocket (nombre `Observaciones`). |
| **Pide la sala** | ERP envia nodo acordado; validacion MJ en portal. |
| **Depende de** | CU-23. |

**Modulos:** `billing`.

### CU-25. Emisiones prueba con fecha del dia

| | |
| :--- | :--- |
| **Entra hoy** | QA local, demo, scripts `qa-tmp-emit*`. |
| **Deja el codigo** | Se pueden emitir documentos con fecha antigua; reparo timbre en sandbox. |
| **Pide la sala** | En QA/demo, fecha = hoy salvo caso documentado. |
| **Depende de** | CU-01/CU-02 retest. |

**Modulos:** `comercial`, procesos QA (`almahue-qa-local`), no producto obligatorio.

### CU-26. Giro y razon social por empresa en XML nacional

| | |
| :--- | :--- |
| **Entra hoy** | `Empresa.giro`, `canonical-builder` clip emisor/receptor; multi-tenant header. |
| **Deja el codigo** | Logo dinamico por RUT; riesgo giro incorrecto entre ALM y AlmaWeb Export. |
| **Pide la sala** | Giro y razon social por `empresaId`; validar ambas marcas. |
| **Depende de** | Admin > Empresas, CU-25. |

**Modulos:** `admin`, `billing`, `comercial`.

---

## Orden sugerido de integracion (fases, sin parche detallado)

1. **P0 operacion sala (Compras + bandeja):** CU-05, CU-06, CU-10/CU-20 (misma parametrizacion), CU-04, CU-07 a CU-09, CU-11. Toca organigrama solo como prerequisito de cadena.
2. **Contratistas:** CU-12 a CU-14 (formulario ingreso; sin tocar proforma cadena).
3. **Ventas visibilidad y NC (sin DTE live):** CU-03, CU-01, CU-02 (precarga + permisos libro).
4. **Admin / F1:** CU-17 a CU-22 (organigrama, usuarios, VB reapertura, traspaso).
5. **Ficha / ventas parametro:** CU-15 (definir dato plazo cliente).
6. **Billing (paquete aparte, post ERP):** CU-23 a CU-26.
7. **CU-16:** cerrado, no programar.

Cada fase UI: revisar contra C1-C10 y actualizar inventario `normalizacion-ui-2026-12-01-inventario.md` cuando se implemente (fuera de este doc).

---

## Matriz resumen: modulos Nest / React tocados por CU

| Modulo / area | CUs |
| :--- | :--- |
| **comercial** (back + front) | 01, 02, 03, 15, 23-26 |
| **billing** | 02, 23-26 |
| **compras** | 04, 05, 06, 07, 08, 09, 10, 11, 16 (solo verificacion) |
| **aprobaciones** + **admin organigrama** | 05, 06, 10, 17-22 |
| **activo-fijo** | 07, 08 |
| **insumos** (OC bodega) | 07, 08, 09 |
| **contratistas** | 12, 13, 14, 16 (cerrado) |
| **ficha / catalogos** | 15 |
| **auth / permisos / vb-reapertura** | 03, 21 |
| **parametrizacion / traspaso** | 22 |
| **contabilidad** (periodos) | 11, 14 |
| **historial / notificaciones** | 06 (evento OC editada ya anota `OC_EDITADA` hoy; extender para diff) |

---

## Fuera de alcance (referencia casos-de-uso)

- Cadena aprobacion OV (D4).
- CRUD cotizacion (D11).
- Reemitir DTE rechazado en emision (sin confirmacion MJ 12-01).
- Carga historicos Acepta / Resolucion 154 sin detalle en transcripcion.

---

## Checklist de lectura post-implementacion (cuando exista codigo)

- [ ] MJ admin ve libro ventas completo sin filtro emisor (CU-03).
- [ ] OC editada aprobada: un VB, diff visible, sin re-cadena salvo politica monto (CU-06).
- [ ] Bandeja pendiente marca paso activo en detalle (CU-05).
- [ ] Libro compras separa asociacion vs contabilizar (CU-04).
- [ ] OC AF persiste familia y aparece en alta activo (CU-07).
- [ ] Ingreso diario conserva temporada y precio al editar fecha (CU-12, CU-13).
- [ ] OC > 8M escala a Gerencia General en prueba Fran (CU-10, CU-20).
- [ ] CU-16: proforma sin asociar factura fuera de Compras.
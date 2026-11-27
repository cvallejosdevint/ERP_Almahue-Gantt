# Resultados de pruebas: reunion cliente 2026-11-23 (tarde)

Fecha corrida: 2026-11-24. Plan: [`plan-pruebas.md`](plan-pruebas.md). Contraste: [`contraste-codigo.md`](contraste-codigo.md).

Empresa principal: **ALMAHUE EXPORT SPA** (`EMP-EXPORT`). Contraparte: **ALM SERVICES SPA** (`EMP-SERVICES`). Front `http://localhost:5174`. API `http://127.0.0.1:3001/api/v1` (`db=ok`). **Sin** `prisma migrate deploy`. **Sin** DTE live, GoSocket sync ejecutado ni pagos. **Sin** correccion de bugs de producto.

Operador UI: `admin@almahue.local` (Administrador, acceso EXPORT + SERVICES). Evidencia: Playwright (plugin). Periodo de sesion observado: `2026-11` (modal PeriodoSetup al login).

Criterio: pasa solo la columna **Esperado (sala)** del plan.

## Metodo de muestreo

Se priorizaron casos con veredicto **CAMBIAR** en contraste (guias, periodo/fechas, ventas exportacion, reporteria, insumos). Donde no hubo fixture (guias DTE en periodo, asientos con OC, factura N:1), se clasifico **BLOQUEO** segun reglas del plan. El resto: **NO_EJECUTADO** por limite de ventana del muestreo.

## Resumen

| Veredicto | Cantidad |
|---|---:|
| **PASS** | 4 |
| **FAIL** | 16 |
| **BLOQUEO** | 14 |
| **NO_EJECUTADO** | 29 |
| **Total casos P-01..P-63** | 63 |
| **P-PRE** | PASS (adicional) |

## P-PRE. Precondiciones

| Veredicto | Evidencia |
|---|---|
| **PASS** | Health API `status=ok`, `db=ok`. Front HTTP 200. Login EXPORT; selector empresa; chip periodo `2026-11 Noviembre · ABIERTO`. Cambio a `ALM SERVICES SPA` operativo. |

---

## Tabla P-01 a P-63

Usuario: `admin@almahue.local` salvo nota.

| ID | Veredicto | Esperado (sala) vs observado | Evidencia |
|---|---|---|---|
| P-01 | **FAIL** | Accion **Duplicar** / export-import cross-tenant en parametrizacion. | `/insumos/maestro`: sin boton Duplicar; maestros solo en tenant activo. |
| P-02 | **PASS** | Alta en EXPORT no aparece en SERVICES. | API `insumos?search=EX-CEREZA` en EXPORT devuelve cereza export; misma busqueda en SERVICES devuelve otro codigo (`SV-PALLET-UN`), no replica. |
| P-03 | **FAIL** | Consulta solo lectura bodegas otra empresa. | Sin pantalla ni flujo cross-tenant; solo bodegas del header activo. |
| P-04 | **BLOQUEO** | **Facturar** desde guia emitida. | API `guias-despacho` EXPORT = 0 filas; `GuiasDespachoPage` en codigo sin accion Facturar y ruta publica redirige a libro ventas. Sin guia emitida en periodo para probar wizard. |
| P-05 | **BLOQUEO** | Wizard 3 pasos precargado desde guia. | Depende de P-04; no hay guia emitida local en noviembre. |
| P-06 | **FAIL** | Libro guias simetrico emitidas/recibidas con acciones. | EXPORT Insumos: "Esta empresa no recibe insumos con guia". SERVICES: libro con pestañas Recibidas/Emitidas pero 0 filas; Ventas no expone libro emitidas en menu (componente `GuiasDespachoPage` no cableado en rutas). |
| P-07 | **FAIL** | Libro ventas sin GUIA. | `comercial.service.ts` `TIPOS_LIBRO_VENTAS_DTE` incluye `GUIA`. UI `/comercial/libro`: copy DTE; sin filas en `2026-11` pero modelo admite guias en libro. |
| P-08 | **PASS** | Dos entradas emision guia (Ventas e Insumos). | `/comercial/emitir?tipo=GUIA` wizard guia; SERVICES `/insumos/guias-recibidas` con "Traer de GoSocket" / emitidas packing. Misma entidad backend, formularios separados. |
| P-09 | **FAIL** | Filtro modulo vs todas en libro guias. | Insumos libro guias sin toggle origen modulo consolidado; Ventas sin checkbox "todas" en libro guias emitidas. |
| P-10 | **FAIL** | Tipo traslado obligatorio al emitir. | Wizard `/comercial/emitir?tipo=GUIA`: sin campo tipo traslado / constituye venta. |
| P-11 | **BLOQUEO** | Facturar solo si constituye venta. | Sin guias emitidas en BD periodo para comparar acciones por fila. |
| P-12 | **BLOQUEO** | Guia aceptada: anular + nueva, sin editar. | Sin guia en estado aceptado en BD local. |
| P-13 | **BLOQUEO** | Multi-select guias en factura. | Sin flujo facturar desde guia. |
| P-14 | **BLOQUEO** | Consolidar lineas multi-guia. | Sin fixture dos guias mismo articulo. |
| P-15 | **BLOQUEO** | Alerta match codigo/nombre al consolidar. | Sin multi-guia factura. |
| P-16 | **BLOQUEO** | Facturar sin recepcion receptor. | Sin guia emitida EXPORT para intentar Facturar. |
| P-17 | **BLOQUEO** | Cantidad heredada; precio editable desde guia. | Sin wizard desde guia. |
| P-18 | **FAIL** | Marca **sin asociar** en recibidas. | SERVICES `/insumos/guias-recibidas` (incluso Todos): 0 filas; sin indicador sin asociar en copy/columnas. |
| P-19 | **PASS** | Sync compras default mes sesion (sin ejecutar). | Modal Sincronizar libro compras abierto; `rangoSyncPeriodo` en `SincronizarComprasGoSocketModal.tsx` acota a `periodoCodigo` YYYY-MM. No se pulso Sincronizar. |
| P-20 | **NO_EJECUTADO** | Etiqueta bodega destino en entrada guia. | Muestreo; requiere flujo recepcion con guia (BLOQUEO datos). |
| P-21 | **BLOQUEO** | Acuse DTE antes de demas acciones (UI). | Sin guia recibida sin acuse en periodo. Backend `MSG_GUIA_SIN_ACUSE` no ejercido en UI. |
| P-22 | **NO_EJECUTADO** | Libro guias por empresa no por emisor. | Muestreo; filtro `creadoPorId` no contrastado con segundo operador en esta corrida. |
| P-23 | **NO_EJECUTADO** | Fecha emision DTE alineada periodo. | Muestreo; no emitir borrador contrastado con sesion septiembre. |
| P-24 | **NO_EJECUTADO** | Digitacion vs emision visibles. | Muestreo. |
| P-25 | **NO_EJECUTADO** | Regla periodo al ingresar usuario-empresa. | Muestreo; no se limpio `localStorage` periodo. |
| P-26 | **FAIL** | Date picker OV acotado al mes sesion. | `/comercial/ordenes-venta/nueva`: campos fecha emision/vencimiento sin bloqueo visible a otro mes en paso 1. |
| P-27 | **NO_EJECUTADO** | Maestro articulo MAYUSCULAS. | Muestreo insumos (modal abierto; no guardado). |
| P-28 | **FAIL** | Creador muestra nombre no correo. | Listado `/insumos/maestro`: columnas sin Creador. |
| P-29 | **FAIL** | Codigo correlativo por subfamilia. | Modal Nuevo articulo: **Codigo** manual obligatorio; vacio al abrir. |
| P-30 | **NO_EJECUTADO** | Correlativo familia/subfamilia alineado. | Muestreo parametrizacion familias. |
| P-31 | **NO_EJECUTADO** | Alta articulo sin mover stock. | Muestreo; campo stock en DTO no contrastado con movimiento bodega. |
| P-32 | **BLOQUEO** | Pregunta incluye stock al recepcionar guia. | Sin guia recepcionable. |
| P-33 | **NO_EJECUTADO** | Trazabilidad guias por articulo en ficha. | Muestreo. |
| P-34 | **NO_EJECUTADO** | Seccion bodegas ficha solo informativa. | Muestreo. |
| P-35 | **NO_EJECUTADO** | Consumo sin guia (excepcion). | Muestreo; contraste marca CONSERVAR en codigo. |
| P-36 | **NO_EJECUTADO** | OC insumos gerencia vs jefe recepciona. | Muestreo cadenas/roles. |
| P-37 | **NO_EJECUTADO** | Escalas distintas por modulo. | Muestreo Admin escalas. |
| P-38 | **PASS** | Menu aprobaciones global, no bajo insumos. | Sidebar Compras: `/compras/aprobaciones`, `/compras/recepciones` fuera de submenu Insumos. |
| P-39 | **NO_EJECUTADO** | Bodega AlmaWeb negativo controlado. | Muestreo. |
| P-40 | **NO_EJECUTADO** | Traslado ficticio con guia. | Muestreo movimientos. |
| P-41 | **FAIL** | Clic fuera modal insumo no descarta. | Tras completar nombre, clic overlay cierra modal y pierde valor (`modalVisible=false`). |
| P-42 | **FAIL** | OV nueva sin referencia DTE obligatoria en inicio. | Wizard muestra paso 3 **Referencias y pagos**; sala pide ocultar/deshabilitar en OV inicial. |
| P-43 | **NO_EJECUTADO** | Quitar exportacion limpia COMEX. | No se completo cambio Indicador a Exportacion en UI (combo no alterado). |
| P-44 | **NO_EJECUTADO** | NC/ND documento o manual. | Muestreo Emitir NC. |
| P-45 | **NO_EJECUTADO** | NC propia heredar; editar solo monto. | Muestreo. |
| P-46 | **NO_EJECUTADO** | Factura exportacion TC CLP/USD lineas. | Muestreo OV exportacion. |
| P-47 | **NO_EJECUTADO** | Tipo DTE respeta seleccion (sin emitir). | Muestreo preview red. |
| P-48 | **NO_EJECUTADO** | Stock visible al armar linea OV/guia. | Muestreo selector producto. |
| P-49 | **NO_EJECUTADO** | Activo fijo solo via OC. | Muestreo `/catalogos/activo-fijo`. |
| P-50 | **NO_EJECUTADO** | Reapertura meses (solo lectura UI). | Muestreo contabilidad periodos. |
| P-51 | **NO_EJECUTADO** | Nota cobro: contabilizar tras aprobacion. | Muestreo. |
| P-52 | **NO_EJECUTADO** | Anulacion motivo + PIN 4 digitos. | Muestreo. |
| P-53 | **FAIL** | Importar comprobantes: maqueta sin promesa falsa. | No se localizo entrada menu "importar comprobantes" en recorrido Compras; contraste CONSERVAR pero pantalla no verificada > FAIL de criterio sala si se esperaba UI visible. *Nota:* si la pantalla no existe en menu, gap de visibilidad. |
| P-54 | **FAIL** | Reporte OC titulo ciclo completo estados. | `/compras/reporte-oc-pendientes`: titulo **OC pendientes de recepcion**; enfoque recepcion. |
| P-55 | **FAIL** | Filtros/columnas solicitante, aprobador, centro, codigo OC. | Columnas: Proveedor, Nro OC, Estado, Fecha, Articulo, Pedida, Recepcion, Pendiente; sin solicitante/aprobador/centro. |
| P-56 | **NO_EJECUTADO** | Reporte unificado match OC-factura. | Muestreo. |
| P-57 | **NO_EJECUTADO** | Mayor con referencia OC. | Muestreo; requiere asiento fixture. |
| P-58 | **NO_EJECUTADO** | N OC insumos en una factura (vista). | Muestreo; sin fixture. |
| P-59 | **FAIL** | Quitar informe recepciones redundante. | Menu Compras Reporteria mantiene **OC pendientes de recepcion** + operacion **Recepciones**; fusion CU-54..58 no visible. |
| P-60 | **BLOQUEO** | Fusion informes: backlog sin matrices MJ/Fran. | Stopper plan; sin entrega cliente. |
| P-61 | **BLOQUEO** | Carga maestros datos reales acordada. | Proceso operativo no cerrado; sin corrida import produccion. |
| P-62 | **BLOQUEO** | Usuarios reales organigrama tabla Fran. | Stopper plan; tabla no entregada. |
| P-63 | **NO_EJECUTADO** | Escenario QA cruzado documentado (checklist). | Artefacto proceso; no ejecutar cronograma aqui. |

---

## FAIL y BLOQUEO (lista para reviewer)

**FAIL (16):** P-01, P-03, P-06, P-07, P-09, P-10, P-18, P-26, P-28, P-29, P-41, P-42, P-53, P-54, P-55, P-59.

**BLOQUEO (14):** P-04, P-05, P-11, P-12, P-13, P-14, P-15, P-16, P-17, P-21, P-32, P-60, P-61, P-62.

*Nota:* P-53 clasificado FAIL por no evidenciar maqueta en menu; reclasificar a BLOQUEO si la pantalla esta oculta por permiso.

**PASS (4):** P-02, P-08, P-19, P-38 (+ P-PRE ambiente).

---

## Entrega

| Concepto | Valor |
|---|---|
| **Ruta** | `docs/requerimientos/reunion-cliente-2026-11-23/resultados-pruebas.md` |
| **PASS / FAIL / BLOQUEO / NO_EJECUTADO** | 4 / 16 / 14 / 29 |
| **P-PRE** | PASS |
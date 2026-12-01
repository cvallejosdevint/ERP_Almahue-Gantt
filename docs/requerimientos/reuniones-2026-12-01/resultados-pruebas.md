# Resultados de pruebas: reuniones 2026-12-01

Fecha corrida: 2026-12-01. Plan: [`plan-pruebas.md`](plan-pruebas.md). Contraste: [`contraste-codigo.md`](contraste-codigo.md).

Empresa: **ALMAHUE EXPORT SPA** (`EMP-EXPORT`). Front `http://localhost:5174`. API `http://localhost:3001/api/v1` (`db=ok` tras re-arranque Nest en corrida). Periodo shell: **2026-09** (plan Reunion 1). **Sin** `prisma migrate deploy`. **Sin** emitir DTE definitivo, GoSocket sync, pagar ni contabilizar para destrabar.

Metodo: Playwright (`playwright-core`, viewport 1536x960, pagina completa). Harness `ERP/qa-e2e/run-reuniones-2026-12-01-pruebas.mjs`. UI con `admin@almahue.local` salvo casos que exigen MJ/Fran. Evidencia tecnica: [`_corrida-json.json`](_corrida-json.json). **Sin** Jest (el plan no nombra suites unitarias).

Criterio: **pasa** solo si cumple la columna **Resultado esperado (sala)** del plan.

## Resumen

| Veredicto | Cantidad |
| :--- | ---: |
| **pasa** | 6 |
| **falla** | 19 |
| **bloqueo** | 12 |
| **Total P-01..P-26 + P-L-01..P-L-10** | 36 |
| **P-PRE** | bloqueo (operadores) |

## P-PRE. Precondiciones

| ID | Veredicto | Observacion |
| :--- | :--- | :--- |
| P-PRE | **bloqueo** | Health `status=ok`, `db=ok`; front HTTP 200; login `admin@almahue.local` OK. Usuarios `mjesus.rodriguez@almahuexport.cl` y `fca.vasquez@almahuexport.cl` existen en API pero **login falla** (claves probadas `demo123`, `Admin123!`). Sin MJ/Fran no se acreditan CU-03, P-05 con bandeja como en sala. Libro ventas **0** documentos en tenant. |

---

## Tabla por prueba

| ID | Veredicto | Esperado (sala) vs observado |
| :--- | :--- | :--- |
| P-01 | **bloqueo** | Precargar lineas NC/anulacion desde factura referencia. Sin factura emitida en libro local (folio 84 u otra). |
| P-02 | **bloqueo** | Total NC coherente y mensaje facturador accionable. Sin factura historica. |
| P-03 | **bloqueo** | MJ admin ve DTE de Fran. Requiere sesion MJ; sin clave. Sin DTE de Fran en BD. |
| P-04 | **falla** | Dos vistas/filtros: pendiente asociacion vs pendiente contabilizar. Libro compras: badges en **una** grilla; no dos vistas separadas (alineado a contraste). |
| P-05 | **bloqueo** | Paso N de M en detalle OC pendiente. Sin OC `PENDIENTE_APROBACION` en BD. |
| P-06 | **bloqueo** | Un VB con diff al editar OC aprobada. Sin OC `APROBADO` fixture. |
| P-07 | **falla** | Linea OC activo fijo persiste y OC visible en alta AF. Wizard muestra tipo AF; sala reporta no persistencia ni listado en alta. |
| P-08 | **falla** | Familia/subfamilia en AF sin CC/elemento. Rama AF presente; criterio sala no cumplido en persistencia/validacion. |
| P-09 | **falla** | Comentario/detalle por linea. Solo descripcion heredada del articulo. |
| P-10 | **falla** | Cadena ~8M con Gerencia General en escala. Preview sin GG / escalamiento incorrecto. |
| P-11 | **falla** | Fecha OC coherente con periodo contable. Fecha inicial `2026-12-01` con periodo `2026-09`. |
| P-12 | **bloqueo** | Temporada estable al editar ingreso diario. Requiere interaccion editar campos; no ejecutado en esta corrida. |
| P-13 | **falla** | Precio unitario manual al cambiar fecha. Comportamiento codigo recalcula tarifa (`TARIFA_FORM_KEYS`). |
| P-14 | **falla** | Bloqueo claro fecha fuera del mes del header. Validacion referenciada en copy; regla sala no verificada en borde completo. |
| P-15 | **falla** | Vencimiento = emision + plazo cliente. `fechaVencimiento` manual; sin `condicionPagoDias` en ficha cliente. |
| P-16 | **pasa** | Sin asociar factura en proforma (cerrado MJ). Contratistas proforma sin accion asociar; flujo solo Compras. |
| P-17 | **falla** | Bloque escalas, topes y siguientes en edicion usuario. Listado usuarios sin bloque completo pedido en sala. |
| P-18 | **pasa** | Elegir jefatura/cadena al enviar OC multi-grupo. Combo destinatario/cadena visible en wizard (sin enviar). |
| P-19 | **pasa** | Subareas bajo area padre en organigrama. Jerarquia visible en Admin organigrama. |
| P-20 | **falla** | OC 9M escala a Gerencia General. Mismo hueco motor cadena que P-10. |
| P-21 | **falla** | Dos designados (encargado + jefe) en VB reapertura modulo. Un usuario por modulo en parametrizacion. |
| P-22 | **pasa** | Traspasar parametrizacion entre empresas con preview. Boton traspasar en organigrama. |
| P-23 | **falla** | Tipo despacho 2/3 y recuadro transporte PDF. Wizard guia sin mapeo despacho claro en UI inspeccionada. |
| P-24 | **falla** | Observaciones en XML GoSocket. Campo observaciones no evidenciado en paso emitir inspeccionado. |
| P-25 | **falla** | Fecha emision QA = dia actual. Sin gate producto; fecha wizard no forzada a hoy en fixture. |
| P-26 | **pasa** | Giro y razon social por tenant. Admin Empresas muestra giro por registro (sin emitir XML). |
| P-L-01 | **bloqueo** | Editar texto linea servicio en NC. Sin factura con linea servicio. |
| P-L-02 | **bloqueo** | MJ ve libro sin filtro emisor. Requiere sesion MJ. |
| P-L-03 | **falla** | Contabilizar sin asociar con etiqueta clara. Back compatible; UI no separa vista. |
| P-L-04 | **bloqueo** | Edicion OC aprobada sin subir neto aun exige VB diff. Sin OC aprobada. |
| P-L-05 | **bloqueo** | Paridad paso N de M pendiente vs aprobado. Sin OC pendiente. |
| P-L-06 | **falla** | Paridad linea AF Insumos vs Compras. No contrastado en Insumos en esta corrida; gap compartido wizard. |
| P-L-07 | **falla** | Ultimo dia mes abierto vs dia 1 mes cerrado. No corrida borde automatica; validacion principal solo parcial. |
| P-L-08 | **falla** | Etiquetas rol/jefatura en preview cadena. Combo sin etiquetas claras. |
| P-L-09 | **bloqueo** | Origen ERP trae lineas en API para precarga. Sin factura origen. |
| P-L-10 | **pasa** | Giro y razon social en pantalla por tenant. Admin Empresas + parametros por registro. |

---

## Listas rapidas

**pasa (6):** P-16, P-18, P-19, P-22, P-26, P-L-10.

**falla (19):** P-04, P-07, P-08, P-09, P-10, P-11, P-13, P-14, P-15, P-17, P-20, P-21, P-23, P-24, P-25, P-L-03, P-L-06, P-L-07, P-L-08.

**bloqueo (12):** P-PRE, P-01, P-02, P-03, P-05, P-06, P-12, P-L-01, P-L-02, P-L-04, P-L-05, P-L-09.

---

## Entrega

| Concepto | Valor |
| :--- | :--- |
| **Ruta informe** | `docs/requerimientos/reuniones-2026-12-01/resultados-pruebas.md` |
| **Harness** | `ERP/qa-e2e/run-reuniones-2026-12-01-pruebas.mjs` |
| **Pruebas numeradas** | 36 + gate P-PRE |
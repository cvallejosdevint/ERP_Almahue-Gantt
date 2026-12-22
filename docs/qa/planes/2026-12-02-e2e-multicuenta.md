# Plan E2E multicuenta - 2026-12-02

**Entorno:** front `http://localhost:5174` · API `http://localhost:3001/api/v1` · Playwright viewport `1536x960`.  
**Canal:** solo UI (salvo health y login de inyeccion de sesion en harness).  
**No:** `migrate deploy` a ciegas · SII live · commit · GitHub Pages · **seed en corridas** (ver [POLITICA-E2E-UI-SIN-SEED.md](POLITICA-E2E-UI-SIN-SEED.md)).  
**GoSocket sandbox:** emision puede quedar `PENDING`; acuse 30 a menudo HTML 500 - no es FAIL de producto.

## 0. Inventario local (FASE 0, 2026-12-02)

Health API: `db=ok`. Front HTTP 200.

### Empresas (tenant)

| Id | RUT | Razon | Uso E2E |
|---|---|---|---|
| EMP-1 | 77.032.638-9 | ALMAHUE EXPORT SPA | Emisor DTE / OC / OV |
| EMP-2 | 77.032.639-7 | ALM SERVICES SPA | Contraparte interempresa |

No crear EMP-A/EMP-B extras: ya hay dos sociedades GoSocket.

### Usuarios existentes (no inventar clave)

Login verificado 02/12:

| Email | Password | Empresa | Rol | Reutilizar |
|---|---|---|---|---|
| admin@almahue.local | Admin123! | EMP-1 (acceso ambas) | ROL-1 Administrador | Parametriza; no cierra cadena |
| opino.pk@almahue.cl | demo123 | EMP-1 | Digitador cadena Packing | Solicitante escala packing |
| lcampos.pk@almahue.cl | demo123 | EMP-1 | Jefatura cadena Packing | N1 packing |
| isoto.pk@almahue.cl | demo123 | EMP-1 | Gerencia cadena Packing | Cierre packing |

Operadores reales (MJ, Fran, Lupe, Mario, Roxana, etc.) **existen** pero su clave **no** esta en seed QA (`demo123` / `Admin123!` fallan). No se usan para firmar. Se **anaden** cuentas E2E con clave conocida.

Roles ya en BD: Administrador, ANALISTA CONTABLE, APROBADOR OC COMPRAS, CREADOR OC COMPRAS, Digitador/Jefatura/Gerencia cadena Packing, TESORERIA.

Aprobaciones en producto: cadena PIN **solo Compras (OC)** y escalas de organigrama en Compras / Insumos / Contratistas. **Sin** cadena OV. Cotizacion no es CRUD. FACTURA solo desde OV `CONFIRMADA`.

### Rutas front (cobertura)

Panel: `/` `/perfil` `/notificaciones` `/mis-solicitudes`  
Admin: `/admin/empresas` `/admin/plantilla-documentos` `/admin/usuarios` `/admin/organigrama` `/admin/vb-reversa` `/admin/roles` `/admin/configuracion-correos`  
Param: `/catalogos/monedas` `unidades` `familias` `temporadas` `centros-costo` `areas-negocio` `conceptos-flujo` `codigos-financieros` `tipos-documento` `plan-cuentas` `elementos-costo` `indicadores-bc` `bancos` `factor-honorarios` `productores` `contratista` `activo-fijo` `proveedores`  
Contratistas: listado, ingreso-diario, aprobaciones, reportes, proformas, traspaso, auditoria  
Compras: ordenes, recepciones, registro, notas-cobro, reportes, aprobaciones (`/compras/cotizaciones` redirect)  
Insumos: maestro, bodegas, packings, movimientos, ordenes-aplicacion, cierre, ordenes, recepciones, stock, guias-recibidas, devoluciones, auditoria, aprobaciones  
AF: maestro, ingreso, traspaso, aprobaciones, reportes, auditoria  
Conta: asientos, reversas, periodos, libro-diario, mayor, balance-8-columnas, estado-resultados, situacion-financiera, presupuestos, auditoria  
Teso: flujo-caja, pagos, compromisos-anticipos, cartolas, nominas, conciliacion, cuentas-corrientes  
Ventas: clientes, ordenes-venta, comex-import, guias-despacho, emitir, libro, reporte-libro-sii, reporte-cliente-producto  

Scripts: `ERP/qa-e2e/e2e-multicuenta/`. Informes: `docs/qa/resultados/2026-12-02-e2e-multicuenta.md`.

## 1. Matriz de cuentas y escalas (FASE 1)

Password cuentas nuevas: `Demo123!`. PIN visacion: `4821`. Prefijo email `e2e.*@almahue.local`.

### Roles nuevos (front Admin > Roles)

| Rol UI | Permisos minimos |
|---|---|
| E2E Solicitante OC | Compras ordenes + Insumos R/W |
| E2E Aprobador N1 | Compras aprobaciones + ordenes R/W |
| E2E Gerencia | Compras/Insumos/CTR aprobaciones R/W |
| E2E Ventas | OV + Emitir + Libro ventas R/W |
| E2E Bodega | Insumos movimientos/stock/cierre R/W |
| E2E Tesoreria | Tesoreria R/W |
| E2E Contabilidad | Contabilidad asientos/periodos R/W |

### Cuentas nuevas (ademas de packing QA)

| Email | Nombre | Empresa | Rol | Escala |
|---|---|---|---|---|
| e2e.sol.emp1@almahue.local | E2E Sol EMP-1 | EMP-1 | E2E Solicitante OC | Rama QA E2E: pide OC |
| e2e.n1.emp1@almahue.local | E2E N1 EMP-1 | EMP-1 | E2E Aprobador N1 | Tope 300.000 |
| e2e.gg.emp1@almahue.local | E2E GG EMP-1 | EMP-1 | E2E Gerencia | Sin tope |
| e2e.ven.emp1@almahue.local | E2E Ventas EMP-1 | EMP-1 | E2E Ventas | Sin cadena OV |
| e2e.bod.emp1@almahue.local | E2E Bodega EMP-1 | EMP-1 | E2E Bodega | Movimientos |
| e2e.tes.emp1@almahue.local | E2E Teso EMP-1 | EMP-1 | E2E Tesoreria | Pagos/cartola |
| e2e.con.emp1@almahue.local | E2E Conta EMP-1 | EMP-1 | E2E Contabilidad | Asientos/cierre |
| e2e.sol.emp2@almahue.local | E2E Sol EMP-2 | EMP-2 | E2E Solicitante OC | Rama QA E2E EMP-2 |
| e2e.n1.emp2@almahue.local | E2E N1 EMP-2 | EMP-2 | E2E Aprobador N1 | Tope 200.000 (distinta de EMP-1) |
| e2e.gg.emp2@almahue.local | E2E GG EMP-2 | EMP-2 | E2E Gerencia | Sin tope |

### Area / subarea / eslabones (Organigrama)

EMP-1: area **QA E2E Multicuentas** (nivel 2, modulo Compras), subarea **Packing QA E2E**.  
Eslabones: Digitador (sol) > Jefatura Hasta 300.000 (n1) > Gerencia sin tope (gg).  
EMP-2 (cambiar empresa en sesion): area **QA E2E Servicios**, 2 eslabones: Digitador > Gerencia Hasta 200.000 luego GG sin tope.

Packing existente (Oscar > Laura > Irene) se **conserva** como segunda escala distinta.

VB: Admin > Visto bueno de reversa: asignar E2E Conta EMP-1 si el combo lo permite.

## 2. Casos por modulo (FASE 2)

Dependencia: DTE EMP-1 > EMP-2 **despues** de emitir. Asientos **despues** de contabilizar. Cierre **despues** de movimientos.

### Compras / OC

| ID | Caso | Esperado |
|---|---|---|
| OC-01 | Sol EMP-1 OC 150.000 enviar aprobacion | Cadena 1 eslabon (N1 cubre) |
| OC-02 | N1 aprueba PIN 4821 | OC APROBADO |
| OC-03 | Sol OC 800.000 | Cadena N1 + GG |
| OC-04 | N1 rechaza con motivo | OC no operable; motivo visible |
| OC-05 | Reenvio tras rechazo | Nueva pendiente |
| OC-06 | GG rechaza segundo nivel | No pasa |
| OC-07 | OC sin proveedor / sin lineas | Validacion UI, no guarda |
| OC-08 | Recepcion OC no mueve stock | Stock igual |
| OC-09 | Libro compras: factura a OC no aprobada | Destaca; no contabiliza ni paga |
| OC-10 | Cotizaciones URL | Redirect a ordenes |

### Ventas / DTE

| ID | Caso | Esperado |
|---|---|---|
| VT-01 | OV Guardar con stock | CONFIRMADA (sin bandeja) |
| VT-02 | Precio bajo costo maestro | Bloqueo D16 |
| VT-03 | Emitir FACTURA desde OV | EMITIDO / PENDING sandbox OK |
| VT-04 | Emitir FACTURA sin OV | No permitido |
| VT-05 | NC CodRef 1/2/3 | Precarga factura |
| VT-06 | ND | Emite o PENDING |
| VT-07 | Guia 52 | Libro guias |
| VT-08 | Interempresa: EMP-1 emite a RUT EMP-2 | Folio/PENDING |
| VT-09 | EMP-2 asocia DTE a OC interna | Calce / destacado si OC no aprobada |
| VT-10 | Anulacion / NC anula | Documento no cobrable |

### Insumos

| ID | Caso | Esperado |
|---|---|---|
| IN-01 | ENTRADA_PROVEEDOR | Stock sube |
| IN-02 | Editar movimiento abierto | OK |
| IN-03 | Cierre bodega | Bloquea alta |
| IN-04 | Reapertura con VB | Permite editar |
| IN-05 | Movimiento malo (negativo) | Rechazo validacion |
| IN-06 | Recepcion OC vs guia | Recepcion OC no mueve; guia si aplica |

### Contratistas

| ID | Caso | Esperado |
|---|---|---|
| CT-01 | Ingreso diario | Linea |
| CT-02 | Proforma BORRADOR > DEFINITIVA | Sin PIN de cadena OC |
| CT-03 | Traspaso / cierre | Asiento FPR si hay cuentas |

### Tesoreria

| ID | Caso | Esperado |
|---|---|---|
| TE-01 | Pago de OC no APROBADO | Bloqueo |
| TE-02 | Pago DTE no CONTABILIZADA | Bloqueo |
| TE-03 | Cartola (si hay archivo QA) | Import; asiento CARTOLA |
| TE-04 | File picker no auto | BLOCKED conocido TES-CARTOLA-IMP |

### Contabilidad

| ID | Caso | Esperado |
|---|---|---|
| CO-01 | Contabilizar DTE con cuenta por item | CONTABILIZADA + asiento |
| CO-02 | Detalle asiento | Cuentas, glosa, origen |
| CO-03 | Cerrar periodo | Compras/Ventas/Teso no ingresan |
| CO-04 | Reabrir | Operacion vuelve |
| CO-05 | Borrar cuenta con movimiento | 409 / inactivar |

## 3. Documentos malos (assert rechazo)

No parchear validacion para que pasen: OV bajo costo, OC vacia, FACTURA libre, pago OC pendiente, DTE sin cuenta al contabilizar, movimiento que deja stock negativo si la regla lo prohibe, usuario sin grupo (no admin) enviando OC.

## 4. Fases de ejecucion

0. Plan + health (este archivo).  
1. Front: area, roles, usuarios, eslabones, VB.  
2. Paralelo por modulo tras 1.  
3. Consolidar; fix solo bugs criticos de producto.  
4. Sesion `docs/sesiones/` 1536x960 **solo** si hubo cambio de UI. Plantillas skill antes-despues. Diseno C1-C10.

## 4b. Mapeo harness UI (2026-12-02)

| Caso | Script / ID recorder |
|------|----------------------|
| FASE 1 | `run-fase1-parametrizacion.mjs` / `F1-*` |
| Smoke ventas+compras | `run-e2e-completo-ui.mjs` o fase `smoke` en `run-e2e-sistema-ui.mjs` |
| Sistema completo | `run-e2e-sistema-ui.mjs` (`--only=` por modulo) |
| OC-01..10 | `steps-modulo-compras.mjs` / `run-modulo-compras.mjs` |
| VT-01..08, CO-01 ventas | `steps-modulo-ventas.mjs` |
| IN-* | `steps-modulo-insumos.mjs` |
| CT-* | `steps-modulo-contratistas.mjs` |
| TE-* | `steps-modulo-tesoreria.mjs` |
| CO-* contabilidad | `steps-modulo-contabilidad.mjs` |
| Cobertura rutas | `steps-cobertura.mjs` |
| Documentos malos | `steps-documentos-malos.mjs` / `E2E_NEGATIVOS=1` |

Detalle: [ERP/qa-e2e/e2e-multicuenta/README.md](../../ERP/qa-e2e/e2e-multicuenta/README.md).

## 5. Como correr

```text
cd ERP/qa-e2e
set ERP_PERIODO=2026-08
node e2e-multicuenta/run-e2e-sistema-ui.mjs
node e2e-multicuenta/run-e2e-completo-ui.mjs
node e2e-multicuenta/run-emitir-interempresa.mjs
node e2e-multicuenta/run-cobertura-rutas.mjs
node e2e-multicuenta/run-fase1-parametrizacion.mjs
node e2e-multicuenta/run-modulo-compras.mjs
node e2e-multicuenta/run-modulo-ventas.mjs
node e2e-multicuenta/run-modulo-insumos.mjs
node e2e-multicuenta/run-modulo-contratistas.mjs
node e2e-multicuenta/run-modulo-tesoreria.mjs
node e2e-multicuenta/run-modulo-contabilidad.mjs
node e2e-multicuenta/run-documentos-malos-ui.mjs
```

Chrome: `C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe` (playwright-core). Plugin Playwright MCP no esta en esta sesion.

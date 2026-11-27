# Hallazgos QA comercial EMP-EXPORT

Fecha: 2026-11-20. Tenant: `EMP-EXPORT` (ALMAHUE EXPORT SPA). Front `http://localhost:5174`. Health API `db=ok`. Modo real. Playwright (plugin). Sin migrate. Sin DTE live. Sin pago.

Operadores: Elena Rojas (D11, wizard OC). Valentina Diaz (D4, D16, Emitir, stock, libro). Admin solo lookup RUT / claves empresa. Superadmin no operó OV.

## Resumen

| ID | Resultado | Evidencia corta |
|---|---|---|
| D11 cotizacion | **PASS** | Menu Compras sin Cotizaciones. `/compras/cotizaciones` > `/compras/ordenes`. Wizard OC: paso 3 Referencia tipo/folio/fecha. `/comercial/cotizaciones` no abre CRUD. |
| D4 OV sin cadena | **PASS** | Valentina: menu Ventas, sin Compras/Aprobaciones. `/compras/aprobaciones` > home. `/comercial/aprobaciones` > Libro (splat). Wizard OV: Guardar, sin PIN. Confirmar deja `CONFIRMADA`. |
| D16 piso maestro | **PASS** | Con `precioCompra` 2000 en `EX-CEREZA-CAJ`: 400 "No se puede vender EX-CEREZA-CAJ bajo el precio de compra (2000)". Empresa sin `ventaBajoCosto`. Admin Empresas sin combo. |
| D7 lookup RUT | **PASS** | Sociedad `77.032.638-9`. Cliente `76.210.101-7` con `productor: false`. Sin entidad maestro Productor. Menu Parametrizacion > Productores = ficha con flag (hueco conocido, no FAIL). |
| D12 producto/servicio | **PASS** | OV producto exige insumo + bodega. OC servicio: descripcion, sin maestro insumos. |
| D13 stock al confirmar | **PASS** | Confirmar OV folio 1000: stock FRIG 1200 > 1199. Factura no emitida. |
| D14 stock positivo | **PASS** | Confirmar 99999 cajas: 400 "Stock insuficiente en la bodega". Tránsito AlmaWeb no cubierto (SKIP conocido). |
| D15 splits bodega | **PASS** | Linea con `splits` bodega FRIG. UI stock por bodega `/insumos/stock`. Sobrestock bloqueado al confirmar. |
| D17 FLETE | **LIMIT** | API acepta `tipoLinea` FLETE/RECARGO. Canonical DTE recargo SII no auditado (deuda conocida). No se emitió DTE. |
| Emitir | **PASS** | FACTURA (desde OV), NC, ND, GUIA. Sin COTIZACION/NP/OC. Libro ventas: "Solo DTE emitidos". No se pulsó Facturar. |
| Stock bodega | **PASS** | `/insumos/stock` visible a Valentina. Saldo físico post-OV 1199. |

**Bugs nuevos:** ninguno de producto en el foco D11 / D4 / D16.

## Detalle foco

### D11 - Cotizacion no es menu ni CRUD

Elena, menu Compras: Ordenes de compra, Aprobaciones, Recepciones, Libro, Notas de cobro, Reporteria. Sin item Cotizaciones.

URL `/compras/cotizaciones` redirige a `/compras/ordenes` (listado "Ordenes de compra").

Wizard `/compras/ordenes/nueva`: texto "El documento de inicio es la OC. La cotizacion recibida (folio y fecha) se anota en el paso 3, sin adjunto." Pasos 1 Datos, 2 Items, 3 Referencia. Campos Tipo/Folio/Fecha referencia en codigo y paso 3. Guardar borrador vs Enviar a aprobacion. No se envio a cadena (corrida comercial).

Valentina `/comercial/cotizaciones`: no hay pantalla CRUD; cae a home por falta de `compras` (el Navigate interno apunta a ordenes). Restaurar cotiz > OC seria FAIL; no ocurrio.

### D4 - Valentina guarda OV sin bandeja

Login `vdiaz@almahuexport.cl`. Menu: Ventas + Insumos. Sin Compras. Sin bandeja OC.

`/compras/aprobaciones` no lista OC (sale a Panel). `/comercial/aprobaciones` no existe (`comercial/*` > Libro de ventas).

Listado OV: "Guarde la orden (valida stock) y facture desde Emitir DTE." Boton Nueva orden. Sin PIN.

Wizard nueva OV: Guardar (no Enviar a aprobacion). Subtitulo stock por bodega; cuenta en Libro despues de facturar.

API Valentina: POST documento `BORRADOR` folio 1000; POST `.../confirmar` > `CONFIRMADA`. Sin cadena, sin `aprobacionCadena`. No Emitir DTE.

### D16 - No vender bajo precio de compra si hay maestro

Setup transitorio (local): `Insumo` `EX-CEREZA-CAJ` `precioCompra=2000` (costoPromedio 1850). Restaurado a 0 al cerrar.

POST OV precio 1500, Valentina, `EMP-EXPORT`: **400** `No se puede vender EX-CEREZA-CAJ bajo el precio de compra (2000)`.

POST OV precio 2100: crea documento; confirmar OK.

GET empresas: **no** hay `ventaBajoCosto`. `EmpresasPage` no tiene combo merma / venta bajo costo.

## Emitir / libro / stock

Emitir `/comercial/emitir`: "Seleccione orden de venta". Otras emisiones sin OV: Nota de credito, Nota de debito, Guia de despacho. OV 1000 Confirmada "Lista para DTE" con Facturar. **No se facturo.**

Libro ventas: "Solo DTE emitidos. La orden de venta se gestiona en Ventas > Ordenes de venta y se factura en Emitir DTE." Periodo 2026-08 sin DTE. Sin cotizacion ni NP.

Stock: pantalla existe. Movimiento al confirmar: 1 caja FRIG.

## Deudas conocidas (no FAIL)

- DTE / GoSocket / SII live: no ejecutado (pedido).
- SMTP PIN, cobranza R4-18, workflows-admin legacy.
- Recepcion OC no mueve stock.
- D17 canonical FLETE vs recargo SII.
- Productor: flag lookup + ficha; no entidad `Productor`.
- H14 prod.
- Borrador OV 1001 (intento overstock) queda `BORRADOR`; no confirmar.

## Notas de corrida

- Health: `{"status":"ok","db":"ok"}`. Front 200.
- Periodo Valentina: 2026-08 ABIERTO (no se cerro mes).
- Fecha documento OV: 2026-08-15 (periodo de sesion).
- Un insumo EXPORT: `EX-CEREZA-CAJ`. Un cliente: Importadora Pacific Fruit SpA.
- Texto wizard OV "Demo: pruebe RUT ..." aparece en Modo real (cosmética, no FAIL).
- No JWT, no passwords, no PIN en este archivo.

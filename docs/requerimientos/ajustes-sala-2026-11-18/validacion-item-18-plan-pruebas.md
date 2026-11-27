# Validacion ejecutable: item #18 / CU-12

Agente: Composer QA. Fecha de elaboracion: 2026-11-25.

Referencias:

- Caso de uso: `casos-de-uso.md` (CU-12, #18).
- Plan macro: `plan-pruebas.md` seccion **P-12** (no reemplaza ese bloque; lo desglosa en pasos ejecutables).
- Contraste codigo: `contraste-codigo.md` fila P-12.
- Corrida 18/11: `resultados-pruebas.md` (P-12 fallo: sin periodo `CERRADO` y sin gris Agrosoft).

Alcance: compra, venta y tesoreria siguen el **mes contable** (`PeriodoContable.estado`). No tienen candado propio de modulo (eso es CU-10 en contratistas/insumos). Cerrado el mes contable: **se mira, no se ingresa** (pantalla gris / no guardar, as-is Agrosoft [42:55]). Abierto: operan.

Fuentes de sala: Mari [39:45] a [43:32] en transcripcion 18/11.

## Contraste con P-12 del plan macro

| Aspecto | P-12 (`plan-pruebas.md`) | Este documento |
|---|---|---|
| Granularidad | Una fila de resultado sala vs codigo | Casos **P-18-01** a **P-18-12** con precondiciones, pasos, API/UI |
| Periodo CERRADO | Si no hay uno, **no cerrar**; anotar hueco | P-18-02 y P-18-10 formalizan solo lectura de estados |
| Gris Agrosoft | Esperado en OC, OV y tesoreria | P-18-04, P-18-05, P-18-06 miden overlay / `pointer-events` vs aviso texto |
| Candado propio | No boton de cierre de modulo en los tres | P-18-01 y P-18-09 vs Traspaso / Cierre bodega |
| Atajo que no acredita | Un 400 solo en OC no basta | P-18-03 aislado + P-18-05 y P-18-06 obligatorios |

## Estado ACTUAL esperado (producto hoy)

Corrida honesta contra el codigo local vigente. **No** es pase de sala; es baseline para saber si un cambio rompio o arreglo algo.

| Modulo | Gate backend | UI alta |
|---|---|---|
| Compras (OC) | `compras.service.ts` `assertPeriodoAbiertoParaFecha` en crear/editar OC (400 si mes `CERRADO`) | `OrdenCompraWizardPage`: `AvisoFechaPeriodo` `modo="cierre"` (texto amarillo). **Sin** overlay gris ni deshabilitado global del wizard |
| Ventas (OV) | `comercial.service.ts` `createDocumento`: **sin** el mismo assert al guardar OV | `EmitirDocumentoPage` modo OV: `AvisoFechaPeriodo` `modo="cierre"` en fecha emision. Formulario editable; fallo tardio posible en contabilizar / emitir DTE |
| Tesoreria | `tesoreria.service.ts`: **sin** `assertPeriodoAbierto` en altas vistas en P-12 (cartolas, pagos, flujo caja usan aviso suelto o nada) | Pantallas operativas sin gris tipo comprobante cerrado |
| Compras / venta / teso | **No** existe `PeriodoCierreCompras` ni equivalente | **No** boton Reabrir / Cerrar modulo (distinto de Contratistas > Traspaso o Insumos > Cierre bodega) |

Evidencia corrida 18/11 (`evidencia/observaciones.json` `p12`): `avisoCierre: true`, `gris.pointer: auto`, `gris.opacity: 1`, `ovAviso: false` con sesion noviembre 2026 y sin mes cerrado forzado.

## Estado objetivo SALA (pase P-12)

Cuando CU-12 este implementado, un caso **P-18-xx** solo pasa si:

1. No hay cierre particular de compra, venta ni tesoreria (sigue atado solo al mes contable).
2. Con un periodo contable `CERRADO` que cubra la fecha del documento: consulta y navegacion **permitidas**; campos de alta/edicion y acciones Guardar / Enviar / Importar / Pagar en **modo solo lectura o gris** (paridad Agrosoft), no solo un toast o 400 al final.
3. Los tres modulos se comportan **alineados** (un 400 solo en OC **no** acredita el caso).
4. Con periodo `ABIERTO` para esa fecha: flujo normal (regresion P-18-08).

## Entorno y limites de corrida

Igual que `plan-pruebas.md`:

- Empresa **ALMAHUE EXPORT SPA** (`EMP-EXPORT`). Front `http://localhost:5174`. API `http://localhost:3001/api/v1`.
- Playwright; viewport no menor que la ventana; captura pagina completa.
- **No** cerrar ni reabrir periodo contable en corrida compartida.
- **No** guardar, pagar ni contabilizar solo para foto.
- Si todos los periodos visibles estan `ABIERTO`: ejecutar P-18-01, P-18-02, P-18-08, P-18-09, P-18-10 y anotar *sin candado gris observable* en P-18-04 a P-18-06 (como en `resultados-pruebas.md`).

Operadores sugeridos (seed holding, clave `demo123`):

| Rol | Usuario | Pantallas P-18 |
|---|---|---|
| Compras | Elena Rojas | OC wizard, listado OC |
| Ventas | Valentina Diaz | Emitir DTE modo OV / ordenes venta |
| Tesoreria | Irene Soto | Cartolas, Pagos o Flujo de caja |
| Contabilidad (solo lectura periodos) | quien tenga `contabilidad:read` | Periodos contables |

Headers API: `Authorization: Bearer <jwt>`, `x-empresa-id: EMP-EXPORT` (si aplica al cliente).

---

## Casos ejecutables

Convencion por caso:

- **Esperado SALA**: pase del item #18.
- **Esperado ACTUAL**: resultado esperado **hoy** (documentacion del hueco).
- **Capa**: `UI`, `API` o `UI+API`.

### P-18-01. Sin candado propio de modulo en compra, venta y tesoreria

| Campo | Detalle |
|---|---|
| Objetivo | Los tres modulos no replican el cierre/reapertura de contratistas o insumos (CU-12 vs CU-10). |
| Precondiciones | Sesion holding en `EMP-EXPORT`. |
| Pasos | 1) UI: menu Compras > Ordenes de compra (wizard y listado). 2) Ventas > Ordenes de venta y Emitir DTE. 3) Tesoreria > Cartolas. 4) Contraste: Contratistas > Traspaso y cierre **o** Insumos > Cierre de bodega (solo mirar, no ejecutar cierre). |
| Esperado SALA | En compras/ventas/tesoreria **no** hay control de estado cerrado/abierto del modulo ni flujo Solicitar reapertura de modulo (P-10). |
| Esperado ACTUAL | Igual: no hay ese boton. Traspaso / Cierre bodega **si** muestran estado de modulo (Reu4). |
| Capa | UI |

### P-18-02. Inventario de periodos contables (solo lectura)

| Campo | Detalle |
|---|---|
| Objetivo | Saber si existe algun `CERRADO` usable para el resto sin mutar datos. |
| Precondiciones | Token con permiso de lectura de periodos. |
| Pasos | API: `GET /contabilidad/periodos-contables`. Anotar `codigo`, `estado` de cada fila. Opcional UI: Contabilidad > Periodos contables (misma tabla). |
| Esperado SALA | Lista coherente con BD; al menos un codigo `aaaa-mm` por mes operativo. |
| Esperado ACTUAL | Igual. Si **ningun** periodo esta `CERRADO`, marcar bloqueante para P-18-04 a P-18-06 y seguir P-18-10. |
| Capa | API (+ UI opcional) |

### P-18-03. API compras: OC en mes contable CERRADO

| Campo | Detalle |
|---|---|
| Objetivo | Verificar el unico gate duro temprano conocido en compras. |
| Precondiciones | P-18-02: existe periodo `YYYY-MM` con `estado === 'CERRADO'`. Token Elena (`compras:write`). Body minimo valido de OC (proveedor, lineas, fecha `YYYY-MM-15`). |
| Pasos | API: `POST /compras/ordenes-compra` con `fecha` en el mes `CERRADO`. **No** repetir en corrida compartida si no hay mes cerrado. |
| Esperado SALA | 400 con mensaje de periodo cerrado **y** (tras implementacion) la UI ya debio impedir el intento (P-18-04). |
| Esperado ACTUAL | 400 `El periodo YYYY-MM está cerrado...` via `assertPeriodoAbiertoParaFecha` / `contabilizar.assertPeriodoAbierto`. **Parcial**: no cubre ventas ni tesoreria. |
| Capa | API |

### P-18-04. UI compras: wizard OC con fecha en mes CERRADO

| Campo | Detalle |
|---|---|
| Objetivo | Contraste gris Agrosoft vs aviso `AvisoFechaPeriodo`. |
| Precondiciones | Periodo `CERRADO` identificado en P-18-02. Login Elena. Ruta `/compras/ordenes/nueva`. |
| Pasos | 1) Fijar fecha del documento en un dia del mes `CERRADO`. 2) Inspeccionar aviso bajo fecha. 3) Playwright: evaluar contenedor del formulario (`pointer-events`, `opacity`, clase `disabled` / overlay). 4) **No** pulsar Guardar ni Enviar a aprobacion (o, si se pulsa en entorno desechable, solo confirmar 400 coherente con P-18-03). |
| Esperado SALA | Pantalla de alta en gris o solo lectura; acciones de guardado deshabilitadas; consulta de OC existente del mismo mes sigue legible (P-18-07). |
| Esperado ACTUAL | Mensaje tipo *El periodo contable YYYY-MM está CERRADO. No se va a guardar.* (`mensajePeriodoFechaNoOperable`, modo `cierre`). Controles siguen con `pointer: auto`, `opacity: 1` (corrida 18/11). **Falla sala**. |
| Capa | UI |

### P-18-05. UI+API ventas: nueva OV con fecha en mes CERRADO

| Campo | Detalle |
|---|---|
| Objetivo | Ventas no debe quedar suelta respecto de compras. |
| Precondiciones | Mes `CERRADO` en P-18-02. Login Valentina. Ruta `/comercial/emitir?contexto=ov` o flujo **Nueva orden de venta** segun menu vigente. |
| Pasos | 1) Fecha emision en el mes `CERRADO`. 2) Revisar `AvisoFechaPeriodo` junto al campo fecha. 3) Medir si botones Guardar / Confirmar stock estan habilitados. 4) Opcional entorno desechable: guardar borrador OV y anotar si API acepta sin assert de periodo. |
| Esperado SALA | Gris / no guardar alineado con OC. |
| Esperado ACTUAL | Aviso `modo="cierre"` presente en `EmitirDocumentoPage`; **sin** gate simetrico a OC en `createDocumento` para `ORDEN_VENTA`. UI editable. **Falla sala**. |
| Capa | UI+API |

### P-18-06. UI tesoreria: ingreso operativo con mes contable CERRADO

| Campo | Detalle |
|---|---|
| Objetivo | Tesoreria sigue el mes contable sin candado propio. |
| Precondiciones | Mes `CERRADO` en P-18-02. Login Irene. |
| Pasos | 1) `/tesoreria/cartolas`: boton Importar / alta visible. 2) Opcional: `/tesoreria/flujo-caja` o Pagos; fecha en mes `CERRADO`; revisar `AvisoFechaPeriodo` si existe. 3) No importar archivo ni registrar pago. |
| Esperado SALA | Acciones de ingreso deshabilitadas o pantalla gris si el mes de la operacion esta cerrado contablemente. |
| Esperado ACTUAL | Importar y formularios activos (`observaciones.json` `p12.tesoreria`). Backend sin `assertPeriodoAbierto` en servicio tesoreria. **Falla sala**. |
| Capa | UI |

### P-18-07. Consulta permitida en mes CERRADO (los tres modulos)

| Campo | Detalle |
|---|---|
| Objetivo | Mari: *se puede revisar, pero no se puede modificar* [40:33]. |
| Precondiciones | Existe al menos un documento (OC, OV o movimiento tesoreria) con fecha en un mes `CERRADO`, o abrir uno historico desde listado. |
| Pasos | 1) Compras: abrir OC existente del mes cerrado en modo ver/editar. 2) Ventas: abrir OV confirmada o borrador del mes. 3) Tesoreria: abrir cartola o compromiso del periodo. |
| Esperado SALA | Detalle visible (no 404). Edicion bloqueada o gris. |
| Esperado ACTUAL | Detalle suele abrir; bloqueo al guardar es desigual (OC 400; OV/teso pueden permitir edicion hasta conflicto posterior). Anotar por modulo. |
| Capa | UI |

### P-18-08. Regresion: mes ABIERTO operativo

| Campo | Detalle |
|---|---|
| Objetivo | Candado no debe bloquear de mas. |
| Precondiciones | Sesion en periodo de trabajo abierto (ej. noviembre 2026 `ABIERTO`, como corrida 18/11). |
| Pasos | 1) OC nueva: fecha en el mes de sesion; campos editables. 2) OV nueva: misma fecha. 3) Tesoreria: pantalla operativa sin overlay gris. |
| Esperado SALA | Los tres permiten alta normal. |
| Esperado ACTUAL | Igual (comportamiento ya observado en P-12 corrida). |
| Capa | UI |

### P-18-09. Contraste negativo con CU-10 (no confundir modulos)

| Campo | Detalle |
|---|---|
| Objetivo | Evitar inventar cuarto candado o copiar Traspaso a compras. |
| Precondiciones | Natalia u operador contratistas; Hugo insumos. |
| Pasos | Mirar Traspaso (estado rojo/verde noviembre) y Cierre bodega. Volver a P-18-01. |
| Esperado SALA | Candado de contratistas/insumos **independiente** del mes contable en la UI; compra/venta/teso solo miran contable (plan integracion CU-12). |
| Esperado ACTUAL | Coherente con `plan-integracion.md` (contratistas cerrado con contable abierto es escenario valido de sala P-10). |
| Capa | UI |

### P-18-10. Limite de corrida sin periodo CERRADO

| Campo | Detalle |
|---|---|
| Objetivo | Documentar imposibilidad de ver gris sin datos. |
| Precondiciones | P-18-02: todos los periodos `ABIERTO`. |
| Pasos | Ejecutar P-18-04 a P-18-06 solo en modo inspeccion (fecha forzada en UI hacia mes hipotetico si el combo lo permite, **sin** cerrar periodo). Anotar en informe. |
| Esperado SALA | N/A hasta existir mes cerrado de prueba. |
| Esperado ACTUAL | Resultado **Falla (hueco de datos)** para gris; contraste codigo sigue valido (`contraste-codigo.md`). Igual que fila P-12 en `resultados-pruebas.md`. |
| Capa | UI |

### P-18-11. Contabilizar / asiento rechaza periodo CERRADO (referencia, no sustituto de CU-12)

| Campo | Detalle |
|---|---|
| Objetivo | Separar gate de **contabilizar** del de **pantalla gris** de operacion diaria. |
| Precondiciones | Conocer un `periodoYm` `CERRADO`. |
| Pasos | Leer `contabilizar.service.ts` `assertPeriodoAbierto` o ejecutar en desechable un POST de contabilizacion con fecha en mes cerrado. **No** contabilizar documentos productivos en corrida compartida. |
| Esperado SALA | Operacion diaria bloqueada **antes** de llegar a contabilizar. |
| Esperado ACTUAL | Contabilizar falla con periodo cerrado; operaciones comercial/teso pueden haber persistido antes. **No acredita** CU-12 por si solo (ver `plan-pruebas.md` linea 37). |
| Capa | API |

### P-18-12. Spec Jest compras (opcional, no pase de sala)

| Campo | Detalle |
|---|---|
| Objetivo | Evitar confundir prueba unitaria de OC con pase integral P-12. |
| Precondiciones | `ERP/erp_back`. |
| Pasos | `npx jest --runInBand --testPathPattern="compras.service.spec" --testNamePattern="periodo|assertPeriodo" --verbose` (ajustar patron si el spec nombra distinto). |
| Esperado SALA | N/A. |
| Esperado ACTUAL | Si hay test de periodo cerrado en OC, PASS confirma solo compras. **No** sustituye P-18-05 ni P-18-06 (`resultados-pruebas.md`: Jest no acredita P-01 a P-24). |
| Capa | API (local) |

---

## Matriz resumen

| ID | Enfasis | Pase hoy (ACTUAL) | Pase sala (objetivo) |
|---|---|---|---|
| P-18-01 | Sin candado modulo | Cumple | Cumple |
| P-18-02 | Inventario periodos | Cumple | Cumple |
| P-18-03 | API OC cerrado | Parcial (solo API compras) | Integrado con UI gris |
| P-18-04 | UI OC gris | No cumple | Cumple |
| P-18-05 | UI/API OV | No cumple | Cumple |
| P-18-06 | UI tesoreria | No cumple | Cumple |
| P-18-07 | Consulta vs edicion | Parcial | Cumple |
| P-18-08 | Regresion abierto | Cumple | Cumple |
| P-18-09 | vs CU-10 | Cumple | Cumple |
| P-18-10 | Sin mes CERRADO | Anotar hueco | Anotar hueco |
| P-18-11 | Contabilizar | Referencia | No sustituto |
| P-18-12 | Jest OC | Opcional | No sustituto |

## Orden sugerido de ejecucion

1. P-18-02 (define si hay `CERRADO`).
2. P-18-01 y P-18-09 (alcance y no mezclar con Traspaso).
3. P-18-04, P-18-05, P-18-06 (nucleo gris; si P-18-10 aplica, documentar y no forzar cierre).
4. P-18-03 y P-18-07 (API y consulta).
5. P-18-08 (regresion).
6. P-18-11 y P-18-12 (opcional, no confundir con pase).

Alineado con `plan-pruebas.md`: ejecutar gris de compra / venta / tesoreria **antes** de casos de reapertura de modulo (P-10 / P-11 / CU-13).

## Evidencia

Guardar capturas bajo `evidencia/` con prefijo sugerido `p18-0N-...` y anotar en el informe de corrida el enlace a este archivo y a la fila P-12 de `resultados-pruebas.md`.
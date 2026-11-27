# Matriz Ola A: dolor, escala, entrega y prueba front

Fecha: 2026-11-23. Trazabilidad desde el plan maestro **organigrama escalas 18/11** (olas A/B/C, seccion 8 mapa superficies, criterios exito operador), [`plan-integracion.md`](../aprobaciones-multimodulo-2026-11-20/plan-integracion.md) (CU y huecos as-is) y filas **Compras / Contratistas / Insumos** de [`alcance-modulos-y-submodulos-2026-11-23.md`](../alcance-modulos-y-submodulos-2026-11-23.md).

**Alcance de esta matriz:** cadena por monto en **Compras (OC y bandeja)**, **Notas de cobro**, **Insumos (OC tipo insumo, orden de aplicacion, consumo packing, bandeja)** y **Contratistas (proformas y bandeja)**.

**Excluido aqui (otro flujo u otro documento):** VºB reversa / reapertura de modulo (rama paralela, no `NodoEscalaAprobacion`); **OV Ventas** (D4 cerrado, sin `AprobacionOv`).

**Lectura de columnas**

| Columna | Significado |
| :--- | :--- |
| Superficie | Submódulo o documento del alcance 23/11 |
| Dolor | Que duele al operador; referencia transcripcion o fila alcance |
| Arbol escala | Uno de **Compras** \| **Insumos** \| **Contratistas** (`moduloCadenaDeTipo` + `ramaDocumentoId`) |
| Entregable codigo/UI | Cambio visible o paridad motor esperada (no promesa de implementacion en este archivo) |
| Prueba Playwright front | Caso del [`plan-pruebas.md`](plan-pruebas.md) organigrama (P-ORG) o multimodulo (P-C / P-I / P-CTR / P-NEG); Fase 4 plan maestro si no hay ID dedicado |
| Gap ID | Gaps del plan maestro o # sala |
| Ola | A operativa \| B estructura PDF \| C colindante |

Empresa de corrida: **ALMAHUE EXPORT SPA** (`EMP-EXPORT`). Analogos EXPORT en multimodulo: Elena, Felipe, Natalia, Paula, Bruno. Sin `admin@` en cadena ni PIN solo para foto.

---

## Matriz

| Superficie | Dolor | Arbol escala | Entregable codigo/UI | Prueba Playwright front | Gap ID | Ola |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| Compras > Ordenes de compra | Triple aviso y triple fila en primer eslabon OR (Mario/Mari/Lupe); alcance: primer eslabon indistinto (#26, fila Organigrama 23/11) | **Compras** | `persistirFilasPaso` + `notificarPasoPendiente` en `compras.service.ts`: una fila `AprobacionOc` y un aviso por paso OR; espejo revisar en contratistas/proforma | P-ORG-01; multimodulo P-C01 | G4, #26 | A |
| Compras > Ordenes de compra | Conta emite gasto Comex y la cadena sigue jefatura del emisor, no del gasto (`[02:00:39]` 18/11; CU-COMPRAS-03; alcance OC: area del documento) | **Compras** | `OrdenCompraWizardPage.tsx`: default `ramaDocumentoId` = area del **gasto** (Comex/Admin/Agricola/Packing), no «Area del emisor»; preview antes de enviar | P-ORG-L-EMISOR; P-ORG-24; multimodulo P-C03 | G3 | A |
| Compras > Ordenes de compra | Monto sobre tope jefe Comex debe subir a gerencia comercial (Martin), no siempre GAF (`[02:01:31]`; mapa correo; alcance cadena por monto) | **Compras** | Motor `buildCadenaDesdeGrupo` + organigrama: `padreCargoId` Comex > gerencia comercial; sync mantiene subarea Comex > padre Compras (G6) | P-ORG-27; P-ORG-20; multimodulo P-C04 | G6, CU-COMPRAS-04 | A+B |
| Compras > Ordenes de compra | Preview muestra escalera completa hasta GG aunque el monto no sube (13/11 `[37:33]`) | **Compras** | Preview wizard + API `preview-cadena`: solo eslabones activos por `eslabonCubreMonto`; front alinea lista con `approval-engine` | Fase 4 plan organigrama «13/11 insumos» (misma regla en OC); multimodulo preview en P-C03/P-C04 | G16 | A |
| Compras > Ordenes de compra | Jefatura emisora se auto-visa con PIN en lugar de escalar al jefe (choque 13/11 vs sala 18/11; CU-COMPRAS-11) | **Compras** | `approval-engine.ts` / envio OC: solicitante con tope suficiente **no** cierra solo; primer pendiente = jefe del area o siguiente eslabon | multimodulo P-NEG-02; P-C11 | G17, CU-COMPRAS-11 | A |
| Compras > Ordenes de compra | Selector «Enviar a» vacaciones: default jefe del area; sin carrera paralela (#32/#33; alcance selector destinatario) | **Compras** | Combo limitado al primer eslabon resuelto + default primer aprobador del grupo documento; DTO `destinatarioUsuarioId` | P-ORG-08; P-ORG-L-VACACIONES; multimodulo P-C08 | G5, #33 | A |
| Compras > Ordenes de compra | OC con fecha fuera del periodo de sesion sin aviso (alcance 23/11 Compras OC) | **Compras** | Warning o confirmacion al enviar a aprobacion si `form.fecha` != banner periodo (sin confundir con mes contable CERRADO) | multimodulo P-C10 | G26, #11, CU-COMPRAS-10 | A |
| Compras > Aprobaciones | Pendientes del mes de trabajo ocultos sin marcar «Todos» (#40; alcance: visibles sin filtro adicional) | **Compras** | `ComprasPages.tsx` + `filterBandejaAprobaciones`: pendientes siempre visibles en periodo activo | P-ORG-15; multimodulo P-C09 | G11, #40 | A |
| Compras > Aprobaciones | Visador no ve imputacion al firmar (cuenta, CC, elemento, area); alcance Aprobaciones detalle completo | **Compras** | Modal bandeja OC: lineas con cuenta, centro, elemento y area por linea (no solo cabecera) | multimodulo P-C15; P-ORG-18 si aplica | CU-COMPRAS-15 | A |
| Compras > Aprobaciones | Aviso al visador correcto del primer eslabon (#10 Mari) | **Compras** | `notificarPasoPendiente` al unico aprobador efectivo del paso OR recortado | P-ORG-01 (notificacion); corrida observar campana/correo sin PIN innecesario | G26, #10 | A |
| Compras > Notas de cobro | Fran contabiliza directo; sala 18/11 `[02:15:05]`: pasan por aprobaciones y al aprobar se genera asiento (alcance 23/11 Notas de cobro) | **Compras** | Ciclo paridad OC: `ramaDocumentoId`, bandeja PIN, filas de aprobacion, `contabilizar` solo post-visa; `NotasCobroPage.tsx` + `notas-cobro.service.ts` | **Ola C:** multimodulo P-C19, P-C20 (sin contabilizar para destrabar salvo contraste visado) | G10, #14, CU-COMPRAS-19/20 | C |
| Compras > Notas de cobro | Nota embarcador: mismo visado que gasto directo; total informativo vs seleccion (alcance embarcador) | **Compras** | Misma cadena compras + reglas asiento debe/haber al visar; lista y orden de facturas en UI | **Ola C:** P-C20; P-ORG-17 (orden lista) | G10, CU-COMPRAS-20 | C |
| Insumos > Ordenes de insumos | OC `tipo=INSUMOS` usa cadena del modulo Insumos, no Comex ni conta (alcance madre/hijas; reaprueba si sube monto) | **Insumos** | `moduloCadenaDeTipo('INSUMOS')`; wizard y bandeja `esInsumos`; preview grupo rama abastecimiento x Insumos | multimodulo P-I01, P-I03; P-ORG-25 | G25, CU-INSUMOS-01 | A+B |
| Insumos > Aprobaciones | Misma bandeja/periodo que compras: preview corta y pendientes visibles (alcance Aprobaciones insumos) | **Insumos** | Bandeja insumos en `ComprasPages.tsx` con mismos filtros periodo que OC servicio | P-ORG-15 (criterio periodo); multimodulo P-I01 bandeja | G11, G16 | A |
| Insumos > Ordenes de aplicacion | Consumo agricola: cadena insumos, baja stock al aprobar (13/11 preview corta; alcance aplicacion) | **Insumos** | Flujo orden aplicacion: preview cadena modulo Insumos; aprobacion dispara movimiento stock | Fase 4 plan organigrama «13/11 insumos»: preview corta, emisor con tope envia, aprobar mueve stock | G16, G17 | A+C |
| Insumos > Ordenes de aplicacion | Si el solicitante podria visar, igual envia y recibe aviso para revisar (13/11 `[36:45]`, `[44:04]`) | **Insumos** | Envio obligatorio a bandeja insumos sin auto-cierre; notificacion al emisor-jefe | Misma corrida Fase 4 13/11; multimodulo P-NEG-02 analogo | G17 | A |
| Insumos > Consumo por packing | Analista declara y **jefatura aprueba** (alcance 23/11; 13/11 consumo packing con aprobacion) | **Insumos** | Cablear consumo packing a motor Insumos (bandeja + PIN jefatura), existencia totalizada entre bodegas | Fase 4 plan organigrama «consumo packing»; sin P-ID dedicado en multimodulo nov 2026 | G18 | C |
| Insumos > Ordenes de insumos | JT en insumos escala a gerencia comercial, no a MJ conta (sala «pasteles a sus pasteles»; CU-INSUMOS-03) | **Insumos** | `padreCargoId` cargo JT Insumos > gerencia comercial en arbol Insumos | P-ORG-27; multimodulo P-I03 | CU-INSUMOS-03 | A+B |
| Contratistas > Proformas | Proforma no debe ganar «primer clic» en pool OR; llega al jefe de la rama (#32; alcance Organigrama 23/11) | **Contratistas** | `resolverCadenaProforma` + recorte OR; `marcarProformaDefinitiva` destinatario default jefe | P-ORG-07; multimodulo P-CTR01 | G4, #32, CU-CTR-01 | A |
| Contratistas > Aprobaciones | Jefe ve proformas pendientes y visa con PIN; no cada ingreso diario (alcance Contratistas Aprobaciones) | **Contratistas** | `AprobacionesContratistasPage.tsx` bandeja DEFINITIVA/PENDIENTE; PIN Bruno analogo JT | multimodulo P-CTR04; P-ORG-26 escalamiento | CU-CTR-04 | A |
| Contratistas > Proformas | Sobre tope o JT ausente escala a Martin, no backup GAF (CU-CTR-02; sin gerencia N2 en arbol CTR) | **Contratistas** | Escala por monto solo dentro arbol Contratistas; topes distintos de insumos (JT dual cargo) | P-ORG-22; P-ORG-26; multimodulo P-CTR02 | G15, CU-CTR-02, CU-INSUMOS-02 | A+B |
| Contratistas > Proformas | Selector destinatario y vacaciones con misma regla que OC (#33) | **Contratistas** | Combo proforma = primer eslabon cadena CTR; default jefe rama documento | P-ORG-08; multimodulo P-CTR03 | G5, CU-CTR-03 | A |
| Compras > Aprobaciones (transversal) | Monto exacto en limite de eslabon y alerta si supera tope GG (05/11 `[01:03:55]`) | **Compras** (y escalamiento a Direccion) | Mensaje `excede_vertice` en preview/envio; cifra vértice Pendiente de dato hasta MJ | P-ORG-L-TOPE-EXACTO, P-ORG-L-TOPE-MAS1 (skip si Pendiente de dato); negativo GG Fase 4 | G9, G23 | A+B |

---

## Resumen por ola (conteo de filas)

| Ola | Filas | Modulos |
| :--- | ---: | :--- |
| **A** (sin contar solo C ni filas A+B) | 16 | Compras OC/bandeja (9), Insumos OC/bandeja/aplicacion envio (3), Contratistas (3), cross tope parcial en A |
| **A+B** | 4 | Escalamiento gerencia Comex, OC insumos madre, JT insumos > Martin, limites tope GG |
| **C** | 3 | Notas cobro gasto directo y embarcador (2), consumo packing (1) |
| **A+C** (etiqueta en columna Ola) | 1 | Orden de aplicacion: cadena + stock al aprobar |

**Total filas en tabla:** 23.

## Exclusiones declaradas

| Tema | Motivo |
| :--- | :--- |
| Ventas > OV / Emitir DTE | D4: sin cadena PIN |
| Administracion > VºB reversa | Flujo por rama; G19 fuera del mapa seccion 8 |
| Contratistas > Ingreso diario PIN labor | CU-CTR-10: VB en proforma, no escalon monto |
| Insumos > Consumo manual / recetas | Alcance: sin cadena al crear |

## Estado codigo (auditoria Ola A, 2026-11-23)

Fuente: subagente [Auditoria Ola A codigo](eac974eb-1641-4264-8052-673a7a3fa00f). Leyenda: **HECHO** | **PARCIAL** | **HUECO**.

| Gap / tema | Estado | Siguiente paso P1 |
| :--- | :---: | :--- |
| G4 / #26 OR OC | **HECHO** | Runtime + Jest AND/OR/rearme ([OR bandeja compras CTR](1961602f-0384-4211-8044-6059313bf5a2), [Parche Jest G3 compras](ad60b1ae-18ce-4bff-88c0-0e176b0aa99b)) |
| G4 / #26 / #32 proforma | **HECHO** | Un titular + un aviso; bandeja filtra por `aprobadorId`; OR firma via paso vivo back |
| G3 area documento | **HECHO** | [Ola A G3 proforma](dd536e67-a7d5-44f2-b283-c3a184b5f9a6): `rama-documento.ts`, API exige rama, wizards sin default emisor |
| G16 preview truncada | **HECHO** | QA datos escala si falla demo |
| G17 emisor envia bandeja | **HECHO** | Sin auto-definitiva superadmin sin cadena; `PROFORMA_ENVIADA` + selector destinatario #33 |
| G11 / #40 bandeja periodo | **HECHO** | Validar estado `PENDIENTE` vs API |
| Detalle visa #22 | **HECHO** | `TablaLineasOc` cuenta + elemento en bandeja (dd536e67) |

Orden implementacion recomendada: **Playwright P-ORG / P-CTR01** > Ola B datos PDF (Ola A CTR runtime cerrada en codigo 23/11).

## Referencias rapidas

- Mapa superficies (plan seccion 8): Compras OC A+B; notas cobro **C**; insumos aplicacion/packing **A+C**; proformas **A**.
- Criterios exito operador Ola A (plan seccion 5): area Comex en preview, un aviso OR, bandeja Mari sin Todos, detalle imputacion OC, proforma al jefe.
- Pruebas Playwright: priorizar [`plan-pruebas.md`](plan-pruebas.md) (P-ORG) y [`../aprobaciones-multimodulo-2026-11-20/plan-pruebas.md`](../aprobaciones-multimodulo-2026-11-20/plan-pruebas.md) (P-C / P-I / P-CTR); informe en `docs/qa/resultados/YYYY-MM-DD-organigrama-escalas-front-e2e.md`.
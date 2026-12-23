# Cruce sheet / chats / reuniones / PTT - 22/12/2026 (post-edicion Carlos)

**Backlog vivo:** [`pendientes-cliente-2026-12-22.md`](pendientes-cliente-2026-12-22.md).

| Parametro | Detalle |
|---|---|
| **Corte sheet** | Relida 22/12/2026 18:21 UTC (MCP Drive). Carlos edito Seguimiento. |
| **Sheet** | [Validacion ERP Almahue](https://docs.google.com/spreadsheets/d/1CXzbGU_zGixqNtsKCKtj98nNfEPo87MD22tVp3Av2o0/edit?gid=1910355815) pestaña **Seguimiento** (gid `1910355815`) + **Resumen**. |
| **Jerarquia** | Transcripcion (Mari / MJ / Fran / Lupe / Mario / Agustin) > PTT / WhatsApp. Carlos en demo no cierra requisitos; **si** manda el estado de la sheet cuando el pide borrar `corregido` de pendientes. |
| **No reabrir** | D4 (aprobacion solo OC) · D11 (sin CRUD cotizaciones) · OV sin cadena |
| **Fila 174** | La observacion ("se listan los items") es de un **error anterior**, no de la correccion actual. Tratar 174 como **a revisar**, igual que 173 y 175. |

**Conteo sheet ahora (Resumen):** 383 funciones · 13 `Rechazado` · 7 `OK` · 22 `corregido` (15 de 02/12 + 7 que Carlos paso hoy: filas 9, 18, 22, 23, 24, 25, 26) · 203 En prueba · 138 Pendiente de prueba.

**Sacados de pendientes abiertos:** 7 filas sheet (Bastian, correos, organigrama 22-26). En el unificado eran 3 huecos (A-14, C-7/S-18, S-22..26).

**Video 23/12 (sin deploy):** [`2026-12-23-video-reunion-nc-nd.md`](../qa/resultados/2026-12-23-video-reunion-nc-nd.md). DTE nuevos FA **105** / NC **76** / ND **65**. Sello PDF sigue G-3. Visor ERP 112/111 bien. Carlos deja fila **175 Rechazado**. Huecos nuevos en §2.5. No se borro nada cerrado.

---

## Revision tecnica 173 / 174 / 175 (codigo; sin deploy)

Fuente extra: [`docs/qa/resultados/2026-12-22-logs-comex-nc-nd-mari.md`](../qa/resultados/2026-12-22-logs-comex-nc-nd-mari.md). No se parcheo: Carlos pidio revisar. El 50% de CodRef 3 es deliberado en codigo; cambiarlo no es un parche obvio.

| Fila | Sheet ahora | Pedido | Que hay en codigo | Veredicto |
|---|---|---|---|---|
| **173** | `Rechazado` Alta. "No permite ingresar una observacion" | Feedback sheet (Emitir Factura) | En `EmitirDocumentoPage` hay textarea **Comentario** (`observaciones`), hint "GoSocket Observaciones / ExtraInfoDoc". Sale en paso 3, o antes si es EXPORTACION. Se manda en el payload. | **En revision.** El control existe con otro nombre y en el ultimo paso. No falta el campo. Retest con Mari/Fran: paso 3, label Comentario. Si piden el texto "Observacion", es UX. |
| **174** | `Rechazado` Alta. Feedback: no llama el articulo del 110. Obs **vieja**: "se listan los items". | Fran 01/12 `[16:39]` + Mari PTT 12:21 | `aplicarOrigenErpCargado` copia `lineasNcONeto`. Si la FA no tiene `insumoId` (FLETE/SERVICIO Comex), el combo de catalogo queda vacio. NC 75 cargo SKU Cereza, no la linea origen. Al elegir origen, CodRef default **3** y `rebajarPrecioNcCodRef3` (x0.5). | **Abierto / a revisar.** No cerrar por la obs. Hereda texto/monto; no un producto maestro si el 110 no lo tenia. Fran tambien pidio editar texto de servicio. |
| **175** | `Rechazado` Alta. "NC y ND emite el documento contrario" | Mari PTT 12:21 + sheet | `mapTipoDte` / `mapTipoDteErp`: NC export = **112**, ND export = **111**. Logs 21/12: NC 74 SII dice Credito; ND 64 dice Debito. El visor local titula `tituloVisorPdfDte` (ya no "Factura"). El sello del PDF lo pinta GoSocket. | **Local cerrado 22/12.** I/O 112/111 correcto. Visor ERP: NC 61 dice 112. Sello GoSocket de ese PDF sigue en Debito: G-3 / partner, sin plantilla inventada. |

**M-03 / M-04 (no estan en la sheet; salen del PTT):**

- M-04 mitad 68k/34k: **Local cerrado 22/12.** El wizard ya no llama `rebajarPrecioNcCodRef3`.
- M-03 USD en pesos: **Local cerrado 22/12.** UI `fmtMontoSegunDocumento`. `montoOtraMoneda` persiste CLP (USD * TC) para OtraMoneda PESO CL.

---

## 1. Cerrado (Carlos en sheet + prod 22/12)

No repetir en Huecos. En prueba / Pendiente de prueba **no** son cierre.

### 1.1 Prod 22/12 (informes QA)

| Que | Origen | Evidencia |
|---|---|---|
| Cadena por rol (OC, D4 intacto). Fran = **solicitante**, no N1 | Fran 18/12; Carlos al ver prod | `2026-12-22-deploy-cadenas-por-rol-prod.md` |
| Wipe articulos (familias se quedan) | MJ WhatsApp 22/12 | `2026-12-22-wipe-maestro-articulos-prod-mj.md` |
| Maestro Excel (13) **179** SKU EMP-1 y EMP-2. EMP-3 no | Carlos + Mari PTT 12:58 | `2026-12-22-reload-maestro-xls-prod.md` |
| Carga 711 de la manana | Mari PTT | Superada por el 179. No rehacer |
| Periodo demo no queda en agosto | Carlos (front) | deploy periodo demo 22/12 |
| Menu eslabon sin scroll horizontal | captura prod | mismo deploy cadenas |

### 1.2 Sheet `corregido` / `OK` (salen de pendientes)

**7 filas que Carlos paso a `corregido` hoy** (antes Rechazado):

| Fila | Que | Obs equipo |
|---|---|---|
| 9 | Usuarios editar: bloquear/eliminar Bastian | Se realiza correccion |
| 18 | Config correos editar (REVISAR EN REUNION) | Se realiza correccion |
| 22-26 | Organigrama area/escala/admin/suplencia "mas facil desde el usuario" | se realiza actualizacion de sistema |

**15 `corregido` de reunion 02/12** (siguen cerrados): 19 organigrama listar; 137 jornada CTR; 148 CTR aprobaciones; 169 OV stock; 179 libro ventas otros usuarios; 180 anular factura facturador; 183 reversa totales; 206 OC fecha/AF; 217 recepcion fecha; 223 asociar AF; 241 consumo decimales; 282 listado ordenes insumo; 285 crear orden insumo; 302 AF origen; 305 AF alta OC.

**7 `OK`:** 6 plantilla imprimir; 13 roles editar; 32 monedas crear; 41 bancos listar; 49/51/52 elementos.

---

## 2. Huecos (listado aparte)

Solo pedidos con origen. Estado: **abierto** / **en revision** / **no es bug** / **responder**. Nada de seccion 1.

### 2.1 Sheet `Rechazado` (13 filas, 12 Alta + 1 Media ya no: la Media era Bastian y salio)

| Id | Origen | Pedido | Estado actual |
|---|---|---|---|
| **S-173** | Sheet fila 173 Alta | Emitir factura: no permite observacion | **En revision.** Campo "Comentario" = observaciones, paso 3. Retest. |
| **S-174 / M-01 / V-1** | Sheet fila 174 Alta; Fran 01/12 `[16:39]`; Mari PTT 12:21 | NC: al elegir la factura 110 no trae el articulo (ni texto de servicio editable) | **Local cerrado 22/12.** SERVICIO/FLETE heredan texto editable; PRODUCTO hereda catalogo. |
| **S-175 / M-02** | Sheet fila 175 Alta; Mari PTT 12:21; video 23/12 `[16:04]` | NC/ND "emite el contrario" (PDF) | **Visor ERP cerrado.** Sello **G-3 confirmado** en NC 76 / ND 65 de hoy (post-deploy). Carlos deja Rechazado. |
| **S-01** | Sheet fila 1 Alta | Alta empresa: solo rut, razon, giro, direccion; opcional afecta/exenta | **Abierto.** Pedido de alcance (simplificar ficha), no crash. |
| **S-05** | Sheet fila 5 Alta | Plantilla documentos: todos los tipos; guias con mas datos | **Abierto.** Alcance / plantilla. |
| **S-07** | Sheet fila 7 Alta | Cambiar informacion de la vista de usuarios. REVISAR EN REUNION | **Abierto.** Cruza ficha 16/12 (RUT, telefono, cargo, jefe). |
| **S-10** | Sheet fila 10 Alta | Crear usuario con email mayuscula o minuscula | **En revision.** Back ya hace `email.trim().toLowerCase()` al alta. Retest; si sigue el rechazo, es otro validador del form. |
| **S-29** | Sheet fila 29 Alta | Plantilla monedas: solo titulos, no el listado de cambios | **Abierto.** Bug de export. |
| **S-35** | Sheet fila 35 Alta | Deja eliminar UM usada | **Abierto.** `deleteUnidad` borra; solo desactiva si Prisma P2003. `Insumo.unidad` es texto, no FK. |
| **S-39** | Sheet fila 39 Alta | Temporada: anular, no eliminar | **Abierto.** Misma familia que S-35 (hard delete vs inactivar). |
| **S-43** | Sheet fila 43 Alta | No grabar banco sin cuenta y contabilizacion | **Abierto.** Validacion de ficha. |
| **S-44** | Sheet fila 44 Alta | Cuentas bancarias no se traspasan entre empresas | **Abierto.** Alcance 16/12 (no es crash). Cruza C-1. |
| **S-166** | Sheet fila 166 Alta; video 23/12 `[10:28]` | OV listado: monto solo CLP aunque la OV sea USD | **Retest UX.** Wizard muestra Total USD. Mari sigue leyendo la grilla como peso (falta "USD"). |

### 2.2 PTT Mari 22/12 (no estan en la sheet)

| Id | Origen | Pedido | Estado actual |
|---|---|---|---|
| **M-03** | PTT 12:21; video 23/12 `[10:28]` | Ingresa USD y aparece en pesos | **Parcial.** FA 105 wizard Total USD + CLP. Grilla sin etiqueta USD (cruza S-166). |
| **M-04** | PTT 12:21; video 23/12 `[14:51]` | NC 68.000 USD trae 34.000 | **No se reprodujo hoy.** NC 76 = 61.200 entero. ND 65 = 17.000 porque Mari puso P.UNIT 5. |
| **M-06** | PTT 12:35 | Duda codigo familia 1-2-3 vs correlativo articulo | **Responder.** Carga uso codigo Agrosoft 8 d. Sin 4xx. |
| **M-07** | PTT 12:58 | Cuenta Existencia insumo del alta vs consumo de bodega | **Local cerrado 22/12 (UI).** Alta = Cuenta de existencia. Consumo = mapa cierre bodega. Sin segundo campo ni ventaBajoCosto. |
| **M-05** | PTT 12:33/12:58 | Cargar maestro ALM en ALM y AlmaWeb | **Cerrado** (179). No es hueco. |

### 2.3 Reuniones (sin fila sheet, o sheet ya no Rechazado)

| Id | Origen | Pedido | Estado actual |
|---|---|---|---|
| **A-08** | Fran 18/12 `[30:16]` | Default jefe; otro del rol exige motivo | **Abierto.** Motor cadena en prod; afinar con Fran. |
| **A-09** | Fran 18/12 `[36:57]` | Si pasa tope, el aprobador elige gerente | **Abierto.** |
| **A-10** | Fran 18/12 `[31:00]` | Suplencia no mueve gerencia del documento | **Abierto.** |
| **A-11** | Fran 18/12 `[24:37]` | Fran pide a varias jefaturas | **Abierto.** |
| **A-12** | Fran/Mari 18/12 `[49:01]` | Atajo OC: aviso de aprobacion pendiente | **Abierto.** |
| **A-13** | PDF 16/12; Carlos 17/12 | OA / proforma / pago / NC / ajuste en el motor | **Diferido.** D4: OV no se reabre. |
| **G-1** | 15/12 + mail Pablo | Acuse 32 ERM > 30 ARR > 33 ACD | **Abierto.** Prioridad 17/12. Sin `ChangeDocumentStatus` en ERP. |
| **G-2** | 16/12 F-02 | Aviso 8 dias en listado de recepciones | **Abierto.** |
| **G-3** | Mari 18/12 `[50:28]`; video 23/12 `[16:04]` | Todos los DTE + PDF antes de productivo | **Abierto.** Confirmado en NC 76 / ND 65 de hoy: espanol cruzado, ingles alineado. Cruza S-175. |
| **C-1** | 16/12 | Traspasar maestro: check, correlativo, Multiempresa | **Abierto.** |
| **C-2** | Fran 18/12 `[55:57]` | Articulo ligado a cuenta | **Local cerrado 22/12 (UI).** Alta exige cuenta de existencia; el articulo la lleva. Consumo sigue el mapa. |
| **C-3** | Mari 18/12 `[03:14]` | Plantilla Excel cuentas desplazada (5 como 4) | **Abierto.** |
| **C-4** | 18/12 `[10:14]` | CC tipo / especie / variedad / hectareas | **En revision.** Schema en prod 22/12; falta validar UI. |
| **C-5** | 18/12 `[45:21]` | Codigo empresa 1/2/3 | **En revision.** `Empresa.codigo` en schema/prod; falta validar UI. |
| **C-6** | 16/12 E-01/E-02 | UM codigo numerico transversal; GR/CA a correlativo | **Abierto.** Cruza S-35. |
| **E-2** | 16/12 B-03 | Clave temporal por correo al alta | **Abierto.** (Sheet 18 se cerro; esto es otro pedido.) |
| **C-8** | Mari 18/12 `[01:15:01]` | Banco: moneda del mantenedor; 2 monedas = 2 cuentas | **Abierto.** |
| **C-9** | 18/12 `[01:13:29]` | Mismo usuario, dos personas: al cambiar empresa se pisa la sesion | **Abierto.** |
| **V-2** | MJ 01/12 `[23:30]` | Libro compras: asociacion vs contabilizacion | **Abierto.** |
| **V-3** | Mari 18/12 `[53:17]` | Excel Comex > OV de verdad | **Abierto.** |
| **V-4** | Mario 18/12 `[54:16]` | Carga masiva OC DA1 | **Abierto.** |
| **V-5** | 16/12 H-01; video 23/12 `[22:10]` | Orden de menu | **Abierto.** Mari: agrupacion Agrosoft + parametrizacion espejo. Carlos: buscador ya; orden el 30/12. |
| **X-1** | 16/12 H-02 | Reportes / viaje diciembre | **No es codigo.** |
| **X-3** | 15/12 | Contrato GoSocket / Cristian | **No es codigo.** |

### 2.4 Ya no son huecos (Carlos los marco `corregido`)

| Id viejo | Fila | Por que sale |
|---|---|---|
| A-14 | 9 | Bastian: `corregido` |
| C-7 / S-18 | 18 | Config correos reunion: `corregido` |
| S-22..26 | 22-26 | Organigrama desde usuario: `corregido` (cadena por rol en prod) |

### 2.5 Reunion 23/12 (video; no borrar cerrados)

Fuente: [`transcripcion-2026-12-23-reunion.md`](../reuniones/transcripciones/transcripcion-2026-12-23-reunion.md) + logs FA 105 / NC 76 / ND 65.

| Id | Origen | Pedido | Estado actual |
|---|---|---|---|
| **R-23-1** | Mari `[05:15]` | Glosa aerea/maritima editable en OV/DTE (texto tipo; embarque se edita) | **Abierto.** Live FA 2274 la tiene. FA 105 sandbox no. |
| **R-23-2** | Mari `[06:55]` | Condicion de venta FOB/maritima no sale en el DTE | **Abierto.** Carlos: Pablo / representacion GoSocket. Cruza G-3. |
| **R-23-3** | Mario `[15:05]` | ND: no agregar lineas; solo precio (cantidad a veces) | **Abierto.** El wizard muestra Agregar linea. |
| **R-23-4** | Mari `[15:51]` + BD | Bultos de la ND no copian la venta | **Abierto / bug nuestro.** FA/NC 105/76 = 3400; ND 65 = **1**. Igual que ND 64. |
| **R-23-5** | Mari `[13:22]` | Tras NC CodRef 1, la FA no deberia seguir eligibles | **En revision.** 105 desaparecio despues; un rato si listo. |
| **R-23-6** | Mari `[17:16]` `[24:07]` | Wipe packing, labores, usuarios demo; dejar Mari+Fran+Agustin | **Abierto.** Operativo. No es DTE. Carlos acepto el recorte de usuarios. |

---

## 3. Cinco huecos criticos (orden)

1. **S-175 / G-3** - Visor ERP 112/111 bien. Sello PDF **sigue cruzado** en NC 76 / ND 65 de hoy. Carlos deja 175 Rechazado.
2. **R-23-4** - ND 65 `bultoCantidad=1` vs 3400 de la FA. Bug nuestro (tambien 21/12).
3. **S-166 / M-03** - Wizard USD ok; grilla sin etiqueta USD (Mari 23/12).
4. **R-23-1 / R-23-3** - Glosa texto tipo; ND sin agregar lineas.
5. **S-174** - 1 linea FLETE ok hoy. Falta retest con 2 articulos (Mari `[08:49]`).

No recargar el maestro 179. No reabrir D4/D11. No borrar EMP-3.

# Plan de integracion: flujos operativos de aprobacion multimodulo

Fecha: 2026-11-20. Fuente: [`casos-de-uso.md`](casos-de-uso.md) (54 casos). Paquete hermano de estructura (no copiar CU-ORG de arbol/PDF): [`../organigrama-escalas-2026-11-18/`](../organigrama-escalas-2026-11-18/).

Este documento enlaza cada grupo de CU con el flujo **as-is** del codigo (`ERP/erp_back`, `ERP/erp_front`). **No implementa**, no commitea, no emite DTE, no paga, no cierra mes y no corre `prisma migrate deploy`.

Empresa de lectura: ALMAHUE EXPORT SPA (`EMP-EXPORT`). Front `http://localhost:5174`. API `http://localhost:3001/api/v1`. Password operativo `demo123`. PIN aprobador `4821`. `admin@almahue.local` solo parametriza.

## Analogos EXPORT (evidencia)

No mezclar EMP-BOOT. Topes numericos de sala: **Pendiente de dato**.

| Rol en el flujo | Usuario local |
|---|---|
| Emite OC (conta / cruzado) | Elena Rojas (`erojas@almahuexport.cl`) |
| Visador 1 (jefe Comex analogo; PIN) | Felipe Castro (`fcastro@almahuexport.cl`) PIN `4821` |
| Cierre / gerencia analoga | Natalia Bravo (`nbravo@almahuexport.cl`) |
| Emite proforma | Paula Mendez (`pmendez@almahuexport.cl`) |
| Visador contratistas (JT analogo) | Bruno Lagos (`blagos@almahuexport.cl`) PIN `4821` |
| AdminConcepto Compras / VB conta | Clara Vidal (`cvidal@almahuexport.cl`) |
| Insumos / bodega | Hugo Saez (`hsaez@almahuexport.cl`, `ROL-BODEGA`) |
| OV sin cadena | Valentina Diaz (`vdiaz@almahuexport.cl`) |

JT de **insumos** en sala es Jose Tomas. En seed, Bruno es visador CTR; Hugo es bodega, no visador de cadena. Si la rama Insumos no tiene a Bruno, el caso CU-INSUMOS-01 no cierra en QA.

## Que no hay que tocar

- **D4:** cadena PIN de Orden de venta. Sin `AprobacionOv`, sin `/comercial/aprobaciones`, sin flag `comercialRequiereAprobacion`. Valentina guarda OV `CONFIRMADA` (stock). No restaurar.
- **D11:** CRUD de Cotizaciones, menu Cotizaciones, atajo cotiz > OC. Referencia opcional tipo/folio/fecha **dentro de la OC**.
- `workflows-admin` (legacy). Motor = `approval-engine.ts` + `cadena-organigrama.ts` + `GrupoAprobacion` / `NodoEscalaAprobacion`.
- `prisma migrate deploy` (local QA: `_prisma_migrations` vacia). Schema solo via `prisma/migrations/` si un paso futuro lo pide; este plan no lo pide.
- Emision DTE / GoSocket, pagos reales, cierre de mes como prueba de este paquete.
- EMP-BOOT y `admin@` como nodo de cadena.

## Ancla: como se genera la cadena hoy

Archivos: `ERP/erp_back/src/modules/aprobaciones/cadena-organigrama.ts` (`resolverCadenaOrganigrama`, `loadRamaIdsDeUsuario`, `assertRamaDocumentoParaModulo`); `approval-engine.ts` (`resolveGrupoSolicitante`, `buildCadenaDesdeGrupo`, `resolveCadenaCompleta`); `organigrama-sync.ts` (`syncOrganigramaToEscalas`); `tope-por-modulo.util.ts`.

1. El documento trae `ramaDocumentoId` (OC y proforma) o queda vacio.
2. Si hay `ramaDocumentoId`, el grupo es el de **esa rama x modulo** (`origenRamaId`). Si no hay, se usan las ramas del **emisor** (`CargoJerarquicoMiembro`) filtradas por modulo.
3. Modulo de cadena: OC `tipo=INSUMOS` > `Insumos`; OC servicio/AF > `Compras`; proforma > `Contratistas`. Nota de cobro llama Compras **sin** rama de documento.
4. Partida: hoja del grupo (`idPartidaOrganigrama`). Sube por `escalaAId` / `jefeId` mientras el monto supera el tope del eslabon (`eslabonCubreMonto`).
5. `admin@` (`esMantenedor` / master) se salta si no tiene tope de eslabon.
6. Quien emite **no se omite**: entra al paso y debe PIN. Comentario en motor: MJ 13/11. **Choca con CU-COMPRAS-11** (sala: jefatura emisora escala al siguiente, no se visa a si misma).
7. Destinatario de vacaciones: en OC/proforma se recorta el paso OR a **una** persona (`persistirFilasPaso`). El combo UI solo lista aprobadores del **primer** eslabon, no un Agustin/Natalia de gerencia fuera de ese pool.
8. Tenant: todas las queries filtran `empresaId`.

**Regla de sala (CU-ORG-01 / CU-COMPRAS-02 vs 03):** manda el **area del documento** (gasto), no el area HR del emisor. El codigo ya tiene el campo; el default UI "Area del emisor" vuelve al fallback del punto 2.

---

## Grupo CU-COMPRAS (24)

### Superficies compartidas

| Capa | Piezas |
|---|---|
| Pantallas | `OrdenCompraWizardPage.tsx` (`/compras/ordenes` wizard); `ComprasPages.tsx` listado OC, bandeja `/compras/aprobaciones`, recepciones, libro de compras; `NotasCobroPage.tsx`; `EsquemaRamasAprobacion.tsx` / `OrganigramaPage.tsx` (parametrizacion, no flujo diario); Admin usuarios (`UsuariosPage.tsx`) |
| APIs | `GET/POST/PUT ordenes-compra`; `POST ordenes-compra/preview-cadena`; `GET aprobaciones-oc`; PIN = `PUT ordenes-compra/:id` con `estado` APROBADO/RECHAZADO + `pinAprobacion`; `GET/POST/PATCH recepciones-oc`; `GET/POST registros-compra`; `POST registros-compra/:id/vincular-oc` (nombre real en controller: vincular); `compras/notas-cobro` list/create/contabilizar |
| Tablas | `OrdenCompra` (`ramaDocumentoId`, `tipo` SERVICIO/INSUMOS/ACTIVO_FIJO, `origen`, `estado`, `aprobacionCadena*`, referencia cotiz); `AprobacionOc`; `RecepcionOc`; `RegistroCompra` + `RegistroCompraOrden`; `NotaCobro` + lineas/facturas; `RamaJerarquica`; `GrupoAprobacion`; `NodoEscalaAprobacion`; `CargoJerarquico` / `CargoJerarquicoMiembro`; `Notificacion` |
| Entran | Tenant `empresaId`; emisor sesion; proveedor; moneda; neto; tipo OC; `ramaDocumentoId`; `destinatarioUsuarioId`; lineas (cuenta, CC, elemento, area); periodo de vista; PIN 4821 |
| Salen | OC `BORRADOR` o `PENDIENTE_APROBACION`; filas bandeja; preview cadena; `APROBADO`; `RECEPCIONADA` + `fechaRecepcion`; flag `ocNoAprobada` en libro; asiento nota al visar |

Cadena: `compras.service.ts` `moduloCadenaDeTipo` + `computeCadenaAprobacion` > `resolverCadenaOrganigrama`. Analogos: Elena emite; Felipe o Natalia visan segun area; Clara parametriza AdminConcepto Compras; no Valentina.

### CU-COMPRAS-01. Primer eslabon OR sin triple bandeja

| | |
|---|---|
| Entra hoy | Wizard enviar a aprobacion > `persistirFilasPaso` + `notificarPasoPendiente`. |
| Deja el codigo | Si el paso no es AND, recorta a **un** aprobador (destinatario o el primero del pool OR). Una fila `AprobacionOc`. Ya no persiste tres filas por Mario/Mari/Lupe. |
| Pide la sala | Una solicitud visible; una aprobacion cierra el eslabon; sin triple aviso. |
| Depende de | Parametrizacion de cargo con varios miembros (paquete organigrama CU-ORG-01). |

Hueco residual: si el paso es AND, sigue una fila por persona (correcto). Notificacion agrupada vs N mails: revisar `notificarPasoPendiente` si el cargo OR aun dispara N avisos antes del recorte.

### CU-COMPRAS-02. OC servicio Admin: cadena jefe conta, no Mario

| | |
|---|---|
| Entra hoy | Wizard: tipo Servicio + combo Area del documento. |
| Deja el codigo | Con `ramaDocumentoId` de Admin, grupo = rama Admin x modulo Compras. Sin area, grupo = ramas de Elena (conta) o el primer grupo Compras. |
| Pide la sala | Primer eslabon Natalia (MJ), no Felipe (Mario). Tope Pendiente de dato. |
| Depende de | CU-ORG-01; rama Admin/Finanzas cargada y marcada Compras. |

### CU-COMPRAS-03. Fran emite OC Comex: jefe Comex, no MJ

| | |
|---|---|
| Entra hoy | Mismo wizard. Default combo = "Area del emisor". |
| Deja el codigo | Si Elena no elige Comex, la cadena sigue su rama conta > Natalia. Si elige rama Comex, grupo Comex > Felipe. |
| Pide la sala | Area del **gasto** Comex; primer visado Felipe. No redirigir por jerarquia HR de Fran. |
| Depende de | Rama Comex con modulo Compras; CU-ORG-01. |

Hueco: el default UI contradice la regla. El area no deberia quedar implicita en el emisor.

### CU-COMPRAS-04. OC Comex sobre tope escala a Gerencia Comercial

| | |
|---|---|
| Entra hoy | `buildCadenaDesdeGrupo` sube por `escalaAId` si el monto no cabe. |
| Deja el codigo | Segundo eslabon = padre del cargo Comex (si el organigrama lo enlaza a Comercial). Cifras de tope: las del cargo / `topesPorModulo`. |
| Pide la sala | Jefe Comex y **su** gerencia (Martin analogo Natalia N2), no backup GAF. Sin "siempre MJ y JT". |
| Depende de | CU-ORG-04 del paquete hermano; Pendiente de dato montos. |

### CU-COMPRAS-05. OC Agricola emitida por conta

Igual patron que 03: `ramaDocumentoId` Agricola. Analogos: Daniela Fuentes si existe en seed holding; si no, Natalia como gerencia **solo** si esa es la parametrizacion de Agricola, no por ser jefa de Elena.

### CU-COMPRAS-06. OC Admin emitida por otra rama

Emisor Felipe/Daniela (excepcional) + area Admin. Cadena = jefe Admin. El backup **emite**; no redefine area. Mismo motor que 02.

### CU-COMPRAS-07. OC servicio packing

Area Packing. Usuario Sebastian Lagos. Nombre del jefe **Pendiente de dato**. Si no hay rama Packing marcada Compras, QA no cierra el caso. No inventar tope.

### CU-COMPRAS-08. Destinatario al enviar: default jefe; desvio vacaciones

| | |
|---|---|
| Entra hoy | Combo "Enviar a (vacaciones)" en wizard; DTO `destinatarioUsuarioId`; `persistirFilasPaso` / `resolverCadenaProforma`. |
| Deja el codigo | Default = primer id de cadena (jefe del grupo resuelto). Opciones = `cadena[0].aprobadores` (mismo eslabon). No lista gerencia ni Agustin si no esta en ese pool. |
| Pide la sala | Default jefe del **area del documento**. Fran puede mandar a Agustin (Natalia) en vacaciones de MJ. |
| Depende de | CU-COMPRAS-03 (area correcta); delegaciones `DelegacionAprobacion` como suplencia automatica distinta del desvio explicito. |

Hueco: desvio a un usuario **fuera** del primer eslabon no esta en el combo.

### CU-COMPRAS-09. Bandeja del periodo activo sin Todos

| | |
|---|---|
| Entra hoy | `ComprasPages.tsx` bandeja + `filterBandejaAprobaciones` (`periodoVista.ts`). |
| Deja el codigo | **Pendientes siempre visibles** aunque la fecha no sea el mes del banner; historial filtrado por mes. |
| Pide la sala | Ver pendientes del mes de trabajo sin marcar Todos. |
| Depende de | CU-COMPRAS-10 si la fecha de la OC es otro mes (entonces el pendiente igual aparece). |

Alineado en codigo con el paquete ajustes-sala. Validar con Elena/Natalia y OC del mes activo.

### CU-COMPRAS-10. Aviso fecha OC fuera del periodo de sesion

| | |
|---|---|
| Entra hoy | Wizard usa `form.fecha`. Backend `assert` periodo **cerrado** al emitir (`compras.service` bloqueo periodo contable CERRADO). |
| Deja el codigo | No hay warning/hard-stop si septiembre esta **abierto** y la OC lleva fecha noviembre (o al reves) respecto del banner de sesion. |
| Pide la sala | Aviso al enviar a aprobacion. No fija si es bloqueo o confirmacion (**Pendiente de dato**). |
| Depende de | CU-COMPRAS-09. |

Hueco: falta el mensaje. No confundir con periodo contable cerrado.

### CU-COMPRAS-11. Quien emite no auto-aprueba

| | |
|---|---|
| Entra hoy | Motor: el solicitante **entra** en la cadena y firma con PIN. No auto-cierra ni salta. |
| Deja el codigo | Felipe emitiendo OC de su area se visa a si mismo (aviso + PIN). |
| Pide la sala | Omite auto-visado; primer pendiente = jefe del emisor (Natalia analogo Martin). Digitador nunca se auto-visa. |
| Depende de | CU-COMPRAS-03/04. |

Hueco de regla (13/11 vs Reu6 / mapa Comex). Este paquete documenta el pedido 18/11-Reu6: **saltar** al siguiente.

### CU-COMPRAS-12. admin@ no es nodo

| | |
|---|---|
| Entra hoy | `isMasterUsuario` / `esMantenedor` salta la cuenta raiz sin tope. Sync no deberia meter U-1. |
| Deja el codigo | ROL-1 no master si puede firmar. `admin@` no es analogo de Natalia. |
| Pide la sala | Parametriza Clara o Natalia Administrador de negocio. Pruebas PIN con Elena/Felipe/Natalia, nunca admin@. |
| Depende de | CU-ORG-06; paquete organigrama CU-ORG-29. |

### CU-COMPRAS-13. Recepcion solo despues de APROBADO

| | |
|---|---|
| Entra hoy | `createRecepcion`: exige estado `APROBADO` o `RECEPCIONADA`. |
| Deja el codigo | `PENDIENTE_APROBACION` no recepciona. Estado intermedio `APROBADO` distinto de `RECEPCIONADA`. |
| Pide la sala | Primero cadena; despues modulo recepcion. |
| Depende de | CU-COMPRAS-24 (envio). |

Alineado.

### CU-COMPRAS-14. Recepcion la hace quien genero la OC

| | |
|---|---|
| Entra hoy | `POST recepciones-oc` con `compras:write` / `insumos:write`. Sin gate "solo `creadoPorId`". |
| Deja el codigo | Natalia **puede** recepcionar. Fecha de recepcion = mes contable (`fechaRecepcion`), no la de aprobacion. |
| Pide la sala | En rigor Elena recepciona; jefatura puede por el usuario. Mes de la recepcion. |
| Depende de | CU-COMPRAS-13. |

Hueco suave: no hay default/bloqueo de rol; es operativo + permiso.

### CU-COMPRAS-15. Detalle bandeja: cuenta, CC, elemento, area

| | |
|---|---|
| Entra hoy | Modal bandeja `ComprasPages.tsx` + OC resuelta (`ocQ`). Lineas en JSON `OrdenCompra.lineas`. |
| Deja el codigo | Timeline de cadena y totales. Imputacion: depende de si el detalle pinta cuenta/CC/elemento/area por linea (cabecera tiene `cuentaContableId`, `centroCostoId`, `elementoCostoId`). |
| Pide la sala | Ver imputacion al visar, mas cotiz/factura si hay. Sin eso el VB es ciego. |
| Depende de | CU-ORG-18 hermano (dos elementos). |

Hueco a contrastar en pantalla: que el modal muestre **las cuatro** dimensiones por linea, no solo cabecera.

### CU-COMPRAS-16. Cotizacion solo referencia (D11)

| | |
|---|---|
| Entra hoy | Campos `referenciaTipo` / `referenciaFolio` / `referenciaFecha` en OC. Redirect `/compras/cotizaciones` > ordenes. |
| Deja el codigo | Sin CRUD cotiz ni cadena propia. |
| Pide la sala | Areas cotizan afuera; Compras solo genera OC. |
| Depende de | Nada de este paquete. |

**No tocar.** Conservar.

### CU-COMPRAS-17. Factura contra OC no aprobada: destacar

| | |
|---|---|
| Entra hoy | `ocPermiteAsociarFactura` + `ocNoAprobada` (`oc-estado.util.ts`). Libro `registros-compra`. |
| Deja el codigo | **Insumos:** se puede asociar en `PENDIENTE_APROBACION` y marcar `ocNoAprobada`. **Servicio/AF:** asociar solo desde `RECEPCIONADA` (acuerdo 10/11, mas estricto que Lupe 20/08). |
| Pide la sala (Lupe 20/08) | Destacar, no rechazo automatico. |
| Depende de | CU-COMPRAS-13/18. Choque 20/08 vs 10/11 en servicio: el codigo sigue 10/11. |

No disparar DTE ni GoSocket para probar: usar registro de libro ya existente o carga manual.

### CU-COMPRAS-18. No contabilizar ni pagar hasta OC aprobada

| | |
|---|---|
| Entra hoy | `assertOcParaRegistroCompra({ contabilizar: true })`; tesoreria `ocPermiteContabilizarOPagar`. |
| Deja el codigo | Opera solo `APROBADO` o posterior. Irene Soto no paga pendiente. |
| Pide la sala | Si falta un eslabon, no asiento ni pago. |
| Depende de | CU-TESORERIA-02. |

**No ejecutar pago** en este paquete; el plan de pruebas lo deja en bloqueo/lectura.

### CU-COMPRAS-19 / 20. Notas de cobro (gasto directo y embarcador)

| | |
|---|---|
| Entra hoy | `NotasCobroPage.tsx`; `notas-cobro.service.ts` `contabilizarNotaCobro`. |
| Deja el codigo | Emisor no contabiliza. Se exige que el usuario sea el **primer** `aprobadorId` de cadena Compras del emisor. **No** hay `ramaDocumentoId` en `NotaCobro`. **No** hay filas `AprobacionOc` ni bandeja propia. Superadmin salta. Al visar genera asiento (embarcador: debe proveedores / haber quien pago). |
| Pide la sala | Pasa por aprobaciones; al visar contabiliza. Cadena = area del gasto, analoga a OC. Topes Pendiente de dato. Embarcador: total informativo vs seleccion. |
| Depende de | CU-COMPRAS-02/03 (area); paquete hermano CU-ORG-17 (lista embarcador). |

Hueco grande: no es el mismo ciclo OC (bandeja + PIN + area documento). Es un chequeo puntual en contabilizar.

### CU-COMPRAS-21. No mezclar tipos en una factura

| | |
|---|---|
| Entra hoy | `vincularOcRegistroCompra`: no mezcla SERVICIO con hijas INSUMOS; servicio una a una; insumos varias hijas mismo proveedor. |
| Deja el codigo | No hay gate explicito OC vs **proformas** vs **ACTIVO_FIJO** en el mismo acto (proformas van por `ProformaRegistroCompra` / tipo contrato). |
| Pide la sala | Homogeneo por tipo: servicio, insumos, AF, proformas no juntos. |
| Depende de | CU-CTR-06. |

Hueco: AF vs servicio (ambos `tipo !== INSUMOS` pueden colarse si alguien manda dos ids; el codigo prohibe `ordenes.length > 1` si no son insumos, o sea AF tampoco agrupa). Falta el rechazo OC+proforma en un clic.

### CU-COMPRAS-22. OC activo fijo

| | |
|---|---|
| Entra hoy | Wizard tipo `ACTIVO_FIJO`. Cadena modulo **Compras** (no modulo AF). |
| Deja el codigo | Tipo distinto en enum. Sala 18/11 no cerro organigrama AF. |
| Pide la sala | No mezclar. Cadena = area del bien **salvo** dato nuevo. Pendiente de dato jefe/tope AF. |
| Depende de | CU-COMPRAS-03/05 analogos. |

No inventar cadena AF.

### CU-COMPRAS-23. Sigrid vs Fran (permisos)

No hay usuario Sigrid en EXPORT. Probar con rol creador OC **sin** `contabilidad:write` (no inventar cuenta). Cadena Control de gestion: analogos Felipe (Mario) y Natalia (Agustin). Organigrama no pisa RBAC (`Usuario.rolId` / pantallas).

### CU-COMPRAS-24. Borrador no llena bandeja

`estado=BORRADOR` al Guardar; `PENDIENTE_APROBACION` + `AprobacionOc` al Enviar. Alineado. Distinto de CU-CTR-01 (proforma).

---

## Grupo CU-INSUMOS (6)

### Superficies compartidas

| Capa | Piezas |
|---|---|
| Pantallas | Wizard OC tipo Insumos (origen `INSUMOS` / Compras); bandeja insumos en `ComprasPages.tsx` (`esInsumos`); `GuiasInsumosRecibidasPage.tsx`; `InsumosPages.tsx` movimientos / cierre bodega; organigrama tab topes |
| APIs | Mismas OC con `tipo=INSUMOS`; `preview-cadena` modulo Insumos; guias recibidas; `reabrirCierreBodega` (`insumos.controller`) |
| Tablas | `OrdenCompra` tipo INSUMOS + `ocPadreId` hijas; `GuiaInsumoRecibida`; `MovimientoBodega`; `CierreBodega` / eventos; nodos escala modulo Insumos |
| Entran | Lineas insumo; area abastecimiento; monto; periodo cerrado; motivo reapertura |
| Salen | Cadena modulo Insumos; guia/hija = recepcion; periodo bodega reabierto |

Cadena: `moduloCadenaDeTipo('INSUMOS')` = Insumos. **No** cadena Comex ni conta. Analogos: emisor Elena o Paula si tiene compras; visador sala = JT = Bruno **si** esta en la rama Insumos; Hugo opera bodega/guias, no sustituye a JT.

### CU-INSUMOS-01. Primer eslabon JT

Con `ramaDocumentoId` de abastecimiento + tipo INSUMOS, grupo Insumos de esa rama. Hueco de dato: seed Bruno es CTR; hay que confirmar membresia Insumos. Hugo no es visador 1 de este CU.

### CU-INSUMOS-02. Tope JT insumos != contratistas

`CargoJerarquico.topesPorModulo` + `topeCargoParaModulo` en sync. UI matriz en esquema de ramas. Cifras Pendiente de dato. El 50M de sala es ejemplo, no carga. Hueco: si JT esta en un solo cargo con un solo `topeClp`, los dos modulos heredan el mismo numero.

### CU-INSUMOS-03. Sobre tope escala a Martin, no a MJ conta

Mismo motor de escala. Padre del cargo Insumos debe ser Gerencia Comercial (Natalia analogo Martin), no Clara. "Pasteles a sus pasteles".

### CU-INSUMOS-04. Reapertura insumos: jefe VB, conta ejecuta

`reabrirCierreBodega`: permiso/servicio, **no** doble VB organigrama (Bruno pide, Clara abre). Si periodo contable esta CERRADO, exige reabrir conta primero. **Este plan no cierra mes** para probarlo. Paridad con CU-CTR-08. Hueco: no identifica "jefe insumos" desde organigrama.

### CU-INSUMOS-05. Recepcion por hija/guia, no boton de servicio

`createRecepcion` rama insumos + guias. Madre no se asocia en libro. Hugo/Elena segun `insumos:write`. No exigir el gesto de OC servicio.

### CU-INSUMOS-06. Una cuenta, no arbol de subcuentas de servicio

Sin entidad `Subcuenta`. OC insumos: cuenta parametrizada unica vs OC servicio con cuenta+elemento por linea (CU-COMPRAS-15). Aprobador debe ver esa cuenta.

---

## Grupo CU-CTR (10)

### Superficies compartidas

| Capa | Piezas |
|---|---|
| Pantallas | `IngresoLaborDiarioPage.tsx`; `ProformasContratistaNivel1Page.tsx`; `AprobacionesContratistasPage.tsx` (`/contratistas/aprobaciones`); `ContratistasPages.tsx` (listado, traspaso/cierre, parametrizacion); ficha proforma + `ProformaCambiosAntesDespues` |
| APIs | `ingresos-labor-diario` CRUD + `POST .../aprobar` (PIN labor) + asociar; `proformas-contratista` + `preview-cadena` + solicitar definitiva (`marcarProformaDefinitiva`); bandeja lee proformas pendientes; `contratistas/traspaso-cierre`; `reabrirCierre` |
| Tablas | `IngresoLaborDiario`; `ProformaContratista` (`ramaDocumentoId`, `aprobacionCadenaIds`, estados BORRADOR / PENDIENTE_APROBACION / DEFINITIVA / ...); `PeriodoCierreContratista`; `GrupoAprobacion` tipo PROFORMA |
| Entran | Ingresos; monto; rama; destinatario; PIN Bruno 4821; periodo; motivo reapertura |
| Salen | Ingresos sin cadena; proforma pendiente en bandeja Bruno; DEFINITIVA; modulo cerrado (independiente); solicitud reapertura |

Cadena: `resolverCadenaProforma` modulo `Contratistas`. Default area emisor si no hay `ramaDocumentoId`. Superadmin sin cadena > `DEFINITIVA` directa (no usar admin@). Analogos: Paula emite; Bruno visa; Natalia desvio/escala; Clara VB conta en reversa, no en este grupo salvo cierre.

Gana 18/11 sobre corte 21/08: **si hay bandeja PIN** de proforma.

### CU-CTR-01. Proforma al jefe JT, no primer clic paralelo

Preview + solicitar. Primer eslabon = hoja del grupo Contratistas de la rama. Recorte OR a un destinatario (mismo patron OC). No MJ+JT a la vez.

### CU-CTR-02. Sobre tope o JT ausente > Martin

Escala por monto. Ausencia sin desvio: delegacion o cadena padre, no backup GAF. Tope distinto de insumos (CU-INSUMOS-02).

### CU-CTR-03. MJ suplencia solo con destinatario/backup

Mismo combo que CU-COMPRAS-08. Default Bruno; desvio Natalia si esta en el pool del primer paso o via `DelegacionAprobacion`.

### CU-CTR-04. Aprobacion con PIN jefatura

Bandeja contratistas + PIN Bruno. Paula no firma el PIN de jefe. Superadmin no es evidencia.

### CU-CTR-05. Modificacion via con el envio (antes/despues)

`modificacionPropuesta` JSON; UI `ProformaCambiosAntesDespues`. Reu3: editar vuelve a pedir autorizacion. Si el periodo esta cerrado, no este atajo: CU-REVERSA.

### CU-CTR-06. Varias proformas a una factura; no mezclar con OC

`facturaNumeroRef` / `ProformaRegistroCompra`. Elena asocia DTE en libro. Gate con CU-COMPRAS-21.

### CU-CTR-07. Cierre contratistas independiente

`PeriodoCierreContratista` distinto de `PeriodoContable` y de `CierreBodega`. Paula no ejecuta si el permiso es `contratistas:close`. **No cerrar mes en este paso.**

### CU-CTR-08. Solicitar reapertura vs realizar

`reabrirCierre`: actor con permiso ejecuta (asiento reversa si habia cierre). Sala: mortal solicita; Bruno VB; Clara abre. Hueco: un solo endpoint de ejecucion, no el protocolo dos VB + boton solicitar de mortales como en `SolicitudReversaEdicion` (ese modelo es de reversa de proforma, no identico al cierre).

### CU-CTR-09. Fran no ve parametrizacion contratista

Pantalla `Parametrización · Contratista` (`api.ts` `PANTALLAS_UI`; `ContratistasPages.tsx` `usuarioPuedeEscribirPantalla`). Elena analogo Fran: recortar permiso de esa pantalla en rol, no en organigrama. Hueco: si el rol de Elena hereda write contratistas generico, el item aparece.

### CU-CTR-10. Ingreso diario sin PIN; VB en la proforma

Ingresos se cargan y asocian. Correo al contratista al quedar aprobada, no al crear. Hueco: existe `POST ingresos-labor-diario/:id/aprobar` con PIN y el tipo `Labor` en la bandeja contratistas. La sala no quiere bandeja por jornal.

---

## Grupo CU-REVERSA (6)

### Superficies compartidas

| Capa | Piezas |
|---|---|
| Pantallas | `AprobacionesContratistasPage.tsx` filas Reversa/Modificacion; `SolicitudesReversaPage.tsx` (conta); ficha proforma trazabilidad |
| APIs | `solicitud-reversa-edicion.service.ts` VB contratistas / VB contabilidad / ejecutar; `reversarProforma` (PIN opcional si ya hay dos VB, DTO) |
| Tablas | Solicitud reversa (estados `PENDIENTE_VB_CONTRATISTAS` > `PENDIENTE_VB_CONTABILIDAD` > `APROBADA_REAPERTURA`); JSON `vbContratistas` / `vbContabilidad`; auditoria proforma |
| Entran | Motivo; PIN Bruno; PIN Clara; `solicitudReversaId` |
| Salen | Doble VB secuencial (no OR); proforma editable sin PIN de Paula; aviso a conta |

Cadena de reversa **no** es escala por monto. Identidad de los VB: permisos / flags, no el nombre de la rama (CU-REVERSA-02). Analogos: Paula solicita; Bruno VB1; Clara VB2. Natalia puede ser gerencia, no sustituye conta.

### CU-REVERSA-01. VB jefe y despues conta

Estados en serie. Notificacion a conta cuando el jefe ya viso. No "el mas rapido".

### CU-REVERSA-02. Modulos vinculados, no el nombre "rama contratistas"

`RamaJerarquica.modulos` + identificador de jefatura. Organigrama paquete hermano. Usuarios en varias ramas ven ambos topes.

### CU-REVERSA-03. Solicitante no reingresa PIN extra

Comentario en `reversarProforma` y DTO: PIN opcional si la solicitud ya tiene ambos VB. Alineado a 10/11.

### CU-REVERSA-04. Si el solicitante es jefatura, igual falta VB conta

No auto-cerrar con el VB de jefe. Clara obligatorio. Error de demo 10/11 (dos VB en Agustin) no se replica.

### CU-REVERSA-05. Notificar conta al reabrir y al re-cerrar

Eventos de cierre contratistas/insumos + campana. MJ: no hace falta marcar periodo "sucio". Auditoria de quien solicito. **No cerrar mes aqui.**

### CU-REVERSA-06. Indicio en ficha de modificacion

Trazabilidad + rotulo. Complemento CU-CTR-05. Hueco de sala 18/11: al abrir no se veia rastro; verificar `ProformaTrazabilidadModal` / badge en ficha.

---

## Grupo CU-ORG de este paquete (6)

No copia el arbol/PDF del 18/11. Solo el cruce que el flujo operativo necesita.

### Superficies compartidas

| Capa | Piezas |
|---|---|
| Pantallas | `EsquemaRamasAprobacion.tsx`; `OrganigramaPage.tsx`; `UsuariosPage.tsx` cargo, topes, permisos |
| APIs | `admin.controller` CRUD ramas/cargos/miembros; sync al guardar |
| Tablas | `RamaJerarquica.modulos`; `CargoJerarquico.topesPorModulo`; `CargoJerarquicoMiembro`; `GrupoAprobacion.origenRamaId`; `NodoEscalaAprobacion` |
| Entran | Checks modulo; rango; tope por modulo/moneda; usuario en N ramas |
| Salen | Grupos materializados; cadena del envio |

### CU-ORG-01. Cadena = area documento, no HR emisor

Ya cableado `ramaDocumentoId`. Hueco: default UI emisor; notas de cobro sin campo.

### CU-ORG-02. Modulos vinculados = donde se emite y se visa

`modulos-organigrama.util.ts` `areaOperaModulo`. Nombre de rama no basta.

### CU-ORG-03. JT en insumos y contratistas a la vez

Bruno (o JT real) en dos ramas / dos lineas de tope. Alimenta CU-INSUMOS-02.

### CU-ORG-04. Topes en usuario/eslabon por modulo y moneda; arbol = jerarquia

Titular y backup del mismo eslabon heredan el mismo tope. No usar 30M default de Carlos ni 50M de ejemplo.

### CU-ORG-05. Control de gestion no se cuelga de Agricola

Rama Admin/Finanzas. OC de Felipe analogo Mario escala a Natalia (GAF), no a Daniela, **salvo** que el documento sea Agricola (CU-COMPRAS-05).

### CU-ORG-06. Permisos por usuario; Fran != Sigrid

RBAC pantallas. Organigrama no pisa. Clara AdminConcepto Compras != `admin@`.

---

## Grupo CU-TESORERIA (2)

Solo lo que la transcripcion ata a periodo/aprobacion. **No hay cadena PIN de cartola.**

### Superficies compartidas

| Capa | Piezas |
|---|---|
| Pantallas | Tesoreria pagos / cartolas (`TesoreriaPages.tsx`); periodo contable |
| APIs | `tesoreria.service` pago con `ocPermiteContabilizarOPagar` |
| Tablas | `RegistroCompra.ocId`; `OrdenCompra.estado`; `PeriodoContable` |
| Entran | DTE asociado a OC; periodo |
| Salen | Pago bloqueado si OC no operable; tesoreria sin candado de modulo propio |

### CU-TESORERIA-01. Compra/venta/tesoreria atan al periodo contable

Sin `PeriodoCierre` de tesoreria. Irene no ingresa si el mes conta esta cerrado. VB reapertura = conta, no PIN OC. **No cerrar mes en este paquete.**

### CU-TESORERIA-02. Pago exige OC aprobada

Mismo gate CU-COMPRAS-18. **No pagar** en la corrida.

---

## Dependencias entre grupos

```
CU-ORG-01/02/04  >  CU-COMPRAS-02..07, CU-INSUMOS-01..03, CU-CTR-01..02
CU-COMPRAS-08    =  CU-CTR-03 (mismo selector destinatario)
CU-COMPRAS-13/18 =  CU-TESORERIA-02
CU-INSUMOS-02    <  CU-ORG-03/04
CU-CTR-05        >  CU-REVERSA-* si periodo cerrado
CU-CTR-08        // CU-INSUMOS-04 (mismo protocolo, otro candado)
CU-COMPRAS-21    +  CU-CTR-06 (factura homogenea)
```

Fuera: D4 OV, D11 cotiz CRUD, migrate deploy, DTE, pagos, cierre mes.

---

## Huecos codigo vs CU (resumen)

Ordenados por impacto en la sala, no por numero de caso.

1. **Default area = emisor** (wizard OC y proforma). Rompe CU-COMPRAS-03/05/06 y CU-ORG-01 si Elena no cambia el combo. El campo `ramaDocumentoId` existe; el default no cumple "el gasto manda".
2. **Notas de cobro** (CU-COMPRAS-19/20): visado al contabilizar, sin bandeja, sin `ramaDocumentoId`, sin filas de cadena. No es el ciclo OC.
3. **CU-COMPRAS-11 vs motor 13/11:** el emisor-jefe sigue en la cadena con PIN; la sala de este paquete pide saltar al siguiente.
4. **Destinatario vacaciones** (CU-COMPRAS-08 / CU-CTR-03): el combo no ofrece gerencia fuera del primer eslabon (Agustin/Natalia).
5. **Aviso periodo de sesion** (CU-COMPRAS-10): no existe; solo bloqueo de periodo contable cerrado.
6. **Reapertura insumos/contratistas** (CU-INSUMOS-04, CU-CTR-08): ejecutar reapertura por permiso, no protocolo mortal solicita + jefe VB + conta abre mapeado a organigrama.
7. **Tope JT dual** (CU-INSUMOS-02 / CU-ORG-03): la pieza `topesPorModulo` existe; falla si el cargo unico no tiene dos cajas o Bruno no esta en rama Insumos.
8. **CU-CTR-10:** endpoint PIN de ingreso diario y posible fila Labor en bandeja vs "el VB esta en la proforma".
9. **CU-CTR-09:** parametrizacion contratista visible si el rol de Elena tiene write generico.
10. **CU-COMPRAS-15:** imputacion completa en modal de bandeja a verificar (cuenta, CC, elemento, area por linea).
11. **CU-COMPRAS-17 vs 10/11:** servicio no asocia factura hasta `RECEPCIONADA` (mas duro que "destacar" de Lupe). Insumos si marcan `ocNoAprobada`.
12. **CU-COMPRAS-21:** mezcla servicio/insumos cubierta; mezcla OC+proforma y detalle AF Pendiente de contrastar.
13. **CU-COMPRAS-07 / 22:** packing y AF sin jefe/tope de sala; no inventar.
14. **CU-COMPRAS-23:** no hay Sigrid en seed; no inventar usuario.
15. **CU-REVERSA-06:** rastro visible en ficha a confirmar en UI.
16. **Analogos:** Hugo es bodega, no JT insumos. Visador insumos de sala = Bruno **si** la rama lo tiene. Valentina no entra a ningun PIN. `admin@` no firma.

### Ya cubierto (no reabrir como ausencia)

- Recorte OR a una fila bandeja OC (CU-COMPRAS-01, parcial).
- `ramaDocumentoId` en OC y proforma + `resolveGrupoSolicitante` prioriza documento.
- Bandeja pendientes visibles sin Todos (CU-COMPRAS-09).
- Recepcion solo `APROBADO+` (CU-COMPRAS-13).
- Gate contabilizar/pagar (CU-COMPRAS-18 / TESORERIA-02).
- D11 referencia cotiz; D4 sin cadena OV.
- Borrador vs enviar (CU-COMPRAS-24).
- Bandeja y PIN de proforma (CU-CTR-01/04) si hay escala Contratistas.
- PIN opcional al ejecutar reversa con dos VB (CU-REVERSA-03).
- Master `admin@` fuera de cadena sin tope (CU-COMPRAS-12, parcial).

Modulos que toca una futura implementacion (fuera de este paso): `compras`, `contratistas`, `aprobaciones`, `admin` (organigrama/topes/permisos), `insumos` (reapertura/guia), `tesoreria` (solo lectura del gate), `contabilidad` (VB reversa / periodo). No `comercial` OV.

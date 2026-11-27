# Contraste con el codigo: flujos operativos de aprobacion multimodulo

Fecha: 2026-11-20. Fuentes: [`casos-de-uso.md`](casos-de-uso.md) (54 CU), [`plan-integracion.md`](plan-integracion.md), [`plan-pruebas.md`](plan-pruebas.md). Codigo leido en `ERP/erp_back` y `ERP/erp_front`. **No se implementa**, no hay commit, no se emite DTE, no se paga, no se cierra mes y no se corre `prisma migrate deploy`.

Transcripcion gana sobre minuta. Carlos/Sergio = hipotesis. **D4:** sin cadena de Orden de venta. **D11:** sin CRUD de cotizaciones; referencia opcional dentro de la OC.

Empresa de lectura: ALMAHUE EXPORT SPA (`EMP-EXPORT`). No EMP-BOOT. `admin@almahue.local` parametriza; no firma.

## Lectura rapida

El motor productivo es `organigrama-sync.ts` > `GrupoAprobacion` / `NodoEscalaAprobacion` > `cadena-organigrama.ts` / `approval-engine.ts` > bandejas Compras y Contratistas. El campo `ramaDocumentoId` ya existe y `resolveGrupoSolicitante` **prioriza la rama del documento**. El hueco operativo gordo es el **default UI "Area del emisor"** (wizard OC y proforma): si Elena no cambia el combo, la cadena vuelve a su rama HR.

Otros choques de sala vs codigo: el emisor-jefe **entra** a la cadena con PIN (comentario MJ 13/11) contra CU-COMPRAS-11; notas de cobro visan al contabilizar, no en bandeja; combo vacaciones solo lista el primer eslabon; no hay aviso de fecha vs periodo de sesion.

Leyenda:

| Veredicto | Significado |
|---|---|
| **CONSERVAR** | La pieza ya cumple el CU (o solo faltan datos / Pendiente de dato). No reabrir. |
| **CAMBIAR** | Reutilizar la pieza; hay que alterar comportamiento o UI para la sala. |
| **NO USAR PARA ESTE CASO** | Fuera del motor objetivo, o restaurarlo romperia D4/D11/DK-G8. |

---

## Ancla de motor (compartida)

| Pieza | Ubicacion | Veredicto | CU | Que hace hoy | Que tendria que hacer (sala) | Motivo |
|---|---|---|---|---|---|---|
| `resolverCadenaOrganigrama` + `resolveGrupoSolicitante` | `ERP/erp_back/src/modules/aprobaciones/cadena-organigrama.ts`, `approval-engine.ts` | **CONSERVAR** | CU-ORG-01, CU-COMPRAS-02..07 | Si hay `ramaIdDocumento`, el grupo es esa rama x modulo. Si no, ramas del emisor filtradas por modulo. | Seguir priorizando el **area del documento**. | El campo ya manda. El fallo esta en el default UI, no en este resolver. |
| `assertRamaDocumentoParaModulo` + `areaOperaModulo` | `cadena-organigrama.ts`, `modulos-organigrama.util.ts` | **CONSERVAR** | CU-ORG-02, P-NEG-03 | Rechaza area que no opera el modulo; el combo del wizard filtra igual. | Nombre de rama no basta; el check de modulo si. | Alineado a MJ 10/11. |
| `moduloCadenaDeTipo` | `compras.service.ts` | **CONSERVAR** | CU-INSUMOS-01, CU-COMPRAS-22 | `INSUMOS` > modulo Insumos; servicio y AF > Compras. | OC insumos no usa cadena Comex ni conta. AF sin organigrama propio (sala 18/11 lo dejo pendiente). | No inventar modulo AF. |
| `buildCadenaDesdeGrupo` | `approval-engine.ts` | **CONSERVAR** | CU-COMPRAS-04, CU-INSUMOS-03, CU-CTR-02 | Sube por `escalaAId` / jefe mientras el monto no cabe. `esMantenedor` sin tope se salta. | Escala a **su** gerencia. Cifras Pendiente de dato (no 50M ni 30M). | La jerarquia sale del arbol, no de "siempre MJ y JT". |
| Inclusión del solicitante en cadena | `approval-engine.ts` (comentario MJ 13/11) | **CAMBIAR** | CU-COMPRAS-11, P-NEG-02 | Quien pide y puede firmar **entra** (aviso + PIN). No auto-cierra ni salta. | Jefatura emisora **omite** auto-visado; primer pendiente = jefe del emisor. Digitador nunca se auto-visa. | Choque 13/11 vs Reu6 / mapa Comex / 18/11. Este paquete pide saltar. |
| `persistirFilasPaso` | `compras.service.ts` | **CONSERVAR** | CU-COMPRAS-01 | Si el paso no es AND, recorta a un aprobador (destinatario o el primero del pool OR). Una fila `AprobacionOc`. | Una solicitud; una firma cierra el eslabon; sin triple fila Mario/Mari/Lupe. | Ya no persiste tres filas OR. AND sigue N filas (correcto). |
| `notificarPasoPendiente` | `compras.service.ts` | **CONSERVAR** | CU-COMPRAS-01 | Un `upsert` por fila pendiente. Tras el recorte OR, una fila = un aviso. | Sin triple notificacion del mismo eslabon. | Queda alineado al recorte. No reabrir como triple bandeja. |
| `topesPorModulo` | `schema.prisma` `CargoJerarquico`; UI EsquemaRamas | **NO USAR PARA ESTE CASO** | CU-ORG-04 (corregido 20/11) | JSON extra de Hasta por modulo en el mismo cargo. | JT dual = dos arboles. Un cargo = un Hasta (`topeClp`). | Invento del informe #29 / Carlos `[02:06:15]`. MJ cerro tope en el rango. Columna puede quedar huerfana. |
| `workflows-admin` | `admin.controller.ts` | **NO USAR PARA ESTE CASO** | (todos) | API legacy de workflows. OC usa `workflowNombre: null`. | Ningun flujo de este paquete. Motor = sync + escalas. | DK-G8. |

---

## Por CU (veredicto operativo)

### CU-COMPRAS

| CU | Veredicto | Archivo principal | Que hace hoy | Que tendria que hacer | Motivo |
|---|---|---|---|---|---|
| CU-COMPRAS-01 | **CONSERVAR** | `compras.service.ts` `persistirFilasPaso` | Recorte OR a un aprobador. | Una fila / un aviso. | Ya no hay triple bandeja por diseño OR. |
| CU-COMPRAS-02 | **CONSERVAR** | wizard + `ramaDocumentoId` | Con area Admin, grupo Admin x Compras > Natalia analogo. | Primer eslabon jefe conta, no Mario. | El motor cumple **si** el combo no queda vacio. |
| CU-COMPRAS-03 | **CAMBIAR** | `OrdenCompraWizardPage.tsx` option "Area del emisor (default)" | Default `ramaDocumentoId=""`. Elena Comex cae a su rama conta. | Default / obligatoriedad = **gasto** Comex; primer visado Felipe. | Transcripcion 18/11: el area del documento manda, no la HR de Fran. |
| CU-COMPRAS-04 | **CONSERVAR** | `buildCadenaDesdeGrupo` | Segundo paso = padre del cargo Comex si el monto no cabe. | Gerencia comercial de esa rama, no backup GAF. | Falta dato de tope, no otro motor. |
| CU-COMPRAS-05 | **CAMBIAR** | mismo default UI | Con Agricola elegido, cadena Agricola. Sin elegir, Natalia por ser jefa de Elena. | Area Agricola del gasto. Stopper si no hay rama/titular. No sustituir por Natalia "porque es gerencia". | Mismo hueco que 03. |
| CU-COMPRAS-06 | **CONSERVAR** | mismo motor que 02 | Emisor cruzado + area Admin = jefe Admin. | Backup emite; no redefine area. | Cumple si el area se elige. |
| CU-COMPRAS-07 | **CONSERVAR** | combo area filtrado Compras | Packing solo si la rama existe y opera Compras. | Cadena del departamento del gasto. No inventar jefe ni tope. | Silencio de sala. Stopper de dato, no parche. |
| CU-COMPRAS-08 | **CAMBIAR** | wizard "Enviar a (vacaciones)"; DTO `destinatarioUsuarioId` | Opciones = `cadena[0].aprobadores`. Recorte a esa persona. | Default jefe del **area del documento**. Desvio a Agustin/Natalia aunque no este en el primer pool. | La sala de vacaciones pisa la escala; el combo no ofrece gerencia fuera. |
| CU-COMPRAS-09 | **CONSERVAR** | `periodoVista.ts` `filterBandejaAprobaciones`; `ComprasPages.tsx` | Pendientes siempre visibles; historial filtra mes. | Ver el mes de trabajo sin Todos. | Alineado a 18/11. |
| CU-COMPRAS-10 | **CAMBIAR** | wizard + `compras.service` | Bloquea periodo **contable CERRADO**. No compara fecha OC vs banner de sesion. | Aviso al enviar (warning o hard-stop: Pendiente de dato). | No acreditar el 400 de mes cerrado. |
| CU-COMPRAS-11 | **CAMBIAR** | `approval-engine.ts` | Felipe emite Comex y se visa a si mismo con PIN. | Omite auto-visado; primer pendiente su jefe. | Gana Reu6 / 18/11 sobre el comentario 13/11. |
| CU-COMPRAS-12 | **CONSERVAR** | `esMantenedor` / `isMasterUsuario` | Cuenta raiz sin tope se salta. | Parametriza; no es nodo. PIN con Elena/Felipe/Natalia. | No usar admin@ como evidencia de cadena. |
| CU-COMPRAS-13 | **CONSERVAR** | `createRecepcion` | Exige `APROBADO` o `RECEPCIONADA`. | Recepcion despues de cadena. Estado intermedio distinto. | P0-3 cubierto. |
| CU-COMPRAS-14 | **CAMBIAR** | `createRecepcion` + UI recepciones | Cualquiera con `compras:write`. Fecha = `fechaRecepcion` (mes de la recepcion). | Default operativo: emisor (Elena). Jefatura **puede**, no es el gesto por defecto. | Permiso demasiado ancho vs "quien genero la OC". La fecha ya es la de recepcion. |
| CU-COMPRAS-15 | **CAMBIAR** | `OcAprobacionDetalleContent.tsx`, `TablaLineasOc` | Timeline + totales + CC de linea. Cabecera depto. Referencia cotiz si hay folio. **No** pinta cuenta, elemento ni area por linea. | Cuenta, CC, elemento y area al visar. | MJ 18/11: sin imputacion el VB es ciego. |
| CU-COMPRAS-16 | **CONSERVAR** | wizard campos referencia; `App.tsx` `Navigate` `/compras/cotizaciones` y `/comercial/cotizaciones` > ordenes | Referencia tipo/folio/fecha en la OC. Sin CRUD. | Areas cotizan afuera; Compras solo genera OC. | **D11.** Lupe 20/08. No restaurar cotiz > OC. |
| CU-COMPRAS-17 | **CONSERVAR** | `oc-estado.util.ts`; libro `ocNoAprobada` | Insumos: asociar en pendiente y destacar. Servicio/AF: solo desde `RECEPCIONADA` (MJ 10/11). Badge "OC sin aprobar". | Destacar, no rechazo automatico (Lupe 20/08). Servicio: factura tras recepcion (10/11 gana para ese tipo). | Dos transcripciones; no mezclar. No disparar DTE. |
| CU-COMPRAS-18 | **CONSERVAR** | `assertOcParaRegistroCompra`; `ocPermiteContabilizarOPagar` | Opera `APROBADO` o posterior. | Sin asiento ni pago si falta eslabon. | Alineado a Lupe. **No pagar** en este paquete. |
| CU-COMPRAS-19 | **CAMBIAR** | `notas-cobro.service.ts` `contabilizarNotaCobro`; `NotasCobroPage.tsx` | Emisor no contabiliza. Chequeo: usuario = primer `aprobadorId` de cadena Compras del **emisor**. Sin `ramaDocumentoId` en `NotaCobro`. Sin filas `AprobacionOc`. Superadmin salta. Al visar, asiento. | Pasa por aprobaciones; cadena = area del **gasto**; al visar contabiliza. | Hueco grande: no es el ciclo OC. |
| CU-COMPRAS-20 | **CAMBIAR** | mismo servicio tipo `EMBARCADOR` | Asiento debe proveedores / haber quien pago. Mismo visado puntual. | Misma regla de 19 + total informativo vs seleccion. | Idem 19. |
| CU-COMPRAS-21 | **CAMBIAR** | `vincularOcRegistroCompra` | No mezcla SERVICIO con hijas INSUMOS; servicio una a una. Proformas van por otro camino (`proformaIds` / `facturaNumeroRef`). | Homogeneo: servicio, insumos, AF, proformas no juntos en un acto. | Falta rechazo explicito OC + proforma. |
| CU-COMPRAS-22 | **CAMBIAR** | wizard tipo `ACTIVO_FIJO`; `compras-oc-helpers.ts` `formFromOc` | Enum distinto; cadena modulo Compras. `formFromOc` mapea todo lo que no es INSUMOS a **SERVICIO** (pierde AF al reeditar). | Tipo distinto; cadena = area del bien salvo dato nuevo. No inventar jefe AF. | Conservar enum; corregir el helper. Sala 18/11 no cerro AF. |
| CU-COMPRAS-23 | **CONSERVAR** | `Usuario.rolId` / pantallas | Permisos por rol, no por nombre "analista". No hay Sigrid en EXPORT. | Fran != Sigrid. No inventar cuenta. | Organigrama no pisa RBAC. Stopper de dato si no hay rol recortado. |
| CU-COMPRAS-24 | **CONSERVAR** | crear OC `BORRADOR` vs enviar `PENDIENTE_APROBACION` | Borrador sin `AprobacionOc`. | Borrador no es solicitud. | Distinto de CU-CTR-01. |

### CU-INSUMOS

| CU | Veredicto | Archivo principal | Que hace hoy | Que tendria que hacer | Motivo |
|---|---|---|---|---|---|
| CU-INSUMOS-01 | **CAMBIAR** | `moduloCadenaDeTipo('INSUMOS')` + membresia rama | Cadena modulo Insumos. Seed: Bruno es visador CTR; Hugo es bodega (`ROL-BODEGA`), no JT. | Primer eslabon JT (Bruno **si** esta en rama Insumos). No Hugo. | El modulo esta; el dato de eslabon no. No promover bodega a jefe. |
| CU-INSUMOS-02 | **CONSERVAR** | `topeCargoParaModulo` | Dos cajas COMPRAS/INSUMOS vs CONTRATISTAS. | Limites independientes. 50M es ejemplo, no carga. | Pieza lista; QA falla solo si un `topeClp` unico. |
| CU-INSUMOS-03 | **CONSERVAR** | escala padre del cargo Insumos | Sube a gerencia del arbol. | Martin analogo, no Clara conta. | "Pasteles a sus pasteles". Parametrizacion, no otro algoritmo. |
| CU-INSUMOS-04 | **CAMBIAR** | `insumos.service.ts` `reabrirCierreBodega` | Quien tiene permiso ejecuta. Si periodo conta CERRADO, exige reabrir conta primero. | Mortal solicita; jefe insumos VB; conta abre. | No hay protocolo de dos VB ni boton solicitar de organigrama. **No ejecutar cierre** aqui. |
| CU-INSUMOS-05 | **CONSERVAR** | `createRecepcion` rama insumos + guias | Madre no se asocia; hija/guia = recepcion. | No el boton de OC servicio. | Distinto gesto, correcto. |
| CU-INSUMOS-06 | **CAMBIAR** | lineas OC insumos; modal bandeja | No hay entidad Subcuenta. Modal no muestra cuenta de linea. | Una cuenta parametrizada visible al VB. Distinto de OC servicio (cuenta + elemento por linea). | El modelo no es arbol de fletes; la UI de VB no muestra esa cuenta. |

### CU-CTR

| CU | Veredicto | Archivo principal | Que hace hoy | Que tendria que hacer | Motivo |
|---|---|---|---|---|---|
| CU-CTR-01 | **CONSERVAR** | `resolverCadenaProforma`; `AprobacionesContratistasPage.tsx` | Si hay escala Contratistas: `PENDIENTE_APROBACION` + PIN. Recorte OR analogo. Superadmin puede `DEFINITIVA` directa (no usar). | Proforma a JT, no MJ+JT paralelo. Gana 18/11 sobre corte 21/08. | La bandeja PIN **existe**. Default area emisor se cuenta en CU-ORG-01. |
| CU-CTR-02 | **CONSERVAR** | misma escala por monto | Padre del cargo CTR. | Martin, no MJ GAF. Tope distinto de insumos. | Igual patron que CU-INSUMOS-03. |
| CU-CTR-03 | **CAMBIAR** | combo destinatario proforma | Mismo pool del primer eslabon. | Suplencia MJ solo con destinatario/backup; una bandeja. | Igual hueco que CU-COMPRAS-08. |
| CU-CTR-04 | **CONSERVAR** | bandeja + PIN Bruno | Digitador no tiene el PIN de jefe. | PIN de jefatura. | No usar admin@ ni Paula como evidencia. |
| CU-CTR-05 | **CONSERVAR** | `modificacionPropuesta`; `ProformaCambiosAntesDespues.tsx` | Diff antes/despues via con la solicitud. | Editar pide autorizacion (Reu3). Periodo cerrado > CU-REVERSA. | No reabrir el atajo "visan y despues editas". |
| CU-CTR-06 | **CAMBIAR** | `proformaIds` / `ProformaRegistroCompra` analogo; `facturaNumeroRef` | Varias proformas a un registro. Gate mixto OC+proforma no explicito en `vincularOcRegistroCompra`. | Varias proformas, un DTE; no mezclar con OC. | As-is Agrosoft de agrupar: conservar. Mix: CU-COMPRAS-21. |
| CU-CTR-07 | **CONSERVAR** | `PeriodoCierreContratista` | Candado distinto de `PeriodoContable` y de cierre bodega. | Cierre de modulo propio. | **No ejecutar** en este paquete. |
| CU-CTR-08 | **CAMBIAR** | `reabrirCierre` | Un endpoint: actor con permiso ejecuta (reversa asiento si habia). | Paula solicita; Bruno VB; Clara abre. | No es el protocolo de `SolicitudReversaEdicion`. |
| CU-CTR-09 | **CAMBIAR** | `api.ts` `PANTALLAS_UI`; `ContratistasPages.tsx` `usuarioPuedeEscribirPantalla` + `contratistas:catalogs` | Item Parametrizacion si el rol tiene write/catalogs. | Elena analogo Fran: panel operativo, no maestro. | Hueco si el rol de Elena hereda write generico. |
| CU-CTR-10 | **CAMBIAR** | `ingresoDiarioSeAprueba()` = false; `aprobarIngresoLaborDiario` 400; **UI** `AprobacionesContratistasPage` arma filas `Labor` | Backend: el jornal no se aprueba uno a uno. Front: todavia lista ingresos `PENDIENTE_APROBACION` y llama `aprobarIngresoLaborDiario`. | VB solo en la proforma. Correo al contratista al quedar aprobada. | Conservar el flag; quitar la fila Labor de bandeja. |

### CU-REVERSA

| CU | Veredicto | Archivo principal | Que hace hoy | Que tendria que hacer | Motivo |
|---|---|---|---|---|---|
| CU-REVERSA-01 | **CONSERVAR** | `solicitud-reversa-edicion.service.ts` | `PENDIENTE_VB_CONTRATISTAS` > `PENDIENTE_VB_CONTABILIDAD`. Notifica conta cuando el jefe viso. | Doble check secuencial, no OR del mas rapido. | MJ 10/11. Natalia gerencia no sustituye Clara. |
| CU-REVERSA-02 | **CAMBIAR** | mismos VB por flags/permiso (`destinatariosVb`, Admin VB reversa) + `RamaJerarquica.modulos` | Identidad de VB = designados / `contabilidad:write` / cierre CTR. El nombre de rama no liga. | Identificar jefatura proformas y jefatura conta con **modulos vinculados**, no con el rotulo de rama. | La pieza de checks existe; el mapeo de VB de reversa no sale de ahi. |
| CU-REVERSA-03 | **CONSERVAR** | `reversarProforma` | Si hay solicitud con ambos VB, **no** exige PIN al solicitante. | Con dos VB se ejecuta. | Acuerdo 10/11 en comentario de codigo. |
| CU-REVERSA-04 | **CONSERVAR** | misma solicitud | Un VB de jefe no cierra conta. | Siempre segundo VB rol contabilidad. | No replicar demo Agustin x2. |
| CU-REVERSA-05 | **CAMBIAR** | eventos cierre + notificaciones | Hay campana en VB conta de reversa. Reapertura de modulo (`reabrirCierre`) no es el mismo aviso "asiento de cierre puede cambiar" + re-cierre. | Aviso a conta al reabrir y al re-cerrar. Auditoria de quien solicito. No marcar periodo "sucio" (MJ). | **No cerrar mes** para probarlo. |
| CU-REVERSA-06 | **CONSERVAR** | `ProformaIndicioModificacionFicha.tsx` + modal trazabilidad | Boton "Ver modificaciones" + contador si hay eventos o solicitud en curso. | Indicio en ficha + antes/despues. | Pieza posterior a la queja 18/11. Complementa CU-CTR-05. |

### CU-ORG (cruce operativo, no el arbol/PDF)

| CU | Veredicto | Archivo principal | Que hace hoy | Que tendria que hacer | Motivo |
|---|---|---|---|---|---|
| CU-ORG-01 | **CAMBIAR** | wizard OC y proforma default `""` | Campo existe; default = emisor. Notas de cobro ni siquiera tienen el campo. | Cadena = area del documento. CU-COMPRAS-02 y 03 conviven. | El default contradice la regla. |
| CU-ORG-02 | **CONSERVAR** | `RamaJerarquica.modulos`; combo filtrado | Checks compras/insumos/contratistas. | Donde se emite y se visa. | Nombre de rama no basta. |
| CU-ORG-03 | **CAMBIAR** | miembros M:N + tab topes | Un usuario puede estar en dos ramas. Seed Bruno tipicamente CTR. | JT con **dos** jefaturas/topes visibles. | Alimenta CU-INSUMOS-02. Dato, no modelo nuevo. |
| CU-ORG-04 | **CAMBIAR** | Hasta del cargo; un modulo por arbol | Habia matriz `topesPorModulo` en el mismo cargo. | Un arbol = Compras o Insumos o Contratistas. Subarea Comex bajo Compras. Titular = backup. | Cierre MJ 18/11. No tres cajas CLP. |
| CU-ORG-05 | **CONSERVAR** | rama Admin/Finanzas vs Agricola | Cadena sigue `ramaDocumentoId`. | Control de gestion no cuelga de Agricola. Agricola solo si el **documento** es Agricola (CU-COMPRAS-05). | Motor correcto; organigrama mal colgado seria FAIL de dato. |
| CU-ORG-06 | **CONSERVAR** | pantallas vs cargo | Clara AdminConcepto != `admin@`. Elena por `rolId`. | Organigrama no pisa RBAC. Fran != Sigrid. | Relaciona CU-COMPRAS-23 y CU-CTR-09. |

### CU-TESORERIA

| CU | Veredicto | Archivo principal | Que hace hoy | Que tendria que hacer | Motivo |
|---|---|---|---|---|---|
| CU-TESORERIA-01 | **CONSERVAR** | tesoreria + `PeriodoContable` | No hay `PeriodoCierre` de tesoreria. Hay cierre CTR e insumos. | Compra/venta/tesoreria atan al mes conta. Sin cadena PIN de cartola. | Lupe usa cartola para conciliar, no para visar OC. **No cerrar mes.** |
| CU-TESORERIA-02 | **CONSERVAR** | `tesoreria.service.ts` + `ocPermiteContabilizarOPagar` | Pago 400 si OC ligada no operable. | Irene no paga DTE con OC pendiente. | Mismo gate que CU-COMPRAS-18. **No pagar.** |

---

## NO USAR PARA ESTE CASO (fuera de los 54 CU, igual de vinculante)

| Pieza | Ubicacion | Veredicto | Motivo |
|---|---|---|---|
| Cadena PIN de Orden de venta | `comercial.service.ts` deja OV `CONFIRMADA`; no hay `AprobacionOv` ni ruta `/comercial/aprobaciones` | **NO USAR PARA ESTE CASO** | **D4.** Lupe/Mario 20/08: el PIN es de compras. Valentina opera ventas sin bandeja. No restaurar. |
| CRUD Cotizaciones / menu Cotizaciones | Redirect en `App.tsx`; sin item de menu | **NO USAR PARA ESTE CASO** | **D11.** Conservar solo referencia dentro de la OC (CU-COMPRAS-16). |
| `workflows-admin` | `admin.controller.ts` | **NO USAR PARA ESTE CASO** | DK-G8. No mezclar con grupos/escalas. |
| Cadena PIN de cartola | Tesoreria pagos/cartolas | **NO USAR PARA ESTE CASO** | No existe y no se inventa. |
| Tenant EMP-BOOT / Laura Soto | seed boot | **NO USAR PARA ESTE CASO** | Evidencia solo EXPORT. |
| Cifras 50M / 30M default | sala / hipotesis Carlos | **NO USAR PARA ESTE CASO** | Pendiente de dato. No cargar como tope Almahue. |
| Emision DTE / GoSocket para "probar" libro | billing | **NO USAR PARA ESTE CASO** | Libro: registro existente o carga manual. |
| `admin@` como firmante de OC/proforma | seed U-1 | **NO USAR PARA ESTE CASO** | Parametriza / simulador. CU-COMPRAS-12. |

---

## Ya cubierto (no reabrir como ausencia)

- Recorte OR a una fila OC.
- `ramaDocumentoId` + prioridad documento en `resolveGrupoSolicitante`.
- Bandeja pendientes sin Todos.
- Recepcion solo `APROBADO+`.
- Gate contabilizar/pagar.
- D11 referencia cotiz + redirect.
- D4 sin cadena OV.
- Borrador vs enviar.
- Bandeja y PIN de proforma (si hay escala Contratistas).
- PIN opcional al ejecutar reversa con dos VB.
- Indicio de modificacion en ficha proforma.
- Flag `ingresoDiarioSeAprueba() = false` (el hueco queda en la UI Labor).
- Master `admin@` fuera de cadena sin tope.

---

## Recuento

Filas de veredicto sobre los **54 CU**:

| Veredicto | Cantidad | IDs |
|---|---:|---|
| **CONSERVAR** | **31** | COMPRAS 01, 02, 04, 06, 07, 09, 12, 13, 16, 17, 18, 23, 24; INSUMOS 02, 03, 05; CTR 01, 02, 04, 05, 07; REVERSA 01, 03, 04, 06; ORG 02, 04, 05, 06; TESORERIA 01, 02 |
| **CAMBIAR** | **23** | COMPRAS 03, 05, 08, 10, 11, 14, 15, 19, 20, 21, 22; INSUMOS 01, 04, 06; CTR 03, 06, 08, 09, 10; REVERSA 02, 05; ORG 01, 03 |
| **NO USAR PARA ESTE CASO** | **0** entre los 54 CU (el corte D4/D11 esta como CONSERVAR el as-is + filas extra abajo) | |

Filas extra **NO USAR PARA ESTE CASO** (no son CU): **8** (OV, CRUD cotiz, workflows-admin, PIN cartola, EMP-BOOT, 50M/30M, DTE/GoSocket, admin@ firmante).

**Totales a reportar:** CONSERVAR **31** | CAMBIAR **23** | NO USAR PARA ESTE CASO **8**.

---

## Entregable

- **Ruta:** `E:\source\repos\Almahue\docs\requerimientos\aprobaciones-multimodulo-2026-11-20\contraste-codigo.md`
- **Recuento:** CONSERVAR **31** | CAMBIAR **23** | NO USAR PARA ESTE CASO **8**

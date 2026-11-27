# Contraste con el codigo: organigrama y escalas (sala 18/11/2026)

Fecha: 2026-11-20. Fuentes: [`casos-de-uso.md`](casos-de-uso.md), [`plan-integracion.md`](plan-integracion.md), [`plan-pruebas.md`](plan-pruebas.md). Codigo leido: `ERP/erp_back`, `ERP/erp_front`. Sin parches ni commits.

**Lectura rapida:** el motor productivo es `organigrama-sync.ts` > `GrupoAprobacion` / `NodoEscalaAprobacion` > `cadena-organigrama.ts` / `approval-engine.ts` > bandejas Compras y Contratistas. El hueco transversal **area del documento** (Comex, conta emisor cruzado) no esta en OC/proforma: `resolveGrupoSolicitante` usa ramas del **solicitante**.

Leyenda de veredicto:

| Veredicto | Significado |
| :--- | :--- |
| **CONSERVAR** | La pieza encaja con CU-ORG; ajustes menores o solo datos (PDF/topes). |
| **CAMBIAR** | Reutilizar pieza pero modificar comportamiento o UI para cumplir sala. |
| **NO USAR PARA ESTE CASO** | Fuera del motor objetivo o alcance explícito del paquete. |

---

## Tabla por pieza de codigo

| Pieza | Ubicacion principal | Veredicto | CU-ORG | Que hace hoy | Que tendria que hacer (sala) | Por que |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **RamaJerarquica** | `ERP/erp_back/prisma/schema.prisma`; CRUD `admin.service` / `admin.controller` | **CONSERVAR** | 02, 03, 09, 13, 23-28 | Ramas por tenant con `padreRamaId`, `modulos` JSON, `nivel`, colores; sin personas en el modelo. | Misma entidad cargada con areas/subareas del PDF MJ (Comex, Abastecimiento, Contabilidad, etc.) y `modulos` acotados por rama. | El modelo ya separa estructura formal de personas (#28). Falta contenido validado (#38), no reemplazar el modelo. |
| **CargoJerarquico** | `schema.prisma`; CRUD admin + miembros M:N | **CONSERVAR** | 02, 04, 05, 06, 09, 22, 30 | Cargos con `rango`, `padreCargoId`, `topeClp/Usd/Cny`, `modulos`, `tipoAprobacion` OR/AND, suplencia, `rolHeredadoId`. | Mismos campos con jerarquia real (Sigrid>Mario, Fran>MJ, Lupe>Agustin) y, donde JT tenga dos topes, **parametrizacion clara Compras/Insumos vs Contratistas** (#22) sin un solo tope global por persona. | La sala pide eslabones y topes por modulo; el esquema soporta sync y escalamiento. El gap es **datos + matriz por modulo en UI** (ver ficha usuario y esquema), no un modelo nuevo. |
| **syncOrganigramaToEscalas** | `ERP/erp_back/src/modules/admin/organigrama-sync.ts` | **CONSERVAR** | 05, 06, 09, 13 | Tras CRUD rama/cargo: upsert `GrupoAprobacion` (`origenRamaId`, tipo OC/PROFORMA/INSUMOS) y `NodoEscalaAprobacion` (`origenCargoId`, `logica` OR si varios miembros, topes, `escalaAId` padre-hijo). | Seguir siendo la unica materializacion hacia escalas; alimentar cadenas del PDF sin tocar `workflows-admin`. | Acuerdo explicito del plan de integracion. El motor OC/proforma ya lee escalas sincronizadas. |
| **buildCadenaDesdeGrupo** | `ERP/erp_back/src/modules/aprobaciones/approval-engine.ts` | **CONSERVAR** | 06, 07, 20-28, 31 | Arma pasos por monto (`eslabonCubreMonto`), sube por `escalaAId` / `jefeId`; `idPartidaOrganigrama` parte en hoja/jefatura; soporta suplencia y delegaciones. | Misma logica: escalar solo si supera tope; sin eslabones fijos sin monto; cadenas Comex/JT/Martin cuando topes y organigrama esten cargados (**Pendiente de dato**). | El comportamiento #31 ya esta en codigo. No resuelve solo el hueco **grupo por area del documento** (depende de `resolveGrupoSolicitante` + OC sin `ramaId` area). |
| **persistirFilasPaso** / **filasVisiblesBandejaOc** | `compras.service.ts`, `aprobacion-cadena.util.ts` | **CONSERVAR** (OC) / **CAMBIAR** (CTR si legacy) | 01, 07, 32 | **OC (23/11):** OR/SIMPLE una fila; anula pendientes duplicados del paso; notif y `getAprobaciones` via `filasVisiblesBandejaOc` ([OR bandeja compras CTR](1961602f-0384-4211-8044-6059313bf5a2)). AND: varias filas y campanas. **Proforma:** titular unico en envio; sin filas `aprobacionOc`. | Mantener OC; CTR solo si reaparece triple bandeja. | G4 OC cerrado; Jest AND/OR + rearme verde ([Parche Jest G3 compras](ad60b1ae-18ce-4bff-88c0-0e176b0aa99b)). |
| **OrganigramaPage** | `ERP/erp_front/src/features/admin/OrganigramaPage.tsx` | **CAMBIAR** | 03, 11, 12, 36 | Toggle **Jefaturas**: arbol `Usuario.jefeId` con **nombres**, rol y `montoMaxAprobacion`. Toggle **Ramas**: delega en `EsquemaRamasAprobacion`. | Vista **informativa** por cargos/areas (#12, #36); jefaturas derivadas de `cargoJerarquicoId` coherente con ramas; no mezclar edicion de topes con arbol de referencia. | MJ: arbol = cargos, personas en ficha (#37). Jefaturas hoy es persona-centrica y puede desalinearse del PDF (#27). |
| **EsquemaRamasAprobacion** | `ERP/erp_front/src/components/aprobaciones/EsquemaRamasAprobacion.tsx` | **CAMBIAR** | 02, 04 | Edicion de areas/cargos/Hasta. | Un modulo de escala por arbol. Sin matriz `topesPorModulo`. Comex = subarea de Compras. | Cierre MJ 18/11. |
| **Ficha usuario** | `ERP/erp_front/src/features/admin/UsuariosPage.tsx` | **CAMBIAR** | 03, 04, 35 | Topes solo lectura desde cargo. | Lista areas + Hasta. Permisos en el usuario (Fran != Sigrid). JT dual = dos cargos. | No JSON extra en ficha. |
| **RequireAprobacionesConfig / isRootAdmin** | `permissions.decorator.ts`, `aprobaciones-access.util.ts`, `tenant.util.ts` (`isSuperAdmin`); front `isMasterUsuario` | **CAMBIAR** | 29 | Write organigrama: `canWriteAprobacionesConfig` = `admin:write` / `*` (`isSuperAdmin`) o `AdminConcepto` vivo. En practica solo `U-1` `admin@` tiene `ROL-1` `*`. `isMasterUsuario` = rol master + email protegido (`admin@`). | Rol **Administrador de negocio** (MJ) con `admin:write` sin operar con `admin@`; bootstrap puntual de admin@ (#29). | Stopper P-ORG-ADMIN: MJ/Fran reciben 403 al guardar ramas. No existe `isRootAdmin`; el cuello de botella es superadmin / falta rol operativo. |
| **Bandeja OC** | `ComprasPages.tsx` + `getAprobacionesOc`; filas `aprobacionOc` | **CONSERVAR** | 01, 15, 22, 40 | `filterBandejaAprobaciones`: pendientes siempre visibles (#40). OR: una fila por paso (`filasVisiblesBandejaOc`). Detalle visa: cuenta y elemento por linea en bandeja (#22, [Ola A G3 proforma](dd536e67-a7d5-44f2-b283-c3a184b5f9a6)). | QA Playwright P-ORG; sin cambio funcional salvo regresion. | G11 y #22 HECHO; validar en front e2e. |
| **Notificaciones** | `compras.service.ts` `notificarPasoPendiente`; proforma `avisarPasoProforma` | **CAMBIAR** | 01, 07, 10, 32 | OC: notifica un visador efectivo por paso OR recortado + opcional `OC_ENVIADA` al creador. Proforma: solo `PROFORMA_PENDIENTE` al `aprobadorId`; sin aviso al emisor. | Paridad proforma con `notificarSolicitante` al enviar (G17). | OC alineado a #26 salvo regresion AND; CTR pendiente. |
| **Envio OC** | `compras.service.ts` (crear/enviar), wizard front; `resolverCadenaOrganigrama` | **CAMBIAR** | 01, 07, 08, 20-28, 33 | Al enviar: calcula cadena por **solicitante** y monto; `persistirFilasPaso` + notificaciones; `workflowNombre: null`. Sin `destinatarioUsuarioId` en envio a aprobacion. | Default destinatario = **jefe del area del documento** (#33); desvio explicito solo si el emisor elige otro; cadena por **area Comex / insumos / gasto**, no solo ramas del emisor (#20-24). Selector en wizard. | Hueco area-documento documentado en plan-integracion. Fran emite OC Comex no debe caer en grupo conta por defecto (#21). |
| **Bandeja proforma** | `contratistas.service.ts` `marcarProformaDefinitiva`, `aprobarProformaDefinitiva`; `AprobacionesContratistasPage.tsx` | **CAMBIAR** | 07, 26, 32, 08 | Si hay escala Contratistas: `PENDIENTE_APROBACION`, bandeja `/contratistas/aprobaciones`, PIN; sin escala superadmin > `DEFINITIVA`. `void dto` en destinatario. Cadena en campos de proforma, no `aprobacionOc`. | Solicitud al **jefe del area** (JT) (#32 MJ 18/11 gana corte 21/08); escala a Martin sin backup ajeno (#26); selector destinatario (#33); evitar carrera paralela OR en primer eslabon. | El motor de bandeja PIN **existe** y cumple direccion MJ sobre D4; faltan destinatario, area documento y trato OR consistente con OC. |
| **workflows-admin** | `admin.controller.ts` rutas GET/POST/PUT/DELETE; `erp_front/src/services/real/api.ts` | **NO USAR PARA ESTE CASO** | (todos los de cadena) | API y cliente HTTP legacy para workflows antiguos. OC usa `computeCadenaAprobacion` con `workflowNombre: null`. | Ningun flujo OC/proforma/organigrama del paquete 18/11 debe depender de estas rutas; motor = sync + approval-engine. | DK-G8 / plan: mezclar con grupos/escalas confunde parametrizacion. Mantener fuera del diseno objetivo aunque el codigo siga expuesto. |
| **Cadena OV** | Ventas: `comercial.service.ts`; migracion drop `AprobacionOv`; test `comercial-ov-aprobacion.spec.ts` | **NO USAR PARA ESTE CASO** | 23 (solo contraste con OV COMEX ventas) | OV confirma sin cadena; tabla `AprobacionOv` eliminada; no `solicitarAprobacionOv`. | Sin reactivar bandeja OV; CU-ORG de compras/Comex no mezclar con flujo exportacion ventas (#21 paquete ajustes). | D4 ratificado: aprobaciones solo Compras (OC) en ventas no aplica. Ningun CU-ORG-01..29 pide restaurar OV. |

---

## Piezas adyacentes (no obligatorias en la lista, contexto de contraste)

| Tema | Veredicto | CU-ORG | Nota breve |
| :--- | :---: | :--- | :--- |
| `resolverCadenaOrganigrama` / `resolveGrupoSolicitante` | **CAMBIAR** | 20-24 | Grupo por membresia del solicitante; falta area del documento en OC. |
| `cadena-organigrama.ts` `loadRamaIdsDeUsuario` | **CONSERVAR** | 09 | Correcto para modulo por rama del usuario; no sustituye area del gasto. |
| `filterBandejaAprobaciones` (`periodoVista.ts`) | **CONSERVAR** | 15, 40 | Pendientes visibles sin Todos. |
| Rutas `workflows-admin` en UI | **NO USAR PARA ESTE CASO** | - | Preferir organigrama + escalas sync. |

---

## Recuento de veredictos (15 piezas minimas)

| Veredicto | Cantidad |
| :--- | :---: |
| **CONSERVAR** | **4** |
| **CAMBIAR** | **9** |
| **NO USAR PARA ESTE CASO** | **2** |

Detalle CONSERVAR: RamaJerarquica, CargoJerarquico, syncOrganigramaToEscalas, buildCadenaDesdeGrupo.

Detalle CAMBIAR: persistirFilasPaso, OrganigramaPage, EsquemaRamasAprobacion, ficha usuario, RequireAprobacionesConfig / isRootAdmin, bandeja OC, notificaciones, envio OC, bandeja proforma.

Detalle NO USAR: workflows-admin, cadena OV.

---

## Entregable

- **Ruta:** `E:\source\repos\Almahue\docs\requerimientos\organigrama-escalas-2026-11-18\contraste-codigo.md`
- **Recuento:** CONSERVAR **4** | CAMBIAR **9** | NO USAR PARA ESTE CASO **2**
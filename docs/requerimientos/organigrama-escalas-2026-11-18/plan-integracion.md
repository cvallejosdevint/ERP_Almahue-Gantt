# Plan de integración: organigrama, escalas y complementos sala 18/11/2026

Fecha: 2026-11-20. Fuente de casos: [`casos-de-uso.md`](casos-de-uso.md) (CU-ORG-01 a CU-ORG-29). Paquete hermano sin organigrama: [`../ajustes-sala-2026-11-18/casos-de-uso.md`](../ajustes-sala-2026-11-18/casos-de-uso.md) (CU-01 a CU-24).

Este documento enlaza cada CU-ORG con el flujo **as-is** del código (Nest `ERP/erp_back`, React `ERP/erp_front`). **No implementa**, no commitea, no emite DTE ni corre `migrate deploy`.

**Veredictos de producto (fijados por el PM del paquete):**

- **Conservar** `syncOrganigramaToEscalas` (`ERP/erp_back/src/modules/admin/organigrama-sync.ts`) como materialización hacia `GrupoAprobacion` + `NodoEscalaAprobacion` (`ERP/erp_back/prisma/schema.prisma`).
- **Cambiar** la presentación de nodos: árbol / escalas deben **priorizar cargos (eslabones)**, no listas de personas en cajas (#37, #12). El motor sigue resolviendo `usuarioId` en nodos.
- **No usar** `workflows-admin` (legacy; ver `ERP/DEPLOY-PROD-FASE2.md`). Motor = `approval-engine.ts` + `cadena-organigrama.ts` + grupos/escalas.
- **Cadena OV** en Ventas sigue **cortada** (sin `AprobacionOv`; fuera de alcance).
- **#32** (MJ 18/11): bandeja proforma al **jefe** con PIN; prevalece sobre corte 21/08.
- **#33**: selector destinatario al enviar; **default = jefe del área del documento**; desvío explícito solo cuando el emisor elige otro.
- **Correo MJ regla 2**: el **emisor no redefine el área del documento** para la cadena (OC Comex emitida por conta sigue Jefe Comex).
- **Topes** por **(eslabón × módulo)**, no un solo `montoMaxAprobacion` global en usuario.
- **CU-ORG-29**: rol **Administrador** operativo (ej. MJ) con escritura de organigrama; **no** depender de `admin@almahue.local` (`docs/requerimientos/organigrama-mj-2026-11-18/inventario-local.md`).

Empresa de lectura: ALMAHUE EXPORT SPA. Local: front `http://localhost:5174`, API `http://localhost:3001/api/v1`. Montos de tope en sala/PDF: **Pendiente de dato** hasta carga cliente.

---

## Ancla técnica: piezas obligatorias

| Pieza | Archivos reales | Qué hace hoy |
| :--- | :--- | :--- |
| Persistencia organigrama | `ERP/erp_back/prisma/schema.prisma`: `RamaJerarquica`, `CargoJerarquico`, `CargoJerarquicoMiembro`, `Usuario.cargoJerarquicoId` | Ramas con `modulos` JSON; cargos con `rango`, `topeClp/Usd/Cny`, `modulos`, `tipoAprobacion` (OR/AND), `tieneAprobacion`, jerarquía `padreCargoId`. |
| Sync a escalas | `organigrama-sync.ts` → `syncOrganigramaToEscalas` | Por rama×módulo: upsert `GrupoAprobacion` (`origenRamaId`, `tipo` OC/PROFORMA/INSUMOS) y `NodoEscalaAprobacion` (`origenCargoId`, `logica` OR si varios miembros, topes). Llama `admin.service` tras CRUD de rama/cargo. |
| Resolución cadena | `cadena-organigrama.ts` → `resolverCadenaOrganigrama`; `approval-engine.ts` → `resolveGrupoSolicitante`, `buildCadenaDesdeGrupo`, `resolveCadenaCompleta` | Grupo por **membresía del solicitante** y `ramaIds` vía `cargoJerarquicoMiembro` (`loadRamaIdsDeUsuario`). Cadena por monto (`montoEntraEnCadena` / `eslabonCubreMonto`). Primer paso: `idPartidaOrganigrama()` (hoja con mayor rango = jefatura). |
| UI organigrama | `OrganigramaPage.tsx` (toggle ramas/jefaturas); `EsquemaRamasAprobacion.tsx` (edición ramas/cargos/miembros/topes); `UsuariosPage.tsx` (cargo principal, topes lectura) | Vista **Jefaturas**: árbol `Usuario.jefeId` con nombres y `montoMaxAprobacion`. Vista **Ramas**: tarjetas de cargo con `usuariosAsignados`. API organigrama en `services/real/api.ts`. |
| OC / bandeja | `compras.service.ts`: `computeCadenaAprobacion`, `persistirFilasPaso`, `notificarPasoPendiente`, `getAprobaciones`; front `ComprasPages.tsx` bandeja + `OrdenCompraWizardPage.tsx` | Envío a aprobación: estado `PENDIENTE_APROBACION`, filas `aprobacionOc` (una por aprobador del paso), notif `OC_PENDIENTE`. Filtro periodo: `periodoVista.filterBandejaAprobaciones`. |
| Proformas | `contratistas.service.ts`: `resolverCadenaProforma`, `marcarProformaDefinitiva`, `aprobarProformaDefinitiva`, `avisarPasoProforma`; front `AprobacionesContratistasPage`, `ProformasContratistaNivel1Page` | `marcarProformaDefinitiva` arma cadena módulo `Contratistas`; si hay cadena → `PENDIENTE_APROBACION` + bandeja `/contratistas/aprobaciones`. Superadmin sin cadena → `DEFINITIVA` directa. |
| Permisos organigrama | `permissions.decorator.ts` `@RequireAprobacionesConfig`; `aprobaciones-access.util.ts` | Write: `admin:write` o `*` (superadmin) **o** `AdminConcepto` vivo en Compras/Contratistas/Insumos. Hoy solo `U-1` `admin@` tiene `ROL-1` con `*`. |
| Legacy prohibido | Sin rutas productivas a `workflows-admin` en cadena OC/proforma | `computeCadenaAprobacion` devuelve `workflowNombre: null`. |

**Modelo mental del motor:** `syncOrganigramaToEscalas` alimenta escalas; `buildCadenaDesdeGrupo` lee nodos por `grupoId` + sube por `escalaAId` / `jefeId`. OR en eslabón → varios `NodoAprobador` + varias filas bandeja (`persistirFilasPaso`); runtime OR cierra con un PIN (`aprobacion-cadena.util.ts` `resolverAccionPaso`).

**Hueco transversal (área del documento):** no hay `ramaId` / área Comex en `OrdenCompra`; `resolveGrupoSolicitante` usa ramas del **solicitante**, no del gasto. Impacta CU-ORG-20 a CU-ORG-28 y correo MJ.

---

## CU-ORG-01. Primer eslabón OC en OR sin triple bandeja (#26)

| | |
| :--- | :--- |
| **Entra hoy** | Compras o Insumos > OC wizard > Guardar / enviar a aprobación. Motor: `compras.service.ts` > `resolveCadenaAprobacion` > `resolverCadenaOrganigrama`. |
| **Deja el código** | Si `CargoJerarquico` tiene varios miembros, `organigrama-sync.ts` pone `logica: 'OR'` en el nodo. `buildCadenaDesdeGrupo` empuja un paso con varios aprobadores. `persistirFilasPaso` crea **una fila `aprobacionOc` por persona** del paso OR. `notificarPasoPendiente` notifica a cada `aprobadorId` pendiente. Runtime: un PIN cierra el paso (`resolverAccionPaso` OR). |
| **Pide sala/correo** | Cualquiera del trio (Mario/Mari/Lupe) puede aprobar **sin triple fila obligatoria ni triple notificación como diseño objetivo**; sustituir competencia de primer clic en paralelo en ese eslabón. |
| **Depende de** | CU-ORG-02, CU-ORG-03 (jerarquía real en ramas); CU-ORG-15 (bandeja visible); opcional CU-ORG-09 (módulo correcto). |

**Integración:** decidir si el OR del primer eslabón es **una solicitud lógica** (una fila bandeja + pool OR, o una notificación agrupada) sin eliminar `syncOrganigramaToEscalas`. Tocar `persistirFilasPaso`, listado bandeja y notificaciones; no `workflows-admin`.

---

## CU-ORG-02. Jerarquía en ramas reales (#27)

| | |
| :--- | :--- |
| **Entra hoy** | Admin > Organigrama & Aprobaciones > Esquema de Ramas (`EsquemaRamasAprobacion.tsx`). API: `admin.controller.ts` CRUD `RamaJerarquica` / `CargoJerarquico`. |
| **Deja el código** | Ramas anidadas `padreRamaId`; cargos con `padreCargoId` y `rango`. Sync ordena cargos y enlaza `escalaAId` padre-hijo. Vista jefaturas plana si `jefeId` de usuarios no refleja Sigrid>Mario, Fran>MJ, Lupe>Agustin. |
| **Pide sala/correo** | Ramas padre-hijo coherentes con PDF; no un solo nodo con Mario/Mari/Lupe equivalentes. |
| **Depende de** | CU-ORG-03, CU-ORG-13 (PDF base). |

**Integración:** parametrización en ramas/cargos + asignación en `UsuariosPage`; disparar sync. Vista informativa `OrganigramaPage` jefaturas debe converger con `cargoJerarquicoId` / `jefeId` derivado.

---

## CU-ORG-03. Organigrama áreas/subáreas; usuario nutre jerarquía (#28)

| | |
| :--- | :--- |
| **Entra hoy** | Ramas sin personas en cajas (solo cargos en editor). `UsuariosPage.tsx`: `cargoJerarquicoId`, `jefeId` automático desde cargo, sync membresía M:N en backend (`admin.service`). |
| **Deja el código** | Estructura formal = `RamaJerarquica` + `CargoJerarquico`. Personas en `CargoJerarquicoMiembro` y ficha usuario. Motor lee membresía, no el árbol visual de personas. |
| **Pide sala/correo** | Casillas sin personas; jerarquía operativa al crear/editar usuario (área, jefatura, cargo). |
| **Depende de** | CU-ORG-13, CU-ORG-12 (árbol muestra cargos). |

---

## CU-ORG-04. Tope = Hasta del eslabon; un arbol = un modulo

| | |
| :--- | :--- |
| **Entra hoy** | Hasta en el cargo (`topeClp/Usd/Cny`). Ficha usuario solo lectura. |
| **Deja el codigo** | Sync un grupo por area. Titular y backup = mismos miembros. |
| **Pide sala** | Un arbol Compras / Insumos / Contratistas. Subareas (Comex) bajo Compras. Sin matriz `topesPorModulo`. JT dual = dos cargos. |
| **Depende de** | CU-ORG-05; organigrama con un modulo por area. |

**Integracion:** no extender JSON cargo x modulo. Quitar UI de tres cajas. `topeCargoParaModulo` usa solo el Hasta del cargo.

---

## CU-ORG-05. Titular y backup mismo tope en el eslabón (#30)

| | |
| :--- | :--- |
| **Entra hoy** | Mismo cargo, varios miembros → mismo `topeClp` en nodo sync; OR en aprobación. Suplencia: `suplenteUsuarioId` en cargo + `resolveAprobadorEfectivo` en `approval-engine.ts`. |
| **Deja el código** | Un nodo escala = un `usuarioPrincipal` (primer miembro) pero `syncNodoAprobadores` lista todos. Tope único por nodo. |
| **Pide sala/correo** | Titular y backup en mismo eslabón **mismo tope** modulo; backup puede escalar igual. |
| **Depende de** | CU-ORG-04, CU-ORG-06. |

---

## CU-ORG-06. Cadena por monto; no dos aprobaciones fijas sin monto (#31)

| | |
| :--- | :--- |
| **Entra hoy** | `buildCadenaDesdeGrupo`: loop por tope, `break` si `eslabonCubreMonto`. `previewCadenaOc` / `previewCadena` en wizard y proforma. |
| **Deja el código** | Escala secuencial por monto; rechazo si `bajo_umbral` (primer eslabón debe recibir). Fijos "siempre MJ y JT" serían nodos con topes bajos o lógica AND fuera de monto (revisar parametrización). |
| **Pide sala/correo** | Solo sube si supera tope (ej. JT 50M, Martin mayor). Sin eslabones restrictivos independientes del monto. |
| **Depende de** | CU-ORG-04 (topes Pendiente de dato), CU-ORG-20, CU-ORG-25, CU-ORG-27. |

---

## CU-ORG-07. Proforma (y análogo OC) al jefe; no primer clic paralelo (#32)

| | |
| :--- | :--- |
| **Entra hoy** | Contratistas > Proformas > solicitar definitiva → `marcarProformaDefinitiva`. Cadena: `resolverCadenaProforma` + `idPartidaOrganigrama` (jefatura hoja). Bandeja: `PENDIENTE_APROBACION`, `avisarPasoProforma` → `/contratistas/aprobaciones`. |
| **Deja el código** | **Sí hay bandeja y PIN** si hay escala Contratistas en organigrama (contradice AGENTS D4 corte 21/08: este plan ratifica MJ 18/11). Sin escala: superadmin salta a `DEFINITIVA`. OR en primer eslabón = mismo patrón que CU-ORG-01 en OC. |
| **Pide sala/correo** | Solicitud al **jefe del área** (JT contratistas); una aprobación inicial; MJ suplencia vía backup/desvío, no carrera paralela. |
| **Depende de** | CU-ORG-26, CU-ORG-08, CU-ORG-09; CU-ORG-01 si OC comparte regla OR. |

---

## CU-ORG-08. Selector destinatario al enviar; default jefe; desvío vacaciones (#33)

| | |
| :--- | :--- |
| **Entra hoy** | OC: cadena fija al calcular; **no** hay `destinatarioUsuarioId` en envío a aprobación OC (sí en notificaciones recepción/notas cobro en `compras.service.ts`). Proforma: `SolicitarAprobacionProformaDto` existe; `marcarProformaDefinitiva` hace `void dto` (ignora destinatario para ruta). Contratistas tienen notif manual con destinatario en otros flujos. |
| **Deja el código** | Destinatario = primer aprobador de cadena calculada. |
| **Pide sala/correo** | Wizard envío: default jefe área del **documento**; opción elegir otro (vacaciones). Solo el desvío explícito pisa escala. |
| **Depende de** | CU-ORG-07, CU-ORG-20-24 (área documento), motor sin cambiar sync. |

**Integración:** nuevo paso UI + override en `resolverCadenaOrganigrama` / persistencia del destinatario elegido en OC y proforma; delegaciones (`loadDelegacionesAprobacion`) como alternativa parcial.

---

## CU-ORG-09. Ramas de aprobación ligadas al módulo (#34)

| | |
| :--- | :--- |
| **Entra hoy** | `RamaJerarquica.modulos` y `CargoJerarquico.modulos`; sync crea **grupo por cada módulo** de la rama (`moduloFrontToBack`). `resolveGrupoSolicitante` filtra `grupoCoincideModulo`. OC usa `Compras` o `Insumos`; proforma `Contratistas`. |
| **Deja el código** | Misma persona en ramas distintas con módulos distintos puede tener grupos distintos. Cruce de topes si se reutiliza un solo `Usuario.montoMaxAprobacion`. |
| **Pide sala/correo** | Cadena según módulo del documento; escalar al jefe de **su** gerencia, no backup ajeno por defecto. |
| **Depende de** | CU-ORG-04, CU-ORG-22, CU-ORG-11. |

---

## CU-ORG-10. Permisos operativos por usuario; Fran distinta de Sigrid (#35)

| | |
| :--- | :--- |
| **Entra hoy** | `RolesPage.tsx`, `permissions.ts`, `Usuario.rolId` + permisos pantalla; `CargoJerarquico.rolHeredadoId` al asignar cargo. |
| **Deja el código** | RBAC por rol plantilla; herencia de rol desde eslabón. No matriz fine-grained por usuario sin tocar roles. |
| **Pide sala/correo** | Fran (conta) != Sigrid (emite OC) aunque digan "analista". |
| **Depende de** | CU-ORG-03 (cargo en organigrama), Admin usuarios/roles. |

---

## CU-ORG-11. Vista organigrama informativa; topes efectivos por módulo (#36)

| | |
| :--- | :--- |
| **Entra hoy** | `OrganigramaPage.tsx` jefaturas (informativo `jefeId`); ramas en `EsquemaRamasAprobacion` (edición topes). Simulador en esquema. |
| **Deja el código** | Mezcla edición y referencia en misma ruta. Topes en cargo, no resumen por módulo en vista lectura. |
| **Pide sala/correo** | Árbol referencia; configuración que manda = topes/cadenas por módulo. |
| **Depende de** | CU-ORG-04, CU-ORG-12. |

---

## CU-ORG-12. Nodos del árbol muestran cargos, no personas (#37)

| | |
| :--- | :--- |
| **Entra hoy** | `EsquemaRamasAprobacion.tsx`: tarjetas con `cargo.nombre` **y** lista `usuariosAsignados`. Vista simple/detalle muestra nombres. `OrganigramaPage` jefaturas: solo personas. |
| **Deja el código** | Nodos visuales cargados de personas; sync sigue usando personas en `NodoEscalaAprobacion.usuarioId`. |
| **Pide sala/correo** | Nodos = nombre de cargo; personas en ficha usuario. |
| **Depende de** | CU-ORG-03, CU-ORG-11. |

**Integración:** UI only en ramas (ocultar lista en árbol; detalle en panel usuario). Alineado a "CAMBIAR nodos con personas" en sentido **visual**, no borrar `usuarioId` en BD.

---

## CU-ORG-13. Cargar organigrama formal PDF (#38)

| | |
| :--- | :--- |
| **Entra hoy** | CRUD ramas/cargos API + UI esquema. Seed manual prohibido (`inventario-local.md`). QA scripts `ERP/qa-e2e/seed-organigrama-*.mjs` fuera de producto. |
| **Deja el código** | Estructura vacía o demo hasta que MJ valide PDF + `transcripcion-cajas.md`. |
| **Pide sala/correo** | Importar/parametrizar ORGANIGRAMA GENERAL Almahue Export; bloqueante fino #26-#37; sin montos en PDF. |
| **Depende de** | CU-ORG-29 (quién guarda), CU-ORG-02, CU-ORG-03. |

---

## CU-ORG-14. Eliminar selector duplicado doble contratista en ingreso (#39)

| | |
| :--- | :--- |
| **Entra hoy** | `IngresoLaborDiarioPage.tsx`: un campo `contratistaId` en `formFields`. |
| **Deja el código** | En código local solo un selector; el "doble contratista" de sala `[18:25]` puede ser artefacto de demo/otra pantalla **Pendiente de repro** en Playwright. |
| **Pide sala/correo** | Un solo selector por línea. |
| **Depende de** | Ningún CU-ORG; complemento informe #39. |

---

## CU-ORG-15. Bandeja OC visible en periodo activo sin Todos (#40)

| | |
| :--- | :--- |
| **Entra hoy** | `ComprasPages.tsx` bandeja aprobaciones + `filterBandejaAprobaciones` (`periodoVista.ts`): **pendientes siempre visibles**; historial filtrado por mes. |
| **Deja el código** | Comportamiento ya alineado a CU-21/#40 del paquete ajustes-sala (comentario en `periodoVista.ts`). Validar con OC pendiente en mes distinto al banner. |
| **Pide sala/correo** | Pendientes visibles sin marcar Todos. |
| **Depende de** | CU-ORG-01 (forma de filas OR). |

---

## CU-ORG-16. Jefe con poder de reapertura módulo insumos (#41)

| | |
| :--- | :--- |
| **Entra hoy** | `insumos.service.ts` `reabrirCierreBodega`; front cierre bodega. Contratistas: doble VB en `ContratistasPages.tsx` / solicitud reversa. |
| **Deja el código** | Reapertura insumos atada a permisos/genéricos; **no** mapea "jefe insumos" desde organigrama PDF (JT u otro Pendiente confirmación MJ). |
| **Pide sala/correo** | Identificar jefe reapertura insumos; paridad contratistas; flujo jefatura > contabilidad (#17 otro paquete). |
| **Depende de** | CU-ORG-09, CU-ORG-10; CU-17 ajustes-sala. |

---

## CU-ORG-17. Nota embarcador: total informativo y lista facturas (#42)

| | |
| :--- | :--- |
| **Entra hoy** | `NotasCobroPage.tsx` tipo `EMBARCADOR`; backend módulo notas cobro. |
| **Deja el código** | Complemento compras; puede pasar por aprobación según #14 otro paquete. |
| **Pide sala/correo** | Total cuadrado; orden de lista corregido. |
| **Depende de** | Paquete ajustes-sala CU-14/CU-15; débilmente CU-ORG-06 si embarcador entra en cadena. |

---

## CU-ORG-18. OC: dos elementos de costo en líneas misma cuenta (#43)

| | |
| :--- | :--- |
| **Entra hoy** | `OrdenCompraWizardPage.tsx`: `elementoCostoId` por línea; al cambiar cuenta en **una** línea se limpia elemento si cambia cuenta. |
| **Deja el código** | Una línea = un elemento; regla de UI no debe borrar elemento de **otra** línea con misma cuenta (verificar bug reportado `[02:31:01]`). |
| **Pide sala/correo** | Dos líneas, misma cuenta, distintos elementos persisten. |
| **Depende de** | CU-ORG-19 / CU-24 ajustes-sala (subcuentas). |

---

## CU-ORG-19. Subcuentas en OC insumos; actividad/labor en contratistas (#44)

| | |
| :--- | :--- |
| **Entra hoy** | Sin entidad `Subcuenta` en `schema.prisma`. Contratistas: `laborId` + `actividadId` en ingreso. OC: cuenta + `elementoCostoId`. |
| **Deja el código** | CU-24 del paquete ajustes-sala no implementado. |
| **Pide sala/correo** | Extender subcuentas a OC insumos; analogo labor en contratistas. |
| **Depende de** | CU-24 (ajustes-sala); CU-ORG-18. |

---

## CU-ORG-20. Correo MJ regla 1: OC Comex respeta organigrama y topes

| | |
| :--- | :--- |
| **Entra hoy** | Misma cadena OC Compras sin distinción área Comex en DTO OC. |
| **Deja el código** | Grupo del solicitante, no "Jefe Comex" por área documento. Topes: nodos sync Pendiente de dato. |
| **Pide sala/correo** | Dentro tope Jefe Comex: solo él; sobre tope: Jefe Comex luego Gerencia Comercial (Martin). Área **documento** Comex. |
| **Depende de** | CU-ORG-06, CU-ORG-23, hueco área-documento. |

---

## CU-ORG-21. Correo MJ regla 2: backup transversal conta; emisor cruzado OC Comex

| | |
| :--- | :--- |
| **Entra hoy** | `resolveGrupoSolicitante` por ramas del emisor (Fran en conta puede caer en grupo conta, no Comex). |
| **Deja el código** | Riesgo de cadena incorrecta para OC Comex emitida por analista conta. |
| **Pide sala/correo** | Fran emite OC Comex > cadena Pia (Jefe Comex); 2º nivel Martin o GAF por monto; **emisor no redefine área**. |
| **Depende de** | CU-ORG-20, CU-ORG-24, CU-ORG-28. |

---

## CU-ORG-22. Correo MJ regla 3: topes por módulo; JT insumos vs contratistas

| | |
| :--- | :--- |
| **Entra hoy** | Topes en `CargoJerarquico`; sync un nodo por módulo de rama; mismo cargo en ramas/modulos distintos = grupos distintos si parametrizado. |
| **Deja el código** | JT en una sola rama puede mezclar módulos en JSON; falta UI matriz explícita Compras/Insumos vs Contratistas. |
| **Pide sala/correo** | Dos cifras Pendiente de dato para JT insumos vs proformas. |
| **Depende de** | CU-ORG-04, CU-ORG-09, CU-ORG-26. |

---

## CU-ORG-23. Área Comex: cadena OC/proforma según PDF y correo

| | |
| :--- | :--- |
| **Entra hoy** | Parametrización manual ramas "Comercio exterior" en esquema; sin flag en OC. OV COMEX (#21 ajustes-sala) es ventas, distinto motor. |
| **Deja el código** | OV exportación sin cadena OC; Comex compras depende de ramas seed/PDF. |
| **Pide sala/correo** | Pia jefatura; escalamiento Gerencia Comercial; sin G. Producción Agrícola en OC. |
| **Depende de** | CU-ORG-13, CU-ORG-20, CU-ORG-27. |

---

## CU-ORG-24. Área Contabilidad: emisor cruzado y visado transversal

| | |
| :--- | :--- |
| **Entra hoy** | Permisos conta amplios; cadena sigue solicitante (#21). Backup/suplencia en cargo (`suplenteUsuarioId`). |
| **Deja el código** | No separa "visado transversal" de "primer eslabon área". |
| **Pide sala/correo** | Cadena = jefe área del gasto; MJ/Fran/Agustin backup no sustituyen Jefe Comex en OC Comex. |
| **Depende de** | CU-ORG-21, CU-ORG-10, CU-ORG-28. |

---

## CU-ORG-25. Área Abastecimiento e Insumos: OC a JT y escalamiento Comercial

| | |
| :--- | :--- |
| **Entra hoy** | Módulo `Compras` o `Insumos` en cadena según `tipo` OC; grupo por rama del solicitante. |
| **Deja el código** | Escalamiento por tope a siguiente nodo (`escalaAId`) hacia gerencia si parametrizado en organigrama. |
| **Pide sala/correo** | OC insumos > JT; sobre tope > Martin (Gerencia Comercial). |
| **Depende de** | CU-ORG-06, CU-ORG-13, CU-ORG-27. |

---

## CU-ORG-26. Área Contratistas: proforma a jefe JT; escala sin backup ajeno

| | |
| :--- | :--- |
| **Entra hoy** | `resolverCadenaProforma` módulo `Contratistas`; bandeja + PIN (#32). |
| **Deja el código** | Sin backup MJ por defecto si escala sube por `nextCurrentId` a jefe comercial, no a otra gerencia (parametrización). |
| **Pide sala/correo** | Proforma a JT; escala a Martin, no MJ backup ajeno. Gana MJ 18/11 sobre corte 21/08. |
| **Depende de** | CU-ORG-07, CU-ORG-22, CU-ORG-32. |

---

## CU-ORG-27. Área Comercial: segundo nivel por tope en Comex e Insumos

| | |
| :--- | :--- |
| **Entra hoy** | Nodos GG/Gerencia área en organigrama con topes; `buildCadenaDesdeGrupo` sube cuando monto excede. |
| **Deja el código** | Martin como usuario en cargo rango 2; tope Pendiente de dato. |
| **Pide sala/correo** | Gerencia Comercial como aprobador superior por monto; no G. Producción Agrícola salvo nuevo dato. |
| **Depende de** | CU-ORG-06, CU-ORG-20, CU-ORG-25. |

---

## CU-ORG-28. Área GAF (Agustin): segundo nivel Comex y visado transversal

| | |
| :--- | :--- |
| **Entra hoy** | Agustin en organigrama PDF como GAF; posible miembro en ramas con tope. |
| **Deja el código** | Ambigüedad OR Gerente Comercial vs GAF en 2º nivel Comex (Pendiente de dato MJ). |
| **Pide sala/correo** | GAF 2º nivel u visado transversal sin reemplazar primer eslabón área. |
| **Depende de** | CU-ORG-21, CU-ORG-24, CU-ORG-20. |

---

## CU-ORG-29. Edición organigrama solo rol Administrador distinto de admin@

| | |
| :--- | :--- |
| **Entra hoy** | API write organigrama: `@RequireAprobacionesConfig('write')` → `canWriteAprobacionesConfig`: `isSuperAdmin` / `admin:write` / `AdminConcepto`. Front: edición en `EsquemaRamasAprobacion` sin bloqueo explícito por email (falla en API 403 si no hay permiso). BD: solo `U-1` `admin@` con `ROL-1` `*`. |
| **Deja el código** | MJ/Fran **no pueden guardar** ramas hasta crear rol con `admin:write` o AdminConcepto y usuario operativo. |
| **Pide sala/correo** | Administrador de negocio carga organigrama; admin@ solo bootstrap. |
| **Depende de** | CU-ORG-13 (carga PDF); bloquea todo el paquete organigrama. |

**Integración:** Fase usuarios/roles (`RolesPage`, seed permisos `admin:write` en rol "Administrador" dedicado); prohibir uso operativo de `admin@` en organigrama (`PROTECTED_ADMIN_EMAILS` en `tenant.util.ts` no impide write hoy).

---

## Cadena OV (fuera de alcance)

Ventas > OV: confirmación sin cadena aprobación (`AGENTS.md` D4). Ningún CU-ORG reactiva `AprobacionOv`.

---

## Orden sugerido de integración (fases)

1. **CU-ORG-29** + **CU-ORG-13** (quién parametriza + estructura PDF).
2. **CU-ORG-02, 03, 12, 09** (ramas/cargos, UI cargos, módulos).
3. **CU-ORG-04, 05, 22** (topes eslabón×módulo; conservar sync).
4. **Hueco área-documento** (CU-ORG-20 a 28, 21, 24) antes de validar Comex en producción.
5. **CU-ORG-01, 07, 08, 26, 32, 33** (bandeja OR, proforma jefe, selector destinatario).
6. **CU-ORG-06, 27, 28** (montos Pendiente de dato con MJ).
7. Complementos **14-19** (ingreso, reapertura insumos, nota embarcador, líneas OC, subcuentas) en paralelo con paquete ajustes-sala.

---

## Módulos que toca el paquete CU-ORG

| Módulo / capa | Casos principales |
| :--- | :--- |
| **Admin** (organigrama, usuarios, roles, permisos) | CU-ORG-02 a 05, 09-13, 29; soporte 10, 11, 16 |
| **Aprobaciones** (motor, sync, bandeja runtime) | CU-ORG-01, 05-09, 20-28 |
| **Compras** (OC, bandeja, wizard, líneas) | CU-ORG-01, 07-08, 15, 18-21, 23-25, 27 |
| **Contratistas** (proforma, bandeja, ingreso) | CU-ORG-07-08, 14, 19, 22, 26 |
| **Insumos** (OC insumos, cierre/reapertura) | CU-ORG-09, 16, 19, 25 |
| **Contabilidad** (plan cuentas/subcuentas, reapertura) | CU-ORG-16, 19 (vía CU-24) |
| **Notas cobro / embarcador** | CU-ORG-17 |
| **Comercial / Ventas** | Solo referencia CU-ORG-23 vs OV COMEX; **sin** cadena OV |
| **Auth / RBAC** | CU-ORG-10, 29 (`RequireAprobacionesConfig`, `aprobaciones-access.util.ts`) |
| **Prisma / DB** | `schema.prisma` modelos organigrama y escalas; posibles extensiones topes y área documento |
| **Front sesión / periodo** | CU-ORG-15 (`periodoVista.ts`) |

---

## Entregable de esta tarea

- **Ruta:** `E:\source\repos\Almahue\docs\requerimientos\organigrama-escalas-2026-11-18\plan-integracion.md`
- **Módulos:** Admin, Aprobaciones, Compras, Contratistas, Insumos, Contabilidad, Notas cobro, Auth/RBAC, Prisma; referencia Comercial sin cadena OV.
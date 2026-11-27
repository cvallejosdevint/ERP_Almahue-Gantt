---

# Informe de Auditoría: Sistema de Aprobación Viejo vs Organigrama Jerárquico Nuevo

**Fecha:** 2026-11-09 · **Autor:** Lead Backend/Architecture · **Tipo:** Solo lectura (sin cambios de código)

---

## 1. Mapa As-Is: Modelo Viejo vs Modelo Nuevo

### 1.1 Modelo VIEJO (activo en runtime - **en producción**)

Vive en **Prisma + backend + DB**. Es el que la OC ejecuta.

| Concepto | Tabla Prisma | Endpoint API | UI Front |
|---|---|---|---|
| **WorkflowConfig** (regla por monto) | `erp.WorkflowConfig` | `GET/POST/PUT/DELETE workflows-admin` | Redirect `workflow/*` > `/` |
| **GrupoAprobacion** (quién solicita) | `erp.GrupoAprobacion` + `UsuarioGrupoAprobacion` | `GET/POST/PUT/DELETE grupos-aprobacion` | Dentro de EsquemaRamasAprobacion (nuevo) |
| **NodoEscalaAprobacion** (topes + escalamiento) | `erp.NodoEscalaAprobacion` + `NodoAprobador` | `GET/POST/PUT/DELETE escalas-aprobacion` | Dentro de EsquemaRamasAprobacion (nuevo) |
| **DelegacionAprobacion** (suplencia) | `erp.DelegacionAprobacion` | `GET/POST/PUT/DELETE delegaciones-aprobacion` | Dentro de EsquemaRamasAprobacion (nuevo) |
| **AdminConcepto** (admin delegado) | `erp.AdminConcepto` | `GET/POST/PUT/DELETE administradores-concepto` | `AdminConceptoPanel.tsx` |
| **AprobacionOc** (snapshot por OC) | `erp.AprobacionOc` | Internamente en `compras.service` | Bandeja `compras/aprobaciones` |
| **PasoAprobacionDetalle** (AND/OR por nodo) | `erp.PasoAprobacionDetalle` | Interno | Interno |
| **Usuario.jefeId + montoMaxAprobacion** | `erp.Usuario` campos directos | `PUT usuarios/:id` | `UsuariosPage.tsx` |
| Simulador legacy | N/A | `POST aprobaciones/simular` | Admin > Reglas de aprobación |
| Export/Import config | N/A | `GET/POST aprobaciones-config/export\|preview\|import` | `AprobacionesBackupPanel.tsx` |

**Motor en runtime:** `approval-engine.ts` carga `GrupoAprobacion` + `NodoEscalaAprobacion` + `WorkflowConfig` + `Usuario.jefeId/montoMaxAprobacion` + `DelegacionAprobacion`. Arma cadena con `resolveCadenaCompleta()` > `buildCadenaDesdeGrupo()`.

### 1.2 Modelo NUEVO (solo en front - **no persistido en BD**)

Vive en **localStorage del navegador** + fixtures TypeScript hardcodeadas. **No existe en Prisma ni en el backend.**

| Concepto | Ubicación | Persistencia | Endpoint API backend |
|---|---|---|---|
| **DefinicionRama** (5 ramas: Dirección, Agrícola, Packing, Admin, Contratistas) | `types/domain.ts` + `cargos-jerarquicos-real.ts` | `localStorage['erp.real.ramas-jerarquicas']` | **NO EXISTE** |
| **CargoJerarquico** (~20 cargos con rango 1-4, topes CLP/USD/CNY, AND/OR, usuarios) | `types/domain.ts` + `cargos-jerarquicos-real.ts` | `localStorage['erp.real.cargos-jerarquicos']` | **NO EXISTE** |
| CRUD ramas/cargos | `services/real/api.ts` lineas 5284-5346 | localStorage read/write | **NO EXISTE** (funciones locales, no HTTP) |
| Simulador jerárquico | `simularAprobacionJerarquica()` en `services/real/api.ts` | Cálculo local en el front | **NO EXISTE** |
| Página | `OrganigramaPage.tsx` (árbol jefeId) + `EsquemaRamasAprobacion.tsx` (ramas+cargos) | Mixto: árbol lee API real; ramas/cargos de localStorage | Parcial |
| WorkflowAprobacionesPage | `WorkflowAprobacionesPage.tsx` (wrapper de EsquemaRamas) | No enrutado en App.tsx | Huérfano |

---

## 2. Runtime de cadena OC: ¿consume modelo nuevo o viejo?

### Veredicto: **consume 100% el modelo VIEJO**

La cadena de OC (`previewCadenaOc` > `computeCadenaAprobacion` > `resolveCadenaCompleta`) en el backend:

1. **Carga** `WorkflowConfig` (pool legacy de aprobadores por monto)
2. **Carga** `GrupoAprobacion` + `NodoEscalaAprobacion` (fase 2 actual)
3. **Carga** `Usuario.jefeId` + `montoMaxAprobacion` (organigrama plano en BD)
4. **Aplica** `DelegacionAprobacion` (suplencias)
5. **Evalúa** `cadenaTresCargos()` (campo `cargo` del `NodoEscalaAprobacion`: JEFATURA/GERENCIA_AREA/GERENCIA_GENERAL)

**No carga** `CargoJerarquico`, `DefinicionRama`, ramas, ni subrangos 3.1/3.2/3.3. Esos tipos solo existen en el front.

El front tiene un mecanismo "puente" parcial: en `UsuariosPage.tsx`, al guardar un usuario con un `cargoJerarquicoId`, **deriva automáticamente** `jefeId` y `montoMaxAprobacion` del árbol de cargos jerárquicos y los envía al `PUT usuarios/:id` del backend:

```345:357:ERP/erp_front/src/features/admin/UsuariosPage.tsx
        const jefeDirectoAutomatico = padreCargo?.usuariosAsignados?.[0]?.id || null;
        const payload = {
          // ...
          jefeId: jefeDirectoAutomatico,
          montoMaxAprobacion: cargo?.topeClp ?? null,
```

Esto es un **shim unidireccional**: el front traduce el modelo nuevo a los campos planos del viejo. Pero los campos `cargoJerarquicoId` y `ramaCodigo` del DTO **no se persisten en la BD** (el backend los ignora - no hay columna `cargoJerarquicoId` en `erp.Usuario`).

---

## 3. Matriz de Conexiones Módulo ↔ API

| Módulo Front | API Backend | Estado | Detalle |
|---|---|---|---|
| `OrganigramaPage` (árbol jefeId) | `GET usuarios` | **OK** | Lee usuarios reales con `jefeId` y `montoMaxAprobacion`. Renderiza árbol visual. |
| `EsquemaRamasAprobacion` (ramas) | **NINGUNA** | **🔴 ROTO** | CRUD ramas opera sobre `localStorage`. Sin tabla Prisma, sin endpoint, sin tenant. |
| `EsquemaRamasAprobacion` (cargos jerárquicos) | **NINGUNA** | **🔴 ROTO** | CRUD cargos opera sobre `localStorage`. Idem. |
| `EsquemaRamasAprobacion` (simulador jerárquico) | **NINGUNA** | **🔴 ROTO** | `simularAprobacionJerarquica()` calcula localmente en JS; no consulta la cadena real del backend. |
| `UsuariosPage` (guardar usuario) | `PUT usuarios/:id` | **⚠️ GAP** | `cargoJerarquicoId` se envía en el DTO pero el backend lo ignora (no existe columna). `jefeId` y `montoMaxAprobacion` sí se persisten. |
| `WorkflowAprobacionesPage` | N/A | **⚠️ HUÉRFANO** | Componente existe pero no está enrutado en `App.tsx`. |
| `ComprasPages` > wizard OC | `POST ordenes-compra/preview-cadena` | **OK** | Backend arma cadena real con `resolveCadenaCompleta`. |
| `ComprasPages` > bandeja OC | `GET/POST ordenes-compra` (aprobar/rechazar) | **OK** | PIN + cadena del modelo viejo. |
| `AprobacionesBackupPanel` (export/import) | `GET/POST aprobaciones-config/*` | **OK** | Exporta/importa `GrupoAprobacion` + `NodoEscalaAprobacion`. |
| `AdminConceptoPanel` | `GET/POST administradores-concepto` | **OK** | CRUD funcional. |
| `admin/aprobaciones` (ruta) | N/A | **OK (redirect)** | Redirige a `/admin/organigrama`. |
| `workflow/*` (ruta legacy) | N/A | **OK (redirect)** | Redirige a `/`. |
| `WorkflowPage` (legacy) | N/A | **OK (redirect)** | Redirige a `/compras/aprobaciones`. |

---

## 4. Rastros Legacy a Eliminar o Adaptar

### 4.1 WorkflowConfig (tabla + API + seed)

| Item | Ubicación | Estado | Acción pendiente |
|---|---|---|---|
| Tabla `erp.WorkflowConfig` | `schema.prisma:2988-3007` | **En uso activo** | El runtime OC la consulta como pool de aprobadores (`computeCadenaAprobacion` L2311). Se usa como fallback cuando no hay grupos. **No se puede eliminar sin migrar los aprobadorIds a los nodos de escala.** |
| Endpoints `workflows-admin` CRUD | `admin.controller.ts:128-161` + `admin.service.ts:762-841` | **En uso** | Protegidos con `admin:write`. El simulador (`simularAprobacion`) también los lee (L2344). |
| Seed `WF-COMPRAS-1` | `seed.ts:1038+` | **En uso** | Tiene `aprobadorIds: ['U-1', 'U-6']`. |
| Ruta front `workflow/*` | `App.tsx:329` | **Redirige** | Ya redirige a `/`. Limpio. |
| `WorkflowPage.tsx` | `features/workflow/` | **Redirect** | Redirige a `/compras/aprobaciones`. Archivo muerto pero inofensivo. |

### 4.2 Modelo localStorage del front (nuevo sin backend)

| Item | Ubicación | Riesgo |
|---|---|---|
| `cargos-jerarquicos-real.ts` (~580 lineas de datos hardcode) | `services/real/` | **Alto**: datos no sincronizados con BD. Cada usuario ve sus propios cambios. Multi-tenant roto. |
| `fixtures-cargos-jerarquicos.ts` | `services/mock/` | Medio: fixtures demo, esperado que sea mock. |
| `fixtures-aprobaciones-demo.ts` | `services/mock/` | Bajo: solo modo demo. |
| CRUD local en `services/real/api.ts:5284-5346` | `services/real/` | **Alto**: parece API real pero opera sobre `localStorage`. |
| Versión key `CURRENT_CARGOS_VERSION = 'v8_cargos_subrangos_3_1_3_2_3_3_20261109'` | `services/real/api.ts:5238` | Medio: trigger de reset al cambiar version. Sin despliegue real. |

### 4.3 DTO huérfano

| Item | Ubicación | Estado |
|---|---|---|
| `cargoJerarquicoId` en `UpsertUsuarioDto` | `admin.dto.ts:329-332` | **Recibido pero ignorado** por el service. No hay columna en `erp.Usuario`. |

---

## 5. Riesgos de Inconsistencia: Front Nuevo vs API Vieja

### 🔴 CRITICAL-1: Simulador jerárquico desconectado del motor real

El front tiene `simularAprobacionJerarquica()` que calcula la cadena localmente desde `CargoJerarquico[]` de `localStorage`. El backend tiene `POST aprobaciones/simular` que calcula con `resolveCadenaCompleta()` desde Prisma. **Producen resultados distintos**. El usuario configura ramas/topes en el panel de EsquemaRamas y el simulador le muestra una cadena que **no es la que la OC realmente usará**.

### 🔴 CRITICAL-2: Toda la configuración de ramas/cargos es efímera

Los cambios de ramas, cargos, topes USD/CNY, AND/OR, subrangos 3.x que el admin hace en el panel de `EsquemaRamasAprobacion` se guardan en `localStorage` del navegador. Si cambia de browser, de computador, o limpia caché, **pierde toda la configuración**. Otros usuarios no ven los cambios. No hay tenant isolation.

### 🔴 CRITICAL-3: Derivación unidireccional sin ida y vuelta

Cuando en `UsuariosPage` se guarda un usuario con un cargo jerárquico, el front deriva `jefeId` tomando `padreCargo.usuariosAsignados[0].id`. Esto tiene dos problemas:
1. Toma siempre el **primer** usuario asignado del cargo padre. Si el cargo padre tiene múltiples aprobadores (AND/OR), solo uno queda como jefe.
2. Si los cargos del `localStorage` no reflejan la BD real, la derivación puede asignar un `jefeId` incorrecto o inexistente.

### ⚠️ WARN-1: Campo `cargo` de `NodoEscalaAprobacion` sin alimentación desde ramas

La migración `20261106180000_cargo_escala` añadió `cargo TEXT` al nodo (JEFATURA/GERENCIA_AREA/GERENCIA_GENERAL). La función `cadenaTresCargos()` valida que el primer nodo sea JEFATURA, pero el panel de EsquemaRamas no escribe estos valores a la BD via API. Depende de que alguien los seteara por seed o manualmente.

### ⚠️ WARN-2: WorkflowConfig sigue consultándose como fallback

En `computeCadenaAprobacion`, el `allowedIds` viene de `WorkflowConfig.aprobadorIds`. Si hay grupos + nodos activos, `effectivePoolIds()` intersecta ambos sets. Si el workflow legacy tiene datos inconsistentes con los nodos, la cadena puede quedar vacía por intersección fallida.

---

## 6. Migraciones Recientes Relacionadas con Aprobaciones

| Migración | Fecha | Cambio |
|---|---|---|
| `20261006180000_grupo_aprobacion_tipo` | Oct 6 | Enum `TipoGrupoAprobacion` (OC, PROFORMA). Columna `tipo` en `GrupoAprobacion`. |
| `20261006193000_delegacion_grupo_ids` | Oct 6 | `grupoIds TEXT[]` en `DelegacionAprobacion`. |
| `20261016150000_aprobacion_insumos_jefe` | Oct 16 | Valor `INSUMOS` al enum `TipoGrupoAprobacion`. Campo `esJefe` en `UsuarioGrupoAprobacion`. |
| `20261016170000_admin_concepto_jefe` | Oct 16 | Campo `esJefe` en `AdminConcepto`. |
| `20261106140000_acuerdos_sala_0511` | Nov 6 | `montoMaxUsd`/`montoMaxCny` en `NodoEscalaAprobacion`. Varios cambios multi-módulo. |
| `20261106180000_cargo_escala` | Nov 6 | Campo `cargo TEXT` en `NodoEscalaAprobacion` (JEFATURA/GERENCIA_AREA/GERENCIA_GENERAL). |

**No hay migraciones** para `CargoJerarquico`, `DefinicionRama`, `OrganigramaRama` ni ninguna tabla del modelo nuevo. El modelo nuevo **no existe en la BD**.

---

## 7. Lista Priorizada de Cambios Pendientes

| # | Prioridad | Cambio | Módulos afectados |
|---|---|---|---|
| 1 | **P0 - Blocker** | Crear tablas Prisma para `Rama` y `CargoJerarquico` (con tenant `empresaId`). Migrar los fixtures de `cargos-jerarquicos-real.ts` a seed. | `schema.prisma`, `seed.ts` |
| 2 | **P0 - Blocker** | Crear endpoints CRUD backend para ramas y cargos jerárquicos (con `@RequireAprobacionesConfig`). Reemplazar el `localStorage` CRUD del front. | `admin.controller.ts`, `admin.service.ts`, `admin.dto.ts` |
| 3 | **P0 - Blocker** | Conectar `simularAprobacionJerarquica` del front al `POST aprobaciones/simular` del backend (o crear uno nuevo que use ramas/cargos). Eliminar el cálculo local. | `services/real/api.ts`, `EsquemaRamasAprobacion.tsx` |
| 4 | **P1 - Critical** | Migrar la derivación `jefeId` + `montoMaxAprobacion` a una función backend que lea los cargos persistidos. No depender de que el front haga la traducción. | `admin.service.ts` (`updateUsuario`) |
| 5 | **P1 - Critical** | Añadir columna `cargoJerarquicoId` a `erp.Usuario` (FK a la tabla nueva de cargos) para persistir la asignación. El DTO ya lo envía pero el backend lo ignora. | `schema.prisma`, `admin.service.ts` |
| 6 | **P1 - Critical** | Decidir el destino de `WorkflowConfig`: eliminar + migrar `aprobadorIds` a nodos de escala, o mantener como pool complementario con advertencia. | `schema.prisma`, `admin.service.ts`, `compras.service.ts` |
| 7 | **P2 - Important** | Alimentar campo `cargo` de `NodoEscalaAprobacion` desde los cargos jerárquicos persistidos, o cambiar `cadenaTresCargos()` para no depender de él. | `approval-engine.ts`, `reglas-sala.ts` |
| 8 | **P2 - Important** | Limpiar `WorkflowAprobacionesPage.tsx` (huérfano, no enrutado). | Front |
| 9 | **P2 - Important** | Limpiar `cargos-jerarquicos-real.ts` y las funciones `localStorage` en `services/real/api.ts` una vez que el backend tenga endpoints reales. | Front |
| 10 | **P3 - Nice** | Limpiar `WorkflowPage.tsx` redirect legacy. | Front |

---

## 8. Resumen Ejecutivo

El ERP tiene **dos sistemas de aprobación en coexistencia parcial**:

- **El viejo** (`GrupoAprobacion` + `NodoEscalaAprobacion` + `WorkflowConfig` + `Usuario.jefeId`) está completo de punta a punta: schema Prisma > service > controller > motor `approval-engine.ts` > bandeja OC > PIN. Es el que la OC realmente ejecuta.

- **El nuevo** (`CargoJerarquico` + `DefinicionRama` con ramas, subrangos 3.x, AND/OR visual) existe solo como UI en el front, persistido en `localStorage` del navegador. No hay modelo Prisma, no hay endpoints API, no hay tenant isolation, no hay seed. El simulador jerárquico calcula localmente y produce resultados distintos a los de la cadena real.

El puente actual es un **shim unidireccional** en `UsuariosPage`: al asignar un cargo jerárquico a un usuario, el front traduce `padreCargoId` > `jefeId` y `topeClp` > `montoMaxAprobacion` y los envía al backend. Pero el `cargoJerarquicoId` mismo no se persiste.

**Riesgo principal:** el admin configura topes y escalones en el panel de ramas, el simulador le muestra una cadena, pero la OC real usa otra. Esto se agrava en multi-usuario (cada browser tiene su propia configuración).
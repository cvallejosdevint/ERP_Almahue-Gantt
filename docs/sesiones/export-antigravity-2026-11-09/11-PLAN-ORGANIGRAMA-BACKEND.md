# Plan: Organigrama Jerarquico Backend - Fase 1 y Fase 2

Fecha: 2026-11-09 | Autor: Backend/Architecture

---

## 1. Estrategia elegida: Organigrama como fuente unica + sync a grupos/escalas

### Decision

**El organigrama persistido (ramas + cargos) es la fuente de configuracion visual y de datos.**
Los `GrupoAprobacion` + `NodoEscalaAprobacion` existentes se mantienen como **tablas operativas** que el motor `resolveCadenaCompleta()` consume. Una funcion `syncOrganigramaToEscalas()` materializa el organigrama en esas tablas cuando el admin guarda cambios.

### Justificacion

| Opcion | Pros | Contras |
|---|---|---|
| A) Motor unico que lea cargos directamente | Elimina duplicacion de datos | Requiere reescribir `resolveCadenaCompleta`, `buildCadenaDesdeGrupo`, `computeCadenaAprobacion`, snapshot OC, bandeja, PIN. Es un big-bang. |
| **B) Organigrama > sync > grupos/escalas** (elegida) | Motor existente intacto. Cadena OC, bandeja, PIN, snapshot, suplencia - todo sigue igual. Solo se agrega la funcion de sync. | Hay dos representaciones (cargo vs nodo), pero la sync las alinea. |
| C) Dos motores en paralelo | Nada cambia | Inconsistencia eterna (el problema actual). Descartada. |

**Razon principal:** el motor de cadena tiene ~1200 lineas probadas (approval-engine.ts + bandeja + PIN + snapshot + suplencia). Reescribirlo introduce riesgo de regresion en aprobaciones que ya funcionan en produccion. Sync es incremental y testeable.

---

## 2. Fase 1 - Scaffold (esta tanda)

### 2.1 Modelos Prisma

Tres tablas nuevas en schema `erp`:

| Tabla | Columnas clave | FK |
|---|---|---|
| `RamaJerarquica` | id, empresaId, codigo (unique/empresa), nombre, subtitulo, nivel, modulos (JSON), colores, activo, orden | empresaId > Empresa |
| `CargoJerarquico` | id, empresaId, ramaId, codigo (unique/empresa), nombre, rango (Decimal 5,1), rangoEtiqueta, nivel, modalidadEscala, padreCargoId (self-ref), tieneAprobacion, tipoAprobacion, topeClp/Usd/Cny (Decimal 18,2), topesPorMoneda (JSON), modulos (JSON), descripcion, activo, requierePin | empresaId > Empresa, ramaId > RamaJerarquica, padreCargoId > CargoJerarquico |
| `CargoJerarquicoMiembro` | cargoId + usuarioId (PK compuesta), empresaId | cargoId > CargoJerarquico, usuarioId > Usuario, empresaId > Empresa |

Columna nueva en `Usuario`:
- `cargoJerarquicoId TEXT` FK > `CargoJerarquico` (ON DELETE SET NULL)

Migracion: `20261109220000_organigrama_ramas_cargos`

### 2.2 Endpoints CRUD

| Metodo | Ruta | Guard | Descripcion |
|---|---|---|---|
| GET | `ramas-jerarquicas` | `@RequireAprobacionesConfig('read')` | Listar ramas por empresa |
| POST | `ramas-jerarquicas` | `@RequireAprobacionesConfig('write')` | Crear rama |
| PUT | `ramas-jerarquicas/:id` | `@RequireAprobacionesConfig('write')` | Actualizar rama |
| DELETE | `ramas-jerarquicas/:id` | `@RequireAprobacionesConfig('write')` | Eliminar rama (cascade cargos) |
| GET | `cargos-jerarquicos` | `@RequireAprobacionesConfig('read')` | Listar cargos con miembros |
| POST | `cargos-jerarquicos` | `@RequireAprobacionesConfig('write')` | Crear cargo + miembros |
| PUT | `cargos-jerarquicos/:id` | `@RequireAprobacionesConfig('write')` | Actualizar cargo + miembros |
| DELETE | `cargos-jerarquicos/:id` | `@RequireAprobacionesConfig('write')` | Eliminar cargo |

Todos filtran por tenant (`empresaId`). DTOs con class-validator.

### 2.3 Adapter front

Flag `ORGANIGRAMA_API = true` en `services/real/api.ts`. Las funciones `getRamasJerarquicas`, `createRamaJerarquica`, etc., llaman a los endpoints HTTP. Fallback a localStorage si la API falla (transicion suave).

### 2.4 FK Usuario.cargoJerarquicoId

La columna ya se crea en la migracion de esta tanda. El DTO del front ya la envia. Fase 2: el service `updateUsuario` la persiste.

---

## 3. Fase 2 - Cableado operativo (siguiente tanda)

### 3.1 syncOrganigramaToEscalas()

Funcion en `admin.service.ts` que se ejecuta **al guardar** (POST/PUT/DELETE de cargos):

```
Para cada cargo con tieneAprobacion = true:
  1. Buscar o crear GrupoAprobacion del modulo (un grupo por rama+modulo)
  2. Crear NodoEscalaAprobacion alineado:
     - usuarioId = primer miembro del cargo
     - aprobadores = todos los miembros
     - logica = cargo.tipoAprobacion (OR > OR, AND > AND)
     - montoMax = cargo.topeClp
     - montoMaxUsd = cargo.topeUsd
     - montoMaxCny = cargo.topeCny
     - cargo = derivar de rango (1 > GERENCIA_GENERAL, 2 > GERENCIA_AREA, 3+ > JEFATURA)
     - escalaAId = nodo del cargo padre
  3. Sincronizar miembros del grupo (UsuarioGrupoAprobacion)
  4. Eliminar nodos huerfanos que ya no tienen cargo
```

### 3.2 Derivacion jefeId + montoMaxAprobacion

Al asignar `cargoJerarquicoId` a un usuario via `PUT usuarios/:id`:

```
1. Leer cargo asignado
2. Buscar padreCargoId > primer miembro del cargo padre > jefeId
3. montoMaxAprobacion = cargo.topeClp
4. Persistir jefeId + montoMaxAprobacion + cargoJerarquicoId
```

Ya no depende de que el front haga la traduccion.

### 3.3 Simulador unificado

El `POST aprobaciones/simular` del backend se extiende para aceptar `modo: 'jerarquico'`. En ese caso:

1. Carga `CargoJerarquico` con miembros desde Prisma
2. Busca el cargo del solicitante (via cargoJerarquicoId o miembros)
3. Recorre padreCargoId subiendo la jerarquia
4. Retorna la cadena con el mismo shape que el simulador actual

El front deja de calcular localmente y llama al endpoint backend.

### 3.4 Destino de WorkflowConfig

Fase 2b (tarea separada): eliminar fallback a `workflowConfig` en `simularAprobacion` y en `computeCadenaAprobacion`. Reemplazar por `resolveGrupoSolicitante()` + `BadRequestException` si no hay grupo. La tabla `WorkflowConfig` queda deprecada (no se borra inmediatamente para no romper datos historicos).

---

## 4. Que queda para fase 2 (no incluido en esta tanda)

| Item | Prioridad | Dependencia |
|---|---|---|
| `syncOrganigramaToEscalas()` | P0 | Tablas ya creadas |
| Persistir `cargoJerarquicoId` en `updateUsuario` | P1 | FK ya creada |
| Derivar jefeId/montoMax desde cargo en backend | P1 | Sync + FK |
| Simulador modo jerarquico backend | P1 | Cargos persistidos |
| Eliminar fallback WorkflowConfig | P1 | C2 (audit #13) |
| Seed de cargos desde fixtures | P2 | Tablas creadas |
| Eliminar localStorage + flag ORGANIGRAMA_API | P2 | Backend estable |
| Limpiar WorkflowAprobacionesPage huerfana | P3 | Sin dependencia |

---

## 5. Archivos creados/modificados en esta tanda

| Archivo | Cambio |
|---|---|
| `prisma/schema.prisma` | +3 modelos (RamaJerarquica, CargoJerarquico, CargoJerarquicoMiembro) + FK Usuario.cargoJerarquicoId |
| `prisma/migrations/20261109220000_organigrama_ramas_cargos/migration.sql` | DDL tablas + indices + FK |
| `src/modules/admin/dto/admin.dto.ts` | +UpsertRamaJerarquicaDto, +UpsertCargoJerarquicoDto |
| `src/modules/admin/admin.controller.ts` | +8 endpoints CRUD ramas/cargos |
| `src/modules/admin/admin.service.ts` | +7 metodos CRUD ramas/cargos |
| `ERP/erp_front/src/services/real/api.ts` | Adapter HTTP con flag ORGANIGRAMA_API |
| `docs/sesiones/.../11-PLAN-ORGANIGRAMA-BACKEND.md` | Este documento |

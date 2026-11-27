# Plan P-01 ampliado: traspaso de parametrizacion y aislamiento por empresa

Fecha: 2026-11-27. Reemplaza el alcance reducido de #1 (solo clientes, CC, articulos). Fuente sala: informe 23/11 item #1 + precision usuario (todo Parametrizacion traspasable, catalogos globales pasan a tenant, roles copiables, usuarios/empresas excluidos).

**Relacionados:** [`plan-integracion.md`](plan-integracion.md) item #1, [`plan-pruebas.md`](plan-pruebas.md) seccion P-01 v2 (abajo), transcripcion `[02:32]` - `[03:56]`.

---

## 1. Objetivo

1. Cada empresa opera con **maestros propios** (sin sync automatico entre tenants).
2. Cada pantalla copiable lleva su **propio boton Traspasar**, con modal que lista **solo** los bloques/tabs de **esa** pantalla y **conteos** por bloque (sin wizard global de todo el ERP).
3. **Monedas**, **unidades de medida** y **tipos de documento** dejan de ser globales: pasan a `empresaId` y entran en el traspaso.
4. **Roles** se pueden **clonar** (misma matriz de permisos, nuevo codigo); no son por empresa.
5. **Usuarios** y **Empresas** (Admin): **no** traspaso; acceso usuario-empresa sigue en Usuarios.
6. **Ventas > Clientes** y **Admin > Organigrama** (grupos/escalas/cargos) entran en traspaso con boton **solo admin** (`admin:write`). VºBº, plantillas, correos y demas Admin **por empresa**: boton en su pantalla cuando corresponda.

---

## 2. Principios de diseno

| Regla | Detalle |
|---|---|
| Sin sync vivo | Alta en origen no aparece en destino hasta POST traspasar (P-L01). |
| Sin overwrite silencioso | Clave natural duplicada (RUT, codigo, etc.) > omitir y reportar en `omitidos[]`. |
| IDs nuevos | Destino siempre genera ids; mapas internos (FK) se resuelven en orden de dependencia. |
| Permiso ejecutar | `admin:write` en API para todo traspaso (tenant + `assertTenantAccess`). |
| Permiso ver boton | **Parametrizacion** e Insumos maestros: `admin:write`. **Ventas > Clientes** y **Admin > Organigrama**: mismo gate estricto (`admin:write`); ocultar a usuarios solo `comercial:write` / AdminConcepto sin admin. |
| Origen | Empresa del header `X-Empresa-Id` (sesion operativa). |
| Usuarios / empresas | Fuera de alcance del traspaso de parametrizacion. |
| Roles | Accion aparte **Copiar rol** en Admin > Roles (global); boton solo en esa pantalla. |

---

## 3. Inventario de catalogos (estado hoy vs objetivo)

Leyenda: **OK** ya tiene `empresaId`; **GLOBAL** sin tenant hoy; **TAB** pantalla con pestanas.

### 3.1 Menu Parametrizacion (Sidebar)

| Pantalla | Tab(s) | Modelo / API | Tenant hoy | Tipo traspaso (id API) | Prioridad |
|---|---|---|---|---|---|
| Monedas | - | `Moneda` | GLOBAL | `monedas` | P0 (schema) |
| Unidades de medida | - | `UnidadMedida` | GLOBAL | `unidadesMedida` | P0 |
| Familias y subfamilias | familias / subfamilias (insumos) | `CatalogoFamilia`, `CatalogoSubfamilia` | OK | `familiasInsumo`, `subfamiliasInsumo` | P1 |
| Temporadas | - | `Temporada` | OK | `temporadas` | P1 |
| Bancos | - | `Banco`, `BancoCuenta` | OK | `bancos` | P1 |
| Centros de costo | - | `CentroCosto` | OK | `centrosCosto` | hecho |
| Elementos de costo | - | `ElementoCosto` | OK | `elementosCosto` | P1 |
| Areas de negocio | - | `AreaNegocio` | OK | `areasNegocio` | P1 |
| Conceptos | - | `ConceptoFlujo` | OK | `conceptosFlujo` | P1 |
| Codigos financieros | - | `CodigoFinanciero` | OK | `codigosFinancieros` | P1 |
| Tipos de documento | - | `TipoDocumento` | GLOBAL | `tiposDocumento` | P0 |
| Plan de cuentas | - | `CuentaContable`, subcuentas | OK | `planCuentas` | P2 (arbol + map FK) |
| Factor de honorarios | - | ver API catalogos | OK | `factorHonorarios` | P2 |
| Indicadores BC | - | `IndicadorBc`, `SyncBcMeta` | mixto | `indicadoresBc` (solo filas con `empresaId` origen) | P3 |
| Proveedores | ficha (varios tabs contacto) | `Proveedor` + hijos | OK | `proveedores` | P1 |
| Productores | - | flag en `Cliente` / maestro futuro | parcial | `productores` o subset clientes | P3 |
| Contratista | labores, actividades, sectores, faenas, asociaciones, unidades | varios modelos | OK (unidades API global hoy) | ver 3.2 | P1 |
| Activo fijo | familias, subfamilias, ubicaciones, ipc | AF familias/sub/ubic/ipc | OK | ver 3.3 | P2 |

### 3.2 Contratista (tabs)

| Tab | Tipo traspaso | Notas |
|---|---|---|
| Labores | `labores` | Mapear `LaborActividad` despues de actividades |
| Actividades | `actividades` | |
| Sectores | `sectoresContratista` | |
| Faenas | `faenasContratista` | |
| Asociaciones | `laborActividad` | Depende labores+actividades en destino |
| Unidades | `unidadesMedida` | Tras P0 tenant |

### 3.3 Activo fijo (tabs)

| Tab | Tipo traspaso | Notas |
|---|---|---|
| Familias | `afFamilias` | Remapear ids cuentas contables si plan copiado antes |
| Subfamilias | `afSubfamilias` | FK familia por codigo |
| Ubicaciones | `afUbicaciones` | |
| IPC | `afIpc` | Serie mensual por empresa |

### 3.4 Fuera de menu Parametrizacion (boton propio en cada pantalla)

| Pantalla | Tipos traspaso (modal local) | Boton visible |
|---|---|---|
| **Ventas > Clientes** | `clientes` (+ contactos/bancos/direcciones si aplica) | Solo **admin** (`admin:write`) |
| **Admin > Organigrama y aprobaciones** | `cargosJerarquicos`, `gruposAprobacion`, `escalasAprobacion` (tabs o checkboxes locales) | Solo **admin** (`admin:write`) |
| Insumos > Maestro articulos | `articulos` | `admin:write` |
| Insumos > Bodegas | `bodegas` | `admin:write` |
| Insumos > Packings / recetas | `packings`, `recetasPacking` | P2, `admin:write` |
| Admin > Plantilla documentos | `plantillasDocumento` | P2, `admin:write` |
| Admin > Config correos | `configCorreo` | P2 si por empresa |

### 3.5 Excluidos (vista unica)

| Modulo | Motivo |
|---|---|
| Admin > Empresas | Administra el par de sociedades |
| Admin > Usuarios | `UsuarioEmpresa` ya parametriza acceso |
| Admin > Roles | Catalogo global; **copiar rol** no es traspaso tenant |

---

## 4. UX objetivo del traspaso (por pantalla, sin hub global)

### 4.1 Regla general

- **No** hay menu unico que liste todas las paginas del ERP.
- Cada pantalla (o modulo con tabs) declara su **manifest local**: que `tipos[]` puede copiar y labels.
- Mismo componente `TraspasarOtraEmpresaButton` + `TraspasarOtraEmpresaModal`, parametrizado por pantalla.

### 4.2 Columna Multiempresa (listados)

- Columna **Multiempresa** en tablas con manifest de un solo tipo (`MockListPage` lo agrega automaticamente).
- **Cadena** (`Link2`) si existe vinculo de traspaso registrado para esa clave natural en la empresa de sesion; **-** si no.
- Click abre modal con empresas en comun y eventos Enviado / Recibido (`MaestroMultiempresaVinculo` + `POST admin/maestros/multiempresa/batch` + `GET .../detalle`).

### 4.3 Patron del modal en una pantalla

**Paso 1 (misma pantalla):** checkboxes solo de **esta** pantalla:

| Ejemplo pantalla | Bloques en el modal (con total) |
|---|---|
| Monedas | `[ ] Monedas (12)` |
| Centros de costo | `[ ] Centros de costo (45)` |
| Familias y subfamilias | `[ ] Familias (24)` `[ ] Subfamilias (41)` |
| Contratista (tab activa Faenas) | Por defecto marcado tab actual; modal puede listar las 6 tabs con conteos |
| Ventas > Clientes | `[ ] Clientes (N)` |
| Admin > Organigrama | `[ ] Cargos` `[ ] Grupos` `[ ] Escalas` (o tabs del organigrama) |

- Conteos: `GET /admin/maestros/traspasar/preview?empresaOrigenId=&tipos=clientes` (solo tipos del manifest de la pantalla).
- Texto fijo: *Copia explicita a otra empresa. Sin sync. Omite codigos/RUT ya existentes.*

**Paso 2:** empresa destino + resumen de bloques marcados > POST traspasar.

### 4.4 Tabs

- En **Contratista** / **Activo fijo** / **Organigrama**: el boton vive en el **header de la pagina** (como hoy).
- Al abrir desde un tab, **pre-marcar** el bloque del tab activo (`tiposIniciales`); el usuario puede marcar otros bloques **de la misma pantalla**.
- Cambiar de tab **no** abre otro modal; el mismo boton, manifest ampliado a todos los tabs del modulo.

### 4.5 Visibilidad del boton

| Ubicacion | `canShowTraspasar(user)` |
|---|---|
| Parametrizacion (sidebar) | `hasPermission(user, 'admin:write')` |
| Insumos maestro / bodegas | `admin:write` |
| **Ventas > Clientes** | `admin:write` (oculto a vendedor con solo `comercial:write`) |
| **Admin > Organigrama** | `admin:write` |

Implementacion front: helper `puedeTraspasarMaestros(user, { strictAdmin?: boolean })` con `strictAdmin` true en Clientes y Organigrama (misma condicion `admin:write`; documentar que AdminConcepto sin `admin:write` no ve el boton).

### 4.6 Registro por pantalla (front)

Archivo `traspaso-pantallas.manifest.ts`: mapa `pantallaId -> { label, tipos[], defaultTipos? }`. Cada page importa su entrada o pasa props al boton. Evita acoplar MockListPage a los 3 tipos viejos.

---

## 5. Backend

### 5.1 API

| Metodo | Ruta | Descripcion |
|---|---|---|
| GET | `admin/maestros/traspasar/preview` | Conteos por `tipos[]` (query); solo tipos pedidos por la pantalla |
| POST | `admin/maestros/traspasar` | Ejecutar (body: origen, destino, `tipos[]`, opcional `dryRun`) |
| POST | `admin/roles/:id/copiar` | Clonar rol (nuevo codigo, mismos permisos) |

Extender `admin-maestros-io.ts` a modulos por archivo o registry pattern (`traspaso-handlers/*.ts`) para no inflar un solo archivo.

### 5.2 Orden de ejecucion (dependencias)

1. Monedas, unidades, tipos documento
2. Plan de cuentas (mapa `codigo -> nuevo id`)
3. Centros, areas, elementos, conceptos, codigos financieros
4. Familias/subfamilias insumos, temporadas
5. Articulos (cuentas por codigo si plan copiado)
6. Clientes, proveedores (+ contactos/bancos hijos)
7. Bancos operativos
8. Contratista (labores > actividades > asociaciones > sectores > faenas)
9. Activo fijo (familias > subfamilias > ubicaciones > ipc)
10. Bodegas, packings
11. Grupos / escalas / organigrama

### 5.3 Politica FK

- Referencias a cuentas contables: resolver por **codigo** en destino si `planCuentas` fue seleccionado; si no, dejar null y warning en resultado.
- Referencias a moneda: por **codigo** tras P0.
- Hijos (contactos proveedor): solo si padre creado o ya existia en destino.

---

## 6. Fase 0 - Corregir globales (bloqueante)

### 6.1 Schema Prisma

**Moneda**

- Agregar `empresaId` (required).
- `@@unique([empresaId, codigo])`.
- Migracion: para cada `Empresa`, clonar filas actuales de `Moneda` (mismos codigos).

**UnidadMedida**

- Igual que moneda.

**TipoDocumento**

- Agregar `empresaId`.
- `@@unique([empresaId, codigo, modulo])` (reemplaza unique solo codigo+modulo).

### 6.2 Backend catalogos

- `getMonedas`, `getUnidades`, tipos documento: filtrar `where: { empresaId }` con `resolveOperationalEmpresa`.
- Crear/actualizar: asignar `empresaId`.
- Seed / bootstrap: crear set base **por empresa** al alta de sociedad (hook en create empresa o migracion).

### 6.3 Frontend

- `MockListPage` / queries: usar scope empresa en monedas, unidades, tipos.
- Selectores transversales (OV, compras): sin cambio de contrato si API ya filtra.

### 6.4 Tests regresion

- Jest: catalogos CRUD por tenant.
- Dos empresas: CLP en A no implica fila en B hasta traspaso.

---

## 7. Fases de implementacion

| Fase | Entrega | Esfuerzo ref. |
|---|---|---|
| **F0** | Tenant monedas / unidades / tipos doc + migracion datos | 3-5 d |
| **F1** | Registry traspaso + preview conteos + P1 catalogos (proveedores, bancos, familias, dimensiones CC/area/elemento/concepto/financiero, temporadas) | 5-8 d |
| **F2** | Modal por pantalla + manifest + preview conteos; wire en todas las entradas Parametrizacion | 3-4 d |
| **F3** | Contratista + AF + bodegas + **Ventas Clientes** + **Organigrama** (gates admin) | 4-6 d |
| **F4** | Plan de cuentas (arbol) + packings + plantillas/correos | 5-8 d |
| **F5** | Copiar rol + auditoria fuga tenant (grep + tests) | 2-3 d |

**Total estimado:** 22-34 d persona (paralelizable back/front).

---

## 8. Plan de pruebas (P-01 v2)

### 8.1 Unit / node (CI)

| Suite | Caso |
|---|---|
| `admin-maestros-io` | Por handler: export/import omite duplicados, respeta orden deps |
| `traspasar-pantallas.manifest` | Manifest por pantalla, tipos validos |
| Migracion F0 | Unique por empresa, sin filas huerfanas |
| `admin roles copiar` | Nuevo codigo, permisos iguales |

### 8.2 API (Postman / integration)

1. Preview con origen EXPORT: conteos > 0 coherentes con BD.
2. Traspaso parcial (solo `monedas`) a ALM vacio: todas las monedas origen en destino.
3. Re-traspaso: `omitidos` = 100% monedas, creados = 0.
4. Cliente `QA-ISO-01` solo en ALM: no aparece en EXPORT `GET` clientes.
5. Articulo creado EXPORT tras traspaso: visible ALM con **otro id**, mismo codigo.
6. Contratista: traspaso labores+actividades+asociaciones; asociacion valida en destino.
7. Plan cuentas: traspaso antes que articulos; articulo destino tiene `cuentaContableId` resuelto.
8. Rol copiar: `POST copiar` no altera rol origen.

### 8.3 E2E Playwright (`plan-p01-e2e.mjs`)

| ID | Escenario |
|---|---|
| P01-E01 | Aislamiento: alta `QA-ISO-01` ALM, cambio EXPORT, busqueda vacia |
| P01-E02 | Contratista: boton en pagina, modal solo tabs locales, conteo en Faenas |
| P01-E02b | Ventas Clientes: usuario `comercial:write` sin admin **no** ve boton |
| P01-E02c | Organigrama: admin ve boton; traspaso grupos/escalas seleccionados |
| P01-E03 | Centros de costo: traspaso desde esa pantalla sola EXPORT>ALM |
| P01-E04 | Monedas: EXPORT tiene moneda custom; ALM no; traspaso; ALM la ve |
| P01-E05 | Omitidos: traspasar dos veces, toast con omitidos > 0 |
| P01-E06 | Sin `admin:write`: API 403 y sin boton en Parametrizacion y Clientes |
| P01-E07 | Rol: copiar rol, asignar a usuario prueba, login OK |
| P01-E08 | Regresion: operador crea OV solo ve clientes de su empresa |

**Datos:** `QA-DUP-01`, `QA-ISO-01`, empresas `EMP-EXPORT` / `EMP-SERVICES` (o las del seed local).

### 8.4 Criterio de cierre P-01

- [ ] F0 en prod/local sin catalogos globales compartidos.
- [ ] Boton + modal local en cada pantalla copiable (incl. Clientes y Organigrama, gate admin).
- [ ] Inventario seccion 3.1 prioridad P0-P1 traspasable.
- [ ] E2E P01-E01 a E06 verde.
- [ ] Documentado en `resultados-pruebas.md` como **PASA** (no parcial).

---

## 9. Correcciones de aislamiento (auditoria transversal)

Checklist desarrollo (subagentes `almahue-security` + `almahue-db` al cerrar F1):

1. Todo `findMany` de maestros en catalogos/comercial/compras/insumos: `where.empresaId`.
2. Mock/demo: fixtures no mezclar tenants en modo real.
3. Header empresa: front siempre `X-Empresa-Id` en mutaciones.
4. Reportes y export Excel: filtrar tenant.
5. Busquedas por codigo global (riesgo P2002 cross-tenant): unique compuesto con `empresaId`.
6. Indicadores BC: politica clara (solo empresa activa o copiar sync meta por traspaso opcional).

---

## 10. Riesgos

| Riesgo | Mitigacion |
|---|---|
| Migracion monedas rompe referencias historicas | Codigo moneda estable; migracion clona por empresa |
| Plan cuentas profundo | Fase separada; mapa codigo; warnings en UI |
| Traspaso parcial deja FK rotas | Orden deps + resultado `advertencias[]` |
| Performance traspaso grande | Transaccion por tipo; tope configurable |
| Confusion con sync | Copy en UI y docs; P-L01 en cada release |

---

## 11. Siguiente paso inmediato

1. Aprobar inventario seccion 3 (marcar P2/P3 diferidos si hace falta).
2. Abrir ticket **F0** (migracion Prisma monedas/unidades/tipos).
3. Paralelo: `traspaso-pantallas.manifest.ts` + extender modal con preview por tipos de la pantalla.
4. Organigrama: ubicar boton en header; tipos `organigrama` en back (F3/F4).
4. Actualizar [`matriz-cumplimiento-local.md`](matriz-cumplimiento-local.md) item #1: *En progreso - alcance ampliado*.

Cuando F0 este en rama, ejecutar P01-E01 y P01-E04 como humo antes del resto del informe.
# PM · Revalidación parcial (oleada 1)

Fecha: 2026-11-09 (chat Cursor como PM central)
Doc Drive: https://docs.google.com/document/d/14guwdS-lEtpr9ttd4Mmyh4wVF-AaNklY/edit

## Equipo desplegado

| Rol | Agente | Foco |
|---|---|---|
| Auditor documental | [Drive/acuerdos](097cdc37-bf9b-4b1d-bb26-86903ae70125) | Doc Drive vs U56 |
| Lead frontend | [Organigrama UX](f1e17def-8c7f-46e4-b60b-ec9e51a05728) | Checklist U42–U55 |
| Lead backend | [Aprobaciones legacy](4638e5f6-ef67-4aed-92c1-6fb965930286) | Runtime cadena + deps |
| Architecture | [Módulos](4c6e7a36-0dad-45dd-9609-efca08cc23bb) | Mezcla legacy/nuevo |
| UI design | [almahue-diseno](c79842a3-bb19-40e7-95c9-8a2edbc84808) | Normalización visual |

## Informe Drive cerrado · [Drive/acuerdos](097cdc37-bf9b-4b1d-bb26-86903ae70125)

**Veredicto: FAIL.** Detalle: `08-AUDIT-DRIVE-ACUERDOS.md`

| ID | Hallazgo |
|---|---|
| C1 | Fechas fabricadas: 19/10, 20/10, 23/10, 29/10, 30/10, 04/11 sin reunión cliente |
| C2 | Procedencia sanitizada: ítems 19/10 de sesión interna Carlos vs José reescritos como cliente |
| C3 | Solicitantes incorrectos vs minuta (ej. Agustín en 21/10 sin estar) |
| H1-H3 | Estilo (disputa), capturas no revalidadas, duplicados que inflan el conteo |

Sólidos: 05/11 Fran/MJ; verificables 26-28/10. Muestra 8 ítems: 3 OK / 2 parcial / 3 inventados.

**Decisión PM:** despachar corrección docx Critical 1-3 + dedupe + quitar links internos; luego re-subir Drive nativo.

### Doc corrección CERRADA · [Corregir Doc acuerdos](919f6152-f36f-4b44-980f-34c96936c3f1)

Detalle: `09-DOC-CORRECCION.md`. Drive sync verificado: size **47895**, `modifiedTime` 2026-11-10T01:46:38Z, mime docx nativo, `#15803D` presente.

| Métrica | Antes | Después |
|---|---|---|
| Items | 63 | 58 (39 cliente + 19 sin reunión) |
| Fechas reunión | 13 (6 ficticias) | 7 reales |
| Duplicados | 5 | 0 |

QA PM: matriz cliente sin fingir 19/10 como reunión; origen `carlos-vs-jose` solo en seccion 3 transparente; 0 hyperlinks HTTP (incl. GitHub Pages - reponer enlaces de recorridos cliente en oleada H2 si se pide).

## Hallazgos PM ya confirmados (Drive) - oleada previa, supersedida por FAIL

### Veredicto documental previo: PARCIAL → ahora FAIL

| Check U56 / estados | Resultado | Evidencia |
|---|---|---|
| Sin Sergio/José/Diego/Carlos como solicitantes | PASS | 0 menciones en docx local = Drive (52 163 bytes, mtime ~00:48Z) |
| Estados `En QA` / `Codeado sin revisión` | PASS | Portada: 8 En QA · 55 Codeados sin revisión |
| Orden antiguo → nuevo | PASS | Nota explícita 19/10 → 05/11 |
| Filtro cliente declarado | PASS | Disclaimer en matriz; solicitantes Agustín/Mario/Lupe/MJ/Fran |
| Estilo Word (#15803D, zebra, badges) | PASS en binario | 39× `#15803D`, 8× `#FEF3C7`, 55× `#EFF6FF`, 186× `#F9FAFB`; mime Drive sigue siendo `.docx` nativo |
| Links GitHub Pages vivos | PASS HTTP | recorrido/comparacion revision-semana → 200 |
| Paths de código citados | FAIL parcial | Cita `pages/parametrizacion/UsuariosPage.tsx` (no existe). Real: `features/admin/UsuariosPage.tsx`. `OrganigramaPage.tsx` y `EsquemaRamasAprobacion.tsx` sí existen |
| Link a sesión `carlos-vs-jose-2026-10-19` | HIGH | Hyperlink en doc viola espíritu U56 (nombre/sesión de propuestas internas) aunque el texto no cite a Carlos/José como solicitantes |
| ¿Se entendió el contexto del organigrama? | PARCIAL | Ítems #49–#56 alinean con reunión 05/11 (Fran/MJ). Falta contrastar 1:1 con transcripción si el usuario lo exige; Antigravity mezcló antes propuestas y luego depuró |

### Contexto vs último mensaje Antigravity

El cierre U57 (estilo Doc + capturas) **sí se ejecutó** sobre el estilo (colores presentes; archivo nativo docx). Pero **no** cierra el hilo real: organigrama/UX/legacy. Capturas: Antigravity admitió revalidar solo Organigrama; los otros 8 pasos del recorrido semanal quedaron del 05/11.

## Hallazgos código (oleada PM, pre-informe de agentes)

1. **Runtime dual**: `approval-engine.ts` orquesta fase 2 grupos+escalas con **fallback organigrama fase 1** → riesgo de dos verdades.
2. **Legacy vivo**: endpoints `workflows-admin` y pantalla `AdministradoresModuloPage` siguen en árbol; doc #50 dice retiro definitivo.
3. **UX organigrama**: `EsquemaRamasAprobacion.tsx` ya tiene monedas activas, buscador, AND/OR obligatorio si ≥2, subrangos 3.1/3.2 - pendiente auditoría fina (confirm dialogs, PIN, delete rama vacía, diseño).
4. **previewCadena** sigue en Compras y también en Contratistas (proformas) → revisar si contradice corte “solo Compras”.

## Informe UX checklist cerrado · [Organigrama UX](f1e17def-8c7f-46e4-b60b-ec9e51a05728)

Detalle: `12-AUDIT-UX-ORGANIGRAMA.md` · **8 PASS / 2 FAIL / 2 parcial**

| Check | Resultado |
|---|---|
| Ramas creables/eliminables, `+` intermedios, AND/OR, subrangos 3.x, sin PIN, buscador, avisos in-page, reubicar persona | PASS (funcional) |
| #7 Monedas solo parametrización | FAIL - fallback hardcoded CLP+USD |
| #11 almahue-diseno | FAIL - `bg-emerald-600`, selects nativos, colores inline |
| Modales | Critical: **5 bloques duplicados** L1356-1637 y L2187-2470 |

Alineado con P0 de [almahue-diseno](c79842a3-bb19-40e7-95c9-8a2edbc84808). Refinar P0: dedupe ×5 + monedas sin fallback silencioso.

## Informe UI cerrado · [almahue-diseno](c79842a3-bb19-40e7-95c9-8a2edbc84808)

Ruta viva: `/admin/organigrama` (`OrganigramaPage.tsx` + `EsquemaRamasAprobacion.tsx`). `/admin/aprobaciones` solo redirige.

### Critical (P0)

1. Banners `bg-amber-*` / `bg-emerald-*` como ayuda (violan C9)
2. `Button` con `className` `bg-emerald-*` (no variante DS)
3. Modales duplicados en el mismo render (`ramaParaEliminar`, `cargoAsignacionRapida`)
4. Estados de eslabón sin `Badge` (spans `text-[9px]` custom)

### High (P1)

Export ausente en header; modal eslabón sin `Field`/`FormGrid`; KPI en 2 filas; vista Jefaturas con misma paleta; wrappers huérfanos (`WorkflowAprobacionesPage`, `AprobacionesBackupPanel`).

### U53 funcional (OK parcial)

Eliminar rama vacía, reubicar usuario, monedas, buscador, avisos in-page (sin `window.confirm`) - implementados; fallan en patrón visual.

**Decisión PM:** arrancar normalización P0 en `EsquemaRamasAprobacion.tsx` / `OrganigramaPage.tsx` en paralelo a cierre de auditorías backend/UX/Drive.

### P0 diseño CERRADO · [P0 normalizar diseño](b0f1f67f-09c3-4e68-aeac-5f2c129eb5d9)

`EsquemaRamasAprobacion.tsx` ~3340 → 3019 líneas. Checklist 1-5 PASS (dedupe modales ×5, monedas sin CLP+USD, C9 muted, Button primary/outline, Badge DS). `tsc` OK. Pendiente P1: export header, FormGrid/Field, split monolito, OrganigramaPage jefaturas.

## Informe backend cerrado · [Aprobaciones legacy](4638e5f6-ef67-4aed-92c1-6fb965930286)

Detalle: `13-AUDIT-BACKEND-APROBACIONES.md` · **corrobora** arquitectura.

As-is: motor real = `GrupoAprobacion` + `NodoEscala` (+ `WorkflowConfig` / `Usuario.jefeId`). Organigrama nuevo = solo front/`localStorage`. Shim UsuariosPage cargo > `jefeId`/`montoMaxAprobacion` unidireccional; simulador jerárquico ≠ cadena OC.

P0-blocker (decisión ya tomada por PM - en curso):
1. Persistencia Prisma ramas/cargos
2. API real con tenant
3. Simulador cableado al motor real

Trabajo ya despachado: C2 workflowConfig + scaffold C1 Prisma/API.

## Informe arquitectura cerrado · [Módulos](4c6e7a36-0dad-45dd-9609-efca08cc23bb)

Detalle: `10-AUDIT-ARQUITECTURA-APROBACIONES.md`

| ID | Hallazgo | Acción PM |
|---|---|---|
| **C1** | Organigrama solo `localStorage`; no mueve cadena OC real (grupos/escalas) | Scaffold Prisma+API + plan unificación (`11-PLAN-...`) |
| **C2** | `simularAprobacion` cae a `workflowConfig` legacy | **CERRADO** por [Quitar fallback workflowConfig](61aab277-cf74-4ff0-aabf-fb0b85065262) |
| W1 | `WorkflowAprobacionesPage` huérfana | Borrar o alias en oleada higiene |

**Implicancia:** la normalización visual P0 mejora demo, pero **sin C1 el organigrama es fachada**. Prioridad de negocio: C2 ya; C1 en curso; no declarar “aprobaciones jerárquicas listas” hasta cablear runtime.

### Scaffold C1 CERRADO (fase 1) · [Plan+scaffold Prisma](61226dfb-388d-4806-b869-31cd8f23cbf8)

Plan: `11-PLAN-ORGANIGRAMA-BACKEND.md`

- Modelos `RamaJerarquica` / `CargoJerarquico` / `CargoJerarquicoMiembro` + `Usuario.cargoJerarquicoId`
- Migración `20261109220000_organigrama_ramas_cargos`
- 8 endpoints CRUD `@RequireAprobacionesConfig`
- Front `ORGANIGRAMA_API=true` con fallback localStorage
- Estrategia: organigrama > `syncOrganigramaToEscalas()` > motor grupos/escalas (sin reescribir `resolveCadenaCompleta`)

Fase 2 despachada: sync + persistir FK usuario + derivar jefeId/montoMax. Review DB en paralelo.

### Fase 2 CERRADA · [Fase2 sync](c4736c7a-dac2-4b63-a94a-159968ef918a)

Detalle: `14-FASE2-SYNC.md`. `syncOrganigramaToEscalas` + H2/H3 + `updateUsuario` cargo/jefeId/montoMax. Migración tracking `20261110000000`. **52/52 tests PASS**. Consolidado: `17-PM-CONSOLIDADO.md`.

### C2 cerrado · [Quitar fallback workflowConfig](61aab277-cf74-4ff0-aabf-fb0b85065262)

Detalle: `16-C2-WORKFLOWCONFIG-FIX.md`. `simularAprobacion` / `computeCadenaAprobacion` sin `workflowConfig`. Jest `previewCadena`: **7 passed**. CRUD workflows-admin y pin-pool legacy quedan fuera de cadena (higiene posterior).

### DB review · [Revisar migración](25134d6f-7359-47a8-87a3-d08f46781abb)

`15-DB-REVIEW-ORGANIGRAMA.md` · 0 Critical / 3 High.

- **H1 parcheado** por PM: `@@index([usuarioId])` en `CargoJerarquicoMiembro` + SQL + índice `Usuario.cargoJerarquicoId`.
- H2/H3: reglas de escritura en fase 2 (empresaId desde cargo; M:N + FK en misma TX).

## Próximo paso PM

1. P0 diseño (modales dup, banners→PageAviso/muted, Badge, emerald→primary).
2. Consolidar Critical/High restantes (Drive/UX/backend/arch).
3. Doc hyperlinks/paths + legacy runtime.
4. Smoke organigrama.

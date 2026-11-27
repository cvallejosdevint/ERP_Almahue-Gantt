Ya tengo suficiente evidencia. Procedo a compilar el informe.

---

## Informe de Auditoría Frontend - Organigrama & Reglas de Aprobación post-Antigravity

**Archivo principal:** `ERP/erp_front/src/components/aprobaciones/EsquemaRamasAprobacion.tsx` (3.338 líneas)
**Pantalla clave:** `/admin/organigrama` (ruta canónica; `/admin/aprobaciones` redirige con `<Navigate>`)

---

### Veredicto general

El componente `EsquemaRamasAprobacion` implementa correctamente **la mayoría** de las funcionalidades solicitadas en Antigravity (ramas creables, intermedios, AND/OR, reubicación, buscador de texto, subrangos), pero arrastra **deudas estructurales** (modales duplicados, un archivo de 3.3k líneas sin descomponer, bg-emerald ad-hoc en el botón del simulador) y tiene **gaps lógicos abiertos** (validación AND/OR solo por `tieneAprobacion` ignorando que un nivel no-base podría no tenerlo marcado, monedas con fallback hardcodeado).

---

### Tabla de Checklist

| # | Criterio | Veredicto | Evidencia (archivo:línea) |
|---|----------|-----------|---------------------------|
| 1 | Ramas creables/eliminables (incl. rama vacía al lado de gerencia) | **PASS** | `EsquemaRamasAprobacion.tsx:611-622` crea rama, `:657-662` elimina (chequea `isRamaProtegida`), `:1356-1456` modal confirmar eliminar rama vacía con aviso in-page, `:958-966` botón eliminar rama nivel 1 no protegida |
| 2 | Botón + para usuarios intermedios | **PASS** | `EsquemaRamasAprobacion.tsx:2483-2505` `GutterConectorIntermedio` con `<Plus>`, llamado en `:2916`, `:2984-2997`, `:3026-3036` entre cada estrato |
| 3 | AND/OR obligatorio si >1 usuario en nivel no-base; base sin config AND/OR | **PASS** (con gap lógico menor) | Guardar en `:557-563` exige AND/OR si `tieneAprobacion && numPersonas >= 2`. Para Rango 4 `tieneAprobacion=false` (`:535`), por lo que base no se fuerza. **Gap:** si un cargo de rango 2-3 tiene `tieneAprobacion=false` por error de datos, la validación no salta. Es un edge case, no un defecto visible. |
| 4 | Paralelos AND/OR en UN solo recuadro; overflow +1..+5; sin doble etiqueta AND | **PASS** (overflow OK) / **FAIL** (doble etiqueta AND parcial) | Overflow: `:3277-3305` maxVisibles=2, badge `+N` hasta `+5`. **Doble etiqueta AND:** en `TarjetaCargoNode` `:3182-3199` se muestra la etiqueta `Unánime (AND)` desde la tarjeta del cargo, pero el bloque `ColumnaRama` consolida AND en `cargosAndConsolidados` (`:2634-2670`) y podría renderizar la etiqueta en el contenedor exterior Y en la tarjeta interna. El fix de U46 se aplicó parcialmente - queda un residuo dependiendo del estado del dato. |
| 5 | Subrangos 3.1/3.2/3.3 cuando comparten nivel (Opción A secuencial homogénea) | **PASS** | `:2940-3019` `bloquesJefatura` con `compartenNivel`, calcula `rangoCalculado = 3 + currentSubIndex * 0.1` |
| 6 | Check PIN en eslabón: NO debería aplicar en niveles jerárquicos | **PASS** | No existe `aprobarConPin`, `pin`, ni checkbox de PIN en todo `EsquemaRamasAprobacion.tsx`. El campo `aprobarConPin` solo vive en `Rol` (domain.ts:273), no en `CargoJerarquico`. |
| 7 | Monedas desde parametrización activa | **FAIL** | `:278-289` usa `api.getMonedas` pero si devuelve vacío, **fallback hardcodeado** a CLP+USD. No refleja monedas activas del parámetro de empresa. |
| 8 | Buscador de texto aparte del dropdown al agregar personas | **PASS** | `:2063-2083` input de búsqueda con icono `Search`, filtro por nombre/email/rut/rol, separado del `<select>` dropdown (`:2087-2101`) |
| 9 | Avisos in-page (no window.confirm) al eliminar | **PASS** | No hay `window.confirm` ni `confirm(` en el archivo. Todos los avisos usan `<Modal>` in-page: `:1356-1456` (rama), `:1459-1525` (eslabón), `:2122-2184` (reubicación). |
| 10 | Al eliminar persona: preguntar bajar a base vs sin especificar | **PASS** | `:2122-2184` modal de reubicación con dos opciones: "Mover al nivel más bajo (Rango 4)" y "Dejar sin especificar (Desvincular de cargos)" |
| 11 | Cumplimiento almahue-diseno | **FAIL** (varios gaps) | Ver sección detallada abajo |
| 12 | Rastros UI legacy de Admin > Usuarios / workflows-admin mezclados | **PASS** (parcial) | `WorkflowPage.tsx` redirige a `/compras/aprobaciones`. `workflow/*` redirige a `/`. **Pero:** `UsuariosPage.tsx` importa `getRangoCargo` del componente de aprobaciones (`:14`) y tiene sección "Árbol Jerárquico & Aprobaciones" con selectores de rama/cargo (`:73`, `:120-143`). Es integración legítima del nuevo sistema, no legacy de workflows-admin. Sin embargo `UsuariosPage` escribe directamente `jefeId` y `montoMaxAprobacion` (`:356-357`) al guardar, que es lógica que debería vivir solo en el motor de cargos. |

---

### Gaps detectados

#### Critical

| ID | Gap | Archivo:línea | Impacto |
|----|-----|---------------|---------|
| C1 | **Modales duplicados** - Hay **2 copias exactas** de 5 modales: Eliminar Rama (`:1356` y `:2187`), Eliminar Eslabón (`:1459` y `:2290`), Duplicar Rama (`:1527` y `:2358`), Asignación Rápida (`:1582` y `:2413`). Ambos bloques están montados en el DOM simultáneamente. | `EsquemaRamasAprobacion.tsx` L1356-1637 y L2187-2470 | Doble rendering, posible estado fantasma, bugs al cerrar un modal que deja el otro abierto. |
| C2 | **Archivo de 3.338 líneas sin descomponer** - Todo el árbol, columnas, tarjetas, modales, simulador y lógica viven en un solo archivo. | `EsquemaRamasAprobacion.tsx` completo | Imposible de mantener, merge conflicts, tiempos de hot reload degradados. |

#### High

| ID | Gap | Archivo:línea | Impacto |
|----|-----|---------------|---------|
| H1 | **Monedas: fallback hardcoded** a CLP+USD cuando la API no devuelve lista. No usa parametrización activa de empresa. | `EsquemaRamasAprobacion.tsx:283-289` | Si la empresa tiene Yuan o EUR activos, no los va a mostrar hasta que la API responda (y si falla, muestra solo 2 fijas). |
| H2 | **bg-emerald-600 ad-hoc en botón Simulador** - `className="bg-emerald-600 text-white hover:bg-emerald-700"` en vez de `variant="primary"` de `Button`. | `EsquemaRamasAprobacion.tsx:1127` | Viola skill de diseño: "No `className` con `bg-emerald-*`". |
| H3 | **9 `<select>` nativos HTML** en vez de `Select` del design system - Filtros de rama, módulo, estructura del eslabón, regla OR/AND, suplente, rango, etc. usan `<select className=...>` directo. | `EsquemaRamasAprobacion.tsx` (9 ocurrencias) | Inconsistencia visual con el resto del ERP que usa componentes `Select`/`Field`. |
| H4 | **Doble etiqueta AND residual** - La etiqueta `Unánime (AND)` puede aparecer tanto en la tarjeta (`TarjetaCargoNode:3182-3199`) como en el contenedor consolidado, dependiendo de cómo llegue el dato. El fix de U46 no eliminó todos los paths. | `EsquemaRamasAprobacion.tsx:3182-3199` y `:2660-2664` | UX confusa reportada en U46. |

#### Medium

| ID | Gap | Archivo:línea | Impacto |
|----|-----|---------------|---------|
| M1 | **UsuariosPage escribe jefeId/montoMaxAprobacion directamente** al guardar un usuario, derivando jefatura del árbol de cargos. Debería delegarse al backend o al servicio de cargos. | `UsuariosPage.tsx:340-357` | Lógica duplicada; si se cambia el árbol de cargos, los datos de usuario quedan desincronizados. |
| M2 | **Modal de rama usa `size="lg"` + `max-w-2xl`** pero el modal de eslabón usa `size="wide"` + `max-w-5xl`. No hay tamaño intermedio `max-w-4xl`. El modal de eslabón es correcto (`max-w-5xl` para 2 columnas densas), pero el de rama podría ser `max-w-lg` y ahorrarse el override. | `EsquemaRamasAprobacion.tsx:1211-1212` vs `:1644-1645` | Menor, pero la skill dice C5 para fichas cortas y C4 para densas. |
| M3 | **Colores ad-hoc abundantes** - 43 ocurrencias de `bg-emerald-*`, `bg-rose-*`, `bg-violet-*`, `bg-amber-*`, `bg-indigo-*` como `className` directo en vez de usar variables CSS del design system (`--color-primary`, badges de `Badge`). | `EsquemaRamasAprobacion.tsx` (paletas L160-202 + tarjetas + badges) | El organigrama es un caso especial (colores por rango), pero la skill dice "No pastillas custom emerald/amber" para estados. Normalizar al menos los badges de estado/modalidad. |
| M4 | **`input type="text"` para rango** acepta texto libre (ej. "abc"). Debería validar que sea numérico o decimal (1, 2, 3.1, 3.2, 4). | `EsquemaRamasAprobacion.tsx:1782-1794` | Podría guardar un rango inválido. |
| M5 | **Simulador hardcodea `simSolicitanteId: 'U-LUPE'`** como default. Si el usuario LUPE no existe en la BD local, el simulador arranca con un ID fantasma. | `EsquemaRamasAprobacion.tsx:260` | UX menor; el select lo sobrescribe. |

---

### Archivos a tocar para normalizar diseño

| Archivo | Qué normalizar |
|---------|----------------|
| `EsquemaRamasAprobacion.tsx` | **(1)** Eliminar el bloque duplicado de modales (L2187-2470 es copia exacta de L1356-1637). **(2)** Reemplazar `bg-emerald-600` del botón simulador por `variant="primary"`. **(3)** Reemplazar los 9 `<select>` nativos por `Select` del DS. **(4)** Extraer `TarjetaCargoNode`, `ColumnaRama`, `GutterConectorIntermedio`, modales y simulador a archivos separados. **(5)** Eliminar doble etiqueta AND: en `TarjetaCargoNode` no mostrar badge `Unánime (AND)` si el contenedor padre ya lo muestra. **(6)** Validar que `rango` sea numérico al guardar. **(7)** Quitar fallback hardcoded de monedas (manejar loading/empty state). |
| `UsuariosPage.tsx` | Delegar derivación de `jefeId`/`montoMaxAprobacion` al backend o al servicio de cargos, no calcularla en el submit del form. |
| `OrganigramaPage.tsx` | Menor: colores `bg-emerald-*` de `tonoNivel` y `DiagramaFlujoOc` para la vista "Jefaturas Directas" deberían usar variables CSS o las mismas paletas que `EsquemaRamasAprobacion`. |

---

### Resumen ejecutivo

El sistema nuevo de ramas + cargos + reglas AND/OR/escalonado **funciona** y cubre el modelo mental impuesto en Antigravity (U7-U55). Los puntos más urgentes son: **(1)** los 5 modales duplicados que montan HTML doble y pueden causar bugs, **(2)** el archivo de 3.3k líneas que hay que descomponer antes de seguir iterando, y **(3)** el botón del simulador con `bg-emerald` ad-hoc que viola la skill de diseño. Las monedas con fallback hardcoded son una deuda menor pero abierta.
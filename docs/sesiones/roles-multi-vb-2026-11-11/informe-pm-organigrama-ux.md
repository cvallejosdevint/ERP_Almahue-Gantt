# Informe PM - Organigrama UX (pre-implementación)

Fecha: 2026-11-11. Rol: PM (Carlos / Auto).  
Nota: se pidió modelo elevado para subagentes; el cupo "Other Models" estaba agotado y el análisis lo cerró el agente principal sobre transcripciones + código.

## 1. Cómo se expresa el cliente (evidencia)

### Semana 10/11 (transcripcion-2026-11-10)

| Momento | Quién / qué | Lectura PM |
|---|---|---|
| `[04:27]` | Unificación organigrama + aprobaciones para que sea «más fácil» y «menos configuración» | Prioridad: reducir parametrización dual |
| `[05:16]` | «debe existir la posibilidad de agregar una **subgerencia dentro del rango 1**» | Pedido explícito; hoy el vértice N1 con 1 cargo **no tiene CTA** de agregar eslabón |
| `[05:40]`–`[06:48]` | Duda por 3.1/3.2 cruzados; aliviar con eliminar jefatura de más | Escalonado debe ser claro; no «magia» |
| `[07:08]`–`[07:34]` | Agregar personas al eslabón / agrandar escala «abajito» | Alta contextual bajo el nodo, no solo toolbar global |
| `[12:41]`–`[16:32]` | Confusión rama vs eslabón vs usuario («¿dónde se crea la rama?», «estás editando el eslabón») | Vocabulario y menús deben separar Rama / Eslabón / Persona |
| `[22:36]`–`[24:08]` | A1 vista simple + detalle + zoom (MJ) | Vista simple = default de trabajo; detalle = configuración |

### Semana 03–05/11

- 05/11: MJ pide ver organigrama «de manera fácil»; duda roles vs jefatura vs escalas (no un solo mantenedor).  
- 03/11: foco más en cadena OC/PIN/reversa que en UI del árbol.  
- Semana 27–28/10: poco organigrama unificado; sí «vistas cómodas / menos choclo».

### Semana anterior (org): no aparece «Solo vacantes» ni zoom como pedido de cliente.

## 2. Diagnóstico técnico (código actual)

### Gap crítico: Gerencia General (N1, 1 cargo)

En `EsquemaRamasAprobacion`, si hay **una** rama nivel 1 con **≤1** cargo, se pinta solo `TarjetaCargoNode` (Gerencia General).  
- Hay `+ Persona` (asignar usuario).  
- **No** hay `+ Subgerencia` ni `+ Agregar eslabón` bajo ese nodo.  
- El CTA inferior de columna se ocultó cuando `cargos.length > 0` (anti-doble botón).  
- El botón verde toolbar `+ Nuevo Eslabón` con filtro «Todas» apunta a la **primera rama N2** (p. ej. Agrícola), no a Dirección General.

Resultado: el usuario no puede agregar eslabones «a la gerencia» donde el cliente lo pidió `[05:16]`.

### Toolbar

| Control | Utilidad real | Veredicto |
|---|---|---|
| Filtro Rama | Enfoca una rama | Mantener |
| Submódulo | Antes solo simulador | **Filtra** ramas/cargos del árbol (+ sim); labels cortos; default Todos |
| Solo vacantes | Resalta cargos sin personas | **Quitar** (no pedido cliente; ruido) |
| Simple / Detalle | A1 | **Arreglar contraste** (mismo bug `text-white` + primary claro); **default = simple** |
| Zoom | A1 pantallas chicas | Mantener |
| + Nueva Rama | Alta de rama | Mantener |
| + Nuevo Eslabón | Alta global mal contextualizada | Renombrar / abrir con rama del foco o del nodo |

## 3. Prioridad PM (armonía + fácil de usar)

1. **P0** - CTA bajo Gerencia General (y N1 en general): `+ Subgerencia` / `+ Agregar eslabón` en el vértice, igual espíritu que bajo R2.  
2. **P0** - Selector Simple/Detalle legible + **default Simple** al entrar.  
3. **P1** - Quitar «Solo vacantes».  
4. **P1** - Toolbar: si filtro = Todas, «Nuevo eslabón» debe pedir rama o usar la última rama tocada; no silenciar a Agrícola.  
5. **P2** - Copy corto: Rama = columna; Eslabón = tarjeta; Persona = integrante (alinea con confusión 10/11).  
6. **P2** - No reabrir cotiz/OV ni cascadas de demo Carlos/Sergio.

## 4. Cambios implementados (2026-11-11)

1. N1 siempre usa `ColumnaRama` (se quitó el atajo vértice con ≤1 cargo). Bajo Gerencia General aparece `+ Subgerencia` → `handleNuevoCargoIntermedio` (1.1 / ESCALONADO). Rama vacía: CTA `+ Agregar eslabón`.  
2. `useState('simple')` para `vistaOrganigrama`.  
3. Toggle Simple/Detalle: borde primary + `surface-2` + `text-[var(--color-text)]` (sin `text-white`).  
4. Eliminado estado/UI/prop `soloVacantes`.  
5. Toolbar `+ Nuevo Eslabón` con filtro Todas: prioriza `ramasNivel1[0].codigo` (no Agrícola).

## 5. Criterio de aceptación

- Desde Gerencia General se puede crear un segundo eslabón (subgerencia) sin filtrar rama ni adivinar el botón verde.  
- Al abrir `/admin/organigrama`, se ve vista **Simple** y se lee el texto del modo activo.  
- No aparece «Solo vacantes».  
- Flujo demo 10/11 `[05:16]` reproducible en < 10 s.

**Smoke 11/11 local:** PASS - `+ Subgerencia` bajo GG abre modal en Dirección General / Escalado; vista Simple al entrar; sin «Solo vacantes»; toolbar `+ Nuevo Eslabón`.

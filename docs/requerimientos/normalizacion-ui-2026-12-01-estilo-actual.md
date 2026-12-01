# Estilo visual actual (fuente de verdad)

Fecha: 2026-12-01. Alcance: `ERP/erp_front` tal como esta hoy. **No es un rediseño de marca.** La normalizacion copia este lenguaje y elimina desviaciones.

Tokens: `ERP/erp_front/src/index.css` (`@theme`). Componentes: `src/components/ui/*` y `src/components/common/*`.

## 1. Color

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--color-bg` | `#f5f7f5` | `#0c100d` | Fondo de pagina |
| `--color-surface` | `#ffffff` | `#151b17` | Tarjetas, modal, tabla |
| `--color-surface-2` | `#f1f4ec` | `#1e2620` | Encabezado tabla, tabs inactivos, hover suave |
| `--color-surface-hover` | `#e8ece3` | `#252e27` | Hover de filas / controles |
| `--color-border` | `#e3e7dd` | `#2a332c` | Bordes |
| `--color-muted` | `#6b7280` | `#94a399` | Bajadas, labels de KPI, hints |
| `--color-text` | `#1f2937` | `#e8ede9` | Cuerpo |
| `--color-accent` | `#1a5c2e` | `#4caf6a` | Primario (avanza documento) |
| `--color-accent-2` | `#0f3d1e` | `#6dd088` | Hover primario |
| `--color-accent-soft` | `#e6f3ea` | `#1a3324` | Badge accent, hover icono |
| `--color-brand` | `#b0192b` | `#e0455c` | Secundario (export dentro de documento) |
| `--color-brand-2` | `#7a0e1e` | `#f06b7e` | Hover brand |
| `--color-brand-soft` | `#fde8eb` | `#331820` | Superficie brand suave |
| `--color-danger` | `#c0392b` | `#f07167` | Anular / eliminar |
| `--color-warning` | `#d97706` | `#fbbf24` | Advertencia |
| `--color-info` | `#2563eb` | `#60a5fa` | Info |
| `--color-success` | `#16a34a` | `#4ade80` | Exito (cifras, no botones custom) |

Badges: `--color-badge-{success|warning|danger|info}-{bg,text,border}`. KPI auxiliares: `--color-kpi-amber-*`, `--color-kpi-blue-*`. Graficos: `--color-chart-ventas` = accent, `--color-chart-gastos` = brand.

Prohibido en pantallas: `bg-emerald-*`, `bg-sky-50`, `bg-amber-50`, `bg-green-*` sueltos. Si hace falta tono, usar token o `Badge` / `PageAviso`.

## 2. Tipografia

- Familia: `Inter`, `ui-sans-serif`, `system-ui`.
- Titulo de pagina (`PageHeader` h1): `text-2xl font-semibold tracking-tight`.
- Bajada: `text-sm` muted.
- Migas: `text-xs` muted, separador `>`.
- Labels de campo: arriba del control, `text-sm`.
- Hints: `text-[11px]` muted (solo hints, no celdas de lista).
- Lista (`DataTable`): thead `text-xs font-medium uppercase tracking-wide` muted; cuerpo `text-sm font-normal`; montos `tabular-nums` a la derecha; folios `font-mono` al mismo `text-sm`.
- KPI etiqueta: `text-[10px] uppercase tracking-wide` muted; cifra grande en el value.
- Badge: `text-[11px] font-medium` centrado.

No mezclar `text-[11px]` en el cuerpo de la tabla.

## 3. Forma, radio, sombra

- Botones e inputs: `rounded-full`. Alturas: sm `h-8`, md `h-10`, lg `h-12`.
- Input: borde token, `px-4`, focus `border-accent` + ring `accent/20`.
- Tarjetas KPI: `rounded-xl` borde + `shadow-sm`.
- Bloque totales (`CollapsibleLibroSection`): `rounded-lg` borde surface.
- Tabs de pagina (`PageTabs`): contenedor `rounded-xl`, tab activo `rounded-lg` + ring borde.
- Modal: overlay `bg-black/60`; cuerpo surface, bordes token.
- Scroll: thumb `--color-scrollbar`, radio 6px.

## 4. Espaciado de pagina

Orden fijo: **titulo > totales > tabla**.

- `PageHeader`: `mb-5`. Acciones a la derecha en la misma fila que el h1. Subtitle debajo, no empuja botones.
- Totales: debajo del titulo, una sola fila de `KpiStatCard`. Si no caben, la fila scrollea; no wrap a segunda linea de tarjetas.
- Filtros de lista: `filterBarExtra` / `toolbarExtra` de `DataTable`, misma linea que busqueda y Aplicar filtros. Campos de ancho fijo.
- Formulario: `FormGrid` `gap-x-5 gap-y-4`.

## 5. Botones (variantes existentes)

| Variante | Color | Cuando |
|---|---|---|
| `primary` | accent verde | Avanza o cierra documento |
| `secondary` | brand bordo | Export / imprimir **dentro** de un documento |
| `outline` | blanco / borde | Export de pagina; consulta (historial) |
| `ghost` | sin fondo | Cerrar dialogo |
| `danger` | danger | Anula, elimina, rechaza |

Tamanos: sm / md / lg. No `className` con `bg-emerald-*` encima de `Button`.

## 6. Estado

`Badge` tones: success, warning, danger, info, muted, accent, critico. Texto centrado (tambien si hay dos lineas). Estado operativo y contabilizacion: **dos badges o dos columnas**.

## 7. Iconos

Lucide. Acciones de fila: `RowActionIcons` (un icono por tipo de accion). Nombre visible con `AccionConNombre` al hover (no el `title` nativo del navegador).

## 8. Modo oscuro

Mismos tokens, valores invertidos en `.dark`. No hardcodear blancos/negros en pantallas nuevas.

## 9. Que no es el estilo

- Banner de color (sky/amber/emerald-50) como ayuda.
- Pastilla emerald custom fuera de `Badge`.
- Segunda barra Buscar si `DataTable` ya busca.
- Sidebar `formExtra` vacio.
- Tabla HTML suelta cuando el caso es lista (`DataTable`).

## 10. Deuda interna del design system (arreglar en F0, no en cada pagina)

- `CollapsibleLibroSection` tone `primary` usa `border-emerald-400/40` (deberia ser token accent).
- `RowActions` tone `success` usa `text-emerald-400` / `bg-emerald-600` (mapear a `--color-success` / accent).
- Varios modales de contabilidad (`RevaluacionTcModal`, `CierreAnualModal`, `DteTrackerModal`) pintan emerald/sky directo.

Composer 2.5 debe **usar** estos tokens, no inventar una paleta paralela.

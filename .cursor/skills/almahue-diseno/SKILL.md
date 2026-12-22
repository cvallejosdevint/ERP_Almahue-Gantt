---
name: almahue-diseno
description: >-
  Reglas visuales del ERP Almahue: shell de pagina, totales, DataTable,
  modales densos vs cortos, botones, badges, RowActions, avisos, Origen,
  export PDF/Excel y menu. Usar al tocar pantallas, tablas, formularios,
  modales, cards o al normalizar UI del front.
---

# Diseño Almahue

Una sola forma por tipo de control. Incluye listado, detalle y wizard de Ordenes de compra.

Plan vivo 2026-12-01 (estilo derivado de lo actual, inventario, objetos, fases Composer):

- `docs/requerimientos/normalizacion-ui-2026-12-01-estilo-actual.md`
- `docs/requerimientos/normalizacion-ui-2026-12-01-inventario.md`
- `docs/requerimientos/normalizacion-ui-2026-12-01-objetos.md`
- `docs/requerimientos/normalizacion-ui-2026-12-01-plan.md`

Matriz historica 04/11: [`reference-normalizacion.md`](reference-normalizacion.md) y `docs/requerimientos/matriz-ui-normalizacion-2026-11-04.md` (conteos Ban/Btn alli estan desactualizados).

Tokens y componentes: no inventar paleta. Copiar `index.css` + `Button` / `Badge` / `Field` / `Modal`.

## Objetos reutilizables (minimo)

| ID | Que es | API |
|---|---|---|
| C1 | Shell pagina | `PageHeader` (titulo + migas + botones; **sin bajada**) |
| C2 | Totales | `CollapsibleLibroSection` + `KpiStatCard` |
| C3 | Lista | `DataTable` + `filterBarExtra` / `toolbarExtra` |
| C4 | Modal ficha densa | `Modal` `wide` en consulta + `FichaCampos` / `FormGrid` + `FormSection` |
| C5 | Modal ficha corta | `Modal` + `FormGrid` 1-2 (sin huecos) |
| C6 | Seccion formulario | `FormSection` |
| C7 | Estado | `Badge` |
| C8 | Acciones fila | `RowActions` |
| C9 | Aviso | fila mensaje + boton (`PageAviso`) |
| C10 | Origen | columna Origen / `DocumentoRefLink` / `HistorialDocumentoModal` |

No inventes una undécima variante (banner de color, pastilla emerald custom, segunda barra Buscar).

Extensiones (siguen siendo C1-C10): `PageTabs` dentro de C4; wizard = C1+C4; `MockListPage` compositor; `FichaCampo`/`FichaCampos` (consulta); `FichaItemsTable` (lineas, no listado de documentos); `control-tokens` en combos; `CollapsibleRightPanel` para totales **editables**; historial = C10 modal, no sidebar. Detalle en `objetos.md`.

`PageHeader.subtitle` se ignora: no pintar bajada. El titulo y las migas alcanzan.

Consulta MockList: `size=wide` (o `full` si ya lo pedia). Alta/edicion corta se queda en `formSize`. Cabecera de consulta: `FichaCampo`, no inputs deshabilitados. Items de ficha: `FichaItemsTable` (sin Buscar). Cadena de aprobacion: solicitante solo como eslabon + campo de cabecera; no un input largo arriba de la cadena. Si Creado por = Solicitante, no repetir.

Orden de implementacion de pantallas: F0 primitives > **F1 Parametrizacion** > Contratistas > Compras > Ventas > Insumos > Tesoreria > Contabilidad > Admin/AF. No reestilar el ERP entero en un solo diff.

## Orden de la pantalla

De arriba a abajo: titulo, totales, tabla.

- El titulo es `PageHeader`: migas y titulo a la izquierda, botones a la derecha, en la misma fila. **Sin bajada/subtitulo.** Exportar (Excel, CSV o PDF) va en esa fila, en blanco (`outline`). El primario, si existe, va al final.
- Los totales van debajo del titulo, nunca arriba. Si hay varias tarjetas, quedan en una sola fila (si no caben, la fila se desplaza). No se parten en una segunda linea.
- El filtro de la lista (contratista, fechas, periodo, moneda) va en la barra de la tabla, junto a la busqueda (`filterBarExtra`), en la misma linea que Filtros y Aplicar filtros. Cada campo tiene ancho fijo: no uses un input a todo el ancho, porque baja a una segunda linea. No arriba del titulo, no en una tarjeta entre el titulo y los totales, y no repitas el periodo: el panel superior ya lo muestra.
- No agregues un boton Buscar propio si la tabla ya tiene busqueda y Aplicar filtros, o si el dato sigue al campo.
- Los checks de vista (ver en pesos, ver totales) van en la misma fila que Todos y Columnas, una sola linea, justo arriba de la tabla. En esa fila, los botones de moneda (Todas, CLP, USD, Yuan) quedan a la izquierda y los checks a la derecha.
- Si la tarjeta de total es angosta, ingreso, egreso y saldo van en tres lineas (etiqueta y cifra en la misma linea) para que el saldo tenga espacio.
- El cuerpo del total es solo la grilla de tarjetas. El boton de la pagina no va dentro de ese bloque.

## Totales

Bloque de solo lectura (KPI, saldo, suma del periodo): `CollapsibleLibroSection`.

- Boton a todo el ancho. Cerrado: `ChevronRight`. Abierto: `ChevronDown`. Icono 14.
- Titulo en mayusculas. La cifra principal, a la derecha.
- Abierto por defecto si es el total principal de la pantalla.
- El cuerpo abierto es una fila de `KpiStatCard`: etiqueta arriba, cifra grande, detalle chico. No un parrafo, no una caja suelta y no una segunda linea de tarjetas.
- Ordenes y documentos: ordenes, clientes distintos, monto y un recuadro por estado.
- Reporte de ingresos: en Totales, una fila con el monto, los contratistas, la cantidad de ingresos y la cantidad de proformas. Debajo, las semanas del periodo en otra fila horizontal (4 o 5, de 7 dias dentro del mes), cada una con su total. El total por dia va en la vista Calendario: el dia con ingresos se destaca y el dia en cero queda opaco.
- Atajos (Traspaso): un boton por lista. Al pulsarlo se abre esa lista y se cierran las demas. El Excel del cierre va en el titulo, en blanco. Cerrar mes va a su derecha, en verde: primero la lista de lo que entra, luego la cuenta de la sala y la glosa editable. Con el mes cerrado, Entran al asiento pasa a Elementos de cierre, tambien en los totales.

Un total que se edita (descuento del wizard Emitir) sigue en `CollapsibleRightPanel`. No lo conviertas en el bloque de solo lectura.

## Formularios y modales (densidad)

Referencia buena: Plan de cuentas > `Detalle y edicion de cuenta`.
Referencia mala: `Editar Ingreso` con grilla de 3 columnas y celdas vacias; ficha de Contratista con panel derecho vacio por `formExtra` sidebar.

- `Field` + `Input` / `Select` / `Textarea` / checkbox del design system. Labels arriba.
- Grilla: `FormGrid` (`gap-x-5 gap-y-4`). `MockListPage` usa `resolveFormCols`: < 5 campos visibles baja a 2 cols aunque pidan 3.
- Si la vista tiene **menos de 4 campos visibles**, usa **maximo 2 columnas** (C5). No fuerces 3 cols si queda aire.
- Si la ficha es rica (parametrizacion, cuenta, dimensiones): tabs bajo el titulo (`MockListPage.formHeaderExtra` + `PageTabs`, una sola vez; no dentro de un campo), `FormSection`, badge de codigo junto al titulo, footer con hint a la izquierda y `Cancelar` ghost + `Guardar` primary (C4). Cabecera densa: `formColumns={4}`.
- Campos anchos (`Padre`, motivo largo): `formColSpan(..., 'full')` o `span: 'full'` en MockFormField.
- Hints largos: preferir texto corto; no dejar una celda alta vaciando la fila (reordenar o seccion).
- Detalle adicional: **modal propio**, no inflar el modal actual con bloques en zigzag (pedido 03/11).
- Modal de listas Mock: alta `formSize` (lg/xl); **consulta siempre `wide`** (viewport `min(96vw, 90rem)`). `enableExport` en listados.
- Detalle denso (proforma, OC, OV, receta): cabecera 4 cols en desktop, 2 en viewport chico. Todos los campos de edicion deben verse en consulta (`FichaCampo`). Items con `FichaItemsTable`.
- `formExtra`: default `below` (ancho completo). `sidebar` solo si el panel derecho es denso y util (p. ej. stock por bodega). **Prohibido** sidebar para avisos de RUT o historial: deja un recuadro blanco vacio.
- Avisos de cruce de RUT (tambien es proveedor/contratista): `afterField` bajo el RUT, texto muted. No caja de color ni columna lateral.

## Botones

El color dice el tipo de accion. Usa `Button`, tamaño normal, en el pie del detalle. No un boton a todo el ancho en el cuerpo. No `className` con `bg-emerald-*`.

| Accion | Variante | Color |
|---|---|---|
| Avanza o cierra el documento (editar, contabilizar, cerrar orden, confirmar, facturar) | `primary` | Verde |
| Imprime o exporta, sin cambiar el documento | `outline` en el titulo; `secondary` si va dentro de un documento | Blanco en la pagina; bordo en el documento |
| Anula, elimina, rechaza o reversa | `danger` | Rojo |
| Consulta (historial, notificar) | `outline` | Borde |
| Cierra el dialogo | `ghost` | Sin fondo |

## Export PDF y Excel

Pedido cliente (22/10 y 28/10): **en todos los modulos / todas las paginas de lista**.

- Listados: `DataTable` con `enableExport` (CSV/Excel) y, donde aplique documento oficial, accion PDF (`RowActions` / preview).
- Export de pagina tambien puede ir en `PageHeader` como `outline`, nunca como unico Buscar custom.
- Al revisar una pantalla de lista: si no hay Excel/PDF, es deuda (ver matriz).

## Click en lista = detalle (no edicion)

Auditoria: [`docs/requerimientos/auditoria-click-detalle-vs-edicion-2026-11-04.md`](../../../docs/requerimientos/auditoria-click-detalle-vs-edicion-2026-11-04.md).

- Click en la fila abre **detalle** (solo lectura). Nunca el formulario editable.
- La edicion es accion aparte: boton **Editar datos** (footer del detalle y/o icono en Acciones).
- `MockListPage`: `viewFirst` default true; footer «Editar datos»; `onToggleActiva` para Activar/Desactivar.
- **Parametrizacion** (catalogos simples): en Acciones **Activar/Desactivar**, **Editar datos**, **Eliminar** (si aplica). Modal detalle tamano minimo `lg` (C5).

### Detalle = misma data que items / respaldos

Si el documento tiene **items** y/o **adjuntos**, la ficha de detalle y la de edicion deben mostrar **los mismos bloques** (cabecera + items + documentos). No abras un segundo modal "Items" / "Detalle y respaldos" con datos que faltan en la ficha.

- Proformas: items + `AdjuntosDocumentoSection` dentro de la ficha (`formExtra`); sin modal paralelo de items.
- OC / orden de insumos: detalle con lineas + adjuntos (mismo criterio).
- Accion de fila "Items" solo si abre esa misma ficha (`helpers.openDetail` / `openEdit`), no otra vista incompleta.

## Tipografia de listas (DataTable)

Encabezado con scroll: `thead` usa `erp-thead-sticky` (el sticky va en `th`, fondo opaco). No `sticky` en el `thead`: las filas se ven encima del titulo.

Una sola tipografia de cuerpo en tablas:

- Encabezados: `text-xs font-medium uppercase tracking-wide` muted.
- Celdas: `text-sm font-normal` color texto. Montos a la derecha con `tabular-nums`.
- Codigos/folios: `font-mono` al mismo `text-sm` (no `text-xs` suelto ni italic salvo vacio «No asignada»).
- No mezclar `text-[11px]` / `text-xs` en el cuerpo de la lista.

## Menus flotantes (cadenas, combos, acciones)

El menu o popover de un eslabon, fila o combo no puede:

- quedar detras de otras cajas de la grilla
- ensanchar la pagina ni forzar scroll horizontal

Regla: renderizar en portal a `document.body` con `position: fixed` (mismo patron que `SearchableSelect` y `AccionConNombre`). El `overflow-x` / `overflow-auto` del canvas recorta un `absolute` interno: no lo uses para el menu. z-index encima del canvas (`zIndexAboveModalStack`). En cadenas: `EslabonMenuPortal`. No reestilar el grafo lineal (colores/cajas) para salir del recorte.

## Acciones de fila

Una sola columna Acciones.

- Iconos de `RowActions`. En la misma fila, cada accion tiene un icono distinto: items, trazabilidad, PDF, notificar, factura, reclamo, reenviar, modificar, reversar y reemitir no se repiten entre si ni con el lapiz de editar.
- Editar y eliminar van en esa misma columna, no en una segunda.
- El nombre sale al entrar el mouse al icono y sigue visible mientras el puntero este encima, aunque se mueva dentro del boton. Lo pinta `AccionConNombre` (tambien `RowActions` y `Button` cuando trae `title`). No uses el `title` del navegador: ese espera a que el mouse se detenga.

## Aviso y filtro

- El texto del aviso y su boton van en la misma fila: mensaje a la izquierda, boton a la derecha.
- El filtro de la lista va en `filterBarExtra` / `toolbarExtra` de la tabla, junto a la busqueda. No arriba del titulo de la pagina.
- Tipo de filtro segun dato (`tableFilter.inferFilterDataType`): fecha = rango; monto = desde/hasta; estado/tipo/moneda y catalogos cortos = `SearchableSelect`; texto libre = contiene. No un input de texto para un enum.
- No cajas `bg-amber-50` / `bg-sky-50` / `bg-emerald-50` como "ayuda". Texto muted o fila C9.

## Estado

`Badge` centra el texto. Si el estado ocupa dos lineas, las dos quedan centradas. No lo alinees a la izquierda dentro de la pastilla. No pastillas custom emerald/amber.

Si estado operativo y contabilizacion conviven, **dos badges o dos columnas** (pedido 03/11), no un solo texto mezclado.

## Origen

Si la fila nace de otro documento o apunta a uno (factura, OC, OV, guia, proforma), una columna **Origen** con el enlace. No repitas ese vinculo como un boton de acciones.

## Historial / trazabilidad

El historial **no va embebido** en la ficha ni en `formExtra` (ni sidebar ni al pie del form).

- Documentos (OC, OV, DTE, guia): clic en fila abre detalle; desde ahi **Historial** (footer outline o Acciones con `RowActionIcons.trazabilidad`) abre `HistorialDocumentoModal` / timeline propio.
- Maestros con auditoria de cambios (p. ej. vigencia de contratista): mismo patron - boton **Historial** en footer del detalle y/o Acciones; modal propio. No un listado dentro de la ficha.
- Ficha cliente/proveedor: el tab **Historial** de `FichaContraparteModal` cuenta como vista propia (tab), no como sidebar.
- No pulses Guardar, Contabilizar, Emitir ni Pagar solo para mostrar el historial.

## Menu

Un modulo, un nivel. Sin grupo Operacion, Libros ni Maestros.

Ventas, en este orden: Ordenes de venta, Emitir DTE, Libro de ventas, Libro de guias, Clientes.

Si falta configuracion para que el sistema opere, el menu muestra un `!` amarillo en el modulo y en la pantalla (`parametros-faltantes`). Aplanar el menu no quita esa marca: el `!` va en el item cuya ruta coincide y tambien en el modulo.

## Al revisar una pantalla

Recorrela en este orden y anota lo que no coincida. No des por bueno un bloque solo porque ya es una tarjeta.

1. Titulo a la izquierda. Exportar y el resto de botones de la pagina a la derecha, en la misma fila que el titulo. Sin bajada.
2. Nada entre el titulo y los totales: ni filtros, ni un boton Buscar, ni el texto del periodo.
3. Totales plegables, abiertos, solo `KpiStatCard`, una sola fila. En reporte de ingresos no hay una tarjeta por dia.
4. La tabla va despues. Contratista, fechas y moneda estan en su barra, junto a la busqueda.
5. El estado de cada fila es un `Badge` centrado.
6. Una columna Acciones, iconos distintos, nombre al pasar el mouse.
7. Modales: consulta `wide` + `FichaCampos`; edicion C4/C5; items `FichaItemsTable`; sin dato repetido (solicitante/cadena).
8. Export PDF/Excel presente en listas (salvo excepcion documentada).
9. Historial fuera de la ficha (modal/tab propio). Sin `formExtra` sidebar vacio.
10. Tras el cambio, actualizar `normalizacion-ui-2026-12-01-inventario.md` (codigos D-*).
11. Click en eslabon / fila / combo: el menu se ve entero, encima, sin scroll horizontal de pagina.

Pruebas: Playwright (`almahue-playwright`), ventana completa, sin viewport chico. No Guardar / Pagar / Contabilizar / Emitir solo para la foto.

Caracteres en textos de pantalla y docs de esta skill: usar `-` y `>`, no raya larga ni flechas unicode.

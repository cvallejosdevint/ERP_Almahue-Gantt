# Checklist carga organigrama PDF (Export)

Operador: `mjrodriguez@almahuexport.cl`. Fuente cajas: [`transcripcion-cajas.md`](../organigrama-mj-2026-11-18/transcripcion-cajas.md). Topes: **vacío** (sin inventar).

## As-is local (23/11)

Ramas demo packing (`RAMA-DIR`, `RAMA-CTR`, `RAMA-COM`, `RAMA-COMEX`, `RAMA-INS`) + `OLA-B QA` (borrar).

Usuarios holding ficticios (Natalia, Felipe, Elena, Bruno, etc.) - renombrar o reemplazar por personas PDF.

## Bloque A - Limpieza y árboles por módulo

| # | Acción | Estado |
|---|--------|--------|
| A1 | Eliminar área `OLA-B QA` | **hecho** (UI MJ 23/11) |
| A2 | Renombrar `Insumos / Bodega` > literal PDF abastecimiento | **hecho** |
| A3 | Renombrar cargos Comex / Insumos (nombres PDF) | **hecho** (Contratistas aun demo) |
| A4 | Área **Comercial** + cargo **Gerente Comercial** (Martin) | **hecho** |
| A5 | Escalamiento Comex: Pia > Martin (padre cargo) | **hecho** |
| A5b | Comex area paralela (padre Direccion, no Compras) | **hecho** 23/11 tarde |
| A6 | `Sync escalas` tras cambios | **hecho** |

## Bloque B - Usuarios PDF (Admin > Usuarios)

| Persona PDF | Cargo ERP | Estado |
|-------------|-----------|--------|
| Nicolas Villela | Gerencia General R1 | **hecho** (ex Clara; bootstrap admin@) |
| Martin Claro | Gerente Comercial R2 | **hecho** (ex Felipe) |
| Pia Maulen | Jefe Comercio Exterior | **hecho** (ex Natalia) |
| Bastian Pozo | Analista Comex R4 | **hecho** (ex Elena) |
| Jose Tomas Acevedo | Jefe Abastecimiento y Bodega | **hecho** (ex Bruno; dual CTR) |
| Roxana Gonzalez | Analista abastecimiento R4 | **hecho** (U-24) |
| Pablo Medina | Supervisor bodega R4 | **hecho** (ex Hugo) |
| Maria Jesus Rodriguez | Jefe contabilidad (ficha, no mueve GG) | existe sin cargo arbol |
| Francisca Vasquez | Analista contabilidad | **alta**; falta cargo GAF |
| Juan Agustin Villela | GAF (backup transversal) | pendiente |

## Bloque C - Asignación cargo + topes módulo

Asignar titular en cada eslabón con visa; topes vacíos; topes por módulo en ficha usuario si aplica (JT dual).

## Bloque D - ALM Services

Sin PDF: **no cargar** (hueco documentado).

## Evidencia

Capturas en `docs/qa/resultados/evidencia/2026-11-23-fase3-pdf-*.png`.
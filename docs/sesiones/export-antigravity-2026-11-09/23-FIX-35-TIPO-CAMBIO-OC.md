# FIX #35 - Tipo de cambio editable en wizard OC

Fecha: 2026-11-09
Origen: Acuerdo 05/11 Fran/MJ - Topes multimoneda CLP/USD/Yuan con TC oficial BC editable y persistido.

## Problema

El backend ya soportaba `tipoCambioEditado` y `tipoCambioDia` en el DTO `UpsertOrdenCompraDto`, y la funcion `fijarTipoCambio` (reglas-sala.ts) decide si usar el TC editado o el del dia. Sin embargo, el wizard de OC del front no exponia un input editable de tipo de cambio: solo mostraba un badge informativo con el TC de BC, sin posibilidad de ajustarlo.

## Cambios

### Backend

- `PreviewCadenaOcDto` (compras.dto.ts): se agrego `tipoCambioEditado?: number` para que el preview de cadena use el TC del usuario (si viene) en vez de buscar en BD.
- `compras.service.ts > previewCadena()`: nuevo parametro `tipoCambioEditado`. Si es valido (> 0, finito), calcula `montoClp = monto * tipoCambioEditado` sin ir a la tabla `indicadorBc`. Si no viene, cae al flujo existente (`resolveNetoClpParaCadena`).
- `compras.controller.ts`: pasa `dto.tipoCambioEditado` al servicio.

### Frontend

- `domain.ts > OrdenCompra`: se agregaron `tipoCambioPropuesto?: number | null` y `tipoCambioFijo?: number | null` para hidratar el form al editar una OC existente.
- `compras-oc-helpers.ts`:
  - `emptyOcForm`: agrega `tipoCambioEditado: null`.
  - `formFromOc`: lee `tipoCambioFijo` (TC editado persistido) o `tipoCambioPropuesto` (TC del dia).
  - `ocEquivalenteClp`: nuevo parametro `tcEditado`; si es valido, lo usa en vez del TC de kpis/BC.
- `OrdenCompraWizardPage.tsx`:
  - Campo `Field` + `Input type="number"` de TC en el bloque de compra internacional (step 1), visible cuando `moneda != CLP`.
  - Prellenado con valor BC al cambiar moneda (efecto que sincroniza `tcSugerido` > `form.tipoCambioEditado`).
  - Hint muted: "Banco Central: $X CLP (dd/mm/yyyy). Editable." + boton "Restaurar BC" si el usuario modifico el valor.
  - Al cambiar moneda se resetea `tipoCambioEditado = null` para que el efecto lo re-prellene con el nuevo TC.
  - El equivalente CLP del step 2 (items) y el panel derecho (totales) usan `tcEditadoActivo`.
  - El preview de cadena incluye `tipoCambioEditado` en la queryKey y en el body del POST.
  - El `save()` envia `tipoCambioDia` (valor BC) y `tipoCambioEditado` (valor del input) al API.

### Flujo

1. Usuario crea OC > selecciona moneda USD/CNY/EUR.
2. El campo TC se prellena con el valor BC del dia.
3. Usuario puede ajustar el TC manualmente.
4. El equivalente CLP se recalcula en tiempo real (items, totales, cadena de aprobacion).
5. Al guardar (borrador/enviar/guardar cambios), `tipoCambioDia` y `tipoCambioEditado` van al API.
6. Backend persiste `tipoCambioPropuesto` (TC del dia) y `tipoCambioFijo` (TC editado, si difiere) en la tabla `OrdenCompra`.
7. Al reabrir la OC, el form se hidrata con el TC persistido.

## Archivos tocados

| Archivo | Tipo |
|---|---|
| `ERP/erp_back/src/modules/compras/dto/compras.dto.ts` | DTO backend |
| `ERP/erp_back/src/modules/compras/compras.service.ts` | Servicio backend |
| `ERP/erp_back/src/modules/compras/compras.controller.ts` | Controller backend |
| `ERP/erp_front/src/types/domain.ts` | Tipo dominio front |
| `ERP/erp_front/src/features/compras/compras-oc-helpers.ts` | Helpers OC |
| `ERP/erp_front/src/features/compras/OrdenCompraWizardPage.tsx` | Wizard OC |
| `ERP/erp_front/src/services/real/api.ts` | API real |
| `ERP/erp_front/src/services/mock/api.ts` | API mock (firma) |

## Diseño

- El campo usa `Field` + `Input` (almahue-diseno C6). No se agrego banner amber ni componente custom.
- El hint va debajo del input en `text-[11px] text-[var(--color-muted)]`, consistente con el patron del wizard.
- El boton "Restaurar BC" es un link inline muted, visible solo si el TC difiere del valor BC.

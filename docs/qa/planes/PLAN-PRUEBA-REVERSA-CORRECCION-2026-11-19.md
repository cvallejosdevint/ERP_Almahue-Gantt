# Plan de prueba: reversa con propuesta (post 2º VºBº)

Flujo alineado a reuniones 10/11 y 18/11: la solicitud lleva antes/despues; al 2º VºBº Contabilidad se aplican los cambios y la proforma queda en **DEFINITIVA** con badge **Correccion aplicada** (no REVERSADA salvo solicitud sin lineas de cambio).

## Pre-requisitos

- Periodo banner **2026-11** (o el periodo de la prueba).
- Usuario con PIN en Mi Perfil (demo: `4821`).
- Admin para 1º y 2º VºBº.

## Pasos

1. **Ingreso diario**  
   Contratistas > Ingreso diario: nuevo ingreso (labor/actividad, cantidad, precio, centro). Guardar.

2. **Proforma**  
   Contratistas > Proformas > Nueva: asociar el ingreso, definitiva (cadena si aplica). Opcional: notificar/facturar para probar desvinculo.

3. **Solicitud de reversa con cambio**  
   En la proforma: Solicitar modificación/reversa (segun cierre del periodo). Motivo (min. 5 caracteres). Ajustar al menos un item (cantidad o precio). Enviar.

4. **1º VºBº**  
   Contratistas > Aprobaciones (o Contabilidad si admin unificado): revisar antes/despues, Aprobar con PIN.

5. **2º VºBº**  
   Contabilidad > Solicitudes de reversa: Aprobar. Esperar toast con **N cambio(s) aplicados**.

6. **Verificar**

   - Proforma: estado **DEFINITIVA**, badge **Correccion aplicada**, montos = propuesta.
   - Solicitud: **CONSUMIDA** (no queda colgada en autorizada).
   - Trazabilidad: accion aplicar correccion / auditoria antes-despues.
   - Si habia factura: liberada en libro de compras.

## Caso sin cambios en items

Solicitud solo con motivo (sin lineas distintas): tras 2º VºBº queda **REVERSADA** para edicion manual (legacy).

## Datos viejos PF-00001 / PF-00002

Creados con auto-reversa anterior (solo REVERSADA). Repetir flujo con proforma nueva o revertir datos en QA local.
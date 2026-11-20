# QA operadores front - gaps/stoppers (2026-11-18)

**Entorno:** local 5174 / 3001 / gateway 3040. `BILLING_STUB_INLINE=false`.
**Metodo:** solo front. Sin SQL, sin parches de producto.
**Modo:** real (se apaga demo en UI; en Vite el default es demo).
**Periodo:** 2026-11 (Clara/Patricio lo abrieron antes; cada sesion lo Aplica).
**Operadores:** holding EXPORT + SERVICES. Admin solo usuarios/organigrama.
**DTE:** no emitir 33/34/52/56/61. 110 solo EXPORT si hay OV.

## Conteo

| PASS | FAIL | BLOCKED | Total |
|---|---|---|---|
| 141 | 1 | 20 | 162 |

## Casos

| ID | Resultado | Usuario | Evidencia |
|---|---|---|---|
| admin-sesion | PASS | admin | modo=MODO REAL chip=2026-11 Noviembre |
| admin-usuarios | BLOCKED | admin | ALMAHUE ERP
Panel operativo
Administración
Empresas
Plantilla documentos
Usuarios
Organigrama & Aprobaciones
VºBº de reversa
Roles y permisos
Configuración de correos
Parametrizaci |
| admin-organigrama-elena | PASS | admin | ALMAHUE ERP
Panel operativo
Administración
!
Empresas
Plantilla documentos
Usuarios
Organigrama & Aprobaciones
VºBº de reversa
!
Roles y permisos
Configuración de correos
Parametrización
!
Monedas
Unidades de medida
Fami |
| cvidal-sesion | PASS | cvidal | modo=MODO REAL chip=2026-11 Noviembre |
| cvidal-menu | PASS | cvidal | links=3 /,/admin/organigrama,/mis-solicitudes |
| cvidal-read-/admin/organigrama | PASS | cvidal | http://localhost:5174/ ALMAHUE ERP Panel operativo Administración Organigrama & Aprobaciones Contabilidad Tesorería C Clara Vidal ALMAHUE EXP |
| cvidal-periodo-2026-11 | PASS | cvidal | ALMAHUE ERP
Panel operativo
Administración
Organigrama & Aprobaciones
Contabilidad
CONFIGURACIÓN
Períodos contables
OPERACIONES
Comprobantes / asientos
Solicitudes de reversa
Presupuestos
REPORTES
Lib |
| cvidal-asientos | BLOCKED | cvidal | http://localhost:5174/contabilidad/asientos |
| erojas-sesion | PASS | erojas | modo=MODO REAL chip=2026-11 Noviembre |
| erojas-menu | PASS | erojas | links=20 /,/catalogos/monedas,/catalogos/unidades,/catalogos/familias,/catalogos/temporadas,/catalogos/bancos,/catalogos/centros-costo,/catalogos/elementos-costo,/catalogos/areas-negocio,/catalogos/conceptos-flujo,/catalogos/codigos-financieros,/catalogos/tipos-documento,/catalogos/plan-cuentas,/catalogos/factor-honorarios,/catalogos/indicadores-bc,/catalogos/proveedores,/catalogos/productores,/catalogos/contratista |
| erojas-read-/catalogos/monedas | PASS | erojas | http://localhost:5174/catalogos/monedas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/unidades | PASS | erojas | http://localhost:5174/catalogos/unidades ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/familias | PASS | erojas | http://localhost:5174/catalogos/familias ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/temporadas | PASS | erojas | http://localhost:5174/catalogos/temporadas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/bancos | PASS | erojas | http://localhost:5174/catalogos/bancos ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/centros-costo | PASS | erojas | http://localhost:5174/catalogos/centros-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/elementos-costo | PASS | erojas | http://localhost:5174/catalogos/elementos-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/areas-negocio | PASS | erojas | http://localhost:5174/catalogos/areas-negocio ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/conceptos-flujo | PASS | erojas | http://localhost:5174/catalogos/conceptos-flujo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/codigos-financieros | PASS | erojas | http://localhost:5174/catalogos/codigos-financieros ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/tipos-documento | PASS | erojas | http://localhost:5174/catalogos/tipos-documento ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/plan-cuentas | PASS | erojas | http://localhost:5174/catalogos/plan-cuentas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/factor-honorarios | PASS | erojas | http://localhost:5174/catalogos/factor-honorarios ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/indicadores-bc | PASS | erojas | http://localhost:5174/catalogos/indicadores-bc ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/proveedores | PASS | erojas | http://localhost:5174/catalogos/proveedores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/productores | PASS | erojas | http://localhost:5174/catalogos/productores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/contratista | PASS | erojas | http://localhost:5174/catalogos/contratista ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-read-/catalogos/activo-fijo | PASS | erojas | http://localhost:5174/catalogos/activo-fijo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| erojas-SESSION | BLOCKED | erojas | locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('button[aria-haspopup="listbox"]').filter({ hasText: /Buscar proveedor/i }).first()
    - locator resolved to <button type="button" aria-expanded="false" aria-controls="_r_0_" aria-haspopup="listbox" class="flex h-10 w-full items-center justify-between gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-l |
| fcastro-sesion | PASS | fcastro | modo=MODO REAL chip=2026-11 Noviembre |
| fcastro-menu | PASS | fcastro | links=20 /,/catalogos/monedas,/catalogos/unidades,/catalogos/familias,/catalogos/temporadas,/catalogos/bancos,/catalogos/centros-costo,/catalogos/elementos-costo,/catalogos/areas-negocio,/catalogos/conceptos-flujo,/catalogos/codigos-financieros,/catalogos/tipos-documento,/catalogos/plan-cuentas,/catalogos/factor-honorarios,/catalogos/indicadores-bc,/catalogos/proveedores,/catalogos/productores,/catalogos/contratista |
| fcastro-read-/catalogos/monedas | PASS | fcastro | http://localhost:5174/catalogos/monedas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/unidades | PASS | fcastro | http://localhost:5174/catalogos/unidades ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/familias | PASS | fcastro | http://localhost:5174/catalogos/familias ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/temporadas | PASS | fcastro | http://localhost:5174/catalogos/temporadas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/bancos | PASS | fcastro | http://localhost:5174/catalogos/bancos ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/centros-costo | PASS | fcastro | http://localhost:5174/catalogos/centros-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/elementos-costo | PASS | fcastro | http://localhost:5174/catalogos/elementos-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/areas-negocio | PASS | fcastro | http://localhost:5174/catalogos/areas-negocio ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/conceptos-flujo | PASS | fcastro | http://localhost:5174/catalogos/conceptos-flujo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/codigos-financieros | PASS | fcastro | http://localhost:5174/catalogos/codigos-financieros ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/tipos-documento | PASS | fcastro | http://localhost:5174/catalogos/tipos-documento ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/plan-cuentas | PASS | fcastro | http://localhost:5174/catalogos/plan-cuentas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/factor-honorarios | PASS | fcastro | http://localhost:5174/catalogos/factor-honorarios ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/indicadores-bc | PASS | fcastro | http://localhost:5174/catalogos/indicadores-bc ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/proveedores | PASS | fcastro | http://localhost:5174/catalogos/proveedores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/productores | PASS | fcastro | http://localhost:5174/catalogos/productores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/contratista | PASS | fcastro | http://localhost:5174/catalogos/contratista ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-read-/catalogos/activo-fijo | PASS | fcastro | http://localhost:5174/catalogos/activo-fijo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| fcastro-bandeja | BLOCKED | fcastro | Sin OC en bandeja (depende de Elena). ALMAHUE ERP
Panel operativo
Parametrización
!
Monedas
Unidades de medida
Familias y subfamilias
Temporadas
Bancos
!
Centros de costo
Element |
| vdiaz-sesion | PASS | vdiaz | modo=MODO REAL chip=2026-11 Noviembre |
| vdiaz-menu | PASS | vdiaz | links=20 /,/catalogos/monedas,/catalogos/unidades,/catalogos/familias,/catalogos/temporadas,/catalogos/bancos,/catalogos/centros-costo,/catalogos/elementos-costo,/catalogos/areas-negocio,/catalogos/conceptos-flujo,/catalogos/codigos-financieros,/catalogos/tipos-documento,/catalogos/plan-cuentas,/catalogos/factor-honorarios,/catalogos/indicadores-bc,/catalogos/proveedores,/catalogos/productores,/catalogos/contratista |
| vdiaz-read-/catalogos/monedas | PASS | vdiaz | http://localhost:5174/catalogos/monedas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/unidades | PASS | vdiaz | http://localhost:5174/catalogos/unidades ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/familias | PASS | vdiaz | http://localhost:5174/catalogos/familias ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/temporadas | PASS | vdiaz | http://localhost:5174/catalogos/temporadas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/bancos | PASS | vdiaz | http://localhost:5174/catalogos/bancos ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/centros-costo | PASS | vdiaz | http://localhost:5174/catalogos/centros-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/elementos-costo | PASS | vdiaz | http://localhost:5174/catalogos/elementos-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/areas-negocio | PASS | vdiaz | http://localhost:5174/catalogos/areas-negocio ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/conceptos-flujo | PASS | vdiaz | http://localhost:5174/catalogos/conceptos-flujo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/codigos-financieros | PASS | vdiaz | http://localhost:5174/catalogos/codigos-financieros ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/tipos-documento | PASS | vdiaz | http://localhost:5174/catalogos/tipos-documento ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/plan-cuentas | PASS | vdiaz | http://localhost:5174/catalogos/plan-cuentas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/factor-honorarios | PASS | vdiaz | http://localhost:5174/catalogos/factor-honorarios ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/indicadores-bc | PASS | vdiaz | http://localhost:5174/catalogos/indicadores-bc ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/proveedores | PASS | vdiaz | http://localhost:5174/catalogos/proveedores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/productores | PASS | vdiaz | http://localhost:5174/catalogos/productores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/contratista | PASS | vdiaz | http://localhost:5174/catalogos/contratista ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-read-/catalogos/activo-fijo | PASS | vdiaz | http://localhost:5174/catalogos/activo-fijo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| vdiaz-SESSION | BLOCKED | vdiaz | locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('button[aria-haspopup="listbox"]').filter({ hasText: /Buscar cliente/i }).first()
    - locator resolved to <button type="button" aria-expanded="false" aria-controls="_r_0_" aria-haspopup="listbox" class="flex h-10 w-full items-center justify-between gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-lef |
| hsaez-sesion | PASS | hsaez | modo=MODO REAL chip=2026-11 Noviembre |
| hsaez-menu | BLOCKED | hsaez | links=2 /,/mis-solicitudes |
| hsaez-rbac-oc | PASS | hsaez | http://localhost:5174/ |
| hsaez-maestro | BLOCKED | hsaez | http://localhost:5174/insumos/maestro |
| hsaez-movimientos | BLOCKED | hsaez | http://localhost:5174/insumos/movimientos |
| pmendez-sesion | PASS | pmendez | modo=MODO REAL chip=2026-11 Noviembre |
| pmendez-menu | PASS | pmendez | links=3 /,/catalogos/contratista,/mis-solicitudes |
| pmendez-read-/catalogos/contratista | PASS | pmendez | http://localhost:5174/catalogos/contratista ALMAHUE ERP Panel operativo Parametrización Contratista Contratistas P Paula Mendez ALMAHUE EXPORT SPA Mis solicitude |
| pmendez-ingreso | PASS | pmendez | http://localhost:5174/contratistas/ingreso-diario |
| pmendez-ingreso-alta | BLOCKED | pmendez | Cargando sesión… |
| isoto-sesion | PASS | isoto | modo=MODO REAL chip=2026-11 Noviembre |
| isoto-menu | BLOCKED | isoto | links=2 /,/mis-solicitudes |
| isoto-cartolas | BLOCKED | isoto | http://localhost:5174/tesoreria/cartolas |
| isoto-pagos | BLOCKED | isoto | http://localhost:5174/tesoreria/pagos |
| isoto-flujo | BLOCKED | isoto | http://localhost:5174/tesoreria/flujo-caja |
| nbravo-sesion | PASS | nbravo | modo=MODO REAL chip=2026-11 Noviembre |
| nbravo-menu | PASS | nbravo | links=20 /,/catalogos/monedas,/catalogos/unidades,/catalogos/familias,/catalogos/temporadas,/catalogos/bancos,/catalogos/centros-costo,/catalogos/elementos-costo,/catalogos/areas-negocio,/catalogos/conceptos-flujo,/catalogos/codigos-financieros,/catalogos/tipos-documento,/catalogos/plan-cuentas,/catalogos/factor-honorarios,/catalogos/indicadores-bc,/catalogos/proveedores,/catalogos/productores,/catalogos/contratista |
| nbravo-read-/catalogos/monedas | PASS | nbravo | http://localhost:5174/catalogos/monedas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/unidades | PASS | nbravo | http://localhost:5174/catalogos/unidades ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/familias | PASS | nbravo | http://localhost:5174/catalogos/familias ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/temporadas | PASS | nbravo | http://localhost:5174/catalogos/temporadas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/bancos | PASS | nbravo | http://localhost:5174/catalogos/bancos ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/centros-costo | PASS | nbravo | http://localhost:5174/catalogos/centros-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/elementos-costo | PASS | nbravo | http://localhost:5174/catalogos/elementos-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/areas-negocio | PASS | nbravo | http://localhost:5174/catalogos/areas-negocio ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/conceptos-flujo | PASS | nbravo | http://localhost:5174/catalogos/conceptos-flujo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/codigos-financieros | PASS | nbravo | http://localhost:5174/catalogos/codigos-financieros ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/tipos-documento | PASS | nbravo | http://localhost:5174/catalogos/tipos-documento ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/plan-cuentas | PASS | nbravo | http://localhost:5174/catalogos/plan-cuentas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/factor-honorarios | PASS | nbravo | http://localhost:5174/catalogos/factor-honorarios ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/indicadores-bc | PASS | nbravo | http://localhost:5174/catalogos/indicadores-bc ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/proveedores | PASS | nbravo | http://localhost:5174/catalogos/proveedores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/productores | PASS | nbravo | http://localhost:5174/catalogos/productores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/contratista | PASS | nbravo | http://localhost:5174/catalogos/contratista ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-read-/catalogos/activo-fijo | PASS | nbravo | http://localhost:5174/catalogos/activo-fijo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| nbravo-bandeja | BLOCKED | nbravo | http://localhost:5174/compras/aprobaciones |
| phenriquez-sesion | PASS | phenriquez | modo=MODO REAL chip=2026-11 Noviembre |
| phenriquez-menu | BLOCKED | phenriquez | links=2 /,/mis-solicitudes |
| phenriquez-periodo-2026-11 | FAIL | phenriquez | http://localhost:5174/contabilidad/periodos |
| iperez-sesion | PASS | iperez | modo=MODO REAL chip=2026-11 Noviembre |
| iperez-menu | PASS | iperez | links=20 /,/catalogos/monedas,/catalogos/unidades,/catalogos/familias,/catalogos/temporadas,/catalogos/bancos,/catalogos/centros-costo,/catalogos/elementos-costo,/catalogos/areas-negocio,/catalogos/conceptos-flujo,/catalogos/codigos-financieros,/catalogos/tipos-documento,/catalogos/plan-cuentas,/catalogos/factor-honorarios,/catalogos/indicadores-bc,/catalogos/proveedores,/catalogos/productores,/catalogos/contratista |
| iperez-read-/catalogos/monedas | PASS | iperez | http://localhost:5174/catalogos/monedas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/unidades | PASS | iperez | http://localhost:5174/catalogos/unidades ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/familias | PASS | iperez | http://localhost:5174/catalogos/familias ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/temporadas | PASS | iperez | http://localhost:5174/catalogos/temporadas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/bancos | PASS | iperez | http://localhost:5174/catalogos/bancos ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/centros-costo | PASS | iperez | http://localhost:5174/catalogos/centros-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/elementos-costo | PASS | iperez | http://localhost:5174/catalogos/elementos-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/areas-negocio | PASS | iperez | http://localhost:5174/catalogos/areas-negocio ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/conceptos-flujo | PASS | iperez | http://localhost:5174/catalogos/conceptos-flujo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/codigos-financieros | PASS | iperez | http://localhost:5174/catalogos/codigos-financieros ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/tipos-documento | PASS | iperez | http://localhost:5174/catalogos/tipos-documento ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/plan-cuentas | PASS | iperez | http://localhost:5174/catalogos/plan-cuentas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/factor-honorarios | PASS | iperez | http://localhost:5174/catalogos/factor-honorarios ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/indicadores-bc | PASS | iperez | http://localhost:5174/catalogos/indicadores-bc ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/proveedores | PASS | iperez | http://localhost:5174/catalogos/proveedores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/productores | PASS | iperez | http://localhost:5174/catalogos/productores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/contratista | PASS | iperez | http://localhost:5174/catalogos/contratista ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-read-/catalogos/activo-fijo | PASS | iperez | http://localhost:5174/catalogos/activo-fijo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| iperez-SESSION | BLOCKED | iperez | locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('button[aria-haspopup="listbox"]').filter({ hasText: /Buscar proveedor/i }).first()
    - locator resolved to <button type="button" aria-expanded="false" aria-controls="_r_0_" aria-haspopup="listbox" class="flex h-10 w-full items-center justify-between gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-l |
| mrios-sesion | PASS | mrios | modo=MODO REAL chip=2026-11 Noviembre |
| mrios-menu | PASS | mrios | links=20 /,/catalogos/monedas,/catalogos/unidades,/catalogos/familias,/catalogos/temporadas,/catalogos/bancos,/catalogos/centros-costo,/catalogos/elementos-costo,/catalogos/areas-negocio,/catalogos/conceptos-flujo,/catalogos/codigos-financieros,/catalogos/tipos-documento,/catalogos/plan-cuentas,/catalogos/factor-honorarios,/catalogos/indicadores-bc,/catalogos/proveedores,/catalogos/productores,/catalogos/contratista |
| mrios-read-/catalogos/monedas | PASS | mrios | http://localhost:5174/catalogos/monedas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/unidades | PASS | mrios | http://localhost:5174/catalogos/unidades ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/familias | PASS | mrios | http://localhost:5174/catalogos/familias ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/temporadas | PASS | mrios | http://localhost:5174/catalogos/temporadas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/bancos | PASS | mrios | http://localhost:5174/catalogos/bancos ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/centros-costo | PASS | mrios | http://localhost:5174/catalogos/centros-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/elementos-costo | PASS | mrios | http://localhost:5174/catalogos/elementos-costo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/areas-negocio | PASS | mrios | http://localhost:5174/catalogos/areas-negocio ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/conceptos-flujo | PASS | mrios | http://localhost:5174/catalogos/conceptos-flujo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/codigos-financieros | PASS | mrios | http://localhost:5174/catalogos/codigos-financieros ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/tipos-documento | PASS | mrios | http://localhost:5174/catalogos/tipos-documento ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/plan-cuentas | PASS | mrios | http://localhost:5174/catalogos/plan-cuentas ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/factor-honorarios | PASS | mrios | http://localhost:5174/catalogos/factor-honorarios ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/indicadores-bc | PASS | mrios | http://localhost:5174/catalogos/indicadores-bc ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/proveedores | PASS | mrios | http://localhost:5174/catalogos/proveedores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/productores | PASS | mrios | http://localhost:5174/catalogos/productores ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/contratista | PASS | mrios | http://localhost:5174/catalogos/contratista ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-read-/catalogos/activo-fijo | PASS | mrios | http://localhost:5174/catalogos/activo-fijo ALMAHUE ERP Panel operativo Parametrización ! Monedas Unidades de medida Familias y subfamilias Temporadas Bancos ! Cent |
| mrios-ov | BLOCKED | mrios | http://localhost:5174/comercial/ordenes-venta/nueva |
| mrios-no-emit-33 | PASS | mrios | No se emite 33/34/52/56/61 (sin CAF nacional) |
| onunez-sesion | PASS | onunez | modo=MODO REAL chip=2026-11 Noviembre |
| onunez-menu | PASS | onunez | links=3 /,/catalogos/contratista,/mis-solicitudes |
| onunez-read-/catalogos/contratista | PASS | onunez | http://localhost:5174/catalogos/contratista ALMAHUE ERP Panel operativo Parametrización Contratista Contratistas O Oscar Nunez ALM SERVICES SPA Mis solicitudes C |
| bmolina-sesion | PASS | bmolina | modo=MODO REAL chip=2026-11 Noviembre |
| bmolina-menu | BLOCKED | bmolina | links=2 /,/mis-solicitudes |
| lcampos-sesion | PASS | lcampos | modo=MODO REAL chip=2026-11 Noviembre |
| lcampos-menu | BLOCKED | lcampos | links=2 /,/mis-solicitudes |
| slagos-sesion | PASS | slagos | modo=MODO REAL chip=2026-11 Noviembre |
| slagos-bandeja | BLOCKED | slagos | http://localhost:5174/compras/aprobaciones |

## Criterio

- FAIL: bug de producto o sesion en periodo/demo incorrecto cuando el dato ya existe.
- BLOCKED: wizard incompleto, bandeja vacia porque no nacio el documento, file picker cartola, CAF nacional.
- Deuda conocida (no FAIL): cadena solo OC, recepcion OC no mueve stock, cobranza R4-18, H9 SMTP.

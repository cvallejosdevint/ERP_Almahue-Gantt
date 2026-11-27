# Convencion UI: cierre de mes y VºBº de reapertura

Documento corto para producto, QA y front. Complementa `reapertura-modulo-vb-pin-2026-11-24/` (reglas de negocio y API).

## Nombres visibles

| Antes (deuda) | Hoy |
|---------------|-----|
| Cierre de bodega | **Cierre de mes** (Insumos / Bodega) |
| Traspaso contable y cierre de mes | **Cierre de mes** (Contratistas) |
| Traspaso contable (depreciacion) | **Cierre de mes** (Activo fijo) |
| VºBº de reversa | **VºBº y reapertura** (Administracion) |

Claves de rol en BD pueden seguir con alias: `Contratistas · Traspaso y cierre`, `Insumos / Bodega · Cierre de bodega` se resuelven a `… · Cierre de mes` via `PANTALLA_ALIASES`.

Rutas: `/insumos/cierre`, `/contratistas/traspaso`, `/activo-fijo/traspaso`, `/admin/vb-reversa`.

## Pantalla de cierre de mes (modulos con centralizacion mensual)

Patron compartido en `ERP/erp_front/src/features/cierre-mes/`:

1. **PageHeader**: titulo `Cierre de mes`, migas `Modulo > Cierre de mes`, subtitulo por modulo (`CIERRE_MES_SUBTITULOS`).
2. **Acciones** (`CierreMesHeaderActions`): a la derecha, en orden: export Excel (`outline`) si aplica, **Reabrir mes** (`outline`, solo si aplica), **Cerrar mes** (`primary`) o **Mes cerrado** deshabilitado. Contratistas: **Re-centralizar** cuando hay reversa autorizada en edicion.
3. **Estado del mes**: bloque colapsable con KPI (modulo abierto/cerrado, periodo contable, asiento).
4. **Secciones**: tabs (`CierreMesSeccionTabs`) en lugar de filas sueltas de botones (Insumos: Resumen, Movimientos, Cuentas, Historico).
5. **Modales**: titulo `Cerrar mes · YYYY-MM` / `Reabrir mes · YYYY-MM`; pie `Cancelar` + `Confirmar cierre` o `Confirmar reapertura` (Contratistas paso 2: `Cerrar y contabilizar`).

Avisos de bloqueo sin banner de color: `CierreMesAvisoBloqueo` (cuentas faltantes, sin permiso de reapertura).

## Administracion > VºBº y reapertura

**No** usa organigrama ni escalas. Cuatro designados por empresa (reapertura):

| Designado | Uso |
|-----------|-----|
| 1º VºBº Contratistas | Reversa de proforma (1er paso) y **reapertura** del modulo Contratistas (misma persona) |
| 2º VºBº Contabilidad | Reversa de proforma (2do paso) |
| VB reapertura Insumos | Reapertura del cierre de mes Insumos |
| VB reapertura Activo fijo | Reapertura del traspaso de depreciacion del mes |

Pantalla: `VbReversaParamPage` + API `GET/PUT vb-reversa-param`. Campos Prisma `vbReaperturaInsumosUsuarioId`, `vbReaperturaActivoFijoUsuarioId`.

Panel operativo: parametros-faltantes enlaza a `/admin/vb-reversa` si falta algun designado.

## Reapertura de modulo (CU-11)

Cadena en tres pasos. Estados en `SolicitudReaperturaModulo`: `PENDIENTE`, `VB_JEFATURA` (legacy), `PENDIENTE_EJECUCION`, `EJECUTADA`, `RECHAZADA`.

### 1. Solicitud (operador)

- **UI**: **Solicitar reapertura** si el modulo esta cerrado, contable abierto, sin tramite activo y el usuario no es jefatura ni contabilidad designada.
- **API**: `POST reapertura-modulo/solicitud` (motivo min. 5).
- Notifica a la **jefatura del modulo** (1º VB contratistas / VB insumos / VB activo fijo).

### 2. Primer VB (jefatura del modulo)

- **UI**: **Realizar reapertura** (sin PIN). Solo si hay solicitud `PENDIENTE`.
- **API**: `POST reapertura-modulo/vb-jefatura` (`solicitudId`, motivo).
- El modulo **sigue cerrado**. Pasa a `PENDIENTE_EJECUCION` y notifica a **contabilidad** (`vbReversaContabilidadUsuarioId`).

### 3. Ejecucion (contabilidad)

- **UI**: **Abrir modulo** (motivo + PIN). Solo con solicitud en cola.
- **API**: `POST reapertura-modulo/ejecutar` (delega a `reabrirCierre` / `reabrirCierreBodega` / `reabrirTraspaso`).
- **Gate**: `POST .../reabrir` directo queda bloqueado para usuarios normales; bypass solo `admin:write` / superadmin.
- Periodo contable del mismo codigo debe estar **ABIERTO**.

### Rechazo

- `POST reapertura-modulo/rechazar`: jefatura si `PENDIENTE`; contabilidad si `PENDIENTE_EJECUCION`.

### Distinto de reversa (#16)

Corregir una proforma del mes cerrado sigue por `SolicitudReversaEdicion`, sin reabrir todo el modulo.

Si el mes esta cerrado y el usuario no tiene rol en la cadena: `CIERRE_MES_COPY.avisoSinReapertura` y enlace **Administrar VºBº** con `admin:read`.

## Referencia de codigo

| Pieza | Ruta |
|-------|------|
| Copy canonico | `erp_front/src/features/cierre-mes/cierre-mes-copy.ts` |
| Copy Admin VB | `erp_front/src/features/admin/vb-admin-copy.ts` |
| Insumos cierre | `erp_front/src/features/insumos/CierreBodegaPage.tsx` |
| Contratistas cierre | `erp_front/.../ContratistasPages.tsx` (`TraspasoContratistasPage`) |
| Cadena reapertura | `erp_back/.../solicitud-reapertura-modulo.service.ts`, `reapertura-modulo.controller.ts` |
| Gate RBAC | `erp_back/src/auth/vb-reapertura.util.ts` |
| Modales jefatura / conta | `CierreMesVbJefaturaModal.tsx`, `CierreMesEjecutarReaperturaModal.tsx` |

## Checklist rapido (local)

1. Admin: designados modulo + contabilidad en VºBº y reapertura.
2. Cerrar mes Insumos y/o Contratistas; ver **Mes cerrado** y asiento.
3. Operador: **Solicitar reapertura**; jefatura: **Realizar reapertura** (sin PIN); contabilidad: **Abrir modulo** (PIN).
4. Usuario ajeno a la cadena: solo aviso; admin ve enlace VºBº o bypass directo.
5. Periodo contable cerrado: no reapertura hasta abrir en Contabilidad > Periodos.
6. Reversa de proforma: flujo doble VB sin usar Reabrir mes del header.
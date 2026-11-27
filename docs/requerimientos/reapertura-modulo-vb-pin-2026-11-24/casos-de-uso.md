# Reapertura de modulo (Contratistas e Insumos) - VB + PIN

Paquete derivado del item **#16** sala **18/11/2026**, acotado por decision de PM **24/11/2026**.

Convencion de nombres, layout de pantalla y Admin VºBº (implementacion nov 2025): [`convencion-ui-cierre-mes-vb-2026-11-25.md`](../convencion-ui-cierre-mes-vb-2026-11-25.md).

## Fuentes

| Fuente | Uso |
|--------|-----|
| `docs/reuniones/transcripciones/transcripcion-2026-11-18-reunion.md` | `[07:35]` a `[11:58]`, `[33:54]` a `[47:52]` |
| `docs/requerimientos/ajustes-sala-2026-11-18/casos-de-uso.md` | CU-10 a CU-14 (referencia completa sala) |
| Decision PM 24/11 | Boton + modal motivo + PIN; solo designados VB reapertura; tercer designado **Insumos** en Admin |

## Alcance de esta entrega (ola 1)

Incluye:

- Boton **Reabrir periodo** en cierre **Contratistas** e **Insumos** cuando el modulo esta cerrado.
- Modal con **motivo** (min. 5 caracteres) y **PIN** (4 digitos, mismo patron que aprobaciones).
- Solo puede ejecutar quien este designado en Admin (ver CU-02 y CU-03).
- Mantener gate: si el **periodo contable** del mismo codigo esta `CERRADO`, el API responde error y la UI mueve a Contabilidad primero.
- Auditoria / evento `REABRIR` existente se conserva; se agrega registro de uso de PIN.

Fuera de esta ola (fase 2, sin bloquear ola 1):

- ~~Boton **Solicitar reapertura** para usuarios mortales (`[35:15]`)~~ **Implementado 25/11**: solicitud + notificacion al designado; ejecucion sigue con Reabrir mes + PIN.
- Doble VB con Contabilidad como ejecutor separado (`[37:26]` a `[38:15]`).
- Notificaciones a contabilidad al re-cerrar (`[46:05]`).
- Icono modificaciones post-cierre (`[47:23]`).
- Actualizar asiento de cierre in situ al re-cerrar (`[36:43]`; hoy el codigo **anula** y crea otro al cerrar de nuevo).

## Choque con #16 del 27/10 (reversa de proforma)

No se anula. Siguen dos caminos:

1. **Corregir** una proforma ya incluida en el cierre: solicitud de reversa / modificacion, dos VB reversa, **sin** reabrir el modulo.
2. **Ingresar** proformas o movimientos **nuevos** de un mes ya cerrado en el modulo: este paquete (reabrir con VB + PIN).

## CU-01. Parametrizacion: tercer designado VB reapertura Insumos

- **Quien:** Admin empresa (MJ en sala usa administradores marcados `[34:49]`).
- **Donde:** `Admin > VºBº de reversa`; transcripcion `[11:04]` insumos; PM 24/11 confirma tercer campo **Insumos**.
- **Que pasa:** Hoy hay dos designados (1º Contratistas reversa, 2º Contabilidad reversa). Falta quien puede **reabrir el modulo Insumos** con PIN.
- **Documento:** pantalla `VbReversaParamPage`, API `GET/PUT vb-reversa-param`, tabla `Empresa`.
- **Entrada:** usuario activo elegido para VB reapertura Insumos.
- **Salida:** campo persistido `vbReaperturaInsumosUsuarioId` (+ nombre/email en lectura).
- **Debe quedar:** tercer combo en la misma pantalla; parametros-faltantes avisa si falta designar (opcional, alineado a los dos VB reversa).

## CU-02. VB reapertura Contratistas (sin campo nuevo)

- **Quien:** MJ: jefe contratistas interviene en reapertura pero contabilidad controla el mes (`[37:42]` a `[38:15]`). PM ola 1: el **1º VB Contratistas** ya designado para reversa es quien puede **reabrir Contratistas** con PIN (misma persona, distinta accion).
- **Donde:** `vbReversaContratistasUsuarioId` existente.
- **Que pasa:** Usuario con permiso generico `reopen` ya podia llamar API; se **reemplaza** el gate por identidad designada (+ admin empresa / superadmin).
- **Entrada:** sesion del designado o admin.
- **Salida:** autorizacion para abrir modal Reabrir en Traspaso.
- **Debe quedar:** si no es designado ni admin, el boton no se muestra (o deshabilitado con hint).

## CU-03. Reabrir Contratistas: boton, motivo y PIN

- **Quien:** Designado CU-02 o admin.
- **Donde:** `Contratistas > Traspaso contable y cierre del mes`; transcripcion `[09:00]`, `[10:45]` (estado aparte; en ola 1 el boton vive en la pantalla de traspaso cuando `cerrado`).
- **Que pasa:** Periodo de contratistas cerrado (rojo). Pulsa **Reabrir periodo**, completa motivo y PIN. El modulo queda abierto para **nuevos ingresos y proformas** del periodo.
- **Documento:** `POST contratistas/traspaso-cierre/:periodo/reabrir`.
- **Entrada:** `motivo`, `pin`.
- **Salida:** `cerrado: false`; evento `REABRIR`; si habia asiento de cierre, reversa contable (comportamiento actual).
- **Debe quedar:** PIN obligatorio y validado con `assertPinAprobacion`; motivo min 5; toast de exito y refresco de estado.

## CU-04. Reabrir Insumos (cierre bodega): boton, motivo y PIN

- **Quien:** Designado CU-01 o admin.
- **Donde:** `Insumos > Cierre de bodega`; transcripcion `[11:57]`, `[39:29]`.
- **Que pasa:** Igual que CU-03 para `CierreBodega` cerrado.
- **Documento:** `POST insumos/cierre-bodega/:periodo/reabrir`.
- **Entrada:** `motivo`, `pin`.
- **Salida:** modulo abierto; evento `REABRIR`; movimientos nuevos permitidos en el periodo.
- **Debe quedar:** paridad visual con Contratistas (modal, `AprobacionPinBloque` o equivalente).

## CU-05. Periodo contable cerrado bloquea reapertura de modulo

- **Quien:** Cualquier designado.
- **Donde:** `[44:43]` a `[45:12]`.
- **Que pasa:** Si contabilidad cerro el mes, no basta reabrir contratistas o insumos.
- **Entrada:** periodo con `PeriodoContable.estado = CERRADO`.
- **Salida:** HTTP 409 con mensaje existente; UI explica abrir primero en Contabilidad > Periodos.
- **Debe quedar:** sin cambio de regla; solo mensaje claro en modal si el POST falla.

## CU-06. Usuario no designado no ejecuta reapertura

- **Quien:** Operador sin designacion.
- **Donde:** PM 24/11 (sustituye permiso amplio `contratistas:close` / insumos equivalente para este POST).
- **Que pasa:** Intenta API o no ve boton.
- **Salida:** 403 Forbidden.
- **Debe quedar:** admin y superadmin pueden reabrir (mantenimiento).

## CU-07. Distincion UI: no confundir con solicitud reversa proforma

- **Quien:** Operador contratistas.
- **Donde:** Traspaso vs bandeja solicitud reversa.
- **Que pasa:** Reabrir modulo no es "solicitar reversa" de un folio (`SolicitudReversaEdicion`).
- **Debe quedar:** etiquetas distintas: **Reabrir periodo (modulo)** vs flujo modificacion proforma.

## Tabla resumen

| CU | Item Excel 18/11 | CU ajustes-sala |
|----|------------------|-----------------|
| CU-01 | #16 (parte insumos) | CU-10 / CU-11 |
| CU-02 | #16 | CU-11 (acotado) |
| CU-03 | #16 | CU-10, CU-13 parcial |
| CU-04 | #16 | CU-10 |
| CU-05 | #19 | CU-13 |
| CU-06 | #17 | CU-11 |
| CU-07 | - | limite vs #16 27/10 |

**Total: 7 casos de uso (ola 1).**
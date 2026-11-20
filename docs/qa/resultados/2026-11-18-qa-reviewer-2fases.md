# Reviewer campana 2 fases (2026-11-18)

Veredicto: **listo con salvedades de entorno**. No hay FAIL de producto en lo corrido. No se cerro emision 110.

## Clasificacion

| Hallazgo | Clase |
|---|---|
| Guardar OC/OV disabled | entorno / automatizacion (periodo 2026-08 vs 18/11, COMEX incompleto) |
| Overlay Nuevo usuario | entorno UI |
| Libro vacio vs GID 17/11 | entorno (reset borra ERP; portal GoSocket intacto) |
| Cargando sesion en mayor/ER | entorno (no esperar red) |
| CAF nacional | deuda conocida CU-62 / BIL-007 - SKIP correcto |
| Stub | no aplica (sandbox) |
| workflows-admin, cadena OV, SMTP, #9 #15 #21-23 #26 | deuda conocida, fuera o En QA |

## Que si quedo

- Stack local y holding sembrado (BillerId en Admin Empresas del seed).
- Gateway sandbox, no stub.
- Login operadores EXPORT.
- RBAC bodega vs OC.
- Ingreso diario CTR abre.
- Corte: no emitir nacionales.

## Retest IDs

F1-oc-nueva, F2-ov-export, F2-110-ok, F2-112 sobre folio nuevo, F2-33-intento (rechazo CAF esperado).

Sin JWT.

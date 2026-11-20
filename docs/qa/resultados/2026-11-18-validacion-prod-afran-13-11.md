# Validacion prod AFRAN 13/11 (sin fix)

**Fecha:** 2026-11-18. **Host:** `http://45.7.229.46/almahue-erp/` (post deploy + 9 migraciones).
**Cuenta de la sala:** no existe username `AFRAN`. En prod la cuenta es Francisca Vasquez, `fca.vasquez@almahuexport.cl`, username `FVASQUEZ`, rol `ANALISTA_CONTABLE`, activa.
**Metodo:** lectura BD + API con admin. No se parcheo codigo. El POST de modificacion devolvio 409 (no escribio solicitud).

## 1. Solicitar modificacion de proforma con periodo contratista cerrado

Sala: Fran [12:19] / [12:57] "Esta cerrado"; MJ [14:05] "el periodo contratista esta cerrado". El flujo pedido era: Fran solicita y MJ aprueba.

**Sigue ocurriendo.** Cierres CTR en EMP-1: `2026-10` y `2026-11` ambos `cerrado=true`.

| Proforma | Periodo | HTTP | Mensaje |
|---|---|---|---|
| PF-00004 | 2026-10 | 409 | El periodo de Contratistas 2026-10 esta cerrado. Solicite la reversa con motivo y los dos VºBº... |
| PF-00001 | 2026-11 | 409 | El periodo de Contratistas 2026-11 esta cerrado. ... |

El candado vive en `assertPeriodoOperable` al **solicitar** la modificacion. No hay bypass para "pedir cambio y que apruebe la jefatura" con el periodo CTR cerrado. El periodo contable 2026-11 aparece ABIERTO en el chip; el que bloquea es el cierre de Contratistas.

## 2. Entrar a orden de aplicacion con la cuenta de Fran

Sala [23:25]: no pudieron entrar con Fran y siguieron desde admin.

- Login de Francisca con clave demo: **401** Credenciales invalidas (no se recorrio su sesion).
- En BD el rol `ANALISTA_CONTABLE` ya trae `insumos:read` e `insumos:write`. Si entra con su clave real, el rol **si** cubre Insumos / OA.
- Como admin, `GET /insumos/ordenes-aplicacion` = **200** (hay OA-2026-0003 y otras). El modulo existe en el servidor; el hueco del 13/11 fue la sesion de Fran, no que OA no estuviera desplegada.

## 3. Cambio de rol no aplica hasta re-login

Sala [16:26] [19:13]: hay que cerrar sesion y volver a entrar.

**Sigue igual (diseno JWT):** los permisos van en el token al login. No hay refresco en caliente. No es un fallo de este deploy; va a repetirse cada vez que se cambie el rol sin re-login.

## Conclusión

Tras el deploy de hoy, el error de **modificacion de proforma en periodo CTR cerrado no se fue**. El de **OA** no se pudo probar con la clave de Fran; el rol actual ya incluye insumos. El de **rol/JWT** sigue pidiendo re-login.

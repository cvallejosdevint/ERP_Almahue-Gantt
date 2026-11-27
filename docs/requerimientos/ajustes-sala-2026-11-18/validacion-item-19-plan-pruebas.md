# Validacion plan de pruebas - Item #19 / CU-13

Fecha: 2026-11-25. Agente QA Composer.

| Campo | Valor |
|---|---|
| Item sala | #19 |
| Caso de uso | CU-13 |
| Prueba agregada | P-13 (+ limite P-26; acota P-25) |
| Fuentes | `casos-de-uso.md` (CU-13), `plan-pruebas.md` (P-13, P-26), `plan-integracion.md`, `contraste-codigo.md`, `resultados-pruebas.md` |
| Transcripcion | Mari [35:46]-[37:23], [44:25]-[45:58] (18/11/2026) |

## Resumen del caso (sala)

Noviembre (o el mes) ya centralizo contratistas. Faltan proformas de ese mes. Se reapertura el modulo (CU-10 / CU-11), se ingresan movimientos **nuevos**. Al volver a cerrar, el asiento de centralizacion de contratistas **se actualiza** con lo nuevo [36:43]. No es el #16 del 27/10 (corregir una linea ya centralizada sin reabrir).

Si el **periodo contable** del mismo mes tambien esta **CERRADO**:

1. Abrir periodo contable.
2. Abrir modulo (contratistas o insumos).
3. Ingresar proformas / movimientos faltantes.
4. Cerrar modulo (centralizar de nuevo).
5. Recalcular saldos al periodo siguiente [45:30].
6. Cerrar periodo contable [45:54].

Orden inverso al cierre: del que se cerro ultimo al que se cerro primero [44:43].

## Contraste con `plan-pruebas.md`

| ID plan | Rol | Este documento |
|---|---|---|
| P-13 | Limite en corrida compartida: **no** ejecutar el ciclo; anotar hueco | P-19-01 a P-19-06 (lectura UI/API/codigo sin destruir datos) |
| P-26 | No llamar `reabrirCierre`; anular asiento no acredita "actualizar" | P-19-04, P-19-05 |
| P-25 | #16 (linea) no acredita reapertura 18/11 | P-19-06 |
| - | Corrida **futura** post-implementacion CU-13 | P-19-07 a P-19-10 (solo periodo desechable) |

Pasa solo la columna **Resultado esperado (sala)**. Un `200` de `reabrirCierre`, un asiento nuevo al re-cerrar o un `recentralizar` del #16 **no** acreditan CU-13.

## Armado comun

- Empresa: **ALMAHUE EXPORT SPA** (`EMP-EXPORT`). Front `http://localhost:5174`. API `http://localhost:3001/api/v1`. Header `x-empresa-id: EMP-EXPORT`.
- Operadores holding (seed `seed:qa-holding`): Natalia Bravo (jefatura / contabilidad aprox.), Paula Mendez (contratistas), Hugo Saez (insumos / bodega). PIN segun seed QA. Clave tipica `demo123`, modo **real**.
- Playwright: ventana completa; no achicar viewport (`almahue-playwright`).
- **Corrida compartida (hoy):** no cerrar ni reabrir mes contable, no `traspasoCierre`, no `reabrirCierre`, no `abrirPeriodoContable` sobre un periodo `CERRADO` operativo (p. ej. noviembre en uso).
- **Corrida futura:** solo periodo **desechable** (ej. un mes de prueba en copia de BD), nunca el mes operativo del holding.

## Estado ACTUAL esperado (codigo local)

| Tema | Sala (CU-13) | Hoy (ACTUAL) | Veredicto corrida compartida |
|---|---|---|---|
| Abrir contable si `CERRADO` | Se abre para el ciclo | `POST .../periodos-contables/:id/abrir` responde 400: *Un periodo cerrado no se reabre. El ajuste se pide en Contabilidad > Reversas...* (#16) | Falla producto (anotar en P-19-02) |
| Abrir modulo con contable cerrado | Orden: primero contable, luego modulo | `POST contratistas/traspaso-cierre/:periodo/reabrir` con contable `CERRADO`: 409 *Primero debe reabrirse el periodo contable* | Falla producto; encaja con orden de candados (P-19-03) |
| Reabrir modulo ejecutado | Tras CU-11 (solicitud + VB + contabilidad) | `reabrirCierre`: permiso + PIN; anula asiento original + reversa; `cerrado=false` | No acredita sala (P-26) |
| Re-cerrar / centralizar | **Mismo** comprobante de cierre actualizado | Nuevo asiento de traspaso; `recentralizar` del #16 es otro camino (#16) | Falla producto (P-19-05) |
| Recalculo periodo siguiente | Atado al re-cierre del modulo | `runCentralizacion` / saldos no atados a este ciclo en codigo | Falla producto (anotar P-19-07 futuro) |
| UI Traspaso con contable cerrado | Camino CU-11 + dos aperturas | Traspaso = centralizar / reversa por folio (#16); sin reapertura de modulo para ingresos nuevos | Falla producto (P-19-01) |

Referencia corrida 18/11: `resultados-pruebas.md` P-13 **Falla** (limite cumplido: no se ejecuto el ciclo). P-26 **Pasa** como limite.

---

## Casos ejecutables

Convencion: **P-19-nn** = item de sala #19 (no confundir con **P-19** del indice = CU-19 notas de cobro).

### P-19-01. UI Traspaso: sin ciclo CU-13 con mes contable cerrado (limite P-13)

| | |
|---|---|
| **Tipo** | UI (Playwright) |
| **Objetivo** | Verificar que la pantalla no ofrece el camino de sala (dos aperturas + ingresos nuevos) y documentar el hueco sin ejecutar cierre. |

**Precondiciones**

- Login Paula o Natalia, `EMP-EXPORT`, sesion en el periodo que use el operador (ej. 2026-11).
- Stack local `db=ok`, front 200.
- No invocar Centralizar, Reabrir ni cierre contable.

**Pasos**

1. Ir a `/contratistas/traspaso`.
2. Leer estado "Cierre contratistas" (Abierto / Cerrado) y botones visibles (Centralizar, solicitud reversa, etc.).
3. Ir a Contabilidad > Periodos contables (o pantalla equivalente) **solo lectura**: anotar si el codigo del mes de sesion esta `ABIERTO` o `CERRADO` (no cambiar estado).
4. Si contable esta `ABIERTO` y contratistas cerrado: anotar que P-19-03 (409) no se puede demostrar en UI sin periodo contable cerrado.

**Esperado (sala)**

- Camino para **adjuntar** proformas faltantes al mes ya centralizado, desacoplado del #16 por folio.
- Si contable y modulo cerrados: mensaje o flujo que indique abrir contable y luego modulo (orden CU-13).

**Esperado (ACTUAL)**

- Traspaso centrado en Centralizar y solicitud atada a proformas (#16).
- Sin boton "solicitar reapertura de modulo" alineado a CU-11 para ingresos nuevos.
- Texto de cierre sin guia de dos aperturas.

**Veredicto hoy:** Falla (hueco anotado; limite de corrida respetado).

**Evidencia:** captura `evidencia/p10-traspaso.png` o nueva `p19-01-traspaso.png`.

---

### P-19-02. API: periodo contable CERRADO no se reabre por `abrir` (#16 vs CU-13)

| | |
|---|---|
| **Tipo** | API (curl / Postman) o lectura de codigo + opcional llamada si existe periodo `CERRADO` de prueba |
| **Objetivo** | Contrastar politica #16 con pedido CU-13 de reabrir contable en el ciclo. |

**Precondiciones**

- JWT de usuario con `contabilidad:write` (Natalia / rol conta holding).
- Conocer `id` de un `PeriodoContable` en estado `CERRADO` **solo si es dato de prueba**. Si no hay ninguno, **no** cerrar noviembre: seguir paso alternativo (b).

**Pasos**

- (a) Si hay periodo `CERRADO` desechable: `POST /api/v1/periodos-contables/{id}/abrir` body `{}`.
- (b) Si no hay: abrir `contabilidad.service.ts` metodo `abrirPeriodoContable` y citar el mensaje de excepcion cuando `estado === 'CERRADO'`.

**Esperado (sala)**

- Contabilidad puede abrir el mes contable como **primer paso** del ciclo CU-13.

**Esperado (ACTUAL)**

- HTTP 400, cuerpo con texto *Un periodo cerrado no se reabre. El ajuste se pide en Contabilidad > Reversas, con dos vistos buenos.*

**Veredicto hoy:** Falla producto (P-19-02). Limite: no usar `abrir` en mes operativo.

**API**

```
POST /api/v1/periodos-contables/:id/abrir
Permiso: contabilidad:write
```

---

### P-19-03. API: `reabrir` contratistas con contable CERRADO (orden de candados)

| | |
|---|---|
| **Tipo** | API (solo si datos desechables) o contraste documentado |
| **Objetivo** | Confirmar que el modulo no reabre sin contable abierto (subpaso de CU-13, no sustituto del ciclo completo). |

**Precondiciones**

- Periodo `YYYY-MM` con `PeriodoCierreContratista.cerrado = true`, `PeriodoContable.estado = CERRADO` en entorno **desechable**.
- **Corrida compartida:** si no hay esos datos, marcar caso **Solo documentacion** leyendo `contratistas.service.ts` `reabrirCierre` (conflict 409).

**Pasos**

1. `POST /api/v1/contratistas/traspaso-cierre/{periodo}/reabrir` body `{ "motivo": "QA CU-13", "pin": "...." }` con JWT autorizado.
2. Registrar codigo HTTP y mensaje.

**Esperado (sala)**

- Tras abrir contable (paso previo del ciclo), el modulo puede reabrirse.

**Esperado (ACTUAL)**

- Con contable aun `CERRADO`: 409 *Primero debe reabrirse el periodo contable {periodo}*.

**Veredicto hoy:** Con 409, el candado es correcto pero el paso previo (abrir contable) falla (P-19-02). No acredita CU-13.

**API**

```
POST /api/v1/contratistas/traspaso-cierre/:periodo/reabrir
Body: { motivo, pin }
```

Paridad insumos: `POST /api/v1/insumos/cierre-bodega/:periodo/reabrir`.

---

### P-19-04. Limite P-26: no ejecutar `reabrirCierre` en corrida compartida

| | |
|---|---|
| **Tipo** | Procedimiento / limite |
| **Objetivo** | Cumplir P-26 y evitar destruir asiento de cierre operativo. |

**Precondiciones**

- Cualquier operador con permiso de reapertura.

**Pasos**

1. **No** llamar `reabrirCierreContratista` desde UI ni API.
2. En informe, declarar explícitamente: "P-26 respetado".

**Esperado (sala)**

- N/A en esta corrida (el ciclo completo es otro escenario).

**Esperado (ACTUAL)**

- Si alguien ejecutara reapertura: asiento de traspaso pasa a `ANULADO`, reversa nueva, `periodoCierreContratista.cerrado=false`, `asientoId=null`.

**Veredicto hoy:** **Pasa** como limite de corrida (igual que P-26 en `resultados-pruebas.md`).

---

### P-19-05. Contraste codigo: re-cierre crea asiento nuevo vs actualizar in situ

| | |
|---|---|
| **Tipo** | Lectura de codigo (+ opcional traza en corrida futura) |
| **Objetivo** | Documentar hueco central de CU-13 (comprobante actualizado vs anular + nuevo). |

**Precondiciones**

- Acceso a repo: `contratistas.service.ts` (`reabrirCierre`, `traspasoCierre`).

**Pasos**

1. Leer `reabrirCierre`: anulacion de `asientoId` original + `createAsientoReversa`.
2. Leer `traspasoCierre` al cerrar de nuevo: creacion de asiento de traspaso (nuevo numero).
3. Buscar si existe actualizacion in-place de lineas del mismo `Asiento` al incluir proformas nuevas del ciclo 18/11 (no confundir con `recentralizarPeriodo` del #16 en `solicitud-reversa-edicion.service.ts`).

**Esperado (sala)**

- Al re-cerrar, el comprobante de centralizacion de contratistas **se modifica** con las proformas nuevas [36:43]. Sin asiento de ajuste aparte para una sola linea ya incluida (#16).

**Esperado (ACTUAL)**

- Reapertura anula y limpia referencia; re-cierre genera **otro** asiento. `POST .../recentralizar` atiende el #16, no el ciclo de ingresos nuevos.

**Veredicto hoy:** Falla producto (hueco anotado).

---

### P-19-06. Acota P-25: #16 (linea) no sustituye CU-13 (movimientos nuevos)

| | |
|---|---|
| **Tipo** | UI |
| **Objetivo** | Evitar falso positivo: tener reversa por folio no implica cumplir item #19. |

**Precondiciones**

- Pantalla Traspaso o Proformas con accion reversar (camino #16).

**Pasos**

1. En Traspaso, identificar si la solicitud exige elegir **proformas ya centralizadas** (edicion de linea).
2. Verificar que no existe flujo paralelo "reabrir mes para proformas que **nunca** entraron al cierre".

**Esperado (sala)**

- Dos caminos distintos: #16 corrige linea; CU-13 adjunta proformas **nuevas** al mes cerrado.

**Esperado (ACTUAL)**

- UI y POST `solicitar-reapertura` atados a folio / `SolicitudReversaEdicion`. Movimientos nuevos sin camino 18/11.

**Veredicto hoy:** P-25 cumple como limite; CU-13 sigue en Falla.

---

### P-19-07. [Futuro] Ciclo completo en periodo desechable (ex P-13 corrida real)

| | |
|---|---|
| **Tipo** | E2E manual / script (solo post-implementacion CU-13) |
| **Objetivo** | Acreditar item #19 cuando exista producto segun sala. |

**Precondiciones**

- Periodo `TEST-YYYY-MM` con: modulo contratistas cerrado con asiento A1; contable del mismo mes **CERRADO**; al menos una proforma definitiva pendiente de ingreso en ese mes.
- CU-10 y CU-11 implementados (solicitud + VB + contabilidad ejecuta).
- CU-12: compra/venta/tesoreria en gris mientras contable cerrado salvo ventana del ciclo.

**Pasos (sala)**

1. Solicitar reapertura (usuario normal) > VB jefatura > contabilidad abre **periodo contable**.
2. Contabilidad (o rol designado) abre **modulo** contratistas.
3. Ingresar proforma(s) nueva(s) del mes; marcar definitiva si aplica.
4. Cerrar modulo: centralizar.
5. Verificar **mismo** id o folio de asiento de cierre actualizado (lineas incluyen proformas nuevas); comparar con snapshot previo a reapertura.
6. Verificar saldos / mayor del **periodo contable siguiente** recalculados [45:30].
7. Cerrar periodo contable.
8. (CU-14) Notificaciones e icono auditoria del cierre: ver `validacion-item-20-plan-pruebas.md` si existe.

**Esperado (sala)**

- Orden respetada; dos cierres finales; asiento actualizado, no paralelo de ajuste; sin `reabrirCierre` que solo anule sin modelo de actualizacion.

**Esperado (ACTUAL hasta implementar)**

- Ciclo bloqueado en paso 1 (P-19-02) o paso 2 (reabrir anula, P-19-05).

**Veredicto hoy:** No ejecutar en corrida compartida. Bloqueado por producto.

---

### P-19-08. [Futuro] Paridad insumos / cierre bodega

| | |
|---|---|
| **Tipo** | E2E |
| **Objetivo** | Mismo ciclo CU-13 en modulo insumos cuando Mari lo cite (Reu4: cierres aparte). |

**Precondiciones**

- Periodo desechable; `CierreBodega` cerrado; contable cerrado.

**Pasos**

1. Repetir secuencia P-19-07 en `/insumos/cierre` con `reabrirCierreBodega` y cierre de bodega.
2. Verificar asiento de cierre de bodega actualizado (no solo anulacion + nuevo sin trazabilidad de sala).

**Esperado (sala)**

- Misma logica que contratistas: actualizacion de centralizacion, recalculo, dos cierres.

**Esperado (ACTUAL)**

- `reabrirCierreBodega` paridad con contratistas (anula + re-cierre nuevo). Orden 409 si contable cerrado.

**Veredicto hoy:** No ejecutar; Falla producto esperada.

---

### P-19-09. [Futuro] CU-12 durante ventana de reapertura

| | |
|---|---|
| **Tipo** | UI |
| **Objetivo** | Compras / ventas / tesoreria siguen contable: consulta si mes cerrado, guardar bloqueado salvo ventana controlada del ciclo. |

**Precondiciones**

- Durante paso 2-4 de P-19-07 con contable **ABIERTO** por reapertura pero resto de empresa aun en cierre contable global (definir regla implementada).

**Pasos**

1. Con contable reabierto solo para el ciclo, intentar OC / OV / cartola en fecha del mes.
2. Tras cerrar contable otra vez, repetir intentos (deben quedar en gris / no guardar segun CU-12).

**Esperado (sala)**

- Sin candado propio OC/OV/teso; gris cuando contable cerrado [42:55].

**Esperado (ACTUAL)**

- OC con `assertPeriodoAbiertoParaFecha`; ventas/teso sin paridad gris completa (ver `validacion-item-18-plan-pruebas.md`).

**Veredicto hoy:** Dependiente de implementacion CU-13 + CU-12.

---

### P-19-10. Checklist cierre de corrida Composer (item #19)

| | |
|---|---|
| **Tipo** | Meta |
| **Objetivo** | Registrar veredicto del paquete #19 sin contaminar datos. |

**Pasos**

1. Completar P-19-01 a P-19-06 en corrida compartida.
2. Tabla resumen:

| Caso | Veredicto esperado hoy |
|---|---|
| P-19-01 | Falla (hueco UI) |
| P-19-02 | Falla (#16 bloquea abrir contable) |
| P-19-03 | Falla / Solo doc (409 correcto pero ciclo incompleto) |
| P-19-04 | **Pasa** (limite) |
| P-19-05 | Falla (anula + nuevo) |
| P-19-06 | Pasa como limite P-25; CU-13 Falla |
| P-19-07 a P-19-09 | No corrida / Bloqueado |

3. Referenciar filas P-13 y P-26 en `resultados-pruebas.md` al volcar resultados.

---

## Referencias API / UI rapidas

| Accion | Ruta / pantalla |
|---|---|
| Traspaso contratistas | UI `/contratistas/traspaso` |
| Centralizar / cierre | `POST contratistas/traspaso-cierre` (no ejecutar en limite) |
| Reabrir modulo (hoy) | `POST contratistas/traspaso-cierre/:periodo/reabrir` |
| Abrir periodo | `POST periodos-contables/:id/abrir` |
| Cerrar periodo | `POST periodos-contables/:id/cerrar` |
| Cierre bodega | UI `/insumos/cierre`; `POST insumos/cierre-bodega/:periodo/reabrir` |
| #16 recentralizar | `POST contratistas/traspaso-cierre/:periodo/recentralizar` (no acredita CU-13) |

## Dependencias

- **CU-10** espacio de estado y reapertura de modulo.
- **CU-11** quien solicita, primer VB, contabilidad ejecuta.
- **CU-12** gris compra/venta/tesoreria atado al contable.
- **CU-14** (#20) avisos e icono al reabrir / re-cerrar (plan separado).

Implementacion pendiente segun `NOTAS-IMPLEMENTACION.md` (Ola 3 / 5): reapertura con actualizacion de asiento toca Prisma; no confundir con avances de Ola 1 en contratistas.
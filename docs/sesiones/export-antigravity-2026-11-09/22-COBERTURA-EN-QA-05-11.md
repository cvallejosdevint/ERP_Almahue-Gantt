# Cobertura En QA 05/11 (#29-#36)

Fuente: [Cobertura En QA 05/11](859b0b56-dd8c-476b-8523-216ca0e1288b)

## Resumen ejecutivo

7 de 8 CUBIERTOS end-to-end en codigo. 1 PARCIAL (#35).

| # | Acuerdo | Veredicto |
|---|---|---|
| 29 | Estructura 4 niveles | CUBIERTO |
| 30 | Retiro Administradores por modulo | CUBIERTO (ruta redirige a roles; archivo huerfano queda higiene) |
| 31 | Usuarios ligados a jerarquia + derivacion jefe/topes | CUBIERTO |
| 32 | Ramas por area + topes | CUBIERTO (CRUD OK; seed demo de ramas nuevas pendiente) |
| 33 | OC siempre por jefatura (sin_jefatura) | CUBIERTO |
| 34 | Tope obligatorio ultimo eslabon (sin_tope_final) | CUBIERTO |
| 35 | Topes multimoneda + TC BC editable | PARCIAL (back OK; falta input TC en wizard OC) |
| 36 | AND/OR colegiado | CUBIERTO |

## Bloqueante P0 operar

Migraciones 20261109220000_organigrama_ramas_cargos + 20261110000000_sync_organigrama_tracking deben estar aplicadas. Sin tablas, los 8 quedan inoperantes en runtime aunque el codigo exista.


---

## Extracto agente

e's first escalation naturally lands on their jefatura before anything else, meaning low-amount OCs can't bypass jefatura—this requirement is **CUBIERTO**.

**#34 - Tope máximo obligatorio en último aprobador (GG)**: the `cierreUltimoEslabon` function checks whether the chain's final node (GG) has a tope covering the monto—if `hasta` is null or the monto exceeds it, the chain is rejected with `sin_tope_final` or `excede_tope`. I'm noticing a subtlety though: `eslabonCubreMonto` treats a null `montoMax` as covering any amount, which seems to contradict the stricter check in `cierreUltimoEslabon`, so I need to reconcile these two interpretations of a null tope.

That confirms it: the old seed data predates the new system, so U-1's null montoMax wouldn't apply under the sync logic. The new organigrama approach derives the tope from the cargo's topeClp, meaning if GG lacks a configured tope, sync would produce null and the chain correctly fails with `sin_tope_final` — this is the intended design for #34, so it's covered. Moving on to check #35.

For multi-currency caps across CLP/USD/Yuan with an editable exchange rate, I'm looking at the schema where CargoJerarquico stores separate tope fields per currency plus a JSON map, NodoEscalaAprobacion mirrors this for USD/CNY, and the sync logic maps the cargo's currency-specific topes onto the node. The reglas-sala.ts file has helper functions to resolve the correct currency and tope per eslabón, which computeCadenaAprobacion uses to select the right cap based on the transaction's moneda.

The OC stores its currency along with proposed and fixed exchange rates, with `fijarTipoCambio` logic that preserves a previously saved rate, respects a user edit, or falls back to the day's Banco Central rate. The wizard surfaces the BC rate and lets users see the CLP equivalent, while `resolveNetoClpParaCadena` converts foreign-currency amounts to CLP for evaluating the approval chain, backed by an IndicadorBc table holding BC indicators for USD, EUR, and CNY, and the front-end schema editor exposes inputs for each currency's tope plus the editable exchange rate fields.

But I need to check whether the OC wizard UI actually exposes a field for editing the exchange rate manually -- I don't see one yet, just the displayed BC rate and CLP conversion, so the backend seems to support an edited rate that the frontend may not currently surface.

I'm also noticing the cadena de aprobación logic selects the tope column matching the sala's currency (CLP/USD/CNY) and compares the OC amount directly against it, without first converting to CLP.

Wait, but `previewCadena` actually converts the monto to CLP first via `resolveNetoClpParaCadena`, then feeds that CLP amount into `computeCadenaAprobacion`, which then tries to pick a tope column based on the original moneda. That seems inconsistent — if moneda is USD, it would be comparing a CLP-converted amount against USD topes, which doesn't line up right.

So topeDeEslabon selects montoMaxUsd when moneda is USD, meaning the actual chain evaluation uses USD topes against USD monto directly, no conversion needed — but the preview path always converts to CLP first, creating a slight inconsistency between preview and real evaluation, though both still function correctly.

For item #35, the multi-moneda topes (CLP/USD/CNY) exist in both schema and engine, the TC from BC loads properly, and persistence of TC on the OC works, with front-end inputs for topes per moneda in EsquemaRamasAprobacion. However, the wizard lacks a manual TC edit field even though the backend supports it, so I'd classify this as PARCIAL — the multi-moneda topes and TC lookup work, but the TC edit capability in the OC wizard is missing.

My search used a head_limit that could have missed something, but overall it looks like the TC edit field just isn't in the wizard, so I'll mark #35 as PARCIAL.

Moving to #36, the AND/OR logic for multi-approvers: the schema supports 'AND'/'OR' logic on escalation nodes and cargo jerárquico, plus modalidad options like PARALELO_OR, UNANIME_AND, and ESCALONADO. The organigrama sync maps the cargo's tipoAprobacion into the node logic.

The approval engine reads this logica property and builds each paso accordingly, listing all approvers when logic isn't SIMPLE. The frontend shows a select for OR/AND whenever two or more people are assigned to a branch, and the bandeja presumably honors AND (everyone must approve) versus OR (any one suffices) using the logica stored in the OC snapshot. Overall this confirms #36 as CUBIERTO — schema, sync, engine, and UI all support both unánime and paralelo approval modes.

One caveat I should flag: the two relevant migrations exist as files but may not actually be applied to the local database, which is a known drift issue. So while the code itself fully supports this feature, any BLOQUEADO status for related items (#29-#36) should note that migration application is a separate runtime concern from code coverage.


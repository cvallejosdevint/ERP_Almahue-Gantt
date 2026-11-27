# Resultados pruebas organigrama / sala 18/11

Fecha: 2026-11-20. Playwright corrido 20/11 13:27 (Export, `admin@` porque no hay otro Administrador).

| P- | Resultado | Nota |
|---|---|---|
| Front arranque | Falla luego Pasa | Overlay Vite: JSX en `UsuariosPage.tsx` (topes por modulo). Corregido. |
| Login panel | Pasa | `admin@almahue.local` / Export. Periodo sesion **2026-04** (no noviembre). |
| Organigrama esquema | Pasa | 5 ramas previas + vista cargos. Simple: "N personas (ficha)". |
| Crear rama Comex | Pasa | `+ Nueva Rama` > Comex / COMEX / Exportaciones. Quedo en combo y arbol, sin eslabones. |
| Wizard OC area | Pasa | `/compras/ordenes/nueva`: **Area del documento** + texto de cadena por area. |
| Jest Comex / tope | Pasa | 49 tests |
| P-ORG datos PDF / ALM | Pendiente | Topes PDF vacios; ALM sin cajas; no se recorrio fran/mari PIN |
| #14 bandeja notas | Hueco | Emisor bloqueado en API; no se recorrio UI notas |

Stopper datos: P-ORG-ADMIN (solo `admin@` con ROL-1). El recorrido de CU se hizo con esa cuenta porque no hay otra.

| P- | Resultado | Nota |
|---|---|---|
| Jest Comex (tope / sobre tope / conta emite Comex) | Pasa | `approval-engine.spec.ts` |
| Jest tope por modulo | Pasa | `tope-por-modulo.util.spec.ts` |
| P-ORG UI Export | Pendiente de dato / Fase 3 | Topes PDF vacios; Administrador operativo ausente |
| P-ORG ALM | Pendiente | Tenant existe; cajas ALM no vienen en el correo |
| Ola 1 / 4 retest Playwright | No corrido esta tanda | Codigo ola 1 y 4 ya estaba; no seed |
| #25 | Pendiente de dato | Agustin |
| #14 emisor no contabiliza | Codigo | Falta bandeja nota; visador usa Contabilizar |

Stopper abierto: P-ORG-ADMIN (solo admin@ con ROL-1).

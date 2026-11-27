# Errores de corrida (sala 18/11 + organigrama MJ)

El PM y cada agente anexan filas. No borrar historial.

| Fecha | Agente / ola | Item | Clase | Que paso | Accion |
|---|---|---|---|---|---|
| 2026-11-20 | Fase 0 | Administrador | Hueco | Unico ROL-1 es admin@almahue.local | Fase 3 crea Administrador operativo desde front; si no se puede guardar organigrama sin cuenta raiz = STOPPER |
| 2026-11-20 | Fase 0 | Topes PDF | Pendiente de dato | El PDF no trae montos | No inventar; pruebas de tope exacto quedan pendientes de cifra |
| 2026-11-20 | Fase 0 | ALM organigrama | Hueco | Correo solo trae cajas de Almahue Export; ALM tenant existe | No inventar cajas ALM |
| 2026-11-20 | Fase 0 | image002/003 | N/A | Son CAF, no organigrama | Ignorar para ramas |
| 2026-11-20 | Fase 2 | Motor Comex | Cosmetico | Jest 49/49 | Seguir |
| 2026-11-20 | Fase 3 | P-ORG-ADMIN | Stopper | Unico ROL-1 es admin@ | Parar carga de ramas hasta crear Administrador operativo en Usuarios |
| 2026-11-20 | Fase 4 | #14 bandeja notas | Funcional no stopper | Emisor bloqueado al contabilizar; no hay bandeja propia de notas | Ticket: bandeja notas al visador |
| 2026-11-20 | Fase 4 | Ola 3/5 | Pendiente | Schema reapertura y subcuentas no entran a ciegas | Documentado |
| 2026-11-20 | Fase 5 | Playwright P-ORG | Stopper de corrida | Sin organigrama en front no se acreditan P-ORG | Replan tras Fase 3 |
| 2026-11-20 | Front | UsuariosPage | Stopper | Overlay Vite PARSE_ERROR (JSX sin fragmento en topesPorModulo) | Corregido; front volvio a /login |
| 2026-11-20 | Playwright | Crear rama Comex | Pasa | Alta desde UI, sin SQL | Seguir cargos/topes |
| 2026-11-20 | Playwright | Periodo sesion | Funcional no stopper | Sesion Abril vs folio noviembre | #1 #10 #11 |

# Operadores QA organigrama (EMP-BOOT)

Fecha: 2026-11-18. Rama: `qa/roles-organigrama-testeados-2026-11`.
Arranque: `npm run reset:superadmin` + `npm run seed:qa-desde-cero` en `ERP/erp_back`.
**No** `seed:aprobaciones-f2`. **No** usar `admin@almahue.local` para OC, ingreso, asientos ni pagos.

Clave de operadores: la misma del seed local de QA (`demo123` en `seed-qa-desde-cero.ts`). PIN de designados: `4821`. Re-login si cambia el JWT.

| Rango | Email | Rol | PIN | Tope CLP | Jefe |
|---|---|---|---|---|---|
| Analista N1 | lherrera@almahue.cl | Compras write | no | 200.000 | Maria |
| Jefatura | mgonzalez@almahue.cl | Compras write | si | 2.000.000 | Elena |
| Jefatura muestra Fran | frojas@almahue.cl | Compras + CTR capture | si | 2.000.000 | Elena |
| Gerencia de area | eruiz@almahue.cl | Gerencia | si | 15.000.000 | Laura |
| Gerencia General | lsoto@almahue.cl | Gerencia | si | sin tope | - |
| Solo lectura OC | nlectura.compras@almahue.cl | compras:read | no | - | - |
| Solo lectura conta | olectura.conta@almahue.cl | contabilidad:read | no | - | - |

Cadena OC: jefatura (Maria **o** Fran) > Elena > Laura. Luis solicita y no auto-aprueba. Admin U-1 fuera de la escala.

Otros ya existentes: Pablo ventas, Ricardo/Diego CTR, Claudia conta write, Ana tesoreria, Tomas bodega, Camila ventas N1.

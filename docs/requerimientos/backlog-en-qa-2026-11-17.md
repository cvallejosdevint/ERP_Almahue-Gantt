# Backlog para En QA

Fecha: 2026-11-18. Front local: `http://localhost:5174`. API: `http://localhost:3001/api/v1`.
No usar `admin@almahue.local` para procesos. Operadores: `docs/qa/resultados/2026-11-18-usuarios-organigrama.md`.

Matriz viva: **6 En QA (9%)**. El resto de los 69 esta testeado y listo. No se pinta En QA lo ya marcado testeado.

## Orden de prueba

1. #9 carga masiva todo-o-nada
2. #15 notas de cobro calce/Excel
3. #21 honorarios 1001/1002/1003
4. #22 notaria/exenta con rendicion
5. #23 cuentas TAF
6. #26 cartola no duplicar

## #9 Carga masiva todo-o-nada

- Transcripcion: MJ 26/10 [08:47] tipo Agrosoft.
- Ver: Contabilidad > carga masiva de asientos. Un error de fila echa abajo el lote; no deja la mitad.
- Cierre: transaccion atomica.

## #15 Notas de cobro: calce, Excel opcional, export detalle

- Transcripcion: MJ/Mario 27/10 y 28/10. Excel **no** es el unico camino; filtro proveedor; export del **detalle**.
- Codigo: `NotasCobroPage.tsx`, `notas-cobro-export.ts`, `prevalidarArchivoNotaCobro`.
- Ver: Compras > Notas de cobro > Nueva nota de embarcador. Combo proveedor, checks de facturas, boton Cargar Excel (opcional). En la ficha: Excel y PDF del detalle.
- Cierre: se crea sin Excel; Excel solo precarga; export abre xlsx/pdf con facturas y auxiliares.

## #21 Honorarios 1001 / 1002 / 1003

- Transcripcion: MJ 27/10 [54:13]. Tres tipos en el **libro de compras**, no en Emitir DTE.
- Ver: Compras > Libro de compras > tipo 1001 (con retencion), 1002 (sin retencion), 1003 (3% prestamo solidario). No aparece en Ventas > Emitir.
- Cierre: no emite SII; retencion solo 1001/1003 segun tasa.

## #22 Notaria / exenta solo con rendicion

- Transcripcion: Fran 27/10 [01:03:30]. Sin rendicion no se carga (pasivo eterno).
- Ver: Libro de compras > tipo Notaria. Sin numero de rendicion el API rechaza. Una 1001 se guarda sin rendicion.
- Cierre: fail-closed notaria; honorarios no piden rendicion.

## #23 Cuentas TAF en parametrizacion AF

- Transcripcion: MJ 27/10 [01:08:56] y 05/11. No pestana TAF en plan de cuentas.
- Ver: Parametrizacion > Activo fijo (no Contabilidad > Plan de cuentas). Familias: activo, dep. acum., gasto, resultado baja.
- Cierre: no hay tab TAF en el plan.

## #26 Cartola: no duplicar al reimportar

- Transcripcion: Lupe/MJ 28/10 [02:18:21].
- Ver: Tesoreria > Cartola. Reimportar el mismo archivo de la semana. Toast/aviso con omitidas; no dobla movimientos.
- Cierre: segunda carga del mismo periodo no duplica; el operador ve el conteo.

Fuera de este backlog: SII live, SMTP PIN, cadena OV (eliminada a proposito).

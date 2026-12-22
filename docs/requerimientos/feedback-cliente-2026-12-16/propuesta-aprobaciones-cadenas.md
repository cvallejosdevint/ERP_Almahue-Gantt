# SUPERSEDIDA - Propuesta cadenas de aprobacion (18/12 manana)

**Estado: SUPERSEDIDA.** Esta maqueta arma el motor por **area + reglas PDF** (documento + rango, 1 o 2 cadenas por persona). El briefing de la tarde 18/12 gana: cadena **lineal por rol**, anidacion N (eslabon = rol u otra cadena), topes por **accesos del rol** y moneda. El PDF 16/12 queda como semilla de montos/tipos, no como motor por area.

Maquetas (historicas): [`propuesta-aprobaciones-cadenas.html`](propuesta-aprobaciones-cadenas.html).
Rechazada antes: [`propuesta-reglas-aprobacion.html`](propuesta-reglas-aprobacion.html) (formulario A1/A2/A3, sin cadenas ni filtro).

No es codigo Nest/React. No toca Temporadas.

## Quejas de la propuesta anterior

| Queja | Respuesta |
|---|---|
| No visualiza cadenas actuales | Pestana 1: vista lineal (oct-2026) y ramas. Remonta `LevelView` / `EscalasTopologyPanel`, hoy no montados. |
| No filtra usuarios | Combo Filtrar usuario + pestana 2. Una persona, 1 o 2 cadenas, eslabon y reglas. |
| Solo 3 niveles | Eslabones N (`escalaA`). La regla PDF elige un subconjunto. Boton + Agregar eslabon. |

## Motor (uno solo)

Grupos + escalas que ya estan en Prisma. Topes salen de una tabla de reglas (documento + area + rango CLP neto). Las cajas del organigrama no llevan monto editable.

- `GrupoAprobacion` = cadena nombrada (area + documento).
- `NodoEscalaAprobacion` = eslabon N, orden por `escalaA`.
- `UsuarioGrupoAprobacion` = integrante (crea, no firma).
- Nueva `ReglaTopeAprobacion` = documento + area + desde/hasta + lista de eslabones.
- Organigrama de areas: jefe, gerencia, backup. Sin `topeClp` como fuente de verdad.
- No mezclar `workflows-admin` legacy.
- D4: no reabrir OV. Proforma / OA / pago / NC / ajuste entran porque el PDF + respuestas 17/12 lo piden.

## PDF vs codigo vs propuesta

| PDF / pedido | Codigo hoy | Estado | Propuesta |
|---|---|---|---|
| Organigrama de areas; analistas no son cajas | Ramas con tope en cada cargo | Cubierto | Areas sin monto; integrantes aparte |
| Tope = documento + area + rango | `topeClp` en cargo y `montoMax` en nodo | Cubierto | ReglaTope; caja solo lectura derivada |
| N firmas (ejemplo llega a 3) | N nodos existen; UI actual confunde; HTML anterior limite 3 | Cubierto | N eslabones; regla elige subconjunto |
| Ver cadenas actuales | `LevelView` no montada; se ve el arbol | Cubierto | Remontar vista lineal / ramas |
| Filtrar usuario > cadenas | `highlightUsuarioId` no expuesto | Cubierto | Combo filtro |
| Ficha: area, cargo, jefe, RUT, telefono, roles | Parcial | Cubierto | Asignar 1 o 2 cadenas |
| Pestana Aprobaciones calculada | Muestra tope del eslabon | Cubierto | Solo lectura desde reglas |
| 1 o 2 cadenas (area + backup) | Puede estar en varias ramas | Cubierto | Tope 2 cadenas de visacion |
| Quien crea no firma; A1 != A2; secuencial | Cadena OC + omision de auto-aprobacion | Cubierto | Se conserva |
| Admin del sistema no firma | Raiz fuera; otros Admin pueden firmar | Cubierto | Alinear: admin no firma |
| Recalculo monto / proveedor / cuenta / CC | Solo monto en OC | Hueco | Cablear los 4 |
| Subrogancia Mi perfil, todo el area | `DelegacionAprobacion` por titular | Hueco | Atar al area |
| Derivar a backup | No existe | Hueco | Accion + reporte |
| Backup 1 y 2 en Area | Suplente por cargo | Hueco | Campos en Area / Grupo |
| OC, OA, pago, NC, ajuste, proforma | Motor vivo: solo OC (D4) | Hueco | Mismos grupos, tipos extra |
| Cadena OV | Eliminada 21/08 | Fuera D4 | No reabrir |
| PIN de Mi perfil | PIN demo 4821 | Cubierto | Sin PIN aparte |
| Bajas: bloquear; pendientes al nuevo titular | Desactivar; reasignacion no automatica | Hueco | Reasignar al titular del cargo |
| Log inmutable | Historial documento; reglas a medias | Hueco | Auditoria reglas + derivaciones |
| Reportes PDF p. 10 | Pantalla Control de aprobaciones; API flaco | Hueco | Llenar API; escala a 3 dias |
| Area no se borra: se inactiva | No auditado contra este PDF | Hueco | Inactivar |
| USD al observado del dia | TC tesoreria no es el comparador del motor | Hueco | Observado del dia en la regla |
| Elegir jefe libre (Agrosoft / sala 16/12) | Reu6 y PDF: no | Cubierto | Solo backup autorizado |
| Solicitud de compra aparte | Carlos 17/12: basta la OC | Fuera D4 | No se crea |
| AND/OR en el mismo eslabon | `logica` SIMPLE/AND/OR | Cubierto | Default SIMPLE |

## Inconsistencia del PDF (no se cierra en codigo)

Pag. 5 y ejemplo 2: jefe firma solo hasta $1M. Pag. 6: OC $0-$5M ya pide jefe + gerente. Ejemplo 3 ($7.5M): A1 Jefe de Operaciones + A2 Gerente de Operaciones; la matriz de ese rango dice Gerente de area + GAF.

La maqueta siembra pag. 5 + ejemplos (1M / 5M / 300M). Gerencia cambia numeros en la tabla de reglas.

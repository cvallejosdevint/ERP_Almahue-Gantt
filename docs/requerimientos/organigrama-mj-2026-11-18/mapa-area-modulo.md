# Mapa area x modulo x emisor x cadena x tope

Topes: **ninguno figura en el PDF**. Celdas de tope = Pendiente de dato (no inventar). El motor debe aceptar tope nulo (cierra en el eslabon o escala al siguiente segun regla de codigo); las pruebas de monto exacto se marcan pendiente de dato hasta que MJ cargue cifras en el front.

Cadena: correo MJ + sala `[01:43]`-`[02:13]`. Area del **documento**, no del emisor.

## Compras / OC - Comex

| Emisor | Cadena esperada | Tope | Fuente |
|---|---|---|---|
| Analista de Comex (Bastian Pozo) | Jefe Comex (Pia) | Pendiente de dato | Correo 1 |
| Analista de Comex, monto > tope Jefe Comex | Jefe Comex y despues Gerencia Comercial (Martin) | Pendiente de dato | Correo 1 |
| Analista contable (Fran) emite OC Comex | Jefe Comex (no MJ). Si supera tope: Gerente Comercial o GAF (Agustin) | Pendiente de dato | Correo 2 |
| Jefe Comex emite OC Comex | Gerencia Comercial (sin auto-aprobacion) | Pendiente de dato | Diseno fase 2 + analogo sala |

## Compras / OC - Abastecimiento e insumos

| Emisor | Cadena esperada | Tope | Fuente |
|---|---|---|---|
| Analista abastecimiento (Roxana) / Supervisor bodega (Pablo) | Jefe Abastecimiento y bodega (Jose Tomas) | Pendiente de dato | PDF + analogo Comex |
| Misma OC insumos si supera tope JT | JT y despues su jefatura comercial (Martin) | Pendiente de dato | Sala `[02:00:39]` JT 50M ejemplo, Martin mayor |
| Backup GAF/conta en el eslabon JT | Mismo tope que JT en ese modulo | Hereda eslabon | #30 `[02:06:44]` |

## Contratistas

| Emisor | Cadena esperada | Tope | Fuente |
|---|---|---|---|
| Digitador / Roxana emite proforma | Jefe (Jose Tomas), no primer clic entre dos | Pendiente de dato | #32 `[01:59:37]` `[01:58:43]` |
| JT no puede | Escala a su jefe (Martin). No backup cruzado de otra gerencia | - | MJ `[02:07:57]` |
| Jefe Abastecimiento | Tope **distinto** al de Insumos | Pendiente de dato (dos cifras) | Correo 3 |

## Backup transversal (solo visa, no redefine area)

| Rol | Puede visar otras areas | Si emite OC de otra area |
|---|---|---|
| Analista contable (Fran) | Si (correo 2) | Cadena del area del documento |
| Jefe de contabilidad (MJ) | Si | Cadena del area del documento |
| GAF (Agustin) | Si; segundo nivel Comex | Cadena del area; puede ser segundo nivel Comex |

## Selector destinatario (#33)

Default = jefe del area. Desvio explicito (vacaciones Fran > Agustin). No carrera OR triple Mario+Mari+Lupe (#26).

## Permisos (#35)

| Persona | Cargo PDF | Permiso operativo (sala) |
|---|---|---|
| Francisca Vasquez | Analista contabilidad | Operacion conta + OC segun rol de usuario, no titulo analista |
| Sigrid Cespedes | Analista control y gestion | Creador OC para Mario; sin contabilizacion |

## ALM Services

Tenant local existe (`EMP-SERVICES`). Sin PDF de cajas. Fase 3: si se parametriza, copiar estructura Export solo donde MJ lo pidio; si no hay dato, fila hueco "ALM sin organigrama en correo".

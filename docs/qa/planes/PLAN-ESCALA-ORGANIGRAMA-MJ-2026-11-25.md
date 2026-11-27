# Plan de escala de aprobacion (organigrama MJ)

Fuente: correo/PDF MJ 18/11 + cuentas EMP-EXPORT. **No** es el motor de codigo: es la lectura del organigrama.

Modulos con firma por monto: **Compras (OC)**, **Insumos (OC tipo insumos)**, **Contratistas (proforma)**. Ventas / OV no entra.

Clave `demo123`. PIN `4821`. Periodo 2026-10. Modo real. Empresa ALMAHUE EXPORT SPA.

Topes de QA (MJ no publico cifras): jefatura 500.000; gerencia GAF 5.000.000 / Comercial 8.000.000; GG 99.000.000.

Montos de corte:

| Clave | Neto CLP | Que cubre |
|---|---|---|
| SOLO_PRIMERO | 150.000 | Cabe en tope de jefatura. Un solo visa. |
| CON_GERENCIA | 2.000.000 | Pasa jefatura y pide gerencia de area. |
| HASTA_GG | 15.000.000 | Pasa jefatura + gerencia y pide Gerencia General. |

## Lectura del arbol (quien emite, quien visa)

Cadena = **jefatura del emisor** (el organigrama), no el tipo de documento como recorte de area.

### A. GAF / Gestion (Compras)

| Emisor | SOLO_PRIMERO | CON_GERENCIA | HASTA_GG |
|---|---|---|---|
| Sigrid Cespedes (analista) | Mario Ubillo | Mario > Agustin | Mario > Agustin > Nicolas |
| Mario Ubillo (jefe, emite) | Mario (primer paso del grupo) | Mario > Agustin | Mario > Agustin > Nicolas |
| Francisca Vasquez | no emite OC (rol conta) | - | - |

### B. Comercial / Comex (Compras)

| Emisor | SOLO_PRIMERO | CON_GERENCIA | HASTA_GG |
|---|---|---|---|
| Analista Comex (Elena) | Francisco Villela (primer visor Comex en datos) | Francisco > Martin | Francisco > Martin > Nicolas |
| Pia Maulen (emite) | Francisco | Francisco > Martin | Francisco > Martin > Nicolas |
| Francisco Villela (Export, emite) | Martin | Martin | Martin > Nicolas |

### C. Abastecimiento (Insumos)

Mismo JT. Tope de insumos distinto al de proforma en el cargo; la gerencia sigue siendo Martin.

| Emisor | SOLO_PRIMERO | CON_GERENCIA | HASTA_GG |
|---|---|---|---|
| Roxana Gonzalez / Pablo Medina | Bruno Lagos (JT) | JT > Martin | JT > Martin > Nicolas |
| Bruno Lagos (emite) | Martin | Martin | Martin > Nicolas |

### D. Contratistas (proforma)

JT visa proformas. Si supera su tope de contratistas, Martin. Si supera Martin, Nicolas.

| Emisor | SOLO_PRIMERO | CON_GERENCIA | HASTA_GG |
|---|---|---|---|
| Bruno Lagos (emite; Roxana no tiene `contratistas:write`) | Bruno | Martin | Martin > Nicolas |

### E. Fuera de escala de monto (no automatizar como FAIL)

Produccion agricola e Industrial: cargos PDF sin modulo de escala Compras/Insumos/Contratistas. No hay cadena de PIN por monto.

## Ejecucion

Front: `ERP/erp_front/e2e/escala-aprobaciones-organigrama-mj.mjs`

```
node ERP/erp_front/e2e/escala-aprobaciones-organigrama-mj.mjs
```

Fase 1: preview de cadena en el wizard (todos los cortes).  
Fase 2: un envio + PIN del primer visador por modulo (SOLO_PRIMERO).

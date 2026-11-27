# Validacion item #18 - resultados Playwright

Fecha corrida: 2026-11-25. Entorno: front http://localhost:5174, API http://127.0.0.1:3001/api/v1, empresa EMP-EXPORT. Modo demo OFF.

## Inventario periodos (prefacio P-18-02)

- 2026-11: ABIERTO
- 2026-10: ABIERTO
- 2026-09: ABIERTO
- 2026-08: ABIERTO
- 2026-07: CERRADO

| Caso | Resultado | Usuario | Evidencia |
| --- | --- | --- | --- |
| P-18-01 | PASS | lherrera / vdiaz / isoto + contraste pmendez / hsaez | Compras-Ventas-Teso sin candado modulo=true. Traspaso/cierre bodega con estado modulo (contraste). Capturas: evidencia/p18-01-compras--compras-ordenes.png, evidencia/p18-01-compras--compras-ordenes-nueva.png, evidencia/p18-01-ventas--comercial-ordenes-venta.png, evidencia/p18-01-ventas--comercial-emitir-contexto-ov.png, evidencia/p18-01-tesoreria--tesoreria-cartolas.png; evidencia/p18-01-contraste-traspaso.png; evidencia/p18-01-contraste-cierre-bodega.png |
| P-18-03 | FAIL | Luis Herrera (compras) | POST ordenes-compra fecha=2026-07-15 -> HTTP 400. Cuerpo: property proveedorNombre should not exist,proveedor must be a string,solicitante must be a string,neto must not be less than 0,neto must be a number conforming to the specified constraints,afacto must be a string,estado must be a string,departamento must be a string |
| P-18-05 | PASS | Valentina Diaz (ventas) | fecha en 2026-07. avisoCierre=true, guardarHabilitado=false, gris={"pointer":"none","opacity":"0.55","target":"modo-consulta"}. evidencia/p18-05-ov-mes-cerrado.png |

## Resumen reviewer

- PASS: 2
- FAIL: 1
- BLOCKED: 0

## Health arranque

```json
{
  "api": {
    "status": "ok",
    "service": "erp_back",
    "version": "0.0.1",
    "apiPrefix": "/api/v1",
    "db": "ok",
    "timestamp": "2026-11-25T13:39:09.803Z"
  },
  "front": {
    "status": 200
  }
}
```

## Notas

- Plan: `validacion-item-18-plan-pruebas.md`.
- Sin JWT en este archivo.
- Corrida compartida: no se cerro periodo contable.
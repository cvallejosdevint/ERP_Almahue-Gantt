# CU-13 - ciclo real tres modulos (periodo 2026-08)

Fecha: 2026-11-25T16:35:19
Empresa EMP-EXPORT. Contabilidad de **2026-11 no se cerro**.

Movimientos reales en Contratistas (ingresos + proforma), Insumos (entrada + salida aplicacion) y Activo fijo (alta con depreciacion).

```json
{
  "periodo": {
    "id": "cmwm1ke2k0000rgty5fe4tjze",
    "codigo": "2026-08",
    "estadoInicial": "CERRADO"
  },
  "seed": {
    "ingreso1": {
      "status": 201,
      "id": "cmwwcgxsj00b2goty1dber8e8",
      "monto": 100000
    },
    "pf1": {
      "id": "cmwwcgxtz00b3gotyxn80p7j9",
      "status": 400
    },
    "activoId": "cmwwccqar004jgoty1rpcnuxg",
    "ingreso2": {
      "status": 201,
      "id": "cmwwcgybv00blgotyls6h37tp",
      "monto": 62500
    },
    "pf2": {
      "id": "cmwwcgyd500bmgotybky848kw",
      "status": 400
    }
  },
  "cierre1_CTR": {
    "status": 201,
    "data": {
      "id": "cmww3zz4h0001dstybcg56393",
      "cerrado": true,
      "periodo": "2026-08",
      "monto": 0
    },
    "msg": "{\"id\":\"cmww3zz4h0001dstybcg56393\",\"periodo\":\"2026-08\",\"cerrado\":true,\"reabiertoEnCiclo\":false,\"montoTotal\":0,\"monedaTc\":\"USD\",\"tiposCambio\":{\"CLP\":1},\"glosa\":\"QA CU13 primer cierre CTR 2026-08\",\"proformaIds\":[],\"proforma"
  },
  "cierre1_INS": {
    "reused": true
  },
  "cierre1_AF": {
    "reused": true
  },
  "cerrarConta1": {
    "status": 201,
    "estado": "CERRADO",
    "msg": "{\"id\":\"cmwm1ke2k0000rgty5fe4tjze\",\"codigo\":\"2026-08\",\"anio\":2026,\"mes\":8,\"fechaDesde\":\"2026-08-01\",\"fechaHasta\":\"2026-08-31\",\"estado\":\"CERRADO\",\"activo\":false,\"empresaId\":\"EMP-EXPORT\"}"
  },
  "CTR": {
    "nombre": "CTR",
    "moduloApi": "CONTRATISTAS",
    "solicitud1": {
      "status": 201,
      "id": "cmwwcgy2r00bagotyvkq00jcq",
      "estado": "PENDIENTE",
      "msg": "{\"id\":\"cmwwcgy2r00bagotyvkq00jcq\",\"modulo\":\"CONTRATISTAS\",\"periodo\":\"2026-08\",\"motivo\":\"QA CU13 solicitud CTR 2026-08\",\"solicitanteId\":\"U-EX-PAULA\",\"solicitanteNombre\":\"Paula Mendez\",\"estado\":\"PENDIENTE\",\"cicloContableRe"
    },
    "vb1": {
      "status": 201,
      "estado": "PENDIENTE_EJECUCION",
      "msg": "{\"id\":\"cmwwcgy2r00bagotyvkq00jcq\",\"modulo\":\"CONTRATISTAS\",\"periodo\":\"2026-08\",\"motivo\":\"QA CU13 solicitud CTR 2026-08\",\"solicitanteId\":\"U-EX-PAULA\",\"solicitanteNombre\":\"Paula Mendez\",\"estado\":\"PENDIENTE_EJECUCION\",\"ciclo"
    },
    "reabrirCiclo": {
      "status": 201,
      "estado": "ABIERTO",
      "msg": "{\"id\":\"cmwm1ke2k0000rgty5fe4tjze\",\"codigo\":\"2026-08\",\"anio\":2026,\"mes\":8,\"fechaDesde\":\"2026-08-01\",\"fechaHasta\":\"2026-08-31\",\"estado\":\"ABIERTO\",\"activo\":false,\"empresaId\":\"EMP-EXPORT\",\"solicitudReaperturaModuloId\":\"cmwwc"
    },
    "ejecutar": {
      "status": 201,
      "estado": "EJECUTADA",
      "msg": "{\"id\":\"cmwwcgy2r00bagotyvkq00jcq\",\"modulo\":\"CONTRATISTAS\",\"periodo\":\"2026-08\",\"motivo\":\"QA CU13 solicitud CTR 2026-08\",\"solicitanteId\":\"U-EX-PAULA\",\"solicitanteNombre\":\"Paula Mendez\",\"estado\":\"EJECUTADA\",\"cicloContableRe"
    },
    "extra": {
      "ingreso1": {
        "status": 201,
        "id": "cmwwcgxsj00b2goty1dber8e8",
        "monto": 100000
      },
      "pf1": {
        "id": "cmwwcgxtz00b3gotyxn80p7j9",
        "status": 400
      },
      "activoId": "cmwwccqar004jgoty1rpcnuxg",
      "ingreso2": {
        "status": 201,
        "id": "cmwwcgybv00blgotyls6h37tp",
        "monto": 62500
      },
      "pf2": {
        "id": "cmwwcgyd500bmgotybky848kw",
        "status": 400
      }
    },
    "segundoCierre": {
      "status": 201,
      "data": {
        "id": "cmww3zz4h0001dstybcg56393",
        "cerrado": true,
        "periodo": "2026-08",
        "monto": 0
      },
      "msg": "{\"id\":\"cmww3zz4h0001dstybcg56393\",\"periodo\":\"2026-08\",\"cerrado\":true,\"reabiertoEnCiclo\":false,\"montoTotal\":0,\"monedaTc\":\"USD\",\"tiposCambio\":{\"CLP\":1},\"glosa\":\"QA CU13 segundo cierre CTR 2026-08\",\"proformaIds\":[],\"proform"
    },
    "cerrarConta": {
      "status": 201,
      "estado": "CERRADO",
      "msg": "{\"id\":\"cmwm1ke2k0000rgty5fe4tjze\",\"codigo\":\"2026-08\",\"anio\":2026,\"mes\":8,\"fechaDesde\":\"2026-08-01\",\"fechaHasta\":\"2026-08-31\",\"estado\":\"CERRADO\",\"activo\":false,\"empresaId\":\"EMP-EXPORT\"}"
    },
    "solicitudActiva": {
      "status": 201,
      "id": "cmwwcgyf800btgotyk0lru2kw",
      "estado": "PENDIENTE",
      "msg": "{\"id\":\"cmwwcgyf800btgotyk0lru2kw\",\"modulo\":\"CONTRATISTAS\",\"periodo\":\"2026-08\",\"motivo\":\"QA CU13 solicitud pendiente CTR\",\"solicitanteId\":\"U-EX-PAULA\",\"solicitanteNombre\":\"Paula Mendez\",\"estado\":\"PENDIENTE\",\"cicloContable"
    },
    "notifClara": [
      {
        "id": "cmwwccr9j005lgoty5bsfomf4",
        "titulo": "Reapertura Activo fijo · 2026-08",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false
      },
      {
        "id": "cmwwca9rg001zgoty6fmojidd",
        "titulo": "Cierre Insumos listo · 2026-08",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false
      },
      {
        "id": "cmwwca9hp001lgotynzs8ois8",
        "titulo": "Modulo Insumos reabierto · 2026-08",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false
      },
      {
        "id": "cmwwca8we000ugotyrixqy96z",
        "titulo": "Cierre Contratistas listo · 2026-08",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false
      },
      {
        "id": "cmwwc6vfi003050tyw7qh2co0",
        "titulo": "Modulo Contratistas reabierto · 2026-08",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false
      },
      {
        "id": "cmwwbtopt001k50tywez2dxvj",
        "titulo": "Modulo Insumos reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false
      },
      {
        "id": "cmwwbtooq001g50tykug62zlu",
        "titulo": "Cierre Insumos listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false
      },
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false
      }
    ]
  },
  "campanaClara": {
    "status": 200,
    "items": [
      {
        "id": "cmwwccr9j005lgoty5bsfomf4",
        "titulo": "Reapertura Activo fijo · 2026-08",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false
      },
      {
        "id": "cmwwca9rg001zgoty6fmojidd",
        "titulo": "Cierre Insumos listo · 2026-08",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false
      },
      {
        "id": "cmwwca9hp001lgotynzs8ois8",
        "titulo": "Modulo Insumos reabierto · 2026-08",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false
      },
      {
        "id": "cmwwca8we000ugotyrixqy96z",
        "titulo": "Cierre Contratistas listo · 2026-08",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false
      },
      {
        "id": "cmwwc6vfi003050tyw7qh2co0",
        "titulo": "Modulo Contratistas reabierto · 2026-08",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false
      },
      {
        "id": "cmwwbtopt001k50tywez2dxvj",
        "titulo": "Modulo Insumos reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false
      },
      {
        "id": "cmwwbtooq001g50tykug62zlu",
        "titulo": "Cierre Insumos listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false
      },
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false
      },
      {
        "id": "cmwuy8r170004t8tyhm8ec88a",
        "titulo": "Nota de cobro 2 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": false
      },
      {
        "id": "cmwvbtyjg00296oty08v26jiw",
        "titulo": "Nota de cobro 3 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true
      }
    ]
  },
  "auditoriaContabilidad": {
    "status": 403,
    "n": 0,
    "sample": []
  }
}
```

## Cronologia

| # | Paso | Detalle |
|---|---|---|
| 1 | USERS | admin,paula,bruno,clara,hugo,natalia,elena |
| 2 | SETUP | VB HTTP 200 |
| 3 | PERIODO | cmwm1ke2k0000rgty5fe4tjze 2026-08 CERRADO |
| 4 | SETUP | VB abrir HTTP 201 PENDIENTE_EJECUCION |
| 5 | SETUP | reabrir-ciclo HTTP 201 ABIERTO {"id":"cmwm1ke2k0000rgty5fe4tjze","codigo":"2026-08","anio":2026,"mes":8,"fechaDesde":"2026-08-01","fechaHasta":"2026-08-31","estado":"ABIERTO","activo":false,"empresaId":"EMP-EXPORT","solicitudReaperturaModuloId":"cmwwc |
| 6 | SETUP | ejecutar abrir HTTP 201 EJECUTADA {"id":"cmwwcgbq800afgotylk9id2hy","modulo":"CONTRATISTAS","periodo":"2026-08","motivo":"QA CU13 solicitud pendiente CTR","solicitanteId":"U-EX-PAULA","solicitanteNombre":"Paula Mendez","estado":"EJECUTADA","cicloContable |
| 7 | INS | cuentas cierre HTTP 200 {"ok":true} |
| 8 | CTR | reabrir modulo HTTP 403 Use reapertura-modulo/ejecutar (contabilidad) tras el VB de jefatura, o solicite reapertura. |
| 9 | CTR | borra tarifa solapada cmwwc6uvk002a50tyuuxzv9ck HTTP 200 {"ok":true} |
| 10 | CTR | usa labor=PACK-CER act=SEL-CER nTarifas=2 precio=12500 |
| 11 | CTR | ingreso r1 HTTP 201 id=cmwwcgxsj00b2goty1dber8e8 {"id":"cmwwcgxsj00b2goty1dber8e8","fecha":"2026-08-12","contratistaId":"CTR-EX-PACK","contratista":"Cuadrillas Packing Export Ltda","centroCostoId":"CC-EX-PACK","centroCosto":"Packing export","laborId":"LAB-EX-PACK","lab |
| 12 | CTR | proforma r1 HTTP 201 BORRADOR {"id":"cmwwcgxtz00b3gotyxn80p7j9","numero":"PF-CU13-08-1-8217","contratistaId":"CTR-EX-PACK","contratista":"Cuadrillas Packing Export Ltda","cuentaGastoId":"cmwmngc8h00bac4ty36h1sk07","empresaId":"EMP-EXPORT","periodo":" |
| 13 | CTR | definitiva r1 HTTP 400 undefined No hay grupos de aprobación de proformas. Marque Contratistas (Proformas) en la rama del organigrama. |
| 14 | INS | omitido r1: bodega ya cerrada |
| 15 | AF | reusa activo cmwwccqar004jgoty1rpcnuxg AF-000001 |
| 16 | CTR | pre-cierre cerrado=false HTTP 200 {"id":"cmww3zz4h0001dstybcg56393","periodo":"2026-08","cerrado":false,"reabiertoEnCiclo":false,"montoTotal":0,"monedaTc":"USD","tiposCambio":{"CLP":1},"glosa":"QA CU13 segundo cierre CTR 2026-08","proformaIds":[],"profor |
| 17 | CTR | cierre1 HTTP 201 {"status":201,"data":{"id":"cmww3zz4h0001dstybcg56393","cerrado":true,"periodo":"2026-08","monto":0},"msg":"{\"id\":\"cmww3zz4h0001dstybcg56393\",\"periodo\":\"2026-08\",\"cerrado\":true,\"reabiertoEnCiclo\":false,\"montoTotal\":0,\"monedaT |
| 18 | INS | pre-cierre cerrado=true HTTP 200 {"periodo":"2026-08","cierreId":"cmwwca909000xgotyj96m1yau","cerrado":true,"eventosCicloReapertura":[{"id":"cmwwcdxgk007mgoty8vj2m6s0","accion":"REABRIR","motivo":"QA CU13 ejecutar INS","usuarioNombre":"Clara Vidal","cre |
| 19 | AF | pre-cierre cerrado=true HTTP 200 {"periodoYm":"2026-08","total":35698,"ipc":0.4,"lineas":[{"activoFijoId":"cmwwccqar004jgoty1rpcnuxg","codigo":"AF-000001","nombre":"Camara frio packing QA","familia":"Maquinarias y equipos","nroFactura":"F-CU13-08-11772" |
| 20 | CONTA | cerrar1 HTTP 201 CERRADO {"id":"cmwm1ke2k0000rgty5fe4tjze","codigo":"2026-08","anio":2026,"mes":8,"fechaDesde":"2026-08-01","fechaHasta":"2026-08-31","estado":"CERRADO","activo":false,"empresaId":"EMP-EXPORT"} |
| 21 | CTR | solicitud1 HTTP 201 PENDIENTE cmwwcgy2r00bagotyvkq00jcq {"id":"cmwwcgy2r00bagotyvkq00jcq","modulo":"CONTRATISTAS","periodo":"2026-08","motivo":"QA CU13 solicitud CTR 2026-08","solicitanteId":"U-EX-PAULA","solicitanteNombre":"Paula Mendez","estado":"PENDIENTE","cicloContableRe |
| 22 | CTR | Bruno VB HTTP 201 PENDIENTE_EJECUCION {"id":"cmwwcgy2r00bagotyvkq00jcq","modulo":"CONTRATISTAS","periodo":"2026-08","motivo":"QA CU13 solicitud CTR 2026-08","solicitanteId":"U-EX-PAULA","solicitanteNombre":"Paula Mendez","estado":"PENDIENTE_EJECUCION","ciclo |
| 23 | CTR | reabrir-ciclo HTTP 201 ABIERTO {"id":"cmwm1ke2k0000rgty5fe4tjze","codigo":"2026-08","anio":2026,"mes":8,"fechaDesde":"2026-08-01","fechaHasta":"2026-08-31","estado":"ABIERTO","activo":false,"empresaId":"EMP-EXPORT","solicitudReaperturaModuloId":"cmwwc |
| 24 | CTR | ejecutar HTTP 201 EJECUTADA {"id":"cmwwcgy2r00bagotyvkq00jcq","modulo":"CONTRATISTAS","periodo":"2026-08","motivo":"QA CU13 solicitud CTR 2026-08","solicitanteId":"U-EX-PAULA","solicitanteNombre":"Paula Mendez","estado":"EJECUTADA","cicloContableRe |
| 25 | CTR | reabrir modulo HTTP 403 Use reapertura-modulo/ejecutar (contabilidad) tras el VB de jefatura, o solicite reapertura. |
| 26 | CTR | usa labor=PACK-CER act=SEL-CER nTarifas=1 precio=12500 |
| 27 | CTR | ingreso r2 HTTP 201 id=cmwwcgybv00blgotyls6h37tp {"id":"cmwwcgybv00blgotyls6h37tp","fecha":"2026-08-20","contratistaId":"CTR-EX-PACK","contratista":"Cuadrillas Packing Export Ltda","centroCostoId":"CC-EX-PACK","centroCosto":"Packing export","laborId":"LAB-EX-PACK","lab |
| 28 | CTR | proforma r2 HTTP 201 BORRADOR {"id":"cmwwcgyd500bmgotybky848kw","numero":"PF-CU13-08-2-8906","contratistaId":"CTR-EX-PACK","contratista":"Cuadrillas Packing Export Ltda","cuentaGastoId":"cmwmngc8h00bac4ty36h1sk07","empresaId":"EMP-EXPORT","periodo":" |
| 29 | CTR | definitiva r2 HTTP 400 undefined No hay grupos de aprobación de proformas. Marque Contratistas (Proformas) en la rama del organigrama. |
| 30 | CTR | cierre2 HTTP 201 {"status":201,"data":{"id":"cmww3zz4h0001dstybcg56393","cerrado":true,"periodo":"2026-08","monto":0},"msg":"{\"id\":\"cmww3zz4h0001dstybcg56393\",\"periodo\":\"2026-08\",\"cerrado\":true,\"reabiertoEnCiclo\":false,\"montoTotal\":0,\"monedaT |
| 31 | CTR | cerrar conta HTTP 201 CERRADO |
| 32 | CTR | solicitud pendiente HTTP 201 PENDIENTE cmwwcgyf800btgotyk0lru2kw |
| 33 | INS | CU-13 ya ejecutado en este periodo; no se repite |
| 34 | AF | CU-13 ya ejecutado en este periodo; no se repite |

## Capturas

- campana: evidencia/cu13-campana-clara.png
- ctr: evidencia/cu13-contratistas-cierre.png
- ins: evidencia/cu13-insumos-cierre.png
- af: evidencia/cu13-activo-fijo-cierre.png
- conta: evidencia/cu13-contabilidad-periodos.png

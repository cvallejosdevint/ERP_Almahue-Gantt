# Item 19/20 - ciclo tres modulos (cierre, reapertura, re-cierre, solicitud activa)

Fecha: 2026-11-25T16:18:23
Empresa EMP-EXPORT · Periodo **2026-11**

Usuarios: Paula solicita · Bruno jefatura CTR · Hugo jefatura Insumos · Natalia jefatura AF · Clara contabilidad (notificaciones).

## Resultado por modulo

```json
{
  "contratistas": {
    "nombre": "CTR",
    "moduloApi": "CONTRATISTAS",
    "getInicial": {
      "status": 200,
      "cerrado": true,
      "id": "cmwwbshgj000k50ty4aca0rk9"
    },
    "primerCierre": {
      "status": 200,
      "data": {
        "reused": true
      }
    },
    "notifTrasPrimerCierre": [
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      }
    ],
    "solicitud1": {
      "status": 201,
      "id": "cmwwbtobc000t50tyat3rg87v",
      "estado": "PENDIENTE"
    },
    "notifJefeTrasSolicitud": [
      {
        "id": "cmwwbtobj000u50tycadtz4mf",
        "titulo": "Solicitud reapertura Contratistas · 2026-11",
        "tipo": "REAPERTURA_MODULO_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.815Z"
      },
      {
        "id": "cmww5ttqq0009ycty563t9ynw",
        "titulo": "Reapertura ejecutada · 2026-09",
        "tipo": "INFO",
        "leida": false,
        "createdAt": "2026-11-25T13:29:12.146Z"
      },
      {
        "id": "cmww56ohe000xqwtyn8d384il",
        "titulo": "Solicitud reapertura Contratistas · 2026-08",
        "tipo": "REAPERTURA_MODULO_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-25T13:11:12.242Z"
      },
      {
        "id": "cmww51rel0006qwtyeubupss0",
        "titulo": "Solicitud reapertura Contratistas · 2026-10",
        "tipo": "REAPERTURA_MODULO_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-25T13:07:22.749Z"
      },
      {
        "id": "cmww3zzjr001ef4tyx3qivbrj",
        "titulo": "Solicitud enviada · 2026-08",
        "tipo": "INFO",
        "leida": false,
        "createdAt": "2026-11-25T12:38:00.375Z"
      }
    ],
    "notifClaraTrasSolicitud": [
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      },
      {
        "id": "cmwuy8r170004t8tyhm8ec88a",
        "titulo": "Nota de cobro 2 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-24T17:09:05.371Z"
      },
      {
        "id": "cmwvbtyjg00296oty08v26jiw",
        "titulo": "Nota de cobro 3 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T23:29:29.884Z"
      },
      {
        "id": "cmwuy4mc30001t8tyepwqihq4",
        "titulo": "Nota de cobro 1 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T17:05:52.659Z"
      }
    ],
    "vb1": {
      "status": 201,
      "estado": "PENDIENTE_EJECUCION"
    },
    "notifClaraTrasVb": [
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Reapertura Contratistas · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      },
      {
        "id": "cmwuy8r170004t8tyhm8ec88a",
        "titulo": "Nota de cobro 2 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-24T17:09:05.371Z"
      },
      {
        "id": "cmwvbtyjg00296oty08v26jiw",
        "titulo": "Nota de cobro 3 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T23:29:29.884Z"
      },
      {
        "id": "cmwuy4mc30001t8tyepwqihq4",
        "titulo": "Nota de cobro 1 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T17:05:52.659Z"
      }
    ],
    "ejecutar1": {
      "status": 201,
      "estado": "EJECUTADA"
    },
    "trasReabrir": {
      "cerrado": false,
      "id": "cmwwbshgj000k50ty4aca0rk9"
    },
    "segundoCierre": {
      "status": 201,
      "data": {
        "id": "cmwwbshgj000k50ty4aca0rk9",
        "cerrado": true,
        "periodo": "2026-11",
        "monto": 446000,
        "asiento": "20260007"
      }
    },
    "notifTrasSegundoCierre": [
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.127Z"
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      },
      {
        "id": "cmwuy8r170004t8tyhm8ec88a",
        "titulo": "Nota de cobro 2 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-24T17:09:05.371Z"
      },
      {
        "id": "cmwvbtyjg00296oty08v26jiw",
        "titulo": "Nota de cobro 3 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T23:29:29.884Z"
      },
      {
        "id": "cmwuy4mc30001t8tyepwqihq4",
        "titulo": "Nota de cobro 1 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T17:05:52.659Z"
      }
    ],
    "solicitudActiva": {
      "status": 201,
      "id": "cmwwbtoku001950tyv2yd6qt4",
      "estado": "PENDIENTE"
    },
    "auditoria": {
      "status": 200,
      "n": 43,
      "sample": [
        {
          "accion": "CERRAR",
          "entidad": "PERIODO",
          "entidadId": "cmwwbshgj000k50ty4aca0rk9",
          "usuario": "Bruno Lagos",
          "at": "2026-11-25T16:17:03.118Z"
        },
        {
          "accion": "REABRIR",
          "entidad": "PERIODO",
          "entidadId": "cmwwbshgj000k50ty4aca0rk9",
          "usuario": "Clara Vidal",
          "at": "2026-11-25T16:17:03.031Z"
        },
        {
          "accion": "CERRAR",
          "entidad": "PERIODO",
          "entidadId": "cmwwbshgj000k50ty4aca0rk9",
          "usuario": "Bruno Lagos",
          "at": "2026-11-25T16:16:07.284Z"
        },
        {
          "accion": "REABRIR",
          "entidad": "PERIODO",
          "entidadId": "cmww40c710002p8tyxou7e7vo",
          "usuario": "Clara Vidal",
          "at": "2026-11-25T13:38:19.041Z"
        },
        {
          "accion": "DEFINITIVA",
          "entidad": "PROFORMA",
          "entidadId": "cmwtbkhcu000snctyg40fh23w",
          "usuario": "Bruno Lagos",
          "at": "2026-11-23T13:47:46.344Z"
        },
        {
          "accion": "PENDIENTE_APROBACION",
          "entidad": "PROFORMA",
          "entidadId": "cmwtbkhcu000snctyg40fh23w",
          "usuario": "Paula Mendez",
          "at": "2026-11-23T13:46:35.580Z"
        }
      ]
    }
  },
  "insumos": {
    "nombre": "INS",
    "moduloApi": "INSUMOS",
    "getInicial": {
      "status": 200,
      "cerrado": false,
      "id": "cmwvhe21n0004bctyzvot2r0g"
    },
    "primerCierre": {
      "status": 201,
      "data": {
        "periodo": "2026-11",
        "monto": 2100,
        "asiento": "20260008"
      }
    },
    "notifTrasPrimerCierre": [
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.127Z"
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      }
    ],
    "solicitud1": {
      "status": 201,
      "id": "cmwwbtop4001h50tyvve7notg",
      "estado": "PENDIENTE"
    },
    "notifJefeTrasSolicitud": [
      {
        "id": "cmwwbtop7001i50tye7uogokp",
        "titulo": "Solicitud reapertura Insumos · 2026-11",
        "tipo": "REAPERTURA_MODULO_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.307Z"
      }
    ],
    "notifClaraTrasSolicitud": [
      {
        "id": "cmwwbtooq001g50tykug62zlu",
        "titulo": "Cierre Insumos listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.290Z"
      },
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.127Z"
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      },
      {
        "id": "cmwuy8r170004t8tyhm8ec88a",
        "titulo": "Nota de cobro 2 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-24T17:09:05.371Z"
      }
    ],
    "vb1": {
      "status": 201,
      "estado": "PENDIENTE_EJECUCION"
    },
    "notifClaraTrasVb": [
      {
        "id": "cmwwbtopt001k50tywez2dxvj",
        "titulo": "Reapertura Insumos · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.329Z"
      },
      {
        "id": "cmwwbtooq001g50tykug62zlu",
        "titulo": "Cierre Insumos listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.290Z"
      },
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.127Z"
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      },
      {
        "id": "cmwuy8r170004t8tyhm8ec88a",
        "titulo": "Nota de cobro 2 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-24T17:09:05.371Z"
      },
      {
        "id": "cmwvbtyjg00296oty08v26jiw",
        "titulo": "Nota de cobro 3 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T23:29:29.884Z"
      },
      {
        "id": "cmwuy4mc30001t8tyepwqihq4",
        "titulo": "Nota de cobro 1 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T17:05:52.659Z"
      }
    ],
    "ejecutar1": {
      "status": 201,
      "estado": "EJECUTADA"
    },
    "trasReabrir": {
      "cerrado": false,
      "id": "cmwvhe21n0004bctyzvot2r0g"
    },
    "segundoCierre": {
      "status": 201,
      "data": {
        "periodo": "2026-11",
        "monto": 2100,
        "asiento": "20260010"
      }
    },
    "notifTrasSegundoCierre": [
      {
        "id": "cmwwbtopt001k50tywez2dxvj",
        "titulo": "Modulo Insumos reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.329Z"
      },
      {
        "id": "cmwwbtooq001g50tykug62zlu",
        "titulo": "Cierre Insumos listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.290Z"
      },
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.127Z"
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      },
      {
        "id": "cmwuy8r170004t8tyhm8ec88a",
        "titulo": "Nota de cobro 2 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-24T17:09:05.371Z"
      },
      {
        "id": "cmwvbtyjg00296oty08v26jiw",
        "titulo": "Nota de cobro 3 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T23:29:29.884Z"
      },
      {
        "id": "cmwuy4mc30001t8tyepwqihq4",
        "titulo": "Nota de cobro 1 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T17:05:52.659Z"
      }
    ],
    "solicitudActiva": {
      "status": 201,
      "id": "cmwwbtoxg001x50tyffpyhqd1",
      "estado": "PENDIENTE"
    },
    "auditoria": {
      "status": 403,
      "n": 0,
      "sample": []
    }
  },
  "activoFijo": {
    "nombre": "AF",
    "moduloApi": "ACTIVO_FIJO",
    "getInicial": {
      "status": 200,
      "cerrado": false
    },
    "primerCierre": {
      "status": 400,
      "data": {
        "message": "No hay depreciación en ese periodo"
      }
    },
    "notifTrasPrimerCierre": [
      {
        "id": "cmwwbtopt001k50tywez2dxvj",
        "titulo": "Modulo Insumos reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.329Z"
      },
      {
        "id": "cmwwbtooq001g50tykug62zlu",
        "titulo": "Cierre Insumos listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.290Z"
      },
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.127Z"
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      }
    ],
    "solicitud1": {
      "status": 400,
      "msg": "El traspaso de Activo fijo de 2026-11 no esta cerrado"
    },
    "notifJefeTrasSolicitud": [
      {
        "id": "cmwtkjr6b007vcktywnryoykz",
        "titulo": "OC OC-2026-0012 pendiente",
        "tipo": "OC_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-23T17:57:57.971Z"
      },
      {
        "id": "cmwtk53ry0072cktyxsfsknn5",
        "titulo": "OC OC-2026-0011 pendiente",
        "tipo": "OC_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-23T17:46:34.462Z"
      },
      {
        "id": "cmwtjy18t0068cktyqae7eh49",
        "titulo": "OC OC-2026-0010 pendiente",
        "tipo": "OC_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-23T17:41:04.589Z"
      },
      {
        "id": "cmwtjucng005vcktynw15bxr3",
        "titulo": "OC OC-2026-0009 pendiente",
        "tipo": "OC_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-23T17:38:12.748Z"
      },
      {
        "id": "cmwtivkss004ecktybtrcplu4",
        "titulo": "OC OC-2026-0008 pendiente",
        "tipo": "OC_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-23T17:11:10.348Z"
      }
    ],
    "notifClaraTrasSolicitud": [
      {
        "id": "cmwwbtopt001k50tywez2dxvj",
        "titulo": "Modulo Insumos reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.329Z"
      },
      {
        "id": "cmwwbtooq001g50tykug62zlu",
        "titulo": "Cierre Insumos listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.290Z"
      },
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.127Z"
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      }
    ],
    "notifClaraTrasVb": [
      {
        "id": "cmwwbtopt001k50tywez2dxvj",
        "titulo": "Modulo Insumos reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.329Z"
      },
      {
        "id": "cmwwbtooq001g50tykug62zlu",
        "titulo": "Cierre Insumos listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.290Z"
      },
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.127Z"
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      },
      {
        "id": "cmwuy8r170004t8tyhm8ec88a",
        "titulo": "Nota de cobro 2 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-24T17:09:05.371Z"
      },
      {
        "id": "cmwvbtyjg00296oty08v26jiw",
        "titulo": "Nota de cobro 3 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T23:29:29.884Z"
      },
      {
        "id": "cmwuy4mc30001t8tyepwqihq4",
        "titulo": "Nota de cobro 1 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T17:05:52.659Z"
      }
    ],
    "trasReabrir": {
      "cerrado": false
    },
    "segundoCierre": {
      "status": 400,
      "data": {
        "message": "No hay depreciación en ese periodo"
      }
    },
    "notifTrasSegundoCierre": [
      {
        "id": "cmwwbtopt001k50tywez2dxvj",
        "titulo": "Modulo Insumos reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.329Z"
      },
      {
        "id": "cmwwbtooq001g50tykug62zlu",
        "titulo": "Cierre Insumos listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.290Z"
      },
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.127Z"
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      },
      {
        "id": "cmwuy8r170004t8tyhm8ec88a",
        "titulo": "Nota de cobro 2 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-24T17:09:05.371Z"
      },
      {
        "id": "cmwvbtyjg00296oty08v26jiw",
        "titulo": "Nota de cobro 3 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T23:29:29.884Z"
      },
      {
        "id": "cmwuy4mc30001t8tyepwqihq4",
        "titulo": "Nota de cobro 1 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T17:05:52.659Z"
      }
    ],
    "solicitudActiva": {
      "status": 400,
      "msg": "El traspaso de Activo fijo de 2026-11 no esta cerrado"
    },
    "auditoria": {
      "status": 403,
      "n": 0,
      "sample": []
    }
  },
  "auditoriaContabilidad": {
    "status": 403,
    "n": 0,
    "sample": []
  },
  "campanaClaraFinal": {
    "status": 200,
    "items": [
      {
        "id": "cmwwbtopt001k50tywez2dxvj",
        "titulo": "Modulo Insumos reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.329Z"
      },
      {
        "id": "cmwwbtooq001g50tykug62zlu",
        "titulo": "Cierre Insumos listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.290Z"
      },
      {
        "id": "cmwwbtok7001850tydh5qcgr5",
        "titulo": "Cierre Contratistas listo · 2026-11",
        "tipo": "MODULO_RECIERRE_PENDIENTE_CONTABLE",
        "leida": false,
        "createdAt": "2026-11-25T16:17:03.127Z"
      },
      {
        "id": "cmwwbtocf000w50tyh9d9jhlf",
        "titulo": "Modulo Contratistas reabierto · 2026-11",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T16:17:02.847Z"
      },
      {
        "id": "cmww65jqw000spktyxb08dldn",
        "titulo": "Modulo Contratistas reabierto · 2026-09",
        "tipo": "REAPERTURA_MODULO_CONTABILIDAD",
        "leida": false,
        "createdAt": "2026-11-25T13:38:19.064Z"
      },
      {
        "id": "cmwuy8r170004t8tyhm8ec88a",
        "titulo": "Nota de cobro 2 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": false,
        "createdAt": "2026-11-24T17:09:05.371Z"
      },
      {
        "id": "cmwvbtyjg00296oty08v26jiw",
        "titulo": "Nota de cobro 3 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T23:29:29.884Z"
      },
      {
        "id": "cmwuy4mc30001t8tyepwqihq4",
        "titulo": "Nota de cobro 1 pendiente",
        "tipo": "NCB_PENDIENTE",
        "leida": true,
        "createdAt": "2026-11-24T17:05:52.659Z"
      }
    ]
  }
}
```

## Cronologia

| # | Paso | Detalle |
|---|---|---|
| 1 | USERS | {"admin":"U-1","paula":"U-EX-PAULA","bruno":"U-EX-BRUNO","clara":"U-EX-CLARA","hugo":"U-EX-HUGO","natalia":"U-EX-NATALIA"} |
| 2 | SETUP | VB param HTTP 200 CTR=Bruno INS=Hugo AF=Natalia CONTA=Clara |
| 3 | CTR | estado inicial cerrado=true HTTP 200 |
| 4 | CTR | ya estaba cerrado; se reutiliza |
| 5 | CTR | notifs Clara post-cierre relevantes=1 |
| 6 | CTR | Paula solicitud1 HTTP 201 id=cmwwbtobc000t50tyat3rg87v estado=PENDIENTE  |
| 7 | CTR | Bruno VB HTTP 201 estado=PENDIENTE_EJECUCION  |
| 8 | CTR | Clara ejecutar HTTP 201 estado=EJECUTADA  |
| 9 | CTR | segundo cierre HTTP 201 {"id":"cmwwbshgj000k50ty4aca0rk9","cerrado":true,"periodo":"2026-11","monto":446000,"asiento":"20260007"} |
| 10 | CTR | Paula solicitud activa HTTP 201 id=cmwwbtoku001950tyv2yd6qt4 estado=PENDIENTE |
| 11 | CTR | auditoria HTTP 200 filas=43 |
| 12 | INS | estado inicial cerrado=false HTTP 200 |
| 13 | INS | primer cierre HTTP 201 {"periodo":"2026-11","monto":2100,"asiento":"20260008"} |
| 14 | INS | notifs Clara post-cierre relevantes=3 |
| 15 | INS | Paula solicitud1 HTTP 201 id=cmwwbtop4001h50tyvve7notg estado=PENDIENTE  |
| 16 | INS | Hugo VB HTTP 201 estado=PENDIENTE_EJECUCION  |
| 17 | INS | Clara ejecutar HTTP 201 estado=EJECUTADA  |
| 18 | INS | segundo cierre HTTP 201 {"periodo":"2026-11","monto":2100,"asiento":"20260010"} |
| 19 | INS | Paula solicitud activa HTTP 201 id=cmwwbtoxg001x50tyffpyhqd1 estado=PENDIENTE |
| 20 | INS | auditoria HTTP 403 filas=0 |
| 21 | AF | estado inicial cerrado=false HTTP 200 |
| 22 | AF | primer cierre HTTP 400 {"message":"No hay depreciación en ese periodo"} |
| 23 | AF | notifs Clara post-cierre relevantes=5 |
| 24 | AF | Paula solicitud1 HTTP 400 id=undefined estado=undefined El traspaso de Activo fijo de 2026-11 no esta cerrado |
| 25 | AF | segundo cierre HTTP 400 {"message":"No hay depreciación en ese periodo"} |
| 26 | AF | Paula solicitud activa HTTP 400 id=undefined estado=undefined |
| 27 | AF | auditoria HTTP 403 filas=0 |

## Capturas

- campanaClara: evidencia/p19-campana-clara-contabilidad.png
- ctr: evidencia/p19-contratistas-cierre.png
- ctrAud: evidencia/p19-contratistas-auditoria.png
- ins: evidencia/p19-insumos-cierre.png
- insAud: evidencia/p19-insumos-auditoria.png
- af: evidencia/p19-activo-fijo-cierre.png
- conta: evidencia/p19-contabilidad-auditoria.png

No incluye JWT.

# Plan recorrido CTR → Compras → Contabilidad (abril 2026)

**Entorno:** local `http://localhost:5174` · API `http://localhost:3001/api/v1`  
**Empresa:** `EMP-EXPORT` (ALMAHUE EXPORT SPA)  
**Periodo objetivo:** `2026-04` (abril) - mes sin periodo previo en BD local (no usar 2026-08 muestra ni 2026-06/10 ya tocados)  
**Regla:** no usar `admin@almahue.local` salvo preparar parametros / organigrama / periodo.  
**PIN aprobaciones (si aplica OC):** `4821`  
**Passwords operadores:** `demo123` (cuentas `@almahuexport.cl`)

Resultados: `docs/qa/resultados/2026-11-11-recorrido-ctr-compras-conta-abril/`

---

## 1. Actores (cuentas reales a ubicar en organigrama)

| Rol en el flujo | Cuenta | Rol API | Cargo organigrama (prep admin) | Rama |
|---|---|---|---|---|
| Digita CTR / ingresos / proformas | `pmendez@almahuexport.cl` (Paula Mendez) | ROL-CTR | `CTR-DIG` rango 4 (crear) | CONTRATISTAS |
| Confirma DEFINITIVA / VºBº CTR reversa | `blagos@almahuexport.cl` (Bruno Lagos) | ROL-CTR | `CTR-JEF` rango 3 (crear) bajo `CTR-GER` | CONTRATISTAS |
| Libro compras / asociar DTE | `erojas@almahuexport.cl` (Elena Rojas) | ROL-COMPRAS | miembro `ADM-GER` o cargo compras Admin | ADMINISTRACION |
| Compras backup / rechazo DTE | `fcastro@almahuexport.cl` (Felipe Castro) | ROL-COMPRAS | mismo tramo Admin | ADMINISTRACION |
| Contabilidad / VºBº Conta / asiento | `cvidal@almahuexport.cl` (Clara Vidal) | ROL-CONTA | `ADM-JEF-CONT` rango 3 (crear) | ADMINISTRACION |
| Gerencia (tope / rechazo escalado) | `nbravo@almahuexport.cl` (Natalia Bravo) | ROL-GERENCIA | `CTR-GER` o `ADM-GER` | CONTRATISTAS/ADMIN |
| Solo prep | `admin@almahue.local` | ROL-1 | GG-01 | DIRECCION |

**Parametro VºBº de reversa (Admin › VºBº de reversa):**

- 1º Contratistas = Bruno (`blagos@…`)
- 2º Contabilidad = Clara (`cvidal@…`)

---

## 2. Datos maestros a crear / reutilizar

| Dato | Valor | Quien |
|---|---|---|
| Periodo contable | `2026-04` ABIERTO + activo | Admin |
| Periodo cierre CTR | abierto para `2026-04` | tras prep / al entrar Traspaso |
| Contratista QA | `CTR-ABR26` · RUT `76.900.426-K` · Servicios Agricolas Abril SpA | Paula |
| Labor / actividad / tarifa | Labor cosecha abril · actividad jornal · tarifa CLP | Paula |
| Centro de costo | CC vigente EMP-EXPORT (reutilizar) | Paula |
| Fechas ingresos | `2026-04-07`, `2026-04-08`, `2026-04-09` | Paula |
| Proforma A | `PF-ABR26-A` neto **120.000** CLP · periodo 2026-04 | Paula → Bruno DEFINITIVA |
| Proforma B | `PF-ABR26-B` neto **80.000** CLP · periodo 2026-04 | Paula → Bruno DEFINITIVA |
| Proforma C (rechazo/edicion) | `PF-ABR26-C` neto **50.000** → editar a **55.000** → eliminar borrador o no pasar a definitiva | Paula |
| Factura GoSocket (emulada) | Folio **90426** · tipo 33 · emisor = RUT contratista · neto **200.000** · IVA **38.000** · total **238.000** · fecha `2026-04-15` · `gosocketGlobalDocumentId=QA-ABR26-90426` · estado PENDIENTE | Elena (POST libro / UI asociar) |
| Asociacion | Factura 90426 ↔ PF-ABR26-A + PF-ABR26-B (saldo 0) | Elena |
| Contabilizacion | Registro → CONTABILIZADA · asiento gasto/proveedores | Elena o Clara |
| Cierre CTR | Traspaso periodo `2026-04` → asiento cierre | Bruno / Clara segun pantalla |
| Reversa post-cierre | Solicitud formal → VºBº Bruno → VºBº Clara → edicion controlada | Paula / Bruno / Clara |

---

## 3. Payloads / request esperados (front → API)

Sin JWT en evidencia. Cuerpos tipicos:

### 3.1 Ingreso diario

`POST /ingresos-contratista`

```json
{
  "fecha": "2026-04-07",
  "contratistaId": "<id>",
  "laborId": "<id>",
  "actividadId": "<id>",
  "centroCostoId": "<id>",
  "cantidad": 8,
  "tarifa": 13000,
  "monto": 104000,
  "moneda": "CLP"
}
```

Esperado: `201` · aparece en listado periodo 2026-04.

### 3.2 Proforma

`POST /proformas-contratista`

```json
{
  "numero": "PF-ABR26-A",
  "contratistaId": "<id>",
  "periodo": "2026-04",
  "montoNeto": 120000,
  "moneda": "CLP"
}
```

Esperado: `BORRADOR`.  
`POST .../definitiva` (Bruno, sin PIN cadena): `DEFINITIVA`.  
`POST .../solicitar-aprobacion`: 404/400 (sin cadena CTR).

### 3.3 Factura emulada GoSocket (libro)

`POST /registros-compra` (Elena)

```json
{
  "factura": "90426",
  "fecha": "2026-04-15",
  "proveedorFactura": "Servicios Agricolas Abril SpA",
  "proveedorRut": "76.900.426-K",
  "neto": 200000,
  "iva": 38000,
  "total": 238000,
  "moneda": "CLP",
  "tipoDte": "33",
  "estado": "RECIBIDO",
  "proformaIds": ["<idA>", "<idB>"]
}
```

(Si el DTO exige otros campos, completar desde UI Libro › Nueva / sync stub.)  
Esperado: fila en Libro compras periodo abril · badge asociable a proformas · saldo cubierto.

`PATCH /registros-compra/:id` o accion UI **Asociar** con N proformas.  
`POST .../aceptar` / `.../rechazar` (Felipe prueba rechazo en copia o comentario).

### 3.4 Contabilizar

UI Libro › Contabilizar / `PUT` estado `CONTABILIZADA`.  
Esperado: asiento en Contabilidad › Diario / Libro con glosa factura 90426 · debe = haber · cuenta proveedores + gasto.

### 3.5 Cierre CTR

Traspaso › periodo `2026-04` › cerrar.  
Esperado: `PeriodoCierreContratista` cerrado · asiento de traspaso · proformas del mes en bloque verde.

### 3.6 Reversa

Solicitud desde proforma/factura cerrada → bandeja Contabilidad › Solicitudes de reversa.  
VºBº 1 Bruno → VºBº 2 Clara → edicion permitida · historial en Admin › VºBº de reversa.

---

## 4. Matriz de casos (front)

| ID | Modulo | Cuenta | Accion | Esperado |
|---|---|---|---|---|
| PREP-01 | Admin periodos | admin | Crear/activar `2026-04` | ABIERTO |
| PREP-02 | Admin organigrama | admin | Cargos CTR-JEF/CTR-DIG/ADM-JEF-CONT + miembros | visibles en esquema |
| PREP-03 | Admin VºBº | admin | Designar Bruno + Clara | `!` menu desaparece |
| CTR-01 | Ingresos | Paula | Crear 3 ingresos abril | listados |
| CTR-02 | Ingresos | Paula | Editar cantidad de uno | monto recalcula |
| CTR-03 | Ingresos | Paula | Eliminar uno | sale del listado |
| CTR-04 | Proformas | Paula | Crear A/B/C | BORRADOR |
| CTR-05 | Proformas | Paula | Editar C 50k→55k | BORRADOR actualizado |
| CTR-06 | Proformas | Paula | Eliminar C | no listada |
| CTR-07 | Proformas | Bruno | A/B → DEFINITIVA | sin PIN cadena |
| CTR-08 | Proformas | Paula | Adjuntar PDF/DTE a A | adjunto visible |
| CMP-01 | Libro compras | Elena | Alta factura 90426 abril | aparece |
| CMP-02 | Libro | Elena | Asociar A+B | saldo 0 · N:1 |
| CMP-03 | Libro | Felipe | Rechazar otra fila o rechazo comercial | estado RECHAZADO / motivo |
| CMP-04 | Libro | Elena | Contabilizar 90426 | CONTABILIZADA |
| CON-01 | Diario/Libro | Clara | Ver asiento 90426 | cuadrado |
| CTR-09 | Traspaso | Bruno | Cerrar 2026-04 | cerrado + asiento |
| REV-01 | Reversa | Paula | Solicitar reversa PF-A | pendiente VB |
| REV-02 | Reversa | Bruno | VºBº 1 | pasa a Conta |
| REV-03 | Reversa | Clara | VºBº 2 | edicion habilitada |
| REV-04 | Usuarios | Clara | Columna VºBº Contabilidad | badge Contabilidad |
| NEG-01 | CTR | Elena | No crea proforma | 403 / sin menu |
| NEG-02 | Compras | Paula | No contabiliza libro | 403 / sin accion |

---

## 5. Cierre: que se espera

1. Periodo contable `2026-04` sigue ABIERTO o CERRADO segun si se ejecuta cierre contable formal (opcional al final; prioridad cierre CTR).
2. Cierre contratistas `2026-04` = CERRADO con asiento de traspaso.
3. Factura 90426 CONTABILIZADA asociada a PF-A + PF-B.
4. Asiento contable visible (gasto / IVA / proveedores) trazable al registro.
5. Historial VºBº muestra designados Bruno/Clara si hubo reversa.
6. Evidencia: capturas Playwright + tabla PASS/FAIL en resultados (sin JWT).

---

## 6. Orden de ejecucion

1. Prep admin (periodo, cargos, VB).  
2. Front Paula (ingresos + proformas).  
3. Front Bruno (definitivas).  
4. Front Elena (factura + asociar + contabilizar).  
5. Front Clara (asiento).  
6. Front Bruno (cierre traspaso).  
7. Ciclo reversa Paula → Bruno → Clara.  
8. Negativos Elena/Paula.  
9. Informe.

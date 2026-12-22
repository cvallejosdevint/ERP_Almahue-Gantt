# Minuta de sintesis - solicitudes cliente (15-18/12)

| Parametro | Detalle |
|---|---|
| **Fecha de este documento** | 18/12/2026 |
| **Fuentes** | Transcripcion 18/12 (gana). Briefing cadena-por-rol 18/12. PDF 16/12 (semilla de montos/tipos). Transcripcion 16/12. GoSocket 15/12. Planilla Google (export 401, ver seccion 3). |
| **Planilla** | https://docs.google.com/spreadsheets/d/1CXzbGU_zGixqNtsKCKtj98nNfEPo87MD22tVp3Av2o0/edit?gid=1910355815 |
| **Manual** | [`MANUAL_DE_CREACION_DE_USUARIO_Y_APROBACION.pdf`](MANUAL_DE_CREACION_DE_USUARIO_Y_APROBACION.pdf) |
| **Sala 18/12** | Carlos, Fran, Mari. Mario a ratos. Transcripcion: [`transcripcion-2026-12-18-almahue.md`](../../reuniones/transcripciones/transcripcion-2026-12-18-almahue.md) |
| **Sala 16/12** | Carlos, Fran, interlocutora de pruebas. Cita a Mario, Agustin, Pia, Lupe, Sergio. |
| **Sala 15/12** | Pablo Rodriguez, Maria Jesus Rodriguez, Carlos. |

**Jerarquia (18/12):** transcripcion 18/12 (Fran / Mari / MJ / Agustin) > briefing cadena-por-rol 18/12 > PDF 16/12 (semilla de montos y tipos de documento, no motor por area). Carlos/Sergio en sala = hipotesis salvo que Fran/Mari lo confirmen. La maqueta HTML area+reglas queda SUPERSEDIDA.

La transcripcion sigue valiendo donde el briefing no habla. El PDF no arma la cadena.

---

## 1. Motor que manda: cadena por rol (sala 18/12 + briefing)

Principio: **quien es** (rol/cargo), **que puede** (accesos del rol), **hasta cuanto** (tope por concepto y moneda en el rol), **a quien pide** (siguiente eslabon aplanado, default jefe, otros del mismo rol con motivo).

* Cadena lineal de **roles**, no de personas. Un usuario = un rol = una cadena hogar. Si cambia el trabajo, se le cambia el rol. `[22:17]` `[24:08]` `[23:37]`
* Alta: rol eslabon base, luego eslabones (otro rol u otra cadena anidada N, sin ciclos). El motor aplana.
* Topes en el **rol**, filtrados por accesos. Fran: "la encuentro super buena, de que los topes vayan al rol". `[25:55]` `[23:24]` Semilla numerica del PDF (1M / 5M / 300M, OA 2M, pago 3M, ajuste 500k) solo como valor inicial.
* Organigrama **informativo**: jefe de quien, reporteria. Default de jefatura puede leerse de ahi. No escribe escalas. `[20:56]` `[29:49]` `[30:08]`
* Quien crea no firma (eslabon 0). ROL-1 Administrador entra (ultimo tipico) y no firma. PIN = Mi Perfil.
* D4: motor vivo primero **OC**. OV no se reabre. OA / proforma / pago / NC / ajuste: misma forma de dato despues.
* Maqueta [`propuesta-aprobaciones-cadenas.html`](propuesta-aprobaciones-cadenas.html) (area + reglas PDF): **SUPERSEDIDA**.

Detalle fino de solicitud, suplencia y gerencia: seccion **Ajustes post-transcripcion**.

---

## 2. Lo que el cliente cerro el 16/12 (donde el 18/12 no pisa)

### Parametrizacion / copiar

* Modelo: **copiar / traspasar** entre empresas, no una base unica.
* Transversal: plan de cuentas y elementos de costo.
* No transversal: centros de costo (nomenclatura por empresa).
* Cuentas bancarias no se traspasan. Articulos: cada empresa los suyos (16/12); el 18/12 pide articulo ligado a cuenta (prioridad).

### Correos / UM / GoSocket

* Receptor marcado, copia al emisor desmarcada.
* UM codigo numerico transversal.
* Acuses: **32 ERM** > **30 ARR** > **33 ACD**. El **34** es tacito del SII.

---

## 3. Planilla Google

URL: https://docs.google.com/spreadsheets/d/1CXzbGU_zGixqNtsKCKtj98nNfEPo87MD22tVp3Av2o0/edit?gid=1910355815

**Estado 18/12:** export CSV **bloqueado**. Fetch anonimo 401. Chrome Default no tiene cuenta Google. Edge con CDP abre sign-in (Google detecta automatizacion). Snapshot de contraste (no es el Excel de MJ): [`planilla-2026-12-18.csv`](planilla-2026-12-18.csv).

Dueña: Maria Jesus. La planilla la armamos nosotros.

---

## 4. Ajustes post-transcripcion

Si Fran/Mari pisan el briefing, gana la transcripcion. Carlos sigue hipotesis.

### 4.1 Confirman el briefing (olas 1-5 no cambian de rumbo)

| Tema | Minuto | Efecto |
|---|---|---|
| Cadena de roles, no de personas | `[24:08]` | Ola 1 |
| Un usuario, un rol; al cambiar trabajo se cambia el rol | `[22:17]` `[23:37]` | Ola 1 / 3 |
| Topes en el rol | `[23:24]` `[25:55]` | Ola 2 |
| Organigrama = guia / reporteria, no motor | `[20:56]` `[29:49]` | Ola 4 |
| Suplencia en el **usuario**, fechas desde-hasta | `[25:22]` `[25:40]` | Ola 3 (Carlos propone, Fran acepta) |
| Dropdown de personas del siguiente rol | `[27:40]` `[32:46]` | Ola 5 |
| Prod: dejar Fran (Analista contable) y MJ (Administrador) | `[42:45]` `[43:44]` | No reactivar cuentas de prod para test |
| Bastian: eliminar | `[41:08]` | Release 0 |

### 4.2 Pisan o afinan el briefing (cambiar olas 1, 4 y 5)

| Tema | Quien | Minuto | Vs briefing | Ajuste |
|---|---|---|---|---|
| Default = jefe; el resto del mismo rol sale como alternativa **con motivo obligatorio** | Fran + Carlos (Fran cierra) | `[30:16]` `[30:50]` `[34:40]` `[34:58]` | Ola 5 solo decia dropdown si >5 | Default jefe. Cambiar de persona exige motivo. Aviso si no es su jefatura |
| Si el monto no pasa el tope, el aprobador cierra. Si pasa, el **aprobador elige gerente** (alerta "pasa sobre mi") | Fran cierra | `[36:57]` `[38:13]` `[39:39]` | Flatten automatico al siguiente eslabon | Ola 5: al superar tope, combo de gerencia (default el que sigue en organigrama / cadena), no auto-envio mudo |
| Suplencia **no cambia** la gerencia del documento. Si Fran cubre a Jose Tomas (comercial), el siguiente es Martin, no Agustin | Fran | `[31:00]` `[36:15]` `[36:31]` | Briefing: flatten de la cadena del que firma | Ola 1/5: la cadena sigue al **creador / cargo cubierto**, no a la cadena hogar del suplente |
| Fran (analista transversal) debe poder enviar OC a **varias jefaturas** (comex, logistica, planificacion) como backup | Fran | `[24:37]` `[23:24]` | Una sola cadena hogar | Ola 1/2: el rol puede listar jefaturas extra a las que puede pedir (backup), no un segundo rol |
| Organigrama alimenta el **default** de jefe/gerencia, aunque no escriba escalas | Sala | `[34:16]` `[38:47]` | Organigrama 100% desconectado del runtime | Ola 4/5: lectura de jefe para el default; no materializar nodos |
| Roles se nombran como **cargos de la oficina** | Fran | `[24:20]` `[42:56]` | Rol = perfil de permisos | Ola 2: al crear cadena, el rol base es el cargo (Analista contable, Jefatura, Gerencia) |
| Solicitante pide desde tope 0 (todas las OC entran a cadena) | Carlos, Fran si | `[32:59]` `[33:14]` | Semilla PDF tenia rangos 0-5M | Ola 5: no hay OC que salte eslabon 1 por monto bajo |

### 4.3 Fuera de olas 1-5 (no mezclar en el motor)

* Articulo ligado a cuenta contable (prioridad Fran) `[55:57]` `[58:53]`.
* Carga masiva OC DA1 una linea (Mario) `[54:16]`.
* Emitir todos los DTE + PDF antes de productivo (Pablo: representaciones solo pre-prod) `[50:28]` `[51:08]`.
* Excel Comex > OV `[53:17]`.
* Atajo OC > aprobacion pendiente `[49:01]`.
* Plantilla Excel desplazada / cuentas 5 cargan como 4 `[03:14]` `[03:41]`.
* Centro de costo: tipo (productivo, administrativo, inversion, cosecha), especie, variedad opcional, hectareas; fondo descartado `[10:14]` `[11:00]`.
* Codigo empresa 1 ALM / 2 AlmaWeb / 3 Agricola `[45:21]`.
* Orden de menu: Fran sigue perdida; no hay documento del cliente (Release X).
* Dos personas en el mismo usuario: al cambiar de empresa se pisa la sesion del otro (ALM vs AlmaWeb). `[01:13:29]`
* Banco: moneda del mantenedor, no tipeo. Dos monedas = dos cuentas contables. `[01:15:01]`

Carlos en `[14:54]` ("tomar la version anterior de topes") es hipotesis. Fran/Mari cierran el motor por rol.

---

## 5. Decision de trabajo

1. **P0 de aprobaciones:** cadena por rol + anidacion N + topes por accesos. No motor PDF por area.
2. Solicitud OC: default jefe, alternativas del mismo rol con motivo, gerencia a eleccion si pasa tope, suplencia sin mover la gerencia del documento.
3. Organigrama no escribe escalas; si alimenta default de jefe.
4. Catalogo de roles: no rediseñar pantallas de permisos; los roles se alinean a cargos.
5. CC, articulo-cuenta, UM, bancos, acuse 32, carga masiva OC: olas o releases aparte.

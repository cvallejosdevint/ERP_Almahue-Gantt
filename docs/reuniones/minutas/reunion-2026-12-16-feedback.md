# Reunion Almahue - 16/12/2026 Feedback (Minuta)

| Parametro | Detalle |
|---|---|
| **Fecha** | 16/12/2026 (miercoles), grabacion `15:30` (archivo 01:13:22; sala ~00:58) |
| **Tema** | Feedback de pruebas: parametrizacion multiempresa, correos, aprobacion, unidades, temporadas, bancos |
| **Fuente** | `Screen Recording 2026-12-16 153004.mp4` (recuperada del temporal de Recortes; no se habia guardado en Videos) |
| **Copia workspace** | `docs/reuniones/medios/screen-recordings/` (gitignored) |
| **Transcripcion** | [`transcripcion-2026-12-16-feedback.md`](../transcripciones/transcripcion-2026-12-16-feedback.md) |
| **Modelo STT** | faster-whisper `large-v3` cuda float16 + lexico ERP |

**Sala:** Carlos (conduce y graba) y Fran a su lado. La interlocutora de las pruebas no se nombra; es quien cargo tesoreria, centros de costo y la cadena de aprobacion. Cita a Mario, Agustin, Pia, Lupe, Sergio y Pablo (GoSocket), que no conducen esta sala.

Meet: **ALMAHUE ERP - Feedback**. Si esta minuta y la transcripcion chocan, **gana la transcripcion**.

---

## 1. Orden del menu `[01:20 - 02:03]`

* Hay que reordenar y, donde se pueda, juntar funciones que hoy obligan a saltar de modulo. El cliente lo trabaja y lo deja en un documento. No quedo un orden cerrado en la sala.

## 2. Que es transversal y que no `[02:05 - 16:14]`, `[48:01]`

* Sigue el modelo ya armado: **copiar / traspasar** a la otra empresa, no una base en comun. Hoy el boton esta en parametrizacion. `[02:34]`, `[02:50]`
* **Plan de cuentas** y **elementos de costo**: transversales. Todas las empresas usan el mismo plan; unas cuentas mas, otras menos. `[06:09]`, `[06:41]`, `[15:56]`
* **Centros de costo**: no transversales. La nomenclatura es de la empresa (1 ALM, 2 AlmaWeb, 3 Santa Pilar, 4 Los Palos). El codigo y el apellido cambian (Cereza ALM `1000` / Cereza AlmaWeb `2000`). `[03:34]`, `[06:09]`, `[08:07]`
* Al duplicar un centro de costo **no** puede nacer con el mismo codigo. Propuesta de Carlos, pendiente de gerencia: un identificador comun invisible, codigo y nombre editables por empresa, marca informativa de multiempresa, y un traspaso donde se eligen cuales van, se edita el nombre y el codigo sale con el correlativo de la empresa destino. El prefijo se parametriza por empresa para no tocar codigo al crear una empresa nueva. `[04:28]`, `[09:12]`, `[11:26]`, `[13:24]`, `[15:22]`
* La relacion cuenta ↔ centro de costo **no** viaja en la copia: es de cada empresa. `[06:20]`
* Articulos: no se cerro. La exportadora no quiere ver el paño de articulos que no usa. Quedo como alternativa que cada empresa cree los suyos. `[14:35]`
* **Cuentas bancarias no se traspasan.** `[48:07]`
* Proveedor y cliente: la interlocutora pide que sean transversales ("si se crean en una, que se creen en todas"). No quedo el mismo cierre explicito que plan de cuentas. `[03:23]`

## 3. Correos `[16:35 - 18:50]`

* El aviso al contratista o proveedor (pago de tesoreria, proforma aprobada) si se envia. La copia a quien esta conciliando, no: en temporada llena la casilla.
* Todo envio lleva casilla. La copia al **emisor** viene **desmarcada**. La del receptor (contratista / proveedor) viene **marcada**, y se puede apagar. Flexible, no un envio forzado. `[17:31]`, `[18:05]`, `[18:25]`
* Carlos revisa cada gatillo de correo y agrega esas dos opciones. Si un default no les sirve, avisan y lo cambia.

## 4. Aprobacion: volver al esquema anterior `[19:17 - 37:09]`, `[55:47]`

* El organigrama por ramas confunde. Una persona no debe figurar en dos jefaturas: al emitir no se sabria a quien mandar la orden. `[20:32]`, `[21:41]`
* **Roles y permisos no se tocan.** Se crea el rol del cargo y despues se asigna a la persona. La aprobacion es aparte. `[28:47]`, `[31:09]`
* Acuerdo de fondo: **no** construir un organigrama nuevo. Se rescata el sistema anterior de reglas (lineas / grupos). Nivel de integrantes = solicitantes; a la derecha, aprobadores, cada uno con su monto. Una persona puede estar en varios grupos. Al emitir se **elige** la cadena. `[22:50]`, `[23:10]`, `[32:36]`
* Al emitir, al analista le aparecen **los jefes**, no solo su jefatura directa (como Agrosoft). Topes por jefatura: si el monto supera al jefe elegido, hay que reenviar (ejemplo de ellos: sobre 5 millones, de Fran a su jefatura y de ahi a Agustin). El salto directo a gerencia existe hoy y quieren ir sacandolo. `[26:19]`, `[29:16]`
* Gerencia general puede agregarse sola como ultimo nivel de un grupo nuevo, y el grupo la puede quitar. `[34:21]`, `[35:00]`
* Usuarios agrupados por area (carpetas: contabilidad, abastecimiento, bodega), no una lista plana. Al crear el usuario se le asigna grupo y nivel. `[31:20]`, `[32:21]`, `[36:03]`
* Carlos lo deja listo rescatando esa pantalla, con pruebas, y al dia siguiente confirma si se complico. La parametrizacion de centros de costo no debe atrasar este cambio: prefiere un diseño definitivo. `[55:47]`, `[56:02]`

## 5. Usuarios huerfanos `[37:09 - 39:18]`

* No se pudo desactivar a Bastian Bozo: "uno o mas cargos jerarquicos no existen en esta empresa" (rama de comercio exterior ya borrada).
* Carlos corrige el bloqueo: se puede desactivar **aunque no tenga rama**. A este usuario lo borra de la base porque nunca uso el sistema y no tiene historial.
* En uso real no se elimina: desactivar, para no borrar lo que la persona hizo.

## 6. Unidades de medida `[39:18 - 44:31]`

* **Plantilla** = Excel de ejemplo para cargar cuando no hay datos. **Exportar** = lo que ya esta. **Importar** = subir. Que la plantilla baje solo "kilo" no es un fallo de datos. `[40:36]`
* No eliminar a ciegas. Eliminar solo si no hay historial; si se uso, desactivar. Carlos deja esa comprobacion (hoy las ocupan sobre todo las proformas). `[41:26]`, `[41:41]`
* El codigo pasa a ser **automatico y numerico** (001, 002…), con el nombre aparte. No siglas (GR, CA). `[42:17]`, `[44:21]`

## 7. Temporadas `[44:37 - 47:37]`

* No son transversales: faltaban en una empresa porque no se habian creado ahi, no porque se hubieran borrado. Creadas de nuevo, el ingreso diario ya las muestra.
* Si la temporada no tiene datos, se puede eliminar (sirve para corregir una mal creada). Si ya se uso, **editar o desactivar**, no borrar.

## 8. Bancos `[47:37 - 48:20]`

* Al crear un banco, la **cuenta contable es obligatoria**. Sin ese dato no se crea. No se traspasan entre empresas.

## 9. Carga de prueba y salida a productivo `[48:58 - 54:42]`

* Tesoreria recien se vio al **contabilizar** la factura. Lo vio por el flujo; el modulo lo mira Lupe. `[01:11]`, `[53:39]`
* Ordenes de venta y contratistas entre ALM y AlmaWeb: sin problemas en las pruebas. Centralizacion de compras, aprobada, y quieren seguir probando.
* Hoy cargan plan de cuentas, elementos de costo y centros de costo en **ALM y AlmaWeb**. Se puede borrar despues. `[49:30]`, `[51:58]`
* Mientras GoSocket no salga a productivo, la base es de **prueba**. Carlos respalda lo que pidan conservar (usuarios, parametrizacion) y puede resetear. El historial real se vuelve a cargar por la API de Agrosoft. `[50:12]`, `[51:01]`, `[51:30]`
* Lo que esten probando lo marcan **en prueba**, para que Carlos no lo borre cuando entre a probar guias con Pablo. `[52:43]`, `[53:12]`
* Reportabilidad queda para verla en vivo. El viaje de diciembre que comento Sergio hay que **reagendar**: la otra semana el viernes estan cortos y despues viene el cierre. Carlos se lo dice a Sergio para no cerrar reportes bajo presion. `[54:11]`, `[54:42]`
